import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { Mic, MicOff, PhoneOff, Volume2, VolumeX } from 'lucide-react';
import { getBackendServerUrl } from '../../utils/apiConfig';
import { voiceReaderEngine } from '../../utils/voiceReaderEngine';
import EnergyRobotAvatar from './EnergyRobotAvatar';
import './VoiceCallOverlay.css';

const WAVE_BARS = [16, 26, 42, 64, 92, 56, 78, 100, 68, 86, 52, 94, 72, 44, 28, 18];

function formatDuration(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export default function VoiceCallOverlay({
  contextTitle = 'Trợ lý AI Xã Đăk Pxi',
  history = [],
  onEndCall,
  onTurnComplete,
}) {
  // phase: listening | thinking | speaking | muted | error
  const [phase, setPhase] = useState('listening');
  const [seconds, setSeconds] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [speakerOn, setSpeakerOn] = useState(true);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [aiCaption, setAiCaption] = useState('Xin chào bà con! Bà con cứ nói câu hỏi, tôi đang lắng nghe...');
  const [errorText, setErrorText] = useState('');

  const activeRef = useRef(true);
  const phaseRef = useRef('listening');
  const isMutedRef = useRef(false);
  const speakerOnRef = useRef(true);
  const recognitionRef = useRef(null);
  const silenceTimerRef = useRef(null);
  const restartTimerRef = useRef(null);
  const pendingTextRef = useRef('');
  const historyRef = useRef(history);

  useEffect(() => {
    historyRef.current = history;
  }, [history]);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    speakerOnRef.current = speakerOn;
  }, [speakerOn]);

  // Đồng hồ đếm thời gian cuộc gọi
  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const stopRecognition = () => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (restartTimerRef.current) {
      clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
  };

  const startListening = () => {
    if (!activeRef.current || isMutedRef.current) return;

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setPhase('error');
      setErrorText(
        'Trình duyệt hiện tại chưa hỗ trợ gọi thoại trực tiếp. Bà con vui lòng mở bằng Google Chrome hoặc Microsoft Edge.'
      );
      return;
    }

    stopRecognition();
    pendingTextRef.current = '';
    setLiveTranscript('');
    setErrorText('');
    setPhase('listening');

    try {
      const rec = new SpeechRecognition();
      rec.lang = 'vi-VN';
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 1;

      rec.onresult = (event) => {
        if (!activeRef.current || phaseRef.current !== 'listening') return;
        let combined = '';
        for (let i = 0; i < event.results.length; i++) {
          combined += event.results[i][0]?.transcript || '';
        }
        const cleaned = combined.trim();
        pendingTextRef.current = cleaned;
        setLiveTranscript(cleaned);

        // Chờ ngừng nói ~1.1 giây rồi tự động gửi câu hỏi cho AI
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
        if (cleaned.length >= 2) {
          silenceTimerRef.current = setTimeout(() => {
            if (!activeRef.current || phaseRef.current !== 'listening') return;
            const spoken = pendingTextRef.current.trim();
            if (spoken.length >= 2) {
              stopRecognition();
              sendVoiceQuestion(spoken);
            }
          }, 1150);
        }
      };

      rec.onerror = (ev) => {
        if (!activeRef.current) return;
        if (ev?.error === 'not-allowed' || ev?.error === 'service-not-allowed') {
          setPhase('error');
          setErrorText('Chưa được cấp quyền Micro. Bà con vui lòng bấm "Cho phép Micro" trên trình duyệt để nói chuyện.');
          return;
        }
        // Các lỗi tạm thời (no-speech / aborted) -> tự bật lại mic nếu vẫn đang nghe
        if (phaseRef.current === 'listening' && !isMutedRef.current) {
          restartTimerRef.current = setTimeout(() => {
            if (activeRef.current && phaseRef.current === 'listening' && !isMutedRef.current) {
              startListening();
            }
          }, 450);
        }
      };

      rec.onend = () => {
        if (!activeRef.current) return;
        if (phaseRef.current === 'listening' && !isMutedRef.current) {
          const spoken = pendingTextRef.current.trim();
          if (spoken.length >= 2) {
            sendVoiceQuestion(spoken);
          } else {
            // Chưa nói gì -> tự giữ mic mở để tiếp tục nghe như cuộc gọi thật
            restartTimerRef.current = setTimeout(() => {
              if (activeRef.current && phaseRef.current === 'listening' && !isMutedRef.current) {
                startListening();
              }
            }, 350);
          }
        }
      };

      recognitionRef.current = rec;
      rec.start();
    } catch {
      setPhase('error');
      setErrorText('Không thể khởi động Micro. Vui lòng kiểm tra quyền Micro trên thiết bị.');
    }
  };

  const sendVoiceQuestion = async (spokenText) => {
    if (!activeRef.current) return;
    setPhase('thinking');
    setLiveTranscript(spokenText);

    try {
      const compactHistory = (historyRef.current || [])
        .slice(-8)
        .filter((m) => m && typeof m.text === 'string' && m.text.trim())
        .map((m) => ({
          role: m.sender === 'ai' ? 'model' : 'user',
          text: m.text.trim().slice(0, 800),
        }));

      const res = await axios.post(
        `${getBackendServerUrl()}/api/chat`,
        {
          message: spokenText,
          context: `${contextTitle} (Đang gọi thoại trực tiếp: trả lời thật ngắn gọn trong 2 đến 4 câu, tự nhiên, dễ nghe như đang nói chuyện điện thoại, không dùng ký hiệu đặc biệt)`,
          history: compactHistory,
        },
        { timeout: 22000 }
      );

      if (!activeRef.current) return;
      const reply =
        String(res.data?.reply || '').trim() ||
        'Xin lỗi bà con, tôi chưa nghe rõ. Bà con vui lòng nói lại giúp tôi nhé.';

      setAiCaption(reply);
      if (typeof onTurnComplete === 'function') {
        onTurnComplete(spokenText, reply);
      }

      if (speakerOnRef.current) {
        setPhase('speaking');
        voiceReaderEngine.speak({
          id: `voice-call-${Date.now()}`,
          title: 'Cuộc gọi Trợ lý AI',
          text: reply,
          showDock: false,
          onFinished: () => {
            if (!activeRef.current) return;
            if (!isMutedRef.current) {
              setTimeout(() => {
                if (activeRef.current && !isMutedRef.current) startListening();
              }, 260);
            } else {
              setPhase('muted');
            }
          },
        });
      } else {
        // Nếu đang tắt loa -> nghỉ 1.5s rồi tự nghe tiếp
        setTimeout(() => {
          if (activeRef.current && !isMutedRef.current) startListening();
        }, 1400);
      }
    } catch {
      if (!activeRef.current) return;
      const errMsg = 'Đường truyền đang chập chờn, bà con vui lòng nói lại câu hỏi giúp tôi nhé.';
      setAiCaption(errMsg);
      if (speakerOnRef.current) {
        setPhase('speaking');
        voiceReaderEngine.speak({
          id: `voice-call-err-${Date.now()}`,
          title: 'Cuộc gọi Trợ lý AI',
          text: errMsg,
          showDock: false,
          onFinished: () => {
            if (activeRef.current && !isMutedRef.current) startListening();
          },
        });
      } else if (!isMutedRef.current) {
        startListening();
      }
    }
  };

  // Khởi động cuộc gọi ngay khi mở overlay
  useEffect(() => {
    activeRef.current = true;
    voiceReaderEngine.unlockAudio();

    const startTimer = setTimeout(() => {
      if (activeRef.current) startListening();
    }, 280);

    return () => {
      activeRef.current = false;
      clearTimeout(startTimer);
      stopRecognition();
      voiceReaderEngine.stop();
    };
  }, []);

  // Bấm nút Mic: nếu AI đang nói -> ngắt lời để nói ngay; ngược lại bật/tắt Mic
  const handleMicToggle = () => {
    voiceReaderEngine.unlockAudio();
    if (phase === 'speaking') {
      voiceReaderEngine.stop();
      setIsMuted(false);
      isMutedRef.current = false;
      startListening();
      return;
    }

    if (isMuted) {
      setIsMuted(false);
      isMutedRef.current = false;
      startListening();
    } else {
      setIsMuted(true);
      isMutedRef.current = true;
      stopRecognition();
      setPhase('muted');
    }
  };

  const handleSpeakerToggle = () => {
    const next = !speakerOn;
    setSpeakerOn(next);
    speakerOnRef.current = next;
    if (!next && phase === 'speaking') {
      voiceReaderEngine.stop();
      if (!isMutedRef.current) startListening();
    }
  };

  const handleHangup = () => {
    activeRef.current = false;
    stopRecognition();
    voiceReaderEngine.stop();
    onEndCall?.();
  };

  const statusLabel =
    phase === 'listening'
      ? 'Đang nghe...'
      : phase === 'thinking'
      ? 'Đang xử lý câu hỏi...'
      : phase === 'speaking'
      ? 'Trợ lý AI đang nói...'
      : phase === 'muted'
      ? 'Đang tắt micro'
      : 'Không thể bật micro';

  return (
    <div className="vco-root" role="dialog" aria-label="Cuộc gọi thoại với Trợ lý AI">
      {/* Đầu cuộc gọi */}
      <div className="vco-top">
        <div className="vco-avatar-wrap">
          <div className={`vco-avatar-ring ${phase === 'speaking' || phase === 'listening' ? 'is-active' : ''}`}>
            <EnergyRobotAvatar
              size="md"
              state={phase === 'thinking' ? 'thinking' : phase === 'speaking' ? 'reacting' : 'idle'}
            />
          </div>
        </div>
        <h4 className="vco-name">Trợ lý AI Xã Đăk Pxi</h4>
        <div className="vco-timer">
          <span className={`vco-live-dot vco-live-dot--${phase}`} />
          <span>Cuộc gọi trực tiếp • {formatDuration(seconds)}</span>
        </div>
      </div>

      {/* Khung phụ đề trực tiếp câu vừa nói / AI trả lời */}
      <div className="vco-captions">
        {errorText ? (
          <p className="vco-caption-err">{errorText}</p>
        ) : (
          <>
            {liveTranscript && (
              <div className="vco-user-quote">
                <small>Bạn vừa nói:</small>
                <span>“{liveTranscript}”</span>
              </div>
            )}
            <p className="vco-ai-quote">{aiCaption}</p>
          </>
        )}
      </div>

      {/* Bong bóng sóng âm màu xanh dương giống mẫu */}
      <button
        type="button"
        className={`vco-wave-bubble vco-wave-bubble--${phase}`}
        onClick={() => {
          if (phase === 'speaking' || phase === 'muted' || phase === 'error') {
            handleMicToggle();
          }
        }}
        title={phase === 'speaking' ? 'Bấm để ngắt lời và nói tiếp' : statusLabel}
      >
        <div className="vco-wave-row">
          <span className="vco-mic-badge">
            {phase === 'muted' || phase === 'error' ? <MicOff size={20} /> : <Mic size={20} />}
          </span>

          <div
            className={`vco-waveform ${
              phase === 'listening' || phase === 'speaking'
                ? 'is-animating'
                : phase === 'thinking'
                ? 'is-thinking'
                : ''
            }`}
            aria-hidden="true"
          >
            {WAVE_BARS.map((h, i) => (
              <span
                key={i}
                style={{
                  '--bar-h': `${h}%`,
                  '--bar-delay': `${(i % 6) * 0.09}s`,
                }}
              />
            ))}
          </div>
        </div>

        <span className="vco-status-text">{statusLabel}</span>
        {phase === 'speaking' && (
          <span className="vco-interrupt-hint">(Chạm vào đây để nói chen câu tiếp theo)</span>
        )}
      </button>

      {/* 3 nút tròn điều khiển cuộc gọi y hệt mẫu */}
      <div className="vco-controls">
        <button
          type="button"
          className={`vco-ctrl ${isMuted ? 'is-muted' : ''}`}
          onClick={handleMicToggle}
          aria-label={isMuted ? 'Bật micro' : 'Tắt micro'}
        >
          <span className="vco-ctrl-circle">
            {isMuted ? <MicOff size={20} /> : <Mic size={20} />}
          </span>
          <span className="vco-ctrl-label">
            {phase === 'speaking' ? 'Nói tiếp' : isMuted ? 'Bật mic' : 'Tắt mic'}
          </span>
        </button>

        <button
          type="button"
          className="vco-ctrl vco-ctrl--end"
          onClick={handleHangup}
          aria-label="Kết thúc cuộc gọi"
        >
          <span className="vco-ctrl-circle vco-ctrl-circle--red">
            <PhoneOff size={22} />
          </span>
          <span className="vco-ctrl-label">Kết thúc</span>
        </button>

        <button
          type="button"
          className={`vco-ctrl ${!speakerOn ? 'is-muted' : ''}`}
          onClick={handleSpeakerToggle}
          aria-label={speakerOn ? 'Tắt loa' : 'Bật loa'}
        >
          <span className="vco-ctrl-circle">
            {speakerOn ? <Volume2 size={20} /> : <VolumeX size={20} />}
          </span>
          <span className="vco-ctrl-label">{speakerOn ? 'Loa' : 'Tắt loa'}</span>
        </button>
      </div>
    </div>
  );
}
