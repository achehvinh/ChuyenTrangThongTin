import React, { useEffect, useState } from "react";
import { Pause, Play, Square, Volume2 } from "lucide-react";
import { voiceReaderEngine } from "../utils/voiceReaderEngine";
import "./VoiceReader.css";

const SPEED_OPTIONS = [
  { value: 0.85, label: "Chậm 0.85x" },
  { value: 0.95, label: "Rõ 0.95x" },
  { value: 1.1, label: "Nhanh 1.1x" },
];

/**
 * Thanh điều khiển giọng đọc nổi gọn gàng ở phía trên-giữa màn hình khi đang phát.
 * Không đè lên nút AI góc phải dưới hay nút Cài ứng dụng góc trái dưới.
 */
export default function GlobalVoicePlayer() {
  const [state, setState] = useState(() => voiceReaderEngine.getState());

  useEffect(() => {
    return voiceReaderEngine.subscribe(setState);
  }, []);

  if (state.status === "idle" || !state.activeId || state.showDock === false) return null;

  const isPlaying = state.status === "playing";
  const isPaused = state.status === "paused";
  const progressPct =
    state.totalChunks > 0
      ? Math.min(100, Math.round(((state.chunkIndex + 1) / state.totalChunks) * 100))
      : 0;

  const cycleSpeed = () => {
    const idx = SPEED_OPTIONS.findIndex((s) => Math.abs(s.value - state.rate) < 0.06);
    const next = SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length];
    voiceReaderEngine.setRate(next.value);
  };

  const currentSpeedLabel =
    SPEED_OPTIONS.find((s) => Math.abs(s.value - state.rate) < 0.06)?.label ||
    `${state.rate.toFixed(2)}x`;

  return (
    <div className="vr-dock" role="region" aria-label="Trình phát giọng đọc tiếng Việt">
      <div className="vr-dock-inner">
        <div className="vr-dock-icon">
          {isPlaying ? (
            <span className="vr-eq vr-eq--lg" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </span>
          ) : (
            <Volume2 size={18} />
          )}
        </div>

        <div className="vr-dock-info">
          <div className="vr-dock-title">{state.title}</div>
          <div className="vr-dock-sub">
            <span>
              {state.status === "loading"
                ? "Đang chuẩn bị giọng đọc tiếng Việt..."
                : isPaused
                ? "Đang tạm dừng"
                : `Đang đọc đoạn ${Math.min(state.chunkIndex + 1, state.totalChunks)}/${state.totalChunks}`}
            </span>
            <span className="vr-dock-progress">
              <span style={{ width: `${progressPct}%` }} />
            </span>
          </div>
        </div>

        <div className="vr-dock-actions">
          <button
            type="button"
            className="vr-dock-speed"
            onClick={cycleSpeed}
            title="Đổi tốc độ đọc (Chậm / Rõ / Nhanh)"
          >
            {currentSpeedLabel}
          </button>

          <button
            type="button"
            className="vr-dock-ctrl vr-dock-ctrl--primary"
            onClick={() => (isPlaying ? voiceReaderEngine.pause() : voiceReaderEngine.resume())}
            title={isPlaying ? "Tạm dừng" : "Đọc tiếp"}
            aria-label={isPlaying ? "Tạm dừng" : "Đọc tiếp"}
          >
            {isPlaying ? <Pause size={15} /> : <Play size={15} />}
          </button>

          <button
            type="button"
            className="vr-dock-ctrl vr-dock-ctrl--stop"
            onClick={() => voiceReaderEngine.stop()}
            title="Tắt giọng đọc"
            aria-label="Tắt giọng đọc"
          >
            <Square size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
