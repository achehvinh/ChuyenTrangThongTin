import axios from 'axios';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { getApiUrl, getUserPortalUrl, useRealtimeSync } from '../utils/apiConfig';
import './Dashboard.css';

function GlassTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="dash-glass-tooltip">
      <div className="dash-tooltip-title">{label}</div>
      {payload.map((entry, idx) => (
        <div className="dash-tooltip-row" key={idx}>
          <span className="dash-tooltip-dot" style={{ background: entry.color }} />
          <span>{entry.name}:</span>
          <strong>{Number(entry.value || 0).toLocaleString('vi-VN')}</strong>
        </div>
      ))}
    </div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const userPortalUrl = getUserPortalUrl();

  const [loading, setLoading] = useState(true);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [chartType, setChartType] = useState('area'); // area | bar

  const [metrics, setMetrics] = useState({
    totalTthc: 0,
    toanTrinhTthc: 0,
    motPhanTthc: 0,
    totalTopics: 0,
    activeTopics: 0,
    totalMedia: 0,
    activeMedia: 0,
    totalMediaViews: 0,
    totalVideos: 0,
    activeVideos: 0,
    featuredVideos: 0,
    totalVideoViews: 0,
    totalSurveys: 0,
    activeSurveys: 0,
    totalSurveyResponses: 0,
    totalQuizEntries: 0,
    totalPageHits: 0,
  });

  const [timeline, setTimeline] = useState([]);
  const [villageBoard, setVillageBoard] = useState([]);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('admin_token');
      const [res, lbRes] = await Promise.all([
        axios.get(`${getApiUrl()}/sync/dashboard`, {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 12000,
        }),
        axios
          .get(`${getApiUrl()}/sync/village-leaderboard`, { timeout: 8000 })
          .catch(() => null),
      ]);
      if (res.data?.success) {
        if (res.data.metrics) {
          setMetrics((prev) => ({ ...prev, ...res.data.metrics }));
        }
        if (Array.isArray(res.data.timeline)) setTimeline(res.data.timeline);
        setLastSyncedAt(
          new Date().toLocaleTimeString('vi-VN', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          }),
        );
      }
      if (lbRes?.data?.success && Array.isArray(lbRes.data.villages)) {
        setVillageBoard(lbRes.data.villages);
      }
    } catch {
      // Giữ trạng thái hiện tại nếu backend tạm gián đoạn
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  // Đồng bộ Realtime trên toàn bộ phân hệ đang hoạt động
  useRealtimeSync(['surveys', 'chuyen_muc', 'media', 'videos', 'tthc'], fetchDashboard);

  // 6 thẻ KPI chính khớp 100% các phân hệ thật giữa Admin & User
  const kpiCards = useMemo(
    () => [
      {
        title: 'Danh mục TTHC Tập trung',
        value: metrics.totalTthc,
        tag: '12 lĩnh vực',
        sub: `${metrics.toanTrinhTthc} toàn trình • ${metrics.motPhanTthc} một phần`,
        path: '/quan-ly-tthc',
        accent: '#2563eb',
        soft: 'rgba(37, 99, 235, 0.14)',
        grad: 'linear-gradient(90deg, #2563eb, #06b6d4)',
        icon: (
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
          >
            <path
              d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
              fill="currentColor"
              fillOpacity="0.14"
            />
            <polyline points="14 2 14 8 20 8" />
            <line x1="8" y1="13" x2="16" y2="13" />
            <line x1="8" y1="17" x2="13" y2="17" />
          </svg>
        ),
      },
      {
        title: 'Chuyên mục cho Bà con',
        value: `${metrics.activeTopics}/${metrics.totalTopics}`,
        tag: 'Đang hiển thị User',
        sub: `${Math.max(0, metrics.totalTopics - metrics.activeTopics)} chuyên mục đang tạm ẩn`,
        path: '/chuyen-muc',
        accent: '#7c3aed',
        soft: 'rgba(124, 58, 237, 0.14)',
        grad: 'linear-gradient(90deg, #7c3aed, #ec4899)',
        icon: (
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
          >
            <path
              d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"
              fill="currentColor"
              fillOpacity="0.14"
            />
          </svg>
        ),
      },
      {
        title: 'Kênh Video Tuyên truyền',
        value: `${Number(metrics.activeVideos || 0)}/${Number(metrics.totalVideos || 0)}`,
        tag: `${Number(metrics.featuredVideos || 0)} Trang chủ`,
        sub: `👁️ ${Number(metrics.totalVideoViews || 0).toLocaleString('vi-VN')} lượt xem thực tế`,
        path: '/quan-ly-video',
        accent: '#0891b2',
        soft: 'rgba(8, 145, 178, 0.14)',
        grad: 'linear-gradient(90deg, #06b6d4, #3b82f6)',
        icon: (
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
          >
            <rect
              x="2.5"
              y="4.5"
              width="19"
              height="15"
              rx="3.5"
              fill="currentColor"
              fillOpacity="0.14"
            />
            <polygon points="10 9 15.5 12 10 15 10 9" fill="currentColor" stroke="none" />
          </svg>
        ),
      },
      {
        title: 'Thư viện Ảnh & Tư liệu',
        value: `${Number(metrics.activeMedia || 0)}/${Number(metrics.totalMedia || 0)}`,
        tag: '5 danh mục User',
        sub: `👁️ ${Number(metrics.totalMediaViews || 0).toLocaleString('vi-VN')} lượt xem thực tế`,
        path: '/thu-vien',
        accent: '#059669',
        soft: 'rgba(5, 150, 105, 0.14)',
        grad: 'linear-gradient(90deg, #10b981, #06b6d4)',
        icon: (
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
          >
            <rect
              x="3"
              y="3"
              width="18"
              height="18"
              rx="3"
              fill="currentColor"
              fillOpacity="0.14"
            />
            <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" />
            <polyline points="21 15 16 10 5 21" />
          </svg>
        ),
      },
      {
        title: 'Khảo sát Trực tuyến',
        value: `${Number(metrics.activeSurveys || 0)}/${Number(metrics.totalSurveys || 0)}`,
        tag: 'Đang mở nhận ý kiến',
        sub: `📝 ${Number(metrics.totalSurveyResponses || 0).toLocaleString('vi-VN')} lượt phản hồi`,
        path: '/quan-ly-khao-sat',
        accent: '#d97706',
        soft: 'rgba(217, 119, 6, 0.14)',
        grad: 'linear-gradient(90deg, #f59e0b, #ef4444)',
        icon: (
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
          >
            <path d="M9 11l3 3L22 4" />
            <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
          </svg>
        ),
      },
      {
        title: 'Cuộc thi Hiệp sĩ số',
        value: Number(metrics.totalQuizEntries || 0),
        tag: 'Lượt dự thi',
        sub: `🌐 ${Number(metrics.totalPageHits || 0).toLocaleString('vi-VN')} lượt truy cập cổng`,
        path: '/quan-ly-quiz',
        accent: '#4f46e5',
        soft: 'rgba(79, 70, 229, 0.14)',
        grad: 'linear-gradient(90deg, #6366f1, #8b5cf6)',
        icon: (
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
          >
            <circle cx="12" cy="8" r="6" fill="currentColor" fillOpacity="0.14" />
            <path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11" />
          </svg>
        ),
      },
    ],
    [metrics],
  );

  // Tỷ lệ đồng bộ hiển thị công khai trên User Portal
  const syncBars = useMemo(() => {
    const calc = (active, total) => (total > 0 ? Math.round((active / total) * 100) : 0);
    return [
      {
        label: 'Chuyên mục cho Bà con',
        detail: `${metrics.activeTopics}/${metrics.totalTopics} đang hiện`,
        pct: calc(metrics.activeTopics, metrics.totalTopics),
        grad: 'linear-gradient(90deg, #7c3aed, #ec4899, #7c3aed)',
      },
      {
        label: 'Thư viện Ảnh & Tư liệu',
        detail: `${metrics.activeMedia}/${metrics.totalMedia} đang hiện`,
        pct: calc(metrics.activeMedia, metrics.totalMedia),
        grad: 'linear-gradient(90deg, #10b981, #06b6d4, #10b981)',
      },
      {
        label: 'Kênh Video Tuyên truyền',
        detail: `${metrics.activeVideos}/${metrics.totalVideos} đang phát`,
        pct: calc(metrics.activeVideos, metrics.totalVideos),
        grad: 'linear-gradient(90deg, #06b6d4, #3b82f6, #06b6d4)',
      },
      {
        label: 'TTHC Trực tuyến toàn trình',
        detail: `${metrics.toanTrinhTthc}/${metrics.totalTthc} thủ tục`,
        pct: calc(metrics.toanTrinhTthc, metrics.totalTthc),
        grad: 'linear-gradient(90deg, #2563eb, #6366f1, #2563eb)',
      },
      {
        label: 'Khảo sát đang mở công khai',
        detail: `${metrics.activeSurveys}/${metrics.totalSurveys} khảo sát`,
        pct: calc(metrics.activeSurveys, metrics.totalSurveys),
        grad: 'linear-gradient(90deg, #f59e0b, #ef4444, #f59e0b)',
      },
    ];
  }, [metrics]);

  return (
    <div className="dsh-page">
      {/* Hiệu ứng Aurora chuyển động nền */}
      <div className="dsh-ambient" aria-hidden="true">
        <span className="dsh-orb dsh-orb--1" />
        <span className="dsh-orb dsh-orb--2" />
      </div>

      {/* ── THANH TRẠNG THÁI ĐỒNG BỘ REALTIME ── */}
      <section className="dsh-live-bar">
        <div className="dsh-live-left">
          <span className="dsh-live-pill">
            <span className="dsh-live-dot" />
            ĐỒNG BỘ TRỰC TIẾP ADMIN ↔ USER
          </span>
          <span className="dsh-live-meta">
            {loading
              ? 'Đang đồng bộ số liệu thật từ MongoDB...'
              : `Dữ liệu thực tế 100% • Cập nhật lúc ${lastSyncedAt || '--:--'}`}
          </span>
        </div>

        <div className="dsh-live-actions">
          <button
            type="button"
            className="adm-btn adm-btn-glass"
            style={{ padding: '7px 14px', fontSize: 12.6 }}
            onClick={fetchDashboard}
          >
            🔄 Làm mới số liệu
          </button>
          <a
            href={userPortalUrl}
            target="_blank"
            rel="noreferrer"
            className="adm-btn adm-btn-glass"
            style={{ padding: '7px 14px', fontSize: 12.6, textDecoration: 'none' }}
          >
            🌐 Mở Cổng Người dân ↗
          </a>
        </div>
      </section>

      {/* ── 6 THẺ KPI THỰC TẾ ── */}
      <section className="dsh-kpi-grid" aria-label="Chỉ số thực tế hệ thống">
        {kpiCards.map((item) => (
          <button
            key={item.title}
            type="button"
            className="dsh-kpi-card"
            style={{
              '--kpi-accent': item.accent,
              '--kpi-soft': item.soft,
              '--kpi-grad': item.grad,
            }}
            onClick={() => navigate(item.path)}
          >
            <div className="dsh-kpi-top">
              <div className="dsh-kpi-icon">{item.icon}</div>
              <span className="dsh-kpi-tag">{item.tag}</span>
            </div>

            <div>
              <div className="dsh-kpi-num">{item.value}</div>
              <div className="dsh-kpi-title">{item.title}</div>
            </div>

            <div className="dsh-kpi-foot">
              <span>{item.sub}</span>
              <span className="dsh-kpi-go">Quản lý →</span>
            </div>
          </button>
        ))}
      </section>

      {/* ── HÀNG 2 CỘT: BIỂU ĐỒ TƯƠNG TÁC THỰC TẾ + TỶ LỆ ĐỒNG BỘ USER ── */}
      <section className="dsh-charts-grid">
        <div className="dsh-card">
          <div className="dsh-card-head">
            <div>
              <div className="dsh-card-eyebrow">TƯƠNG TÁC THỰC TẾ 7 NGÀY (USER → ADMIN)</div>
              <h2 className="dsh-card-title">Lượt truy cập, Khảo sát & Cuộc thi</h2>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className={`sub-filter-btn ${chartType === 'area' ? 'active' : ''}`}
                style={{ padding: '5px 11px', fontSize: 12 }}
                onClick={() => setChartType('area')}
              >
                Sóng miền
              </button>
              <button
                type="button"
                className={`sub-filter-btn ${chartType === 'bar' ? 'active' : ''}`}
                style={{ padding: '5px 11px', fontSize: 12 }}
                onClick={() => setChartType('bar')}
              >
                Cột
              </button>
            </div>
          </div>

          <div style={{ width: '100%', height: 265, minWidth: 0 }}>
            <ResponsiveContainer width="100%" height={265} minWidth={0}>
              {chartType === 'area' ? (
                <AreaChart data={timeline} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="dshVisitGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="dshSurveyGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.38} />
                      <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip content={<GlassTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="visits"
                    name="Lượt truy cập"
                    stroke="#06b6d4"
                    strokeWidth={2.5}
                    fill="url(#dshVisitGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="surveys"
                    name="Phản hồi khảo sát"
                    stroke="#7c3aed"
                    strokeWidth={2.5}
                    fill="url(#dshSurveyGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="quizzes"
                    name="Lượt thi Hiệp sĩ"
                    stroke="#10b981"
                    strokeWidth={2.2}
                    fillOpacity={0}
                  />
                </AreaChart>
              ) : (
                <BarChart data={timeline} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip content={<GlassTooltip />} />
                  <Bar dataKey="visits" name="Lượt truy cập" fill="#06b6d4" radius={[6, 6, 0, 0]} />
                  <Bar
                    dataKey="surveys"
                    name="Phản hồi khảo sát"
                    fill="#7c3aed"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="quizzes"
                    name="Lượt thi Hiệp sĩ"
                    fill="#10b981"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        <div className="dsh-card">
          <div className="dsh-card-head">
            <div>
              <div className="dsh-card-eyebrow">TRẠNG THÁI XUẤT BẢN (ADMIN → USER)</div>
              <h2 className="dsh-card-title">Độ phủ Hiển thị Công khai</h2>
            </div>
          </div>

          <div className="dsh-sync-rows">
            {syncBars.map((bar) => (
              <div className="dsh-sync-row" key={bar.label}>
                <div className="dsh-sync-row-top">
                  <span>{bar.label}</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                    {bar.detail} ({bar.pct}%)
                  </span>
                </div>
                <div className="dsh-sync-track">
                  <div
                    className="dsh-sync-fill"
                    style={{ width: `${bar.pct}%`, backgroundImage: bar.grad }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── BẢNG XẾP HẠNG & ĐÔN ĐỐC 10 THÔN (REALTIME) ── */}
      {villageBoard.length > 0 && (
        <section className="dsh-card" aria-label="Theo dõi và đôn đốc 10 thôn">
          <div className="dsh-card-head">
            <div>
              <div className="dsh-card-eyebrow">🏆 XẾP HẠNG & ĐÔN ĐỐC 10 THÔN (REALTIME)</div>
              <h2 className="dsh-card-title">Mức độ Tham gia Khảo sát & Cuộc thi theo Thôn</h2>
            </div>
            <button
              type="button"
              className="adm-btn adm-btn-outline"
              style={{ padding: "6px 12px", fontSize: 12.2 }}
              onClick={() => navigate("/quan-ly-khao-sat")}
            >
              Xem thống kê chi tiết →
            </button>
          </div>

          <div className="dsh-village-grid">
            {villageBoard.map((v) => {
              const medal = v.rank === 1 ? "🥇" : v.rank === 2 ? "🥈" : v.rank === 3 ? "🥉" : `#${v.rank}`;
              return (
                <div
                  key={v.village}
                  className={`dsh-village-row ${v.totalCount === 0 ? "is-low" : v.rank <= 3 ? "is-top" : ""}`}
                >
                  <div className="dsh-village-top">
                    <span className="dsh-village-name">
                      <span className="dsh-village-rank">{medal}</span>
                      {v.village}
                    </span>
                    <span
                      className={`adm-pill ${
                        v.totalCount === 0
                          ? "adm-pill--amber"
                          : v.rank <= 3
                          ? "adm-pill--emerald"
                          : "adm-pill--blue"
                      }`}
                    >
                      {v.totalCount === 0
                        ? "⚡ Cần đôn đốc (0)"
                        : v.rank <= 3
                        ? `🔥 Dẫn đầu (${v.totalCount})`
                        : `${v.totalCount} lượt`}
                    </span>
                  </div>
                  <div className="dsh-sync-track">
                    <div
                      className="dsh-sync-fill"
                      style={{
                        width: `${Math.max(v.totalCount > 0 ? 8 : 0, v.ratio)}%`,
                        backgroundImage:
                          v.totalCount === 0
                            ? "linear-gradient(90deg, #f59e0b, #ef4444)"
                            : v.rank <= 3
                            ? "linear-gradient(90deg, #10b981, #06b6d4, #10b981)"
                            : "linear-gradient(90deg, #3b82f6, #8b5cf6, #3b82f6)",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ── TRUY CẬP NHANH 4 STUDIO CHÍNH ── */}
      <section className="dsh-quick-grid" aria-label="Điều hướng nhanh">
        <button
          type="button"
          className="dsh-quick-card"
          onClick={() => navigate('/admin/knowledge')}
        >
          <div className="dsh-quick-ico">🤖</div>
          <div>
            <div className="dsh-quick-name">Trợ lý & Tri thức AI</div>
            <div className="dsh-quick-sub">Kiểm thử Gemini API giống User</div>
          </div>
        </button>

        <button type="button" className="dsh-quick-card" onClick={() => navigate('/quan-ly-video')}>
          <div className="dsh-quick-ico">🎬</div>
          <div>
            <div className="dsh-quick-name">Studio Video 5.0</div>
            <div className="dsh-quick-sub">Cập nhật MP4 & YouTube</div>
          </div>
        </button>

        <button type="button" className="dsh-quick-card" onClick={() => navigate('/quan-ly-tthc')}>
          <div className="dsh-quick-ico">📑</div>
          <div>
            <div className="dsh-quick-name">12 Nhóm TTHC (417)</div>
            <div className="dsh-quick-sub">Thêm, sửa, xóa thủ tục</div>
          </div>
        </button>

        <button
          type="button"
          className="dsh-quick-card"
          onClick={() => navigate('/tai-khoan-quan-tri')}
        >
          <div className="dsh-quick-ico">🪪</div>
          <div>
            <div className="dsh-quick-name">Tài khoản Quản trị</div>
            <div className="dsh-quick-sub">Đổi tên & mật khẩu duy nhất</div>
          </div>
        </button>
      </section>
    </div>
  );
}
