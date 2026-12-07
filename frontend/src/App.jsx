import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import StocuriPage from "./pages/StocuriPage.jsx";
import HartaPage from "./pages/HartaPage.jsx";
import ProdusDetaliuPage from "./pages/ProdusDetaliuPage.jsx";
import DesprePage from "./pages/DesprePage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HartaPage />} />
        <Route path="/inventar" element={<StocuriPage />} />
        <Route path="/harta" element={<Navigate to="/" replace />} />
        <Route path="/stocuri/:id" element={<ProdusDetaliuPage />} />
        <Route path="/despre" element={<DesprePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}