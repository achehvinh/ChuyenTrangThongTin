import { useEffect, useRef, useState } from 'react';
import { ExternalLink, Layers, Map, Maximize2, Minimize2, Navigation } from 'lucide-react';
import './BandoMinimal.css';

const DAK_PXI_LAT = 14.6619;
const DAK_PXI_LNG = 107.8842;

export default function Bando() {
  const [mapType, setMapType] = useState('m'); // m: Bản đồ | k: Vệ tinh
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [frameSizeKey, setFrameSizeKey] = useState(() =>
    typeof window !== 'undefined' ? Math.round(window.innerWidth / 60) : 0
  );
  const mapWrapRef = useRef(null);

  // Tự vẽ lại iframe Google Maps đúng giữa khung khi xoay màn hình hoặc đổi kích thước điện thoại/máy tính
  useEffect(() => {
    let timer = null;
    const onResize = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        setFrameSizeKey(Math.round(window.innerWidth / 60));
      }, 280);
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, []);

  const embedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    'Xã Đăk Pxi, huyện Đăk Hà, tỉnh Kon Tum'
  )}&t=${mapType}&z=14&ie=UTF8&iwloc=&output=embed`;

  const directMapUrl = `https://www.google.com/maps/search/?api=1&query=${DAK_PXI_LAT},${DAK_PXI_LNG}`;

  const handleToggleFullscreen = () => {
    const el = mapWrapRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  return (
    <div className="bdm-page">
      <div
        ref={mapWrapRef}
        className={`bdm-card ${isFullscreen ? 'is-fullscreen' : ''}`}
      >
        <div className="bdm-topbar">
          <div className="bdm-group">
            <button
              type="button"
              onClick={() => setMapType('m')}
              className={`bdm-btn ${mapType === 'm' ? 'is-active' : ''}`}
            >
              <Map size={14} />
              <span>Bản đồ</span>
            </button>

            <button
              type="button"
              onClick={() => setMapType('k')}
              className={`bdm-btn ${mapType === 'k' ? 'is-active' : ''}`}
            >
              <Layers size={14} />
              <span>Vệ tinh</span>
            </button>
          </div>

          <div className="bdm-group">
            <a
              href={directMapUrl}
              target="_blank"
              rel="noreferrer"
              className="bdm-btn bdm-btn--red"
            >
              <Navigation size={13} />
              <span>Chỉ đường</span>
              <ExternalLink size={11} />
            </a>

            <button
              type="button"
              onClick={handleToggleFullscreen}
              title={isFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
              aria-label="Toàn màn hình bản đồ"
              className="bdm-btn bdm-btn--icon"
            >
              {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            </button>
          </div>
        </div>

        <div className="bdm-frame-wrap">
          <iframe
            key={`${mapType}-${frameSizeKey}-${isFullscreen ? 'fs' : 'n'}`}
            src={embedUrl}
            title="Bản đồ xã Đăk Pxi"
            className="bdm-iframe"
            width="100%"
            height="100%"
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </div>
  );
}
