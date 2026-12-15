const task = await taskSpace(1);
const page = task.page("p1");
await page.click("@15", { label: "Lọc nhóm đầu mặt" });
await page.waitForFunction(() => document.querySelector(".catalog-result-line p")?.textContent?.includes("2/6"));
console.log(await page.evaluate(() => ({
  filteredResult: document.querySelector(".catalog-result-line p")?.textContent,
  filterClosed: document.querySelector(".catalog-filter")?.getAttribute("data-expanded") === "false",
  filterButtonFocused: document.activeElement?.classList.contains("catalog-filter-toggle"),
  noHorizontalOverflow: document.documentElement.scrollWidth <= window.innerWidth,
})));
console.log({ screenshot: await page.screenshot({ path: "C:/xampp/htdocs/DanKhue_khachhang/tmp/xoa-muc-danh-muc-20261215/mobile.png" }) });
