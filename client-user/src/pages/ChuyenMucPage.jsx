import axios from 'axios';
import { ArrowLeft, ArrowRight, Search, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FEATURES } from '../data';
import { getApiUrl, useRealtimeSync } from '../utils/apiConfig';
import './ChuyenMucPage.css';

function normalizeVi(str = '') {
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

export default function ChuyenMucPage() {
  const navigate = useNavigate();
  const [visibleFeatures, setVisibleFeatures] = useState(FEATURES);
  const [searchTerm, setSearchTerm] = useState('');

  const loadTopics = useCallback(() => {
    const apiBase = getApiUrl();
    axios
      .get(`${apiBase}/chuyen-muc/public`)
      .then((res) => {
        if (!res.data?.success || !Array.isArray(res.data.data)) return;
        const activeFromDb = res.data.data;
        const localByPath = new Map(FEATURES.map((f) => [f.path, f]));
        const synced = activeFromDb.map((item) => {
          const localMatch = localByPath.get(item.path);
          return {
            title: item.title || localMatch?.title || '',
            desc: item.desc || localMatch?.desc || '',
            path: item.path,
            image: item.image || localMatch?.image || '',
          };
        });
        setVisibleFeatures(synced);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadTopics();
  }, [loadTopics]);

  // Tự động đồng bộ Realtime khi Admin tạm ẩn hoặc kích hoạt chuyên mục
  useRealtimeSync('chuyen_muc', loadTopics);

  const filteredFeatures = useMemo(() => {
    const q = normalizeVi(searchTerm);
    if (!q) return visibleFeatures;
    return visibleFeatures.filter(
      (f) => normalizeVi(f.title).includes(q) || normalizeVi(f.desc).includes(q)
    );
  }, [visibleFeatures, searchTerm]);

  return (
    <div className="cmz-page">
      <div className="cmz-container">
        {/* ── ĐẦU TRANG GỌN SẠCH + TÌM NHANH ── */}
        <header className="cmz-header">
          <div className="cmz-header-top">
            <Link to="/" className="cmz-back-btn">
              <ArrowLeft size={14} />
              <span>Trang chủ</span>
            </Link>
          </div>
          <h1 className="cmz-title">TUYÊN TRUYỀN &amp; ĐỜI SỐNG</h1>
          <p className="cmz-subtitle">
            Cập nhật thông tin tuyên truyền, hướng dẫn pháp luật, kỹ năng và chính sách tại xã Đăk Pxi
          </p>
          <div className="cmz-divider" aria-hidden="true">
            <span />
          </div>

          <div className="cmz-search-wrap">
            <Search size={15} className="cmz-search-icon" aria-hidden="true" />
            <input
              type="text"
              className="cmz-search-input"
              placeholder="Tìm nhanh chuyên mục (ví dụ: giao thông, lừa đảo, bầu cử, VNeID...)"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Tìm nhanh chuyên mục"
            />
            {searchTerm && (
              <button
                type="button"
                className="cmz-search-clear"
                onClick={() => setSearchTerm('')}
                aria-label="Xóa từ khóa"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </header>

        {/* ── LƯỚI 3 CỘT THẲNG HÀNG ĐỒNG NHẤT (2 CỘT TRÊN ĐIỆN THOẠI) ── */}
        <section className="cmz-grid" aria-label="Danh sách chuyên mục">
          {filteredFeatures.length === 0 ? (
            <div className="cmz-empty">
              {searchTerm.trim()
                ? `Không tìm thấy chuyên mục phù hợp với "${searchTerm.trim()}".`
                : 'Hiện các chuyên mục đang được cập nhật. Bà con vui lòng quay lại sau!'}
            </div>
          ) : (
            filteredFeatures.map((feature, idx) => (
              <article
                key={feature.path || idx}
                className="cmz-card"
                onClick={() => navigate(feature.path)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    navigate(feature.path);
                  }
                }}
              >
                <div className="cmz-media">
                  <img
                    src={feature.image}
                    alt={feature.title}
                    className="cmz-img"
                    loading="lazy"
                  />
                </div>

                <div className="cmz-body">
                  <h2 className="cmz-card-title">{feature.title}</h2>
                  {feature.desc && <p className="cmz-card-desc">{feature.desc}</p>}
                  <div className="cmz-footer">
                    <span className="cmz-cta">
                      <span>Xem chi tiết</span>
                      <ArrowRight size={14} />
                    </span>
                  </div>
                </div>
              </article>
            ))
          )}
        </section>
      </div>
    </div>
  );
}
