// Exercise the production encoder and history logic against in-memory frames.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {GIFEncoder,quantize,applyPalette} from '../gifenc.esm.js';
const data={};
const chrome={storage:{local:{
  get:async()=>({...data}),set:async obj=>Object.assign(data,obj),
  remove:async keys=>keys.forEach(k=>delete data[k])
}}};
const v=Object.assign(new EventTarget(),{duration:1,videoWidth:128,videoHeight:80});
Object.defineProperty(v,'src',{set(url){URL.revokeObjectURL(url);v.dispatchEvent(new Event('loadeddata'))}});
let seconds=0;
Object.defineProperty(v,'currentTime',{set(x){seconds=x;v.dispatchEvent(new Event('seeked'))}});
const document={createElement:()=>({getContext:()=>({drawImage(){},getImageData(){
 const data=new Uint8ClampedArray(128*80*4);
 for(let i=0;i<data.length;i+=4)data.set([i%256,seconds*255,165,255],i);
 return {data};
}})})};
const fetch=async()=>new Response('test');
const t=(_,english)=>english;
const src=readFileSync('convert.js','utf8');
const {record,encode}=eval('(()=>{'+src.slice(src.indexOf('function wait'),src.indexOf('async function processJob'))+';return {record,encode}})()');
const progress=[];
const gif=await encode({url:'sample'},{width:320,fps:12,colors:128},(value,text)=>progress.push(text));
const bytes=Buffer.from(await gif.arrayBuffer());
assert.equal(bytes.toString('ascii',0,6),'GIF89a');
assert.equal(bytes.at(-1),59);
assert(bytes.includes('NETSCAPE2.0'));
assert.equal(progress.filter(x=>x.startsWith('Encoding')).length,12);
v.duration=61;
await assert.rejects(encode({url:'sample'},{},()=>{}),/60/);
for(let i=0;i<53;i++)await record('test'+i);
assert.equal(Object.keys(data).length,50);
data.remember=false;await record('not-saved');assert(!data['saved:not-saved']);
console.log('GIF export, frame count, duration limit and history OK');
