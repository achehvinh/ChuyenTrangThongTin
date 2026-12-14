/**
 * Trình đọc file Word (.docx / .txt) trực tiếp trên trình duyệt (dùng DecompressionStream chuẩn Web)
 * Dùng làm phương án dự phòng tự động nếu máy chủ chưa nạp API hoặc gặp gián đoạn mạng.
 */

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

async function inflateRawBytes(compressedBytes) {
  if (typeof DecompressionStream === "undefined") {
    throw new Error("Trình duyệt không hỗ trợ giải nén file .docx cục bộ.");
  }
  const ds = new DecompressionStream("deflate-raw");
  const writer = ds.writable.getWriter();
  writer.write(compressedBytes);
  writer.close();

  const reader = ds.readable.getReader();
  const chunks = [];
  let total = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    chunks.push(value);
    total += value.length;
  }
  const out = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.length;
  }
  return new TextDecoder("utf-8").decode(out);
}

export async function extractTextFromDocxFileBrowser(file) {
  const name = String(file?.name || "");
  if (name.toLowerCase().endsWith(".txt")) {
    return (await file.text()).replace(/\r\n/g, "\n").trim();
  }

  const ab = await file.arrayBuffer();
  const bytes = new Uint8Array(ab);
  const view = new DataView(ab);

  if (bytes.length < 22 || bytes[0] !== 0x50 || bytes[1] !== 0x4b) {
    // Không phải ZIP (.docx) -> thử đọc như text thuần
    const plain = new TextDecoder("utf-8").decode(bytes).trim();
    if (plain && !plain.includes("\u0000")) return plain;
    throw new Error("File không đúng định dạng Word .docx chuẩn.");
  }

  // Tìm End of Central Directory (0x06054b50)
  let eocdOffset = -1;
  const minOffset = Math.max(0, bytes.length - 65557);
  for (let i = bytes.length - 22; i >= minOffset; i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new Error("Không đọc được cấu trúc nén của file .docx.");
  }

  const cdSize = view.getUint32(eocdOffset + 12, true);
  const cdOffset = view.getUint32(eocdOffset + 16, true);
  const cdEnd = Math.min(bytes.length, cdOffset + cdSize);

  let xmlContent = "";
  let pos = cdOffset;
  const utf8Decoder = new TextDecoder("utf-8");

  while (pos + 46 <= cdEnd) {
    if (view.getUint32(pos, true) !== 0x02014b50) break;

    const compressionMethod = view.getUint16(pos + 10, true);
    const compressedSize = view.getUint32(pos + 20, true);
    const nameLen = view.getUint16(pos + 28, true);
    const extraLen = view.getUint16(pos + 30, true);
    const commentLen = view.getUint16(pos + 32, true);
    const localHeaderOffset = view.getUint32(pos + 42, true);

    const entryName = utf8Decoder.decode(bytes.subarray(pos + 46, pos + 46 + nameLen));
    pos += 46 + nameLen + extraLen + commentLen;

    if (entryName === "word/document.xml") {
      if (localHeaderOffset + 30 > bytes.length) break;
      const localNameLen = view.getUint16(localHeaderOffset + 26, true);
      const localExtraLen = view.getUint16(localHeaderOffset + 28, true);
      const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
      const compressedData = bytes.subarray(dataStart, dataStart + compressedSize);

      if (compressionMethod === 0) {
        xmlContent = utf8Decoder.decode(compressedData);
      } else if (compressionMethod === 8) {
        xmlContent = await inflateRawBytes(compressedData);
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
    throw new Error("File Word không chứa nội dung chữ.");
  }

  return extracted;
}

function splitOptionsFromLine(line = "") {
  const cleaned = String(line || "").trim();
  if (!cleaned) return [];

  if (/[☐□☑☒❍❑❏]/.test(cleaned)) {
    return cleaned
      .split(/[☐□☑☒❍❑❏|]+/)
      .map((s) => s.replace(/^[\s\-•–—.]+|[\s|]+$/g, "").trim())
      .filter((s) => s.length > 0 && !/^[._…\-\s]+$/.test(s));
  }

  if (/(?:^|\s|\|)[A-H][.)]\s+/.test(cleaned)) {
    return cleaned
      .split(/(?:^|\s|\|)(?=[A-H][.)]\s+)/)
      .map((s) => s.replace(/^[A-H][.)]\s+/, "").replace(/\|/g, "").trim())
      .filter(Boolean);
  }

  if (cleaned.includes("|")) {
    return cleaned
      .split("|")
      .map((s) => s.replace(/^[\s\-•–—]+/, "").trim())
      .filter((s) => s.length > 0 && !/^[._…\-\s]+$/.test(s));
  }

  if (/^[\-•*–—]\s+/.test(cleaned)) {
    const item = cleaned.replace(/^[\-•*–—]\s+/, "").trim();
    return item ? [item] : [];
  }

  return [];
}

export async function parseWordFileLocallyToSurveyDraft(file) {
  const text = await extractTextFromDocxFileBrowser(file);
  const lines = text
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
    let type = "single_choice";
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
      questionId: `q_local_${Date.now()}_${questions.length + 1}`,
      type,
      title: current.title,
      description: "",
      options: type === "single_choice" || type === "multiple_choice" ? uniqueOpts : [],
      required: true,
      order: questions.length,
      scaleMin: 1,
      scaleMax: 5,
      scaleMinLabel: "Rất không hài lòng",
      scaleMaxLabel: "Rất hài lòng",
    });
    current = null;
  };

  for (const line of lines) {
    if (isClosingLine(line)) continue;

    const qMatch =
      line.match(/^(?:câu|bài)\s*\d+\s*[.:)\-]\s*(.+)$/i) ||
      line.match(/^\d{1,2}\s*[.)]\s+(.+)$/);
    if (qMatch) {
      pushCurrent();
      current = { title: qMatch[1].trim(), options: [], hasDots: false };
      continue;
    }

    const inlineMatch = line.match(/^([^:]{2,60}):\s*(.+)$/);
    if (inlineMatch && /[☐□☑☒❍❑❏]/.test(inlineMatch[2])) {
      const opts = splitOptionsFromLine(inlineMatch[2]);
      if (opts.length >= 2) {
        pushCurrent();
        questions.push({
          questionId: `q_local_${Date.now()}_${questions.length + 1}`,
          type: "single_choice",
          title: inlineMatch[1].trim(),
          description: "",
          options: opts,
          required: true,
          order: questions.length,
          scaleMin: 1,
          scaleMax: 5,
          scaleMinLabel: "Rất không hài lòng",
          scaleMaxLabel: "Rất hài lòng",
        });
        continue;
      }
    }

    if (current) {
      if (/^[._…\-\s]{5,}$/.test(line)) {
        current.hasDots = true;
        continue;
      }
      const opts = splitOptionsFromLine(line);
      if (opts.length > 0) {
        current.options.push(...opts);
      } else if (current.options.length === 0 && line.length < 220) {
        current.title = `${current.title} ${line}`.trim();
      }
    } else {
      headerLines.push(line);
    }
  }
  pushCurrent();

  if (questions.length === 0) {
    throw new Error("Không tìm thấy câu hỏi nào trong file Word này.");
  }

  const fallbackFileTitle = String(file?.name || "")
    .replace(/\.(docx|txt)$/i, "")
    .replace(/[-_]+/g, " ")
    .trim();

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

  return {
    title,
    description,
    targetAudience: "Toàn thể nhân dân xã Đăk Pxi",
    allowDuplicate: false,
    questions,
  };
}
