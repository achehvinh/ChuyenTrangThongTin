import { useCallback, useEffect, useState } from "react";
import { getApiUrl, useRealtimeSync } from "../utils/apiConfig";
import "./QuanLyQuiz.css";

const EMOJI_PRESETS = ["🌊", "🆘", "🚑", "🦺", "🛟", "🏊", "🏞️", "⚠️", "🌟", "🐢", "🛡️", "🎯"];

const EMPTY_QUESTION_FORM = {
  question: "",
  options: ["", "", "", ""],
  correct: 0,
  explain: "",
  topic: "An toàn nguồn nước",
  emoji: "🌊",
  order: 1,
  active: true,
};

const EMPTY_RESULT_FORM = {
  playerName: "",
  score: 10,
  totalQuestions: 10,
};

function getAuthHeaders(includeJson = false) {
  const token = localStorage.getItem("admin_token") || "";
  const headers = {};
  if (includeJson) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

export default function QuanLyQuiz() {
  const [activeTab, setActiveTab] = useState("results"); // 'results' | 'questions'

  // ── State Kết quả ──
  const [results, setResults] = useState([]);
  const [stats, setStats] = useState({
    totalParticipants: 0,
    passedCount: 0,
    failedCount: 0,
    passRate: 0,
    averageScore: 0,
  });
  const [loadingResults, setLoadingResults] = useState(true);
  const [searchResult, setSearchResult] = useState("");
  const [errorResult, setErrorResult] = useState("");

  // Modal Kết quả (Thêm / Sửa)
  const [resultModalOpen, setResultModalOpen] = useState(false);
  const [editingResultId, setEditingResultId] = useState(null);
  const [resultForm, setResultForm] = useState(EMPTY_RESULT_FORM);
  const [savingResult, setSavingResult] = useState(false);

  // ── State Ngân hàng Câu hỏi ──
  const [questions, setQuestions] = useState([]);
  const [loadingQuestions, setLoadingQuestions] = useState(true);
  const [searchQuestion, setSearchQuestion] = useState("");
  const [errorQuestion, setErrorQuestion] = useState("");

  // Modal Câu hỏi (Thêm / Sửa)
  const [questionModalOpen, setQuestionModalOpen] = useState(false);
  const [editingQuestionId, setEditingQuestionId] = useState(null);
  const [questionForm, setQuestionForm] = useState(EMPTY_QUESTION_FORM);
  const [savingQuestion, setSavingQuestion] = useState(false);

  // ── Tải Kết quả ──
  const fetchResults = useCallback(async (searchQuery = "") => {
    setLoadingResults(true);
    setErrorResult("");
    try {
      const api = getApiUrl();
      const url = searchQuery
        ? `${api}/quiz/results?search=${encodeURIComponent(searchQuery)}`
        : `${api}/quiz/results`;
      const res = await fetch(url, { headers: getAuthHeaders() });
      const data = await res.json();
      if (data.success) {
        setResults(data.data || []);
        if (data.stats) setStats(data.stats);
      } else {
        setErrorResult(data.message || "Không thể tải danh sách kết quả");
      }
    } catch (err) {
      console.error("Lỗi tải danh sách cuộc thi:", err);
      setErrorResult("Không thể kết nối đến máy chủ API");
    } finally {
      setLoadingResults(false);
    }
  }, []);

  // ── Tải Câu hỏi ──
  const fetchQuestions = useCallback(async (searchQuery = "") => {
    setLoadingQuestions(true);
    setErrorQuestion("");
    try {
      const api = getApiUrl();
      const url = searchQuery
        ? `${api}/quiz/questions?search=${encodeURIComponent(searchQuery)}`
        : `${api}/quiz/questions`;
      const res = await fetch(url, { headers: getAuthHeaders() });
      const data = await res.json();
      if (data.success) {
        setQuestions(data.data || []);
      } else {
        setErrorQuestion(data.message || "Không thể tải ngân hàng câu hỏi");
      }
    } catch (err) {
      console.error("Lỗi tải câu hỏi cuộc thi:", err);
      setErrorQuestion("Không thể kết nối đến máy chủ API");
    } finally {
      setLoadingQuestions(false);
    }
  }, []);

  useEffect(() => {
    fetchResults();
    fetchQuestions();
  }, [fetchResults, fetchQuestions]);

  useRealtimeSync("quiz", () => {
    fetchResults(searchResult);
    fetchQuestions(searchQuestion);
  });

  // ── CRUD Kết quả ──
  const openAddResult = () => {
    setEditingResultId(null);
    const totalQ = questions.filter((q) => q.active).length || 10;
    setResultForm({ playerName: "", score: totalQ, totalQuestions: totalQ });
    setResultModalOpen(true);
  };

  const openEditResult = (item) => {
    setEditingResultId(item._id);
    setResultForm({
      playerName: item.playerName || "",
      score: item.score ?? 0,
      totalQuestions: item.totalQuestions || 10,
    });
    setResultModalOpen(true);
  };

  const handleSaveResult = async (e) => {
    e.preventDefault();
    if (!resultForm.playerName.trim()) {
      alert("Vui lòng nhập họ và tên người tham gia.");
      return;
    }
    setSavingResult(true);
    try {
      const api = getApiUrl();
      const total = Math.max(1, Number(resultForm.totalQuestions) || 10);
      const score = Math.max(0, Math.min(total, Number(resultForm.score) || 0));
      const payload = {
        playerName: resultForm.playerName.trim(),
        score,
        totalQuestions: total,
        passed: score / total >= 0.8,
      };
      const url = editingResultId
        ? `${api}/quiz/results/${editingResultId}`
        : `${api}/quiz/results`;
      const method = editingResultId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: getAuthHeaders(true),
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        setResultModalOpen(false);
        fetchResults(searchResult);
      } else {
        alert(data.message || "Không thể lưu kết quả");
      }
    } catch (err) {
      console.error("Lỗi lưu kết quả:", err);
      alert("Đã xảy ra lỗi khi lưu kết quả");
    } finally {
      setSavingResult(false);
    }
  };

  const handleDeleteResult = async (id, name) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa lượt chơi của "${name}" không?`)) return;
    try {
      const res = await fetch(`${getApiUrl()}/quiz/results/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (data.success) {
        fetchResults(searchResult);
      } else {
        alert(data.message || "Xóa thất bại");
      }
    } catch (err) {
      console.error("Lỗi xóa lượt thi:", err);
      alert("Đã xảy ra lỗi khi xóa lượt thi");
    }
  };

  const handleClearAllResults = async () => {
    if (results.length === 0) return;
    if (
      !window.confirm(
        "CẢNH BÁO: Hành động này sẽ XÓA TOÀN BỘ danh sách kết quả cuộc thi.\n\nBạn có chắc chắn muốn tiếp tục không?"
      )
    ) {
      return;
    }
    try {
      const res = await fetch(`${getApiUrl()}/quiz/results`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (data.success) {
        fetchResults("");
        setSearchResult("");
      } else {
        alert(data.message || "Xóa thất bại");
      }
    } catch (err) {
      console.error("Lỗi xóa toàn bộ:", err);
      alert("Đã xảy ra lỗi khi xóa toàn bộ kết quả");
    }
  };

  // ── CRUD Câu hỏi ──
  const openAddQuestion = () => {
    setEditingQuestionId(null);
    setQuestionForm({
      ...EMPTY_QUESTION_FORM,
      order: questions.length + 1,
    });
    setQuestionModalOpen(true);
  };

  const openEditQuestion = (q) => {
    setEditingQuestionId(q._id);
    const opts = Array.isArray(q.options) ? [...q.options] : ["", "", "", ""];
    while (opts.length < 4) opts.push("");
    setQuestionForm({
      question: q.question || "",
      options: opts.slice(0, 4),
      correct: typeof q.correct === "number" ? q.correct : 0,
      explain: q.explain || "",
      topic: q.topic || "An toàn nguồn nước",
      emoji: q.emoji || "🌊",
      order: q.order || 1,
      active: q.active !== false,
    });
    setQuestionModalOpen(true);
  };

  const handleSaveQuestion = async (e) => {
    e.preventDefault();
    if (!questionForm.question.trim()) {
      alert("Vui lòng nhập nội dung câu hỏi.");
      return;
    }
    const cleanOptions = questionForm.options.map((o) => o.trim()).filter(Boolean);
    if (cleanOptions.length < 2) {
      alert("Vui lòng nhập ít nhất 2 đáp án.");
      return;
    }
    if (questionForm.correct >= cleanOptions.length) {
      alert("Đáp án đúng đang chọn bị trống. Vui lòng chọn lại đáp án đúng.");
      return;
    }

    setSavingQuestion(true);
    try {
      const api = getApiUrl();
      const url = editingQuestionId
        ? `${api}/quiz/questions/${editingQuestionId}`
        : `${api}/quiz/questions`;
      const method = editingQuestionId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          ...questionForm,
          options: cleanOptions,
          order: Number(questionForm.order) || 1,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setQuestionModalOpen(false);
        fetchQuestions(searchQuestion);
      } else {
        alert(data.message || "Không thể lưu câu hỏi");
      }
    } catch (err) {
      console.error("Lỗi lưu câu hỏi:", err);
      alert("Đã xảy ra lỗi khi lưu câu hỏi");
    } finally {
      setSavingQuestion(false);
    }
  };

  const handleToggleQuestionActive = async (q) => {
    try {
      const res = await fetch(`${getApiUrl()}/quiz/questions/${q._id}`, {
        method: "PUT",
        headers: getAuthHeaders(true),
        body: JSON.stringify({ active: !q.active }),
      });
      const data = await res.json();
      if (data.success) {
        fetchQuestions(searchQuestion);
      } else {
        alert(data.message || "Không thể đổi trạng thái câu hỏi");
      }
    } catch (err) {
      console.error("Lỗi ẩn/hiện câu hỏi:", err);
    }
  };

  const handleDeleteQuestion = async (q) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa câu hỏi:\n"${q.question}"?`)) return;
    try {
      const res = await fetch(`${getApiUrl()}/quiz/questions/${q._id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (data.success) {
        fetchQuestions(searchQuestion);
      } else {
        alert(data.message || "Xóa câu hỏi thất bại");
      }
    } catch (err) {
      console.error("Lỗi xóa câu hỏi:", err);
      alert("Đã xảy ra lỗi khi xóa câu hỏi");
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    const d = new Date(dateStr);
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    const hours = String(d.getHours()).padStart(2, "0");
    const mins = String(d.getMinutes()).padStart(2, "0");
    return `${hours}:${mins} - ${day}/${month}/${year}`;
  };

  const activeQuestionsCount = questions.filter((q) => q.active !== false).length;

  return (
    <div className="quanly-quiz-container">
      {/* Tiêu đề & Nút thao tác chính */}
      <div className="quiz-page-header">
        <div className="header-title-box">
          <h2>Quản lý Cuộc thi Hiệp sĩ An toàn Nguồn nước</h2>
          <p>
            Thêm, sửa, xóa câu hỏi trắc nghiệm và quản lý thành tích của các em nhỏ tham gia trực tuyến.
          </p>
        </div>
        <div className="header-actions-box">
          {activeTab === "results" ? (
            <>
              <button className="btn-quiz-primary" onClick={openAddResult}>
                + Thêm kết quả
              </button>
              <button className="btn-refresh" onClick={() => fetchResults(searchResult)}>
                Làm mới
              </button>
              {results.length > 0 && (
                <button className="btn-clear-all" onClick={handleClearAllResults}>
                  Xóa tất cả
                </button>
              )}
            </>
          ) : (
            <>
              <button className="btn-quiz-primary" onClick={openAddQuestion}>
                + Thêm câu hỏi
              </button>
              <button className="btn-refresh" onClick={() => fetchQuestions(searchQuestion)}>
                Làm mới
              </button>
            </>
          )}
        </div>
      </div>

      {/* Thẻ Thống Kê Tổng Quan (Chuẩn 3 màu tối giản) */}
      <div className="quiz-stats-grid">
        <div className="quiz-stat-card">
          <div className="stat-content">
            <span className="stat-label">Tổng lượt tham gia</span>
            <span className="stat-value">{stats.totalParticipants}</span>
          </div>
        </div>
        <div className="quiz-stat-card">
          <div className="stat-content">
            <span className="stat-label">Lượt Đạt bằng khen (≥80%)</span>
            <span className="stat-value">{stats.passedCount}</span>
          </div>
        </div>
        <div className="quiz-stat-card">
          <div className="stat-content">
            <span className="stat-label">Tỷ lệ Đạt / Điểm TB</span>
            <span className="stat-value">
              {stats.passRate}% • {stats.averageScore}đ
            </span>
          </div>
        </div>
        <div className="quiz-stat-card">
          <div className="stat-content">
            <span className="stat-label">Ngân hàng câu hỏi</span>
            <span className="stat-value">
              {activeQuestionsCount} / {questions.length} đang hiện
            </span>
          </div>
        </div>
      </div>

      {/* Thanh chuyển 2 Tab */}
      <div className="quiz-tabs-bar">
        <button
          type="button"
          className={`quiz-tab-btn ${activeTab === "results" ? "active" : ""}`}
          onClick={() => setActiveTab("results")}
        >
          Kết quả & Thành tích ({results.length})
        </button>
        <button
          type="button"
          className={`quiz-tab-btn ${activeTab === "questions" ? "active" : ""}`}
          onClick={() => setActiveTab("questions")}
        >
          Ngân hàng Câu hỏi ({questions.length})
        </button>
      </div>

      {/* ════════════════ TAB 1: KẾT QUẢ & THÀNH TÍCH ════════════════ */}
      {activeTab === "results" && (
        <>
          <div className="quiz-toolbar">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                fetchResults(searchResult);
              }}
              className="quiz-search-form"
            >
              <input
                type="text"
                placeholder="Nhập tên bé hoặc người tham gia..."
                value={searchResult}
                onChange={(e) => setSearchResult(e.target.value)}
              />
              <button type="submit" className="btn-search">
                Tìm kiếm
              </button>
              {searchResult && (
                <button
                  type="button"
                  className="btn-clear-search"
                  onClick={() => {
                    setSearchResult("");
                    fetchResults("");
                  }}
                >
                  Xóa lọc
                </button>
              )}
            </form>
          </div>

          <div className="quiz-table-wrapper">
            {loadingResults ? (
              <div className="quiz-loading-state">
                <p>Đang tải danh sách thành tích...</p>
              </div>
            ) : errorResult ? (
              <div className="quiz-error-state">
                <p>{errorResult}</p>
                <button onClick={() => fetchResults(searchResult)}>Thử lại</button>
              </div>
            ) : results.length === 0 ? (
              <div className="quiz-empty-state">
                <h3>Chưa có dữ liệu thi trắc nghiệm nào</h3>
                <p>
                  {searchResult
                    ? `Không tìm thấy người tham gia nào với từ khóa "${searchResult}".`
                    : "Khi trẻ em hoàn thành cuộc thi ở cổng người dân, hoặc cán bộ bấm + Thêm kết quả, danh sách sẽ hiển thị tại đây."}
                </p>
              </div>
            ) : (
              <table className="quiz-table">
                <thead>
                  <tr>
                    <th style={{ width: "60px", textAlign: "center" }}>STT</th>
                    <th>Họ và tên người chơi</th>
                    <th style={{ width: "175px" }}>Thời gian tham gia</th>
                    <th style={{ width: "120px", textAlign: "center" }}>Số câu đúng</th>
                    <th style={{ width: "100px", textAlign: "center" }}>Tỷ lệ</th>
                    <th style={{ width: "150px", textAlign: "center" }}>Trạng thái</th>
                    <th style={{ width: "150px", textAlign: "center" }}>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((item, index) => {
                    const total = item.totalQuestions || 10;
                    const percent = Math.round((item.score / total) * 100);
                    return (
                      <tr key={item._id || index}>
                        <td style={{ textAlign: "center", fontWeight: 600, color: "#64748b" }}>
                          {index + 1}
                        </td>
                        <td>
                          <span className="player-name">{item.playerName}</span>
                        </td>
                        <td className="time-cell">{formatDate(item.createdAt)}</td>
                        <td style={{ textAlign: "center" }}>
                          <span className="score-badge">
                            {item.score} / {total}
                          </span>
                        </td>
                        <td style={{ textAlign: "center" }}>
                          <span className="percent-text">{percent}%</span>
                        </td>
                        <td style={{ textAlign: "center" }}>
                          <span className={`status-badge ${item.passed ? "status-passed" : "status-failed"}`}>
                            {item.passed ? "Đạt bằng khen" : "Chưa đạt"}
                          </span>
                        </td>
                        <td style={{ textAlign: "center" }}>
                          <div className="quiz-row-actions">
                            <button
                              type="button"
                              className="btn-row-edit"
                              onClick={() => openEditResult(item)}
                            >
                              Sửa
                            </button>
                            <button
                              type="button"
                              className="btn-row-delete"
                              onClick={() => handleDeleteResult(item._id, item.playerName)}
                            >
                              Xóa
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {/* ════════════════ TAB 2: NGÂN HÀNG CÂU HỎI ════════════════ */}
      {activeTab === "questions" && (
        <>
          <div className="quiz-toolbar">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                fetchQuestions(searchQuestion);
              }}
              className="quiz-search-form"
            >
              <input
                type="text"
                placeholder="Tìm nội dung câu hỏi hoặc chủ đề..."
                value={searchQuestion}
                onChange={(e) => setSearchQuestion(e.target.value)}
              />
              <button type="submit" className="btn-search">
                Tìm kiếm
              </button>
              {searchQuestion && (
                <button
                  type="button"
                  className="btn-clear-search"
                  onClick={() => {
                    setSearchQuestion("");
                    fetchQuestions("");
                  }}
                >
                  Xóa lọc
                </button>
              )}
            </form>
          </div>

          <div className="quiz-table-wrapper">
            {loadingQuestions ? (
              <div className="quiz-loading-state">
                <p>Đang tải ngân hàng câu hỏi...</p>
              </div>
            ) : errorQuestion ? (
              <div className="quiz-error-state">
                <p>{errorQuestion}</p>
                <button onClick={() => fetchQuestions(searchQuestion)}>Thử lại</button>
              </div>
            ) : questions.length === 0 ? (
              <div className="quiz-empty-state">
                <h3>Chưa có câu hỏi nào</h3>
                <p>Bấm nút "+ Thêm câu hỏi" ở góc trên để tạo câu hỏi mới cho các bé.</p>
              </div>
            ) : (
              <table className="quiz-table">
                <thead>
                  <tr>
                    <th style={{ width: "60px", textAlign: "center" }}>Thứ tự</th>
                    <th>Nội dung câu hỏi & Đáp án</th>
                    <th style={{ width: "145px", textAlign: "center" }}>Trạng thái</th>
                    <th style={{ width: "210px", textAlign: "center" }}>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {questions.map((q, idx) => (
                    <tr key={q._id || idx}>
                      <td style={{ textAlign: "center", fontWeight: 700, color: "#0d3568" }}>
                        #{q.order || idx + 1}
                      </td>
                      <td>
                        <div className="q-cell-wrap">
                          <div className="q-cell-meta">
                            <span className="q-emoji-tag">{q.emoji || "🌊"}</span>
                            <span className="q-topic-tag">{q.topic || "An toàn nguồn nước"}</span>
                          </div>
                          <div className="q-cell-title">{q.question}</div>
                          <div className="q-cell-options">
                            {(q.options || []).map((opt, oIdx) => (
                              <div
                                key={oIdx}
                                className={`q-opt-pill ${oIdx === q.correct ? "is-correct" : ""}`}
                              >
                                <strong>{String.fromCharCode(65 + oIdx)}.</strong> {opt}
                              </div>
                            ))}
                          </div>
                          {q.explain && (
                            <div className="q-cell-explain">
                              <strong>Giải thích:</strong> {q.explain}
                            </div>
                          )}
                        </div>
                      </td>
                      <td style={{ textAlign: "center" }}>
                        <span className={`status-badge ${q.active !== false ? "status-passed" : "status-failed"}`}>
                          {q.active !== false ? "Đang hiển thị" : "Tạm ẩn"}
                        </span>
                      </td>
                      <td style={{ textAlign: "center" }}>
                        <div className="quiz-row-actions">
                          <button
                            type="button"
                            className="btn-row-edit"
                            onClick={() => openEditQuestion(q)}
                          >
                            Sửa
                          </button>
                          <button
                            type="button"
                            className="btn-row-toggle"
                            onClick={() => handleToggleQuestionActive(q)}
                          >
                            {q.active !== false ? "Ẩn" : "Hiện"}
                          </button>
                          <button
                            type="button"
                            className="btn-row-delete"
                            onClick={() => handleDeleteQuestion(q)}
                          >
                            Xóa
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {/* ════════════════ MODAL THÊM / SỬA KẾT QUẢ ════════════════ */}
      {resultModalOpen && (
        <div className="quiz-admin-modal-overlay" onClick={() => setResultModalOpen(false)}>
          <div className="quiz-admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="quiz-admin-modal-head">
              <h3>{editingResultId ? "Chỉnh sửa kết quả thi" : "Thêm kết quả thi mới"}</h3>
              <button type="button" className="btn-modal-close" onClick={() => setResultModalOpen(false)}>
                ✕
              </button>
            </div>
            <form onSubmit={handleSaveResult} className="quiz-admin-modal-form">
              <div className="qm-field">
                <label>Họ và tên người tham gia *</label>
                <input
                  type="text"
                  value={resultForm.playerName}
                  onChange={(e) => setResultForm({ ...resultForm, playerName: e.target.value })}
                  placeholder="Ví dụ: Y Thiên Bảo"
                  required
                />
              </div>
              <div className="qm-row-2">
                <div className="qm-field">
                  <label>Số câu trả lời đúng *</label>
                  <input
                    type="number"
                    min="0"
                    max={resultForm.totalQuestions || 50}
                    value={resultForm.score}
                    onChange={(e) => setResultForm({ ...resultForm, score: Number(e.target.value) })}
                    required
                  />
                </div>
                <div className="qm-field">
                  <label>Tổng số câu hỏi *</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={resultForm.totalQuestions}
                    onChange={(e) =>
                      setResultForm({ ...resultForm, totalQuestions: Number(e.target.value) })
                    }
                    required
                  />
                </div>
              </div>
              <div className="quiz-admin-modal-foot">
                <button
                  type="button"
                  className="btn-refresh"
                  onClick={() => setResultModalOpen(false)}
                >
                  Hủy
                </button>
                <button type="submit" className="btn-quiz-primary" disabled={savingResult}>
                  {savingResult ? "Đang lưu..." : editingResultId ? "Cập nhật" : "Thêm mới"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ════════════════ MODAL THÊM / SỬA CÂU HỎI ════════════════ */}
      {questionModalOpen && (
        <div className="quiz-admin-modal-overlay" onClick={() => setQuestionModalOpen(false)}>
          <div className="quiz-admin-modal modal-wide" onClick={(e) => e.stopPropagation()}>
            <div className="quiz-admin-modal-head">
              <h3>{editingQuestionId ? "Chỉnh sửa câu hỏi trắc nghiệm" : "Thêm câu hỏi mới cho các bé"}</h3>
              <button
                type="button"
                className="btn-modal-close"
                onClick={() => setQuestionModalOpen(false)}
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleSaveQuestion} className="quiz-admin-modal-form">
              <div className="qm-row-3">
                <div className="qm-field">
                  <label>Chủ đề ngắn</label>
                  <input
                    type="text"
                    value={questionForm.topic}
                    onChange={(e) => setQuestionForm({ ...questionForm, topic: e.target.value })}
                    placeholder="An toàn nguồn nước"
                  />
                </div>
                <div className="qm-field">
                  <label>Thứ tự hiển thị</label>
                  <input
                    type="number"
                    min="1"
                    value={questionForm.order}
                    onChange={(e) => setQuestionForm({ ...questionForm, order: Number(e.target.value) })}
                  />
                </div>
                <div className="qm-field">
                  <label>Trạng thái</label>
                  <select
                    value={questionForm.active ? "true" : "false"}
                    onChange={(e) =>
                      setQuestionForm({ ...questionForm, active: e.target.value === "true" })
                    }
                  >
                    <option value="true">Đang hiển thị</option>
                    <option value="false">Tạm ẩn</option>
                  </select>
                </div>
              </div>

              <div className="qm-field">
                <label>Biểu tượng minh họa (chọn nhanh cho sinh động)</label>
                <div className="qm-emoji-picker">
                  {EMOJI_PRESETS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      className={`qm-emoji-btn ${questionForm.emoji === em ? "selected" : ""}`}
                      onClick={() => setQuestionForm({ ...questionForm, emoji: em })}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </div>

              <div className="qm-field">
                <label>Nội dung câu hỏi *</label>
                <textarea
                  rows={2}
                  value={questionForm.question}
                  onChange={(e) => setQuestionForm({ ...questionForm, question: e.target.value })}
                  placeholder="Nhập câu hỏi dễ hiểu cho các em nhỏ..."
                  required
                />
              </div>

              <div className="qm-field">
                <label>4 Đáp án (tích chọn ô tròn bên trái để đánh dấu Đáp án đúng) *</label>
                <div className="qm-options-list">
                  {questionForm.options.map((opt, idx) => (
                    <div
                      key={idx}
                      className={`qm-option-row ${questionForm.correct === idx ? "is-selected" : ""}`}
                    >
                      <label className="qm-radio-label">
                        <input
                          type="radio"
                          name="correctOption"
                          checked={questionForm.correct === idx}
                          onChange={() => setQuestionForm({ ...questionForm, correct: idx })}
                        />
                        <span>{String.fromCharCode(65 + idx)}</span>
                      </label>
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => {
                          const next = [...questionForm.options];
                          next[idx] = e.target.value;
                          setQuestionForm({ ...questionForm, options: next });
                        }}
                        placeholder={`Nhập nội dung đáp án ${String.fromCharCode(65 + idx)}...`}
                        required={idx < 2}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="qm-field">
                <label>Lời khuyên / Giải thích sau khi bé trả lời</label>
                <textarea
                  rows={2}
                  value={questionForm.explain}
                  onChange={(e) => setQuestionForm({ ...questionForm, explain: e.target.value })}
                  placeholder="Lời khuyên ngắn gọn, thân thiện để bé dễ nhớ..."
                />
              </div>

              <div className="quiz-admin-modal-foot">
                <button
                  type="button"
                  className="btn-refresh"
                  onClick={() => setQuestionModalOpen(false)}
                >
                  Hủy
                </button>
                <button type="submit" className="btn-quiz-primary" disabled={savingQuestion}>
                  {savingQuestion ? "Đang lưu..." : editingQuestionId ? "Cập nhật câu hỏi" : "Thêm câu hỏi"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
