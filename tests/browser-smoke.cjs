async page => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.reload();
  await page.locator('#video-file').setInputFiles('.qa/source.mp4');
  await page.waitForFunction(() => !document.querySelector('#export').disabled);
  await page.locator('#title-text').fill('终末地测试');
  await page.locator('#timing summary').click();
  await page.locator('#start').fill('1');
  const whitePixelsAt = time => page.evaluate(async time => {
    await document.fonts.ready;
    const video = document.getElementById('player');
    await new Promise(resolve => {
      video.addEventListener('seeked', resolve, { once: true });
      video.currentTime = time;
    });
    const canvas = document.getElementById('preview');
    const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
    return pixels.filter((value, index) => index % 4 === 0 && value > 240).length;
  }, time);
  if (await whitePixelsAt(.3) !== 0 || await whitePixelsAt(1.4) < 200) {
    throw new Error('Titles must be visible only inside the configured interval');
  }
  await page.locator('#export').click();
  await page.locator('#cancel').click();
  await page.waitForFunction(() => document.querySelector('#status').textContent.includes('已取消'));
  const formats = await page.locator('#format option').evaluateAll(options => options.map(option => option.value));
  for (const format of formats) {
    await page.locator('#format').selectOption(format);
    await page.locator('#export').click();
    await page.locator('#download').waitFor({ timeout: 12000 });
    const result = page.waitForEvent('download');
    await page.locator('#download').click();
    await (await result).saveAs(`.qa/encoded.${format}`);
  }
  await page.screenshot({ path: '.qa/studio.png' });
  await page.setViewportSize({ width: 390, height: 844 });
  if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) {
    throw new Error('Mobile layout overflows horizontally');
  }
  if (errors.length) throw new Error(errors.join('\n'));
  console.log(`timed overlay, cancellation, mobile layout, and download: ${formats.join(', ')}`);
}
