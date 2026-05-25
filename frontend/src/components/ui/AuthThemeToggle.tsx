import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

export default function AuthThemeToggle() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const stored = localStorage.getItem('vc.theme');
    return stored === 'dark' ? 'dark' : 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('vc.theme', theme);
  }, [theme]);

  return (
    <button
      className="btn btn--icon auth-theme-toggle"
      type="button"
      title="Сменить тему"
      onClick={() => setTheme((current) => (current === 'light' ? 'dark' : 'light'))}
    >
      {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
    </button>
  );
}
