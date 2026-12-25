import {applyFilter} from './filters.js';
self.onmessage=({data:{id,buffer,w,h,mode,strength}})=>{try{const result=applyFilter(new Uint8ClampedArray(buffer),w,h,mode,strength);self.postMessage({id,buffer:result.buffer,w,h},[result.buffer])}catch(err){self.postMessage({id,error:String(err)})}};
