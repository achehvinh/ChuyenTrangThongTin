const jwt = require('jsonwebtoken');
const express = require('express');
const bcrypt = require('bcryptjs');
const Admin = require('../models/Admin');
const { getJwtSecret } = require('../config/security');

const router = express.Router();

/**
 * Lấy tài khoản Quản trị viên duy nhất (role: "admin").
 * Nếu CSDL chưa có tài khoản nào, chỉ khởi tạo khi biến môi trường ADMIN_INIT_PASSWORD được cấu hình.
 * Không lưu mật khẩu mặc định viết cứng trong mã nguồn và không tự động xóa dữ liệu tài khoản khác.
 */
async function ensureSingleAdmin() {
  let admin = await Admin.findOne({ role: 'admin' });
  if (!admin) {
    const initPassword = String(process.env.ADMIN_INIT_PASSWORD || '').trim();
    const initUsername = String(process.env.ADMIN_INIT_USERNAME || 'Vhxh').trim();
    if (!initPassword) {
      throw new Error(
        'Chưa có tài khoản Quản trị viên trong cơ sở dữ liệu. Vui lòng cấu hình biến môi trường ADMIN_INIT_PASSWORD để khởi tạo lần đầu.',
      );
    }
    admin = await Admin.create({
      username: initUsername,
      password: bcrypt.hashSync(initPassword, 10),
      role: 'admin',
      fullName: 'Quản trị viên Hệ thống',
      chucVu: 'Quản trị viên Duy nhất',
      phongBan: 'Hệ thống Quản trị Cá nhân',
      phanQuyen: 'Toàn quyền điều hành & bảo mật',
      status: 'active',
    });
  }
  return admin;
}

// ── Middleware xác thực JWT cho các route cần đăng nhập ──
function authAdmin(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';

  if (!token) {
    return res.status(401).json({ success: false, message: 'Chưa đăng nhập quản trị viên' });
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    if (!decoded || decoded.role !== "admin") {
      return res.status(403).json({ success: false, message: "Tài khoản không có quyền Quản trị viên" });
    }
    req.user = decoded;
    return next();
  } catch {
    return res
      .status(401)
      .json({ success: false, message: 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại' });
  }
}

// ── POST /api/v1/auth/login — Đăng nhập tài khoản Quản trị viên duy nhất ──
router.post('/login', async (req, res) => {
  const username = String(req.body?.username || '').trim();
  const password = String(req.body?.password || '');

  if (!username || !password) {
    return res.status(400).json({ message: 'Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu' });
  }

  try {
    const admin = await ensureSingleAdmin();

    if (admin.username.toLowerCase() !== username.toLowerCase()) {
      return res.status(401).json({ message: 'Sai tài khoản hoặc mật khẩu' });
    }

    const isMatch = bcrypt.compareSync(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Sai tài khoản hoặc mật khẩu' });
    }

    const token = jwt.sign(
      { id: admin._id, username: admin.username, role: 'admin', fullName: admin.fullName },
      getJwtSecret(),
      { expiresIn: '7d' },
    );

    return res.json({
      token,
      username: admin.username,
      role: 'admin',
      fullName: admin.fullName || admin.username,
    });
  } catch (err) {
    console.error('Lỗi đăng nhập:', err);
    return res.status(500).json({ message: 'Lỗi hệ thống trong quá trình đăng nhập' });
  }
});

// ── GET /api/v1/auth/me — Lấy thông tin tài khoản Quản trị viên duy nhất ──
router.get('/me', authAdmin, async (req, res) => {
  try {
    const admin = await ensureSingleAdmin();
    return res.json({
      success: true,
      data: {
        _id: admin._id,
        username: admin.username,
        fullName: admin.fullName || 'Quản trị viên Hệ thống',
        role: 'admin',
        status: admin.status || 'active',
        updatedAt: admin.updatedAt,
      },
    });
  } catch (err) {
    console.error('Lỗi tải thông tin tài khoản:', err);
    return res
      .status(500)
      .json({ success: false, message: 'Không thể tải thông tin tài khoản quản trị' });
  }
});

// ── PUT /api/v1/auth/account — Đổi tên tài khoản, tên hiển thị hoặc mật khẩu ──
router.put('/account', authAdmin, async (req, res) => {
  try {
    const { currentPassword, newUsername, newFullName, newPassword } = req.body || {};

    if (!currentPassword) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập mật khẩu hiện tại để xác nhận thay đổi',
      });
    }

    const admin = await ensureSingleAdmin();
    const isMatch = bcrypt.compareSync(String(currentPassword), admin.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Mật khẩu hiện tại không chính xác',
      });
    }

    let changed = false;

    if (typeof newUsername === 'string' && newUsername.trim()) {
      const cleanedUser = newUsername.trim();
      if (cleanedUser.length < 3) {
        return res.status(400).json({
          success: false,
          message: 'Tên tài khoản mới phải có ít nhất 3 ký tự',
        });
      }
      if (/\s/.test(cleanedUser)) {
        return res.status(400).json({
          success: false,
          message: 'Tên tài khoản không được chứa khoảng trắng',
        });
      }
      admin.username = cleanedUser;
      changed = true;
    }

    if (typeof newFullName === 'string' && newFullName.trim()) {
      admin.fullName = newFullName.trim();
      changed = true;
    }

    if (typeof newPassword === 'string' && newPassword.length > 0) {
      if (newPassword.length < 6) {
        return res.status(400).json({
          success: false,
          message: 'Mật khẩu mới phải có ít nhất 6 ký tự',
        });
      }
      admin.password = bcrypt.hashSync(newPassword, 10);
      changed = true;
    }

    if (!changed) {
      return res.status(400).json({
        success: false,
        message: 'Chưa có thông tin nào thay đổi để lưu',
      });
    }

    await admin.save();

    // Cấp lại JWT mới chứa tên đăng nhập & tên hiển thị mới
    const newToken = jwt.sign(
      { id: admin._id, username: admin.username, role: 'admin', fullName: admin.fullName },
      getJwtSecret(),
      { expiresIn: '7d' },
    );

    return res.json({
      success: true,
      message: 'Đã cập nhật thông tin tài khoản quản trị thành công!',
      token: newToken,
      data: {
        _id: admin._id,
        username: admin.username,
        fullName: admin.fullName,
        role: 'admin',
        status: admin.status || 'active',
        updatedAt: admin.updatedAt,
      },
    });
  } catch (err) {
    console.error('Lỗi cập nhật tài khoản quản trị:', err);
    return res.status(500).json({
      success: false,
      message: 'Lỗi hệ thống khi cập nhật tài khoản',
    });
  }
});

// Vô hiệu hóa hoàn toàn các endpoint tạo/quản lý nhiều cán bộ cũ (tương thích Express 5)
router.use('/users', authAdmin, (req, res) => {
  return res.status(403).json({
    success: false,
    message: 'Hệ thống chỉ sử dụng duy nhất 1 tài khoản Quản trị viên.',
  });
});

module.exports = { authAdmin, router };
