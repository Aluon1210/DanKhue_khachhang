"use client";

import { useEffect, useState } from "react";

export default function LuotXemBaiViet({ type, slug, initialCount }: {
  type: "post" | "guide";
  slug: string;
  initialCount: number;
}) {
  const [count, setCount] = useState(initialCount);

  useEffect(() => {
    let active = true;
    fetch("/api/bai-viet/luot-xem", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, slug }),
    }).then(async (response) => {
      if (!response.ok) throw new Error(`Lỗi HTTP ${response.status}`);
      const result: unknown = await response.json();
      if (!result || typeof result !== "object" || !("viewCount" in result) || typeof result.viewCount !== "number") {
        throw new Error("Phản hồi lượt xem không hợp lệ.");
      }
      if (active) setCount(result.viewCount);
    }).catch((error: unknown) => {
      console.error("Không ghi nhận được lượt xem bài viết.", error);
    });

    return () => { active = false; };
  }, [slug, type]);

  return <span>{count.toLocaleString("vi-VN")} lượt xem</span>;
}
