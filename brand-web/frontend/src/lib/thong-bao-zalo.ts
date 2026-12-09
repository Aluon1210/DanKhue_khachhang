type KetQuaZalo = {
  configured: boolean;
  sent: boolean;
  error?: string;
};

// Gửi thông báo nghiệp vụ từ máy chủ; token không bao giờ được chuyển xuống trình duyệt.
export async function guiThongBaoZalo(noiDung: string): Promise<KetQuaZalo> {
  const token = process.env.ZALO_BOT_TOKEN?.trim();
  const chatId = process.env.ZALO_CHAT_ID?.trim();
  if (!token || !chatId) return { configured: false, sent: false };

  try {
    const response = await fetch(`https://bot-api.zaloplatforms.com/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: noiDung.slice(0, 3500) }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) return { configured: true, sent: false, error: `Bot API phản hồi HTTP ${response.status}.` };

    let ketQua: unknown;
    try {
      ketQua = await response.json();
    } catch {
      return { configured: true, sent: false, error: "Bot API trả về phản hồi không hợp lệ." };
    }
    if (!ketQua || typeof ketQua !== "object" || !("ok" in ketQua) || ketQua.ok !== true) {
      return { configured: true, sent: false, error: "Bot API từ chối gửi thông báo." };
    }

    return { configured: true, sent: true };
  } catch {
    return { configured: true, sent: false, error: "Không kết nối được Bot API." };
  }
}
