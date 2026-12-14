import React, { useState, useEffect, useCallback, useRef } from "react";
import axios from "axios";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { getApiUrl, getUserPortalUrl, useRealtimeSync } from "../utils/apiConfig";
import { parseWordFileLocallyToSurveyDraft } from "../utils/wordSurveyParser";
import QrShareModal from "../components/QrShareModal";
import "./QuanLyKhaoSat.css";

const API_URL = getApiUrl();

const QUESTION_TYPES = [
  { value: "single_choice", label: "Một lựa chọn", icon: "🔘" },
  { value: "multiple_choice", label: "Nhiều lựa chọn", icon: "☑️" },
  { value: "short_text", label: "Trả lời ngắn", icon: "✏️" },
  { value: "long_text", label: "Trả lời dài", icon: "📝" },
  { value: "star_rating", label: "Đánh giá sao (1–5)", icon: "⭐" },
  { value: "scale_rating", label: "Thang điểm đánh giá", icon: "📊" },
  { value: "date", label: "Chọn ngày tháng", icon: "📅" },
];

const STATUS_META = {
  draft: { label: "Bản nháp", cls: "ks-badge--slate" },
  active: { label: "Đang hoạt động", cls: "ks-badge--emerald" },
  paused: { label: "Tạm dừng", cls: "ks-badge--amber" },
  ended: { label: "Đã kết thúc", cls: "ks-badge--rose" },
};

function createEmptyQuestion(order = 0) {
  return {
    questionId: `q_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    type: "single_choice",
    title: "",
    description: "",
    options: ["Phương án 1", "Phương án 2"],
    scaleMin: 1,
    scaleMax: 10,
    scaleMinLabel: "Rất không hài lòng",
    scaleMaxLabel: "Rất hài lòng",
    required: true,
    order,
  };
}

function createEmptySurveyForm() {
  return {
    title: "",
    description: "",
    coverImage: "",
    startDate: new Date().toISOString().slice(0, 10),
    endDate: "",
    targetAudience: "Toàn thể người dân xã Đăk Pxi",
    status: "active",
    allowDuplicate: false,
    questions: [createEmptyQuestion(0)],
  };
}

function formatDate(d) {
  if (!d) return "—";
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return "—";
  return dt.toLocaleDateString("vi-VN");
}

function formatDateTime(d) {
  if (!d) return "—";
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return "—";
  return dt.toLocaleString("vi-VN");
}

export default function QuanLyKhaoSat() {
  const token = localStorage.getItem("admin_token");
  const authHeaders = { Authorization: `Bearer ${token}` };

  const [activeTab, setActiveTab] = useState("overview"); // overview | list | builder | analytics
  const [toast, setToast] = useState({ type: "", text: "" });
  const [qrTarget, setQrTarget] = useState(null);
  const userPortalUrl = getUserPortalUrl();

  // ── TAB 1: OVERVIEW STATE ──
  const [overviewLoading, setOverviewLoading] = useState(false);
  const [overview, setOverview] = useState({
    summary: { totalSurveys: 0, activeSurveys: 0, endedSurveys: 0, totalResponses: 0 },
    timeline: [],
    recentSurveys: [],
  });

  // ── TAB 2: LIST STATE ──
  const [listLoading, setListLoading] = useState(false);
  const [surveys, setSurveys] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });

  // ── TAB 3: BUILDER STATE ──
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(createEmptySurveyForm);
  const [saving, setSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [importingWord, setImportingWord] = useState(false);
  const wordInputRef = useRef(null);

  // ── TAB 4: ANALYTICS STATE ──
  const [selectedSurveyId, setSelectedSurveyId] = useState("");
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [analyticsData, setAnalyticsData] = useState(null);

  const notify = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast({ type: "", text: "" }), 4200);
  };

  const handleImportWordToBuilder = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const lower = file.name.toLowerCase();
    if (!lower.endsWith(".docx") && !lower.endsWith(".txt")) {
      notify("error", "Chỉ hỗ trợ file Word (.docx) hoặc văn bản (.txt).");
      return;
    }

    setImportingWord(true);
    try {
      let draft = null;
      let usedFallback = false;

      try {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("autoSave", "preview");

        const res = await axios.post(`${API_URL}/surveys/admin/generate-from-docx`, formData, {
          headers: { ...authHeaders },
          timeout: 65000,
        });

        if (res.data?.success && res.data?.draft) {
          draft = res.data.draft;
        }
      } catch {
        // Tự động chuyển sang đọc trực tiếp file Word trên trình duyệt nếu Backend chưa nạp API mới hoặc AI bận
        draft = await parseWordFileLocallyToSurveyDraft(file);
        usedFallback = true;
      }

      if (!draft) {
        draft = await parseWordFileLocallyToSurveyDraft(file);
        usedFallback = true;
      }

      const normalizedQuestions = (draft.questions || []).map((q, idx) => ({
        questionId: q.questionId || `q_${Date.now()}_${idx}`,
        type: q.type || "single_choice",
        title: q.title || `Câu hỏi ${idx + 1}`,
        description: q.description || "",
        options: Array.isArray(q.options) && q.options.length > 0 ? q.options : ["Phương án 1", "Phương án 2"],
        scaleMin: Number(q.scaleMin ?? 1),
        scaleMax: Number(q.scaleMax ?? 10),
        scaleMinLabel: q.scaleMinLabel || "Rất không hài lòng",
        scaleMaxLabel: q.scaleMaxLabel || "Rất hài lòng",
        required: q.required !== false,
        order: idx,
      }));

      setEditingId(null);
      setShowPreview(false);
      setForm({
        ...createEmptySurveyForm(),
        title: draft.title || file.name.replace(/\.[^.]+$/, ""),
        description: draft.description || "",
        targetAudience: draft.targetAudience || "Toàn thể người dân xã Đăk Pxi",
        status: "active",
        allowDuplicate: Boolean(draft.allowDuplicate),
        questions: normalizedQuestions.length > 0 ? normalizedQuestions : [createEmptyQuestion(0)],
      });
      setActiveTab("builder");
      notify(
        "success",
        usedFallback
          ? `Đã tự động tách "${file.name}" thành ${normalizedQuestions.length} câu hỏi chuẩn! Kiểm tra lại và nhấn Xuất bản.`
          : `AI đã chuyển đổi "${file.name}" thành ${normalizedQuestions.length} câu hỏi. Kiểm tra lại và nhấn Xuất bản!`
      );
    } catch (err) {
      notify(
        "error",
        err?.message || err?.response?.data?.message || "Không thể đọc file Word này. Hãy đảm bảo file có đuôi .docx chuẩn."
      );
    } finally {
      setImportingWord(false);
    }
  };

  const fetchOverview = useCallback(async () => {
    setOverviewLoading(true);
    try {
      const res = await axios.get(`${API_URL}/surveys/admin/overview`, { headers: authHeaders });
      if (res.data?.success) {
        setOverview({
          summary: res.data.summary,
          timeline: res.data.timeline || [],
          recentSurveys: res.data.recentSurveys || [],
        });
      }
    } catch (err) {
      notify("error", err.response?.data?.message || "Không thể tải dữ liệu tổng quan khảo sát.");
    } finally {
      setOverviewLoading(false);
    }
  }, [token]);

  const fetchSurveys = useCallback(async () => {
    setListLoading(true);
    try {
      const res = await axios.get(`${API_URL}/surveys/admin`, {
        headers: authHeaders,
        params: { page, limit: 8, search, status: statusFilter },
      });
      if (res.data?.success) {
        setSurveys(res.data.data || []);
        setPagination(res.data.pagination || { page: 1, totalPages: 1, total: 0 });
      }
    } catch (err) {
      notify("error", err.response?.data?.message || "Không thể tải danh sách khảo sát.");
    } finally {
      setListLoading(false);
    }
  }, [token, page, search, statusFilter]);

  const fetchAnalytics = useCallback(
    async (id) => {
      if (!id) return;
      setAnalyticsLoading(true);
      try {
        const res = await axios.get(`${API_URL}/surveys/admin/${id}/analytics`, {
          headers: authHeaders,
        });
        if (res.data?.success) {
          setAnalyticsData(res.data);
        }
      } catch (err) {
        notify("error", err.response?.data?.message || "Không thể tải thống kê khảo sát.");
      } finally {
        setAnalyticsLoading(false);
      }
    },
    [token]
  );

  useEffect(() => {
    if (activeTab === "overview") fetchOverview();
  }, [activeTab, fetchOverview]);

  useEffect(() => {
    if (activeTab === "list" || activeTab === "analytics") fetchSurveys();
  }, [activeTab, fetchSurveys]);

  useEffect(() => {
    if (activeTab === "analytics" && selectedSurveyId) {
      fetchAnalytics(selectedSurveyId);
    }
  }, [activeTab, selectedSurveyId, fetchAnalytics]);

  // Tự động đồng bộ Realtime khi người dân gửi khảo sát mới từ client-user
  useRealtimeSync("surveys", () => {
    if (activeTab === "overview") fetchOverview();
    if (activeTab === "list") fetchSurveys();
    if (activeTab === "analytics" && selectedSurveyId) fetchAnalytics(selectedSurveyId);
  });

  // ── BUILDER QUESTION HANDLERS ──
  const addQuestion = () => {
    setForm((prev) => ({
      ...prev,
      questions: [...prev.questions, createEmptyQuestion(prev.questions.length)],
    }));
  };

  const updateQuestion = (index, patch) => {
    setForm((prev) => {
      const next = [...prev.questions];
      next[index] = { ...next[index], ...patch };
      return { ...prev, questions: next };
    });
  };

  const removeQuestion = (index) => {
    setForm((prev) => {
      if (prev.questions.length <= 1) {
        notify("error", "Khảo sát phải có ít nhất 1 câu hỏi.");
        return prev;
      }
      const next = prev.questions.filter((_, i) => i !== index).map((q, i) => ({ ...q, order: i }));
      return { ...prev, questions: next };
    });
  };

  const moveQuestion = (index, direction) => {
    setForm((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.questions.length) return prev;
      const next = [...prev.questions];
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, questions: next.map((q, i) => ({ ...q, order: i })) };
    });
  };

  const updateOption = (qIdx, optIdx, val) => {
    const opts = [...(form.questions[qIdx].options || [])];
    opts[optIdx] = val;
    updateQuestion(qIdx, { options: opts });
  };

  const addOption = (qIdx) => {
    const opts = [...(form.questions[qIdx].options || [])];
    opts.push(`Phương án ${opts.length + 1}`);
    updateQuestion(qIdx, { options: opts });
  };

  const removeOption = (qIdx, optIdx) => {
    const opts = (form.questions[qIdx].options || []).filter((_, i) => i !== optIdx);
    updateQuestion(qIdx, { options: opts });
  };

  const handleSaveSurvey = async (e, overrideStatus) => {
    if (e) e.preventDefault();
    if (!form.title.trim()) {
      notify("error", "Vui lòng nhập tiêu đề khảo sát.");
      return;
    }
    const invalidQ = form.questions.find((q) => !q.title.trim());
    if (invalidQ) {
      notify("error", "Vui lòng nhập đầy đủ nội dung cho tất cả câu hỏi.");
      return;
    }

    setSaving(true);
    const payload = {
      ...form,
      status: overrideStatus || form.status,
      questions: form.questions.map((q, idx) => ({ ...q, order: idx })),
    };

    try {
      if (editingId) {
        await axios.put(`${API_URL}/surveys/admin/${editingId}`, payload, { headers: authHeaders });
        notify("success", "Đã cập nhật khảo sát thành công!");
      } else {
        await axios.post(`${API_URL}/surveys/admin`, payload, { headers: authHeaders });
        notify("success", "Đã tạo và lưu khảo sát thành công!");
      }
      setEditingId(null);
      setForm(createEmptySurveyForm());
      setActiveTab("list");
      fetchSurveys();
      fetchOverview();
    } catch (err) {
      notify("error", err.response?.data?.message || "Lỗi khi lưu khảo sát.");
    } finally {
      setSaving(false);
    }
  };

  // ── TABLE ACTIONS ──
  const handleStartCreate = () => {
    setEditingId(null);
    setForm(createEmptySurveyForm());
    setActiveTab("builder");
  };

  const handleEditSurvey = (s) => {
    setEditingId(s._id);
    setForm({
      title: s.title || "",
      description: s.description || "",
      coverImage: s.coverImage || "",
      startDate: s.startDate ? new Date(s.startDate).toISOString().slice(0, 10) : "",
      endDate: s.endDate ? new Date(s.endDate).toISOString().slice(0, 10) : "",
      targetAudience: s.targetAudience || "Toàn thể người dân xã Đăk Pxi",
      status: s.status || "draft",
      allowDuplicate: Boolean(s.allowDuplicate),
      questions:
        Array.isArray(s.questions) && s.questions.length > 0
          ? s.questions
          : [createEmptyQuestion(0)],
    });
    setActiveTab("builder");
  };

  const handleOpenAnalytics = (id) => {
    setSelectedSurveyId(id);
    setActiveTab("analytics");
  };

  const handleDuplicate = async (id) => {
    try {
      await axios.post(`${API_URL}/surveys/admin/${id}/duplicate`, {}, { headers: authHeaders });
      notify("success", "Đã sao chép khảo sát thành bản nháp mới.");
      fetchSurveys();
    } catch {
      notify("error", "Không thể sao chép khảo sát.");
    }
  };

  const handleChangeStatus = async (id, nextStatus) => {
    try {
      await axios.patch(
        `${API_URL}/surveys/admin/${id}/status`,
        { status: nextStatus },
        { headers: authHeaders }
      );
      notify("success", `Đã chuyển trạng thái sang "${STATUS_META[nextStatus]?.label}".`);
      fetchSurveys();
      fetchOverview();
    } catch {
      notify("error", "Không thể cập nhật trạng thái khảo sát.");
    }
  };

  const handleDelete = async (s) => {
    if (!window.confirm(`Xác nhận xóa vĩnh viễn khảo sát "${s.title}" và toàn bộ phản hồi?`)) {
      return;
    }
    try {
      await axios.delete(`${API_URL}/surveys/admin/${s._id}`, { headers: authHeaders });
      notify("success", "Đã xóa khảo sát thành công.");
      fetchSurveys();
      fetchOverview();
    } catch {
      notify("error", "Không thể xóa khảo sát.");
    }
  };

  // ── EXPORT EXCEL (UTF-8 CSV COMPATIBLE WITH MICROSOFT EXCEL) ──
  const handleExportExcel = () => {
    if (!analyticsData || !analyticsData.survey) return;
    const { survey, responses } = analyticsData;
    const questions = survey.questions || [];

    const escapeCsv = (val) => {
      const str = Array.isArray(val) ? val.join("; ") : String(val ?? "");
      return `"${str.replace(/"/g, '""')}"`;
    };

    const headers = [
      "STT",
      "Người tham gia",
      "Thôn / Đơn vị",
      "Tỷ lệ hoàn thành (%)",
      "Thời gian gửi",
      ...questions.map((q, idx) => `Câu ${idx + 1}: ${q.title}`),
    ];

    const rows = (responses || []).map((r, idx) => {
      const answerCols = questions.map((q) => {
        const found = (r.answers || []).find((a) => a.questionId === q.questionId);
        return found ? found.value : "";
      });
      return [
        idx + 1,
        r.respondentName || "Ẩn danh",
        r.respondentVillage || "",
        `${r.completionRate ?? 100}%`,
        formatDateTime(r.submittedAt),
        ...answerCols,
      ];
    });

    const csvContent =
      "\uFEFF" + [headers, ...rows].map((row) => row.map(escapeCsv).join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "application/vnd.ms-excel;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `thong-ke-khao-sat-${survey._id.slice(-6)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify("success", "Đã xuất file báo cáo Excel thành công!");
  };

  return (
    <div className="ks-page">
      {/* ── MODERN 2026 COSMIC GLASS HERO ── */}
      <section className="ks-hero-2026">
        <div className="ks-hero-copy">
          <div className="ks-hero-badge">
            <span>🚀</span>
            <span>Modern Survey Studio 2026 • Đồng bộ trực tiếp API</span>
          </div>
          <h1 className="ks-hero-title">Quản lý Khảo sát Trực tuyến</h1>
          <p className="ks-hero-sub">
            Thiết kế biểu mẫu thông minh với <strong>7 dạng câu hỏi</strong>, xuất bản trực tiếp lên giao diện công khai, theo dõi biểu đồ thời gian thực và xuất báo cáo Excel chỉ trong một chạm.
          </p>
          <div className="ks-hero-actions">
            <button type="button" className="ks-btn-primary" onClick={handleStartCreate}>
              <span>✨ Tạo khảo sát mới</span>
              <span>→</span>
            </button>
            <button
              type="button"
              className="ks-btn-outline"
              onClick={() => setActiveTab("analytics")}
            >
              <span>📊 Xem thống kê</span>
            </button>
          </div>
        </div>

        <div className="ks-hero-orbs" aria-hidden="true">
          <div className="ks-float-orb ks-float-orb--1">
            <div className="ks-float-orb-icon">⚡</div>
            <span>7 dạng câu hỏi</span>
          </div>
          <div className="ks-float-orb ks-float-orb--2">
            <div className="ks-float-orb-icon">💎</div>
            <span>Xem trước Live</span>
          </div>
          <div className="ks-float-orb ks-float-orb--3">
            <div className="ks-float-orb-icon">📥</div>
            <span>Xuất Excel</span>
          </div>
        </div>
      </section>

      {/* ── TOP NAVIGATION TABS ── */}
      <div className="ks-top-bar">
        <div className="ks-tabs" role="tablist">
          <button
            type="button"
            className={activeTab === "overview" ? "active" : ""}
            onClick={() => setActiveTab("overview")}
          >
            📊 Tổng quan khảo sát
          </button>
          <button
            type="button"
            className={activeTab === "list" ? "active" : ""}
            onClick={() => setActiveTab("list")}
          >
            📋 Danh sách khảo sát
          </button>
          <button
            type="button"
            className={activeTab === "builder" ? "active" : ""}
            onClick={handleStartCreate}
          >
            {editingId && activeTab === "builder" ? "✏️ Đang chỉnh sửa" : "➕ Tạo khảo sát mới"}
          </button>
          <input
            ref={wordInputRef}
            type="file"
            accept=".docx,.txt"
            style={{ display: "none" }}
            onChange={handleImportWordToBuilder}
          />
          <button
            type="button"
            className="ks-tab-ai-word"
            disabled={importingWord}
            onClick={() => wordInputRef.current?.click()}
            title="Tải file Word (.docx) để AI tự động sinh bộ câu hỏi khảo sát"
            style={{
              background: "linear-gradient(135deg, rgba(16,185,129,0.16), rgba(14,165,233,0.18))",
              borderColor: "rgba(16,185,129,0.4)",
            }}
          >
            {importingWord ? "⏳ AI đang đọc Word..." : "📄 Tạo từ Word (AI)"}
          </button>
          <button
            type="button"
            className={activeTab === "analytics" ? "active" : ""}
            onClick={() => setActiveTab("analytics")}
          >
            📈 Thống kê kết quả
          </button>
        </div>
      </div>

      {toast.text && (
        <div className={`ks-toast ks-toast--${toast.type}`}>
          <span>{toast.type === "success" ? "✅" : "⚠️"}</span>
          <span>{toast.text}</span>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════
          TAB 1: TỔNG QUAN KHẢO SÁT
         ════════════════════════════════════════════════════════ */}
      {activeTab === "overview" && (
        <div className="ks-section-stack">
          <div className="ks-kpi-grid">
            <article className="ks-kpi-card">
              <div className="ks-kpi-icon ks-kpi-icon--navy">📑</div>
              <div>
                <span>Tổng số khảo sát</span>
                <strong>{overview.summary.totalSurveys}</strong>
              </div>
            </article>
            <article className="ks-kpi-card">
              <div className="ks-kpi-icon ks-kpi-icon--emerald">🟢</div>
              <div>
                <span>Đang hoạt động</span>
                <strong>{overview.summary.activeSurveys}</strong>
              </div>
            </article>
            <article className="ks-kpi-card">
              <div className="ks-kpi-icon ks-kpi-icon--blue">👥</div>
              <div>
                <span>Tổng lượt tham gia</span>
                <strong>{overview.summary.totalResponses}</strong>
              </div>
            </article>
            <article className="ks-kpi-card">
              <div className="ks-kpi-icon ks-kpi-icon--rose">🏁</div>
              <div>
                <span>Đã kết thúc</span>
                <strong>{overview.summary.endedSurveys}</strong>
              </div>
            </article>
          </div>

          <div className="ks-overview-grid">
            {/* CHART */}
            <section className="ks-card">
              <div className="ks-card-head">
                <div>
                  <h3>Lượt tham gia khảo sát theo thời gian</h3>
                  <p>Thống kê thực tế 14 ngày gần nhất từ cơ sở dữ liệu</p>
                </div>
                <button type="button" className="ks-btn-outline" onClick={fetchOverview}>
                  🔄 Làm mới
                </button>
              </div>

              {overviewLoading ? (
                <div className="ks-wave-loader">
                  <span className="ks-wave-bars"><i /><i /><i /><i /><i /></span>
                  <span>Đang tải biểu đồ lượt tham gia...</span>
                </div>
              ) : (
                <div style={{ width: "100%", height: 280, minWidth: 0 }}>
                  <ResponsiveContainer width="100%" height={280} minWidth={0}>
                    <AreaChart data={overview.timeline} margin={{ top: 10, right: 14, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="ksGradBlue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#1d4ed8" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#1d4ed8" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                      <XAxis dataKey="label" tick={{ fontSize: 11.5, fill: "#64748b" }} axisLine={false} tickLine={false} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11.5, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                      <Tooltip />
                      <Area
                        type="monotone"
                        dataKey="responses"
                        name="Lượt tham gia"
                        stroke="#1d4ed8"
                        strokeWidth={2.6}
                        fill="url(#ksGradBlue)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </section>

            {/* RECENT SURVEYS */}
            <section className="ks-card">
              <div className="ks-card-head">
                <div>
                  <h3>Khảo sát gần đây</h3>
                  <p>Bấm vào khảo sát để xem thống kê chi tiết</p>
                </div>
                <button type="button" className="ks-link-btn" onClick={() => setActiveTab("list")}>
                  Xem tất cả →
                </button>
              </div>

              {overview.recentSurveys.length === 0 ? (
                <div className="ks-empty">
                  Chưa có khảo sát nào. Hãy bấm <strong>Tạo khảo sát mới</strong> để bắt đầu!
                </div>
              ) : (
                <div className="ks-recent-list">
                  {overview.recentSurveys.map((s) => {
                    const sm = STATUS_META[s.status] || STATUS_META.draft;
                    return (
                      <div
                        key={s._id}
                        className="ks-recent-item"
                        onClick={() => handleOpenAnalytics(s._id)}
                      >
                        <div className="ks-recent-main">
                          <strong>{s.title}</strong>
                          <span>
                            {s.questionCount} câu hỏi • {s.responseCount} lượt tham gia • Tạo ngày{" "}
                            {formatDate(s.createdAt)}
                          </span>
                        </div>
                        <span className={`ks-badge ${sm.cls}`}>{sm.label}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════
          TAB 2: DANH SÁCH KHẢO SÁT
         ════════════════════════════════════════════════════════ */}
      {activeTab === "list" && (
        <section className="ks-card">
          <div className="ks-toolbar">
            <div className="ks-search-wrap">
              <input
                type="text"
                placeholder="Tìm kiếm tên khảo sát, mô tả, đối tượng..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div className="ks-filter-group">
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="all">Tất cả trạng thái</option>
                <option value="active">Đang hoạt động</option>
                <option value="draft">Bản nháp</option>
                <option value="paused">Tạm dừng</option>
                <option value="ended">Đã kết thúc</option>
              </select>
              <button type="button" className="ks-btn-outline" onClick={fetchSurveys}>
                🔄 Tải lại
              </button>
            </div>
          </div>

          {listLoading ? (
            <div className="ks-wave-loader">
              <span className="ks-wave-bars"><i /><i /><i /><i /><i /></span>
              <span>Đang tải danh sách khảo sát...</span>
            </div>
          ) : surveys.length === 0 ? (
            <div className="ks-empty">
              Không tìm thấy khảo sát nào phù hợp. Hãy tạo khảo sát mới ngay!
            </div>
          ) : (
            <div className="ks-table-wrap">
              <table className="ks-table">
                <thead>
                  <tr>
                    <th>STT</th>
                    <th>Tên khảo sát</th>
                    <th>Ngày tạo</th>
                    <th>Thời gian thực hiện</th>
                    <th>Lượt tham gia</th>
                    <th>Trạng thái</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {surveys.map((s, idx) => {
                    const sm = STATUS_META[s.status] || STATUS_META.draft;
                    return (
                      <tr key={s._id}>
                        <td>{(pagination.page - 1) * 8 + idx + 1}</td>
                        <td>
                          <div className="ks-table-title">{s.title}</div>
                          <div className="ks-table-sub">
                            {s.questions?.length || 0} câu hỏi • {s.targetAudience}
                          </div>
                        </td>
                        <td>{formatDate(s.createdAt)}</td>
                        <td>
                          {formatDate(s.startDate)} → {formatDate(s.endDate)}
                        </td>
                        <td>
                          <strong className="ks-count-pill">{s.responseCount || 0}</strong>
                        </td>
                        <td>
                          <span className={`ks-badge ${sm.cls}`}>{sm.label}</span>
                        </td>
                        <td>
                          <div className="ks-actions-cell">
                            <button
                              type="button"
                              className="ks-act-btn"
                              title="Xem chi tiết & Thống kê"
                              onClick={() => handleOpenAnalytics(s._id)}
                            >
                              📊
                            </button>
                            <button
                              type="button"
                              className="ks-act-btn"
                              title="Tạo mã QR & Chia sẻ 1 chạm cho bà con"
                              onClick={() =>
                                setQrTarget({
                                  url: `${userPortalUrl}/khao-sat/${s._id}`,
                                  title: s.title,
                                  badge: "KHẢO SÁT TRỰC TUYẾN",
                                })
                              }
                            >
                              📱
                            </button>
                            <button
                              type="button"
                              className="ks-act-btn"
                              title="Chỉnh sửa"
                              onClick={() => handleEditSurvey(s)}
                            >
                              ✏️
                            </button>
                            <button
                              type="button"
                              className="ks-act-btn"
                              title="Sao chép khảo sát"
                              onClick={() => handleDuplicate(s._id)}
                            >
                              📋
                            </button>
                            {s.status === "active" ? (
                              <button
                                type="button"
                                className="ks-act-btn ks-act-btn--amber"
                                title="Tạm dừng"
                                onClick={() => handleChangeStatus(s._id, "paused")}
                              >
                                ⏸️
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="ks-act-btn ks-act-btn--emerald"
                                title="Xuất bản / Kích hoạt"
                                onClick={() => handleChangeStatus(s._id, "active")}
                              >
                                ▶️
                              </button>
                            )}
                            {s.status !== "ended" && (
                              <button
                                type="button"
                                className="ks-act-btn"
                                title="Kết thúc khảo sát"
                                onClick={() => handleChangeStatus(s._id, "ended")}
                              >
                                🏁
                              </button>
                            )}
                            <button
                              type="button"
                              className="ks-act-btn ks-act-btn--rose"
                              title="Xóa khảo sát"
                              onClick={() => handleDelete(s)}
                            >
                              🗑️
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* PAGINATION */}
          {pagination.totalPages > 1 && (
            <div className="ks-pagination">
              <span>
                Trang <strong>{pagination.page}</strong> / {pagination.totalPages} (Tổng{" "}
                {pagination.total} khảo sát)
              </span>
              <div className="ks-page-btns">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  ← Trước
                </button>
                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                >
                  Sau →
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* ════════════════════════════════════════════════════════
          TAB 3: SURVEY BUILDER (TẠO / CHỈNH SỬA KHẢO SÁT)
         ════════════════════════════════════════════════════════ */}
      {activeTab === "builder" && (
        <form className="ks-builder-layout" onSubmit={handleSaveSurvey}>
          {/* LEFT: METADATA */}
          <div className="ks-card ks-builder-meta">
            <h3>{editingId ? "✏️ Thông tin khảo sát (Chỉnh sửa)" : "📝 Thông tin chung khảo sát"}</h3>

            <div className="ks-field">
              <label>Tiêu đề khảo sát *</label>
              <input
                type="text"
                placeholder="VD: Khảo sát mức độ hài lòng về dịch vụ công trực tuyến năm 2026"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>

            <div className="ks-field">
              <label>Mô tả & mục đích khảo sát</label>
              <textarea
                rows={3}
                placeholder="Nêu rõ mục đích, thời lượng dự kiến và lời cảm ơn người tham gia..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <div className="ks-field">
              <label>Ảnh đại diện URL (không bắt buộc)</label>
              <input
                type="url"
                placeholder="https://..."
                value={form.coverImage}
                onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
              />
              {form.coverImage && (
                <img
                  src={form.coverImage}
                  alt="Xem trước ảnh bìa"
                  className="ks-cover-preview"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              )}
            </div>

            <div className="ks-field-row">
              <div className="ks-field">
                <label>Ngày bắt đầu</label>
                <input
                  type="date"
                  value={form.startDate}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                />
              </div>
              <div className="ks-field">
                <label>Ngày kết thúc</label>
                <input
                  type="date"
                  value={form.endDate}
                  onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                />
              </div>
            </div>

            <div className="ks-field">
              <label>Đối tượng tham gia</label>
              <input
                type="text"
                placeholder="VD: Toàn thể người dân xã Đăk Pxi"
                value={form.targetAudience}
                onChange={(e) => setForm({ ...form, targetAudience: e.target.value })}
              />
            </div>

            <div className="ks-field">
              <label>Trạng thái khảo sát</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="active">🟢 Xuất bản ngay (Đang hoạt động)</option>
                <option value="draft">📝 Lưu bản nháp</option>
                <option value="paused">⏸️ Tạm dừng</option>
                <option value="ended">🏁 Đã kết thúc</option>
              </select>
            </div>

            <label className="ks-checkbox-row">
              <input
                type="checkbox"
                checked={!form.allowDuplicate}
                onChange={(e) => setForm({ ...form, allowDuplicate: !e.target.checked })}
              />
              <span>Chống gửi trùng (mỗi thiết bị chỉ gửi 1 lần)</span>
            </label>

            <div className="ks-builder-actions">
              <button
                type="button"
                className="ks-btn-outline"
                onClick={() => setShowPreview(true)}
              >
                👁️ Xem trước khảo sát
              </button>
              <button type="submit" className="ks-btn-primary" disabled={saving}>
                {saving
                  ? "⏳ Đang lưu..."
                  : editingId
                  ? "💾 Lưu cập nhật"
                  : "🚀 Xuất bản / Lưu khảo sát"}
              </button>
            </div>
          </div>

          {/* RIGHT: DYNAMIC QUESTION BUILDER */}
          <div className="ks-builder-questions">
            <div className="ks-q-header-bar">
              <h3>Danh sách câu hỏi ({form.questions.length} câu)</h3>
              <button type="button" className="ks-btn-primary" onClick={addQuestion}>
                ➕ Thêm câu hỏi
              </button>
            </div>

            {form.questions.map((q, qIdx) => (
              <div className="ks-card ks-q-card" key={q.questionId}>
                <div className="ks-q-top">
                  <span className="ks-q-index">Câu {qIdx + 1}</span>
                  <select
                    className="ks-q-type-select"
                    value={q.type}
                    onChange={(e) => {
                      const nextType = e.target.value;
                      const patch = { type: nextType };
                      if (
                        (nextType === "single_choice" || nextType === "multiple_choice") &&
                        (!q.options || q.options.length < 2)
                      ) {
                        patch.options = ["Phương án 1", "Phương án 2"];
                      }
                      updateQuestion(qIdx, patch);
                    }}
                  >
                    {QUESTION_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.icon} {t.label}
                      </option>
                    ))}
                  </select>

                  <div className="ks-q-tools">
                    <button
                      type="button"
                      className="ks-act-btn"
                      title="Đưa lên trên"
                      disabled={qIdx === 0}
                      onClick={() => moveQuestion(qIdx, -1)}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="ks-act-btn"
                      title="Đưa xuống dưới"
                      disabled={qIdx === form.questions.length - 1}
                      onClick={() => moveQuestion(qIdx, 1)}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="ks-act-btn ks-act-btn--rose"
                      title="Xóa câu hỏi"
                      onClick={() => removeQuestion(qIdx)}
                    >
                      🗑️
                    </button>
                  </div>
                </div>

                <div className="ks-field">
                  <input
                    type="text"
                    placeholder="Nhập nội dung câu hỏi..."
                    value={q.title}
                    onChange={(e) => updateQuestion(qIdx, { title: e.target.value })}
                    required
                  />
                </div>

                <div className="ks-field">
                  <input
                    type="text"
                    placeholder="Mô tả hướng dẫn trả lời (không bắt buộc)..."
                    value={q.description}
                    onChange={(e) => updateQuestion(qIdx, { description: e.target.value })}
                  />
                </div>

                {/* OPTIONS FOR SINGLE / MULTIPLE CHOICE */}
                {(q.type === "single_choice" || q.type === "multiple_choice") && (
                  <div className="ks-options-editor">
                    {(q.options || []).map((opt, optIdx) => (
                      <div className="ks-opt-row" key={optIdx}>
                        <span>{q.type === "single_choice" ? "○" : "☐"}</span>
                        <input
                          type="text"
                          value={opt}
                          onChange={(e) => updateOption(qIdx, optIdx, e.target.value)}
                          placeholder={`Phương án ${optIdx + 1}`}
                        />
                        {(q.options || []).length > 2 && (
                          <button
                            type="button"
                            className="ks-opt-del"
                            onClick={() => removeOption(qIdx, optIdx)}
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      type="button"
                      className="ks-link-btn"
                      onClick={() => addOption(qIdx)}
                    >
                      + Thêm phương án trả lời
                    </button>
                  </div>
                )}

                {/* CONFIG FOR SCALE RATING */}
                {q.type === "scale_rating" && (
                  <div className="ks-scale-config">
                    <div className="ks-field-row">
                      <div className="ks-field">
                        <label>Điểm tối thiểu</label>
                        <input
                          type="number"
                          min={0}
                          max={5}
                          value={q.scaleMin}
                          onChange={(e) => updateQuestion(qIdx, { scaleMin: Number(e.target.value) })}
                        />
                      </div>
                      <div className="ks-field">
                        <label>Điểm tối đa</label>
                        <input
                          type="number"
                          min={2}
                          max={10}
                          value={q.scaleMax}
                          onChange={(e) => updateQuestion(qIdx, { scaleMax: Number(e.target.value) })}
                        />
                      </div>
                    </div>
                    <div className="ks-field-row">
                      <input
                        type="text"
                        placeholder="Nhãn mức thấp nhất"
                        value={q.scaleMinLabel}
                        onChange={(e) => updateQuestion(qIdx, { scaleMinLabel: e.target.value })}
                      />
                      <input
                        type="text"
                        placeholder="Nhãn mức cao nhất"
                        value={q.scaleMaxLabel}
                        onChange={(e) => updateQuestion(qIdx, { scaleMaxLabel: e.target.value })}
                      />
                    </div>
                  </div>
                )}

                <div className="ks-q-foot">
                  <label className="ks-checkbox-row">
                    <input
                      type="checkbox"
                      checked={Boolean(q.required)}
                      onChange={(e) => updateQuestion(qIdx, { required: e.target.checked })}
                    />
                    <span>Bắt buộc trả lời</span>
                  </label>
                </div>
              </div>
            ))}
          </div>
        </form>
      )}

      {/* ════════════════════════════════════════════════════════
          TAB 4: THỐNG KÊ & BÁO CÁO
         ════════════════════════════════════════════════════════ */}
      {activeTab === "analytics" && (
        <div className="ks-section-stack">
          <div className="ks-card ks-analytics-selector">
            <div className="ks-field" style={{ flex: 1 }}>
              <label>Chọn khảo sát cần xem thống kê</label>
              <select
                value={selectedSurveyId}
                onChange={(e) => setSelectedSurveyId(e.target.value)}
              >
                <option value="">-- Chọn một khảo sát --</option>
                {surveys.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.title} ({s.responseCount || 0} lượt tham gia)
                  </option>
                ))}
              </select>
            </div>

            {analyticsData && (
              <button type="button" className="ks-btn-primary" onClick={handleExportExcel}>
                📥 Xuất file Excel (.csv)
              </button>
            )}
          </div>

          {!selectedSurveyId ? (
            <div className="ks-card ks-empty">
              Vui lòng chọn một khảo sát ở danh sách phía trên để xem biểu đồ thống kê và xuất báo cáo Excel.
            </div>
          ) : analyticsLoading ? (
            <div className="ks-card ks-wave-loader">
              <span className="ks-wave-bars"><i /><i /><i /><i /><i /></span>
              <span>Đang tổng hợp dữ liệu thống kê...</span>
            </div>
          ) : analyticsData ? (
            <>
              <div className="ks-kpi-grid ks-kpi-grid--3">
                <article className="ks-kpi-card">
                  <div className="ks-kpi-icon ks-kpi-icon--blue">👥</div>
                  <div>
                    <span>Tổng lượt tham gia</span>
                    <strong>{analyticsData.summary.totalResponses}</strong>
                  </div>
                </article>
                <article className="ks-kpi-card">
                  <div className="ks-kpi-icon ks-kpi-icon--navy">💬</div>
                  <div>
                    <span>Tổng câu trả lời ghi nhận</span>
                    <strong>{analyticsData.summary.totalAnswers}</strong>
                  </div>
                </article>
                <article className="ks-kpi-card">
                  <div className="ks-kpi-icon ks-kpi-icon--emerald">✅</div>
                  <div>
                    <span>Tỷ lệ hoàn thành trung bình</span>
                    <strong>{analyticsData.summary.avgCompletionRate}%</strong>
                  </div>
                </article>
              </div>

              {/* PER-QUESTION CHARTS */}
              <div className="ks-analytics-charts">
                {(analyticsData.questionStats || []).map((qs, idx) => (
                  <section className="ks-card" key={qs.questionId}>
                    <div className="ks-card-head">
                      <div>
                        <h3>
                          Câu {idx + 1}: {qs.title}
                        </h3>
                        <p>
                          {qs.answeredCount} lượt trả lời
                          {qs.averageScore !== null && ` • Điểm trung bình: ${qs.averageScore}`}
                        </p>
                      </div>
                    </div>

                    {qs.chartData && qs.chartData.length > 0 ? (
                      <div style={{ width: "100%", height: 220, minWidth: 0 }}>
                        <ResponsiveContainer width="100%" height={220} minWidth={0}>
                          <BarChart data={qs.chartData} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                            <XAxis dataKey="name" tick={{ fontSize: 11.5, fill: "#475569" }} axisLine={false} tickLine={false} />
                            <YAxis allowDecimals={false} tick={{ fontSize: 11.5, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                            <Tooltip />
                            <Bar dataKey="count" name="Lượt chọn" fill="#2563eb" radius={[8, 8, 0, 0]} barSize={32} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <div className="ks-text-answers">
                        {(qs.textResponses || []).length === 0 ? (
                          <div className="ks-empty">Chưa có câu trả lời nào cho câu hỏi này.</div>
                        ) : (
                          qs.textResponses.map((tr, i) => (
                            <div className="ks-text-answer-row" key={i}>
                              <strong>{tr.respondentName}</strong>
                              <p>{tr.value}</p>
                              <small>{formatDateTime(tr.submittedAt)}</small>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </section>
                ))}
              </div>

              {/* DETAILED RESPONSES TABLE */}
              <section className="ks-card">
                <div className="ks-card-head">
                  <div>
                    <h3>Danh sách phản hồi chi tiết ({analyticsData.responses.length})</h3>
                    <p>Hiển thị thời gian gửi và tỷ lệ hoàn thành của từng lượt tham gia</p>
                  </div>
                </div>

                {analyticsData.responses.length === 0 ? (
                  <div className="ks-empty">Chưa có lượt tham gia nào cho khảo sát này.</div>
                ) : (
                  <div className="ks-table-wrap">
                    <table className="ks-table">
                      <thead>
                        <tr>
                          <th>STT</th>
                          <th>Người tham gia</th>
                          <th>Thôn / Đơn vị</th>
                          <th>Hoàn thành</th>
                          <th>Thời gian gửi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {analyticsData.responses.map((r, i) => (
                          <tr key={r._id}>
                            <td>{i + 1}</td>
                            <td>
                              <strong>{r.respondentName || "Người tham gia ẩn danh"}</strong>
                            </td>
                            <td>{r.respondentVillage || "—"}</td>
                            <td>
                              <span className="ks-badge ks-badge--emerald">{r.completionRate}%</span>
                            </td>
                            <td>{formatDateTime(r.submittedAt)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          ) : null}
        </div>
      )}

      {/* ── LIVE PREVIEW MODAL ── */}
      {showPreview && (
        <div className="ks-modal-overlay" onClick={() => setShowPreview(false)}>
          <div className="ks-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ks-modal-head">
              <h3>👁️ Xem trước biểu mẫu khảo sát</h3>
              <button type="button" onClick={() => setShowPreview(false)}>
                ✕
              </button>
            </div>
            <div className="ks-modal-body">
              {form.coverImage && (
                <img src={form.coverImage} alt="" className="ks-preview-cover" />
              )}
              <h2 className="ks-preview-title">{form.title || "Tiêu đề khảo sát chưa nhập"}</h2>
              {form.description && <p className="ks-preview-desc">{form.description}</p>}
              <div className="ks-preview-meta">
                <span>🎯 Đối tượng: {form.targetAudience}</span>
                <span>📅 {formatDate(form.startDate)} → {formatDate(form.endDate)}</span>
              </div>

              <div className="ks-preview-questions">
                {form.questions.map((q, idx) => (
                  <div className="ks-preview-q" key={q.questionId}>
                    <strong>
                      Câu {idx + 1}: {q.title || "(Chưa nhập nội dung câu hỏi)"}
                      {q.required && <em style={{ color: "#e11d48" }}> *</em>}
                    </strong>
                    {q.description && <small>{q.description}</small>}

                    {(q.type === "single_choice" || q.type === "multiple_choice") && (
                      <div className="ks-preview-opts">
                        {(q.options || []).map((opt, i) => (
                          <label key={i}>
                            <input type={q.type === "single_choice" ? "radio" : "checkbox"} disabled />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>
                    )}
                    {q.type === "short_text" && <input type="text" disabled placeholder="Câu trả lời ngắn..." />}
                    {q.type === "long_text" && <textarea rows={2} disabled placeholder="Câu trả lời dài..." />}
                    {q.type === "star_rating" && <div className="ks-preview-stars">★ ★ ★ ★ ★</div>}
                    {q.type === "scale_rating" && (
                      <div className="ks-preview-scale">
                        <span>{q.scaleMinLabel}</span>
                        <strong>{q.scaleMin} → {q.scaleMax}</strong>
                        <span>{q.scaleMaxLabel}</span>
                      </div>
                    )}
                    {q.type === "date" && <input type="date" disabled />}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
      <QrShareModal
        open={Boolean(qrTarget)}
        onClose={() => setQrTarget(null)}
        url={qrTarget?.url || ""}
        title={qrTarget?.title || ""}
        badge={qrTarget?.badge || "KHẢO SÁT TRỰC TUYẾN"}
      />
    </div>
  );
}
