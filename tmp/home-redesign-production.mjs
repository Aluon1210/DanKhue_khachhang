const task = await useTaskSpace('Dan Khue homepage implementation');
const page = task.page('p1');
const results = [];
const assert = (condition, name) => { if (!condition) throw new Error(name); results.push(name); };
await page.cdp('Emulation.setDeviceMetricsOverride', { width: 375, height: 844, deviceScaleFactor: 1, mobile: true });
await page.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
await page.goto('http://localhost:8082');
console.log((await page.snapshot()).slice(0, 1800));
await page.click('button[aria-label="Mở menu"]');
assert(await page.evaluate(() => document.querySelector('.home-menu-dialog').open), 'Mobile menu opens');
await page.keyboard.press('Escape');
assert(await page.evaluate(() => !document.querySelector('.home-menu-dialog').open), 'Escape closes mobile menu');
await page.click('loc=role:tab[name="Đồng phục"]');
assert(await page.evaluate(() => document.querySelector('[role=tab][aria-selected=true]').textContent === 'Đồng phục'), 'Uniform tab uses live data');
await page.keyboard.press('ArrowRight');
assert(await page.evaluate(() => document.querySelector('[role=tab][aria-selected=true]').textContent === 'Văn phòng phẩm'), 'Tabs respond to arrow keys');
await page.keyboard.press('Home');
assert(await page.evaluate(() => document.querySelector('[role=tab][aria-selected=true]').textContent === 'Bảo hộ lao động'), 'Home returns to first tab');
await page.click('.home-products-more');
assert(await page.evaluate(() => document.querySelector('.home-products-more').getAttribute('aria-expanded') === 'true'), 'Show more reveals remaining products');
await page.evaluate(() => document.querySelector('.u039-panel:not([hidden]) button.home-product-link').scrollIntoView({ block: 'center', behavior: 'instant' }));
await page.click('.u039-panel:not([hidden]) button.home-product-link >> nth=0');
await page.waitForFunction(() => !!document.querySelector('dialog[open].product-quote-dialog'), undefined, { timeout: 5000 });
assert(await page.evaluate(() => document.querySelector('dialog[open]').textContent.includes('Trang bị an toàn trên cao')), 'Quote dialog retains selected product');
await page.click('button[aria-label="Đóng biểu mẫu"]');
await page.click('.u044-q >> nth=1');
assert(await page.evaluate(() => document.querySelectorAll('.u044-it.open').length === 1 && document.querySelectorAll('.u044-q')[1].getAttribute('aria-expanded') === 'true'), 'FAQ opens one answer');
await page.keyboard.press('ArrowDown');
assert(await page.evaluate(() => document.activeElement === document.querySelectorAll('.u044-q')[2]), 'FAQ supports arrow key focus');
await page.click('.u044-q >> nth=1');
assert(await page.evaluate(() => !document.querySelector('.u044-it.open')), 'FAQ allows all answers closed');
await page.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
await page.click('.dk-hero-next');
await page.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
await page.waitForFunction(() => !document.querySelector('.dk-hero-next').disabled, undefined, { timeout: 3000 });
assert(await page.evaluate(() => document.querySelector('.home-banner-pager span').textContent.startsWith('2')), 'Banner completes after motion preference changes');
await page.click('.dk-hero-next');
assert(await page.evaluate(() => document.querySelector('.home-banner-pager span').textContent.startsWith('3')), 'Banner remains operable with reduced motion');
await page.click('.dk-consult button[type=submit]');
assert(await page.evaluate(() => document.querySelector('.dk-consult input:invalid')?.id === 'tu-van-ten'), 'Required field validation remains active');
await page.fill('#tu-van-ten', 'Kiểm tra giao diện');
await page.fill('#tu-van-dien-thoai', '0900000000');
await page.fill('#tu-van-email', 'invalid');
assert(await page.evaluate(() => !document.querySelector('#tu-van-email').validity.valid), 'Email validation remains active');
await page.fill('#tu-van-email', '');
// Intercept only this test page's Server Action fetch. No request reaches the server.
await page.evaluate(() => {
  window.homeOriginalFetch = window.fetch;
  window.homeMockResult = { error: 'Lỗi kiểm tra giao diện' };
  window.homeActionCalls = 0;
  window.fetch = async (input, init) => {
    const headers = new Headers(init?.headers);
    if (headers.has('Next-Action')) {
      window.homeActionCalls++;
      await new Promise(resolve => setTimeout(resolve, 150));
      return new Response('0:' + JSON.stringify({ a: window.homeMockResult }) + '\n', { headers: { 'content-type': 'text/x-component' } });
    }
    return window.homeOriginalFetch(input, init);
  };
});
await page.click('.dk-consult button[type=submit]');
await page.waitForFunction(() => !!document.querySelector('.dk-consult-error'), undefined, { timeout: 5000 });
assert(await page.evaluate(() => document.querySelector('.dk-consult-error').textContent === 'Lỗi kiểm tra giao diện'), 'Server error displays beside consultation form');
await page.evaluate(() => { window.homeMockResult = { ok: true }; });
await page.click('.dk-consult button[type=submit]');
await page.waitForFunction(() => document.querySelector('.dk-consult-note').dataset.success === 'true', undefined, { timeout: 5000 });
assert(await page.evaluate(() => !document.querySelector('.dk-consult-error') && window.homeActionCalls === 2), 'Retry succeeds with mocked Server Action and clears error');
await page.evaluate(() => { window.fetch = window.homeOriginalFetch; });
for (const theme of ['dark', 'light']) {
  await page.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: theme }, { name: 'prefers-reduced-motion', value: 'reduce' }] });
  assert(await page.evaluate(() => getComputedStyle(document.querySelector('.home-supply')).colorScheme === 'light'), `Brand light theme remains readable under ${theme} system setting`);
}
console.log(JSON.stringify(results, null, 2));
