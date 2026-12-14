import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import Confetti from 'react-confetti';
import { getApiUrl, useRealtimeSync } from '../utils/apiConfig';
import NeonLoader from '../components/NeonLoader';
import QrShareModal from '../components/QrShareModal';
import CertificateBadgeModal from '../components/CertificateBadgeModal';
import VillageLeaderboard from '../components/VillageLeaderboard';
import VoiceReaderButton from '../components/VoiceReaderButton';
import './KhaoSatPage.css';

// Âm thanh chuông chúc mừng nhẹ nhàng bằng Web Audio API
function playSuccessChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.09);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + idx * 0.09 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + idx * 0.09 + 0.36);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.09);
      osc.stop(ctx.currentTime + idx * 0.09 + 0.4);
    });
  } catch {
    // Bỏ qua nếu trình duyệt chặn audio
  }
}

const VILLAGE_OPTIONS = [
  'THÔN ĐĂK RƠ WANG',
  'THÔN ĐĂK WEK',
  'THÔN ĐĂK KƠ ĐƯƠNG',
  'THÔN KON PAO KƠ LA',
  'THÔN KRONG ĐUÂN',
  'Thôn Kon Teo Đăk Lấp',
  'Thôn Đăk Xế Kơ Ne',
  'Thôn Kon Đao Yốp',
  'Thôn Tua Team',
  'Thôn Pacheng',
];

function getOrCreateClientToken() {
  let token = localStorage.getItem('dakpxi_survey_client_id');
  if (!token) {
    token = `ct_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem('dakpxi_survey_client_id', token);
  }
  return token;
}

function formatDate(d) {
  if (!d) return 'Không giới hạn';
  const dt = new Date(d);
  return Number.isNaN(dt.getTime()) ? '—' : dt.toLocaleDateString('vi-VN');
}

export default function KhaoSatPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const apiBase = getApiUrl();

  // List state
  const [surveys, setSurveys] = useState([]);
  const [loadingList, setLoadingList] = useState(false);

  // Detail & Form state
  const [survey, setSurvey] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [answers, setAnswers] = useState({});
  const [respondentName, setRespondentName] = useState('');
  const [respondentVillage, setRespondentVillage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [qrOpen, setQrOpen] = useState(false);
  const [certOpen, setCertOpen] = useState(false);
  const [error, setError] = useState('');

  const loadPublicList = useCallback(() => {
    if (id) return;
    setLoadingList(true);
    setError('');
    axios
      .get(`${apiBase}/surveys/public`)
      .then((res) => {
        setSurveys(res.data?.data || []);
      })
      .catch(() => {
        setError('Không thể tải danh sách khảo sát trực tuyến. Vui lòng thử lại sau!');
      })
      .finally(() => setLoadingList(false));
  }, [id, apiBase]);

  // Load public survey list
  useEffect(() => {
    loadPublicList();
  }, [loadPublicList]);

  // Tự động đồng bộ Realtime khi Admin xuất bản, tạm dừng hoặc đóng khảo sát
  useRealtimeSync('surveys', () => {
    if (!id) {
      loadPublicList();
    } else if (!submitted) {
      axios
        .get(`${apiBase}/surveys/public/${id}`)
        .then((res) => setSurvey(res.data?.data || null))
        .catch((err) => {
          setSurvey(null);
          setError(err.response?.data?.message || 'Khảo sát hiện đã tạm dừng hoặc kết thúc.');
        });
    }
  });

  // Load single survey detail
  useEffect(() => {
    if (!id) {
      setSurvey(null);
      return;
    }
    setLoadingDetail(true);
    setError('');
    setSubmitted(false);
    setAnswers({});
    axios
      .get(`${apiBase}/surveys/public/${id}`)
      .then((res) => {
        setSurvey(res.data?.data || null);
      })
      .catch((err) => {
        setError(
          err.response?.data?.message ||
            'Khảo sát không tồn tại hoặc hiện không còn mở tiếp nhận.'
        );
      })
      .finally(() => setLoadingDetail(false));
  }, [id, apiBase]);

  const setAnswer = (qId, val) => {
    setAnswers((prev) => ({ ...prev, [qId]: val }));
  };

  const toggleMultiOption = (qId, opt) => {
    setAnswers((prev) => {
      const current = Array.isArray(prev[qId]) ? prev[qId] : [];
      const next = current.includes(opt)
        ? current.filter((x) => x !== opt)
        : [...current, opt];
      return { ...prev, [qId]: next };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!survey) return;
    setError('');

    // Bắt buộc nhập họ tên và chọn thôn cư trú
    if (!respondentName.trim()) {
      setError('Vui lòng nhập Họ và tên người tham gia (bắt buộc).');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (!respondentVillage.trim()) {
      setError('Vui lòng chọn Thôn cư trú trong danh sách (bắt buộc).');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Validate required questions on frontend before sending
    for (const q of survey.questions || []) {
      if (!q.required) continue;
      const val = answers[q.questionId];
      const isFilled =
        q.type === 'multiple_choice'
          ? Array.isArray(val) && val.length > 0
          : q.type === 'star_rating' || q.type === 'scale_rating'
          ? typeof val === 'number'
          : String(val || '').trim().length > 0;
      if (!isFilled) {
        setError(`Vui lòng trả lời câu hỏi bắt buộc: "${q.title}"`);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }

    setSubmitting(true);
    try {
      await axios.post(`${apiBase}/surveys/public/${survey._id}/responses`, {
        respondentName: respondentName.trim(),
        respondentVillage: respondentVillage.trim(),
        clientToken: getOrCreateClientToken(),
        answers: (survey.questions || []).map((q) => ({
          questionId: q.questionId,
          value: answers[q.questionId] ?? (q.type === 'multiple_choice' ? [] : ''),
        })),
      });
      setSubmitted(true);
      setShowConfetti(true);
      if (soundEnabled) playSuccessChime();
      setTimeout(() => setShowConfetti(false), 5200);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(
        err.response?.data?.message || 'Không thể gửi câu trả lời. Vui lòng thử lại!'
      );
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  // ── VIEW 1: PUBLIC SURVEY LIST ──
  if (!id) {
    return (
      <div className="ksu-page">
        <section className="ksu-hero">
          <span className="ksu-eyebrow">📋 KHẢO SÁT TRỰC TUYẾN • XÃ ĐĂK PXI</span>
          <h1>Tham gia Khảo sát & Đóng góp Ý kiến</h1>
          <p>
            Ý kiến của bà con giúp nâng cao chất lượng dịch vụ công, chính sách an sinh xã hội và chuyển đổi số tại địa phương.
          </p>
        </section>

        {error && <div className="ksu-alert ksu-alert--error">⚠️ {error}</div>}

        {loadingList ? (
          <NeonLoader text="Đang tải các khảo sát đang mở..." />
        ) : surveys.length === 0 ? (
          <div className="ksu-empty-box">
            Hiện chưa có khảo sát nào đang mở tiếp nhận. Bà con vui lòng quay lại sau!
          </div>
        ) : (
          <div className="ksu-grid">
            {surveys.map((s) => (
              <article
                className="ksu-card"
                key={s._id}
                onClick={() => navigate(`/khao-sat/${s._id}`)}
              >
                {s.coverImage && (
                  <img src={s.coverImage} alt={s.title} className="ksu-card-cover" />
                )}
                <div className="ksu-card-body">
                  <div className="ksu-card-badges" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <span className="ksu-pill ksu-pill--green">● Đang mở</span>
                      <span className="ksu-pill ksu-pill--blue">{s.questionCount} câu hỏi</span>
                    </div>
                    <VoiceReaderButton
                      id={`ks-card-${s._id}`}
                      title={s.title}
                      text={`Khảo sát: ${s.title}. ${s.description || ''}. Gồm ${s.questionCount} câu hỏi. Đối tượng: ${s.targetAudience || 'Toàn thể nhân dân'}.`}
                      label="Nghe đọc"
                      size="sm"
                    />
                  </div>
                  <h3>{s.title}</h3>
                  {s.description && <p>{s.description}</p>}
                  <div className="ksu-card-meta">
                    <span>🎯 {s.targetAudience}</span>
                    <span>📅 Hạn cuối: {formatDate(s.endDate)}</span>
                  </div>
                  <button type="button" className="ksu-cta-btn">
                    Tham gia khảo sát →
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Bảng xếp hạng Top 10 Thôn tích cực nhất */}
        <VillageLeaderboard />
      </div>
    );
  }

  // ── VIEW 2: SURVEY RESPONSE FORM ──
  return (
    <div className="ksu-page ksu-page--narrow">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
        <button type="button" className="ksu-back-btn" style={{ marginBottom: 0 }} onClick={() => navigate('/khao-sat')}>
          ← Quay lại danh sách khảo sát
        </button>
        {survey && (
          <button
            type="button"
            className="ksu-back-btn"
            style={{
              marginBottom: 0,
              background: 'linear-gradient(135deg, #06b6d4, #2563eb)',
              color: '#ffffff',
              border: 'none',
            }}
            onClick={() => setQrOpen(true)}
          >
            📱 Mã QR & Chia sẻ
          </button>
        )}
      </div>

      {loadingDetail ? (
        <NeonLoader text="Đang tải nội dung khảo sát..." />
      ) : submitted ? (
        <div className="ksu-success-card">
          {showConfetti && typeof window !== 'undefined' && (
            <Confetti
              width={window.innerWidth}
              height={window.innerHeight}
              numberOfPieces={220}
              recycle={false}
              gravity={0.22}
              style={{ position: 'fixed', inset: 0, zIndex: 99999, pointerEvents: 'none' }}
            />
          )}
          <div className="ksu-success-icon">🎉</div>
          <h2>Gửi khảo sát thành công!</h2>
          <p>
            Cảm ơn bà con đã dành thời gian tham gia khảo sát <strong>{survey?.title}</strong>.
            Mọi phản hồi đã được ghi nhận an toàn vào hệ thống.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="ksu-cta-btn"
              style={{
                maxWidth: 290,
                background: 'linear-gradient(135deg, #f59e0b, #eab308, #f97316)',
                color: '#0f172a',
              }}
              onClick={() => setCertOpen(true)}
            >
              🏆 Nhận & Tải Huy hiệu Chứng nhận
            </button>
            <button
              type="button"
              className="ksu-cta-btn"
              style={{ maxWidth: 240 }}
              onClick={() => navigate('/khao-sat')}
            >
              Xem Bảng xếp hạng 10 thôn
            </button>
            <button
              type="button"
              className="ksu-back-btn"
              style={{ marginBottom: 0 }}
              onClick={() => setQrOpen(true)}
            >
              📱 Chia sẻ QR
            </button>
            <button
              type="button"
              className="ksu-back-btn"
              style={{ marginBottom: 0 }}
              onClick={() => setSoundEnabled((v) => !v)}
              title="Bật / Tắt âm thanh chúc mừng"
            >
              {soundEnabled ? '🔊 Âm thanh: Bật' : '🔇 Âm thanh: Tắt'}
            </button>
          </div>
        </div>
      ) : !survey ? (
        <div className="ksu-alert ksu-alert--error">
          ⚠️ {error || 'Không tìm thấy khảo sát yêu cầu.'}
        </div>
      ) : (
        <form className="ksu-form" onSubmit={handleSubmit}>
          <div className="ksu-form-header">
            {survey.coverImage && (
              <img src={survey.coverImage} alt={survey.title} className="ksu-form-cover" />
            )}
            <span className="ksu-pill ksu-pill--blue">📋 Khảo sát trực tuyến</span>
            <h1>{survey.title}</h1>
            {survey.description && <p className="ksu-form-desc">{survey.description}</p>}
            <div className="ksu-form-info-row">
              <span>🎯 Đối tượng: {survey.targetAudience}</span>
              <span>📅 Thời hạn: {formatDate(survey.startDate)} → {formatDate(survey.endDate)}</span>
              <VoiceReaderButton
                id={`ks-full-${survey._id}`}
                title={survey.title}
                text={`Khảo sát trực tuyến: ${survey.title}. ${survey.description || ''}. Gồm ${(survey.questions || []).length} câu hỏi. ${(survey.questions || [])
                  .map(
                    (q, i) =>
                      `Câu ${i + 1}: ${q.title}. ${
                        Array.isArray(q.options) && q.options.length > 0
                          ? `Các lựa chọn gồm: ${q.options.join(', ')}.`
                          : ''
                      }`
                  )
                  .join(' ')}`}
                label="Nghe đọc toàn bộ khảo sát"
                size="md"
              />
            </div>
          </div>

          {error && <div className="ksu-alert ksu-alert--error">⚠️ {error}</div>}

          {/* Thông tin người tham gia (Bắt buộc) */}
          <div className="ksu-q-block ksu-respondent-block">
            <h3 className="ksu-q-title">
              Thông tin người tham gia <em className="ksu-req">(Bắt buộc *)</em>
            </h3>
            <p className="ksu-q-help">
              Vui lòng điền đầy đủ họ tên và chọn đúng thôn cư trú trước khi gửi phiếu khảo sát.
            </p>
            <div className="ksu-two-cols">
              <div className="ksu-field-group">
                <label htmlFor="ksu-respondent-name" className="ksu-field-label">
                  Họ và tên người tham gia <em className="ksu-req">*</em>
                </label>
                <input
                  id="ksu-respondent-name"
                  type="text"
                  required
                  className="ksu-input"
                  placeholder="Nhập đầy đủ họ và tên của bạn..."
                  value={respondentName}
                  onChange={(e) => setRespondentName(e.target.value)}
                />
              </div>

              <div className="ksu-field-group">
                <label htmlFor="ksu-respondent-village" className="ksu-field-label">
                  Chọn thôn cư trú <em className="ksu-req">*</em>
                </label>
                <div className="ksu-select-wrap">
                  <select
                    id="ksu-respondent-village"
                    required
                    className="ksu-input ksu-select"
                    value={respondentVillage}
                    onChange={(e) => setRespondentVillage(e.target.value)}
                  >
                    <option value="">-- Chọn thôn cư trú --</option>
                    {VILLAGE_OPTIONS.map((v) => (
                      <option key={v} value={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                  <span className="ksu-select-arrow" aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Dynamic questions */}
          {(survey.questions || []).map((q, idx) => (
            <div className="ksu-q-block" key={q.questionId}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap' }}>
                <h3 className="ksu-q-title" style={{ flex: 1, margin: 0 }}>
                  <span>Câu {idx + 1}:</span> {q.title}
                  {q.required && <em className="ksu-req"> *</em>}
                </h3>
                <VoiceReaderButton
                  id={`ks-q-${survey._id}-${q.questionId}`}
                  title={`Câu ${idx + 1}: ${q.title}`}
                  text={`Câu ${idx + 1}: ${q.title}. ${q.description || ''} ${
                    Array.isArray(q.options) && q.options.length > 0
                      ? `Các phương án trả lời gồm: ${q.options
                          .map((opt, oIdx) => `Phương án ${oIdx + 1}: ${opt}`)
                          .join('. ')}.`
                      : q.type === 'star_rating'
                      ? 'Vui lòng chọn số sao đánh giá từ 1 đến 5 sao.'
                      : q.type === 'scale_rating'
                      ? `Vui lòng chọn điểm từ ${q.scaleMin ?? 1} đến ${q.scaleMax ?? 10}.`
                      : 'Vui lòng nhập câu trả lời của bạn vào ô bên dưới.'
                  }`}
                  label="Nghe câu hỏi"
                  size="sm"
                />
              </div>
              {q.description && <p className="ksu-q-help">{q.description}</p>}

              {q.type === 'single_choice' && (
                <div className="ksu-choices">
                  {(q.options || []).map((opt, i) => {
                    const checked = answers[q.questionId] === opt;
                    return (
                      <label
                        key={i}
                        className={`ksu-choice-item ${checked ? 'is-selected' : ''}`}
                      >
                        <input
                          type="radio"
                          name={q.questionId}
                          checked={checked}
                          onChange={() => setAnswer(q.questionId, opt)}
                        />
                        <span>{opt}</span>
                      </label>
                    );
                  })}
                </div>
              )}

              {q.type === 'multiple_choice' && (
                <div className="ksu-choices">
                  {(q.options || []).map((opt, i) => {
                    const arr = Array.isArray(answers[q.questionId]) ? answers[q.questionId] : [];
                    const checked = arr.includes(opt);
                    return (
                      <label
                        key={i}
                        className={`ksu-choice-item ${checked ? 'is-selected' : ''}`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleMultiOption(q.questionId, opt)}
                        />
                        <span>{opt}</span>
                      </label>
                    );
                  })}
                </div>
              )}

              {q.type === 'short_text' && (
                <input
                  type="text"
                  className="ksu-input"
                  placeholder="Nhập câu trả lời ngắn của bạn..."
                  value={answers[q.questionId] || ''}
                  onChange={(e) => setAnswer(q.questionId, e.target.value)}
                />
              )}

              {q.type === 'long_text' && (
                <textarea
                  rows={4}
                  className="ksu-input"
                  placeholder="Nhập nội dung góp ý chi tiết của bạn..."
                  value={answers[q.questionId] || ''}
                  onChange={(e) => setAnswer(q.questionId, e.target.value)}
                />
              )}

              {q.type === 'star_rating' && (
                <div className="ksu-stars-row">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = Number(answers[q.questionId] || 0) >= star;
                    return (
                      <button
                        key={star}
                        type="button"
                        className={`ksu-star-btn ${active ? 'is-active' : ''}`}
                        onClick={() => setAnswer(q.questionId, star)}
                      >
                        ★
                      </button>
                    );
                  })}
                  {answers[q.questionId] && (
                    <span className="ksu-star-val">{answers[q.questionId]} / 5 sao</span>
                  )}
                </div>
              )}

              {q.type === 'scale_rating' && (
                <div className="ksu-scale-wrap">
                  <div className="ksu-scale-btns">
                    {Array.from(
                      { length: (q.scaleMax || 10) - (q.scaleMin || 1) + 1 },
                      (_, i) => (q.scaleMin || 1) + i
                    ).map((val) => {
                      const active = answers[q.questionId] === val;
                      return (
                        <button
                          key={val}
                          type="button"
                          className={`ksu-scale-btn ${active ? 'is-active' : ''}`}
                          onClick={() => setAnswer(q.questionId, val)}
                        >
                          {val}
                        </button>
                      );
                    })}
                  </div>
                  <div className="ksu-scale-labels">
                    <span>{q.scaleMinLabel || 'Thấp nhất'}</span>
                    <span>{q.scaleMaxLabel || 'Cao nhất'}</span>
                  </div>
                </div>
              )}

              {q.type === 'date' && (
                <input
                  type="date"
                  className="ksu-input"
                  value={answers[q.questionId] || ''}
                  onChange={(e) => setAnswer(q.questionId, e.target.value)}
                />
              )}
            </div>
          ))}

          <button type="submit" className="ksu-submit-btn" disabled={submitting}>
            {submitting ? '⏳ Đang gửi phản hồi...' : '📨 Gửi câu trả lời khảo sát'}
          </button>
        </form>
      )}
      <QrShareModal
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        url={typeof window !== 'undefined' ? window.location.href : ''}
        title={survey?.title || 'Khảo sát trực tuyến xã Đăk Pxi'}
        badge="KHẢO SÁT TRỰC TUYẾN"
      />
      <CertificateBadgeModal
        open={certOpen}
        onClose={() => setCertOpen(false)}
        citizenName={respondentName || 'Công dân tích cực'}
        village={respondentVillage || 'Xã Đăk Pxi'}
        achievementTitle={survey?.title || 'Khảo sát trực tuyến'}
        badgeLabel="CÔNG DÂN SỐ TIÊN PHONG"
      />
    </div>
  );
}
