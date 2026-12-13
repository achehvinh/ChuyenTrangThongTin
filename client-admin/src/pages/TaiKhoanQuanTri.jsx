import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { getApiUrl } from "../utils/apiConfig";
import "./TaiKhoanQuanTri.css";

/**
 * Biểu tượng Thẻ Nhận diện Neon Cyan 3D có hiệu ứng quét hologram động
 */
function HoloUserCardIcon({ size = "md" }) {
  return (
    <div className={`holo-id-card holo-id-card--${size}`} aria-hidden="true">
      <span className="holo-scanline" />
      <span className="holo-corner holo-corner--tl" />
      <span className="holo-corner holo-corner--tr" />
      <span className="holo-corner holo-corner--bl" />
      <span className="holo-corner holo-corner--br" />
      <svg viewBox="0 0 80 88" className="holo-user-svg" fill="none">
        <defs>
          <filter id="holoNeonBlur" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="2.6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <circle cx="42" cy="31" r="14" stroke="rgba(0, 242, 254, 0.45)" strokeWidth="2.4" />
        <path
          d="M19 67C19 54.5 28.5 47 42 47C55.5 47 65 54.5 65 67H19Z"
          stroke="rgba(0, 242, 254, 0.45)"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <circle
          cx="39"
          cy="30"
          r="14"
          stroke="#67f8ff"
          strokeWidth="2.8"
          filter="url(#holoNeonBlur)"
          className="holo-pulse-stroke"
        />
        <path
          d="M16 66C16 53.5 25.5 46 39 46C52.5 46 62 53.5 62 66H16Z"
          stroke="#67f8ff"
          strokeWidth="2.8"
          strokeLinejoin="round"
          filter="url(#holoNeonBlur)"
          className="holo-pulse-stroke"
        />
      </svg>
    </div>
  );
}

export default function TaiKhoanQuanTri() {
  const [profile, setProfile] = useState({
    username: localStorage.getItem("admin_username") || "Vhxh",
    fullName: localStorage.getItem("admin_fullName") || "Quản trị viên Hệ thống",
    updatedAt: null,
  });

  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("username"); // username | password
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  // Form đổi tên tài khoản & tên hiển thị
  const [nameForm, setNameForm] = useState({
    newUsername: localStorage.getItem("admin_username") || "Vhxh",
    newFullName: localStorage.getItem("admin_fullName") || "Quản trị viên Hệ thống",
    currentPassword: "",
  });

  // Form đổi mật khẩu
  const [passForm, setPassForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPass, setShowPass] = useState(false);

  const showToast = (type, text) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback({ type: "", text: "" }), 4800);
  };

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("admin_token");
      const res = await axios.get(`${getApiUrl()}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data?.success && res.data.data) {
        const d = res.data.data;
        setProfile(d);
        setNameForm((prev) => ({
          ...prev,
          newUsername: d.username || prev.newUsername,
          newFullName: d.fullName || prev.newFullName,
        }));
      }
    } catch {
      // Giữ thông tin từ phiên đăng nhập hiện tại
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const persistSession = (resData) => {
    if (resData?.token) localStorage.setItem("admin_token", resData.token);
    if (resData?.data?.username) {
      localStorage.setItem("admin_username", resData.data.username);
    }
    if (resData?.data?.fullName) {
      localStorage.setItem("admin_fullName", resData.data.fullName);
    }
    if (resData?.data) setProfile(resData.data);
  };

  const handleUpdateUsername = async (e) => {
    e.preventDefault();
    if (!nameForm.newUsername.trim()) {
      showToast("error", "Vui lòng nhập tên đăng nhập mới.");
      return;
    }
    if (!nameForm.currentPassword) {
      showToast("error", "Vui lòng nhập mật khẩu hiện tại để xác nhận.");
      return;
    }

    setSaving(true);
    try {
      const token = localStorage.getItem("admin_token");
      const res = await axios.put(
        `${getApiUrl()}/auth/account`,
        {
          currentPassword: nameForm.currentPassword,
          newUsername: nameForm.newUsername.trim(),
          newFullName: nameForm.newFullName.trim(),
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data?.success) {
        persistSession(res.data);
        setNameForm((prev) => ({ ...prev, currentPassword: "" }));
        showToast(
          "success",
          `Đã đổi tên tài khoản thành "${res.data.data.username}". Lần đăng nhập sau hãy dùng tên tài khoản mới này.`
        );
      }
    } catch (err) {
      showToast(
        "error",
        err.response?.data?.message || "Không thể đổi tên tài khoản."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (!passForm.currentPassword) {
      showToast("error", "Vui lòng nhập mật khẩu hiện tại.");
      return;
    }
    if (passForm.newPassword.length < 6) {
      showToast("error", "Mật khẩu mới phải có ít nhất 6 ký tự.");
      return;
    }
    if (passForm.newPassword !== passForm.confirmPassword) {
      showToast("error", "Mật khẩu xác nhận không khớp.");
      return;
    }

    setSaving(true);
    try {
      const token = localStorage.getItem("admin_token");
      const res = await axios.put(
        `${getApiUrl()}/auth/account`,
        {
          currentPassword: passForm.currentPassword,
          newPassword: passForm.newPassword,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data?.success) {
        persistSession(res.data);
        setPassForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
        showToast(
          "success",
          "Đã đổi mật khẩu bảo mật thành công và lưu vĩnh viễn vào MongoDB!"
        );
      }
    } catch (err) {
      showToast(
        "error",
        err.response?.data?.message || "Không thể đổi mật khẩu."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="tkqt-page">
      {/* ── HERO BANNER HOLOGRAM DUY NHẤT ── */}
      <section className="tkqt-hero">
        <div className="tkqt-hero-left">
          <HoloUserCardIcon size="lg" />
          <div className="tkqt-hero-copy">
            <span className="tkqt-hero-tag">
              <i className="tkqt-hero-dot" /> TÀI KHOẢN QUẢN TRỊ VIÊN DUY NHẤT • HOLO-ID
            </span>
            <h1>Quản lý Tài khoản Quản trị</h1>
            <p>
              Hệ thống chỉ sử dụng <strong>1 tài khoản Quản trị viên duy nhất</strong>. Tại
              đây bạn có thể đổi tên đăng nhập, tên hiển thị và mật khẩu bảo mật lưu trực tiếp
              trong MongoDB.
            </p>
          </div>
        </div>

        <div className="tkqt-hero-stats">
          <div className="tkqt-stat-box">
            <span className="tkqt-stat-val">1</span>
            <span className="tkqt-stat-lbl">Tài khoản duy nhất</span>
          </div>
          <div className="tkqt-stat-box tkqt-stat-box--emerald">
            <span className="tkqt-stat-val">JWT</span>
            <span className="tkqt-stat-lbl">Mã hóa Bcrypt</span>
          </div>
        </div>
      </section>

      {feedback.text && (
        <div
          className={`tkqt-toast ${
            feedback.type === "success" ? "tkqt-toast--ok" : "tkqt-toast--err"
          }`}
        >
          <span>{feedback.type === "success" ? "✅" : "⚠️"}</span>
          <span>{feedback.text}</span>
        </div>
      )}

      {/* ── BỐ CỤC 2 CỘT: THẺ HỒ SƠ DUY NHẤT + BIỂU MẪU ĐỔI TÊN / ĐỔI MẬT KHẨU ── */}
      <div className="tkqt-grid">
        {/* CỘT TRÁI: THẺ HỒ SƠ QUẢN TRỊ VIÊN DUY NHẤT */}
        <section className="tkqt-panel" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="tkqt-panel-head">
            <HoloUserCardIcon size="sm" />
            <div>
              <h2>{loading ? "Đang tải..." : profile.fullName}</h2>
              <p>@{profile.username} • Quản trị viên duy nhất</p>
            </div>
          </div>

          <div
            style={{
              padding: 16,
              borderRadius: 16,
              background: "linear-gradient(135deg, rgba(6,182,212,0.1), rgba(99,102,241,0.1))",
              border: "1px solid rgba(6,182,212,0.28)",
              display: "flex",
              flexDirection: "column",
              gap: 12,
              fontSize: 13.5,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
              <span style={{ color: "var(--text-muted)", fontWeight: 600 }}>Tên đăng nhập</span>
              <strong style={{ color: "#0891b2", fontFamily: "monospace", fontSize: 14 }}>
                {profile.username}
              </strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
              <span style={{ color: "var(--text-muted)", fontWeight: 600 }}>Vai trò</span>
              <span className="adm-pill adm-pill--emerald">● Quản trị tối cao</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
              <span style={{ color: "var(--text-muted)", fontWeight: 600 }}>Chế độ tài khoản</span>
              <strong>Độc quyền (1 tài khoản)</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
              <span style={{ color: "var(--text-muted)", fontWeight: 600 }}>Bảo mật mật khẩu</span>
              <strong>Bcrypt Hash + JWT 7 ngày</strong>
            </div>
            {profile.updatedAt && (
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                <span style={{ color: "var(--text-muted)", fontWeight: 600 }}>Cập nhật lần cuối</span>
                <strong>{new Date(profile.updatedAt).toLocaleString("vi-VN")}</strong>
              </div>
            )}
          </div>

          <p style={{ margin: 0, fontSize: 12.6, color: "var(--text-muted)", lineHeight: 1.6 }}>
            🔒 Mọi tài khoản cán bộ, phó phòng và trưởng phòng không cần thiết đã được loại bỏ
            hoàn toàn. Chỉ duy nhất tài khoản này có quyền truy cập và điều hành hệ thống.
          </p>
        </section>

        {/* CỘT PHẢI: ĐỔI TÊN TÀI KHOẢN & ĐỔI MẬT KHẨU */}
        <section className="tkqt-panel">
          <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
            <button
              type="button"
              className={`tkqt-filter-btn ${activeTab === "username" ? "active" : ""}`}
              style={{ padding: "10px 18px", fontSize: 13.5 }}
              onClick={() => setActiveTab("username")}
            >
              ✏️ Đổi tên tài khoản
            </button>
            <button
              type="button"
              className={`tkqt-filter-btn ${activeTab === "password" ? "active" : ""}`}
              style={{ padding: "10px 18px", fontSize: 13.5 }}
              onClick={() => setActiveTab("password")}
            >
              🔐 Đổi mật khẩu
            </button>
          </div>

          {activeTab === "username" ? (
            <form className="tkqt-form" onSubmit={handleUpdateUsername}>
              <div className="tkqt-field">
                <label>Tên đăng nhập mới *</label>
                <input
                  type="text"
                  required
                  minLength={3}
                  placeholder="Nhập tên tài khoản đăng nhập mới (không dấu cách)..."
                  value={nameForm.newUsername}
                  onChange={(e) =>
                    setNameForm({ ...nameForm, newUsername: e.target.value })
                  }
                />
              </div>

              <div className="tkqt-field">
                <label>Tên hiển thị quản trị viên</label>
                <input
                  type="text"
                  placeholder="VD: Quản trị viên Hệ thống"
                  value={nameForm.newFullName}
                  onChange={(e) =>
                    setNameForm({ ...nameForm, newFullName: e.target.value })
                  }
                />
              </div>

              <div className="tkqt-field">
                <label>Mật khẩu hiện tại (để xác nhận thay đổi) *</label>
                <div className="tkqt-pass-wrap">
                  <input
                    type={showPass ? "text" : "password"}
                    required
                    placeholder="Nhập mật khẩu hiện tại..."
                    value={nameForm.currentPassword}
                    onChange={(e) =>
                      setNameForm({ ...nameForm, currentPassword: e.target.value })
                    }
                  />
                  <button
                    type="button"
                    className="tkqt-eye-btn"
                    onClick={() => setShowPass((v) => !v)}
                    title={showPass ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  >
                    {showPass ? "🙈" : "👁️"}
                  </button>
                </div>
              </div>

              <div className="tkqt-form-actions">
                <button
                  type="submit"
                  className="tkqt-btn tkqt-btn--primary"
                  disabled={saving}
                >
                  {saving ? "⏳ Đang lưu..." : "💾 Lưu tên tài khoản mới"}
                </button>
              </div>
            </form>
          ) : (
            <form className="tkqt-form" onSubmit={handleUpdatePassword}>
              <div className="tkqt-field">
                <label>Mật khẩu hiện tại *</label>
                <div className="tkqt-pass-wrap">
                  <input
                    type={showPass ? "text" : "password"}
                    required
                    placeholder="Nhập mật khẩu đang dùng..."
                    value={passForm.currentPassword}
                    onChange={(e) =>
                      setPassForm({ ...passForm, currentPassword: e.target.value })
                    }
                  />
                  <button
                    type="button"
                    className="tkqt-eye-btn"
                    onClick={() => setShowPass((v) => !v)}
                  >
                    {showPass ? "🙈" : "👁️"}
                  </button>
                </div>
              </div>

              <div className="tkqt-field">
                <label>Mật khẩu mới (tối thiểu 6 ký tự) *</label>
                <input
                  type={showPass ? "text" : "password"}
                  required
                  minLength={6}
                  placeholder="Nhập mật khẩu mới..."
                  value={passForm.newPassword}
                  onChange={(e) =>
                    setPassForm({ ...passForm, newPassword: e.target.value })
                  }
                />
              </div>

              <div className="tkqt-field">
                <label>Xác nhận mật khẩu mới *</label>
                <input
                  type={showPass ? "text" : "password"}
                  required
                  minLength={6}
                  placeholder="Nhập lại mật khẩu mới..."
                  value={passForm.confirmPassword}
                  onChange={(e) =>
                    setPassForm({ ...passForm, confirmPassword: e.target.value })
                  }
                />
              </div>

              <div className="tkqt-form-actions">
                <button
                  type="submit"
                  className="tkqt-btn tkqt-btn--primary"
                  disabled={saving}
                >
                  {saving ? "⏳ Đang cập nhật..." : "🔐 Đổi mật khẩu ngay"}
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
