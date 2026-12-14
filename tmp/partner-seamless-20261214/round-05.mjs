const task = await taskSpace(18);
const page = task.page("p1");
console.log(await page.evaluate(() => ({viewport: innerWidth, summaryDisplay: getComputedStyle(document.querySelector("#doi-tac-cung-ung > details")).display})));
await page.cdp("Emulation.setDeviceMetricsOverride", {width: 390, height: 1000, deviceScaleFactor: 1, mobile: true});
await page.waitForFunction(() => innerWidth === 390);
await page.click("#doi-tac-cung-ung > details > summary", {label: "Mở lợi ích cung ứng"});
await page.waitForSelector("#doi-tac-cung-ung > details[open]");
console.log(await page.evaluate(async () => {
  const section = document.querySelector("#doi-tac-cung-ung");
  window.scrollTo({top: section.getBoundingClientRect().top + scrollY - 85, behavior: "instant"});
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  return {mobileOpen: section.querySelector("details").open, benefits: section.querySelectorAll("details li").length};
}));
console.log(await page.screenshot({path: "C:/xampp/htdocs/DanKhue_khachhang/tmp/partner-seamless-20261214/mobile-open.png"}));
for (const width of [320, 768, 1024]) {
  await page.cdp("Emulation.setDeviceMetricsOverride", {width, height: 950, deviceScaleFactor: 1, mobile: width < 768});
  await page.waitForFunction(expected => innerWidth === expected, width);
  console.log(await page.evaluate(async () => {
    const section = document.querySelector("#doi-tac-cung-ung");
    section.scrollIntoView({block: "center", behavior: "instant"});
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const bounds = section.getBoundingClientRect();
    const clippedContent = [...section.querySelectorAll("h2, p, strong, a, summary")].filter(el => {
      const rect = el.getBoundingClientRect();
      return rect.width > 0 && (rect.right > bounds.right + 1 || rect.left < bounds.left - 1);
    }).map(el => el.textContent);
    return {viewport: innerWidth, pageOverflow: document.documentElement.scrollWidth > innerWidth, sectionOverflow: section.scrollWidth > section.clientWidth, clippedContent, rect: bounds.toJSON()};
  }));
  if(width === 768) console.log(await page.screenshot({path: "C:/xampp/htdocs/DanKhue_khachhang/tmp/partner-seamless-20261214/tablet.png"}));
}
await page.focus("#doi-tac-cung-ung .home-partner-copy a");
console.log(await page.evaluate(() => ({ctaFocus: document.activeElement.matches("#doi-tac-cung-ung .home-partner-copy a"), outline: getComputedStyle(document.activeElement).outline, href: document.activeElement.getAttribute("href"), consultationTarget: !!document.querySelector("#tu-van")})));
