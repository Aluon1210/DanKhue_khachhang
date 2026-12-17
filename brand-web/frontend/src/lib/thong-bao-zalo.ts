import "server-only";

type KetQuaZalo = {
  configured: boolean;
  sent: boolean;
  documentSent?: boolean;
  error?: string;
};

async function guiZalo(path: "sendMessage" | "sendDocument", body: BodyInit, json = false): Promise<KetQuaZalo> {
  const token = process.env.ZALO_BOT_TOKEN?.trim();
  const chatId = process.env.ZALO_CHAT_ID?.trim();
  if (!token || !chatId) return { configured: false, sent: false };

  try {
    const response = await fetch(`https://bot-api.zaloplatforms.com/bot${token}/${path}`, {
      method: "POST",
      ...(json ? { headers: { "Content-Type": "application/json" } } : {}),
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(path === "sendDocument" ? 20000 : 8000),
    });

    let responseBody: unknown;
    try {
      responseBody = await response.json();
    } catch {
      return { configured: true, sent: false, error: `Bot API trả về phản hồi không hợp lệ (HTTP ${response.status}).` };
    }
    if (!responseBody || typeof responseBody !== "object") {
      return { configured: true, sent: false, error: `Bot API trả về phản hồi không hợp lệ (HTTP ${response.status}).` };
    }
    const result = responseBody as Record<string, unknown>;
    if (!response.ok || result.ok !== true) {
      const description = typeof result.description === "string"
        ? result.description.replaceAll(token, "[ẩn]").replace(/[\r\n]+/g, " ").trim().slice(0, 300)
        : "";
      const code = typeof result.error_code === "number" ? `, mã ${result.error_code}` : "";
      return {
        configured: true,
        sent: false,
        error: `Bot API từ chối ${path} (HTTP ${response.status}${code})${description ? `: ${description}` : "."}`,
      };
    }

    return { configured: true, sent: true };
  } catch (error) {
    const reason = error instanceof Error && error.name === "TimeoutError"
      ? "hết thời gian chờ"
      : "không kết nối được";
    return { configured: true, sent: false, error: `Bot API ${reason} khi gửi ${path}.` };
  }
}

function gioiHanNoiDung(text: string, limit: number, notice: string) {
  if (text.length <= limit) return text;
  const preview = text.slice(0, limit - notice.length - 2);
  const lastLine = preview.lastIndexOf("\n");
  return `${(lastLine > 0 ? preview.slice(0, lastLine) : preview).trimEnd()}\n\n${notice}`;
}

export function guiThongBaoZalo(noiDung: string): Promise<KetQuaZalo> {
  const token = process.env.ZALO_BOT_TOKEN?.trim();
  const chatId = process.env.ZALO_CHAT_ID?.trim();
  if (!token || !chatId) return Promise.resolve({ configured: false, sent: false });
  const text = gioiHanNoiDung(noiDung, 3500, "… Tin nhắn đã được rút gọn.");
  return guiZalo("sendMessage", JSON.stringify({ chat_id: chatId, text }), true);
}

export function guiTepZalo(noiDung: string, tep: Blob, tenTep: string): Promise<KetQuaZalo> {
  const token = process.env.ZALO_BOT_TOKEN?.trim();
  const chatId = process.env.ZALO_CHAT_ID?.trim();
  if (!token || !chatId) return Promise.resolve({ configured: false, sent: false });
  const form = new FormData();
  form.set("chat_id", chatId);
  form.set("caption", gioiHanNoiDung(noiDung, 1000, "Mở PDF để xem danh sách sản phẩm. Xem toàn bộ yêu cầu trong trang quản trị."));
  form.set("document", tep, tenTep);
  return guiZalo("sendDocument", form).then(async (documentResult) => {
    if (documentResult.sent) return { ...documentResult, documentSent: true };
    if (!documentResult.configured) return { ...documentResult, documentSent: false };

    const [title, ...lines] = noiDung.split("\n");
    const message = [title, "Chưa đính kèm được PDF.", ...lines].join("\n");
    const fallback = await guiThongBaoZalo(message);
    if (fallback.sent) {
      return {
        ...fallback,
        documentSent: false,
        error: `Đã gửi tin nhắn dự phòng nhưng chưa gửi được PDF: ${documentResult.error || "Bot API từ chối tệp."}`,
      };
    }
    return {
      ...fallback,
      documentSent: false,
      error: `Gửi PDF thất bại (${documentResult.error || "Bot API từ chối tệp."}); gửi tin nhắn dự phòng cũng thất bại (${fallback.error || "lỗi không xác định"}).`,
    };
  });
}
