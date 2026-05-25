// Velvet Court — shared hooks, helpers, icons

const { useState, useEffect, useMemo, useRef, useCallback } = React;

// ——— Store / router ———————————————————————————————————————————————

function useHashRoute() {
  const [hash, setHash] = useState(() => window.location.hash.slice(1) || "/onboarding");
  useEffect(() => {
    const onHash = () => setHash(window.location.hash.slice(1) || "/onboarding");
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  const navigate = useCallback((to) => {
    window.location.hash = to;
  }, []);
  return [hash, navigate];
}

function useLocalState(key, initial) {
  const [v, setV] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw !== null) return JSON.parse(raw);
    } catch (e) {}
    return initial;
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(v));
    } catch (e) {}
  }, [key, v]);
  return [v, setV];
}

// ——— i18n context ———————————————————————————————————————————————
const I18nContext = React.createContext({ lang: "ru", t: window.VC_I18N.ru });

function useT() {
  return React.useContext(I18nContext);
}

// ——— Icons (lucide-style strokes, inline SVG) —————————————————————
const Icon = ({ name, size = 18, stroke = 1.75, className, style }) => {
  const props = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: stroke,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className,
    style,
  };
  switch (name) {
    case "home":      return <svg {...props}><path d="M3 11l9-8 9 8"/><path d="M5 9.5V21h14V9.5"/></svg>;
    case "calendar":  return <svg {...props}><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>;
    case "users":     return <svg {...props}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>;
    case "trophy":    return <svg {...props}><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg>;
    case "user":      return <svg {...props}><circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/></svg>;
    case "bell":      return <svg {...props}><path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>;
    case "settings":  return <svg {...props}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>;
    case "sparring":  return <svg {...props}><path d="M5 17l6-6M13 7l6-6M3 21l6-6M15 9l6 6M9 11l4 4"/></svg>;
    case "history":   return <svg {...props}><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l4 2"/></svg>;
    case "map":       return <svg {...props}><path d="M9 3 3 5v16l6-2 6 2 6-2V3l-6 2-6-2Z"/><path d="M9 3v16M15 5v16"/></svg>;
    case "building":  return <svg {...props}><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 8h.01M15 8h.01M9 12h.01M15 12h.01M9 16h.01M15 16h.01"/></svg>;
    case "eye":       return <svg {...props}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12Z"/><circle cx="12" cy="12" r="3"/></svg>;
    case "check":     return <svg {...props}><path d="M20 6 9 17l-5-5"/></svg>;
    case "x":         return <svg {...props}><path d="M18 6 6 18M6 6l12 12"/></svg>;
    case "plus":      return <svg {...props}><path d="M12 5v14M5 12h14"/></svg>;
    case "minus":     return <svg {...props}><path d="M5 12h14"/></svg>;
    case "chevLeft":  return <svg {...props}><path d="m15 18-6-6 6-6"/></svg>;
    case "chevRight": return <svg {...props}><path d="m9 18 6-6-6-6"/></svg>;
    case "chevDown":  return <svg {...props}><path d="m6 9 6 6 6-6"/></svg>;
    case "arrowRight":return <svg {...props}><path d="M5 12h14M13 5l7 7-7 7"/></svg>;
    case "arrowUp":   return <svg {...props}><path d="M12 19V5M5 12l7-7 7 7"/></svg>;
    case "arrowDown": return <svg {...props}><path d="M12 5v14M5 12l7 7 7-7"/></svg>;
    case "trendUp":   return <svg {...props}><path d="m23 6-9.5 9.5-5-5L1 18"/><path d="M17 6h6v6"/></svg>;
    case "trendDown": return <svg {...props}><path d="m23 18-9.5-9.5-5 5L1 6"/><path d="M17 18h6v-6"/></svg>;
    case "clock":     return <svg {...props}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>;
    case "zap":       return <svg {...props}><path d="M13 2 3 14h8l-1 8 10-12h-8l1-8Z"/></svg>;
    case "mail":      return <svg {...props}><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>;
    case "phone":     return <svg {...props}><path d="M22 16.92V20a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3.09a2 2 0 0 1 2 1.72 12.8 12.8 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.36a2 2 0 0 1 2.11-.45 12.8 12.8 0 0 0 2.81.7A2 2 0 0 1 22 16.92Z"/></svg>;
    case "send":      return <svg {...props}><path d="m22 2-7 20-4-9-9-4 20-7Z"/><path d="M22 2 11 13"/></svg>;
    case "search":    return <svg {...props}><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>;
    case "sliders":   return <svg {...props}><path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/></svg>;
    case "menu":      return <svg {...props}><path d="M3 6h18M3 12h18M3 18h18"/></svg>;
    case "moon":      return <svg {...props}><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"/></svg>;
    case "sun":       return <svg {...props}><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>;
    case "tennis":    return <svg {...props}><circle cx="12" cy="12" r="9"/><path d="M3.5 7.5c3 1.5 5 4 5 7 0 3-2 5.5-5 7M20.5 7.5c-3 1.5-5 4-5 7 0 3 2 5.5 5 7"/></svg>;
    case "sparkles":  return <svg {...props}><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.5 5.5l2 2M16.5 16.5l2 2M5.5 18.5l2-2M16.5 7.5l2-2"/></svg>;
    case "target":    return <svg {...props}><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg>;
    default: return null;
  }
};

// ——— Helpers ———————————————————————————————————————————————
function formatTime(h) {
  return `${String(h).padStart(2, "0")}:00`;
}

function dateForDayIdx(weekStart, dayIdx) {
  const d = new Date(weekStart);
  d.setDate(d.getDate() + dayIdx);
  return d;
}

function dayLabel(date, lang) {
  const t = window.VC_I18N[lang];
  const dow = (date.getDay() + 6) % 7; // 0=Mon
  return t.days[(dow + 1) % 7]; // mapping days array (starts Sun)
}

function shortDate(date, lang) {
  const t = window.VC_I18N[lang];
  return `${date.getDate()} ${t.months_short[date.getMonth()]}`;
}

function isToday(date) {
  const t = new Date();
  return date.toDateString() === t.toDateString();
}

function isTomorrow(date) {
  const t = new Date();
  t.setDate(t.getDate() + 1);
  return date.toDateString() === t.toDateString();
}

function playerName(player, lang) {
  if (!player) return "";
  return lang === "en" ? player.nameEn : player.name;
}

function courtName(court, lang) {
  if (!court) return "";
  return lang === "en" ? court.nameEn : court.name;
}

function clubName(club, lang) {
  if (!club) return "";
  return lang === "en" ? club.nameEn : club.name;
}

function cityLabel(cityId, t) {
  return t.cities[cityId] || cityId;
}

Object.assign(window, {
  useHashRoute,
  useLocalState,
  useT,
  I18nContext,
  Icon,
  formatTime,
  dateForDayIdx,
  dayLabel,
  shortDate,
  isToday,
  isTomorrow,
  playerName,
  courtName,
  clubName,
  cityLabel,
});
