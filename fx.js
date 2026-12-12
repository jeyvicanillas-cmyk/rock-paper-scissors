// Shared sounds (made with WebAudio, no files) and 3D background
let ac, muted = false;
const audio = () => { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); return ac; };
function tone(freq, end, dur, type = 'triangle', vol = .2, delay = 0) {
  if (muted) return;
  const a = audio(), t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(end, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur);
}
function slashSound(delay = 0) {
  if (muted) return;
  const a = audio(), t = a.currentTime + delay, n = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  n.buffer = a.createBuffer(1, a.sampleRate * .5, a.sampleRate);
  n.buffer.getChannelData(0).forEach((_, i, d) => d[i] = Math.random() * 2 - 1);
  f.type = 'bandpass'; f.Q.value = 3; f.frequency.setValueAtTime(6000, t); f.frequency.exponentialRampToValueAtTime(300, t + .45);
  g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(.6, t + .05); g.gain.exponentialRampToValueAtTime(.001, t + .48);
  n.connect(f).connect(g).connect(a.destination); n.start(t);
  tone(2400, 1800, .6, 'sine', .08, delay);
}
const SFX = {
  key: () => tone(900, 350, .08, 'square', .08),
  slash: slashSound,
  win: () => [392, 523, 659, 784].forEach((f, i) => tone(f, f, .25, 'triangle', .2, i * .1)),
  lose: () => tone(220, 55, .8, 'sawtooth', .15),
  draw: () => [330, 330].forEach((f, i) => tone(f, f, .15, 'triangle', .2, i * .18))
};

function initPage() {
  const mute = document.querySelector('.mute');
  mute.onclick = () => { muted = !muted; mute.textContent = muted ? 'Sound off' : 'Sound on'; };
  if (!window.THREE || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r = new THREE.WebGLRenderer({canvas: document.getElementById('bg'), alpha: true, antialias: true});
  r.setPixelRatio(1);              // speed: never render extra pixels on sharp screens
  r.shadowMap.enabled = false;     // speed: no real-time shadows
  const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(50, 1, .1, 100); c.position.z = 12;
  const m = new THREE.MeshStandardMaterial({color: 0xc8c8d4, metalness: .8, roughness: .25, emissive: 0x2a0208});
  const shards = Array.from({length: 40}, () => {
    const o = new THREE.Mesh(new THREE.OctahedronGeometry(.18), m);
    o.scale.set(.5, 4, .25);
    o.position.set((Math.random() - .5) * 24, (Math.random() - .5) * 14, -Math.random() * 10);
    o.rotation.z = Math.random() * 3; s.add(o); return o;
  });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(5, .04, 8, 120), new THREE.MeshBasicMaterial({color: 0xe3172f}));
  ring.position.z = -4;
  const light = new THREE.PointLight(0xff1030, 2); light.position.set(-5, 2, 4);
  const key = new THREE.DirectionalLight(0xffffff, .9); key.position.set(2, 3, 5);
  s.add(ring, light, key);
  const fit = () => { r.setSize(innerWidth, innerHeight, false); c.aspect = innerWidth / innerHeight; c.updateProjectionMatrix(); };
  addEventListener('resize', fit); fit();
  let lastDraw = 0;
  r.setAnimationLoop(t => {
    if (t - lastDraw < 1000 / 30 - 3) return;   // speed: draw about 30 frames per second
    lastDraw = t;
    shards.forEach(o => { o.rotation.y += .02; o.position.y += .016; if (o.position.y > 8) o.position.y = -8; });
    ring.rotation.x = 1.1 + Math.sin(t / 2000) * .2; ring.rotation.z = t / 3000;
    r.render(s, c);
  });
}

// Sword-spirit sounds (original, synthesised)
function hiss(dur, from, to, vol, delay = 0) {
  if (muted) return;
  const a = audio(), t = a.currentTime + delay, n = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  n.buffer = a.createBuffer(1, a.sampleRate * dur, a.sampleRate);
  n.buffer.getChannelData(0).forEach((_, i, d) => d[i] = Math.random() * 2 - 1);
  f.type = 'bandpass'; f.Q.value = 2;
  f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  n.connect(f).connect(g).connect(a.destination); n.start(t);
}
SFX.blade = (p = 1) => { hiss(.07, 7000, 4000, .25); [1250, 2030, 3170].forEach((f, i) => tone(f * p, f * p * .98, .28 - i * .06, 'sine', .09)); };
SFX.cut = () => { hiss(.22, 900, 7000, .5); tone(1800 , 2600, .3, 'sine', .07, .08); };
SFX.sheath = () => { hiss(.35, 5000, 800, .35); tone(180, 90, .12, 'square', .2, .34); };
SFX.burst = () => {
  hiss(.45, 200, 5000, .4);
  tone(150, 35, 1.3, 'sawtooth', .3, .4); tone(75, 30, 1.5, 'sine', .5, .4);
  hiss(1, 3000, 150, .5, .4);
  [587, 880, 1175].forEach((f, i) => tone(f, f * 1.01, 1.1, 'triangle', .07, .45 + i * .07));
};
