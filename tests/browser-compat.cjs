async page => {
  await page.reload();
  await page.locator('#video-file').setInputFiles('.qa/audio-only.mp4');
  await page.waitForFunction(() => document.querySelector('#status').classList.contains('error'));
  const status = await page.locator('#status').textContent();
  if (!status.includes('没有可解码的画面') || !status.includes('H.264')) {
    throw new Error(`Missing conversion guidance: ${status}`);
  }
  if (await page.locator('#export').isEnabled()) throw new Error('An audio-only file cannot be exported');
  await page.locator('#video-file').setInputFiles('.qa/source.mp4');
  await page.waitForFunction(() => !document.querySelector('#export').disabled);
  if (!(await page.locator('#resolution').textContent()).includes('480 × 270')) {
    throw new Error('A supported MP4 must still load after the rejected file');
  }
}
