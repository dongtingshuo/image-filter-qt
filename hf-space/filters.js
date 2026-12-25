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
