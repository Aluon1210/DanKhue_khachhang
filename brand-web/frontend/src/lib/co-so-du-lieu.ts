import mysql from "mysql2/promise";
import { readFileSync } from "node:fs";

// Dùng chung pool giữa các yêu cầu, chỉ kết nối khi API cần dữ liệu.
export const db = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "dankhue",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "dankhue",
  serverPublicKey: process.env.DB_SERVER_PUBLIC_KEY_PATH ? readFileSync(process.env.DB_SERVER_PUBLIC_KEY_PATH) : undefined,
  allowPublicKeyRetrieval: true,
  connectionLimit: 10,
  timezone: "Z",
});
