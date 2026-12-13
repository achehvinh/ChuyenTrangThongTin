import { useEffect, useRef } from "react";
import axios from "axios";

// Utility for dynamic API URL configuration based on current host environment.
// This allows local network (mobile/LAN testing), localhost, and production deployments to work seamlessly.

export const getApiUrl = () => {
  if (import.meta.env.VITE_API_URL) return import.meta.env.VITE_API_URL;
  if (import.meta.env.VITE_API_BASE_URL) return import.meta.env.VITE_API_BASE_URL;

  if (typeof window !== "undefined" && window.location) {
    const { hostname, protocol } = window.location;
    if (protocol === "https:" || hostname.endsWith("vercel.app")) {
      return "https://chuyen-trang-thong-tin-6os5.vercel.app/api/v1";
    }
    return `http://${hostname}:5000/api/v1`;
  }

  return "http://localhost:5000/api/v1";
};

export const getBackendServerUrl = () => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL.replace(/\/api\/v1\/?$/, "");
  }
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL.replace(/\/api\/v1\/?$/, "");
  }

  if (typeof window !== "undefined" && window.location) {
    const { hostname, protocol } = window.location;
    if (protocol === "https:" || hostname.endsWith("vercel.app")) {
      return "https://chuyen-trang-thong-tin-6os5.vercel.app";
    }
    return `http://${hostname}:5000`;
  }

  return "http://localhost:5000";
};

export const API_URL = getApiUrl();

/**
 * Hook đồng bộ Realtime Admin → User:
 * Tự động phát hiện khi Admin thêm/sửa/ẩn/xóa dữ liệu (qua /api/v1/sync/version) và tải lại ngay lập tức.
 */
export function useRealtimeSync(entities, onChanged, intervalMs = 10000) {
  const savedCallback = useRef(onChanged);
  const lastVersionsRef = useRef(null);

  useEffect(() => {
    savedCallback.current = onChanged;
  }, [onChanged]);

  useEffect(() => {
    const list = Array.isArray(entities) ? entities : [entities];
    let active = true;

    const checkVersion = async () => {
      try {
        const res = await axios.get(`${getApiUrl()}/sync/version`, { timeout: 6000 });
        const nextVersions = res.data?.versions;
        if (!active || !nextVersions) return;

        if (!lastVersionsRef.current) {
          lastVersionsRef.current = nextVersions;
          return;
        }

        const changed = list.some(
          (key) => nextVersions[key] && nextVersions[key] !== lastVersionsRef.current[key]
        );
        lastVersionsRef.current = nextVersions;

        if (changed) {
          savedCallback.current?.();
        }
      } catch {
        // Bỏ qua lỗi mạng tạm thời
      }
    };

    checkVersion();
    const timer = setInterval(checkVersion, intervalMs);
    const onFocus = () => checkVersion();
    const onVisibility = () => {
      if (document.visibilityState === "visible") checkVersion();
    };

    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [JSON.stringify(entities), intervalMs]);
}
