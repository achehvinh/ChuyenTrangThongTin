import { lazy, Suspense, useState } from "react";
import { HashRouter, Routes, Route, useLocation } from "react-router-dom";
import "./App.css";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import AdminFloatingAI from "./components/AdminFloatingAI";
import ProtectedRoute from "./components/ProtectedRoute";
import DangNhap from "./pages/DangNhap";

const Dashboard = lazy(() => import("./pages/Dashboard"));
const ChuyenMuc = lazy(() => import("./pages/ChuyenMuc"));
const ThuVien = lazy(() => import("./pages/ThuVien"));
const KnowledgeManager = lazy(() => import("./pages/KnowledgeManager"));
const QuanLyQuiz = lazy(() => import("./pages/QuanLyQuiz"));
const QuanLyKhaoSat = lazy(() => import("./pages/QuanLyKhaoSat"));
const QuanLyTTHC = lazy(() => import("./pages/QuanLyTTHC"));
const QuanLyVideo = lazy(() => import("./pages/QuanLyVideo"));
const TaiKhoanQuanTri = lazy(() => import("./pages/TaiKhoanQuanTri"));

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
          <Suspense fallback={<div style={{ padding: 24, color: "#0d3568", fontWeight: 700 }}>Đang tải trang...</div>}>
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
              <Route path="/KnowledgeManager" element={<KnowledgeManager />} />
            </Routes>
          </Suspense>
        </div>
      </main>
      {!isLoginPage && <AdminFloatingAI />}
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
