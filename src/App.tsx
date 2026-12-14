import { Exam } from "./Exam";
import { THEMES, ThemeProvider, useTheme } from "./theme";

function Shell() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="app">
      <a className="skip" href="#content">
        Skip to content
      </a>
      <header className="topbar">
        <div className="wrap bar">
          <div className="brand">
            <h1>Sarah&apos;s ATI TEAS 7 Practice Exam</h1>
            <p className="disclaimer">An unofficial practice test. Not affiliated with ATI.</p>
          </div>
          <label className="look">
            <span>Look</span>
            <select value={theme} onChange={(e) => setTheme(e.target.value as typeof theme)}>
              {THEMES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </header>
      <Exam />
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <Shell />
    </ThemeProvider>
  );
}
