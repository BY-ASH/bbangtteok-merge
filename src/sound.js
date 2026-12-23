// 소리. 장치가 없거나 파일을 못 받아도 조용히 넘어가요.
export const FILES = ['drop', 'merge', 'combo', 'over'];
export const mergeRate = stage => 2 ** ((stage - 1) / 12);

// 다른 소리의 높낮이를 바꿔서 쓰는 소리
const TUNED = { tap: ['drop', 1.9], ready: ['combo', 1.5], fanfare: ['combo', 0.8], pick: ['drop', 1.5], remove: ['drop', 0.75], grow: ['merge', 1.6], shake: ['drop', 0.6], clean: ['combo', 1.25] };
const GAP = 0.06, VOLUME = 0.6; // 같은 소리 사이의 가장 짧은 간격(초), 크기

export function createSound(audio, muted = false) {
  const buffers = {}, last = {};
  let awake = false, out = null;
  if (audio) {
    out = audio.createGain();
    out.gain.value = VOLUME;
    out.connect(audio.destination);
  }

  function start(name, rate) {
    if (!buffers[name] || audio.currentTime - (last[name] ?? -1) < GAP) return;
    last[name] = audio.currentTime;
    const source = audio.createBufferSource();
    source.buffer = buffers[name];
    source.playbackRate.value = rate;
    source.connect(out);
    source.start();
  }

  return {
    async load(getFile) {
      if (!audio) return;
      await Promise.all(FILES.map(async name => {
        try { buffers[name] = await audio.decodeAudioData(await getFile(name)); } catch { /* 이 소리만 안 나요 */ }
      }));
    },
    // 브라우저는 손을 댄 다음에만 소리를 내게 해 줘요.
    wake() {
      if (!audio) return;
      awake = true;
      if (audio.state !== 'running') audio.resume().catch(() => {});
    },
    sleep() {
      if (!audio) return;
      awake = false;
      audio.suspend().catch(() => {});
    },
    setMuted(value) { muted = value; },
    play(events) {
      if (!audio || muted || !awake) return;
      for (const { name, stage, id } of events) {
        const [file, rate] = TUNED[name === 'skill' ? id : name] ?? [name, name === 'merge' ? mergeRate(stage) : 1];
        try { start(file, rate); } catch { /* 괜찮아요 */ }
      }
    },
  };
}
