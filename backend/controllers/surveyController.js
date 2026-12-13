const crypto = require("crypto");
const mongoose = require("mongoose");
const Survey = require("../models/Survey");
const { QUESTION_TYPES } = require("../models/Survey");
const SurveyResponse = require("../models/SurveyResponse");
const { broadcastSync } = require("../services/syncBus");
const { recordActivity } = require("../middleware/rbac");

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function sanitizeQuestions(rawQuestions) {
  if (!Array.isArray(rawQuestions)) return [];
  return rawQuestions
    .filter((q) => q && typeof q === "object" && typeof q.title === "string" && q.title.trim())
    .map((q, index) => {
      const type = QUESTION_TYPES.includes(q.type) ? q.type : "short_text";
      const options =
        type === "single_choice" || type === "multiple_choice"
          ? (Array.isArray(q.options) ? q.options : [])
              .map((opt) => String(opt || "").trim())
              .filter(Boolean)
          : [];

      const scaleMin = Number.isFinite(Number(q.scaleMin)) ? Number(q.scaleMin) : 1;
      const scaleMax = Number.isFinite(Number(q.scaleMax))
        ? Math.max(scaleMin + 1, Math.min(20, Number(q.scaleMax)))
        : 10;

      return {
        questionId:
          typeof q.questionId === "string" && q.questionId.trim()
            ? q.questionId.trim()
            : `q_${Date.now()}_${index}`,
        type,
        title: q.title.trim().slice(0, 500),
        description: typeof q.description === "string" ? q.description.trim().slice(0, 1000) : "",
        options,
        scaleMin,
        scaleMax,
        scaleMinLabel:
          typeof q.scaleMinLabel === "string" && q.scaleMinLabel.trim()
            ? q.scaleMinLabel.trim().slice(0, 80)
            : "Rất không hài lòng",
        scaleMaxLabel:
          typeof q.scaleMaxLabel === "string" && q.scaleMaxLabel.trim()
            ? q.scaleMaxLabel.trim().slice(0, 80)
            : "Rất hài lòng",
        required: Boolean(q.required),
        order: Number.isFinite(Number(q.order)) ? Number(q.order) : index,
      };
    })
    .sort((a, b) => a.order - b.order)
    .map((q, idx) => ({ ...q, order: idx }));
}

function buildFingerprint(req, clientToken) {
  const forwarded = req.headers["x-forwarded-for"];
  const ip = (Array.isArray(forwarded) ? forwarded[0] : String(forwarded || ""))
    .split(",")[0]
    .trim() || req.ip || "unknown";
  const ua = String(req.headers["user-agent"] || "unknown");
  const raw = clientToken && String(clientToken).trim()
    ? `client:${String(clientToken).trim()}`
    : `net:${ip}|${ua}`;
  return crypto.createHash("sha256").update(raw).digest("hex");
}

function isAnswerFilled(type, value) {
  if (value === null || value === undefined) return false;
  if (type === "multiple_choice") return Array.isArray(value) && value.length > 0;
  if (type === "star_rating" || type === "scale_rating") {
    return typeof value === "number" && !Number.isNaN(value);
  }
  return String(value).trim().length > 0;
}

// ════════════════════════════════════════════════════════════════
// ADMIN ENDPOINTS (STRICT JWT + ROLE PROTECTED)
// ════════════════════════════════════════════════════════════════

// 1. GET /api/v1/surveys/admin/overview
exports.getAdminOverview = async (req, res) => {
  try {
    const [totalSurveys, activeSurveys, endedSurveys, pausedSurveys, draftSurveys, totalResponses] =
      await Promise.all([
        Survey.countDocuments(),
        Survey.countDocuments({ status: "active" }),
        Survey.countDocuments({ status: "ended" }),
        Survey.countDocuments({ status: "paused" }),
        Survey.countDocuments({ status: "draft" }),
        SurveyResponse.countDocuments(),
      ]);

    // Biểu đồ lượt tham gia 14 ngày gần nhất từ dữ liệu thực
    const today = new Date();
    const startWindow = new Date(today);
    startWindow.setDate(today.getDate() - 13);
    startWindow.setHours(0, 0, 0, 0);

    const dailyAgg = await SurveyResponse.aggregate([
      { $match: { submittedAt: { $gte: startWindow } } },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$submittedAt", timezone: "+07:00" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const dailyMap = new Map(dailyAgg.map((d) => [d._id, d.count]));
    const timeline = [];
    for (let i = 0; i < 14; i++) {
      const d = new Date(startWindow);
      d.setDate(startWindow.getDate() + i);
      const iso = d.toISOString().slice(0, 10);
      const label = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
      timeline.push({ date: iso, label, responses: dailyMap.get(iso) || 0 });
    }

    const recentSurveys = await Survey.find()
      .sort({ createdAt: -1 })
      .limit(6)
      .select("title status responseCount startDate endDate createdAt targetAudience questions");

    return res.json({
      success: true,
      summary: {
        totalSurveys,
        activeSurveys,
        endedSurveys,
        pausedSurveys,
        draftSurveys,
        totalResponses,
      },
      timeline,
      recentSurveys: recentSurveys.map((s) => ({
        _id: s._id,
        title: s.title,
        status: s.status,
        responseCount: s.responseCount || 0,
        questionCount: Array.isArray(s.questions) ? s.questions.length : 0,
        startDate: s.startDate,
        endDate: s.endDate,
        targetAudience: s.targetAudience,
        createdAt: s.createdAt,
      })),
    });
  } catch (err) {
    console.error("Survey overview error:", err);
    return res.status(500).json({ success: false, message: "Lỗi tải tổng quan khảo sát" });
  }
};

// 2. GET /api/v1/surveys/admin (search, status filter, pagination)
exports.getAdminSurveys = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const search = String(req.query.search || "").trim();
    const status = String(req.query.status || "all").trim();

    const query = {};
    if (status && status !== "all") {
      query.status = status;
    }
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      query.$or = [
        { title: { $regex: escaped, $options: "i" } },
        { description: { $regex: escaped, $options: "i" } },
        { targetAudience: { $regex: escaped, $options: "i" } },
      ];
    }

    const [total, items] = await Promise.all([
      Survey.countDocuments(query),
      Survey.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
    ]);

    return res.json({
      success: true,
      data: items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    console.error("Get admin surveys error:", err);
    return res.status(500).json({ success: false, message: "Lỗi tải danh sách khảo sát" });
  }
};

// 3. GET /api/v1/surveys/admin/:id
exports.getAdminSurveyById = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Mã khảo sát không hợp lệ" });
    }
    const survey = await Survey.findById(req.params.id);
    if (!survey) {
      return res.status(404).json({ success: false, message: "Không tìm thấy khảo sát" });
    }
    return res.json({ success: true, data: survey });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Lỗi tải chi tiết khảo sát" });
  }
};

// 4. POST /api/v1/surveys/admin
exports.createSurvey = async (req, res) => {
  try {
    const {
      title,
      description,
      coverImage,
      startDate,
      endDate,
      targetAudience,
      status,
      allowDuplicate,
      questions,
    } = req.body || {};

    if (!title || !String(title).trim()) {
      return res.status(400).json({ success: false, message: "Vui lòng nhập tiêu đề khảo sát" });
    }

    const cleanQuestions = sanitizeQuestions(questions);
    if (cleanQuestions.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Khảo sát cần có ít nhất 1 câu hỏi hợp lệ",
      });
    }

    for (const q of cleanQuestions) {
      if ((q.type === "single_choice" || q.type === "multiple_choice") && q.options.length < 2) {
        return res.status(400).json({
          success: false,
          message: `Câu hỏi "${q.title}" cần ít nhất 2 phương án trả lời`,
        });
      }
    }

    if (startDate && endDate && new Date(endDate) < new Date(startDate)) {
      return res.status(400).json({
        success: false,
        message: "Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu",
      });
    }

    const allowedStatuses = ["draft", "active", "paused", "ended"];
    const survey = await Survey.create({
      title: String(title).trim(),
      description: String(description || "").trim(),
      coverImage: String(coverImage || "").trim(),
      startDate: startDate ? new Date(startDate) : null,
      endDate: endDate ? new Date(endDate) : null,
      targetAudience: String(targetAudience || "Toàn thể người dân xã Đăk Pxi").trim(),
      status: allowedStatuses.includes(status) ? status : "draft",
      allowDuplicate: Boolean(allowDuplicate),
      questions: cleanQuestions,
      createdBy: {
        username: req.adminUser?.username || "admin",
        fullName: req.adminUser?.fullName || req.adminUser?.username || "Quản trị viên",
        role: req.adminUser?.role || "admin",
      },
    });

    broadcastSync("surveys", "create", { id: survey._id, status: survey.status });
    await recordActivity({
      actorName: req.adminUser?.fullName || req.adminUser?.username,
      actorRole: req.adminUser?.role || "admin",
      action: "CREATE",
      entity: "surveys",
      targetTitle: survey.title,
      description: `Tạo khảo sát "${survey.title}" (${survey.status})`,
    });

    return res.status(201).json({
      success: true,
      message: "Tạo khảo sát thành công",
      data: survey,
    });
  } catch (err) {
    console.error("Create survey error:", err);
    return res.status(500).json({ success: false, message: "Lỗi hệ thống khi tạo khảo sát" });
  }
};

// 5. PUT /api/v1/surveys/admin/:id
exports.updateSurvey = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Mã khảo sát không hợp lệ" });
    }
    const existing = await Survey.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: "Không tìm thấy khảo sát" });
    }

    const {
      title,
      description,
      coverImage,
      startDate,
      endDate,
      targetAudience,
      status,
      allowDuplicate,
      questions,
    } = req.body || {};

    if (!title || !String(title).trim()) {
      return res.status(400).json({ success: false, message: "Vui lòng nhập tiêu đề khảo sát" });
    }

    const cleanQuestions = sanitizeQuestions(questions);
    if (cleanQuestions.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Khảo sát cần có ít nhất 1 câu hỏi hợp lệ",
      });
    }

    for (const q of cleanQuestions) {
      if ((q.type === "single_choice" || q.type === "multiple_choice") && q.options.length < 2) {
        return res.status(400).json({
          success: false,
          message: `Câu hỏi "${q.title}" cần ít nhất 2 phương án trả lời`,
        });
      }
    }

    if (startDate && endDate && new Date(endDate) < new Date(startDate)) {
      return res.status(400).json({
        success: false,
        message: "Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu",
      });
    }

    existing.title = String(title).trim();
    existing.description = String(description || "").trim();
    existing.coverImage = String(coverImage || "").trim();
    existing.startDate = startDate ? new Date(startDate) : null;
    existing.endDate = endDate ? new Date(endDate) : null;
    existing.targetAudience = String(targetAudience || "Toàn thể người dân xã Đăk Pxi").trim();
    if (["draft", "active", "paused", "ended"].includes(status)) {
      existing.status = status;
    }
    existing.allowDuplicate = Boolean(allowDuplicate);
    existing.questions = cleanQuestions;

    await existing.save();

    return res.json({
      success: true,
      message: "Cập nhật khảo sát thành công",
      data: existing,
    });
  } catch (err) {
    console.error("Update survey error:", err);
    return res.status(500).json({ success: false, message: "Lỗi hệ thống khi cập nhật khảo sát" });
  }
};

// 6. PATCH /api/v1/surveys/admin/:id/status
exports.updateSurveyStatus = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Mã khảo sát không hợp lệ" });
    }
    const { status } = req.body || {};
    if (!["draft", "active", "paused", "ended"].includes(status)) {
      return res.status(400).json({ success: false, message: "Trạng thái khảo sát không hợp lệ" });
    }
    const updated = await Survey.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ success: false, message: "Không tìm thấy khảo sát" });
    }
    broadcastSync("surveys", "status", { id: updated._id, status: updated.status });
    await recordActivity({
      actorName: req.adminUser?.fullName || req.adminUser?.username,
      actorRole: req.adminUser?.role || "admin",
      action: "STATUS_CHANGE",
      entity: "surveys",
      targetTitle: updated.title,
      description: `Chuyển trạng thái khảo sát "${updated.title}" sang ${updated.status}`,
    });

    return res.json({
      success: true,
      message: "Cập nhật trạng thái thành công",
      data: updated,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Lỗi cập nhật trạng thái khảo sát" });
  }
};

// 7. POST /api/v1/surveys/admin/:id/duplicate
exports.duplicateSurvey = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Mã khảo sát không hợp lệ" });
    }
    const original = await Survey.findById(req.params.id).lean();
    if (!original) {
      return res.status(404).json({ success: false, message: "Không tìm thấy khảo sát gốc" });
    }

    const cloned = await Survey.create({
      title: `${original.title} (Bản sao)`,
      description: original.description,
      coverImage: original.coverImage,
      startDate: original.startDate,
      endDate: original.endDate,
      targetAudience: original.targetAudience,
      status: "draft",
      allowDuplicate: original.allowDuplicate,
      questions: (original.questions || []).map((q, idx) => ({
        ...q,
        questionId: `q_${Date.now()}_${idx}`,
        order: idx,
      })),
      responseCount: 0,
      createdBy: {
        username: req.adminUser?.username || "admin",
        fullName: req.adminUser?.fullName || "Quản trị viên",
        role: req.adminUser?.role || "admin",
      },
    });

    return res.status(201).json({
      success: true,
      message: "Đã sao chép khảo sát thành bản nháp mới",
      data: cloned,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Lỗi khi sao chép khảo sát" });
  }
};

// 8. DELETE /api/v1/surveys/admin/:id
exports.deleteSurvey = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Mã khảo sát không hợp lệ" });
    }
    const deleted = await Survey.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Không tìm thấy khảo sát cần xóa" });
    }
    await SurveyResponse.deleteMany({ surveyId: req.params.id });
    return res.json({
      success: true,
      message: "Đã xóa khảo sát và toàn bộ phản hồi liên quan",
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Lỗi khi xóa khảo sát" });
  }
};

// 9. GET /api/v1/surveys/admin/:id/analytics
exports.getSurveyAnalytics = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Mã khảo sát không hợp lệ" });
    }
    const survey = await Survey.findById(req.params.id).lean();
    if (!survey) {
      return res.status(404).json({ success: false, message: "Không tìm thấy khảo sát" });
    }

    const responses = await SurveyResponse.find({ surveyId: survey._id })
      .sort({ submittedAt: -1 })
      .select("-fingerprint")
      .lean();

    const totalResponses = responses.length;
    const totalAnswers = responses.reduce((sum, r) => sum + (r.answeredCount || 0), 0);
    const avgCompletionRate =
      totalResponses > 0
        ? Math.round(
            responses.reduce((sum, r) => sum + (r.completionRate || 0), 0) / totalResponses
          )
        : 0;

    // Aggregate statistics per question
    const questionStats = (survey.questions || []).map((q) => {
      const qAnswers = responses
        .map((r) => {
          const found = (r.answers || []).find((a) => a.questionId === q.questionId);
          return found ? { value: found.value, submittedAt: r.submittedAt, respondentName: r.respondentName } : null;
        })
        .filter((item) => item && isAnswerFilled(q.type, item.value));

      const stat = {
        questionId: q.questionId,
        title: q.title,
        type: q.type,
        required: q.required,
        answeredCount: qAnswers.length,
        chartData: [],
        averageScore: null,
        textResponses: [],
      };

      if (q.type === "single_choice" || q.type === "multiple_choice") {
        const counts = new Map();
        (q.options || []).forEach((opt) => counts.set(opt, 0));
        qAnswers.forEach((a) => {
          const vals = q.type === "multiple_choice" && Array.isArray(a.value) ? a.value : [a.value];
          vals.forEach((v) => {
            const key = String(v);
            counts.set(key, (counts.get(key) || 0) + 1);
          });
        });
        stat.chartData = Array.from(counts.entries()).map(([name, count]) => ({
          name,
          count,
          percent: qAnswers.length > 0 ? Math.round((count / qAnswers.length) * 100) : 0,
        }));
      } else if (q.type === "star_rating" || q.type === "scale_rating") {
        const min = q.type === "star_rating" ? 1 : q.scaleMin || 1;
        const max = q.type === "star_rating" ? 5 : q.scaleMax || 10;
        const counts = new Map();
        for (let i = min; i <= max; i++) counts.set(i, 0);
        let sumScore = 0;
        qAnswers.forEach((a) => {
          const num = Number(a.value);
          if (!Number.isNaN(num)) {
            sumScore += num;
            counts.set(num, (counts.get(num) || 0) + 1);
          }
        });
        stat.averageScore =
          qAnswers.length > 0 ? Number((sumScore / qAnswers.length).toFixed(2)) : 0;
        stat.chartData = Array.from(counts.entries()).map(([score, count]) => ({
          name: q.type === "star_rating" ? `${score} sao` : `${score} điểm`,
          count,
          percent: qAnswers.length > 0 ? Math.round((count / qAnswers.length) * 100) : 0,
        }));
      } else {
        stat.textResponses = qAnswers.slice(0, 50).map((a) => ({
          respondentName: a.respondentName || "Ẩn danh",
          value: String(a.value),
          submittedAt: a.submittedAt,
        }));
      }

      return stat;
    });

    return res.json({
      success: true,
      survey,
      summary: {
        totalResponses,
        totalAnswers,
        avgCompletionRate,
      },
      questionStats,
      responses,
    });
  } catch (err) {
    console.error("Survey analytics error:", err);
    return res.status(500).json({ success: false, message: "Lỗi tải thống kê khảo sát" });
  }
};

// ════════════════════════════════════════════════════════════════
// PUBLIC ENDPOINTS (FOR CITIZENS ON CLIENT-USER)
// ════════════════════════════════════════════════════════════════

// 10. GET /api/v1/surveys/public
exports.getPublicSurveys = async (req, res) => {
  try {
    const now = new Date();
    const surveys = await Survey.find({
      status: "active",
      $and: [
        { $or: [{ startDate: null }, { startDate: { $lte: now } }] },
        { $or: [{ endDate: null }, { endDate: { $gte: new Date(now.getTime() - 86400000) } }] },
      ],
    })
      .sort({ createdAt: -1 })
      .select("title description coverImage startDate endDate targetAudience responseCount questions createdAt");

    const publicList = surveys.map((s) => ({
      _id: s._id,
      title: s.title,
      description: s.description,
      coverImage: s.coverImage,
      startDate: s.startDate,
      endDate: s.endDate,
      targetAudience: s.targetAudience,
      responseCount: s.responseCount || 0,
      questionCount: Array.isArray(s.questions) ? s.questions.length : 0,
      createdAt: s.createdAt,
    }));

    return res.json({ success: true, data: publicList });
  } catch (err) {
    console.error("Get public surveys error:", err);
    return res.status(500).json({ success: false, message: "Không thể tải danh sách khảo sát" });
  }
};

// 11. GET /api/v1/surveys/public/:id
exports.getPublicSurveyById = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Mã khảo sát không hợp lệ" });
    }
    const survey = await Survey.findById(req.params.id).select(
      "title description coverImage startDate endDate targetAudience status allowDuplicate questions responseCount"
    );
    if (!survey || survey.status !== "active") {
      return res.status(404).json({
        success: false,
        message: "Khảo sát không tồn tại hoặc hiện không còn mở tiếp nhận",
      });
    }
    return res.json({ success: true, data: survey });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Lỗi tải nội dung khảo sát" });
  }
};

// 12. POST /api/v1/surveys/public/:id/responses
exports.submitPublicResponse = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Mã khảo sát không hợp lệ" });
    }
    const survey = await Survey.findById(req.params.id);
    if (!survey || survey.status !== "active") {
      return res.status(404).json({
        success: false,
        message: "Khảo sát không tồn tại hoặc đã tạm dừng/kết thúc",
      });
    }

    const now = new Date();
    if (survey.endDate && new Date(survey.endDate).getTime() + 86400000 < now.getTime()) {
      return res.status(400).json({
        success: false,
        message: "Khảo sát này đã hết thời hạn tiếp nhận phản hồi",
      });
    }

    const { answers: rawAnswers, respondentName, respondentVillage, clientToken } = req.body || {};

    if (!String(respondentName || "").trim()) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập Họ và tên người tham gia (thông tin bắt buộc).",
      });
    }

    if (!String(respondentVillage || "").trim()) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng chọn Thôn cư trú (thông tin bắt buộc).",
      });
    }

    const fingerprint = buildFingerprint(req, clientToken);

    // Chống gửi trùng theo chính sách khảo sát
    if (!survey.allowDuplicate) {
      const existed = await SurveyResponse.findOne({
        surveyId: survey._id,
        fingerprint,
      }).select("_id");
      if (existed) {
        return res.status(409).json({
          success: false,
          code: "DUPLICATE_SUBMISSION",
          message: "Bạn đã hoàn thành và gửi khảo sát này trước đó. Xin cảm ơn!",
        });
      }
    }

    const answerMap = new Map();
    if (Array.isArray(rawAnswers)) {
      rawAnswers.forEach((a) => {
        if (a && a.questionId) answerMap.set(String(a.questionId), a.value);
      });
    } else if (rawAnswers && typeof rawAnswers === "object") {
      Object.entries(rawAnswers).forEach(([k, v]) => answerMap.set(k, v));
    }

    const validatedAnswers = [];
    let answeredCount = 0;

    for (const q of survey.questions || []) {
      let val = answerMap.get(q.questionId);

      // Chuẩn hóa kiểu dữ liệu theo dạng câu hỏi
      if (q.type === "star_rating" || q.type === "scale_rating") {
        val = val === "" || val === null || val === undefined ? null : Number(val);
        if (val !== null) {
          const min = q.type === "star_rating" ? 1 : q.scaleMin || 1;
          const max = q.type === "star_rating" ? 5 : q.scaleMax || 10;
          if (Number.isNaN(val) || val < min || val > max) {
            return res.status(400).json({
              success: false,
              message: `Giá trị đánh giá của câu "${q.title}" không hợp lệ`,
            });
          }
        }
      } else if (q.type === "multiple_choice") {
        val = Array.isArray(val) ? val.map((x) => String(x)).filter(Boolean) : [];
      } else if (val !== null && val !== undefined) {
        val = String(val).trim().slice(0, 3000);
      } else {
        val = "";
      }

      const filled = isAnswerFilled(q.type, val);
      if (q.required && !filled) {
        return res.status(400).json({
          success: false,
          message: `Vui lòng trả lời câu hỏi bắt buộc: "${q.title}"`,
        });
      }
      if (filled) answeredCount++;

      validatedAnswers.push({
        questionId: q.questionId,
        questionType: q.type,
        value: val,
      });
    }

    const totalQuestions = (survey.questions || []).length;
    const completionRate =
      totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 100;

    await SurveyResponse.create({
      surveyId: survey._id,
      respondentName: String(respondentName || "").trim().slice(0, 120) || "Người tham gia ẩn danh",
      respondentVillage: String(respondentVillage || "").trim().slice(0, 120),
      fingerprint,
      answers: validatedAnswers,
      answeredCount,
      totalQuestions,
      completionRate,
      submittedAt: new Date(),
    });

    await Survey.findByIdAndUpdate(survey._id, { $inc: { responseCount: 1 } });

    broadcastSync("surveys", "response", { id: survey._id });
    await recordActivity({
      actorName: String(respondentName || "").trim() || "Người dân ẩn danh",
      actorRole: "user",
      action: "SUBMIT_SURVEY",
      entity: "surveys",
      targetTitle: survey.title,
      description: `Người dùng hoàn thành khảo sát "${survey.title}" (${completionRate}%)`,
    });

    return res.status(201).json({
      success: true,
      message: "Cảm ơn bạn đã tham gia! Phản hồi khảo sát đã được ghi nhận thành công.",
    });
  } catch (err) {
    console.error("Submit survey response error:", err);
    return res.status(500).json({
      success: false,
      message: "Có lỗi xảy ra khi gửi khảo sát. Vui lòng thử lại!",
    });
  }
};
