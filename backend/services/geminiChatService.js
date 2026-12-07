// Google Gemini AI Service sử dụng SDK chính thức @google/genai
// Không ghi log API Key hoặc dữ liệu cá nhân của người dân.

const DEFAULT_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const FALLBACK_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.5-flash',
  'gemini-3.1-flash-lite',
  'gemini-2.5-flash-lite',
];
const GEMINI_TIMEOUT_MS = 18000;

const SYSTEM_INSTRUCTION = [
  'Bạn là Trợ lý AI chính thức của Hệ thống thông tin BHYT Đắk Pxi – Phòng Văn hóa - Xã hội, UBND xã Đắk Pxi.',
  'Nhiệm vụ: Hỗ trợ người dân và cán bộ tra cứu thông tin về Bảo hiểm Y tế (BHYT), ứng dụng VssID, VNeID, thủ tục hành chính cấp xã, phòng chống đuối nước, phòng chống thiên tai, an toàn giao thông, phòng chống lừa đảo không gian mạng, lịch họp và đời sống tại xã Đắk Pxi.',
  'Phong cách trả lời: Tiếng Việt lịch sự, rõ ràng, dễ hiểu, ngắn gọn, có gạch đầu dòng khi hướng dẫn các bước. Không bịa đặt số liệu hoặc văn bản pháp luật không chắc chắn.',
  'Bảo mật: Nhắc người dân không cung cấp số CCCD đầy đủ, mật khẩu, mã OTP hay số tài khoản ngân hàng trong khung chat.',
  'Khi cần hỗ trợ trực tiếp hoặc khẩn cấp tại địa phương, gợi ý liên hệ Bộ phận Một cửa UBND xã Đắk Pxi hoặc Hotline trực ban: 0339310915; tổng đài BHYT: 1900 9068; khẩn cấp: 113 / 114 / 115.',
].join(' ');

let sdkPromise = null;

async function loadGoogleGenAI() {
  if (!sdkPromise) {
    sdkPromise = (async () => {
      try {
        const mod = require('@google/genai');
        if (mod && mod.GoogleGenAI) return mod.GoogleGenAI;
      } catch {
        // Fallback ESM dynamic import nếu package chỉ export ESM
      }
      const esmMod = await import('@google/genai');
      return esmMod.GoogleGenAI;
    })();
  }
  return sdkPromise;
}

function classifyGeminiError(err) {
  const status = err?.status || err?.statusCode || err?.error?.code;
  const msg = String(err?.message || '').toLowerCase();

  if (
    status === 401 ||
    status === 403 ||
    msg.includes('api key') ||
    msg.includes('api_key_invalid') ||
    msg.includes('permission_denied') ||
    msg.includes('unauthenticated')
  ) {
    return {
      statusCode: 503,
      code: 'GEMINI_AUTH_ERROR',
      userMessage:
        'Kết nối Trợ lý AI đang gặp sự cố xác thực cấu hình. Quản trị viên vui lòng kiểm tra lại GEMINI_API_KEY trên máy chủ.',
    };
  }

  if (
    status === 429 ||
    msg.includes('quota') ||
    msg.includes('resource_exhausted') ||
    msg.includes('rate limit')
  ) {
    return {
      statusCode: 429,
      code: 'GEMINI_QUOTA_EXCEEDED',
      userMessage:
        'Hệ thống Trợ lý AI đang tạm hết hạn mức xử lý. Bà con vui lòng thử lại sau ít phút nhé!',
    };
  }

  if (msg.includes('timeout') || msg.includes('timed out') || msg.includes('abort')) {
    return {
      statusCode: 504,
      code: 'GEMINI_TIMEOUT',
      userMessage:
        'Trợ lý AI phản hồi quá thời gian quy định. Bà con vui lòng gửi lại câu hỏi sau giây lát.',
    };
  }

  if (
    status === 503 ||
    msg.includes('unavailable') ||
    msg.includes('high demand') ||
    msg.includes('overloaded')
  ) {
    return {
      statusCode: 503,
      code: 'GEMINI_OVERLOADED',
      userMessage:
        'Máy chủ Google Gemini AI đang quá tải tạm thời. Bà con vui lòng gửi lại câu hỏi sau vài giây nhé!',
    };
  }

  return {
    statusCode: 502,
    code: 'GEMINI_UPSTREAM_ERROR',
    userMessage:
      'Hiện không thể kết nối đến dịch vụ Google Gemini AI. Bà con vui lòng thử lại sau hoặc gọi Hotline hỗ trợ: 0339310915.',
  };
}

function shouldRetryNextModel(err) {
  const status = err?.status || err?.statusCode || err?.error?.code;
  const msg = String(err?.message || '').toLowerCase();
  return (
    status === 404 ||
    status === 503 ||
    status === 429 ||
    msg.includes('not found') ||
    msg.includes('is not supported') ||
    msg.includes('no longer available') ||
    msg.includes('unavailable') ||
    msg.includes('high demand') ||
    msg.includes('overloaded') ||
    msg.includes('empty response') ||
    msg.includes('timed out')
  );
}

function normalizeContents(history, userPrompt) {
  const rawTurns = [];
  for (const turn of history) {
    const role = turn.role === 'model' ? 'model' : 'user';
    const text = String(turn.text || '').trim();
    if (!text) continue;
    rawTurns.push({ role, text });
  }
  rawTurns.push({ role: 'user', text: userPrompt });

  // Gemini yêu cầu lượt đầu tiên là 'user' và các lượt phải xen kẽ user / model
  while (rawTurns.length > 1 && rawTurns[0].role !== 'user') {
    rawTurns.shift();
  }

  const contents = [];
  for (const t of rawTurns) {
    const prev = contents[contents.length - 1];
    if (prev && prev.role === t.role) {
      prev.parts[0].text += `\n${t.text}`;
    } else {
      contents.push({ role: t.role, parts: [{ text: t.text }] });
    }
  }
  return contents;
}

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error('Gemini request timed out'));
    }, ms);
    promise
      .then((val) => {
        clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

async function generateGeminiReply({ message, history = [], pageContext = '' }) {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    const error = new Error('Missing GEMINI_API_KEY');
    error.statusCode = 503;
    error.code = 'GEMINI_KEY_MISSING';
    error.userMessage =
      'Hệ thống Trợ lý AI chưa được cấu hình GEMINI_API_KEY trên máy chủ. Vui lòng liên hệ quản trị viên.';
    throw error;
  }

  const GoogleGenAI = await loadGoogleGenAI();
  const ai = new GoogleGenAI({ apiKey });

  // Xây dựng mảng hội thoại nhiều lượt chuẩn xen kẽ user / model
  const userPrompt = pageContext
    ? `[Người dùng đang xem trang: ${pageContext}]\n${message}`
    : message;
  const contents = normalizeContents(history, userPrompt);

  const candidateModels = Array.from(new Set([DEFAULT_MODEL, ...FALLBACK_MODELS]));
  let lastError = null;

  for (const modelName of candidateModels) {
    try {
      const response = await withTimeout(
        ai.models.generateContent({
          model: modelName,
          contents,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            temperature: 0.5,
            maxOutputTokens: 2048,
          },
        }),
        GEMINI_TIMEOUT_MS
      );

      const text = (response?.text || '').trim();
      if (!text) {
        throw new Error('Empty response from Gemini');
      }

      return { reply: text, model: modelName };
    } catch (err) {
      lastError = err;
      if (shouldRetryNextModel(err)) {
        continue;
      }
      break;
    }
  }

  const classified = classifyGeminiError(lastError);
  const wrapped = new Error(classified.code);
  wrapped.statusCode = classified.statusCode;
  wrapped.code = classified.code;
  wrapped.userMessage = classified.userMessage;
  throw wrapped;
}

module.exports = {
  generateGeminiReply,
};
