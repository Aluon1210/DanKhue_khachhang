import { spawn } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { setTimeout as wait } from 'node:timers/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';

const folder = new URL('./', import.meta.url);
const file = (name) => new URL(name, folder);
const homepage = process.argv[2];
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
  '--headless', '--remote-debugging-pipe', '--disable-gpu', '--no-first-run',
  '--no-sandbox',
  '--disable-background-networking', '--no-default-browser-check',
  `--user-data-dir=${fileURLToPath(file('du-lieu-chrome'))}`, 'about:blank',
], { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe', 'pipe', 'pipe'] });

const pending = new Map();
let nextId = 0;
let output = '';
let errors = '';
chrome.stderr.on('data', (chunk) => { errors += chunk; });
chrome.stdio[4].setEncoding('utf8').on('data', (chunk) => {
  output += chunk;
  const messages = output.split('\0');
  output = messages.pop();
  for (const message of messages) {
    const { id, result, error } = JSON.parse(message);
    const handler = pending.get(id);
    if (!handler) continue;
    pending.delete(id);
    clearTimeout(handler.timer);
    if (error) handler.reject(new Error(error.message));
    else handler.resolve(result);
  }
});
chrome.stdio[3].on('error', () => {});
chrome.stdio[4].on('error', () => {});

function send(method, params = {}, sessionId) {
  const id = ++nextId;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Chrome không phản hồi ${method}\n${errors}`)), 12000);
    pending.set(id, { resolve, reject, timer });
    chrome.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + '\0');
  });
}

try {
  const shell = await readFile(file('khung.html'), 'utf8');
  const lower = await readFile(file('phan-sau.html'), 'utf8');
  await writeFile(file('mo-phong.html'), shell.replace('<!-- PHAN_SAU -->', lower));

  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const page = (method, params) => send(method, params, sessionId);
  await page('Page.enable');
  await page('Emulation.setScrollbarsHidden', { hidden: true });
  const url = homepage ?? pathToFileURL(fileURLToPath(file('mo-phong.html'))).href;
  const viewports = homepage ? [
    [1440, 900, 'ba-nganh-hang-may-tinh.png'],
    [768, 900, 'ba-nganh-hang-may-tinh-bang.png'],
    [390, 844, 'ba-nganh-hang-dien-thoai.png'],
  ] : [
    [1440, 900, 'dan-khue-trang-chu-de-xuat.png'],
    [390, 844, 'dan-khue-trang-chu-dien-thoai.png'],
  ];

  for (const [width, height, outputName] of viewports) {
    await page('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
    await page('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    const navigation = await page('Page.navigate', { url });
    if (navigation.errorText) throw new Error(navigation.errorText);
    let ready = false;
    for (let attempt = 0; attempt < 100 && !ready; attempt++) {
      const state = await page('Runtime.evaluate', {
        expression: `location.href === ${JSON.stringify(url)} && document.readyState === 'complete'`,
        returnByValue: true,
      });
      ready = state.result.value;
      if (!ready) await wait(75);
    }
    if (!ready) throw new Error('Trang thiết kế chưa tải xong');
    if (homepage) {
      const { result } = await page('Runtime.evaluate', {
        expression: `(${async () => {
          const banner = document.querySelector('.dk-hero-image.is-active');
          await banner?.decode().catch(() => {});
          const toolBadge = document.querySelector('nextjs-portal');
          if (toolBadge) toolBadge.style.display = 'none';
          const nav = document.querySelector('.dk-categories');
          const bounds = nav.getBoundingClientRect();
          const cards = [...nav.querySelectorAll('.dk-category')].map((card) => {
            const { x, y, width, height, right } = card.getBoundingClientRect();
            return { name: card.querySelector('strong').textContent, href: card.getAttribute('href'), x, y, width, height, right };
          });
          return {
            cards, width: innerWidth, clipTop: Math.max(0, Math.floor(bounds.top - 57)),
            clipBottom: Math.ceil(bounds.bottom + 20),
          };
        }})()`, awaitPromise: true, returnByValue: true,
      });
      const { cards, width, clipTop, clipBottom } = result.value;
      console.log({ width, cards });
      if (cards.length !== 3 || new Set(cards.map(({ y }) => y)).size !== (width >= 768 ? 1 : 3)
          || cards.some((card) => card.x < 0 || card.right > width || !card.href.startsWith('/danh-muc/'))
          || Math.max(...cards.map((card) => card.width)) - Math.min(...cards.map((card) => card.width)) > 1) {
        throw new Error('Dải danh mục không hiển thị đúng ba thẻ có kích thước bằng nhau');
      }
      const shot = await page('Page.captureScreenshot', {
        format: 'png', captureBeyondViewport: true, fromSurface: true,
        clip: { x: 0, y: clipTop, width, height: clipBottom - clipTop, scale: 1 },
      });
      await writeFile(file(outputName), Buffer.from(shot.data, 'base64'));
      continue;
    }
    const evaluation = await page('Runtime.evaluate', {
      expression: `(${async () => {
        await document.fonts.ready;
        await Promise.allSettled([...document.images].map((image) => image.decode()));
        const css = (selector, property) => getComputedStyle(document.querySelector(selector))[property];
        const left = (selector) => document.querySelector(selector).getBoundingClientRect().left;
        return {
          title: document.title,
          width: innerWidth,
          scrollWidth: document.documentElement.scrollWidth,
          height: document.documentElement.scrollHeight,
          loadedFonts: [...document.fonts].filter((font) => font.status === 'loaded').length,
          brokenImages: [...document.images].filter((image) => !image.naturalWidth).map((image) => image.src),
          brokenAnchors: [...document.querySelectorAll('a[href^="#"]')].map((link) => link.hash.slice(1)).filter((id) => !document.getElementById(id)),
          sections: [...document.querySelectorAll('main section')].map((section) => [section.id, Math.round(section.getBoundingClientRect().height)]),
          typography: ['h1', 'main h2', '.catalogue-main h3', 'body'].map((selector) => [selector, css(selector, 'fontSize')]),
          leftInsets: ['.hero h1', '.catalogue-main h3', '#nhu-cau h2', '#ve-dan-khue h2', '#bao-gia h2'].map((selector) => [selector, left(selector)]),
          rowPadding: ['.dk-dia-diem-lien-he > div', '.dk-bao-gia-buoc li', '.dk-bao-gia-phieu dl > div'].map((selector) => [selector, css(selector, 'paddingTop')]),
        };
      }})()`, awaitPromise: true, returnByValue: true,
    });
    if (evaluation.exceptionDetails) throw new Error(JSON.stringify(evaluation.exceptionDetails));
    const details = evaluation.result.value;
    console.log(details);
    const capture = await page('Page.captureScreenshot', {
      format: 'png', captureBeyondViewport: true, fromSurface: true,
      clip: { x: 0, y: 0, width, height: details.height, scale: 1 },
    });
    await writeFile(file(outputName), Buffer.from(capture.data, 'base64'));
  }
} finally {
  if (chrome.exitCode === null) chrome.kill();
}
