import { Link, Route, Routes } from "react-router-dom";
import Home from "./pages/Home.jsx";
import Dashboard from "./pages/Dashboard.jsx";

function App() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-600 text-lg font-black text-white shadow-soft">
              C
            </div>
            <div>
              <p className="text-lg font-black tracking-tight">Cookie Analyzer</p>
              <p className="text-xs text-slate-500">Privacy Risk Scanner</p>
            </div>
          </Link>

          <nav className="flex items-center gap-3 text-sm font-semibold text-slate-600">
            <Link
              to="/"
              className="rounded-full px-4 py-2 transition hover:bg-slate-100 hover:text-blue-600"
            >
              Home
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
