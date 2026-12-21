import HomeHero from '../components/HomeHero';
import HomePowerGridBg from '../components/HomePowerGridBg';
import HomeVideoShowcase from '../components/HomeVideoShowcase';
import PortalLinksSection from '../components/PortalLinksSection';
import QuickAccessSection from '../components/QuickAccessSection';
import Footer from './Footer';
import './HomePage.css';

export default function HomePage() {
  return (
    <div className="homepage-redesign">
      <HomePowerGridBg />
      <HomeHero />
      <div className="homepage-container">
        {/* ════════════════════════════════════════════════════════════════
           TRUY CẬP NHANH – 4 CHỨC NĂNG THIẾT YẾU ĐẶT NGAY DƯỚI ẢNH BÌA
           ════════════════════════════════════════════════════════════════ */}
        <QuickAccessSection />

        {/* ════════════════════════════════════════════════════════════════
           VIDEO HƯỚNG DẪN & TUYÊN TRUYỀN
           ════════════════════════════════════════════════════════════════ */}
        <HomeVideoShowcase />

        {/* ════════════════════════════════════════════════════════════════
           5 KHUNG VUÔNG LIÊN KẾT CỔNG THÔNG TIN CHÍNH THỐNG (TRÊN FOOTER)
           ════════════════════════════════════════════════════════════════ */}
        <PortalLinksSection />
      </div>

      <Footer />
    </div>
  );
}
