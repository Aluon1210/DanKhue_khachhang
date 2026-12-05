import fs from 'node:fs/promises';

const folder = 'C:/xampp/htdocs/DanKhue_khachhang/tmp/thiet-ke-trang-chu-dan-khue';
const task = await taskSpace('Duyệt phương án trang chủ Đan Khuê');
const page = task.page('p1');
console.log({ taskSpaceId: task.spaceId });

for (const [width, height, output] of [
  [1440, 900, 'dan-khue-trang-chu-de-xuat.png'],
  [390, 844, 'kiem-tra-dien-thoai.png'],
]) {
  await page.cdp('Emulation.setDeviceMetricsOverride', {
    width, height, deviceScaleFactor: 1, mobile: false,
  });
  await page.goto(`file:///${folder}/mo-phong.html`);
  await page.waitForLoadState('load');
  const details = await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.allSettled([...document.images].map((image) => image.decode()));
    return {
      title: document.title,
      width: innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      height: document.documentElement.scrollHeight,
      loadedFonts: [...document.fonts].filter((font) => font.status === 'loaded').length,
      brokenImages: [...document.images].filter((image) => !image.naturalWidth).map((image) => image.src),
      brokenAnchors: [...document.querySelectorAll('a[href^="#"]')].map((link) => link.hash.slice(1)).filter((id) => !document.getElementById(id)),
      sections: [...document.querySelectorAll('main section')].map((section) => [section.id, Math.round(section.getBoundingClientRect().height)]),
    };
  });
  console.log(details);
  const capture = await page.cdp('Page.captureScreenshot', {
    format: 'png', captureBeyondViewport: true, fromSurface: true,
    clip: { x: 0, y: 0, width, height: details.height, scale: 1 },
  });
  await fs.writeFile(`${folder}/${output}`, Buffer.from(capture.data, 'base64'));
}
