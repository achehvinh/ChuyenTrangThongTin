import { ArrowRight, PlayCircle, Search, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './HomeHero.css';

export default function HomeHero() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');

  const submit = (e) => {
    e.preventDefault();
    const term = q.trim();
    if (term) navigate(`/tra-cuu?q=${encodeURIComponent(term)}`);
  };

  const scrollToSection = (id) => {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section className="hh-hero" aria-labelledby="hh-title">
      <div className="hh-stage" aria-hidden="true">
        <div className="hh-bg" />
        <div className="hh-shade" />
        <div className="hh-glow" />
        <div className="hh-phone-light" />

        {/* Mạng lưới dữ liệu công nghệ góc trái dưới (Cyan phát sáng & nhấp nháy) */}
        <svg className="hh-cyber-mesh" viewBox="0 0 360 220" fill="none">
          <g stroke="#00f2fe" strokeWidth="1" strokeOpacity="0.42">
            <line x1="12" y1="84" x2="94" y2="128" />
            <line x1="94" y1="128" x2="42" y2="196" />
            <line x1="94" y1="128" x2="182" y2="152" />
            <line x1="182" y1="152" x2="128" y2="210" />
            <line x1="182" y1="152" x2="274" y2="188" />
            <line x1="42" y1="196" x2="128" y2="210" />
            <line x1="12" y1="84" x2="148" y2="74" />
            <line x1="148" y1="74" x2="94" y2="128" />
            <line x1="148" y1="74" x2="226" y2="112" />
            <line x1="226" y1="112" x2="182" y2="152" />
          </g>
          <g className="hh-mesh-flow" stroke="#67e8f9" strokeWidth="1.9" strokeLinecap="round">
            <path d="M12 84 L94 128 L182 152 L274 188" />
            <path d="M148 74 L94 128 L42 196 L128 210" />
          </g>
          <g fill="#00f2fe">
            <circle className="hh-spark-node hh-sn--1" cx="12" cy="84" r="3.4" />
            <circle className="hh-spark-node hh-sn--2" cx="94" cy="128" r="4.6" />
            <circle className="hh-spark-node hh-sn--3" cx="42" cy="196" r="3.6" />
            <circle className="hh-spark-node hh-sn--4" cx="182" cy="152" r="4.2" />
            <circle className="hh-spark-node hh-sn--2" cx="128" cy="210" r="3.8" />
            <circle className="hh-spark-node hh-sn--1" cx="274" cy="188" r="3" />
            <circle className="hh-spark-node hh-sn--3" cx="148" cy="74" r="2.8" />
            <circle className="hh-spark-node hh-sn--4" cx="226" cy="112" r="2.6" />
          </g>
        </svg>

        {/* Mạch điện tử công nghệ góc phải trên (Tím neon chạy xung) */}
        <svg className="hh-cyber-circuit" viewBox="0 0 280 150" fill="none">
          <g stroke="#a855f7" strokeWidth="1.2" strokeOpacity="0.48" strokeLinecap="round">
            <path d="M68 24 H164 L184 42 H276" />
            <path d="M110 50 H182 L202 68 H276" />
            <path d="M146 78 H212 L228 94 H276" />
          </g>
          <g className="hh-circuit-stream" stroke="#e879f9" strokeWidth="2" strokeLinecap="round">
            <path d="M68 24 H164 L184 42 H276" />
            <path d="M110 50 H182 L202 68 H276" />
          </g>
          <g fill="#c084fc">
            <circle className="hh-spark-node hh-sn--1" cx="68" cy="24" r="3" />
            <circle className="hh-spark-node hh-sn--3" cx="110" cy="50" r="2.8" />
            <circle className="hh-spark-node hh-sn--2" cx="146" cy="78" r="2.6" />
          </g>
        </svg>

        {/* Các vì sao & hạt sáng lấp lánh nhấp nháy bay chậm */}
        <div className="hh-particles">
          <span className="hh-p hh-p--1" />
          <span className="hh-p hh-p--2" />
          <span className="hh-p hh-p--3" />
          <span className="hh-p hh-p--4" />
          <span className="hh-p hh-p--5" />
          <span className="hh-p hh-p--6" />
          <span className="hh-p hh-p--7" />
          <span className="hh-p hh-p--8" />
          <span className="hh-star hh-star--1" />
          <span className="hh-star hh-star--2" />
          <span className="hh-star hh-star--3" />
          <span className="hh-star hh-star--4" />
          <span className="hh-star hh-star--5" />
          <span className="hh-star hh-star--6" />
        </div>
      </div>

      <div className="hh-inner">
        <div className="hh-copy">
          <span className="hh-eyebrow">
            <Sparkles size={14} /> Chuyển đổi số xã Đăk Pxi
          </span>
          <h1 id="hh-title" className="hh-title">
            Hướng dẫn thủ <span className="hh-title-grad">tục số</span>
            <br />
            <span className="hh-title-grad">Đăk Pxi</span>
          </h1>
          <p className="hh-sub">
            Hướng dẫn chi tiết · Tự điền biểu mẫu · Không cần đi lại, không cần gặp mặt
          </p>
          <div className="hh-cta-group">
            <button type="button" className="hh-cta" onClick={() => scrollToSection('truy-cap-nhanh')}>
              <span>Bắt đầu ngay</span> <ArrowRight size={18} />
            </button>
            <button type="button" className="hh-cta-glass" onClick={() => scrollToSection('video-huong-dan')}>
              <PlayCircle size={19} /> <span>Xem video hướng dẫn</span>
            </button>
          </div>
        </div>
      </div>

      <form className="hh-search" onSubmit={submit} role="search">
        <Search size={19} className="hh-search-icon" />
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Bạn cần làm giấy tờ, thủ tục gì hôm nay...?"
          aria-label="Tìm kiếm thủ tục"
        />
        <button type="submit">Tìm kiếm</button>
      </form>
    </section>
  );
}
