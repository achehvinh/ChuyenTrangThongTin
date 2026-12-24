/**
 * Cấu hình bảo mật tập trung — bắt buộc đọc từ biến môi trường (.env / Vercel Env).
 * Không dùng chuỗi khóa JWT dự phòng viết cứng trong mã nguồn.
 */
function getJwtSecret() {
  const secret = String(process.env.JWT_SECRET || "").trim();
  if (!secret) {
    throw new Error(
      "Thiếu biến môi trường JWT_SECRET. Vui lòng cấu hình JWT_SECRET trong file .env hoặc môi trường triển khai."
    );
  }
  return secret;
}

module.exports = {
  getJwtSecret,
};
