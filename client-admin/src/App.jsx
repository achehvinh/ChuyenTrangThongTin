import { useState } from "react";
import { HashRouter, Routes, Route, useLocation } from "react-router-dom";
import "./App.css";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import AdminFloatingAI from "./components/AdminFloatingAI";
import GlobalNetworkLoader from "./components/GlobalNetworkLoader";
import ProtectedRoute from "./components/ProtectedRoute";
import Dashboard from "./pages/Dashboard";
import DangNhap from "./pages/DangNhap";
import ChuyenMuc from "./pages/ChuyenMuc";
import ThuVien from "./pages/ThuVien";
import UserApp from "./user-app/App.jsx";
import KnowledgeManager from "./pages/KnowledgeManager";
import QuanLyQuiz from "./pages/QuanLyQuiz";
import QuanLyKhaoSat from "./pages/QuanLyKhaoSat";
import QuanLyTTHC from "./pages/QuanLyTTHC";
import QuanLyVideo from "./pages/QuanLyVideo";
import TaiKhoanQuanTri from "./pages/TaiKhoanQuanTri";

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
            <Route path="/chuyen-muc" element={<ProtectedRoute><ChuyenMuc /></ProtectedRoute>} />
            <Route path="/thu-vien" element={<ProtectedRoute><ThuVien /></ProtectedRoute>} />
            <Route path="/quan-ly-quiz" element={<ProtectedRoute><QuanLyQuiz /></ProtectedRoute>} />
            <Route path="/quan-ly-khao-sat" element={<ProtectedRoute><QuanLyKhaoSat /></ProtectedRoute>} />
            <Route path="/quan-ly-tthc" element={<ProtectedRoute><QuanLyTTHC /></ProtectedRoute>} />
            <Route path="/quan-ly-video" element={<ProtectedRoute><QuanLyVideo /></ProtectedRoute>} />
            <Route path="/tai-khoan-quan-tri" element={<ProtectedRoute><TaiKhoanQuanTri /></ProtectedRoute>} />
            <Route path="/admin/knowledge" element={<ProtectedRoute><KnowledgeManager /></ProtectedRoute>} />
            <Route path="/user/*" element={<ProtectedRoute><UserApp basename="/user" /></ProtectedRoute>} />
            <Route path="/KnowledgeManager" element={<KnowledgeManager />} />
          </Routes>
        </div>
      </main>
      {!isLoginPage && <AdminFloatingAI />}
      <GlobalNetworkLoader />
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
