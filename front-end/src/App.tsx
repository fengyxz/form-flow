import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { BuilderPage } from "@/pages/BuilderPage";
import { PlaygroundPage } from "@/pages/PlaygroundPage";
import { Toaster } from "sonner";

function App() {
  return (
    <Router>
      <div className="antialiased h-screen flex flex-col bg-background overflow-hidden font-sans">
        <Navbar />
        <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <Routes>
            <Route path="/" element={<BuilderPage />} />
            <Route path="/playground" element={<PlaygroundPage />} />
          </Routes>
        </main>
        <Toaster position="bottom-right" richColors />
      </div>
    </Router>
  );
}

export default App;
