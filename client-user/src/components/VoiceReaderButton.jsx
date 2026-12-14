import React, { useEffect, useState } from "react";
import { Pause, Play, Square, Volume2 } from "lucide-react";
import { voiceReaderEngine } from "../utils/voiceReaderEngine";
import "./VoiceReader.css";

/**
 * Nút "🔊 Nghe đọc" gọn gàng, thân thiện với bà con lớn tuổi.
 * Hỗ trợ 2 biến thể:
 * - size="sm": nút gọn gắn trong thẻ chuyên mục / câu hỏi khảo sát / thủ tục
 * - size="md": nút tiêu chuẩn gắn đầu trang / hộp chi tiết
 */
export default function VoiceReaderButton({
  id,
  title = "Nội dung",
  text = "",
  label = "Nghe đọc",
  size = "sm",
  className = "",
}) {
  const [voiceState, setVoiceState] = useState(() => voiceReaderEngine.getState());

  useEffect(() => {
    return voiceReaderEngine.subscribe(setVoiceState);
  }, []);

  const isThis = voiceState.activeId === id;
  const isPlaying = isThis && voiceState.status === "playing";
  const isPaused = isThis && voiceState.status === "paused";
  const isLoading = isThis && voiceState.status === "loading";

  const handleMainClick = (e) => {
    e.stopPropagation();
    e.preventDefault();
    if (!String(text || "").trim()) return;
    voiceReaderEngine.toggle({ id, title, text });
  };

  const handleStopClick = (e) => {
    e.stopPropagation();
    e.preventDefault();
    voiceReaderEngine.stop();
  };

  return (
    <span className={`vr-btn-group vr-btn-group--${size} ${className}`}>
      <button
        type="button"
        className={`vr-btn vr-btn--${size} ${isPlaying ? "is-playing" : ""} ${
          isPaused ? "is-paused" : ""
        } ${isLoading ? "is-loading" : ""}`}
        onClick={handleMainClick}
        title={
          isPlaying
            ? "Tạm dừng nghe đọc"
            : isPaused
            ? "Tiếp tục nghe đọc"
            : "Bấm để nghe đọc nội dung bằng giọng tiếng Việt rõ ràng"
        }
        aria-label={label}
      >
        {isPlaying ? (
          <>
            <span className="vr-eq" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <Pause size={size === "sm" ? 13 : 15} />
            <span>Tạm dừng</span>
          </>
        ) : isPaused ? (
          <>
            <Play size={size === "sm" ? 13 : 15} />
            <span>Đọc tiếp</span>
          </>
        ) : isLoading ? (
          <>
            <span className="vr-dot-pulse" aria-hidden="true" />
            <span>Đang tải giọng...</span>
          </>
        ) : (
          <>
            <Volume2 size={size === "sm" ? 14 : 16} />
            <span>{label}</span>
          </>
        )}
      </button>

      {(isPlaying || isPaused || isLoading) && (
        <button
          type="button"
          className={`vr-stop-mini vr-stop-mini--${size}`}
          onClick={handleStopClick}
          title="Dừng hẳn"
          aria-label="Dừng nghe đọc"
        >
          <Square size={size === "sm" ? 11 : 13} />
        </button>
      )}
    </span>
  );
}
