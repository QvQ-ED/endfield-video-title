async page => {
  await page.reload();
  await page.evaluate(() => {
    const player = document.querySelector('#player');
    Object.defineProperty(player, 'videoWidth', { configurable: true, get() {
      delete player.videoWidth;
      return 0;
    } });
  });
  await page.locator('#video-file').setInputFiles('asset/yichang/org.mp4');
  await page.waitForFunction(() => !document.querySelector('#export').disabled ||
    document.querySelector('#status').classList.contains('error'), null, {timeout:120000});
  const status = await page.locator('#status').textContent();
  if (!status.includes('转码完成')) throw new Error(status);
  await page.locator('#export').click();
  await page.locator('#download').waitFor({timeout:20000});
  const result = page.waitForEvent('download');
  await page.locator('#download').click();
  await (await result).saveAs('.qa/hevc-result.mp4');
  return status;
}
