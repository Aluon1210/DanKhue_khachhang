import assert from "node:assert/strict";
import { test } from "node:test";
import { demTu, phanTichSeo, taoDuongDan } from "../src/app/quan-tri/phan-tich-seo.ts";

const bai = (patch) => phanTichSeo({ keyword: "Giày bảo hộ", title: "", description: "", slug: "", content: "", cover: "", ...patch });
const dat = (checks, text) => checks.find(check => check.text.startsWith(text))?.ok;

test("Từ khóa được nhận ra trong tiêu đề, đường dẫn, mở bài và tiêu đề phụ", () => {
  const checks = bai({
    title: "Cách chọn giày bảo hộ", slug: taoDuongDan("Chọn giày bảo hộ đúng"),
    content: "<p>Chọn <strong>giày bảo hộ</strong> đúng.</p><h2>Giày bảo hộ S3</h2>",
  });
  for (const text of ["Từ khóa có trong tiêu đề", "Từ khóa có trong đường dẫn", "Từ khóa có trong đoạn", "Từ khóa có trong một"]) assert.equal(dat(checks, text), true, text);
  assert.equal(dat(checks, "Từ khóa có trong mô tả"), false);
});

test("Một ảnh thiếu văn bản thay thế làm mục ảnh chưa đạt", () => {
  assert.equal(dat(bai({ content: '<img src="/a" alt="Giày">' }), "Có ảnh trong bài"), true);
  assert.equal(dat(bai({ content: '<img src="/a" alt="Giày"><img src="/b" alt="">' }), "Có ảnh trong bài"), false);
  assert.equal(demTu("<p>Một&nbsp;hai</p><p>ba – bốn</p>"), 4);
});
