import { useEffect } from "react";
import { useThemeMode } from "../../context/ThemeContext";

export function useMGWorksTheme() {
  const { mode, toggle } = useThemeMode();
  const isDark = mode === "dark";

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  return { mode, isDark, toggle, setMode: toggle };
}
