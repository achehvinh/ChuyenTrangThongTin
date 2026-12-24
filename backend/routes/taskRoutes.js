const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const { requireEditorOrAdmin } = require('../middleware/rbac');

// ── Bảo vệ toàn bộ phân hệ công việc bằng JWT & phân quyền RBAC ──
router.use(requireEditorOrAdmin);

// ── GET Routes ──
router.get('/staff', requireEditorOrAdmin, taskController.getStaffList);
router.get('/department', requireEditorOrAdmin, taskController.getDepartmentTasks);
router.get('/my', requireEditorOrAdmin, taskController.getMyTasks);
router.get('/statistics', requireEditorOrAdmin, taskController.getStatistics);
router.get('/activities', requireEditorOrAdmin, taskController.getActivities);
router.get('/notifications', requireEditorOrAdmin, taskController.getNotifications);
router.get('/:id/history', requireEditorOrAdmin, taskController.getTaskHistory);

// ── POST / PUT Routes ──
router.post('/', requireEditorOrAdmin, taskController.createTask);
router.put('/:id/progress', requireEditorOrAdmin, taskController.updateProgress);
router.post('/:id/submit', requireEditorOrAdmin, taskController.submitTask);
router.post('/:id/approve', requireEditorOrAdmin, taskController.approveTask);
router.post('/:id/request-revision', requireEditorOrAdmin, taskController.requestRevision);
router.put('/notifications/:id/read', requireEditorOrAdmin, taskController.markNotificationRead);

module.exports = router;
