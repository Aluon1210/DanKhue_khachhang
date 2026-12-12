import Link from "next/link";

export default function KhongTimThay() {
  return (
    <main className="container py-5" id="noi-dung" tabIndex={-1}>
      <h1>Không tìm thấy trang</h1>
      <Link href="/">Về trang chủ</Link>
    </main>
  );
}
