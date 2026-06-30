import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import Home from "@/pages/Home";
import SharedResult from "@/pages/SharedResult";
import VotePage from "@/pages/VotePage";
import AdminPanel from "@/pages/AdminPanel";
import PlacesPage from "@/pages/PlacesPage";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/share/:shareId" element={<SharedResult />} />
          <Route path="/vote/:voteId" element={<VotePage />} />
          <Route path="/admin" element={<AdminPanel />} />
          <Route path="/places" element={<PlacesPage />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-center" richColors />
    </div>
  );
}

export default App;
