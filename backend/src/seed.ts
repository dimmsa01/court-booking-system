import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

import { prisma } from './prisma';

async function main() {
  console.log('Seeding database...');

  // Clean up existing data
  await prisma.notification.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.timeSlot.deleteMany();
  await prisma.sparringRequest.deleteMany();
  await prisma.playerProfile.deleteMany();
  await prisma.court.deleteMany();
  await prisma.facility.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('password123', 12);

  // Create admin user
  const admin = await prisma.user.create({
    data: {
      email: 'admin@tennis.com',
      passwordHash,
      name: 'Admin User',
      role: 'ADMIN',
    },
  });

  // Create 5 test players
  const players = await Promise.all(
    [
      { email: 'alice@tennis.com', name: 'Alice Johnson', phone: '+1234567001' },
      { email: 'bob@tennis.com', name: 'Bob Smith', phone: '+1234567002' },
      { email: 'carol@tennis.com', name: 'Carol Williams', phone: '+1234567003' },
      { email: 'david@tennis.com', name: 'David Brown', phone: '+1234567004' },
      { email: 'emma@tennis.com', name: 'Emma Davis', phone: '+1234567005' },
    ].map((p) =>
      prisma.user.create({
        data: { ...p, passwordHash, role: 'PLAYER' },
      })
    )
  );

  // Create 2 facilities
  const facility1 = await prisma.facility.create({
    data: {
      name: 'Центральный теннисный клуб',
      city: 'Прага',
      address: 'Sports 123, Прага 1',
      description: 'Современный теннисный объект в центре Праги с комфортными кортами.',
    },
  });

  const facility2 = await prisma.facility.create({
    data: {
      name: 'Теннисный центр "Риверсайд"',
      city: 'Прага',
      address: 'Набережная 456, Прага 5',
      description: 'Теннисный центр у набережной с крытыми и открытыми кортами.',
    },
  });

  // Create courts: 1 court for facility1, 2 courts for facility2
  const court1 = await prisma.court.create({
    data: {
      facilityId: facility1.id,
      name: 'Корт 1',
      surface: 'Глина',
      isIndoor: false,
    },
  });

  const court2 = await prisma.court.create({
    data: {
      facilityId: facility2.id,
      name: 'Корт A',
      surface: 'Жёсткое покрытие',
      isIndoor: true,
    },
  });

  const court3 = await prisma.court.create({
    data: {
      facilityId: facility2.id,
      name: 'Корт B',
      surface: 'Газон',
      isIndoor: false,
    },
  });

  // Create player profiles with ratings
  const ratings = [1200, 1050, 980, 1150, 900];
  for (let i = 0; i < players.length; i++) {
    await prisma.playerProfile.create({
      data: {
        userId: players[i].id,
        facilityId: facility1.id,
        rating: ratings[i],
        availableDays: JSON.stringify([1, 3, 5]), // Mon, Wed, Fri
        preferredTimes: JSON.stringify(['09:00', '10:00', '17:00', '18:00']),
        notifyOnRelease: true,
        notifyAll: i < 2, // First two players get all notifications
      },
    });

    // Also create profile at facility2 for first 3 players
    if (i < 3) {
      await prisma.playerProfile.create({
        data: {
          userId: players[i].id,
          facilityId: facility2.id,
          rating: 1000 + i * 50,
          availableDays: JSON.stringify([2, 4, 6]), // Tue, Thu, Sat
          preferredTimes: JSON.stringify(['10:00', '14:00']),
          notifyOnRelease: true,
        },
      });
    }
  }

  // Generate time slots for the next month
  const courts = [court1, court2, court3];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (const court of courts) {
    for (let day = 0; day < 31; day++) {
      const date = new Date(today);
      date.setDate(date.getDate() + day);

      for (let hour = 8; hour < 20; hour++) {
        await prisma.timeSlot.create({
          data: {
            courtId: court.id,
            date,
            startTime: `${hour.toString().padStart(2, '0')}:00`,
            endTime: `${(hour + 1).toString().padStart(2, '0')}:00`,
            status: 'AVAILABLE',
          },
        });
      }
    }
  }

  // Create a few bookings
  const tomorrowSlots = await prisma.timeSlot.findMany({
    where: {
      courtId: court1.id,
      date: (() => {
        const d = new Date(today);
        d.setDate(d.getDate() + 1);
        return d;
      })(),
    },
    orderBy: { startTime: 'asc' },
    take: 3,
  });

  if (tomorrowSlots.length >= 3) {
    // Alice books the 9:00 slot (confirmed)
    await prisma.booking.create({
      data: {
        playerId: players[0].id,
        slotId: tomorrowSlots[1].id,
        status: 'CONFIRMED',
        confirmedAt: new Date(),
      },
    });
    await prisma.timeSlot.update({
      where: { id: tomorrowSlots[1].id },
      data: { status: 'BOOKED' },
    });

    // Bob books the 10:00 slot (pending)
    await prisma.booking.create({
      data: {
        playerId: players[1].id,
        slotId: tomorrowSlots[2].id,
        status: 'PENDING',
      },
    });
    await prisma.timeSlot.update({
      where: { id: tomorrowSlots[2].id },
      data: { status: 'PENDING_CONFIRMATION' },
    });
  }

  // Create a few sparring requests
  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 7);

  await prisma.sparringRequest.create({
    data: {
      fromPlayerId: players[0].id,
      facilityId: facility1.id,
      date: nextWeek,
      startTime: '17:00',
      endTime: '18:00',
      level: 'Intermediate',
      message: 'Looking for a practice partner for an evening session!',
    },
  });

  await prisma.sparringRequest.create({
    data: {
      fromPlayerId: players[2].id,
      facilityId: facility2.id,
      date: nextWeek,
      startTime: '10:00',
      endTime: '11:00',
      level: 'Beginner',
      message: 'New to the club, looking for someone to rally with.',
    },
  });

  console.log('Seed completed successfully!');
  console.log(`  Admin: admin@tennis.com / password123`);
  console.log(`  Players: alice@tennis.com, bob@tennis.com, carol@tennis.com, david@tennis.com, emma@tennis.com`);
  console.log(`  Password for all: password123`);
  console.log(`  Facilities: ${facility1.name}, ${facility2.name}`);
  console.log(`  Courts: ${court1.name}, ${court2.name}, ${court3.name}`);
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
