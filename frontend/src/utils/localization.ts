import dayjs from 'dayjs';

const facilityNameMap: Record<string, string> = {
  'Central Tennis Club': 'Центральный теннисный клуб',
  'Riverside Tennis Center': 'Теннисный центр "Риверсайд"',
};

const addressMap: Record<string, string> = {
  'Sportovni 123, Praha 1': 'Sports 123, Прага 1',
  'Nabrezi 456, Praha 5': 'Набережная 456, Прага 5',
};

const cityMap: Record<string, string> = {
  Prague: 'Прага',
};

const surfaceMap: Record<string, string> = {
  Clay: 'Глина',
  Hard: 'Жёсткое покрытие',
  Grass: 'Газон',
};

const sparringMessageMap: Record<string, string> = {
  'Looking for a practice partner for an evening session!': 'Ищу партнёра для вечерней тренировочной игры.',
  'New to the club, looking for someone to rally with.': 'Недавно в клубе, ищу партнёра для совместной тренировки.',
};

export const localizeFacilityName = (name?: string | null) => {
  if (!name) return '';
  return facilityNameMap[name] ?? name;
};

export const localizeAddress = (address?: string | null) => {
  if (!address) return '';
  return addressMap[address] ?? address;
};

export const localizeCity = (city?: string | null) => {
  if (!city) return '';
  return cityMap[city] ?? city;
};

export const localizeSurface = (surface?: string | null) => {
  if (!surface) return '';
  return surfaceMap[surface] ?? surface;
};

export const localizeCourtName = (name?: string | null) => {
  if (!name) return '';

  const match = name.match(/^Court\s+(.+)$/i);
  if (match) {
    return `Корт ${match[1]}`;
  }

  return name;
};

export const localizeNotificationMessage = (message?: string | null) => {
  if (!message) return '';

  const confirmedBookingMatch = message.match(
    /^Your booking for (.+) on (\d{4}-\d{2}-\d{2}) at (\d{2}:\d{2}) has been confirmed\.$/
  );

  if (confirmedBookingMatch) {
    const [, courtName, date, time] = confirmedBookingMatch;
    return `Ваша бронь на ${localizeCourtName(courtName)} на ${dayjs(date).format('DD.MM.YYYY')} в ${time} подтверждена.`;
  }

  const reminderMatch = message.match(
    /^Please confirm your booking for (.+) at (.+) tomorrow at (\d{2}:\d{2})\. Unconfirmed bookings will be released\.$/
  );

  if (reminderMatch) {
    const [, courtName, facilityName, time] = reminderMatch;
    return `Пожалуйста, подтвердите бронь на ${localizeCourtName(courtName)} в объекте ${localizeFacilityName(facilityName)} завтра в ${time}. Неподтверждённые брони будут освобождены.`;
  }

  const releasedBookingMatch = message.match(
    /^Your unconfirmed booking for (.+) at (\d{2}:\d{2}) has been released\.$/
  );

  if (releasedBookingMatch) {
    const [, courtName, time] = releasedBookingMatch;
    return `Ваша неподтверждённая бронь на ${localizeCourtName(courtName)} в ${time} была освобождена.`;
  }

  const freeSlotMatch = message.match(
    /^A slot has become available at (.+) \((.+)\) on (\d{4}-\d{2}-\d{2}) at (\d{2}:\d{2})\.$/
  );

  if (freeSlotMatch) {
    const [, courtName, facilityName, date, time] = freeSlotMatch;
    return `Освободился слот на ${localizeCourtName(courtName)} в объекте ${localizeFacilityName(facilityName)} на ${dayjs(date).format('DD.MM.YYYY')} в ${time}.`;
  }

  return message;
};

export const localizeFreeText = (text?: string | null) => {
  if (!text) return '';
  return sparringMessageMap[text] ?? text;
};
