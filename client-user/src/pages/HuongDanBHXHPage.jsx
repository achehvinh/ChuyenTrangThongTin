import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CreditCard,
  ExternalLink,
  Film,
  Landmark,
  Monitor,
  Phone,
  Smartphone,
} from 'lucide-react';
import VoiceReaderButton from '../components/VoiceReaderButton';
import './HuongDanBHXHPage.css';

const METHODS = [
  {
    id: 'vssid',
    tabLabel: 'App VssID',
    badge: 'Phổ biến nhất',
    title: 'Kiểm tra thẻ BHYT bằng ứng dụng VssID',
    Icon: Smartphone,
    btnLabel: 'Tải / Mở ứng dụng VssID',
    btnUrl: 'https://play.google.com/store/apps/details?id=com.vssid',
    steps: [
      {
        num: 1,
        title: 'Tải ứng dụng VssID về điện thoại',
        desc: 'Mở CH Play (Android) hoặc App Store (iPhone), tìm "VssID" rồi bấm Cài đặt.',
      },
      {
        num: 2,
        title: 'Đăng nhập bằng số CCCD',
        desc: 'Nhập số Căn cước công dân (12 số) hoặc mã thẻ BHYT và mật khẩu để đăng nhập.',
      },
      {
        num: 3,
        title: 'Xem thẻ BHYT & mã QR khám bệnh',
        desc: 'Chọn mục "Thẻ BHYT" để xem hạn sử dụng thẻ và đưa mã QR cho cơ sở y tế khi đi khám.',
      },
    ],
  },
  {
    id: 'vneid',
    tabLabel: 'App VNeID',
    badge: 'Tích hợp CCCD',
    title: 'Kiểm tra thẻ BHYT trên ứng dụng VNeID',
    Icon: CreditCard,
    btnLabel: 'Tải / Mở ứng dụng VNeID',
    btnUrl: 'https://play.google.com/store/apps/details?id=com.vnpt.vneid',
    steps: [
      {
        num: 1,
        title: 'Mở ứng dụng VNeID (Mức 2)',
        desc: 'Đăng nhập tài khoản VNeID đã được định danh điện tử mức độ 2 trên điện thoại.',
      },
      {
        num: 2,
        title: 'Vào mục "Ví giấy tờ"',
        desc: 'Bấm vào mục "Ví giấy tờ" ở thanh phía dưới và nhập mật mã 6 số cá nhân.',
      },
      {
        num: 3,
        title: 'Chọn "Thẻ Bảo hiểm y tế"',
        desc: 'Màn hình hiện đầy đủ thời hạn thẻ, nơi khám bệnh ban đầu và mã QR dùng đi khám ngay.',
      },
    ],
  },
  {
    id: 'bhxh-web',
    tabLabel: 'Cổng BHXH',
    badge: 'Không cần tải App',
    title: 'Tra cứu trực tiếp trên Cổng BHXH Việt Nam',
    Icon: Landmark,
    btnLabel: 'Mở trang tra cứu baohiemxahoi.gov.vn',
    btnUrl: 'https://baohiemxahoi.gov.vn/tracuu/Pages/tra-cuu-the-bao-hiem-y-te.aspx',
    steps: [
      {
        num: 1,
        title: 'Mở trang tra cứu BHXH Việt Nam',
        desc: 'Bấm nút xanh bên dưới để vào thẳng trang tra cứu chính thức của Bảo hiểm xã hội Việt Nam.',
      },
      {
        num: 2,
        title: 'Điền thông tin cá nhân',
        desc: 'Nhập Mã số BHXH (hoặc số thẻ BHYT), Họ tên, Ngày sinh và tích chọn "Tôi không phải người máy".',
      },
      {
        num: 3,
        title: 'Bấm "Tra cứu" để xem hạn thẻ',
        desc: 'Hệ thống hiển thị ngay thời hạn sử dụng thẻ BHYT và nơi đăng ký khám chữa bệnh ban đầu.',
      },
    ],
  },
  {
    id: 'dvc-web',
    tabLabel: 'Cổng DVC',
    badge: 'Cổng Quốc gia',
    title: 'Tra cứu trên Cổng Dịch vụ công Quốc gia',
    Icon: Monitor,
    btnLabel: 'Mở Cổng dichvucong.gov.vn',
    btnUrl: 'https://dichvucong.gov.vn',
    steps: [
      {
        num: 1,
        title: 'Truy cập dichvucong.gov.vn',
        desc: 'Bấm nút bên dưới để mở Cổng Dịch vụ công Quốc gia trên điện thoại hoặc máy tính.',
      },
      {
        num: 2,
        title: 'Đăng nhập bằng VNeID',
        desc: 'Chọn "Đăng nhập" ở góc trên phải rồi đăng nhập bằng tài khoản định danh VNeID.',
      },
      {
        num: 3,
        title: 'Xem thông tin thẻ BHYT',
        desc: 'Vào mục Thông tin cá nhân hoặc tìm từ khóa "Tra cứu thẻ BHYT" để kiểm tra hạn dùng.',
      },
    ],
  },
];

export default function HuongDanBHXHPage() {
  const [selectedId, setSelectedId] = useState('vssid');
  const current = METHODS.find((m) => m.id === selectedId) || METHODS[0];

  const voiceScript = `${current.title}. ${current.steps
    .map((s) => `Bước ${s.num}: ${s.title}. ${s.desc}`)
    .join(' ')}`;

  return (
    <div className="bhyt-clean-page">
      <div className="bhyt-clean-container">
        {/* Thanh đầu trang gọn gàng */}
        <header className="bhyt-clean-head">
          <div className="bhyt-clean-head-top">
            <Link to="/" className="bhyt-clean-back">
              <ArrowLeft size={14} />
              <span>Trang chủ</span>
            </Link>
            <VoiceReaderButton
              id={`bhyt-guide-${current.id}`}
              title={current.title}
              text={voiceScript}
              label="Nghe hướng dẫn"
              size="sm"
            />
          </div>

          <h1 className="bhyt-clean-title">KIỂM TRA THẺ BẢO HIỂM Y TẾ (BHYT)</h1>
          <p className="bhyt-clean-sub">
            Chọn 1 trong 4 cách dưới đây và làm theo đúng <strong>3 bước ngắn gọn</strong>.
          </p>
        </header>

        {/* Thanh chọn cách tra cứu (4 nút gọn) */}
        <div className="bhyt-method-tabs" role="tablist" aria-label="Chọn cách kiểm tra thẻ BHYT">
          {METHODS.map((m) => {
            const IconComp = m.Icon;
            const active = m.id === current.id;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`bhyt-method-tab ${active ? 'is-active' : ''}`}
                onClick={() => setSelectedId(m.id)}
              >
                <IconComp size={15} />
                <span>{m.tabLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Khung 3 bước hướng dẫn rõ ràng */}
        <section className="bhyt-steps-card" aria-label={current.title}>
          <div className="bhyt-steps-card-head">
            <h2>{current.title}</h2>
            <span className="bhyt-method-badge">{current.badge}</span>
          </div>

          <ol className="bhyt-steps-list">
            {current.steps.map((step) => (
              <li key={step.num} className="bhyt-step-item">
                <span className="bhyt-step-num" aria-hidden="true">
                  {step.num}
                </span>
                <div className="bhyt-step-body">
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="bhyt-steps-actions">
            <a
              href={current.btnUrl}
              target="_blank"
              rel="noreferrer"
              className="bhyt-primary-link"
            >
              <span>{current.btnLabel}</span>
              <ExternalLink size={15} />
            </a>
          </div>
        </section>

        {/* Khung Video hướng dẫn trực quan (huongdanbhyt.mp4) */}
        <section className="bhyt-video-card" aria-label="Video hướng dẫn kiểm tra thẻ BHYT">
          <div className="bhyt-video-head">
            <div className="bhyt-video-title-wrap">
              <span className="bhyt-video-icon" aria-hidden="true">
                <Film size={16} />
              </span>
              <div>
                <h2>Video hướng dẫn kiểm tra thẻ BHYT</h2>
                <p>Xem video thao tác trực tiếp từng bước trên điện thoại</p>
              </div>
            </div>
            <span className="bhyt-method-badge">Video trực quan</span>
          </div>

          <div className="bhyt-video-frame">
            <video
              src="/video/huongdanbhyt.mp4"
              controls
              playsInline
              preload="metadata"
              className="bhyt-video-el"
            >
              Trình duyệt của bạn không hỗ trợ phát video.
            </video>
          </div>
        </section>

        {/* Hỗ trợ gọi nhanh 1 chạm */}
        <section className="bhyt-support-bar" aria-label="Hỗ trợ trực tiếp">
          <div className="bhyt-support-label">Cần hỗ trợ kiểm tra thẻ BHYT? Bấm để gọi trực tiếp:</div>
          <div className="bhyt-support-links">
            <a href="tel:19009068" className="bhyt-call-btn bhyt-call-btn--red">
              <Phone size={14} />
              <span>Tổng đài BHXH: 1900 9068</span>
            </a>
            <a href="tel:0339310915" className="bhyt-call-btn bhyt-call-btn--navy">
              <Phone size={14} />
              <span>Phòng VH-XH xã: 0339.310.915</span>
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
