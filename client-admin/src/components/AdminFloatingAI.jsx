import React, { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { getApiUrl, getLocalApiUrl } from "../utils/apiConfig";
import { parseWordFileLocallyToSurveyDraft } from "../utils/wordSurveyParser";
import "./AdminFloatingAI.css";

// Hướng dẫn theo ngữ cảnh từng màn hình Admin
const ADMIN_PAGE_GUIDES = {
  "/dashboard": {
    name: "Tổng quan Quản trị",
    prompts: [
      "Cách xem nhanh các chỉ số trên Dashboard?",
      "Làm sao kiểm tra đồng bộ dữ liệu Admin → User?",
      "Hướng dẫn đi nhanh tới quản lý Khảo sát & TTHC",
    ],
  },
  "/chuyen-muc": {
    name: "Quản lý Chuyên mục",
    prompts: [
      "Cách tạm ẩn hoặc kích hoạt lại 1 chuyên mục trên trang User?",
      "Hướng dẫn sửa tiêu đề, mô tả & ảnh bìa chuyên mục",
      "Vì sao bấm Tạm ẩn mà trang User chưa đổi ngay?",
    ],
  },
  "/thu-vien": {
    name: "Thư viện Tư liệu số",
    prompts: [
      "Cách thêm ảnh mới vào Thư viện & đồng bộ sang User?",
      "Hướng dẫn sửa, tạm ẩn hoặc xóa hình ảnh tư liệu",
      "5 danh mục Thư viện ảnh đồng bộ gồm những mục nào?",
    ],
  },
  "/quan-ly-tthc": {
    name: "Danh mục TTHC (417)",
    prompts: [
      "Cách thêm mới hoặc sửa 1 thủ tục trong 12 nhóm lĩnh vực?",
      "Làm sao khôi phục / đồng bộ đủ 417 thủ tục chuẩn?",
      "Cách gắn link Cổng Dịch vụ công Quốc gia cho thủ tục",
    ],
  },
  "/quan-ly-video": {
    name: "Quản lý Kênh Video",
    prompts: [
      "Cách thêm video MP4 hoặc dán link YouTube mới?",
      "Làm sao đưa video lên Trang chủ bên Người dân?",
      "Hướng dẫn đổi thứ tự phát & tạm ẩn video",
    ],
  },
  "/quan-ly-khao-sat": {
    name: "Quản lý Khảo sát",
    prompts: [
      "Hướng dẫn tạo khảo sát mới với 7 dạng câu hỏi",
      "Cách xuất bản khảo sát để người dân tham gia",
      "Làm sao xem biểu đồ thống kê & xuất file Excel?",
    ],
  },
  "/quan-ly-quiz": {
    name: "Cuộc thi Hiệp sĩ số",
    prompts: [
      "Cách thêm câu hỏi & quản lý kết quả cuộc thi Hiệp sĩ số?",
      "Hướng dẫn xuất danh sách thí sinh tham gia",
    ],
  },
  "/tai-khoan-quan-tri": {
    name: "Tài khoản Quản trị",
    prompts: [
      "Cách tạo tài khoản quản trị mới & phân quyền Admin/Editor?",
      "Hướng dẫn đổi mật khẩu hoặc khóa tài khoản an toàn",
    ],
  },
  "/admin/knowledge": {
    name: "Trợ lý & Tri thức AI",
    prompts: [
      "Cách kiểm tra kết nối Gemini API trên Backend?",
      "Làm sao xử lý khi AI báo lỗi chưa cấu hình GEMINI_API_KEY?",
    ],
  },
};

const DEFAULT_GUIDE = {
  name: "Trung tâm Điều hành Admin",
  prompts: [
    "Hướng dẫn quy trình cập nhật nội dung đồng bộ sang User",
    "Cách thêm, sửa, xóa dữ liệu ở trang hiện tại?",
    "Làm sao kiểm tra kết nối Backend & MongoDB?",
  ],
};

function getChatEndpoint() {
  const localApi = getLocalApiUrl();
  if (localApi) return `${localApi.replace(/\/api\/v1\/?$/, "")}/api/chat`;
  return `${getApiUrl()}/chat`;
}

const formatTime = () =>
  new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });

export default function AdminFloatingAI() {
  const location = useLocation();
  const navigate = useNavigate();
  const guide = ADMIN_PAGE_GUIDES[location.pathname] || DEFAULT_GUIDE;

  const [isOpen, setIsOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(
    () => localStorage.getItem("admin_ai_dock_collapsed") === "1"
  );
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [attachedFile, setAttachedFile] = useState(null);
  const [savingDraftMsgId, setSavingDraftMsgId] = useState(null);
  const fileInputRef = useRef(null);

  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "model",
      text: `Xin chào Quản trị viên! 👋 Tôi là Trợ lý AI hướng dẫn vận hành tại mục **${guide.name}**. Nếu bạn chưa rõ cách thêm, sửa, xóa hoặc đồng bộ sang trang User, cứ hỏi tôi nhé!`,
      time: formatTime(),
    },
  ]);

  const endRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending, isOpen]);

  const handleSaveAiSurvey = async (msgId, draft, targetStatus) => {
    setSavingDraftMsgId(msgId);
    try {
      const token = localStorage.getItem("admin_token");
      const res = await axios.post(
        `${getApiUrl()}/surveys/admin`,
        {
          ...draft,
          status: targetStatus,
          startDate: new Date().toISOString(),
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data?.success) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === msgId
              ? {
                  ...m,
                  savedStatus: targetStatus,
                }
              : m
          )
        );
        setMessages((prev) => [
          ...prev,
          {
            id: `saved-${Date.now()}`,
            role: "model",
            text:
              targetStatus === "active"
                ? `✅ Đã xuất bản khảo sát "${draft.title}" (${draft.questions.length} câu hỏi) lên trang Người dân ngay lập tức!`
                : `📝 Đã lưu bản nháp "${draft.title}" vào mục Quản lý Khảo sát.`,
            time: formatTime(),
          },
        ]);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `saveerr-${Date.now()}`,
          role: "model",
          text: `⚠️ ${err.response?.data?.message || "Không thể lưu khảo sát lúc này."}`,
          time: formatTime(),
        },
      ]);
    } finally {
      setSavingDraftMsgId(null);
    }
  };

  const sendMessage = async (customText) => {
    const text = (typeof customText === "string" ? customText : input).trim();
    const fileToProcess = typeof customText === "string" ? null : attachedFile;

    if (!text && !fileToProcess) return;
    if (sending) return;

    // ── NHÁNH 1: GỬI FILE WORD (.DOCX / .TXT) → AI TỰ TẠO KHẢO SÁT ──
    if (fileToProcess) {
      const userMsg = {
        id: `u-${Date.now()}`,
        role: "user",
        text: `📎 ${fileToProcess.name}${text ? `\n${text}` : "\nTạo khảo sát từ file Word này giúp tôi"}`,
        time: formatTime(),
      };
      setMessages((prev) => [...prev, userMsg]);
      setInput("");
      setAttachedFile(null);
      setSending(true);

      try {
        let draft = null;

        try {
          const token = localStorage.getItem("admin_token");
          const fd = new FormData();
          fd.append("file", fileToProcess);
          fd.append("instruction", text || "Tạo khảo sát đầy đủ từ file Word này");
          fd.append("autoSave", "preview");

          const res = await axios.post(
            `${getApiUrl()}/surveys/admin/generate-from-docx`,
            fd,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              timeout: 45000,
            }
          );
          if (res.data?.success && res.data.draft) {
            draft = res.data.draft;
          }
        } catch {
          // Dự phòng tự động đọc trực tiếp file Word trên trình duyệt
          draft = await parseWordFileLocallyToSurveyDraft(fileToProcess);
        }

        if (!draft) {
          draft = await parseWordFileLocallyToSurveyDraft(fileToProcess);
        }

        setMessages((prev) => [
          ...prev,
          {
            id: `draft-${Date.now()}`,
            role: "model",
            text: `✨ Đã phân tích xong file "${fileToProcess.name}" thành phiếu khảo sát gồm ${draft.questions.length} câu hỏi. Chọn thao tác bên dưới:`,
            surveyDraft: draft,
            time: formatTime(),
          },
        ]);
      } catch (err) {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: "model",
            text: `⚠️ ${err?.message || err?.response?.data?.message || "Không thể đọc file Word này."}`,
            time: formatTime(),
          },
        ]);
      } finally {
        setSending(false);
      }
      return;
    }

    // ── NHÁNH 2: CHAT HƯỚNG DẪN BÌNH THƯỜNG ──
    const userMsg = { id: `u-${Date.now()}`, role: "user", text, time: formatTime() };
    const history = messages
      .filter((m) => m.id !== "welcome")
      .slice(-8)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setSending(true);

    try {
      const res = await axios.post(
        getChatEndpoint(),
        {
          message: `[Hỗ trợ Quản trị viên tại trang "${guide.name}" (${location.pathname}) - Trả lời từng bước rõ ràng, ngắn gọn, dễ thao tác]: ${text}`,
          context: `Admin Portal - ${guide.name}`,
          history,
        },
        { timeout: 22000 }
      );
      const reply =
        res.data?.reply ||
        res.data?.answer ||
        "Tôi đã nhận câu hỏi nhưng chưa có phản hồi từ AI API.";
      setMessages((prev) => [
        ...prev,
        { id: `ai-${Date.now()}`, role: "model", text: reply, time: formatTime() },
      ]);
    } catch (err) {
      const errMsg =
        err.response?.data?.reply ||
        err.response?.data?.message ||
        "Hiện không kết nối được tới máy chủ AI API. Hãy kiểm tra Backend cổng 5000 đang chạy và có GEMINI_API_KEY trong backend/.env.";
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "model",
          text: `⚠️ ${errMsg}`,
          time: formatTime(),
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const toggleVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      alert("Trình duyệt không hỗ trợ nhận diện giọng nói. Hãy dùng Chrome hoặc Edge.");
      return;
    }
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    try {
      const rec = new SR();
      rec.lang = "vi-VN";
      rec.continuous = false;
      rec.onstart = () => setIsListening(true);
      rec.onresult = (e) => {
        const t = e.results[0][0].transcript;
        setInput((prev) => (prev ? `${prev} ${t}` : t));
      };
      rec.onend = () => setIsListening(false);
      recognitionRef.current = rec;
      rec.start();
    } catch {
      setIsListening(false);
    }
  };

  const speak = (text) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[*#⚠️👋]/g, ""));
    u.lang = "vi-VN";
    window.speechSynthesis.speak(u);
  };

  const resetChat = () => {
    setMessages([
      {
        id: "welcome",
        role: "model",
        text: `Đã làm mới phiên hỗ trợ tại mục **${guide.name}**. Bạn cần tôi hướng dẫn thao tác nào?`,
        time: formatTime(),
      },
    ]);
  };

  const collapseDock = (e) => {
    e.stopPropagation();
    setIsOpen(false);
    setIsCollapsed(true);
    localStorage.setItem("admin_ai_dock_collapsed", "1");
  };

  const expandDock = () => {
    setIsCollapsed(false);
    localStorage.removeItem("admin_ai_dock_collapsed");
  };

  return (
    <div className={`afa-wrapper ${isCollapsed ? "is-dock-hidden" : ""}`}>
      {!isCollapsed && isOpen && (
        <section className="afa-popup" aria-label="Trợ lý AI hỗ trợ Quản trị viên">
          <header className="afa-header">
            <div className="afa-header-left">
              <div className="afa-header-avatar">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <rect x="4" y="6" width="16" height="12" rx="4.5" fill="#2e1065" stroke="#e9d5ff" strokeWidth="1.6" />
                  <circle cx="9.2" cy="11.8" r="1.6" fill="#38bdf8" />
                  <circle cx="14.8" cy="11.8" r="1.6" fill="#38bdf8" />
                  <path d="M9.5 15.2c1.2.8 3.8.8 5 0" stroke="#a5f3fc" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </div>
              <div style={{ minWidth: 0 }}>
                <div className="afa-header-title">
                  <span>Trợ lý AI Admin</span>
                  <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 999, background: "linear-gradient(135deg,#06b6d4,#6366f1)", color: "#fff" }}>
                    24/7
                  </span>
                </div>
                <div className="afa-header-sub">Đang hỗ trợ: {guide.name}</div>
              </div>
            </div>

            <div className="afa-header-btns">
              <button
                type="button"
                className="afa-hbtn"
                onClick={resetChat}
                title="Làm mới hội thoại"
              >
                ↻
              </button>
              <button
                type="button"
                className="afa-hbtn"
                onClick={() => setIsOpen(false)}
                title="Thu gọn"
              >
                ✕
              </button>
            </div>
          </header>

          <div className="afa-quick-wrap">
            {guide.prompts.map((p) => (
              <button
                key={p}
                type="button"
                className="afa-chip"
                disabled={sending}
                onClick={() => sendMessage(p)}
              >
                ✨ {p}
              </button>
            ))}
          </div>

          <div className="afa-body">
            {messages.map((m) => {
              const isUser = m.role === "user";
              return (
                <div
                  key={m.id}
                  className={`afa-row ${isUser ? "afa-row--user" : ""}`}
                >
                  <div className={`afa-msg ${isUser ? "afa-msg--user" : "afa-msg--ai"}`}>
                    <div>{m.text}</div>
                    {m.surveyDraft && (
                      <div className="afa-draft-card">
                        <div className="afa-draft-title">📋 {m.surveyDraft.title}</div>
                        <ol className="afa-draft-list">
                          {m.surveyDraft.questions.slice(0, 4).map((q) => (
                            <li key={q.questionId}>{q.title}</li>
                          ))}
                          {m.surveyDraft.questions.length > 4 && (
                            <li>... và {m.surveyDraft.questions.length - 4} câu hỏi khác</li>
                          )}
                        </ol>
                        {m.savedStatus ? (
                          <button
                            type="button"
                            className="afa-draft-btn"
                            onClick={() => {
                              setIsOpen(false);
                              navigate("/quan-ly-khao-sat");
                            }}
                          >
                            ✅ {m.savedStatus === "active" ? "Đã xuất bản" : "Đã lưu nháp"} • Mở Quản lý Khảo sát →
                          </button>
                        ) : (
                          <div className="afa-draft-btns">
                            <button
                              type="button"
                              className="afa-draft-btn"
                              disabled={savingDraftMsgId === m.id}
                              onClick={() => handleSaveAiSurvey(m.id, m.surveyDraft, "draft")}
                            >
                              📝 Lưu nháp
                            </button>
                            <button
                              type="button"
                              className="afa-draft-btn afa-draft-btn--pub"
                              disabled={savingDraftMsgId === m.id}
                              onClick={() => handleSaveAiSurvey(m.id, m.surveyDraft, "active")}
                            >
                              🚀 Xuất bản ngay
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                    <div className="afa-msg-foot">
                      <span>{m.time}</span>
                      {!isUser && (
                        <button
                          type="button"
                          className="afa-speak"
                          onClick={() => speak(m.text)}
                        >
                          🔊 Đọc
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {sending && (
              <div className="afa-row">
                <div className="afa-msg afa-msg--ai" style={{ color: "#7dd3fc" }}>
                  ⚡ AI đang soạn hướng dẫn cho bạn...
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {attachedFile && (
            <div className="afa-attach-chip">
              <span>📄 {attachedFile.name}</span>
              <button
                type="button"
                onClick={() => setAttachedFile(null)}
                title="Bỏ chọn file"
              >
                ✕
              </button>
            </div>
          )}

          <form
            className="afa-footer"
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".docx,.txt"
              style={{ display: "none" }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setAttachedFile(f);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              className="afa-mic"
              onClick={() => fileInputRef.current?.click()}
              title="Đính kèm file Word (.docx) để AI tạo khảo sát"
            >
              📎
            </button>
            <input
              type="text"
              className="afa-input"
              placeholder={
                attachedFile
                  ? "Nhắn thêm yêu cầu (hoặc bấm Gửi ngay)..."
                  : "Hỏi AI hoặc đính kèm file Word (.docx)..."
              }
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={sending}
            />
            <button
              type="button"
              className={`afa-mic ${isListening ? "is-listening" : ""}`}
              onClick={toggleVoice}
              title="Hỏi bằng giọng nói"
            >
              {isListening ? "⏹️" : "🎙️"}
            </button>
            <button
              type="submit"
              className="afa-send"
              disabled={sending || (!input.trim() && !attachedFile)}
            >
              Gửi
            </button>
          </form>
        </section>
      )}

      {/* KHI ĐÃ THU VÀO: CHỈ HIỆN MŨI TÊN MÉP PHẢI, BẤM ĐỂ HIỆN LẠI ROBOT */}
      {isCollapsed ? (
        <button
          type="button"
          className="afa-edge-tab"
          onClick={expandDock}
          title="Hiện lại Trợ lý AI Admin"
          aria-label="Hiện lại Trợ lý AI Admin"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
      ) : (
        <div className="afa-dock-stage">
          <button
            type="button"
            className="afa-collapse-btn"
            onClick={collapseDock}
            title="Thu gọn Trợ lý AI vào mép phải"
            aria-label="Thu gọn Trợ lý AI vào mép phải"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>

          {/* NÚT AI ADMIN GỌN NHỎ (44px, 3 MÀU TỐI GIẢN, KHÔNG ĐÈ CHỮ) */}
          <button
            type="button"
            className="afa-fab afa-fab--minimal"
            onClick={() => setIsOpen((v) => !v)}
            title="Mở Trợ lý AI Quản trị"
            aria-label="Mở Trợ lý AI Quản trị"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              <circle cx="9" cy="10" r="1" fill="currentColor" />
              <circle cx="15" cy="10" r="1" fill="currentColor" />
            </svg>
            <span className="afa-fab-label">AI</span>
          </button>
        </div>
      )}
    </div>
  );
}
