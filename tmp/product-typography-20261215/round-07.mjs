const task = await taskSpace(2);
const page = task.page("p1");
await page.cdp("Emulation.setDeviceMetricsOverride", { width: 1656, height: 1000, deviceScaleFactor: 1, mobile: false });
await page.evaluate(async () => {
  await document.fonts.ready;
  const section = document.querySelector('.product-information');
  window.scrollTo({ top: section.getBoundingClientRect().top + scrollY - 140, behavior: 'instant' });
});
console.log({ desktop: await page.evaluate(() => ({ width: innerWidth, overflow: document.documentElement.scrollWidth > innerWidth })), screenshot: await page.screenshot({ path: "C:/xampp/htdocs/DanKhue_khachhang/tmp/product-typography-20261215/after-desktop-full.png" }) });
await page.cdp("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
await page.evaluate(() => {
  const form = document.querySelector('.product-comments form');
  window.scrollTo({ top: form.getBoundingClientRect().top + scrollY - 140, behavior: 'instant' });
});
console.log({ mobile: await page.evaluate(() => ({ width: innerWidth, overflow: document.documentElement.scrollWidth > innerWidth })), screenshot: await page.screenshot({ path: "C:/xampp/htdocs/DanKhue_khachhang/tmp/product-typography-20261215/after-mobile.png" }) });
await page.fill('input[name="name"]', 'Kiểm tra giao diện');
await page.fill('textarea[name="content"]', 'Sản phẩm dễ sử dụng.');
await page.click('input[name="rating"][value="4"]');
console.log(await page.evaluate(() => ({ selectedRating: document.querySelector('input[name="rating"]:checked').value, enteredTextWeight: getComputedStyle(document.querySelector('textarea[name="content"]')).fontWeight, counter: document.querySelector('textarea[name="content"]').nextElementSibling.textContent })));
await page.click('loc=role:button[name="Yêu cầu báo giá sỉ"]');
console.log(await page.evaluate(() => {
  const dialog = document.querySelector('.product-quote-dialog[open]');
  return { quoteOpen: Boolean(dialog), headingWeight: getComputedStyle(dialog.querySelector('h2')).fontWeight, labelWeight: getComputedStyle(dialog.querySelector('label')).fontWeight, inputWeight: getComputedStyle(dialog.querySelector('input')).fontWeight };
}));
console.log(await page.snapshot());
