import { Exam } from "./Exam";

export function App() {
  return (
    <div className="app">
      <a className="skip" href="#content">
        Skip to content
      </a>
      <header className="topbar">
        <div className="wrap bar">
          <div className="brand">
            <h1>ATI TEAS 7 Practice Exam</h1>
            <p className="disclaimer">An unofficial practice test. Not affiliated with ATI.</p>
          </div>
        </div>
      </header>
      <Exam />
    </div>
  );
}
