import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";

import { supabase } from "@/integrations/supabase/client";

type Theme = "light" | "dark";

type ThemeContextValue = {
  theme: Theme;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  document.documentElement.style.colorScheme = theme;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const userId = session?.user.id;
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    let active = true;

    if (!userId) return;
    void (async () => {
      const { data: settings } = await supabase
        .from("user_settings")
        .select("theme")
        .eq("user_id", userId)
        .maybeSingle();
      const serverTheme =
        settings?.theme === "dark" ? "dark" : settings?.theme === "light" ? "light" : null;
      if (active && serverTheme) {
        setTheme(serverTheme);
        applyTheme(serverTheme);
      }
    })();

    return () => {
      active = false;
    };
  }, [userId]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      toggleTheme: () => {
        const next: Theme = theme === "dark" ? "light" : "dark";
        setTheme(next);
        applyTheme(next);

        if (!session) return;
        void (async () => {
          const { error } = await supabase
            .from("user_settings")
            .update({ theme: next })
            .eq("user_id", session.user.id);
          if (error) {
            toast.error("O tema mudou neste dispositivo, mas não foi salvo na conta.");
          }
        })();
      },
    }),
    [theme, session],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within ThemeProvider");
  return context;
}
