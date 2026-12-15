const task = await taskSpace(6);
const page = task.page("p1");
await page.reload();
await page.cdp('Emulation.setDeviceMetricsOverride', { width: 1656, height: 1000, deviceScaleFactor: 1, mobile: false });
async function audit(section) {
  return { section, ...await page.evaluate(async () => {
    await document.fonts.ready;
    const nodes = [...document.querySelectorAll('.product-detail-surface *')].filter(node => node.getClientRects().length && ([...node.childNodes].some(child => child.nodeType === Node.TEXT_NODE && child.textContent.trim()) || node.matches('input, textarea, select')));
    const weights = {};
    const tooLight = [];
    for (const node of nodes) {
      const weight = getComputedStyle(node).fontWeight;
      weights[weight] = (weights[weight] ?? 0) + 1;
      if (Number(weight) < 500) tooLight.push({ tag: node.tagName, text: node.textContent.trim().slice(0, 40), weight });
      if (node.matches('input[placeholder], textarea[placeholder]') && Number(getComputedStyle(node, '::placeholder').fontWeight) < 500) tooLight.push({ tag: node.tagName, placeholder: true });
    }
    if (tooLight.length) throw new Error(JSON.stringify({ tooLight }));
    return { weights, checkedElements: nodes.length, tooLight, overflow: document.documentElement.scrollWidth > innerWidth };
  }) };
}
const results = [await audit('Mô tả và thuộc tính')];
for (const name of ['Thông số kỹ thuật', 'Bảng giá theo số lượng', 'Đánh giá & bình luận']) {
  await page.click(`loc=role:tab[name="${name}"]`);
  results.push(await audit(name));
}
await page.waitForFunction(() => !document.querySelector('.product-detail-tabs').getAnimations({ subtree: true }).some(animation => animation.playState === 'running'));
await page.evaluate(() => {
  const section = document.querySelector('.product-information');
  window.scrollTo({ top: section.getBoundingClientRect().top + scrollY - 140, behavior: 'instant' });
});
console.log({ results, screenshot: await page.screenshot({ path: 'C:/xampp/htdocs/DanKhue_khachhang/tmp/product-typography-20261215/body500-desktop.png' }) });
await page.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
console.log(await audit('Điện thoại 390px'));
await page.click('loc=role:button[name="Yêu cầu báo giá sỉ"]');
console.log(await audit('Hộp báo giá'));
await page.cdp('DOM.enable');
await page.cdp('CSS.enable');
const documentTree = await page.cdp('DOM.getDocument');
const { nodeId } = await page.cdp('DOM.querySelector', { nodeId: documentTree.root.nodeId, selector: '.product-quick-specs dd' });
console.log({ actualBodyFont: await page.cdp('CSS.getPlatformFontsForNode', { nodeId }) });
