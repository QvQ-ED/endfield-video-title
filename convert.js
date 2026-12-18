self.onmessage = async ({ data: { source, mp4 } }) => {
  let failure = '无法加载转码组件，请检查网络后重试。';
  try {
    importScripts('./ffmpeg-core.js');
    const core = await createFFmpegCore();
    failure = '转码失败，请检查文件是否完整，或尝试较短的视频。';
    core.FS.writeFile('input', new Uint8Array(await source.arrayBuffer()));
    let last = -1;
    core.setProgress(({ progress }) => {
      const percent = Math.min(99, Math.max(0, Math.floor(progress * 100)));
      if (Number.isFinite(percent) && percent > last) {
        last = percent;
        self.postMessage({ percent });
      }
    });
    core.setLogger(({ message }) => {
      if (message.includes('matches no streams')) failure = '文件中没有视频画面，请选择含视频轨道的文件。';
    });
    const output = mp4 ? 'output.mp4' : 'output.webm';
    const codecs = mp4
      ? ['-c:v','libx264','-preset','ultrafast','-crf','19','-c:a','aac']
      : ['-c:v','libvpx','-deadline','realtime','-cpu-used','8','-b:v','4M','-c:a','libopus'];
    const code = core.exec('-i','input','-map','0:v:0','-map','0:a:0?',
      '-vf','scale=min(1920\\,iw):min(1920\\,ih):force_original_aspect_ratio=decrease:force_divisible_by=2',
      '-pix_fmt','yuv420p',...codecs,'-ac','2','-b:a','160k',output);
    if (code !== 0) throw new Error();
    const bytes = core.FS.readFile(output);
    self.postMessage({ bytes }, [bytes.buffer]);
  } catch {
    self.postMessage({ failure });
  }
};
