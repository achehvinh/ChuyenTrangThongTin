import { useCallback, useEffect, useRef, useState } from "react";
import Confetti from "react-confetti";
import { API_URL, useRealtimeSync } from "../utils/apiConfig";
import "./QuizGame.css";

const DEFAULT_QUESTIONS = [
  {
    emoji: "🆘",
    topic: "Kỹ năng kêu cứu",
    question: "Khi thấy bạn bị rơi xuống ao, hồ và đang đuối nước, điều đầu tiên em nên làm là gì?",
    options: [
      "Nhảy ngay xuống nước để kéo bạn lên",
      "Hét thật to gọi người lớn đến cứu giúp",
      "Bỏ chạy đi chỗ khác vì sợ hãi",
      "Đứng xem và quay video điện thoại",
    ],
    correct: 1,
    explain:
      "Tuyệt đối KHÔNG tự ý nhảy xuống nước cứu bạn khi em chưa có kỹ năng cứu hộ chuyên nghiệp. Hãy hét thật to để gọi người lớn xung quanh đến giúp ngay lập tức nhé!",
  },
  {
    emoji: "🚑",
    topic: "Số điện thoại khẩn cấp",
    question: "Số điện thoại khẩn cấp nào dùng để gọi Cấp cứu Y tế tại Việt Nam?",
    options: ["113", "114", "115", "116"],
    correct: 2,
    explain: "115 là số điện thoại khẩn cấp gọi Cấp cứu Y tế để giúp cấp cứu nạn nhân đuối nước kịp thời.",
  },
  {
    emoji: "🦺",
    topic: "Trang bị an toàn",
    question: "Trước khi bước xuống tàu, thuyền, bè hoặc chơi đùa gần sông nước, em cần làm gì?",
    options: [
      "Mặc áo phao bảo hộ đúng quy cách",
      "Mang theo điện thoại thông minh",
      "Đội mũ bảo hiểm bảo vệ đầu",
      "Không cần chuẩn bị gì cả",
    ],
    correct: 0,
    explain: "Mặc áo phao giúp cơ thể bé luôn nổi trên mặt nước và bảo vệ an toàn nếu chẳng may trượt chân ngã xuống nước.",
  },
  {
    emoji: "👀",
    topic: "Nhận biết nguy hiểm",
    question: "Dấu hiệu nào sau đây cho thấy một người đang bị đuối nước thực tế?",
    options: [
      "Vẫy tay chào lớn và cười nói vui vẻ",
      "Bơi rất nhanh về phía bờ cát",
      "Đầu chìm dập dềnh sát mặt nước, mắt đờ đẫn, miệng ngậm nước không kêu cứu được",
      "Hát to dưới nước để thu hút sự chú ý",
    ],
    correct: 2,
    explain:
      "Người đuối nước thực tế thường miệng chìm dập dềnh sát mặt nước, mắt lờ đờ, không thể hét lên kêu cứu và hai tay quạt yếu ớt trên mặt nước.",
  },
  {
    emoji: "🛟",
    topic: "Cứu hộ gián tiếp",
    question: "Khi muốn cứu bạn đuối nước từ trên bờ, em nên chọn dùng vật dụng trung gian nào?",
    options: [
      "Nhảy xuống nắm tay bạn kéo lên",
      "Ném phao, đưa sào tre, cành cây hoặc ném dây thừng để bạn bám vào",
      "Chờ bạn chìm hẳn rồi mới cứu",
      "Không làm gì cả",
    ],
    correct: 1,
    explain:
      "Hãy đứng trên bờ thật vững chãi, đưa sào tre, cành cây dài hoặc ném phao, dây thừng cho bạn bám vào rồi kéo bạn vào bờ an toàn.",
  },
  {
    emoji: "🏞️",
    topic: "Phòng tránh đuối nước",
    question: "Em có nên tự ý đi tắm sông, suối, ao, hồ một mình vào buổi trưa hoặc ngày nắng nóng không?",
    options: [
      "Có, nếu em tự tin mình bơi rất giỏi",
      "Có, đi tắm một mình cho tự do thoải mái",
      "Không, luôn phải có người lớn biết bơi đi cùng giám sát",
      "Có, nếu rủ thêm bạn nhỏ đi cùng",
    ],
    correct: 2,
    explain:
      "Tuyệt đối không được tự ý tắm sông, suối, ao, hồ một mình hoặc chỉ rủ bạn nhỏ đi cùng. Luôn luôn phải có người lớn biết bơi đi kèm trông coi nhé.",
  },
  {
    emoji: "🌊",
    topic: "Kỹ năng tự nổi",
    question: "Nếu chẳng may em bị rơi xuống nước và không biết bơi, em nên làm gì để tự cứu mình?",
    options: [
      "Hoảng loạn, vẫy vùng thật mạnh và khóc lóc",
      "Bình tĩnh nín thở, ngửa đầu ra sau, dang rộng hai tay hai chân để cơ thể tự nổi (thả nổi ngửa)",
      "Cố gắng bơi thật nhanh dù không biết bơi",
      "Buông xuôi không hành động gì cả",
    ],
    correct: 1,
    explain: "Hãy cố gắng giữ bình tĩnh, ngửa cổ ra sau, nín thở và hít thở nhẹ nhàng khi miệng nổi trên mặt nước (gọi là thả nổi ngửa) để chờ người đến cứu.",
  },
  {
    emoji: "🏊",
    topic: "An toàn bể bơi",
    question: "Khi đi chơi ở bể bơi công cộng, bé nên bơi ở khu vực nào để được an toàn nhất?",
    options: [
      "Khu vực dành riêng cho trẻ em có độ sâu phù hợp và có nhân viên cứu hộ giám sát",
      "Khu vực nước sâu dành cho người lớn để thể hiện bản thân",
      "Bơi ở bất kỳ khu vực nào bé thích",
      "Khu vực máng trượt nước cảm giác mạnh mà không có người lớn đi cùng",
    ],
    correct: 0,
    explain: "Bé luôn nhớ chỉ bơi ở bể bơi dành cho trẻ em có mực nước thấp và có ba mẹ hoặc nhân viên cứu hộ túc trực gần bên.",
  },
  {
    emoji: "🍚",
    topic: "Sức khỏe khi bơi",
    question: "Sau khi vừa ăn cơm no xong, bé có nên nhảy ngay xuống nước để bơi lội không?",
    options: [
      "Có, nhảy xuống bơi ngay cho mát và dễ tiêu hóa",
      "Không, nên nghỉ ngơi ít nhất 30-45 phút để tránh bị chuột rút (vọp bẻ) và đau bụng",
      "Vừa bơi vừa ăn tiếp cho vui",
      "Chỉ xuống nước nghịch một lúc rồi lên ăn tiếp",
    ],
    correct: 1,
    explain: "Khi ăn no bơi ngay dễ gây đau bụng, co thắt dạ dày và chuột rút (vọp bẻ) rất nguy hiểm. Bé cần nghỉ ngơi 30-45 phút trước khi xuống bơi nhé.",
  },
  {
    emoji: "⚠️",
    topic: "Biển báo nguy hiểm",
    question: "Khi đi dạo bờ sông, hồ mà thấy biển báo 'CẢNH BÁO: NƯỚC SÂU NGUY HIỂM', bé nên làm gì?",
    options: [
      "Lờ biển báo đi và xuống sát mép nước chơi",
      "Rủ bạn bè lại gần xem nước sâu thế nào",
      "Tuyệt đối tránh xa khu vực đó và tìm chỗ an toàn khác để chơi",
      "Ném đất đá xuống sông để nghịch nước",
    ],
    correct: 2,
    explain: "Biển báo nguy hiểm giúp chúng ta phòng tránh tai nạn. Bé tuyệt đối không được chơi đùa gần những nơi có đặt biển cảnh báo nước sâu này nhé!",
  },
];

const COMPANIONS = [
  { id: "kiki", name: "Rùa Kiki", emoji: "🐢", tagline: "Thông thái & điềm tĩnh", color: "#10b981" },
  { id: "bibi", name: "Cá Heo BiBi", emoji: "🐬", tagline: "Dũng cảm & nhanh nhẹn", color: "#0ea5e9" },
  { id: "susu", name: "Sao Biển SuSu", emoji: "🌟", tagline: "Tỏa sáng & tinh nghịch", color: "#f59e0b" },
];

// Hiệu ứng âm thanh vui nhộn bằng Web Audio API (không cần file MP3 ngoài)
function playKidSound(type, enabled) {
  if (!enabled || typeof window === "undefined") return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const playTone = (freq, startOffset, duration, wave = "sine", gainVal = 0.14) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(gainVal, now + startOffset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    if (type === "correct") {
      playTone(523.25, 0, 0.14, "triangle", 0.16);
      playTone(659.25, 0.1, 0.14, "triangle", 0.16);
      playTone(783.99, 0.2, 0.24, "triangle", 0.18);
    } else if (type === "wrong") {
      playTone(320, 0, 0.16, "sine", 0.12);
      playTone(240, 0.14, 0.22, "sine", 0.12);
    } else if (type === "win") {
      playTone(523.25, 0, 0.14, "triangle", 0.16);
      playTone(659.25, 0.12, 0.14, "triangle", 0.16);
      playTone(783.99, 0.24, 0.14, "triangle", 0.16);
      playTone(1046.5, 0.38, 0.4, "triangle", 0.2);
    } else if (type === "start") {
      playTone(440, 0, 0.1, "sine", 0.12);
      playTone(660, 0.09, 0.18, "sine", 0.14);
    }
  } catch {
    // Bỏ qua nếu trình duyệt chặn audio trước tương tác
  }
}

export default function QuizGame({ onClose }) {
  const [questions, setQuestions] = useState(DEFAULT_QUESTIONS);
  const [playerName, setPlayerName] = useState("");
  const [companionId, setCompanionId] = useState("kiki");
  const [started, setStarted] = useState(false);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [userAnswers, setUserAnswers] = useState([]);
  const [finished, setFinished] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const [timeLeft, setTimeLeft] = useState(20);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [autoNextSec, setAutoNextSec] = useState(3);
  const timerRef = useRef(null);
  const transitionTimerRef = useRef(null);
  const hasSubmittedRef = useRef(false);

  const companion = COMPANIONS.find((c) => c.id === companionId) || COMPANIONS[0];

  // Tải ngân hàng câu hỏi đồng bộ từ Backend (Admin thêm/sửa/xóa sẽ cập nhật ngay)
  const fetchActiveQuestions = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/quiz/questions?active=true`);
      const data = await res.json();
      if (data.success && Array.isArray(data.data) && data.data.length > 0) {
        setQuestions(data.data);
      }
    } catch {
      // Giữ bộ câu hỏi mặc định nếu mất mạng
    }
  }, []);

  useEffect(() => {
    fetchActiveQuestions();
  }, [fetchActiveQuestions]);

  useRealtimeSync("quiz", () => {
    if (!started) fetchActiveQuestions();
  });

  const totalQuestions = questions.length || 1;
  const current = questions[currentIndex] || questions[0];
  const isLast = currentIndex === totalQuestions - 1;
  const passThreshold = Math.ceil(totalQuestions * 0.8);

  // Tự động lưu kết quả cuộc thi vào cơ sở dữ liệu khi hoàn thành
  useEffect(() => {
    if (finished && !hasSubmittedRef.current && playerName.trim()) {
      hasSubmittedRef.current = true;
      const isPassed = score >= passThreshold;
      if (isPassed) playKidSound("win", soundEnabled);
      fetch(`${API_URL}/quiz/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          playerName: playerName.trim(),
          score,
          totalQuestions,
          passed: isPassed,
          details: userAnswers,
        }),
      }).catch((err) => {
        console.error("Lỗi khi lưu kết quả thi:", err);
      });
    }
  }, [finished, playerName, score, totalQuestions, passThreshold, userAnswers, soundEnabled]);

  // Đếm ngược mỗi câu hỏi
  useEffect(() => {
    if (started && !finished && selected === null && current) {
      setTimeLeft(20);
      if (timerRef.current) clearInterval(timerRef.current);

      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            setSelected(-1);
            setStreak(0);
            playKidSound("wrong", soundEnabled);
            setUserAnswers((prevAns) => [
              ...prevAns,
              {
                questionIndex: currentIndex,
                questionText: current.question,
                options: current.options,
                selectedOption: -1,
                correctOption: current.correct,
                isCorrect: false,
                explain: current.explain,
              },
            ]);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [started, currentIndex, finished, selected, current, soundEnabled]);

  const handleNext = useCallback(() => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);

    transitionTimerRef.current = setTimeout(() => {
      if (isLast) {
        setFinished(true);
      } else {
        setCurrentIndex((i) => i + 1);
        setSelected(null);
      }
      setIsTransitioning(false);
    }, 220);
  }, [isLast, isTransitioning]);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
    };
  }, []);

  // Tự động chuyển sang câu tiếp theo sau 3 giây khi đã chọn đáp án (kèm đếm ngược mượt mà)
  useEffect(() => {
    if (selected !== null && !isTransitioning && !finished) {
      setAutoNextSec(3);
      const countdownInterval = setInterval(() => {
        setAutoNextSec((prev) => (prev > 1 ? prev - 1 : 1));
      }, 1000);
      const autoNextTimer = setTimeout(() => {
        handleNext();
      }, 3000);

      return () => {
        clearInterval(countdownInterval);
        clearTimeout(autoNextTimer);
      };
    }
  }, [selected, isTransitioning, finished, handleNext]);

  const handleSelect = (idx) => {
    if (selected !== null) return;
    if (timerRef.current) clearInterval(timerRef.current);

    setSelected(idx);
    const isCorr = idx === current.correct;
    if (isCorr) {
      setScore((s) => s + 1);
      setStreak((st) => {
        const nextSt = st + 1;
        setBestStreak((b) => Math.max(b, nextSt));
        return nextSt;
      });
      playKidSound("correct", soundEnabled);
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 1800);
    } else {
      setStreak(0);
      playKidSound("wrong", soundEnabled);
    }

    setUserAnswers((prev) => [
      ...prev,
      {
        questionIndex: currentIndex,
        questionText: current.question,
        options: current.options,
        selectedOption: idx,
        correctOption: current.correct,
        isCorrect: isCorr,
        explain: current.explain,
      },
    ]);
  };

  const handleStartGame = (e) => {
    e.preventDefault();
    if (playerName.trim() === "") {
      alert("Bé hãy nhập tên của mình để bắt đầu cuộc phiêu lưu nhé!");
      return;
    }
    playKidSound("start", soundEnabled);
    setStarted(true);
  };

  const handleRestart = () => {
    if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
    hasSubmittedRef.current = false;
    setIsTransitioning(false);
    setAutoNextSec(3);
    setUserAnswers([]);
    setCurrentIndex(0);
    setSelected(null);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setFinished(false);
    setTimeLeft(20);
    playKidSound("start", soundEnabled);
  };

  const handleExit = () => {
    if (onClose) {
      onClose();
    } else if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = "/";
    }
  };

  // Nền bầu trời & đại dương lung linh dùng chung cho cả 3 màn hình
  const renderMagicBackdrop = () => (
    <div className="qkw-backdrop" aria-hidden="true">
      <div className="qkw-sun qkw-anim" />
      <div className="qkw-cloud qkw-cloud-1 qkw-anim" />
      <div className="qkw-cloud qkw-cloud-2 qkw-anim" />
      <div className="qkw-star qkw-star-1 qkw-anim">✦</div>
      <div className="qkw-star qkw-star-2 qkw-anim">★</div>
      <div className="qkw-star qkw-star-3 qkw-anim">✦</div>
      <div className="qkw-star qkw-star-4 qkw-anim">✨</div>
      <div className="qkw-bubble qkw-b1 qkw-anim" />
      <div className="qkw-bubble qkw-b2 qkw-anim" />
      <div className="qkw-bubble qkw-b3 qkw-anim" />
      <div className="qkw-bubble qkw-b4 qkw-anim" />
      <div className="qkw-bubble qkw-b5 qkw-anim" />
      <div className="qkw-waves">
        <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="qkw-wave-svg qkw-wave-back qkw-anim">
          <path
            d="M0,48L60,58C120,68,240,88,360,86C480,84,600,60,720,50C840,40,960,44,1080,58C1200,72,1320,94,1380,104L1440,112L1440,120L0,120Z"
            fill="rgba(56, 189, 248, 0.45)"
          />
        </svg>
        <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="qkw-wave-svg qkw-wave-front qkw-anim">
          <path
            d="M0,74L60,66C120,58,240,42,360,46C480,50,600,74,720,82C840,90,960,80,1080,68C1200,56,1320,44,1380,38L1440,34L1440,120L0,120Z"
            fill="rgba(14, 165, 233, 0.6)"
          />
        </svg>
      </div>
    </div>
  );

  const isModal = Boolean(onClose);
  const worldRef = useRef(null);

  useEffect(() => {
    if (worldRef.current) {
      worldRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [started, finished]);

  // ════════════════ MÀN HÌNH 1: CHÀO MỪNG & CHỌN NHÂN VẬT ĐỒNG HÀNH ════════════════
  if (!started) {
    return (
      <div ref={worldRef} className={`quiz-kid-world${isModal ? " is-modal" : ""}`}>
        {renderMagicBackdrop()}

        <div className="qkw-stage-card qkw-welcome-card">
          <div className="qkw-top-bar">
            <span className="qkw-pill-tag">✨ Phiêu lưu Vương quốc Nước ✨</span>
            <div className="qkw-top-btns">
              <button
                type="button"
                className="qkw-icon-pill"
                onClick={() => setSoundEnabled((s) => !s)}
                title={soundEnabled ? "Tắt âm thanh" : "Bật âm thanh"}
              >
                {soundEnabled ? "🔊 Âm thanh" : "🔇 Tắt tiếng"}
              </button>
              <button type="button" className="qkw-close-pill" onClick={handleExit}>
                ✕ Đóng
              </button>
            </div>
          </div>

          <div className="qkw-hero-badge-wrap">
            <div className="qkw-hero-glow qkw-anim" />
            <div className="qkw-hero-mascot qkw-anim">{companion.emoji}</div>
            <span className="qkw-sparkle-float sf-1 qkw-anim">⭐</span>
            <span className="qkw-sparkle-float sf-2 qkw-anim">✨</span>
          </div>

          <h1 className="qkw-main-title">
            Thử Thách Hiệp Sĩ Nhí
            <span>An Toàn Nguồn Nước</span>
          </h1>
          <p className="qkw-main-desc">
            Cùng <strong>{companion.name}</strong> vượt qua <strong>{totalQuestions} câu hỏi thú vị</strong> để nhận
            Huy hiệu Hiệp Sĩ lung linh nhé!
          </p>

          <form onSubmit={handleStartGame} className="qkw-start-form">
            <div className="qkw-companion-section">
              <div className="qkw-section-label">🌈 Chọn người bạn đồng hành cùng bé:</div>
              <div className="qkw-companion-grid">
                {COMPANIONS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`qkw-companion-card ${companionId === c.id ? "selected" : ""}`}
                    onClick={() => setCompanionId(c.id)}
                  >
                    <span className="qkw-comp-emoji qkw-anim">{c.emoji}</span>
                    <strong>{c.name}</strong>
                    <small>{c.tagline}</small>
                  </button>
                ))}
              </div>
            </div>

            <div className="qkw-name-box">
              <label htmlFor="kid-player-name" className="qkw-section-label">
                ✏️ Nhập tên của Hiệp sĩ nhí:
              </label>
              <div className="qkw-input-wrap">
                <span className="qkw-input-ico">👑</span>
                <input
                  id="kid-player-name"
                  type="text"
                  placeholder="Ví dụ: Bé Y Thiên Bảo..."
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  maxLength={35}
                  required
                  autoComplete="off"
                />
                <span className="qkw-input-star qkw-anim">✨</span>
              </div>
            </div>

            <button type="submit" className="qkw-play-btn qkw-anim">
              <span>Bắt Đầu Cuộc Phiêu Lưu</span>
              <span className="qkw-rocket">🚀</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ════════════════ MÀN HÌNH 3: VINH DANH & GIẤY KHEN LUNG LINH ════════════════
  if (finished) {
    const passed = score >= passThreshold;
    const percentage = Math.round((score / totalQuestions) * 100);
    const rankTitle =
      score === totalQuestions
        ? "Siêu Hiệp Sĩ Đăk Pxi 👑"
        : passed
        ? "Hiệp Sĩ An Toàn Dũng Cảm 🏅"
        : score >= Math.ceil(totalQuestions * 0.5)
        ? "Tuyên Truyền Viên Nhí 🌟"
        : "Hiệp Sĩ Tập Sự Chăm Chỉ 🌈";

    return (
      <div ref={worldRef} className={`quiz-kid-world${isModal ? " is-modal" : ""}`} id="print-area">
        {renderMagicBackdrop()}
        {passed && <Confetti numberOfPieces={180} recycle={false} />}

        <article className="qkw-stage-card qkw-result-card">
          <div className="qkw-top-bar">
            <span className="qkw-pill-tag">🏆 Bảng Vàng Vinh Danh</span>
            <button type="button" className="qkw-close-pill" onClick={handleExit}>
              ✕ Thoát
            </button>
          </div>

          <div className="qkw-trophy-wrap">
            <div className="qkw-hero-glow qkw-anim" />
            <div className="qkw-trophy-icon qkw-anim">{passed ? "🏆" : companion.emoji}</div>
          </div>

          <h1 className="qkw-result-title">
            {passed ? `Chúc mừng Hiệp sĩ ${playerName}! 🎉` : `Cố lên ${playerName} ơi! 💪`}
          </h1>
          <p className="qkw-result-sub">
            {passed
              ? `${companion.name} tự hào về em lắm! Em đã xuất sắc hoàn thành thử thách an toàn nguồn nước!`
              : `${companion.name} tin lần sau em sẽ làm còn giỏi hơn nữa! Hãy xem lại các bí kíp bên dưới nhé!`}
          </p>

          {/* Giấy khen tóm tắt lung linh */}
          <div className="qkw-certificate-banner">
            <div className="qkw-score-circle-wrap">
              <svg className="qkw-score-svg" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="50" className="qkw-ring-bg" />
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  className="qkw-ring-fill"
                  style={{
                    strokeDasharray: 314.16,
                    strokeDashoffset: 314.16 - (314.16 * score) / totalQuestions,
                  }}
                />
              </svg>
              <div className="qkw-ring-text">
                <strong>{score}</strong>
                <span>/{totalQuestions}</span>
              </div>
            </div>

            <div className="qkw-cert-stats">
              <div className="qkw-cert-item">
                <span>Danh hiệu đạt được</span>
                <strong className="qkw-rank-highlight">{rankTitle}</strong>
              </div>
              <div className="qkw-cert-row">
                <div className="qkw-cert-mini">
                  <span>Độ chính xác</span>
                  <strong>{percentage}%</strong>
                </div>
                <div className="qkw-cert-mini">
                  <span>Chuỗi đúng dài nhất</span>
                  <strong>🔥 {bestStreak} câu</strong>
                </div>
                <div className="qkw-cert-mini">
                  <span>Kết quả</span>
                  <strong className={passed ? "txt-pass" : "txt-try"}>
                    {passed ? "Đạt Bằng Khen" : "Thử lại nhé"}
                  </strong>
                </div>
              </div>
            </div>
          </div>

          {/* Nút hành động */}
          <div className="qkw-result-actions">
            <button type="button" className="qkw-play-btn" onClick={handleRestart}>
              <span>🔄 Chơi lại lần nữa</span>
            </button>
            <button type="button" className="qkw-secondary-btn" onClick={() => window.print()}>
              <span>🖨️ In Giấy Khen</span>
            </button>
            <button type="button" className="qkw-ghost-btn" onClick={handleExit}>
              <span>🏠 Về Trang chủ</span>
            </button>
          </div>

          {/* Chi tiết các câu hỏi */}
          {userAnswers.length > 0 && (
            <section className="qkw-review-section">
              <div className="qkw-review-header">
                <h2 className="qkw-review-heading">📖 Bí kíp ghi nhớ từ {companion.name}</h2>
                <div className="qkw-review-summary">
                  <span className="qkw-sum-pill ok">✓ Đúng {score}/{totalQuestions}</span>
                  {totalQuestions - score > 0 && (
                    <span className="qkw-sum-pill no">✕ Cần ôn {totalQuestions - score}</span>
                  )}
                </div>
              </div>
              <div className="qkw-review-list">
                {userAnswers.map((ans, idx) => (
                  <div
                    key={idx}
                    className={`qkw-review-item ${ans.isCorrect ? "is-right" : "is-wrong"}`}
                  >
                    <div className="qkw-review-top">
                      <span className="qkw-rev-num">Câu {idx + 1}</span>
                      <span className={`qkw-rev-badge ${ans.isCorrect ? "ok" : "no"}`}>
                        {ans.isCorrect ? "✓ Đúng rồi!" : "✕ Cần nhớ thêm"}
                      </span>
                    </div>
                    <p className="qkw-rev-q">{ans.questionText}</p>
                    {!ans.isCorrect && (
                      <p className="qkw-rev-user-ans">
                        <strong>Bé đã chọn:</strong>{" "}
                        {ans.selectedOption >= 0
                          ? ans.options?.[ans.selectedOption]
                          : "Hết thời gian (chưa chọn đáp án)"}
                      </p>
                    )}
                    <p className="qkw-rev-ans">
                      <strong>Đáp án đúng:</strong> {ans.options?.[ans.correctOption]}
                    </p>
                    {ans.explain && (
                      <div className="qkw-rev-explain">
                        <span className="qkw-rev-explain-ico" aria-hidden="true">💡</span>
                        <p>{ans.explain}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </article>
      </div>
    );
  }

  // ════════════════ MÀN HÌNH 2: CHƠI GAME CÂU HỎI LUNG LINH ════════════════
  const progressPercent = Math.round(((currentIndex + (selected !== null ? 1 : 0)) / totalQuestions) * 100);
  const mascotMood =
    selected === null
      ? "thinking"
      : selected === current.correct
      ? "happy"
      : "cheer";

  return (
    <div ref={worldRef} className={`quiz-kid-world${isModal ? " is-modal" : ""}`}>
      {renderMagicBackdrop()}
      {showConfetti && <Confetti numberOfPieces={75} recycle={false} />}

      <div className="qkw-stage-card qkw-play-card">
        {/* Thanh điều khiển trên cùng */}
        <div className="qkw-play-topbar">
          <div className="qkw-player-chip">
            <span className="qkw-chip-avatar">{companion.emoji}</span>
            <span>{playerName}</span>
          </div>

          <div className="qkw-score-pills">
            <span className="qkw-star-score">⭐ {score} sao</span>
            {streak >= 2 && (
              <span className="qkw-streak-pill qkw-anim">🔥 Chuỗi {streak}!</span>
            )}
            <span className={`qkw-timer-pill ${timeLeft <= 5 ? "danger qkw-anim" : ""}`}>
              ⏱️ {timeLeft}s
            </span>
          </div>

          <div className="qkw-top-btns">
            <button
              type="button"
              className="qkw-icon-pill"
              onClick={() => setSoundEnabled((s) => !s)}
              title={soundEnabled ? "Tắt âm thanh" : "Bật âm thanh"}
            >
              {soundEnabled ? "🔊" : "🔇"}
            </button>
            <button type="button" className="qkw-close-pill" onClick={handleExit}>
              Thoát
            </button>
          </div>
        </div>

        {/* Đường đua Hành trình Kho báu */}
        <div className="qkw-journey-box">
          <div className="qkw-journey-meta">
            <span>
              Chặng <strong>{currentIndex + 1}</strong> / {totalQuestions}
            </span>
            <span className="qkw-topic-badge">
              {current.emoji || "🌊"} {current.topic || "An toàn nguồn nước"}
            </span>
          </div>
          <div className="qkw-journey-track">
            <div className="qkw-journey-fill" style={{ width: `${Math.max(8, progressPercent)}%` }}>
              <span className="qkw-journey-runner qkw-anim">{companion.emoji}</span>
            </div>
            <span className="qkw-journey-castle" title="Kho báu Hiệp sĩ">
              🏰
            </span>
          </div>
        </div>

        {/* Khối câu hỏi + đáp án + phản hồi với chuyển cảnh mượt mà */}
        <div
          key={currentIndex}
          className={`qkw-question-body qkw-anim ${
            isTransitioning ? "is-leaving" : "is-entering"
          }`}
        >
          {/* Linh vật & Bong bóng câu hỏi */}
          <div className="qkw-question-stage">
            <div className={`qkw-mascot-bubble mood-${mascotMood} qkw-anim`}>
              <span className="qkw-mascot-face">{companion.emoji}</span>
              <span className="qkw-mascot-tag">
                {mascotMood === "happy"
                  ? "Tuyệt vời!"
                  : mascotMood === "cheer"
                  ? "Cố lên nhé!"
                  : "Đố bé nè!"}
              </span>
            </div>
            <div className="qkw-question-box">
              <h2 className="qkw-question-text">{current.question}</h2>
            </div>
          </div>

          {/* 4 Nút đáp án lung linh sắc màu */}
          <div className="qkw-options-grid">
            {(current.options || []).map((opt, idx) => {
              let stateCls = "";
              if (selected !== null) {
                if (idx === current.correct) stateCls = "is-correct qkw-anim";
                else if (idx === selected) stateCls = "is-wrong qkw-anim";
                else stateCls = "is-dimmed";
              }
              return (
                <button
                  key={idx}
                  type="button"
                  className={`qkw-option-btn qkw-opt-${idx} ${stateCls}`}
                  onClick={() => handleSelect(idx)}
                  disabled={selected !== null || isTransitioning}
                >
                  <span className="qkw-opt-letter">{String.fromCharCode(65 + idx)}</span>
                  <span className="qkw-opt-text">{opt}</span>
                  {selected !== null && idx === current.correct && (
                    <span className="qkw-opt-mark qkw-anim">🌟</span>
                  )}
                  {selected !== null && idx === selected && idx !== current.correct && (
                    <span className="qkw-opt-mark qkw-anim">✕</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Hộp giải thích & thanh đếm ngược 3 giây tự chuyển câu */}
          {selected !== null && (
            <div
              className={`qkw-feedback-box ${
                selected === current.correct ? "fb-right" : "fb-wrong"
              } qkw-anim`}
            >
              <div className="qkw-fb-top">
                <div className="qkw-fb-head">
                  {selected === current.correct ? (
                    <strong>🎉 Hoan hô! Bé trả lời chính xác rồi! (+1 ⭐)</strong>
                  ) : selected === -1 ? (
                    <strong>⏰ Hết giờ mất rồi bé ơi! Cùng xem bí kíp nhé:</strong>
                  ) : (
                    <strong>💛 Chưa đúng mất rồi, không sao đâu nhé!</strong>
                  )}
                </div>
                <span className="qkw-auto-pill">
                  ⏳ {isLast ? `Xem kết quả sau ${autoNextSec}s` : `Chuyển câu sau ${autoNextSec}s`}
                </span>
              </div>

              {current.explain && (
                <p className="qkw-fb-body">
                  <strong>{companion.emoji} {companion.name} nhắn bé:</strong> {current.explain}
                </p>
              )}

              <div className="qkw-auto-progress" aria-hidden="true">
                <div
                  key={`bar-${currentIndex}-${selected}`}
                  className={`qkw-auto-progress-fill qkw-anim ${
                    selected === current.correct ? "is-right" : "is-wrong"
                  }`}
                />
              </div>

              <button
                type="button"
                className="qkw-next-btn"
                onClick={handleNext}
                disabled={isTransitioning}
              >
                <span>{isLast ? "Mở Kho Báu & Xem Kết Quả 🏆" : "Đi tiếp ngay ➜"}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
