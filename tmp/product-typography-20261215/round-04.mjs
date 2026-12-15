const task = await taskSpace(2);
const page = task.page("p1");
await page.cdp("Emulation.setDeviceMetricsOverride", { width: 1656, height: 1000, deviceScaleFactor: 1, mobile: false });
await page.click('loc=role:tab[name="Đánh giá & bình luận"]');
console.log(await page.evaluate(() => {
  document.querySelector('.product-information').scrollIntoView({ block: 'start', behavior: 'instant' });
  const selectors = ['.product-heading h1', '.product-support h2', '.product-comments h2', '.product-comments h3', '.product-comments legend', '.product-comments label', '.product-comments input[name="name"]', '.product-comments textarea'];
  return selectors.map(selector => {
    const element = document.querySelector(selector);
    const style = getComputedStyle(element);
    const placeholder = getComputedStyle(element, '::placeholder');
    return { selector, font: style.fontFamily, size: style.fontSize, weight: style.fontWeight, placeholderWeight: placeholder.fontWeight };
  });
}));
console.log({ screenshot: await page.screenshot({ path: "C:/xampp/htdocs/DanKhue_khachhang/tmp/product-typography-20261215/before-desktop.png" }) });
