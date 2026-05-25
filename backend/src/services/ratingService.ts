import { prisma } from '../prisma';

const K = 32;

/**
 * Calculate expected score using ELO formula.
 */
function expectedScore(ratingA: number, ratingB: number): number {
  return 1 / (1 + Math.pow(10, (ratingB - ratingA) / 400));
}

/**
 * Update ELO ratings for a match result.
 * @param winnerId - User ID of the winner
 * @param loserId - User ID of the loser
 * @param facilityId - Facility where the match took place
 */
export async function updateRatings(
  winnerId: number,
  loserId: number,
  facilityId: number
): Promise<{
  winner: { userId: number; oldRating: number; newRating: number };
  loser: { userId: number; oldRating: number; newRating: number };
}> {
  // Ensure both players have profiles at this facility
  const winnerProfile = await prisma.playerProfile.upsert({
    where: { userId_facilityId: { userId: winnerId, facilityId } },
    update: {},
    create: {
      userId: winnerId,
      facilityId,
      availableDays: "[]",
      preferredTimes: "[]",
    },
  });

  const loserProfile = await prisma.playerProfile.upsert({
    where: { userId_facilityId: { userId: loserId, facilityId } },
    update: {},
    create: {
      userId: loserId,
      facilityId,
      availableDays: "[]",
      preferredTimes: "[]",
    },
  });

  const expectedWinner = expectedScore(winnerProfile.rating, loserProfile.rating);
  const expectedLoser = expectedScore(loserProfile.rating, winnerProfile.rating);

  const newWinnerRating = Math.round(winnerProfile.rating + K * (1 - expectedWinner));
  const newLoserRating = Math.round(loserProfile.rating + K * (0 - expectedLoser));

  await prisma.$transaction([
    prisma.playerProfile.update({
      where: { id: winnerProfile.id },
      data: { rating: newWinnerRating },
    }),
    prisma.playerProfile.update({
      where: { id: loserProfile.id },
      data: { rating: newLoserRating },
    }),
  ]);

  return {
    winner: {
      userId: winnerId,
      oldRating: winnerProfile.rating,
      newRating: newWinnerRating,
    },
    loser: {
      userId: loserId,
      oldRating: loserProfile.rating,
      newRating: newLoserRating,
    },
  };
}
