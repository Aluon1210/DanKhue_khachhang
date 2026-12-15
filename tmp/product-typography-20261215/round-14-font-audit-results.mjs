const task = await taskSpace(4);
const page = task.page("p1");
async function audit(section) {
  return { section, ...await page.evaluate(async () => {
    await document.fonts.ready;
    const elements = [...document.querySelectorAll('body *')].filter(node => node.getClientRects().length && ([...node.childNodes].some(child => child.nodeType === Node.TEXT_NODE && child.textContent.trim()) || node.matches('input, textarea, select')));
    const families = {};
    const mismatches = [];
    for (const node of elements) {
      const font = getComputedStyle(node).fontFamily;
      families[font] = (families[font] ?? 0) + 1;
      if (!/^['"]?Be Vietnam Pro(?: Product)?['"]?(?:,|$)/.test(font)) mismatches.push({ tag: node.tagName, text: node.textContent.trim().slice(0, 60), font });
      if (node.matches('input[placeholder], textarea[placeholder]')) {
        const placeholderFont = getComputedStyle(node, '::placeholder').fontFamily;
        if (!placeholderFont.includes('Be Vietnam Pro')) mismatches.push({ tag: node.tagName, placeholderFont });
      }
    }
    return { checkedElements: elements.length, families, mismatches, loadedProductFonts: [...document.fonts].filter(font => font.family.includes('Product') && font.status === 'loaded').map(font => font.weight) };
  }) };
}
const results = [await audit('Mô tả sản phẩm, đầu trang và chân trang')];
for (const name of ['Thông số kỹ thuật', 'Bảng giá theo số lượng', 'Đánh giá & bình luận']) {
  await page.click(`loc=role:tab[name="${name}"]`);
  results.push(await audit(name));
}
await page.click('loc=role:button[name="Yêu cầu báo giá sỉ"]');
results.push(await audit('Hộp báo giá'));
await page.cdp('DOM.enable');
await page.cdp('CSS.enable');
const doc = await page.cdp('DOM.getDocument');
const { nodeId } = await page.cdp('DOM.querySelector', { nodeId: doc.root.nodeId, selector: '#product-title' });
console.log({ results, renderedTitleFonts: await page.cdp('CSS.getPlatformFontsForNode', { nodeId }) });
