const task = await taskSpace("Refine business supply section 20261214");
const page = task.page("p1");
await page.goto("http://localhost:3000/#doi-tac-cung-ung");
console.log({ taskSpaceId: task.spaceId, page: page.label });
await page.cdp("Emulation.setDeviceMetricsOverride", {width: 1664, height: 1000, deviceScaleFactor: 1, mobile: false});
await page.waitForSelector("#doi-tac-cung-ung");
await page.evaluate(async () => {
  await document.fonts.ready;
  const section = document.querySelector("#doi-tac-cung-ung");
  window.scrollTo({top: section.getBoundingClientRect().top + window.scrollY - 100, behavior: "instant"});
});
console.log(await page.screenshot({path: "C:/xampp/htdocs/DanKhue_khachhang/tmp/partner-seamless-20261214/before.png"}));
