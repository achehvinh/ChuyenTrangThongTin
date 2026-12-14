import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import "./GlobalNetworkLoader.css";

const RADIUS = 58;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function isBackgroundPolling(config) {
  const url = String(config?.url || "").toLowerCase();
  return (
    url.includes("/sync/version") ||
    url.includes("/visitor/track") ||
    url.includes("/chat") ||
    url.includes("/api/v1/ai") ||
    url.includes("/knowledge/")
  );
}

export default function GlobalNetworkLoader() {
  const [visible, setVisible] = useState(false);
  const [percent, setPercent] = useState(0);
  const [mode, setMode] = useState("loading"); // loading | upload | slow | offline

  const activeCountRef = useRef(0);
  const showTimerRef = useRef(null);
  const slowTimerRef = useRef(null);
  const tickTimerRef = useRef(null);
  const hideTimerRef = useRef(null);

  useEffect(() => {
    const startProgress = (nextMode) => {
      setMode(nextMode);
      setVisible(true);
      setPercent((prev) => (prev > 18 && prev < 96 ? prev : 18));

      if (tickTimerRef.current) clearInterval(tickTimerRef.current);
      tickTimerRef.current = setInterval(() => {
        setPercent((p) => {
          if (p >= 98) return 98;
          const step = p < 55 ? 9 : p < 82 ? 5 : 2;
          return Math.min(98, p + step);
        });
      }, 240);
    };

    const finishProgress = () => {
      if (showTimerRef.current) {
        clearTimeout(showTimerRef.current);
        showTimerRef.current = null;
      }
      if (slowTimerRef.current) {
        clearTimeout(slowTimerRef.current);
        slowTimerRef.current = null;
      }
      if (tickTimerRef.current) {
        clearInterval(tickTimerRef.current);
        tickTimerRef.current = null;
      }

      if (typeof navigator !== "undefined" && navigator.onLine === false) {
        setMode("offline");
        setVisible(true);
        return;
      }

      setPercent(100);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      hideTimerRef.current = setTimeout(() => {
        setVisible(false);
        setPercent(0);
      }, 260);
    };

    const reqId = axios.interceptors.request.use(
      (config) => {
        if (isBackgroundPolling(config)) return config;

        activeCountRef.current += 1;
        if (hideTimerRef.current) {
          clearTimeout(hideTimerRef.current);
          hideTimerRef.current = null;
        }

        const method = String(config.method || "get").toLowerCase();
        const isMutation = ["post", "put", "patch", "delete"].includes(method);

        if (isMutation) {
          // Đăng tải / lưu dữ liệu: hiển thị ngay lập tức
          if (showTimerRef.current) clearTimeout(showTimerRef.current);
          startProgress("upload");
        } else if (activeCountRef.current === 1) {
          // Tải dữ liệu GET: chỉ hiện nếu mạng yếu (> 650ms) để không gây chớp nháy
          if (showTimerRef.current) clearTimeout(showTimerRef.current);
          showTimerRef.current = setTimeout(() => {
            if (activeCountRef.current > 0) {
              startProgress("loading");
            }
          }, 650);
        }

        // Nếu yêu cầu kéo dài > 3.5 giây → thông báo mạng yếu
        if (slowTimerRef.current) clearTimeout(slowTimerRef.current);
        slowTimerRef.current = setTimeout(() => {
          if (activeCountRef.current > 0) {
            setMode("slow");
          }
        }, 3500);

        return config;
      },
      (error) => {
        activeCountRef.current = Math.max(0, activeCountRef.current - 1);
        if (activeCountRef.current === 0) finishProgress();
        return Promise.reject(error);
      }
    );

    const onDone = (config) => {
      if (isBackgroundPolling(config)) return;
      activeCountRef.current = Math.max(0, activeCountRef.current - 1);
      if (activeCountRef.current === 0) {
        finishProgress();
      }
    };

    const resId = axios.interceptors.response.use(
      (res) => {
        onDone(res.config);
        return res;
      },
      (err) => {
        onDone(err.config);
        return Promise.reject(err);
      }
    );

    const handleOffline = () => {
      setMode("offline");
      setPercent(32);
      setVisible(true);
    };

    const handleOnline = () => {
      if (activeCountRef.current === 0) {
        finishProgress();
      } else {
        setMode("loading");
      }
    };

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);

    return () => {
      axios.interceptors.request.eject(reqId);
      axios.interceptors.response.eject(resId);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
      clearTimeout(showTimerRef.current);
      clearTimeout(slowTimerRef.current);
      clearTimeout(hideTimerRef.current);
      clearInterval(tickTimerRef.current);
    };
  }, []);

  if (!visible) return null;

  const offset = CIRCUMFERENCE * (1 - percent / 100);

  const label =
    mode === "offline"
      ? "Mất kết nối Internet..."
      : mode === "slow"
      ? "Mạng đang yếu, đang tải dữ liệu..."
      : mode === "upload"
      ? "Đang đăng tải & đồng bộ dữ liệu..."
      : "Đang tải dữ liệu...";

  return (
    <div className="gnl-backdrop" role="status" aria-live="polite">
      <div className="gnl-card">
        {(mode === "slow" || mode === "offline") && (
          <span className="gnl-badge-warn">
            {mode === "offline" ? "📡 Ngoại tuyến" : "📶 Tín hiệu mạng yếu"}
          </span>
        )}

        <div className="gnl-ring-wrap">
          <div className="gnl-ring-glow" aria-hidden="true" />
          <div className="gnl-orbit-spinner" aria-hidden="true">
            <span className="gnl-orbit-spark" />
          </div>

          <svg className="gnl-svg" viewBox="0 0 140 140" aria-hidden="true">
            <defs>
              <linearGradient id="gnlNeonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="50%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#a855f7" />
              </linearGradient>
            </defs>
            <circle className="gnl-track" cx="70" cy="70" r={RADIUS} />
            <circle
              className="gnl-progress"
              cx="70"
              cy="70"
              r={RADIUS}
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={offset}
            />
          </svg>

          <div className="gnl-percent">{Math.round(percent)}%</div>
        </div>

        <div className="gnl-text-block">
          <div className="gnl-title">{label}</div>
          <div className="gnl-sub">Vui lòng chờ trong giây lát</div>
        </div>
      </div>
    </div>
  );
}
