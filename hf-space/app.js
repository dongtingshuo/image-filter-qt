// Self-contained browser entry: no nested runtime module fetches.
// The worker imports the same pure implementation through filters.js.
// Browser-native implementations; independent of OpenCV.
const bounded = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const luminance = (r,g,b) => .299*r+.587*g+.114*b;
function blur(src,w,h,sigma){
  const radius=Math.ceil(3*sigma), weights=[];
  let sum=0;for(let k=-radius;k<=radius;k++){const v=Math.exp(-k*k/(2*sigma*sigma));weights.push(v);sum+=v}
  const tmp=new Float32Array(src.length), out=new Uint8ClampedArray(src.length);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(let c=0;c<3;c++){
    let v=0;for(let k=-radius;k<=radius;k++)v+=src[(y*w+bounded(x+k,0,w-1))*4+c]*weights[k+radius]/sum;
    tmp[(y*w+x)*4+c]=v;
  }
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(let c=0;c<3;c++){
    let v=0;for(let k=-radius;k<=radius;k++)v+=tmp[(bounded(y+k,0,h-1)*w+x)*4+c]*weights[k+radius]/sum;
    out[(y*w+x)*4+c]=v;
  }
  for(let i=3;i<out.length;i+=4)out[i]=src[i];return out;
}
export function applyFilter(src,w,h,mode,intensity=5){
  const out=new Uint8ClampedArray(src), s=bounded(Number(intensity)||5,1,10);
  if(mode==='original')return out;
  if(mode==='gaussian')return blur(src,w,h,.5+s*.4);
  if(mode==='gray'||mode==='invert'){
    for(let i=0;i<src.length;i+=4){
      const g=luminance(src[i],src[i+1],src[i+2]);
      for(let c=0;c<3;c++)out[i+c]=mode==='gray'?g:255-src[i+c];
    }return out;
  }
  const pix=(x,y,c)=>src[(bounded(y,0,h-1)*w+bounded(x,0,w-1))*4+c];
  if(mode==='emboss'){
    const amp=.35+s*.24;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(let c=0;c<3;c++)out[(y*w+x)*4+c]=128+amp*(pix(x+1,y+1,c)-pix(x-1,y-1,c));
    return out;
  }
  if(mode==='cartoon'){
    const sm=blur(src,w,h,1.3),step=Math.round(16+s*4), threshold=36-s*2;
    const lum=(x,y)=>luminance(pix(x,y,0),pix(x,y,1),pix(x,y,2));
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const edge=Math.abs(lum(x+1,y)-lum(x-1,y))+Math.abs(lum(x,y+1)-lum(x,y-1));const j=(y*w+x)*4;
      for(let c=0;c<3;c++)out[j+c]=edge>threshold?Math.round(sm[j+c]*.25):Math.round(sm[j+c]/step)*step;
    }return out;
  }
  throw Error('Unknown filter');
}

// A worker or Node can import the pure filter functions without starting the UI.
if (typeof document !== 'undefined') {
  const $ = id => document.getElementById(id);
  const original = $('original'), result = $('result');
  // A cross-origin embedded Space can deny workers or nested module loads.
  // Prefer local processing in an iframe; allow workers when opened directly.
  const embedded = typeof window !== 'undefined' && window.self !== window.top;
  let imageData, revision = 0, pending, worker, workerDisabled = embedded;
  let dispatchTimer, workerTimer, localTimer;

  function sample() {
    original.width = 800; original.height = 510;
    const c = original.getContext('2d'), g = c.createLinearGradient(0, 0, 800, 510);
    g.addColorStop(0, '#74aed4'); g.addColorStop(1, '#e6b298');
    c.fillStyle = g; c.fillRect(0, 0, 800, 510);
    for (let i = 0; i < 8; i++) {
      c.beginPath(); c.fillStyle = ['#e8d3a7', '#334d75', '#dd745a', '#83b9a8'][i % 4];
      c.arc(80 + i * 93, 245 + 70 * Math.sin(i), 65, 0, Math.PI * 2); c.fill();
    }
    c.fillStyle = '#24334c'; c.font = 'bold 32px system-ui';
    c.fillText('COLOR • FORM • EDGE', 34, 64); c.strokeStyle = '#fff';
    for (let i = 0; i < 16; i++) {
      c.beginPath(); c.moveTo(25 + i * 48, 430); c.lineTo(25 + i * 48, 480); c.stroke();
    }
    capture();
  }

  function capture() {
    imageData = original.getContext('2d').getImageData(0, 0, original.width, original.height);
    process();
  }

  function isPending(id) {
    return pending && id === pending.id && id === revision;
  }

  function complete(id, bytes, w, h) {
    if (!isPending(id)) return;
    clearTimeout(workerTimer);
    result.width = w; result.height = h;
    result.getContext('2d').putImageData(new ImageData(bytes, w, h), 0, 0);
    $('status').textContent = w + ' × ' + h + ' pixels • local processing';
    $('download').disabled = false;
    pending = undefined;
  }

  function fail(id, error) {
    if (!isPending(id)) return;
    clearTimeout(workerTimer);
    $('status').textContent = 'Could not apply filter: ' + (error.message || String(error));
    pending = undefined;
  }

  function runLocally(job) {
    clearTimeout(localTimer); clearTimeout(workerTimer);
    // Defer the synchronous filter until after the browser can show the status.
    // Private or sandboxed iframes may disallow module workers; the same local
    // pixel algorithm remains available without network access or a backend.
    localTimer = setTimeout(() => {
      if (!isPending(job.id)) return;
      try {
        const bytes = applyFilter(job.image.data, job.image.width, job.image.height, job.mode, job.strength);
        complete(job.id, bytes, job.image.width, job.image.height);
      } catch (error) {
        fail(job.id, error);
      }
    }, 0);
  }

  function useLocalFallback() {
    workerDisabled = true;
    clearTimeout(workerTimer);
    if (worker) {
      worker.onmessage = null; worker.onerror = null; worker.onmessageerror = null;
      worker.terminate(); worker = undefined;
    }
    if (pending) runLocally(pending);
  }

  function getWorker() {
    if (workerDisabled) return undefined;
    if (!worker) {
      try {
        worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
        worker.onmessage = ({ data }) => {
          if (!isPending(data.id)) return;
          if (data.error) { useLocalFallback(); return; }
          try {
            complete(data.id, new Uint8ClampedArray(data.buffer), data.w, data.h);
          } catch {
            useLocalFallback();
          }
        };
        worker.onerror = event => { event.preventDefault(); useLocalFallback(); };
        worker.onmessageerror = useLocalFallback;
      } catch {
        workerDisabled = true;
        return undefined;
      }
    }
    return worker;
  }

  function dispatch(job) {
    if (!isPending(job.id)) return;
    const target = getWorker();
    if (!target) { runLocally(job); return; }
    try {
      // Retain the canonical image data for recovery if the worker fails after
      // transfer. Only the worker's private copy is detached.
      const buffer = job.image.data.slice().buffer;
      target.postMessage({ id: job.id, buffer, w: job.image.width, h: job.image.height, mode: job.mode, strength: job.strength }, [buffer]);
      workerTimer = setTimeout(() => {
        if (isPending(job.id)) useLocalFallback();
      }, 10000);
    } catch {
      useLocalFallback();
    }
  }

  function process() {
    if (!imageData) return;
    clearTimeout(dispatchTimer); clearTimeout(localTimer); clearTimeout(workerTimer);
    const job = { id: ++revision, image: imageData, mode: $('mode').value, strength: Number($('strength').value) };
    pending = job;
    $('status').textContent = 'Processing…'; $('download').disabled = true;
    // Coalesce rapid slider input; obsolete worker results are ignored.
    dispatchTimer = setTimeout(() => dispatch(job), 55);
  }

  $('mode').onchange = process;
  $('strength').oninput = () => { $('value').textContent = $('strength').value; process(); };
  $('upload').onchange = async () => {
    const f = $('upload').files[0];
    if (!f) return;
    try {
      if (f.size > 25 * 1024 * 1024) throw Error('Please choose an image under 25 MiB.');
      const im = await createImageBitmap(f), scale = Math.min(1, 1200 / Math.max(im.width, im.height));
      original.width = Math.max(1, Math.round(im.width * scale));
      original.height = Math.max(1, Math.round(im.height * scale));
      original.getContext('2d').drawImage(im, 0, 0, original.width, original.height);
      im.close(); capture();
    } catch (e) {
      $('status').textContent = 'Could not open image: ' + e.message;
    }
  };
  $('download').onclick = () => result.toBlob(blob => {
    if (!blob) return;
    const url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = 'filtered-' + $('mode').value + '.png'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, 'image/png');

  sample();
}
