import { Moon, Sun } from 'lucide-react';
import { useThemeStore } from '../../store/useThemeStore';

export const ThemeSwitcher = () => {
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  const handleClick = () => {
    toggleTheme();
  };

  return (
    <button
      onClick={handleClick}
      className="p-1.5 bg-[#25282f] dark:bg-[#25282f] border border-[#2a2d35] dark:border-[#2a2d35] text-gray-300 dark:text-gray-300 cursor-pointer rounded-md transition-all flex items-center justify-center hover:bg-[#2d3139] dark:hover:bg-[#2d3139] hover:border-[#0066ff] dark:hover:border-[#0066ff] hover:text-white dark:hover:text-white"
      title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
    >
      {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
    </button>
  );
};
