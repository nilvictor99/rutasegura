/**
 * ThemeToggle — Selector de tema claro/oscuro/sistema con iconos de Lucide.
 */
import { useEffect, useState } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from '@/components/ui/theme-provider';
import { Button } from '@/components/ui/button';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const icons: Record<'light' | 'dark' | 'system', React.ReactNode> = {
    light: <Moon size={20} />,
    dark: <Sun size={20} />,
    system: <Monitor size={20} />,
  };
  const labels: Record<'light' | 'dark' | 'system', string> = {
    light: 'Cambiar a tema oscuro',
    dark: 'Cambiar a tema del sistema',
    system: 'Cambiar a tema claro',
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => {
        const next: typeof theme =
          theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light';
        setTheme(next);
      }}
      title="Cambiar tema"
      aria-label={labels[theme]}
      className="h-10 w-10"
    >
      {icons[theme]}
    </Button>
  );
}
