import dotenv from 'dotenv';

dotenv.config();

import { prisma } from './prisma';

const START_HOUR = 8;
const END_HOUR = 20;

function startOfDay(date: Date) {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function formatDateKey(date: Date) {
  return date.toISOString().split('T')[0];
}

async function main() {
  const today = startOfDay(new Date());
  const targetDate = new Date(today.getFullYear(), 4, 22);
  targetDate.setHours(0, 0, 0, 0);

  const courts = await prisma.court.findMany({
    select: { id: true, name: true },
    orderBy: { id: 'asc' },
  });

  if (courts.length === 0) {
    console.log('Корты не найдены. Сначала выполните seed базы данных.');
    return;
  }

  let createdCount = 0;

  for (const court of courts) {
    const existingSlots = await prisma.timeSlot.findMany({
      where: {
        courtId: court.id,
        date: {
          gte: today,
          lte: targetDate,
        },
      },
      select: {
        date: true,
        startTime: true,
      },
    });

    const existingKeys = new Set(
      existingSlots.map((slot) => `${formatDateKey(slot.date)}-${slot.startTime}`)
    );

    for (let cursor = new Date(today); cursor <= targetDate; cursor.setDate(cursor.getDate() + 1)) {
      const slotDate = new Date(cursor);
      slotDate.setHours(0, 0, 0, 0);
      const dateKey = formatDateKey(slotDate);

      for (let hour = START_HOUR; hour < END_HOUR; hour++) {
        const startTime = `${hour.toString().padStart(2, '0')}:00`;
        const endTime = `${(hour + 1).toString().padStart(2, '0')}:00`;
        const slotKey = `${dateKey}-${startTime}`;

        if (existingKeys.has(slotKey)) {
          continue;
        }

        await prisma.timeSlot.create({
          data: {
            courtId: court.id,
            date: slotDate,
            startTime,
            endTime,
            status: 'AVAILABLE',
          },
        });

        existingKeys.add(slotKey);
        createdCount++;
      }
    }

    console.log(`Корт "${court.name}": расписание заполнено до 22 мая.`);
  }

  console.log(`Добавлено новых слотов: ${createdCount}.`);
}

main()
  .catch((error) => {
    console.error('Ошибка заполнения расписания:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
