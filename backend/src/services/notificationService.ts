import { prisma } from '../prisma';

export async function createNotification(
  userId: number,
  type: string,
  message: string,
  bookingId?: number
) {
  return prisma.notification.create({
    data: {
      userId,
      type,
      message,
      bookingId: bookingId || null,
    },
  });
}

/**
 * Find tomorrow's bookings still in PENDING status and send reminders.
 */
export async function sendConfirmationReminders(): Promise<number> {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);

  const dayAfter = new Date(tomorrow);
  dayAfter.setDate(dayAfter.getDate() + 1);

  const pendingBookings = await prisma.booking.findMany({
    where: {
      status: 'PENDING',
      slot: {
        date: {
          gte: tomorrow,
          lt: dayAfter,
        },
      },
    },
    include: {
      slot: {
        include: { court: { include: { facility: true } } },
      },
      player: { select: { id: true, name: true } },
    },
  });

  let count = 0;
  for (const booking of pendingBookings) {
    await createNotification(
      booking.playerId,
      'CONFIRM_REMINDER',
      `Пожалуйста, подтвердите бронь на ${booking.slot.court.name} в объекте ${booking.slot.court.facility.name} завтра в ${booking.slot.startTime}. Неподтверждённые брони будут освобождены.`,
      booking.id
    );
    count++;
  }

  console.log(`[Cron] Sent ${count} confirmation reminders`);
  return count;
}

/**
 * Release today's unconfirmed bookings and notify interested players.
 */
export async function releaseUnconfirmedBookings(): Promise<number> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const unconfirmedBookings = await prisma.booking.findMany({
    where: {
      status: 'PENDING',
      slot: {
        date: {
          gte: today,
          lt: tomorrow,
        },
      },
    },
    include: {
      slot: {
        include: { court: { include: { facility: true } } },
      },
      player: { select: { id: true, name: true } },
    },
  });

  let count = 0;
  for (const booking of unconfirmedBookings) {
    await prisma.$transaction([
      prisma.booking.update({
        where: { id: booking.id },
        data: { status: 'RELEASED' },
      }),
      prisma.timeSlot.update({
        where: { id: booking.slotId },
        data: { status: 'RELEASED' },
      }),
    ]);

    await createNotification(
      booking.playerId,
      'BOOKING_CANCELLED',
      `Ваша неподтверждённая бронь на ${booking.slot.court.name} в ${booking.slot.startTime} была освобождена.`,
      booking.id
    );

    await notifyInterestedPlayers(
      booking.slot,
      booking.slot.court.facilityId
    );

    count++;
  }

  console.log(`[Cron] Released ${count} unconfirmed bookings`);
  return count;
}

/**
 * Notify players with matching availability preferences about a released slot.
 */
export async function notifyInterestedPlayers(
  slot: { date: Date; startTime: string; courtId: number; court?: { name: string; facility?: { name: string } } },
  facilityId: number
): Promise<number> {
  const dayOfWeek = slot.date.getDay(); // 0 = Sunday, 6 = Saturday

  const allProfiles = await prisma.playerProfile.findMany({
    where: {
      facilityId,
      notifyOnRelease: true,
    },
    include: {
      user: { select: { id: true, name: true } },
    },
  });

  const interestedProfiles = allProfiles.filter((p) => {
    const days: number[] = JSON.parse(p.availableDays);
    return days.includes(dayOfWeek);
  });

  const court = slot.court || await prisma.court.findUnique({
    where: { id: slot.courtId },
    include: { facility: true },
  });

  const courtName = court && 'name' in court ? court.name : 'Court';
  const localizedCourtName = courtName === 'Court' ? 'Корт' : courtName;
  const facilityName = court && 'facility' in court && court.facility
    ? (court.facility as { name: string }).name
    : 'Площадка';
  const dateStr = slot.date.toISOString().split('T')[0];

  let count = 0;
  for (const profile of interestedProfiles) {
    await createNotification(
      profile.userId,
      'SLOT_AVAILABLE',
      `Освободился слот на ${localizedCourtName} в объекте ${facilityName} на ${dateStr} в ${slot.startTime}.`
    );
    count++;
  }

  console.log(`[Notification] Notified ${count} players about released slot`);
  return count;
}
