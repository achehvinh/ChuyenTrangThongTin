import React, { useState, useRef, useEffect, useCallback } from "react";
import axios from "axios";
import { getApiUrl, getLocalApiUrl, getUserPortalUrl } from "../utils/apiConfig";
import "./Subpages.css";
import "./KnowledgeManager.css";

const CONTEXT_PRESETS = [
  {
    id: "general",
    label: "📋 Cổng thông tin chung",
    prompts: [
      "🏥 Tra cứu thẻ BHYT bằng điện thoại như thế nào?",
      "📑 Làm thủ tục đăng ký khai sinh cần giấy tờ gì?",
      "🆔 Đăng ký VNeID Mức 2 ở đâu?",
      "📅 Lịch tiếp công dân và tư vấn BHYT?",
    ],
  },
  {
    id: "bhyt",
    label: "🏥 Tra cứu BHYT & BHXH",
    prompts: [
      "🏥 Hướng dẫn tích hợp thẻ BHYT lên ứng dụng VNeID mức độ 2?",
      "📋 Cách kiểm tra thời hạn sử dụng thẻ BHYT trên VssID?",
      "💳 Mức hưởng BHYT khi khám đúng tuyến và trái tuyến?",
    ],
  },
  {
    id: "tthc",
    label: "📑 Thủ tục Hành chính & DVC",
    prompts: [
      "📑 Hồ sơ thủ tục Đăng ký khai sinh gồm những gì?",
      "💍 Thủ tục Đăng ký kết hôn trực tuyến cần chuẩn bị gì?",
      "💻 Cách nộp hồ sơ trực tuyến qua Cổng Dịch vụ công Quốc gia?",
    ],
  },
  {
    id: "scam",
    label: "🛡️ Phòng chống Lừa đảo Mạng",
    prompts: [
      "🛡️ Cách nhận biết số điện thoại giả danh Công an, BHXH lừa đảo?",
      "💸 Lỡ chuyển tiền cho kẻ lừa đảo thì cần làm gì ngay?",
      "🔐 Hướng dẫn bật bảo mật 2 lớp cho Zalo và Facebook?",
    ],
  },
  {
    id: "atgt",
    label: "🚦 An toàn Giao thông",
    prompts: [
      "🚦 Mức phạt không đội mũ bảo hiểm khi đi xe máy?",
      "🌧️ Kỹ năng an toàn khi đi qua ngầm tràn mùa mưa lũ?",
    ],
  },
];

function getDefaultChatEndpoint() {
  // Luôn ưu tiên cùng Backend mà User AI đang gọi (local cổng 5000 khi dev, Vercel khi prod)
  const localApi = getLocalApiUrl();
  if (localApi) {
    return `${localApi.replace(/\/api\/v1\/?$/, "")}/api/chat`;
  }
  return `${getApiUrl()}/chat`;
}

const formatTime = () =>
  new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });

export default function KnowledgeManager() {
  const userPortalUrl = getUserPortalUrl();
  const defaultEndpoint = getDefaultChatEndpoint();

  const [apiEndpoint, setApiEndpoint] = useState(() => {
    const saved = localStorage.getItem("admin_ai_endpoint");
    // Nếu đang ở máy local nhưng localStorage đang lưu endpoint Cloud cũ gây lỗi key -> tự chuyển về local backend giống User
    if (getLocalApiUrl() && saved && saved.includes("vercel.app")) {
      localStorage.removeItem("admin_ai_endpoint");
      return defaultEndpoint;
    }
    return saved || defaultEndpoint;
  });

  const [contextId, setContextId] = useState("general");
  const [apiStatus, setApiStatus] = useState("idle"); // idle | checking | online | error
  const [activeModel, setActiveModel] = useState("Gemini API");
  const [lastLatency, setLastLatency] = useState(null);
  const [statusMessage, setStatusMessage] = useState(
    "Đã đồng bộ cùng endpoint AI với giao diện Người dân."
  );

  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "model",
      text: "Xin chào Quản trị viên! 👋 Tôi là Trợ lý AI đồng bộ 1:1 với Trợ lý AI bên giao diện Người dân. Bạn có thể đặt câu hỏi, dùng micro giọng nói hoặc chọn nhanh chủ đề bên trên để kiểm tra phản hồi thực tế.",
      model: "Energy AI",
      latency: null,
      time: formatTime(),
    },
  ]);

  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [totalRequests, setTotalRequests] = useState(0);

  const chatEndRef = useRef(null);
  const recognitionRef = useRef(null);
  const streamTimerRef = useRef(null);

  const activeContext =
    CONTEXT_PRESETS.find((c) => c.id === contextId) || CONTEXT_PRESETS[0];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  useEffect(() => {
    return () => {
      if (streamTimerRef.current) clearInterval(streamTimerRef.current);
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleTestConnection = useCallback(
    async (silent = false) => {
      setApiStatus("checking");
      if (!silent) setStatusMessage("Đang kiểm tra kết nối trực tiếp tới AI API...");
      const start = performance.now();
      try {
        const res = await axios.post(
          apiEndpoint.trim(),
          {
            message: "Xin chào, xác nhận ngắn gọn trong 1 câu rằng Trợ lý AI đang hoạt động.",
            context: activeContext.label,
            history: [],
          },
          { timeout: 20000 }
        );
        const ms = Math.round(performance.now() - start);
        setLastLatency(ms);
        setActiveModel(res.data?.model || "Gemini API");
        setApiStatus("online");
        setStatusMessage(
          `Kết nối AI thành công (${ms} ms) — Đồng bộ trực tiếp với User Portal`
        );
      } catch (err) {
        const ms = Math.round(performance.now() - start);
        setLastLatency(ms);
        setApiStatus("error");
        setStatusMessage(
          err.response?.data?.reply ||
            err.response?.data?.message ||
            err.message ||
            "Không thể kết nối tới endpoint AI API."
        );
      }
    },
    [apiEndpoint, activeContext.label]
  );

  // Tự động kiểm tra kết nối khi mở trang
  useEffect(() => {
    handleTestConnection(true);
  }, []);

  const streamReply = (fullText, modelName, latencyMs) => {
    if (streamTimerRef.current) clearInterval(streamTimerRef.current);
    const id = `ai-${Date.now()}`;
    const time = formatTime();
    setMessages((prev) => [
      ...prev,
      { id, role: "model", text: "", model: modelName, latency: latencyMs, time },
    ]);

    const step = Math.max(4, Math.ceil(fullText.length / 34));
    let cursor = 0;

    streamTimerRef.current = setInterval(() => {
      cursor = Math.min(fullText.length, cursor + step);
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, text: fullText.slice(0, cursor) } : m))
      );
      if (cursor >= fullText.length) {
        clearInterval(streamTimerRef.current);
        streamTimerRef.current = null;
      }
    }, 20);
  };

  const handleSendMessage = async (customText) => {
    const text = (typeof customText === "string" ? customText : input).trim();
    if (!text || sending) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: "user",
      text,
      time: formatTime(),
    };

    const nextHistory = messages
      .filter((m) => m.id !== "welcome" && !m.isError)
      .slice(-10)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setSending(true);
    setTotalRequests((n) => n + 1);

    const start = performance.now();
    try {
      const res = await axios.post(
        apiEndpoint.trim(),
        {
          message: text,
          context: activeContext.label,
          history: nextHistory,
        },
        { timeout: 25000 }
      );
      const ms = Math.round(performance.now() - start);
      const replyText =
        res.data?.reply ||
        res.data?.answer ||
        "Trợ lý AI đã nhận được câu hỏi nhưng chưa có nội dung phản hồi.";
      const modelUsed = res.data?.model || "Gemini API";

      setLastLatency(ms);
      setActiveModel(modelUsed);
      setApiStatus("online");
      setStatusMessage(`Phản hồi thành công (${ms} ms) — Model: ${modelUsed}`);
      streamReply(replyText, modelUsed, ms);
    } catch (err) {
      const ms = Math.round(performance.now() - start);
      const errText =
        err.response?.data?.reply ||
        err.response?.data?.message ||
        err.message ||
        "Lỗi kết nối máy chủ AI API.";
      setLastLatency(ms);
      setApiStatus("error");
      setStatusMessage(errText);
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "model",
          isError: true,
          text: `⚠️ Lỗi gọi API: ${errText}`,
          model: "Error",
          latency: ms,
          time: formatTime(),
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleToggleVoice = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Trình duyệt không hỗ trợ nhập giọng nói. Vui lòng dùng Chrome hoặc Edge.");
      return;
    }
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    try {
      const recognition = new SpeechRecognition();
      recognition.lang = "vi-VN";
      recognition.continuous = false;
      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (e) => {
        const transcript = e.results[0][0].transcript;
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      };
      recognition.onend = () => setIsListening(false);
      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  const speakText = (text) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[*#⚠️👋]/g, ""));
    u.lang = "vi-VN";
    u.rate = 1;
    window.speechSynthesis.speak(u);
  };

  const handleResetChat = () => {
    if (streamTimerRef.current) clearInterval(streamTimerRef.current);
    setMessages([
      {
        id: "welcome",
        role: "model",
        text: `Đã làm mới phiên hội thoại (${activeContext.label}). Mời Quản trị viên đặt câu hỏi kiểm thử!`,
        model: "Energy AI",
        latency: null,
        time: formatTime(),
      },
    ]);
  };

  const handleSaveEndpoint = () => {
    const cleaned = apiEndpoint.trim() || defaultEndpoint;
    setApiEndpoint(cleaned);
    localStorage.setItem("admin_ai_endpoint", cleaned);
    setStatusMessage("Đã lưu đường dẫn AI API.");
  };

  const handleResetEndpoint = () => {
    localStorage.removeItem("admin_ai_endpoint");
    setApiEndpoint(defaultEndpoint);
    setStatusMessage(`Đã đồng bộ về endpoint mặc định: ${defaultEndpoint}`);
  };

  return (
    <div className="adm-module-page aiu-page aiu-minimal">
      {/* ── THANH TRẠNG THÁI GỌN 1 HÀNG (3 MÀU TỐI GIẢN) ── */}
      <section className="aiu-top-strip">
        <div className="aiu-top-metrics">
          <div className="aiu-top-metric">
            <span>Trạng thái</span>
            <strong className={apiStatus === "error" ? "is-err" : "is-ok"}>
              {apiStatus === "online"
                ? "Đang hoạt động"
                : apiStatus === "checking"
                ? "Đang kiểm tra..."
                : apiStatus === "error"
                ? "Lỗi kết nối"
                : "Sẵn sàng"}
            </strong>
          </div>
          <div className="aiu-top-metric">
            <span>Model</span>
            <strong>{activeModel}</strong>
          </div>
          <div className="aiu-top-metric">
            <span>Độ trễ</span>
            <strong>{lastLatency ? `${lastLatency} ms` : "—"}</strong>
          </div>
          <div className="aiu-top-metric">
            <span>Lượt hỏi</span>
            <strong>{totalRequests}</strong>
          </div>
        </div>

        <div className="aiu-top-actions">
          <button
            type="button"
            className="adm-btn adm-btn-primary"
            onClick={() => handleTestConnection(false)}
          >
            Kiểm tra kết nối
          </button>
          <a
            href={userPortalUrl}
            target="_blank"
            rel="noreferrer"
            className="adm-btn adm-btn-outline"
            style={{ textDecoration: "none" }}
          >
            Mở AI bên User ↗
          </a>
        </div>
      </section>

      {/* ── BỐ CỤC 2 CỘT GỌN: KHUNG CHAT KIỂM THỬ + CẤU HÌNH KẾT NỐI ── */}
      <div className="aiu-grid">
        {/* CỘT TRÁI: TRỢ LÝ AI ĐỒNG BỘ USER */}
        <section className="aiu-chat-shell">
          <header className="aiu-chat-header">
            <div className="aiu-bot-ident">
              <div className="aiu-robot-orb" aria-hidden="true">
                AI
              </div>
              <div>
                <h2 className="aiu-bot-title">Trợ lý AI Hỗ trợ 24/7</h2>
                <div className="aiu-bot-sub">
                  Ngữ cảnh: {activeContext.label}
                </div>
              </div>
            </div>

            <div className="aiu-head-actions">
              <button
                type="button"
                className="aiu-ghost-btn"
                onClick={handleResetChat}
              >
                Làm mới
              </button>
            </div>
          </header>

          {/* Gợi ý nhanh theo đúng ngữ cảnh User */}
          <div className="aiu-quick-bar">
            {activeContext.prompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="aiu-quick-chip"
                disabled={sending}
                onClick={() => handleSendMessage(prompt)}
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Luồng hội thoại */}
          <div className="aiu-messages">
            {messages.map((m) => {
              const isUser = m.role === "user";
              return (
                <div
                  key={m.id}
                  className={`aiu-msg-row ${isUser ? "aiu-msg-row--user" : ""}`}
                >
                  {!isUser && <div className="aiu-msg-avatar">AI</div>}
                  <div
                    className={`aiu-bubble ${
                      isUser
                        ? "aiu-bubble--user"
                        : m.isError
                        ? "aiu-bubble--error"
                        : "aiu-bubble--ai"
                    }`}
                  >
                    <div>{m.text}</div>
                    <div className="aiu-bubble-foot">
                      <span>
                        {m.time}
                        {m.model ? ` • ${m.model}` : ""}
                        {m.latency ? ` • ${m.latency}ms` : ""}
                      </span>
                      {!isUser && !m.isError && m.text && (
                        <button
                          type="button"
                          className="aiu-speak-btn"
                          onClick={() => speakText(m.text)}
                        >
                          Đọc
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {sending && (
              <div className="aiu-msg-row">
                <div className="aiu-msg-avatar">AI</div>
                <div className="aiu-typing">
                  <span>Trợ lý AI đang xử lý...</span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Thanh nhập liệu + Mic giọng nói */}
          <form
            className="aiu-composer"
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
          >
            <input
              type="text"
              className="aiu-input"
              placeholder="Nhập câu hỏi kiểm thử Trợ lý AI..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={sending}
            />
            <button
              type="button"
              className={`aiu-mic-btn ${isListening ? "is-listening" : ""}`}
              onClick={handleToggleVoice}
              title="Nhập bằng giọng nói tiếng Việt"
            >
              {isListening ? "Dừng" : "Mic"}
            </button>
            <button
              type="submit"
              className="aiu-send-btn"
              disabled={sending || !input.trim()}
            >
              Gửi →
            </button>
          </form>
        </section>

        {/* CỘT PHẢI: CẤU HÌNH ENDPOINT & NGỮ CẢNH */}
        <aside className="aiu-side-stack">
          <div className="aiu-panel">
            <div className="aiu-panel-head">
              <div>
                <h3>Kết nối AI API</h3>
                <p className="aiu-panel-sub">
                  Đồng bộ chung Endpoint với Trợ lý AI bên Người dân
                </p>
              </div>
            </div>

            <div className="adm-field" style={{ marginBottom: 12 }}>
              <label>Endpoint Chat API (POST)</label>
              <input
                type="text"
                className="adm-control"
                value={apiEndpoint}
                onChange={(e) => setApiEndpoint(e.target.value)}
              />
            </div>

            <div className="adm-field">
              <label>Ngữ cảnh kiểm thử</label>
              <select
                className="adm-control"
                value={contextId}
                onChange={(e) => setContextId(e.target.value)}
              >
                {CONTEXT_PRESETS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div
              className={`aiu-status-box ${
                apiStatus === "online"
                  ? "aiu-status-box--online"
                  : apiStatus === "error"
                  ? "aiu-status-box--error"
                  : "aiu-status-box--idle"
              }`}
            >
              {statusMessage}
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              <button
                type="button"
                className="adm-btn adm-btn-primary"
                style={{ flex: 1 }}
                onClick={() => handleTestConnection(false)}
              >
                Kiểm tra
              </button>
              <button
                type="button"
                className="adm-btn adm-btn-outline"
                onClick={handleSaveEndpoint}
              >
                Lưu
              </button>
              <button
                type="button"
                className="adm-btn adm-btn-outline"
                onClick={handleResetEndpoint}
                title="Đưa về đúng Endpoint Backend mặc định của User"
              >
                Mặc định
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
