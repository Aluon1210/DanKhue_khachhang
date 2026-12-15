const task = await taskSpace(3);
const page = task.page("p1");
await page.reload();
await page.cdp("Emulation.setDeviceMetricsOverride", { width: 1656, height: 1000, deviceScaleFactor: 1, mobile: false });
await page.click('loc=role:tab[name="Đánh giá & bình luận"]');
await page.waitForFunction(() => !document.querySelector('.product-detail-tabs').getAnimations({ subtree: true }).some(animation => animation.playState === 'running'));
console.log(await page.evaluate(async () => {
  await document.fonts.ready;
  const getType = selector => {
    const node = document.querySelector(selector), style = getComputedStyle(node);
    return { size: style.fontSize, weight: style.fontWeight, color: style.color };
  };
  const referenceTitle = getType('.product-quick-specs h2');
  const referenceLabel = getType('.product-quick-specs dt');
  const referenceValue = getType('.product-quick-specs dd');
  const headings = ['.product-support h2', '.product-comments h2', '.product-comments h3'].map(selector => ({ selector, ...getType(selector) }));
  const labels = ['.product-quantity-control label', '.product-comments legend', '.product-comments label:has(input[name="name"])'].map(selector => ({ selector, ...getType(selector) }));
  const input = getType('.product-comments input[name="name"]');
  if (headings.some(type => type.size !== referenceTitle.size || type.weight !== referenceTitle.weight)) throw new Error('Section headings do not match the attribute reference');
  if (labels.some(type => type.size !== referenceLabel.size || type.weight !== referenceLabel.weight || type.color !== referenceLabel.color)) throw new Error('Labels do not match the attribute reference');
  if (input.size !== referenceValue.size || input.weight !== referenceValue.weight) throw new Error('Input text does not match the attribute values');
  const section = document.querySelector('.product-information');
  window.scrollTo({ top: section.getBoundingClientRect().top + scrollY - 140, behavior: 'instant' });
  return { referenceTitle, referenceLabel, referenceValue, headings, labels, input, desktopOverflow: document.documentElement.scrollWidth > innerWidth };
}));
console.log({ desktopScreenshot: await page.screenshot({ path: "C:/xampp/htdocs/DanKhue_khachhang/tmp/product-typography-20261215/reference-desktop.png" }) });
await page.cdp("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
await page.evaluate(() => {
  const form = document.querySelector('.product-comments form');
  window.scrollTo({ top: form.getBoundingClientRect().top + scrollY - 130, behavior: 'instant' });
});
console.log({ mobile: await page.evaluate(() => ({ width: innerWidth, overflow: document.documentElement.scrollWidth > innerWidth })), mobileScreenshot: await page.screenshot({ path: "C:/xampp/htdocs/DanKhue_khachhang/tmp/product-typography-20261215/reference-mobile.png" }) });
