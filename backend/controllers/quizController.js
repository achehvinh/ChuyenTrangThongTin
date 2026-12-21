const QuizResult = require("../models/QuizResult");
const QuizQuestion = require("../models/QuizQuestion");
const { broadcastSync } = require("../services/syncBus");

const DEFAULT_QUESTIONS = [
  {
    order: 1,
    emoji: "🆘",
    topic: "Kỹ năng kêu cứu",
    question: "Khi thấy bạn bị rơi xuống ao, hồ và đang đuối nước, điều đầu tiên em nên làm là gì?",
    options: [
      "Nhảy ngay xuống nước để kéo bạn lên",
      "Hét thật to gọi người lớn đến cứu giúp",
      "Bỏ chạy đi chỗ khác vì sợ hãi",
      "Đứng xem và quay video điện thoại",
    ],
    correct: 1,
    explain:
      "Tuyệt đối KHÔNG tự ý nhảy xuống nước cứu bạn khi em chưa có kỹ năng cứu hộ chuyên nghiệp. Hãy hét thật to để gọi người lớn xung quanh đến giúp ngay lập tức nhé!",
    active: true,
  },
  {
    order: 2,
    emoji: "🚑",
    topic: "Số điện thoại khẩn cấp",
    question: "Số điện thoại khẩn cấp nào dùng để gọi Cấp cứu Y tế tại Việt Nam?",
    options: ["113", "114", "115", "116"],
    correct: 2,
    explain: "115 là số điện thoại khẩn cấp gọi Cấp cứu Y tế để giúp cấp cứu nạn nhân đuối nước kịp thời.",
    active: true,
  },
  {
    order: 3,
    emoji: "🦺",
    topic: "Trang bị an toàn",
    question: "Trước khi bước xuống tàu, thuyền, bè hoặc chơi đùa gần sông nước, em cần làm gì?",
    options: [
      "Mặc áo phao bảo hộ đúng quy cách",
      "Mang theo điện thoại thông minh",
      "Đội mũ bảo hiểm bảo vệ đầu",
      "Không cần chuẩn bị gì cả",
    ],
    correct: 0,
    explain: "Mặc áo phao giúp cơ thể bé luôn nổi trên mặt nước và bảo vệ an toàn nếu chẳng may trượt chân ngã xuống nước.",
    active: true,
  },
  {
    order: 4,
    emoji: "👀",
    topic: "Nhận biết nguy hiểm",
    question: "Dấu hiệu nào sau đây cho thấy một người đang bị đuối nước thực tế?",
    options: [
      "Vẫy tay chào lớn và cười nói vui vẻ",
      "Bơi rất nhanh về phía bờ cát",
      "Đầu chìm dập dềnh sát mặt nước, mắt đờ đẫn, miệng ngậm nước không kêu cứu được",
      "Hát to dưới nước để thu hút sự chú ý",
    ],
    correct: 2,
    explain:
      "Người đuối nước thực tế thường miệng chìm dập dềnh sát mặt nước, mắt lờ đờ, không thể hét lên kêu cứu và hai tay quạt yếu ớt trên mặt nước.",
    active: true,
  },
  {
    order: 5,
    emoji: "🛟",
    topic: "Cứu hộ gián tiếp",
    question: "Khi muốn cứu bạn đuối nước từ trên bờ, em nên chọn dùng vật dụng trung gian nào?",
    options: [
      "Nhảy xuống nắm tay bạn kéo lên",
      "Ném phao, đưa sào tre, cành cây hoặc ném dây thừng để bạn bám vào",
      "Chờ bạn chìm hẳn rồi mới cứu",
      "Không làm gì cả",
    ],
    correct: 1,
    explain:
      "Hãy đứng trên bờ thật vững chãi, đưa sào tre, cành cây dài hoặc ném phao, dây thừng cho bạn bám vào rồi kéo bạn vào bờ an toàn.",
    active: true,
  },
  {
    order: 6,
    emoji: "🏞️",
    topic: "Phòng tránh đuối nước",
    question: "Em có nên tự ý đi tắm sông, suối, ao, hồ một mình vào buổi trưa hoặc ngày nắng nóng không?",
    options: [
      "Có, nếu em tự tin mình bơi rất giỏi",
      "Có, đi tắm một mình cho tự do thoải mái",
      "Không, luôn phải có người lớn biết bơi đi cùng giám sát",
      "Có, nếu rủ thêm bạn nhỏ đi cùng",
    ],
    correct: 2,
    explain:
      "Tuyệt đối không được tự ý tắm sông, suối, ao, hồ một mình hoặc chỉ rủ bạn nhỏ đi cùng. Luôn luôn phải có người lớn biết bơi đi kèm trông coi nhé.",
    active: true,
  },
  {
    order: 7,
    emoji: "🌊",
    topic: "Kỹ năng tự nổi",
    question: "Nếu chẳng may em bị rơi xuống nước và không biết bơi, em nên làm gì để tự cứu mình?",
    options: [
      "Hoảng loạn, vẫy vùng thật mạnh và khóc lóc",
      "Bình tĩnh nín thở, ngửa đầu ra sau, dang rộng hai tay hai chân để cơ thể tự nổi (thả nổi ngửa)",
      "Cố gắng bơi thật nhanh dù không biết bơi",
      "Buông xuôi không hành động gì cả",
    ],
    correct: 1,
    explain: "Hãy cố gắng giữ bình tĩnh, ngửa cổ ra sau, nín thở và hít thở nhẹ nhàng khi miệng nổi trên mặt nước (gọi là thả nổi ngửa) để chờ người đến cứu.",
    active: true,
  },
  {
    order: 8,
    emoji: "🏊",
    topic: "An toàn bể bơi",
    question: "Khi đi chơi ở bể bơi công cộng, bé nên bơi ở khu vực nào để được an toàn nhất?",
    options: [
      "Khu vực dành riêng cho trẻ em có độ sâu phù hợp và có nhân viên cứu hộ giám sát",
      "Khu vực nước sâu dành cho người lớn để thể hiện bản thân",
      "Bơi ở bất kỳ khu vực nào bé thích",
      "Khu vực máng trượt nước cảm giác mạnh mà không có người lớn đi cùng",
    ],
    correct: 0,
    explain: "Bé luôn nhớ chỉ bơi ở bể bơi dành cho trẻ em có mực nước thấp và có ba mẹ hoặc nhân viên cứu hộ túc trực gần bên.",
    active: true,
  },
  {
    order: 9,
    emoji: "🍚",
    topic: "Sức khỏe khi bơi",
    question: "Sau khi vừa ăn cơm no xong, bé có nên nhảy ngay xuống nước để bơi lội không?",
    options: [
      "Có, nhảy xuống bơi ngay cho mát và dễ tiêu hóa",
      "Không, nên nghỉ ngơi ít nhất 30-45 phút để tránh bị chuột rút (vọp bẻ) và đau bụng",
      "Vừa bơi vừa ăn tiếp cho vui",
      "Chỉ xuống nước nghịch một lúc rồi lên ăn tiếp",
    ],
    correct: 1,
    explain: "Khi ăn no bơi ngay dễ gây đau bụng, co thắt dạ dày và chuột rút (vọp bẻ) rất nguy hiểm. Bé cần nghỉ ngơi 30-45 phút trước khi xuống bơi nhé.",
    active: true,
  },
  {
    order: 10,
    emoji: "⚠️",
    topic: "Biển báo nguy hiểm",
    question: "Khi đi dạo bờ sông, hồ mà thấy biển báo 'CẢNH BÁO: NƯỚC SÂU NGUY HIỂM', bé nên làm gì?",
    options: [
      "Lờ biển báo đi và xuống sát mép nước chơi",
      "Rủ bạn bè lại gần xem nước sâu thế nào",
      "Tuyệt đối tránh xa khu vực đó và tìm chỗ an toàn khác để chơi",
      "Ném đất đá xuống sông để nghịch nước",
    ],
    correct: 2,
    explain: "Biển báo nguy hiểm giúp chúng ta phòng tránh tai nạn. Bé tuyệt đối không được chơi đùa gần những nơi có đặt biển cảnh báo nước sâu này nhé!",
    active: true,
  },
];

let defaultSeededChecked = false;
async function ensureDefaultQuestionsSeeded() {
  if (defaultSeededChecked) return;
  const count = await QuizQuestion.countDocuments();
  if (count === 0) {
    await QuizQuestion.insertMany(DEFAULT_QUESTIONS);
  }
  defaultSeededChecked = true;
}

// =========================================================================
// PHẦN 1: QUẢN LÝ NGÂN HÀNG CÂU HỎI QUIZ (THÊM / SỬA / XÓA)
// =========================================================================

// @desc    Lấy danh sách câu hỏi Quiz
// @route   GET /api/v1/quiz/questions
exports.getQuizQuestions = async (req, res, next) => {
  try {
    await ensureDefaultQuestionsSeeded();
    const { active, search } = req.query;
    const query = {};
    if (active === "true") query.active = true;
    if (active === "false") query.active = false;
    if (search && search.trim() !== "") {
      query.$or = [
        { question: { $regex: search.trim(), $options: "i" } },
        { topic: { $regex: search.trim(), $options: "i" } },
      ];
    }

    const questions = await QuizQuestion.find(query).sort({ order: 1, createdAt: 1 });
    res.status(200).json({
      success: true,
      count: questions.length,
      data: questions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Thêm câu hỏi Quiz mới
// @route   POST /api/v1/quiz/questions
exports.createQuizQuestion = async (req, res, next) => {
  try {
    const { question, options, correct, explain, topic, emoji, order, active } = req.body;

    if (!question || !question.trim()) {
      return res.status(400).json({ success: false, message: "Nội dung câu hỏi không được để trống" });
    }
    const cleanOptions = Array.isArray(options)
      ? options.map((o) => String(o || "").trim()).filter(Boolean)
      : [];
    if (cleanOptions.length < 2 || cleanOptions.length > 4) {
      return res.status(400).json({ success: false, message: "Vui lòng nhập từ 2 đến 4 đáp án hợp lệ" });
    }

    const correctIdx = Number(correct);
    if (Number.isNaN(correctIdx) || correctIdx < 0 || correctIdx >= cleanOptions.length) {
      return res.status(400).json({ success: false, message: "Đáp án đúng không hợp lệ" });
    }

    const nextOrder = Number(order) || (await QuizQuestion.countDocuments()) + 1;

    const created = await QuizQuestion.create({
      question: question.trim(),
      options: cleanOptions,
      correct: correctIdx,
      explain: String(explain || "").trim(),
      topic: String(topic || "An toàn nguồn nước").trim(),
      emoji: String(emoji || "🌊").trim(),
      order: nextOrder,
      active: typeof active === "boolean" ? active : true,
    });

    broadcastSync("quiz", "create_question", { id: created._id });

    res.status(201).json({
      success: true,
      message: "Thêm câu hỏi thành công",
      data: created,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cập nhật câu hỏi Quiz
// @route   PUT /api/v1/quiz/questions/:id
exports.updateQuizQuestion = async (req, res, next) => {
  try {
    const { question, options, correct, explain, topic, emoji, order, active } = req.body;
    const existing = await QuizQuestion.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: "Không tìm thấy câu hỏi" });
    }

    if (question !== undefined) {
      if (!String(question).trim()) {
        return res.status(400).json({ success: false, message: "Nội dung câu hỏi không được để trống" });
      }
      existing.question = String(question).trim();
    }

    if (options !== undefined) {
      const cleanOptions = Array.isArray(options)
        ? options.map((o) => String(o || "").trim()).filter(Boolean)
        : [];
      if (cleanOptions.length < 2 || cleanOptions.length > 4) {
        return res.status(400).json({ success: false, message: "Vui lòng nhập từ 2 đến 4 đáp án hợp lệ" });
      }
      existing.options = cleanOptions;
    }

    if (correct !== undefined) {
      const correctIdx = Number(correct);
      if (Number.isNaN(correctIdx) || correctIdx < 0 || correctIdx >= existing.options.length) {
        return res.status(400).json({ success: false, message: "Đáp án đúng không hợp lệ" });
      }
      existing.correct = correctIdx;
    }

    if (explain !== undefined) existing.explain = String(explain).trim();
    if (topic !== undefined) existing.topic = String(topic).trim() || "An toàn nguồn nước";
    if (emoji !== undefined) existing.emoji = String(emoji).trim() || "🌊";
    if (order !== undefined && !Number.isNaN(Number(order))) existing.order = Number(order);
    if (typeof active === "boolean") existing.active = active;

    await existing.save();
    broadcastSync("quiz", "update_question", { id: existing._id });

    res.status(200).json({
      success: true,
      message: "Cập nhật câu hỏi thành công",
      data: existing,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Xóa câu hỏi Quiz
// @route   DELETE /api/v1/quiz/questions/:id
exports.deleteQuizQuestion = async (req, res, next) => {
  try {
    const deleted = await QuizQuestion.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Không tìm thấy câu hỏi" });
    }
    broadcastSync("quiz", "delete_question", { id: req.params.id });
    res.status(200).json({
      success: true,
      message: "Đã xóa câu hỏi thành công",
    });
  } catch (error) {
    next(error);
  }
};

// =========================================================================
// PHẦN 2: QUẢN LÝ KẾT QUẢ & THÀNH TÍCH CUỘC THI (THÊM / SỬA / XÓA)
// =========================================================================

// @desc    Lưu kết quả lượt chơi quiz (User nộp bài hoặc Admin thêm thủ công)
// @route   POST /api/v1/quiz/submit & POST /api/v1/quiz/results
exports.submitQuizResult = async (req, res, next) => {
  try {
    const { playerName, score, totalQuestions = 10, passed, details } = req.body;

    if (!playerName || playerName.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Họ và tên người chơi không được để trống",
      });
    }

    const total = Math.max(1, Number(totalQuestions) || 10);
    const numScore = Math.max(0, Math.min(total, Number(score) || 0));
    const isPassed = typeof passed === "boolean" ? passed : numScore / total >= 0.8;

    const quizResult = await QuizResult.create({
      playerName: playerName.trim(),
      score: numScore,
      totalQuestions: total,
      passed: isPassed,
      details: Array.isArray(details) ? details : [],
    });

    broadcastSync("quiz", "submit_result", { id: quizResult._id });

    res.status(201).json({
      success: true,
      message: "Lưu kết quả lượt chơi thành công",
      data: quizResult,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Lấy danh sách tất cả các lượt chơi
// @route   GET /api/v1/quiz/results
exports.getAllQuizResults = async (req, res, next) => {
  try {
    const { search } = req.query;

    let query = {};
    if (search && search.trim() !== "") {
      query.playerName = { $regex: search.trim(), $options: "i" };
    }

    const results = await QuizResult.find(query).sort({ createdAt: -1 });

    const totalParticipants = results.length;
    const passedCount = results.filter((r) => r.passed).length;
    const passRate = totalParticipants > 0 ? ((passedCount / totalParticipants) * 100).toFixed(1) : 0;
    const averageScore =
      totalParticipants > 0
        ? (results.reduce((acc, cur) => acc + cur.score, 0) / totalParticipants).toFixed(1)
        : 0;

    res.status(200).json({
      success: true,
      count: totalParticipants,
      stats: {
        totalParticipants,
        passedCount,
        failedCount: totalParticipants - passedCount,
        passRate: Number(passRate),
        averageScore: Number(averageScore),
      },
      data: results,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cập nhật kết quả lượt chơi (Admin sửa)
// @route   PUT /api/v1/quiz/results/:id
exports.updateQuizResult = async (req, res, next) => {
  try {
    const { playerName, score, totalQuestions, passed } = req.body;
    const existing = await QuizResult.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy dữ liệu lượt chơi",
      });
    }

    if (playerName !== undefined) {
      if (!String(playerName).trim()) {
        return res.status(400).json({ success: false, message: "Họ và tên không được để trống" });
      }
      existing.playerName = String(playerName).trim();
    }

    const nextTotal =
      totalQuestions !== undefined ? Math.max(1, Number(totalQuestions) || 10) : existing.totalQuestions || 10;
    const nextScore =
      score !== undefined ? Math.max(0, Math.min(nextTotal, Number(score) || 0)) : existing.score;

    existing.totalQuestions = nextTotal;
    existing.score = nextScore;
    existing.passed = typeof passed === "boolean" ? passed : nextScore / nextTotal >= 0.8;

    await existing.save();
    broadcastSync("quiz", "update_result", { id: existing._id });

    res.status(200).json({
      success: true,
      message: "Cập nhật kết quả thành công",
      data: existing,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Xóa 1 lượt chơi theo ID
// @route   DELETE /api/v1/quiz/results/:id
exports.deleteQuizResult = async (req, res, next) => {
  try {
    const result = await QuizResult.findByIdAndDelete(req.params.id);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy dữ liệu lượt chơi",
      });
    }

    broadcastSync("quiz", "delete_result", { id: req.params.id });

    res.status(200).json({
      success: true,
      message: "Đã xóa lượt chơi thành công",
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Xóa tất cả kết quả lượt chơi
// @route   DELETE /api/v1/quiz/results
exports.clearAllQuizResults = async (req, res, next) => {
  try {
    await QuizResult.deleteMany({});
    broadcastSync("quiz", "clear_results");
    res.status(200).json({
      success: true,
      message: "Đã xóa toàn bộ danh sách kết quả cuộc thi",
    });
  } catch (error) {
    next(error);
  }
};
