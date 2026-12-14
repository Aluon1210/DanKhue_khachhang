const task = await taskSpace(18);
const page = task.page("p1");
help("page.screenshot");
await page.reload();
await page.waitForSelector("#doi-tac-cung-ung");
console.log(await page.evaluate(async () => {
  await document.fonts.ready;
  const section = document.querySelector("#doi-tac-cung-ung");
  await Promise.all([...section.querySelectorAll("img")].map(img => img.decode().catch(() => {})));
  section.scrollIntoView({block: "center", behavior: "instant"});
  return {rect: section.getBoundingClientRect().toJSON(), scroll: window.scrollY, shadow: getComputedStyle(section).boxShadow, heading: section.querySelector("h2").textContent, viewport: innerWidth};
}));
console.log(await page.screenshot({path: "C:/xampp/htdocs/DanKhue_khachhang/tmp/partner-seamless-20261214/desktop.png"}));
