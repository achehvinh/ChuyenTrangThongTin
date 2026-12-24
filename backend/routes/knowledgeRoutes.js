const express = require('express');
const router = express.Router();
const knowledgeController = require('../controllers/knowledgeController');
const { authAdmin } = require('../middleware/auth');

// Công khai chỉ đọc (nếu hệ thống cần tra cứu)
router.get('/', knowledgeController.getAllKnowledge);

// Các thao tác thêm, sửa, xóa và tăng lượt sử dụng tri thức bắt buộc xác thực Quản trị viên
router.post('/', authAdmin, knowledgeController.addKnowledge);
router.put('/:id', authAdmin, knowledgeController.updateKnowledge);
router.delete('/:id', authAdmin, knowledgeController.deleteKnowledge);
router.post('/:id/use', authAdmin, knowledgeController.incrementUsage);

module.exports = router;
