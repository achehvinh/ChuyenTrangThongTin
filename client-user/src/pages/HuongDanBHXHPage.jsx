import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Landmark,
  Monitor,
  Play,
  ShieldCheck,
  Smartphone,
  Volume2,
  VolumeX,
  Wifi,
  X,
  ZoomIn,
} from 'lucide-react';
import './HuongDanBHXHPage.css';

const METHODS = [
  {
    id: 'vssid',
    type: 'app',
    badge: 'Phổ biến nhất',
    title: 'App VssID',
    subtitle: 'Tra cứu thẻ BHYT số',
    Icon: Smartphone,
    hinh: '/huong-dan/vssid.jpg',
    btnLabel: 'Tải ứng dụng VssID',
    btnUrl: 'https://play.google.com/store/apps/details?id=com.vssid',
    steps: [
      {
        num: 1,
        title: 'Tải ứng dụng VssID',
        desc: 'Mở CH Play (Android) hoặc App Store (iPhone), tìm "VssID" và bấm Cài đặt.',
        img: '/huong-dan/vssid_step1.jpg',
      },
      {
        num: 2,
        title: 'Đăng nhập tài khoản',
        desc: 'Nhập số CCCD 12 số (hoặc mã số thẻ BHYT) cùng mật khẩu cá nhân để vào ứng dụng.',
        img: '/huong-dan/vssid_step2.jpg',
      },
      {
        num: 3,
        title: 'Mở xem thẻ BHYT',
        desc: 'Chọn mục "Thẻ BHYT" để xem hạn sử dụng và xuất trình mã QR khi đi khám bệnh.',
        img: '/huong-dan/vssid_step3.jpg',
      },
    ],
  },
  {
    id: 'vneid',
    type: 'app',
    badge: 'Tích hợp CCCD',
    title: 'App VNeID',
    subtitle: 'Định danh điện tử',
    Icon: CreditCard,
    hinh: '/huong-dan/vneid.jpg',
    btnLabel: 'Tải ứng dụng VNeID',
    btnUrl: 'https://play.google.com/store/apps/details?id=com.vnpt.vneid',
    steps: [
      {
        num: 1,
        title: 'Dùng tài khoản Mức 2',
        desc: 'Mở ứng dụng VNeID trên điện thoại đã được kích hoạt định danh mức độ 2.',
        img: '/huong-dan/vneid_step1.jpg',
      },
      {
        num: 2,
        title: 'Vào mục Ví giấy tờ',
        desc: 'Chọn "Ví giấy tờ" trên màn hình chính và nhập mã Passcode 6 số của bạn.',
        img: '/huong-dan/vneid_step2.jpg',
      },
      {
        num: 3,
        title: 'Xem thẻ BHYT tích hợp',
        desc: 'Nhấn chọn "Thẻ Bảo hiểm y tế" để xem đầy đủ thông tin và mã QR đi khám bệnh.',
        img: '/huong-dan/vneid_step3.jpg',
      },
    ],
  },
  {
    id: 'bhxh-web',
    type: 'web',
    badge: 'Không cần tải App',
    title: 'baohiemxahoi.gov.vn',
    subtitle: 'Cổng tra cứu thẻ BHYT trực tuyến',
    Icon: Landmark,
    hinh: '/huong-dan/tracuubhyt.jpg',
    btnLabel: 'Mở trang tra cứu ngay',
    btnUrl: 'https://baohiemxahoi.gov.vn/tracuu/Pages/tra-cuu-the-bao-hiem-y-te.aspx',
    steps: [
      {
        num: 1,
        title: 'Mở trang tra cứu BHYT',
        desc: 'Truy cập baohiemxahoi.gov.vn bằng trình duyệt trên điện thoại hoặc máy tính.',
        img: '/huong-dan/bhxh_step1.jpg',
      },
      {
        num: 2,
        title: 'Chọn Tra cứu trực tuyến',
        desc: 'Nhấn vào mục "Tra cứu trực tuyến" rồi chọn "Tra cứu giá trị sử dụng thẻ BHYT".',
        img: '/huong-dan/bhxh_step2.jpg',
      },
      {
        num: 3,
        title: 'Điền thông tin & Xem kết quả',
        desc: 'Nhập số CCCD / mã thẻ BHYT, họ tên, ngày sinh và nhấn Tra cứu để xem hạn dùng thẻ.',
        img: '/huong-dan/bhxh_step3.jpg',
      },
    ],
  },
  {
    id: 'dvc-web',
    type: 'web',
    badge: 'Cổng Quốc gia',
    title: 'dichvucong.gov.vn',
    subtitle: 'Dịch vụ công Quốc gia',
    Icon: Monitor,
    hinh: '/huong-dan/tracuubhxh.jpg',
    btnLabel: 'Mở Cổng Dịch vụ công',
    btnUrl: 'https://dichvucong.gov.vn',
    steps: [
      {
        num: 1,
        title: 'Vào dichvucong.gov.vn',
        desc: 'Mở trình duyệt web và truy cập địa chỉ chính thức dichvucong.gov.vn.',
        img: '/huong-dan/dvc_step1.jpg',
      },
      {
        num: 2,
        title: 'Đăng nhập bằng VNeID',
        desc: 'Nhấn "Đăng nhập" ở góc trên phải, chọn tài khoản định danh điện tử VNeID.',
        img: '/huong-dan/dvc_step2.jpg',
      },
      {
        num: 3,
        title: 'Tra cứu thông tin BHYT',
        desc: 'Vào Hồ sơ cá nhân hoặc gõ tìm "Tra cứu thẻ BHYT" để xem thời hạn thẻ.',
        img: '/huong-dan/dvc_step3.jpg',
      },
    ],
  },
];

export default function HuongDanBHXHPage() {
  const [selectedId, setSelectedId] = useState('vssid');
  const [completed, setCompleted] = useState({});
  const [playingKey, setPlayingKey] = useState(null);
  const [zoomImg, setZoomImg] = useState(null);
  const audioRef = useRef(null);

  const current = METHODS.find((m) => m.id === selectedId) || METHODS[0];
  const CurrentIcon = current.Icon;
  const doneCount = current.steps.filter((s) => completed[`${current.id}_${s.num}`]).length;
  const progressPct = Math.round((doneCount / current.steps.length) * 100);

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setPlayingKey(null);
  };

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setZoomImg(null);
    };
    if (zoomImg) window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomImg]);

  const handleSelectMethod = (id) => {
    setSelectedId(id);
    stopAudio();
  };

  const handleToggleDone = (stepNum) => {
    const key = `${current.id}_${stepNum}`;
    setCompleted((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSpeakStep = (step) => {
    const key = `${current.id}_${step.num}`;
    if (playingKey === key) {
      stopAudio();
      return;
    }
    stopAudio();
    setPlayingKey(key);

    if ('speechSynthesis' in window) {
      const utter = new SpeechSynthesisUtterance(
        `Bước ${step.num}: ${step.title}. ${step.desc}`
      );
      utter.lang = 'vi-VN';
      utter.rate = 0.96;
      utter.onend = () => setPlayingKey(null);
      utter.onerror = () => setPlayingKey(null);
      window.speechSynthesis.speak(utter);
    } else {
      const audio = new Audio('/huong-dan/vssidweb_step1.mp3');
      audioRef.current = audio;
      audio
        .play()
        .then(() => {
          audio.onended = () => setPlayingKey(null);
        })
        .catch(() => setPlayingKey(null));
    }
  };

  return (
    <div className="bhx2-page">
      <div className="bhx2-container">
        {/* ── 1. HEADER ĐƠN GIẢN, DỄ HIỂU ── */}
        <header className="bhx2-header">
          <Link to="/" className="bhx2-back-btn">
            <ArrowLeft size={16} />
            <span>Trang chủ</span>
          </Link>

          <div className="bhx2-hero-text">
            <h1 className="bhx2-title">Tra cứu thẻ BHYT tại nhà</h1>
            <p className="bhx2-subtitle">
              Xem nhanh <strong>video hướng dẫn</strong> bên dưới hoặc chọn 1 cách tra cứu thẻ <strong>Bảo hiểm Y tế (BHYT)</strong> để làm theo từng bước.
            </p>
          </div>
        </header>

        {/* ── 2. VIDEO HƯỚNG DẪN FULL ĐẸP ĐƯA LÊN ĐẦU TIÊN ── */}
        <section className="bhx2-video-hero" aria-label="Video hướng dẫn tra cứu thẻ BHYT">
          <div className="bhx2-video-hero-top">
            <div className="bhx2-box-head">
              <span className="bhx2-play-badge">
                <Play size={16} />
              </span>
              <div>
                <h2>Video hướng dẫn tra cứu thẻ BHYT qua Website</h2>
                <p>Xem trực tiếp hướng dẫn thao tác chi tiết từng bước ngay tại nhà</p>
              </div>
            </div>
          </div>

          <div className="bhx2-video-stage">
            <video
              className="bhx2-video bhx2-video--hero"
              controls
              playsInline
              preload="metadata"
            >
              <source src="/video/huongdanbhyt.mp4" type="video/mp4" />
            </video>
          </div>
        </section>

        {/* ── 3. THANH CHỌN 5 CÁCH TRA CỨU (1 CHẠM, KHÔNG RƯỜM RÀ) ── */}
        <section className="bhx2-method-bar" aria-label="Chọn cách tra cứu">
          {METHODS.map((item) => {
            const Icon = item.Icon;
            const isActive = item.id === current.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`bhx2-method-btn ${isActive ? 'is-active' : ''}`}
                onClick={() => handleSelectMethod(item.id)}
              >
                <span className="bhx2-method-ico">
                  <Icon size={18} />
                </span>
                <span className="bhx2-method-info">
                  <strong>{item.title}</strong>
                  <small>{item.type === 'app' ? 'Qua App điện thoại' : 'Qua Website'}</small>
                </span>
              </button>
            );
          })}
        </section>

        {/* ── 3. LỘ TRÌNH 3 BƯỚC TRỰC QUAN (HIỂN THỊ RÕ CẢ 3 BƯỚC CÙNG LÚC) ── */}
        <AnimatePresence mode="wait">
          <motion.section
            key={current.id}
            className="bhx2-guide-card"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Dải thông tin kênh đang chọn + tiến độ + nút mở ngay */}
            <div className="bhx2-guide-top">
              <div className="bhx2-channel-summary">
                <span className="bhx2-channel-big-ico">
                  <CurrentIcon size={22} />
                </span>
                <div>
                  <div className="bhx2-channel-name-row">
                    <h2>{current.title}</h2>
                    <span className="bhx2-channel-badge">{current.badge}</span>
                  </div>
                  <p>{current.subtitle} · Hoàn thành {doneCount}/3 bước</p>
                </div>
              </div>

              <a
                href={current.btnUrl}
                target="_blank"
                rel="noreferrer"
                className="bhx2-primary-cta"
              >
                <span>{current.btnLabel}</span>
                <ExternalLink size={16} />
              </a>
            </div>

            {/* Thanh tiến độ trực quan */}
            <div className="bhx2-progress-track" aria-hidden="true">
              <div className="bhx2-progress-fill" style={{ width: `${Math.max(8, progressPct)}%` }} />
            </div>

            {/* 3 CỘT BƯỚC THỰC HIỆN HIỂN THỊ SONG SONG RÕ RÀNG */}
            <div className="bhx2-steps-grid">
              {current.steps.map((step, idx) => {
                const key = `${current.id}_${step.num}`;
                const isDone = Boolean(completed[key]);
                const isSpeaking = playingKey === key;

                return (
                  <article
                    key={step.num}
                    className={`bhx2-step-card ${isDone ? 'is-done' : ''}`}
                  >
                    {/* Mũi tên nối bước trên desktop */}
                    {idx < 2 && (
                      <span className="bhx2-step-connector" aria-hidden="true">
                        <ArrowRight size={16} />
                      </span>
                    )}

                    {/* Đầu thẻ: Số bước lớn + Tiêu đề rõ ràng */}
                    <div className="bhx2-step-head">
                      <span className="bhx2-step-num">
                        {isDone ? <Check size={18} /> : `0${step.num}`}
                      </span>
                      <div>
                        <span className="bhx2-step-kicker">Bước {step.num}</span>
                        <h3 className="bhx2-step-title">{step.title}</h3>
                      </div>
                    </div>

                    {/* Ảnh minh họa trực quan (bấm để phóng to) */}
                    <div
                      className="bhx2-step-media"
                      role="button"
                      tabIndex={0}
                      onClick={() => setZoomImg(step.img || current.hinh)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setZoomImg(step.img || current.hinh);
                        }
                      }}
                    >
                      <img
                        src={step.img || current.hinh}
                        alt={step.title}
                        loading="lazy"
                        onError={(e) => {
                          const fb = new URL(current.hinh, window.location.origin).href;
                          if (e.target.src !== fb) e.target.src = current.hinh;
                        }}
                      />
                      <span className="bhx2-zoom-pill">
                        <ZoomIn size={13} />
                        <span>Phóng to</span>
                      </span>
                    </div>

                    {/* Mô tả ngắn gọn, chữ to rõ dễ đọc */}
                    <p className="bhx2-step-desc">{step.desc}</p>

                    {/* 2 nút hành động gọn gàng */}
                    <div className="bhx2-step-actions">
                      <button
                        type="button"
                        className={`bhx2-act-btn bhx2-act-btn--audio ${isSpeaking ? 'is-playing' : ''}`}
                        onClick={() => handleSpeakStep(step)}
                      >
                        {isSpeaking ? <VolumeX size={15} /> : <Volume2 size={15} />}
                        <span>{isSpeaking ? 'Dừng' : 'Nghe'}</span>
                      </button>

                      <button
                        type="button"
                        className={`bhx2-act-btn bhx2-act-btn--done ${isDone ? 'is-done' : ''}`}
                        onClick={() => handleToggleDone(step.num)}
                      >
                        <CheckCircle2 size={15} />
                        <span>{isDone ? 'Đã xong' : 'Xong bước này'}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </motion.section>
        </AnimatePresence>

        {/* ── 5. CẦN CHUẨN BỊ & HỖ TRỢ (TOÀN CHIỀU RỘNG GỌN ĐẸP) ── */}
        <section className="bhx2-support-section">
          <div className="bhx2-support-box">
            <div className="bhx2-box-head">
              <ShieldCheck size={18} />
              <h3>Cần chuẩn bị &amp; Hỗ trợ</h3>
            </div>

            <div className="bhx2-support-grid">
              <ul className="bhx2-checklist">
                <li>
                  <CreditCard size={18} />
                  <span>Thẻ Căn cước công dân (12 số) hoặc mã số thẻ BHYT</span>
                </li>
                <li>
                  <Wifi size={18} />
                  <span>Điện thoại hoặc máy tính có kết nối Internet</span>
                </li>
                <li>
                  <CheckCircle2 size={18} />
                  <span>Kiểm tra hạn dùng, nơi khám chữa bệnh BHYT hoàn toàn miễn phí</span>
                </li>
              </ul>
            </div>
          </div>
        </section>
      </div>

      {/* ── LIGHTBOX PHÓNG TO ẢNH ── */}
      {zoomImg && (
        <div
          className="bhx2-lightbox"
          role="dialog"
          aria-modal="true"
          onClick={() => setZoomImg(null)}
        >
          <button
            type="button"
            className="bhx2-lightbox-close"
            onClick={() => setZoomImg(null)}
            aria-label="Đóng ảnh phóng to"
          >
            <X size={20} />
          </button>
          <img
            src={zoomImg}
            alt="Ảnh minh họa phóng to"
            className="bhx2-lightbox-img"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
