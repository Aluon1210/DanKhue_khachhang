const task = await taskSpace(18);
const page = task.page("p1");
await page.cdp("Emulation.setDeviceMetricsOverride", {width: 1664, height: 850, deviceScaleFactor: 1, mobile: false});
await page.waitForFunction(() => innerWidth === 1664);
console.log(await page.evaluate(async () => {
  await document.fonts.ready;
  const section = document.querySelector("#doi-tac-cung-ung");
  section.scrollIntoView({block: "center", behavior: "instant"});
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  return {rect: section.getBoundingClientRect().toJSON(), viewport: innerWidth, overflow: document.documentElement.scrollWidth > innerWidth};
}));
console.log(await page.screenshot({path: "C:/xampp/htdocs/DanKhue_khachhang/tmp/partner-seamless-20261214/desktop.png"}));
await page.cdp("Emulation.setDeviceMetricsOverride", {width: 390, height: 844, deviceScaleFactor: 1, mobile: true});
await page.waitForFunction(() => innerWidth === 390);
console.log(await page.evaluate(async () => {
  const section = document.querySelector("#doi-tac-cung-ung");
  window.scrollTo({top: section.getBoundingClientRect().top + scrollY - 120, behavior: "instant"});
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  return {rect: section.getBoundingClientRect().toJSON(), viewport: innerWidth, overflow: document.documentElement.scrollWidth > innerWidth};
}));
console.log(await page.screenshot({path: "C:/xampp/htdocs/DanKhue_khachhang/tmp/partner-seamless-20261214/mobile.png"}));
console.log(await page.snapshot());
