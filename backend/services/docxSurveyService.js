const zlib = require("zlib");
const crypto = require("crypto");

const DEFAULT_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash-lite";
const FALLBACK_MODELS = [
  "gemini-2.5-flash-lite",
  "gemini-2.5-flash",
  "gemini-2.0-flash",
  "gemini-3.5-flash-lite",
];

const VALID_TYPES = new Set([
  "single_choice",
  "multiple_choice",
  "short_text",
  "long_text",
  "star_rating",
  "scale_rating",
  "date",
]);

let sdkPromise = null;
async function loadGoogleGenAI() {
  if (!sdkPromise) {
    sdkPromise = (async () => {
      try {
        const mod = require("@google/genai");
        if (mod && mod.GoogleGenAI) return mod.GoogleGenAI;
      } catch {
        // fallback ESM
      }
      const esmMod = await import("@google/genai");
      return esmMod.GoogleGenAI;
    })();
  }
  return sdkPromise;
}

function decodeXmlEntities(str = "") {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
}

/**
 * Trích xuất văn bản thuần từ file .docx (ZIP chứa word/document.xml) bằng zlib có sẵn của Node.js
 * Không cần thư viện ngoài, hoạt động ổn định cả Windows Local lẫn Vercel Serverless.
 */
function extractTextFromDocxBuffer(buffer, fileName = "") {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw new Error("Tệp tải lên rỗng hoặc không hợp lệ.");
  }

  // Hỗ trợ thêm file .txt thuần
  if (String(fileName).toLowerCase().endsWith(".txt") || buffer.slice(0, 2).toString() !== "PK") {
    const plain = buffer.toString("utf8").replace(/\r\n/g, "\n").trim();
    if (!plain) throw new Error("Không đọc được nội dung văn bản từ tệp.");
    return plain;
  }

  // Tìm End of Central Directory (EOCD) signature: 0x06054b50
  let eocdOffset = -1;
  const minOffset = Math.max(0, buffer.length - 65557);
  for (let i = buffer.length - 22; i >= minOffset; i--) {
    if (buffer.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new Error("File Word (.docx) không đúng định dạng chuẩn. Hãy lưu file ở dạng .docx (Word 2007 trở lên).");
  }

  const cdSize = buffer.readUInt32LE(eocdOffset + 12);
  const cdOffset = buffer.readUInt32LE(eocdOffset + 16);

  let xmlContent = "";
  let pos = cdOffset;
  const cdEnd = Math.min(buffer.length, cdOffset + cdSize);

  while (pos + 46 <= cdEnd) {
    if (buffer.readUInt32LE(pos) !== 0x02014b50) break;

    const compressionMethod = buffer.readUInt16LE(pos + 10);
    const compressedSize = buffer.readUInt32LE(pos + 20);
    const nameLen = buffer.readUInt16LE(pos + 28);
    const extraLen = buffer.readUInt16LE(pos + 30);
    const commentLen = buffer.readUInt16LE(pos + 32);
    const localHeaderOffset = buffer.readUInt32LE(pos + 42);

    const entryName = buffer.slice(pos + 46, pos + 46 + nameLen).toString("utf8");
    pos += 46 + nameLen + extraLen + commentLen;

    if (entryName === "word/document.xml") {
      if (localHeaderOffset + 30 > buffer.length) break;
      const localNameLen = buffer.readUInt16LE(localHeaderOffset + 26);
      const localExtraLen = buffer.readUInt16LE(localHeaderOffset + 28);
      const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
      const compressedData = buffer.slice(dataStart, dataStart + compressedSize);

      if (compressionMethod === 0) {
        xmlContent = compressedData.toString("utf8");
      } else if (compressionMethod === 8) {
        xmlContent = zlib.inflateRawSync(compressedData).toString("utf8");
      } else {
        throw new Error("Định dạng nén trong file .docx không được hỗ trợ.");
      }
      break;
    }
  }

  if (!xmlContent) {
    throw new Error("Không tìm thấy nội dung văn bản trong file Word (.docx).");
  }

  const extracted = decodeXmlEntities(
    xmlContent
      .replace(/<w14:checkbox>[\s\S]*?<\/w14:checkbox>/g, " ☐ ")
      .replace(/<w:checkBox[^>]*\/>/g, " ☐ ")
      .replace(/<w:sym[^>]*\/>/g, " ☐ ")
      .replace(/<w:tab\/>/g, " | ")
      .replace(/<w:br[^>]*\/>/g, "\n")
      .replace(/<\/w:tc>/g, " | ")
      .replace(/<\/w:tr>/g, "\n")
      .replace(/<\/w:p>/g, "\n")
      .replace(/<[^>]+>/g, "")
  )
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  if (!extracted) {
    throw new Error("File Word không chứa nội dung chữ (có thể file chỉ chứa ảnh scan).");
  }

  return extracted;
}

function sanitizeDraft(raw, fallbackTitle) {
  const title = String(raw?.title || fallbackTitle || "Khảo sát trực tuyến mới").trim().slice(0, 200);
  const description = String(raw?.description || "").trim().slice(0, 1200);
  const targetAudience = String(raw?.targetAudience || "Toàn thể nhân dân xã Đăk Pxi").trim().slice(0, 200);

  const rawQuestions = Array.isArray(raw?.questions) ? raw.questions : [];
  const questions = rawQuestions
    .filter((q) => q && String(q.title || "").trim())
    .slice(0, 40)
    .map((q, idx) => {
      const type = VALID_TYPES.has(q.type) ? q.type : "single_choice";
      const needsOptions = type === "single_choice" || type === "multiple_choice";
      let options = Array.isArray(q.options)
        ? q.options.map((o) => String(o || "").trim()).filter(Boolean)
        : [];
      if (needsOptions && options.length < 2) {
        options = ["Rất hài lòng", "Hài lòng", "Bình thường", "Chưa hài lòng"];
      }
      return {
        questionId: `q_${crypto.randomBytes(4).toString("hex")}_${idx + 1}`,
        type,
        title: String(q.title).trim(),
        description: String(q.description || "").trim(),
        options: needsOptions ? options : [],
        required: q.required !== false,
        order: idx,
        scaleMin: Number.isFinite(Number(q.scaleMin)) ? Number(q.scaleMin) : 1,
        scaleMax: Number.isFinite(Number(q.scaleMax)) ? Number(q.scaleMax) : 5,
        scaleMinLabel: String(q.scaleMinLabel || "Rất không hài lòng").trim(),
        scaleMaxLabel: String(q.scaleMaxLabel || "Rất hài lòng").trim(),
      };
    });

  if (questions.length === 0) {
    throw new Error("AI chưa tách được câu hỏi nào từ file Word. Hãy thử file có nội dung rõ ràng hơn.");
  }

  return {
    title,
    description,
    targetAudience,
    allowDuplicate: false,
    questions,
  };
}

function parseJsonFromAi(text = "") {
  const cleaned = String(text)
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error("AI trả về định dạng JSON chưa hợp lệ, vui lòng thử lại.");
  }
}

function splitOptionsFromLine(line = "") {
  const cleaned = String(line || "").trim();
  if (!cleaned) return [];

  // Tách theo ký hiệu ô vuông checkbox (☐, □, ☑, ☒, ❍, ❑, ❏) hoặc cột bảng "|"
  if (/[☐□☑☒❍❑❏]/.test(cleaned)) {
    return cleaned
      .split(/[☐□☑☒❍❑❏|]+/)
      .map((s) => s.replace(/^[\s\-•–—.]+|[\s|]+$/g, "").trim())
      .filter((s) => s.length > 0 && !/^[._…\-\s]+$/.test(s));
  }

  // Tách theo A. / B. / C. / D. trên cùng 1 dòng
  if (/(?:^|\s|\|)[A-H][.)]\s+/.test(cleaned)) {
    return cleaned
      .split(/(?:^|\s|\|)(?=[A-H][.)]\s+)/)
      .map((s) => s.replace(/^[A-H][.)]\s+/, "").replace(/\|/g, "").trim())
      .filter(Boolean);
  }

  // Tách theo cột bảng "|"
  if (cleaned.includes("|")) {
    return cleaned
      .split("|")
      .map((s) => s.replace(/^[\s\-•–—]+/, "").trim())
      .filter((s) => s.length > 0 && !/^[._…\-\s]+$/.test(s));
  }

  // Dòng gạch đầu dòng (- / •)
  if (/^[\-•*–—]\s+/.test(cleaned)) {
    const item = cleaned.replace(/^[\-•*–—]\s+/, "").trim();
    return item ? [item] : [];
  }

  return [];
}

/**
 * Bộ phân tích cục bộ thông minh cho phiếu khảo sát tiếng Việt từ file Word
 * Dùng làm fallback khi Gemini AI gặp lỗi/timeout/quota để luôn tách được câu hỏi chuẩn xác.
 */
function parseSurveyLocallyFromText(text = "", fileName = "") {
  const lines = String(text || "")
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter((l) => l.length > 0);

  const headerLines = [];
  const questions = [];
  let current = null;

  const isClosingLine = (l) =>
    /^(xin\s+)?(trân\s+trọng\s+)?cảm\s+ơn|^hết$|^\d{1,2}$/i.test(l.replace(/[!.]+$/, "").trim());

  const pushCurrent = () => {
    if (!current) return;
    const uniqueOpts = Array.from(new Set(current.options.filter(Boolean)));
    let type = current.type || "single_choice";
    if (uniqueOpts.length >= 2) {
      type = /nhiều\s+lựa\s+chọn|chọn\s+nhiều|các\s+hình\s+thức|những\s+hình\s+thức/i.test(current.title)
        ? "multiple_choice"
        : "single_choice";
    } else if (current.hasDots || /đề\s+xuất|góp\s+ý|ý\s+kiến|nhận\s+xét|kiến\s+nghị/i.test(current.title)) {
      type = "long_text";
    } else {
      type = "short_text";
    }

    questions.push({
      type,
      title: current.title,
      description: "",
      options: type === "single_choice" || type === "multiple_choice" ? uniqueOpts : [],
      required: true,
    });
    current = null;
  };

  for (const line of lines) {
    if (isClosingLine(line)) continue;

    // 1. Dòng câu hỏi đánh số: "Câu 1. ..." / "Câu 2: ..." / "1. ..."
    const qMatch =
      line.match(/^(?:câu|bài)\s*\d+\s*[.:)\-]\s*(.+)$/i) ||
      line.match(/^\d{1,2}\s*[.)]\s+(.+)$/);
    if (qMatch) {
      pushCurrent();
      current = { title: qMatch[1].trim(), options: [], hasDots: false };
      continue;
    }

    // 2. Dòng thông tin kèm ô chọn cùng dòng: "Độ tuổi: ☐ Dưới 18 ☐ 18 – 35 ..." / "Giới tính: ☐ Nam ☐ Nữ"
    const inlineMatch = line.match(/^([^:]{2,60}):\s*(.+)$/);
    if (inlineMatch && /[☐□☑☒❍❑❏]/.test(inlineMatch[2])) {
      const opts = splitOptionsFromLine(inlineMatch[2]);
      if (opts.length >= 2) {
        pushCurrent();
        questions.push({
          type: "single_choice",
          title: inlineMatch[1].trim(),
          description: "",
          options: opts,
          required: true,
        });
        continue;
      }
    }

    // 3. Nếu đang trong 1 câu hỏi
    if (current) {
      if (/^[._…\-\s]{5,}$/.test(line)) {
        current.hasDots = true;
        continue;
      }
      const opts = splitOptionsFromLine(line);
      if (opts.length > 0) {
        current.options.push(...opts);
      } else if (current.options.length === 0 && line.length < 220) {
        // Câu hỏi dài xuống dòng
        current.title = `${current.title} ${line}`.trim();
      }
    } else {
      headerLines.push(line);
    }
  }
  pushCurrent();

  const fallbackFileTitle = fileName.replace(/\.(docx|txt)$/i, "").replace(/[-_]+/g, " ").trim();
  let title = fallbackFileTitle || "Phiếu khảo sát trực tuyến";
  let description = "";

  if (headerLines.length > 0) {
    if (
      headerLines.length >= 2 &&
      headerLines[0].length <= 45 &&
      headerLines[1].length <= 90 &&
      !/vui lòng|đánh dấu|thông tin/i.test(headerLines[1])
    ) {
      title = `${headerLines[0]} - ${headerLines[1]}`;
      description = headerLines.slice(2).join(" ");
    } else {
      title = headerLines[0];
      description = headerLines.slice(1).join(" ");
    }
  }

  return sanitizeDraft(
    {
      title,
      description,
      targetAudience: "Toàn thể nhân dân xã Đăk Pxi",
      questions,
    },
    fallbackFileTitle
  );
}

async function generateSurveyDraftFromText({ text, instruction = "", fileName = "" }) {
  const apiKey = process.env.GEMINI_API_KEY;
  const fallbackTitle = fileName.replace(/\.(docx|txt)$/i, "").replace(/[-_]+/g, " ");

  if (apiKey) {
    try {
      const GoogleGenAI = await loadGoogleGenAI();
      const ai = new GoogleGenAI({ apiKey });

      const clippedText = text.slice(0, 14000);
      const prompt = [
        "Bạn là chuyên gia thiết kế phiếu khảo sát trực tuyến bằng tiếng Việt.",
        "Hãy đọc kỹ nội dung từ file Word dưới đây và chuyển đổi thành một cấu trúc JSON phiếu khảo sát hoàn chỉnh.",
        instruction ? `Yêu cầu bổ sung của quản trị viên: ${instruction}` : "",
        "QUY ĐỊNH BẮT BUỘC:",
        "- CHỈ TRẢ VỀ DUY NHẤT 1 đối tượng JSON hợp lệ, KHÔNG kèm markdown ```json hay bất kỳ lời giải thích nào.",
        "- Các trường JSON:",
        '  { "title": "Tiêu đề khảo sát rõ ràng", "description": "Mô tả và mục đích ngắn gọn", "targetAudience": "Đối tượng tham gia", "questions": [ { "type": "single_choice | multiple_choice | short_text | long_text | star_rating | scale_rating | date", "title": "Nội dung câu hỏi", "description": "Gợi ý ngắn (có thể rỗng)", "options": ["Phương án 1", "Phương án 2"], "required": true } ] }',
        "- Nếu trong file Word đã có sẵn các câu hỏi và phương án (☐, A/B/C/D, bảng...) thì giữ nguyên đầy đủ, chính xác nội dung câu hỏi và các phương án đó.",
        "- Nếu file Word là công văn/kế hoạch chưa có sẵn câu hỏi, hãy tự biên soạn 5 đến 8 câu hỏi khảo sát thực tế, sát nội dung văn bản.",
        "- Không thêm câu hỏi hỏi Họ tên hoặc Thôn cư trú (vì biểu mẫu hệ thống đã có sẵn mục bắt buộc nhập Họ tên & Chọn 10 thôn).",
        "",
        "--- NỘI DUNG FILE WORD ---",
        clippedText,
      ]
        .filter(Boolean)
        .join("\n");

      const modelsToTry = Array.from(new Set([DEFAULT_MODEL, ...FALLBACK_MODELS]));

      for (const model of modelsToTry) {
        try {
          const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
              temperature: 0.2,
              maxOutputTokens: 4096,
            },
          });
          const rawText = response?.text || "";
          if (rawText.trim()) {
            const parsed = parseJsonFromAi(rawText);
            return {
              draft: sanitizeDraft(parsed, fallbackTitle),
              model,
            };
          }
        } catch {
          // thử model kế tiếp
        }
      }
    } catch {
      // rơi về bộ phân tích cục bộ bên dưới
    }
  }

  // Fallback cục bộ thông minh: luôn tách thành công phiếu khảo sát tiếng Việt
  return {
    draft: parseSurveyLocallyFromText(text, fileName),
    model: "local-smart-parser",
  };
}

module.exports = {
  extractTextFromDocxBuffer,
  generateSurveyDraftFromText,
};
