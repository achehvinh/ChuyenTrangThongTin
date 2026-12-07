const { generateGeminiReply } = require('../services/geminiChatService');

const MAX_MESSAGE_LENGTH = 1500;
const MAX_HISTORY_TURNS = 12;
const MAX_HISTORY_TEXT_LENGTH = 1500;
const MAX_CONTEXT_LENGTH = 160;

function sanitizeHistory(rawHistory) {
  if (!Array.isArray(rawHistory)) return [];

  const cleaned = [];
  for (const item of rawHistory) {
    if (!item || typeof item !== 'object') continue;
    const role = item.role === 'model' || item.sender === 'ai' ? 'model' : 'user';
    const text = typeof item.text === 'string' ? item.text.trim() : '';
    if (!text) continue;
    cleaned.push({
      role,
      text: text.slice(0, MAX_HISTORY_TEXT_LENGTH),
    });
  }

  // Chỉ giữ tối đa MAX_HISTORY_TURNS lượt gần nhất để tối ưu ngữ cảnh & chi phí token
  return cleaned.slice(-MAX_HISTORY_TURNS);
}

exports.getChatResponse = async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const rawMessage = typeof body.message === 'string' ? body.message.trim() : '';

    if (!rawMessage) {
      return res.status(400).json({
        success: false,
        code: 'EMPTY_MESSAGE',
        reply: 'Vui lòng nhập nội dung câu hỏi trước khi gửi.',
      });
    }

    if (rawMessage.length > MAX_MESSAGE_LENGTH) {
      return res.status(400).json({
        success: false,
        code: 'MESSAGE_TOO_LONG',
        reply: `Câu hỏi vượt quá giới hạn ${MAX_MESSAGE_LENGTH} ký tự. Bà con vui lòng rút gọn câu hỏi nhé!`,
      });
    }

    if (body.history !== undefined && !Array.isArray(body.history)) {
      return res.status(400).json({
        success: false,
        code: 'INVALID_HISTORY',
        reply: 'Định dạng lịch sử hội thoại không hợp lệ.',
      });
    }

    const history = sanitizeHistory(body.history);
    const pageContext =
      typeof body.context === 'string'
        ? body.context.trim().slice(0, MAX_CONTEXT_LENGTH)
        : '';

    const { reply, model } = await generateGeminiReply({
      message: rawMessage,
      history,
      pageContext,
    });

    return res.status(200).json({
      success: true,
      reply,
      model,
    });
  } catch (error) {
    // Tuyệt đối không log API Key hay dữ liệu cá nhân của người dùng
    const statusCode = error?.statusCode || 500;
    const code = error?.code || 'CHAT_INTERNAL_ERROR';
    const userMessage =
      error?.userMessage ||
      'Hệ thống Trợ lý AI tạm thời bận. Bà con vui lòng thử lại sau giây lát!';

    console.error(`[ChatAPI] Error ${statusCode} (${code})`);

    return res.status(statusCode).json({
      success: false,
      code,
      reply: userMessage,
    });
  }
};
