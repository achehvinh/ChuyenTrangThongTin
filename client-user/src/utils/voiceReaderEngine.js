import { getApiUrl } from "./apiConfig";

const STORAGE_RATE_KEY = "vhxh_voice_rate";
// File WAV im lặng siêu nhỏ (44 bytes) dùng để mở khóa Audio ngay trong sự kiện bấm nút của người dùng
const SILENT_WAV_DATA_URI =
  "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";

const ABBREVIATION_MAP = [
  [/\bBHYT\b/g, "Bảo hiểm y tế"],
  [/\bBHXH\b/g, "Bảo hiểm xã hội"],
  [/\bTTHC\b/g, "Thủ tục hành chính"],
  [/\bCCCD\b/g, "Căn cước công dân"],
  [/\bCMND\b/g, "Chứng minh nhân dân"],
  [/\bUBND\b/g, "Ủy ban nhân dân"],
  [/\bHĐND\b/g, "Hội đồng nhân dân"],
  [/\bATGT\b/g, "An toàn giao thông"],
  [/\bPCCC\b/g, "Phòng cháy chữa cháy"],
  [/\bVNeID\b/gi, "Vê Nờ E Ai Đi"],
  [/\bVssID\b/gi, "Vê Ét Ét Ai Đi"],
  [/\bCSDL\b/g, "Cơ sở dữ liệu"],
  [/\bCNTT\b/g, "Công nghệ thông tin"],
  [/\bĐăk\s*Pxi\b/gi, "Đắc Pờ Xi"],
  [/\bĐắk\s*Pxi\b/gi, "Đắc Pờ Xi"],
  [/\bTP\.\s*/g, "Thành phố "],
  [/\bVNĐ\b/gi, "đồng"],
  [/\bQR\b/g, "mã Quy Rờ"],
];

export function normalizeVietnameseForSpeech(rawText = "") {
  let text = String(rawText || "");
  if (!text) return "";

  // Loại bỏ URL, ký tự trang trí, emoji, dấu chấm kéo dài
  text = text
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/[#*_`~^<>[\]{}|☐□☑☒❍❑❏•▪►◆◇★☆✨🔥🎉🏆📢🔊🎙️📌📝📄📋📈✅⚠️❌➔→←↑↓]/g, " ")
    .replace(/[._…\-]{4,}/g, ". ")
    .replace(/\s*\n+\s*/g, ". ")
    .replace(/\s+/g, " ")
    .trim();

  for (const [pattern, replacement] of ABBREVIATION_MAP) {
    text = text.replace(pattern, replacement);
  }

  return text
    .replace(/\.\s*\./g, ".")
    .replace(/\s+([,.;:!?])/g, "$1")
    .trim();
}

export function splitIntoSpeechChunks(text = "", maxLen = 165) {
  const normalized = normalizeVietnameseForSpeech(text);
  if (!normalized) return [];

  const rawSentences = normalized
    .split(/(?<=[.!?;:])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks = [];
  for (const sentence of rawSentences) {
    if (sentence.length <= maxLen) {
      chunks.push(sentence);
      continue;
    }
    // Tách theo dấu phẩy nếu câu quá dài
    const parts = sentence.split(/(?<=,)\s+/);
    let buf = "";
    for (const part of parts) {
      if ((buf + " " + part).trim().length <= maxLen) {
        buf = (buf + " " + part).trim();
      } else {
        if (buf) chunks.push(buf);
        if (part.length <= maxLen) {
          buf = part;
        } else {
          // Tách theo từ nếu đoạn vẫn dài
          const words = part.split(/\s+/);
          let wbuf = "";
          for (const w of words) {
            if ((wbuf + " " + w).trim().length <= maxLen) {
              wbuf = (wbuf + " " + w).trim();
            } else {
              if (wbuf) chunks.push(wbuf);
              wbuf = w;
            }
          }
          buf = wbuf;
        }
      }
    }
    if (buf) chunks.push(buf);
  }

  return chunks;
}

function pickBestVietnameseWebVoice() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  const viVoices = voices.filter(
    (v) =>
      String(v.lang || "").toLowerCase().startsWith("vi") ||
      /vietnam|tiếng việt|hoaimy|namminh/i.test(String(v.name || ""))
  );
  if (viVoices.length === 0) return null;

  // Ưu tiên giọng Neural tự nhiên nhất
  const preferred =
    viVoices.find((v) => /hoaimy|natural|online/i.test(v.name)) ||
    viVoices.find((v) => /google/i.test(v.name)) ||
    viVoices.find((v) => /namminh/i.test(v.name)) ||
    viVoices[0];

  return preferred;
}

function loadSavedRate() {
  try {
    const val = Number(localStorage.getItem(STORAGE_RATE_KEY));
    if (val >= 0.75 && val <= 1.35) return val;
  } catch {
    // ignore
  }
  return 0.95; // Mặc định chậm nhẹ 0.95x để bà con lớn tuổi nghe rõ từng chữ
}

class VoiceReaderEngine {
  constructor() {
    this.listeners = new Set();
    this.state = {
      activeId: null,
      title: "",
      status: "idle", // idle | loading | playing | paused
      chunkIndex: 0,
      totalChunks: 0,
      rate: loadSavedRate(),
      engine: "cloud", // cloud | browser
      showDock: true,
    };
    this.chunks = [];
    this.sharedAudio = typeof Audio !== "undefined" ? new Audio() : null;
    this.currentAudio = null;
    this.nextAudio = null;
    this.sessionToken = 0;
    this.onFinishedCb = null;
  }

  /**
   * Mở khóa quyền phát âm thanh (cả HTML5 Audio lẫn Web Speech API) ngay trong cú bấm Gửi
   * Lưu ý: KHÔNG dùng muted=true vì Chrome/Android chỉ mở khóa âm thanh khi phát ở chế độ unmuted
   */
  unlockAudio() {
    const tokenAtUnlock = this.sessionToken;
    try {
      if (!this.sharedAudio && typeof Audio !== "undefined") {
        this.sharedAudio = new Audio();
      }
      if (this.sharedAudio) {
        this.sharedAudio.muted = false;
        this.sharedAudio.volume = 0.01;
        this.sharedAudio.src = SILENT_WAV_DATA_URI;
        const p = this.sharedAudio.play();
        if (p && typeof p.then === "function") {
          p.then(() => {
            // Chỉ pause nếu chưa có phiên đọc thật nào bắt đầu
            if (this.sessionToken === tokenAtUnlock) {
              this.sharedAudio.pause();
              this.sharedAudio.volume = 1;
            }
          }).catch(() => {
            if (this.sharedAudio) this.sharedAudio.volume = 1;
          });
        }
      }
    } catch {
      // ignore
    }
    try {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.getVoices();
        window.speechSynthesis.resume();
        const prime = new SpeechSynthesisUtterance(" ");
        prime.lang = "vi-VN";
        prime.volume = 0;
        prime.rate = 2;
        window.speechSynthesis.speak(prime);
      }
    } catch {
      // ignore
    }
  }

  getState() {
    return { ...this.state };
  }

  subscribe(fn) {
    this.listeners.add(fn);
    fn(this.getState());
    return () => this.listeners.delete(fn);
  }

  emit(patch = {}) {
    this.state = { ...this.state, ...patch };
    const snap = this.getState();
    this.listeners.forEach((fn) => fn(snap));
  }

  setRate(rate) {
    const clamped = Math.max(0.8, Math.min(1.25, Number(rate) || 0.95));
    try {
      localStorage.setItem(STORAGE_RATE_KEY, String(clamped));
    } catch {
      // ignore
    }
    if (this.currentAudio) {
      this.currentAudio.playbackRate = clamped;
    }
    this.emit({ rate: clamped });
  }

  buildChunkUrl(chunkText) {
    const apiBase = getApiUrl();
    return `${apiBase}/tts/speak?lang=vi&text=${encodeURIComponent(chunkText)}`;
  }

  cleanupAudio() {
    if (this.currentAudio) {
      try {
        this.currentAudio.onplaying = null;
        this.currentAudio.onended = null;
        this.currentAudio.onerror = null;
        this.currentAudio.oncanplay = null;
        this.currentAudio.pause();
        if (this.currentAudio !== this.sharedAudio) {
          this.currentAudio.src = "";
        }
      } catch {
        // ignore
      }
      this.currentAudio = null;
    }
    if (this.nextAudio) {
      try {
        this.nextAudio.src = "";
      } catch {
        // ignore
      }
      this.nextAudio = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }

  stop() {
    this.sessionToken += 1;
    this.onFinishedCb = null;
    this.cleanupAudio();
    this.chunks = [];
    this.emit({
      activeId: null,
      title: "",
      status: "idle",
      chunkIndex: 0,
      totalChunks: 0,
    });
  }

  finishPlayback() {
    const cb = this.onFinishedCb;
    this.onFinishedCb = null;
    this.sessionToken += 1;
    this.cleanupAudio();
    this.chunks = [];
    this.emit({
      activeId: null,
      title: "",
      status: "idle",
      chunkIndex: 0,
      totalChunks: 0,
    });
    if (typeof cb === "function") {
      try {
        cb();
      } catch {
        // ignore
      }
    }
  }

  pause() {
    if (this.state.status !== "playing") return;
    if (this.state.engine === "cloud" && this.currentAudio) {
      this.currentAudio.pause();
      this.emit({ status: "paused" });
    } else if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.pause();
      this.emit({ status: "paused" });
    }
  }

  resume() {
    if (this.state.status !== "paused") return;
    if (this.state.engine === "cloud" && this.currentAudio) {
      this.currentAudio.playbackRate = this.state.rate;
      this.currentAudio.play().catch(() => {});
      this.emit({ status: "playing" });
    } else if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.resume();
      this.emit({ status: "playing" });
    }
  }

  toggle({ id, title, text }) {
    if (this.state.activeId === id) {
      if (this.state.status === "playing") {
        this.pause();
        return;
      }
      if (this.state.status === "paused") {
        this.resume();
        return;
      }
    }
    this.speak({ id, title, text });
  }

  speak({ id, title = "Đang đọc nội dung", text = "", showDock = true, onFinished = null }) {
    const chunks = splitIntoSpeechChunks(text, 165);
    if (chunks.length === 0) {
      if (typeof onFinished === "function") onFinished();
      return;
    }

    this.stop();
    const token = ++this.sessionToken;
    this.chunks = chunks;
    this.onFinishedCb = typeof onFinished === "function" ? onFinished : null;
    this.emit({
      activeId: id,
      title: String(title || "Đang đọc nội dung").slice(0, 90),
      status: "loading",
      chunkIndex: 0,
      totalChunks: chunks.length,
      engine: "cloud",
      showDock: showDock !== false,
    });

    this.playCloudChunk(0, token);
  }

  playCloudChunk(index, token) {
    if (token !== this.sessionToken) return;
    if (index >= this.chunks.length) {
      this.finishPlayback();
      return;
    }

    if (!this.sharedAudio && typeof Audio !== "undefined") {
      this.sharedAudio = new Audio();
    }

    const audio = this.sharedAudio || new Audio();
    audio.onplaying = null;
    audio.onended = null;
    audio.onerror = null;
    audio.muted = false;
    audio.volume = 1;
    audio.preload = "auto";
    audio.src = this.buildChunkUrl(this.chunks[index]);

    this.currentAudio = audio;
    audio.playbackRate = this.state.rate;

    // Preload nhẹ đoạn kế tiếp vào cache trình duyệt
    if (index + 1 < this.chunks.length) {
      const pre = new Audio(this.buildChunkUrl(this.chunks[index + 1]));
      pre.preload = "auto";
      this.nextAudio = pre;
    }

    audio.onplaying = () => {
      if (token !== this.sessionToken) return;
      this.emit({
        status: "playing",
        chunkIndex: index,
        engine: "cloud",
      });
    };

    audio.onended = () => {
      if (token !== this.sessionToken) return;
      this.playCloudChunk(index + 1, token);
    };

    audio.onerror = () => {
      if (token !== this.sessionToken) return;
      this.cleanupAudio();
      this.playBrowserChunk(index, token);
    };

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        if (token !== this.sessionToken) return;
        this.cleanupAudio();
        this.playBrowserChunk(index, token);
      });
    }
  }

  playBrowserChunk(index, token) {
    if (token !== this.sessionToken) return;
    if (index >= this.chunks.length) {
      this.finishPlayback();
      return;
    }
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      this.finishPlayback();
      return;
    }

    try {
      window.speechSynthesis.resume();
    } catch {
      // ignore
    }

    const utter = new SpeechSynthesisUtterance(this.chunks[index]);
    utter.lang = "vi-VN";
    utter.rate = this.state.rate;
    utter.pitch = 1.0;
    utter.volume = 1.0;

    const bestVoice = pickBestVietnameseWebVoice();
    if (bestVoice) utter.voice = bestVoice;

    utter.onstart = () => {
      if (token !== this.sessionToken) return;
      this.emit({
        status: "playing",
        chunkIndex: index,
        engine: "browser",
      });
    };

    utter.onend = () => {
      if (token !== this.sessionToken) return;
      this.playBrowserChunk(index + 1, token);
    };

    utter.onerror = () => {
      if (token !== this.sessionToken) return;
      this.stop();
    };

    window.speechSynthesis.speak(utter);
  }
}

export const voiceReaderEngine = new VoiceReaderEngine();
