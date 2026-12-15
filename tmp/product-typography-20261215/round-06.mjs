const task = await taskSpace(2);
const page = task.page("p1");
await page.click('loc=role:tab[name="Đánh giá & bình luận"]');
await page.evaluate(async () => {
  await document.fonts.ready;
  document.querySelector('.product-information').scrollIntoView({ block: 'start', behavior: 'instant' });
});
console.log(await page.evaluate(() => {
  const selectors = ['.product-heading h1', '.product-support h2', '.product-comments h2', '.product-comments h3', '.product-comments legend', '.product-comments label:has(input[name="name"])', '.product-comments input[name="name"]', '.product-comments textarea', '.product-comments button'];
  return {
    fonts: [...document.fonts].filter(f => f.family.includes('Product')).map(f => ({ family: f.family, weight: f.weight, status: f.status })),
    typography: selectors.map(selector => {
      const element = document.querySelector(selector);
      const style = getComputedStyle(element);
      const placeholder = getComputedStyle(element, '::placeholder');
      return { selector, family: style.fontFamily, size: style.fontSize, weight: style.fontWeight, placeholderWeight: placeholder.fontWeight };
    }),
    horizontalOverflow: document.documentElement.scrollWidth > innerWidth,
  };
}));
console.log({ screenshot: await page.screenshot({ path: "C:/xampp/htdocs/DanKhue_khachhang/tmp/product-typography-20261215/after-desktop.png" }) });
