import axios from 'axios';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getApiUrl, PROD_API_URL } from '../utils/apiConfig';
import './DangNhap.css';

export default function DangNhap() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let currentApi = getApiUrl();
      let response;
      try {
        response = await axios.post(`${currentApi}/auth/login`, {
          username: username.trim(),
          password,
        });
      } catch (firstErr) {
        // Nếu chạy local mà chưa bật server backend cổng 5000 → tự động chuyển sang API Cloud Vercel
        if (!firstErr.response && currentApi !== PROD_API_URL) {
          window.sessionStorage?.setItem('admin_use_cloud_api', '1');
          response = await axios.post(`${PROD_API_URL}/auth/login`, {
            username: username.trim(),
            password,
          });
        } else {
          throw firstErr;
        }
      }

      const token = response.data.token;
      localStorage.setItem('admin_token', token);
      localStorage.setItem('admin_role', response.data.role);
      localStorage.setItem('admin_username', response.data.username);
      localStorage.setItem('admin_fullname', response.data.fullName);
      navigate('/dashboard');
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || 'Không kết nối được máy chủ điều hành',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-shell login-shell--centered">
        {/* FORM ĐĂNG NHẬP GỌN GÀNG Ở GIỮA */}
        <section className="login-box">
          <div className="login-official-brand login-official-brand--center">
            <img src="/logo-dakpxi.svg" alt="Logo Trang Tuyên truyền & Hỗ trợ Xã Đăk Pxi" className="login-quoc-huy" />
            <div className="login-official-text">
              <strong>TRANG TUYÊN TRUYỀN &amp; HỖ TRỢ XÃ ĐĂK PXI</strong>
            </div>
          </div>

          <h2>Đăng nhập Hệ thống</h2>
          <p className="login-sub">
            Sử dụng tài khoản công vụ được cấp bởi Phòng Văn hóa - Xã hội xã Đăk Pxi
          </p>

          <form onSubmit={handleLogin} className="login-form">
            <div className="login-field">
              <label htmlFor="adm-username">Tên đăng nhập</label>
              <div className="login-input-wrap">
                <span className="login-input-icon">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </span>
                <input
                  id="adm-username"
                  type="text"
                  placeholder="Ví dụ: Vhxh hoặc canbo.vhxh"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoFocus
                  required
                />
              </div>
            </div>

            <div className="login-field">
              <label htmlFor="adm-password">Mật khẩu bảo mật</label>
              <div className="login-input-wrap">
                <span className="login-input-icon">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </span>
                <input
                  id="adm-password"
                  type={showPass ? 'text' : 'password'}
                  placeholder="Nhập mật khẩu công vụ..."
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="login-eye-btn"
                  onClick={() => setShowPass((v) => !v)}
                  tabIndex={-1}
                  title={showPass ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                >
                  {showPass ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            {error && (
              <div className="login-error" role="alert">
                <span>⚠️</span>
                <span>{error}</span>
              </div>
            )}

            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? (
                <>
                  <span className="login-spinner" />
                  <span>Đang xác thực phiên làm việc...</span>
                </>
              ) : (
                <>
                  <span>Truy cập Trung tâm Điều hành</span>
                  <span>→</span>
                </>
              )}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
