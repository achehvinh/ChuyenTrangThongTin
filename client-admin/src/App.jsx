import { useState } from "react";
import { HashRouter, Routes, Route, useLocation } from "react-router-dom";
import "./App.css";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import ProtectedRoute from "./components/ProtectedRoute";
import Dashboard from "./pages/Dashboard";
import ThongBao from "./pages/ThongBao";
import DangNhap from "./pages/DangNhap";
import CanhBao from "./pages/CanhBao";
import LichHop from "./pages/LichHop";
import ChuyenMuc from "./pages/ChuyenMuc";
import ThuVien from "./pages/ThuVien";
import BaiVietPage from "./pages/BaiVietPage";
import GopY from "./pages/GopY";
import UserApp from "./user-app/App.jsx";
import KnowledgeManager from "./pages/KnowledgeManager";
import QuanLyCanBo from "./pages/QuanLyCanBo";
import QuanLyNguoiDung from "./pages/QuanLyNguoiDung";
import QuanLyATGT from "./pages/QuanLyATGT";
import QuanLyQuiz from "./pages/QuanLyQuiz";

function Layout() {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isLoginPage =
    location.pathname === "/" ||
    location.pathname === "/dang-nhap";

  return (
    <div className="app-shell">
      {!isLoginPage && (
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      )}
      <main className={`app-main ${isLoginPage ? "app-main--full" : ""}`}>
        {!isLoginPage && (
          <Header onToggleSidebar={() => setSidebarOpen((prev) => !prev)} />
        )}
        <div className="app-content-area">
          <Routes>
            <Route path="/" element={<DangNhap />} />
            <Route path="/dang-nhap" element={<DangNhap />} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/thong-bao" element={<ProtectedRoute><ThongBao /></ProtectedRoute>} />
            <Route path="/bai-viet" element={<ProtectedRoute><BaiVietPage /></ProtectedRoute>} />
            <Route path="/canh-bao" element={<ProtectedRoute><CanhBao /></ProtectedRoute>} />
            <Route path="/lich-hop" element={<ProtectedRoute><LichHop /></ProtectedRoute>} />
            <Route path="/chuyen-muc" element={<ProtectedRoute><ChuyenMuc /></ProtectedRoute>} />
            <Route path="/thu-vien" element={<ProtectedRoute><ThuVien /></ProtectedRoute>} />
            <Route path="/gop-y" element={<ProtectedRoute><GopY /></ProtectedRoute>} />
            <Route path="/quan-ly-can-bo" element={<ProtectedRoute><QuanLyCanBo /></ProtectedRoute>} />
            <Route path="/quan-ly-nguoi-dung" element={<ProtectedRoute><QuanLyNguoiDung /></ProtectedRoute>} />
            <Route path="/quan-ly-atgt" element={<ProtectedRoute><QuanLyATGT /></ProtectedRoute>} />
            <Route path="/quan-ly-quiz" element={<ProtectedRoute><QuanLyQuiz /></ProtectedRoute>} />
            <Route path="/admin/knowledge" element={<ProtectedRoute><KnowledgeManager /></ProtectedRoute>} />
            <Route path="/user/*" element={<ProtectedRoute><UserApp basename="/user" /></ProtectedRoute>} />
            <Route path="/KnowledgeManager" element={<KnowledgeManager />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

function App() {
  return (
    <HashRouter>
      <Layout />
    </HashRouter>
  );
}

export default App;
