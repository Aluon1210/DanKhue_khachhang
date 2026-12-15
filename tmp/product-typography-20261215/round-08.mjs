const task = await taskSpace(2);
const page = task.page("p1");
await page.goto("http://localhost:8082/san-pham/ao-polo-dong-phuc");
await page.cdp("Emulation.setDeviceMetricsOverride", { width: 1656, height: 1000, deviceScaleFactor: 1, mobile: false });
await page.click('loc=role:tab[name="Đánh giá & bình luận"]');
await page.evaluate(async () => {
  await document.fonts.ready;
  const section = document.querySelector('.product-information');
  window.scrollTo({ top: section.getBoundingClientRect().top + scrollY - 140, behavior: 'instant' });
});
console.log(await page.evaluate(() => {
  const selectors = ['.product-heading h1', '.product-support h2', '.product-comments h2', '.product-comments h3', '.product-comments legend', '.product-comments input[name="name"]', '.product-comments textarea'];
  const typography = selectors.map(selector => {
    const element = document.querySelector(selector);
    const style = getComputedStyle(element);
    return { selector, family: style.fontFamily, weight: style.fontWeight };
  });
  const expected = ['600', '600', '600', '600', '500', '400', '400'];
  if (typography.some((value, index) => value.weight !== expected[index] || !value.family.includes('Product'))) throw new Error('Production typography mismatch');
  return { url: location.href, typography, fontFailures: [...document.fonts].filter(font => font.family.includes('Product') && font.status !== 'loaded').length, horizontalOverflow: document.documentElement.scrollWidth > innerWidth };
}));
console.log({ screenshot: await page.screenshot({ path: "C:/xampp/htdocs/DanKhue_khachhang/tmp/product-typography-20261215/final-desktop.png" }) });
