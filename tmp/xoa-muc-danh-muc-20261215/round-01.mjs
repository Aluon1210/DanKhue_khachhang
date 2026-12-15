const task = await taskSpace("Xoa hai muc tren trang danh muc");
const page = task.page("p1");
console.log({ taskSpaceId: task.spaceId });
await page.cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
await page.goto("http://localhost:8082/danh-muc/bao-ho-lao-dong");
await page.waitForSelector(".catalog-workspace");
console.log(await page.evaluate(() => {
  const text = document.body.innerText;
  const toolbar = document.querySelector(".catalog-filter-toolbar");
  return {
    headingRemoved: !text.includes("Chọn nhóm hàng cần tìm"),
    descriptionRemoved: !text.includes("Nhóm hàng từ hồ sơ Đan Khuê."),
    selectionBarRemoved: !document.querySelector(".catalog-selection-bar"),
    quoteButtonRemoved: !text.includes("Xem yêu cầu báo giá"),
    desktopToolbarHidden: toolbar && getComputedStyle(toolbar).display === "none",
    filterCount: document.querySelectorAll('input[name="nhom-hang"]').length,
  };
}));
console.log({ screenshot: await page.screenshot({ path: "C:/xampp/htdocs/DanKhue_khachhang/tmp/xoa-muc-danh-muc-20261215/desktop.png" }) });
await page.cdp("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
console.log(await page.snapshot());
