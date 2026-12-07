import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  Check,
  CreditCard,
  ExternalLink,
  Globe,
  Landmark,
  Layers,
  Monitor,
  Phone,
  Play,
  Smartphone,
  Volume2,
  VolumeX,
  X,
  ZoomIn,
} from 'lucide-react';
import './HuongDanBHXHPage.css';

const HUONG_DAN_APP = [
  {
    id: 1,
    title: 'App VssID',
    subtitle: 'BHXH Việt Nam',
    accent: '#38bdf8',
    Icon: Smartphone,
    hinh: '/huong-dan/vssid.jpg',
    steps: [
      {
        num: 1,
        title: 'Tải ứng dụng VssID',
        desc: 'Tìm và cài đặt "VssID" trên Google Play hoặc App Store.',
        img: '/huong-dan/vssid_step1.jpg',
      },
      {
        num: 2,
        title: 'Đăng nhập tài khoản',
        desc: 'Nhập mã số BHXH (hoặc số CCCD 12 số) và mật khẩu cá nhân.',
        img: '/huong-dan/vssid_step2.jpg',
      },
      {
        num: 3,
        title: 'Xem thẻ BHYT',
        desc: 'Chọn mục "Thẻ BHYT" để xem hạn dùng và mã QR đi khám bệnh.',
        img: '/huong-dan/vssid_step3.jpg',
      },
    ],
    btn: {
      label: 'Tải VssID',
      url: 'https://play.google.com/store/apps/details?id=com.vssid',
    },
  },
  {
    id: 2,
    title: 'Sức khỏe điện tử',
    subtitle: 'Bộ Y tế',
    accent: '#22d3ee',
    Icon: Activity,
    hinh: '/huong-dan/suckhoe.jpg',
    steps: [
      {
        num: 1,
        title: 'Cài đặt ứng dụng',
        desc: 'Tải "Sức khỏe điện tử" trên CH Play hoặc App Store.',
        img: '/huong-dan/suckhoe_step1.jpg',
      },
      {
        num: 2,
        title: 'Đăng nhập bằng CCCD',
        desc: 'Đăng ký hoặc đăng nhập bằng số điện thoại và số CCCD.',
        img: '/huong-dan/suckhoe_step2.jpg',
      },
      {
        num: 3,
        title: 'Mở thông tin thẻ BHYT',
        desc: 'Vào mục "Thẻ BHYT" để kiểm tra mã thẻ và thời hạn sử dụng.',
        img: '/huong-dan/suckhoe_step3.jpg',
      },
    ],
    btn: {
      label: 'Tải Sức khỏe điện tử',
      url: 'https://play.google.com/store/apps/details?id=vn.gov.moh.sk',
    },
  },
  {
    id: 3,
    title: 'App VNeID',
    subtitle: 'Định danh điện tử',
    accent: '#a78bfa',
    Icon: CreditCard,
    hinh: '/huong-dan/vneid.jpg',
    steps: [
      {
        num: 1,
        title: 'Dùng tài khoản Mức 2',
        desc: 'Đăng nhập VNeID đã kích hoạt định danh mức độ 2.',
        img: '/huong-dan/vneid_step1.jpg',
      },
      {
        num: 2,
        title: 'Mở Ví giấy tờ',
        desc: 'Chọn "Ví giấy tờ" và nhập mã Passcode cá nhân.',
        img: '/huong-dan/vneid_step2.jpg',
      },
      {
        num: 3,
        title: 'Xem thẻ BHYT tích hợp',
        desc: 'Chọn "Bảo hiểm y tế" để xem ảnh thẻ và mã QR.',
        img: '/huong-dan/vneid_step3.jpg',
      },
    ],
    btn: {
      label: 'Tải VNeID',
      url: 'https://play.google.com/store/apps/details?id=com.vnpt.vneid',
    },
  },
];

const HUONG_DAN_WEB = [
  {
    id: 101,
    title: 'baohiemxahoi.gov.vn',
    subtitle: 'Cổng BHXH Việt Nam',
    accent: '#34d399',
    Icon: Landmark,
    hinh: '/huong-dan/tracuubhyt.jpg',
    steps: [
      {
        num: 1,
        title: 'Mở website BHXH',
        desc: 'Truy cập baohiemxahoi.gov.vn trên điện thoại hoặc máy tính.',
        img: '/huong-dan/bhxh_step1.jpg',
      },
      {
        num: 2,
        title: 'Chọn Tra cứu trực tuyến',
        desc: 'Nhấn mục "Tra cứu trực tuyến" → "Tra cứu giá trị thẻ BHYT".',
        img: '/huong-dan/bhxh_step2.jpg',
      },
      {
        num: 3,
        title: 'Nhập thông tin & Tra cứu',
        desc: 'Điền mã số BHXH/CCCD, họ tên, ngày sinh rồi bấm Tra cứu.',
        img: '/huong-dan/bhxh_step3.jpg',
      },
    ],
    btn: {
      label: 'Vào trang tra cứu',
      url: 'https://baohiemxahoi.gov.vn/tracuu/Pages/tra-cuu-the-bao-hiem-y-te.aspx',
    },
  },
  {
    id: 102,
    title: 'dichvucong.gov.vn',
    subtitle: 'Dịch vụ công Quốc gia',
    accent: '#60a5fa',
    Icon: Monitor,
    hinh: '/huong-dan/tracuubhxh.jpg',
    steps: [
      {
        num: 1,
        title: 'Mở Cổng Dịch vụ công',
        desc: 'Truy cập dichvucong.gov.vn bằng trình duyệt web.',
        img: '/huong-dan/dvc_step1.jpg',
      },
      {
        num: 2,
        title: 'Đăng nhập bằng VNeID',
        desc: 'Nhấn "Đăng nhập" và chọn tài khoản định danh điện tử VNeID.',
        img: '/huong-dan/dvc_step2.jpg',
      },
      {
        num: 3,
        title: 'Xem thông tin BHYT',
        desc: 'Vào hồ sơ cá nhân hoặc tìm "Tra cứu thẻ BHYT" để xem kết quả.',
        img: '/huong-dan/dvc_step3.jpg',
      },
    ],
    btn: {
      label: 'Vào Dịch vụ công',
      url: 'https://dichvucong.gov.vn',
    },
  },
];

export default function HuongDanBHXHPage() {
  const [tab, setTab] = useState('app'); // 'app' | 'web'
  const [selectedId, setSelectedId] = useState(1);
  const [activeStep, setActiveStep] = useState(1); // 1 | 2 | 3 | 0 (all)
  const [completed, setCompleted] = useState({});
  const [playingStep, setPlayingStep] = useState(null);
  const [zoomImg, setZoomImg] = useState(null);
  const audioRef = useRef(null);

  const list = tab === 'app' ? HUONG_DAN_APP : HUONG_DAN_WEB;
  const current = list.find((item) => item.id === selectedId) || list[0];
  const doneCount = current.steps.filter((s) => completed[`${current.id}_${s.num}`]).length;
  const visibleSteps =
    activeStep === 0
      ? current.steps
      : current.steps.filter((s) => s.num === activeStep);

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setPlayingStep(null);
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

  const handleTabChange = (nextTab) => {
    setTab(nextTab);
    const nextList = nextTab === 'app' ? HUONG_DAN_APP : HUONG_DAN_WEB;
    setSelectedId(nextList[0].id);
    setActiveStep(1);
    stopAudio();
  };

  const handleToggleDone = (stepNum) => {
    const key = `${current.id}_${stepNum}`;
    const nextVal = !completed[key];
    setCompleted((prev) => ({ ...prev, [key]: nextVal }));
    if (nextVal && activeStep > 0 && activeStep < 3) {
      setActiveStep(activeStep + 1);
    }
  };

  const handlePlayStep = (step) => {
    if (playingStep === step.num) {
      stopAudio();
      return;
    }
    stopAudio();
    setPlayingStep(step.num);

    const audio = new Audio('/huong-dan/vssidweb_step1.mp3');
    audioRef.current = audio;
    audio
      .play()
      .then(() => {
        audio.onended = () => setPlayingStep(null);
      })
      .catch(() => {
        if ('speechSynthesis' in window) {
          const u = new SpeechSynthesisUtterance(`Bước ${step.num}: ${step.title}. ${step.desc}`);
          u.lang = 'vi-VN';
          u.rate = 0.96;
          u.onend = () => setPlayingStep(null);
          u.onerror = () => setPlayingStep(null);
          window.speechSynthesis.speak(u);
        } else {
          setPlayingStep(null);
        }
      });
  };

  const CurrentIcon = current.Icon;

  return (
    <div className="bhx-page">
      {/* Ánh sáng nền đồng bộ với Trang chủ */}
      <div className="bhx-ambient" aria-hidden="true">
        <span className="bhx-glow bhx-glow--purple" />
        <span className="bhx-glow bhx-glow--cyan" />
      </div>

      <div className="bhx-container">
        {/* ── HEADER GỌN NHẸ ── */}
        <header className="bhx-header">
          <Link to="/" className="bhx-back-link">
            <ArrowLeft size={16} />
            <span>Trang chủ</span>
          </Link>

          <div className="bhx-title-row">
            <div>
              <h1 className="bhx-title">Tra cứu thẻ BHYT &amp; BHXH tại nhà</h1>
              <p className="bhx-subtitle">
                Chỉ cần số CCCD và điện thoại — xem nhanh trong 3 bước.
              </p>
            </div>

            {/* Chuyển nhanh App / Website */}
            <div className="bhx-mode-switch" role="tablist" aria-label="Cách tra cứu">
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'app'}
                className={`bhx-mode-btn ${tab === 'app' ? 'is-active' : ''}`}
                onClick={() => handleTabChange('app')}
              >
                <Smartphone size={16} />
                <span>Qua App</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'web'}
                className={`bhx-mode-btn ${tab === 'web' ? 'is-active' : ''}`}
                onClick={() => handleTabChange('web')}
              >
                <Globe size={16} />
                <span>Qua Website</span>
              </button>
            </div>
          </div>
        </header>

        {/* ── CHỌN ỨNG DỤNG / WEBSITE (NGANG GỌN) ── */}
        <section className="bhx-channel-strip" aria-label="Chọn kênh tra cứu">
          {list.map((item) => {
            const Icon = item.Icon;
            const isSelected = item.id === current.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`bhx-channel-card ${isSelected ? 'is-active' : ''}`}
                onClick={() => {
                  setSelectedId(item.id);
                  setActiveStep(1);
                  stopAudio();
                }}
              >
                <span
                  className="bhx-channel-icon"
                  style={{ '--accent': item.accent }}
                >
                  <Icon size={18} />
                </span>
                <span className="bhx-channel-texts">
                  <strong>{item.title}</strong>
                  <small>{item.subtitle}</small>
                </span>
              </button>
            );
          })}
        </section>

        {/* ── KHUNG HƯỚNG DẪN CHÍNH ── */}
        <main className="bhx-guide-shell">
          {/* Thanh tiêu đề kênh + nút mở link */}
          <div className="bhx-guide-head">
            <div className="bhx-guide-channel">
              <span
                className="bhx-guide-ico"
                style={{ '--accent': current.accent }}
              >
                <CurrentIcon size={20} />
              </span>
              <div>
                <h2>{current.title}</h2>
                <span>{current.subtitle}</span>
              </div>
            </div>

            <a
              href={current.btn.url}
              target="_blank"
              rel="noreferrer"
              className="bhx-cta-btn"
            >
              <span>{current.btn.label}</span>
              <ExternalLink size={15} />
            </a>
          </div>

          {/* Thanh chọn bước đơn giản */}
          <div className="bhx-step-bar">
            <div className="bhx-step-pills">
              {[1, 2, 3].map((num) => {
                const isDone = Boolean(completed[`${current.id}_${num}`]);
                return (
                  <button
                    key={num}
                    type="button"
                    className={`bhx-step-pill ${activeStep === num ? 'is-active' : ''} ${
                      isDone ? 'is-done' : ''
                    }`}
                    onClick={() => {
                      setActiveStep(num);
                      stopAudio();
                    }}
                  >
                    {isDone && <Check size={14} />}
                    <span>Bước {num}</span>
                  </button>
                );
              })}

              <button
                type="button"
                className={`bhx-step-pill bhx-step-pill--all ${activeStep === 0 ? 'is-active' : ''}`}
                onClick={() => {
                  setActiveStep(0);
                  stopAudio();
                }}
              >
                <Layers size={14} />
                <span>Xem cả 3 bước</span>
              </button>
            </div>

            <span className="bhx-progress-pill">
              Hoàn thành: <strong>{doneCount}/3</strong>
            </span>
          </div>

          {/* Nội dung từng bước */}
          <div className="bhx-steps-list">
            {visibleSteps.map((step) => {
              const isDone = Boolean(completed[`${current.id}_${step.num}`]);
              const isPlaying = playingStep === step.num;
              return (
                <article key={step.num} className="bhx-step-card">
                  <div className="bhx-step-info">
                    <span className="bhx-step-badge">Bước {step.num}</span>
                    <h3 className="bhx-step-title">{step.title}</h3>
                    <p className="bhx-step-desc">{step.desc}</p>

                    <div className="bhx-step-actions">
                      <button
                        type="button"
                        className={`bhx-btn bhx-btn--audio ${isPlaying ? 'is-playing' : ''}`}
                        onClick={() => handlePlayStep(step)}
                      >
                        {isPlaying ? <VolumeX size={16} /> : <Volume2 size={16} />}
                        <span>{isPlaying ? 'Dừng đọc' : 'Nghe hướng dẫn'}</span>
                      </button>

                      <button
                        type="button"
                        className={`bhx-btn bhx-btn--done ${isDone ? 'is-done' : ''}`}
                        onClick={() => handleToggleDone(step.num)}
                      >
                        <Check size={16} />
                        <span>{isDone ? 'Đã xong' : 'Đánh dấu xong'}</span>
                      </button>
                    </div>
                  </div>

                  <div
                    className="bhx-step-media"
                    onClick={() => setZoomImg(step.img || current.hinh)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        setZoomImg(step.img || current.hinh);
                      }
                    }}
                  >
                    <img
                      src={step.img || current.hinh}
                      alt={step.title}
                      loading="lazy"
                      onError={(e) => {
                        const fallback = new URL(current.hinh, window.location.origin).href;
                        if (e.target.src !== fallback) e.target.src = current.hinh;
                      }}
                    />
                    <span className="bhx-zoom-chip">
                      <ZoomIn size={14} />
                      <span>Phóng to</span>
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </main>

        {/* ── VIDEO HƯỚNG DẪN + TỔNG ĐÀI GỌN ── */}
        <section className="bhx-bottom-grid">
          <div className="bhx-video-card">
            <div className="bhx-video-head">
              <Play size={16} />
              <span>
                {tab === 'app'
                  ? 'Video hướng dẫn qua App điện thoại'
                  : 'Video hướng dẫn qua Website'}
              </span>
            </div>
            <video
              key={tab}
              className="bhx-video-player"
              controls
              playsInline
              preload="metadata"
            >
              <source
                src={tab === 'app' ? '/video/huongdan-bhyt.mp4' : '/video/huongdan-bhytweb.mp4'}
                type="video/mp4"
              />
            </video>
          </div>

          <div className="bhx-help-bar">
            <div className="bhx-help-left">
              <span className="bhx-help-ico">
                <Phone size={18} />
              </span>
              <div>
                <strong>Cần hỗ trợ thêm?</strong>
                <p>Gọi tổng đài BHXH Việt Nam (8:00 – 17:30, Thứ 2 – Thứ 6).</p>
              </div>
            </div>
            <a href="tel:19009068" className="bhx-hotline-btn">
              1900 9068
            </a>
          </div>
        </section>
      </div>

      {/* ── LIGHTBOX PHÓNG TO ẢNH ── */}
      {zoomImg && (
        <div
          className="bhx-lightbox"
          role="dialog"
          aria-modal="true"
          onClick={() => setZoomImg(null)}
        >
          <button
            type="button"
            className="bhx-lightbox-close"
            onClick={() => setZoomImg(null)}
            aria-label="Đóng"
          >
            <X size={20} />
          </button>
          <img
            src={zoomImg}
            alt="Ảnh hướng dẫn phóng to"
            className="bhx-lightbox-img"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
