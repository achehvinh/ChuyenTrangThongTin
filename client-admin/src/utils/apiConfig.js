import { useEffect, useRef } from "react";
import axios from "axios";

/**
 * Cấu hình API đồng bộ 100% giữa client-admin và client-user
 * Cả hai luôn trỏ về cùng 1 Backend & MongoDB duy nhất ở cả môi trường Local lẫn Production
 */
export const PROD_API_URL = "https://chuyen-trang-thong-tin-6os5.vercel.app/api/v1";
export const PROD_USER_PORTAL_URL = "https://chuyentrangvanhoaxahoi-xadakpxi.vercel.app";

export const getLocalApiUrl = () => {
  if (typeof window !== "undefined" && window.location) {
    const { hostname, protocol } = window.location;
    if (protocol !== "https:" && !hostname.endsWith("vercel.app")) {
      return `http://${hostname}:5000/api/v1`;
    }
  }
  return null;
};

export const getUserPortalUrl = () => {
  if (import.meta.env.VITE_USER_PORTAL_URL) return import.meta.env.VITE_USER_PORTAL_URL;
  if (typeof window !== "undefined" && window.location) {
    const { hostname, protocol, port } = window.location;
    if (protocol === "https:" || hostname.endsWith("vercel.app")) {
      return PROD_USER_PORTAL_URL;
    }
    // Nếu admin đang chạy ở 5174 thì user thường ở 5173 (và ngược lại)
    const userPort = port === "5173" ? "5174" : "5173";
    return `http://${hostname}:${userPort}`;
  }
  return PROD_USER_PORTAL_URL;
};

export const getApiUrl = () => {
  if (import.meta.env.VITE_API_URL) return import.meta.env.VITE_API_URL;
  if (import.meta.env.VITE_API_BASE_URL) return import.meta.env.VITE_API_BASE_URL;

  if (typeof window !== "undefined" && window.location) {
    if (window.sessionStorage?.getItem("admin_use_cloud_api") === "1") {
      return PROD_API_URL;
    }
    const { hostname, protocol } = window.location;
    if (protocol === "https:" || hostname.endsWith("vercel.app")) {
      return PROD_API_URL;
    }
    return `http://${hostname}:5000/api/v1`;
  }

  return PROD_API_URL;
};

export const API_URL = getApiUrl();

/**
 * Hook đồng bộ Realtime đa môi trường (tương thích cả Local lẫn Vercel Serverless):
 * Tự động kiểm tra /api/v1/sync/version định kỳ và khi chuyển tab để tải lại dữ liệu thật ngay lập tức.
 */
export function useRealtimeSync(entities, onChanged, intervalMs = 12000) {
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
        // Bỏ qua lỗi mạng thoáng qua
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
