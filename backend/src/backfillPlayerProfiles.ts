import 'dotenv/config';
import { prisma } from './prisma';

async function main() {
  const defaultFacility = await prisma.facility.findFirst({
    orderBy: { id: 'asc' },
    select: { id: true, name: true },
  });

  if (!defaultFacility) {
    throw new Error('Не найдена площадка для создания профилей игроков.');
  }

  const usersWithoutProfiles = await prisma.user.findMany({
    where: {
      role: 'PLAYER',
      playerProfiles: {
        none: {},
      },
    },
    select: {
      id: true,
      email: true,
      name: true,
    },
    orderBy: { id: 'asc' },
  });

  for (const user of usersWithoutProfiles) {
    await prisma.playerProfile.create({
      data: {
        userId: user.id,
        facilityId: defaultFacility.id,
      },
    });

    console.log(`Профиль игрока создан для ${user.email}.`);
  }

  console.log(
    `Готово: создано ${usersWithoutProfiles.length} профилей на площадке "${defaultFacility.name}".`
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
