import { createContext, useContext, useState, type ReactNode } from "react";

export type ThemeId = "harbor" | "library" | "grove" | "lamp";

export type ThemeModel = {
  id: ThemeId;
  name: string;
  bestFor: string;
  paper: string;
  ink: string;
  accent: string;
  muted: string;
  onAccent: string;
};

export const THEMES: ThemeModel[] = [
  {
    id: "harbor",
    name: "Harbor",
    bestFor: "Closest to test day. Cool navy and teal, plain and steady.",
    paper: "#f4f8f8",
    ink: "#16324f",
    accent: "#0f6e6b",
    muted: "#5c6d7c",
    onAccent: "#ffffff",
  },
  {
    id: "library",
    name: "Library",
    bestFor: "Warm paper and ink, with serif passages. Kindest for long reading.",
    paper: "#fffdf8",
    ink: "#2a241c",
    accent: "#8c3a3a",
    muted: "#6d6256",
    onAccent: "#fffdf8",
  },
  {
    id: "grove",
    name: "Grove",
    bestFor: "Sage and cream. Soft contrast for a long study block.",
    paper: "#f7faf6",
    ink: "#1e2b24",
    accent: "#2f6f56",
    muted: "#5d6b62",
    onAccent: "#fbfcf8",
  },
  {
    id: "lamp",
    name: "Lamp",
    bestFor: "Dark page, warm light. For practice at night.",
    paper: "#1c232e",
    ink: "#f3ead8",
    accent: "#e0a15a",
    muted: "#b7ad9e",
    onAccent: "#1a140c",
  },
];

const IDS = new Set<string>(THEMES.map((t) => t.id));

export function isTheme(value: string | null): value is ThemeId {
  return !!value && IDS.has(value);
}

function readTheme(): ThemeId {
  const attr = document.documentElement.getAttribute("data-theme");
  if (isTheme(attr)) return attr;
  return "harbor";
}

type ThemeCtx = { theme: ThemeId; setTheme: (id: ThemeId) => void };

const Ctx = createContext<ThemeCtx | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>(readTheme);

  const setTheme = (id: ThemeId) => {
    document.documentElement.setAttribute("data-theme", id);
    try {
      localStorage.setItem("teas7-theme", id);
    } catch {
      /* private mode */
    }
    setThemeState(id);
  };

  return <Ctx.Provider value={{ theme, setTheme }}>{children}</Ctx.Provider>;
}

export function useTheme(): ThemeCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}
