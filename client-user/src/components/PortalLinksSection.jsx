import { ExternalLink, Sparkles } from 'lucide-react';
import './PortalLinksSection.css';

const PORTAL_LINKS = [
  {
    id: 'dakpxi',
    name: 'Trang Thông tin điện tử xã Đăk Pxi',
    domain: 'dakpxi.quangngai.gov.vn',
    href: 'https://dakpxi.quangngai.gov.vn/',
    logo: '/portals/quoc-huy.png',
    fit: 'contain',
    tone: 'cyan',
  },
  {
    id: 'dvcqg',
    name: 'Cổng Dịch vụ công Quốc gia',
    domain: 'dichvucong.gov.vn',
    href: 'https://dichvucong.gov.vn/',
    logo: '/portals/dvcqg.jpg',
    fit: 'banner',
    tone: 'blue',
  },
  {
    id: 'quangngai',
    name: 'Cổng TTĐT tỉnh Quảng Ngãi',
    domain: 'quangngai.gov.vn',
    href: 'https://quangngai.gov.vn/',
    logo: '/portals/quoc-huy.png',
    fit: 'contain',
    tone: 'violet',
  },
  {
    id: 'bhyt',
    name: 'Bảo hiểm Y tế – BHXH Việt Nam',
    domain: 'baohiemxahoi.gov.vn',
    href: 'https://baohiemxahoi.gov.vn/',
    logo: '/portals/bhxh.png',
    fit: 'contain',
    tone: 'emerald',
  },
  {
    id: 'vneid',
    name: 'Định danh điện tử VNeID',
    domain: 'vneid.gov.vn',
    href: 'https://vneid.gov.vn/',
    logo: '/portals/vneid.png',
    fit: 'cover',
    tone: 'rose',
  },
];

export default function PortalLinksSection() {
  return (
    <section className="plx-section" aria-labelledby="plx-heading">
      <div className="plx-head">
        <span className="plx-eyebrow">
          <Sparkles size={13} /> Liên kết Cổng thông tin chính thống
        </span>
        <h2 id="plx-heading" className="plx-title">
          Liên kết trang điện tử
        </h2>
      </div>

      <div className="plx-grid">
        {PORTAL_LINKS.map(({ id, name, domain, href, logo, fit, tone }, idx) => (
          <a
            key={id}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={`plx-tile plx-tone--${tone}`}
            style={{ '--plx-delay': `${idx * 70}ms` }}
          >
            <span className="plx-tile-glow" aria-hidden="true" />

            {/* Khung ảnh đại diện lớn nổi bật */}
            <span className={`plx-media-box plx-media--${fit}`}>
              <img
                src={logo}
                alt={`Biểu trưng ${name}`}
                className="plx-media-img"
                loading="lazy"
              />
              <span className="plx-ext-badge" aria-hidden="true">
                <ExternalLink size={14} />
              </span>
            </span>

            <span className="plx-tile-body">
              <span className="plx-tile-name">{name}</span>
              <span className="plx-domain-pill">{domain}</span>
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
