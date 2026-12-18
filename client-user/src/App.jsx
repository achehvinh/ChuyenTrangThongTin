import axios from 'axios';
import { MotionConfig } from 'framer-motion';
import { ChevronUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Navigate, Route, BrowserRouter as Router, Routes, useLocation } from 'react-router-dom';
import './App.css';
import { getApiUrl } from './utils/apiConfig';

import AlertBanner from './components/AlertBanner';
import DragDrop from './components/DragDrop';
import Navbar from './components/Navbar';
import TTSButton from './components/TTSButton';
import { FontSizeProvider } from './FontSizeContext';

import FloatingChatBot from './components/FloatingChatBot';
import GlobalVoicePlayer from './components/GlobalVoicePlayer';
import PremiumExperience from './components/PremiumExperience';
import { voiceReaderEngine } from './utils/voiceReaderEngine';
import AllFeaturesPage from './pages/AllFeaturesPage';
import ChuyenMucPage from './pages/ChuyenMucPage';
import CoCauToChucPage from './pages/CoCauToChucPage';
import HomePage from './pages/HomePage';
import HuongDanBHXHPage from './pages/HuongDanBHXHPage';
import HuongDanVNeIDPage from './pages/HuongDanVNeIDPage';
import { ThongTinPage } from './pages/InfoPages';
import Thutuchanhchinh from './pages/Thutuchanhchinh';
import ThuVienAnh from './pages/Thuvienanh.jsx';
import TraCuuPage from './pages/TraCuuPage';
// Dòng 20 — đổi thành
import ChatWindow from './components/ai/ChatWindow';
import { LanguageProvider } from './LanguageContext';
import AnToanGiaoThongPage from './pages/AnToanGiaoThongPage';
import Bando from './pages/Bando';
import Baucu from './pages/Baucu';
import ChayRungPage from './pages/ChayRungPage';
import DuoiNuocPage from './pages/DuoiNuocPage';
import HelpPage from './pages/HelpPage';
import PhongChongLuaDaoPage from './pages/PhongChongLuaDaoPage';
import QuizGame from './pages/QuizGame';
import TeNanXaHoiPage from './pages/TeNanXaHoiPage';
import ThienTaiPage from './pages/ThienTaiPage';
import ThuTucChiTiet from "./pages/ThuTucChiTiet";
import VideoPage from './pages/VideoPage';
import DakPxiTodayPage from './pages/DakPxiTodayPage';
import KhaoSatPage from './pages/KhaoSatPage';

function AppLayout() {
  const location = useLocation();

  useEffect(() => {
    voiceReaderEngine.stop();
  }, [location.pathname]);

  useEffect(() => {
    const sendVisitorHit = async () => {
      try {
        const apiBase = getApiUrl();
        const visitorUrl = apiBase.replace("/api/v1", "/api/visitor/hit");
        await axios.post(visitorUrl, { username: "citizen", role: "citizen", pathname: location.pathname });
      } catch (err) {
        // Ignored or minimal log to prevent devtools error cluttering
      }
    };

    sendVisitorHit();

    const interval = setInterval(sendVisitorHit, 60000);
    return () => clearInterval(interval);
  }, [location.pathname]);

  return (
    <>
      <Navbar />
      <AlertBanner />

      <main className="app-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/thong-tin" element={<ThongTinPage />} />
          <Route path="/tong-quan" element={<ThongTinPage />} />
          <Route path="/tong-quan-xa-dak-pxi" element={<ThongTinPage />} />
          <Route path="/tra-cuu" element={<TraCuuPage />} />
          <Route path="/co-cau-to-chuc" element={<CoCauToChucPage />} />
          <Route path="/huong-dan-bhxh" element={<HuongDanBHXHPage />} />
          <Route path="/huong-dan-vneid" element={<HuongDanVNeIDPage />} />
          <Route path="/huong-dan" element={<HelpPage />} />
          <Route path="/tro-giup" element={<HelpPage />} />
          <Route path="/thu-vien-anh" element={<ThuVienAnh />} />
          <Route path="/duoi-nuoc" element={<DuoiNuocPage />} />
          <Route path="/thien-tai" element={<ThienTaiPage />} />
          <Route path="/chay-rung" element={<ChayRungPage />} />
          <Route path="/quiz/:topic" element={<QuizGame />} />
          <Route path="/bau-cu" element={<Baucu />} />
          <Route path="/te-nan" element={<TeNanXaHoiPage />} />
          <Route path="/khao-sat" element={<KhaoSatPage />} />
          <Route path="/khao-sat/:id" element={<KhaoSatPage />} />
          <Route path="/:category" element={<AllFeaturesPage />} />
          <Route path="/alert" element={<TTSButton />} />
          <Route path="/drag-drop" element={<DragDrop />} />
          <Route path="/thu-tuc-hanh-chinh" element={<Thutuchanhchinh />} />
          <Route path="/thu-tuc-hanh-chinh/:slug" element={<ThuTucChiTiet />} />
          <Route path="/Ban-do" element={<Bando />} />
          <Route path="/ban-do" element={<Bando />} />
          <Route path="/chuyen-muc" element={<ChuyenMucPage />} />
          <Route path="/video" element={<VideoPage />} />
          <Route path="/chat" element={<ChatWindow />} />
          <Route path="/an-toan-giao-thong" element={<AnToanGiaoThongPage />} />
          <Route path="/phong-chong-lua-dao" element={<PhongChongLuaDaoPage />} />
          <Route path="/dak-pxi-hom-nay" element={<DakPxiTodayPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <GlobalVoicePlayer />
      <FloatingChatBot />
      <ScrollToTop />
    </>
  );
}
function ScrollToTop() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 300) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  return (
    <button
      className={`scroll-to-top-btn ${isVisible ? "visible" : ""}`}
      onClick={scrollToTop}
      aria-label="Cuộn lên đầu trang"
      title="Lên đầu trang"
      type="button"
    >
      <ChevronUp size={22} strokeWidth={2.6} className="scroll-top-icon" />
    </button>
  );
}

function App() {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth <= 768 : false
  );

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const mq = window.matchMedia("(max-width: 768px)");
    const onChange = (e) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  return (
    <MotionConfig reducedMotion={isMobile ? "always" : "user"}>
      <LanguageProvider>
        <FontSizeProvider>
          <div className="app-shell">
            <PremiumExperience />
            <Router>
              <AppLayout />
            </Router>
          </div>
        </FontSizeProvider>
      </LanguageProvider>
    </MotionConfig>
  );
}

export default App;
