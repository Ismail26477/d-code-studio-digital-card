import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <button
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="p-2 rounded-lg hover:bg-secondary transition"
      aria-label="Toggle theme"
    >
      <Sun className="h-5 w-5 text-muted-foreground hidden dark:block" />
      <Moon className="h-5 w-5 text-muted-foreground block dark:hidden" />
    </button>
  );
}
