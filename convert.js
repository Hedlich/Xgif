import {GIFEncoder,quantize,applyPalette} from './gifenc.esm.js';
const v=$('video');
function wait(event,action){
  return new Promise((resolve,reject)=>{
    const timeout=setTimeout(fail,15000);
    function clean(){
      clearTimeout(timeout);
      v.removeEventListener(event,done);
      v.removeEventListener('error',fail);
    }
    function done(){clean();resolve()}
    function fail(){clean();reject(Error(t('解码失败，请选 MP4','Decode failed. Try MP4')))}
    v.addEventListener(event,done);
    v.addEventListener('error',fail);
    action();
  });
}
const mb=n=>(n/1048576).toFixed(2)+' MB';
async function encode(job,opts,show){
  const res=await fetch(job.url,{credentials:'omit',signal:AbortSignal.timeout(90000)});
  if(!res.ok)throw Error(t('源文件不可用','Source unavailable'));
  const total=+res.headers.get('Content-Length'),limit=150*1048576;
  const reader=res.body.getReader(),chunks=[];
  let bytes=0;
  while(true){
    const {value,done}=await reader.read();
    if(done)break;
    bytes+=value.length;
    if(bytes>limit||total>limit){await reader.cancel();throw Error(t('源文件超过 150 MB，请选 MP4','Over 150 MB. Choose MP4'))}
    chunks.push(value);
    show(total?0.2*bytes/total:0,t('读取中','Reading')+' · '+mb(bytes));
  }
  const blob=new Blob(chunks,{type:'video/mp4'});
  v.hidden=false;
  await wait('loadeddata',()=>v.src=URL.createObjectURL(blob));
  const d=v.duration;
  if(!(d>0 && d<=60 && v.videoWidth)) throw Error(t('超过 60 秒或视频无效，请选 MP4','Invalid or over 60 s. Choose MP4'));
  const scale=Math.min(1,+opts.width/Math.max(v.videoWidth,v.videoHeight));


  const c=document.createElement('canvas');
  const w=c.width=Math.max(1,Math.round(v.videoWidth*scale));
  const h=c.height=Math.max(1,Math.round(v.videoHeight*scale));
  const ctx=c.getContext('2d',{willReadFrequently:true});
  const count=Math.max(1,Math.min(Math.round(d*opts.fps),Math.floor(80000000/(w*h))));
  const gif=GIFEncoder();
  const time=i=>Math.round(i*d*100/count)*10;
  for(let i=0;i<count;i++){
    if(i) await wait('seeked',()=>v.currentTime=i*d/count);
    ctx.drawImage(v,0,0,w,h);
    const rgba=ctx.getImageData(0,0,w,h).data;
    const palette=quantize(rgba,+opts.colors);
    if(palette.length===1) palette.push([0,0,0]);
    gif.writeFrame(applyPalette(rgba,palette),w,h,{palette,delay:Math.max(20,time(i+1)-time(i)),repeat:0});
    show(.2+.78*(i+1)/count,t('编码中','Encoding')+' · '+w+'×'+h+' · '+(i+1)+' / '+count);
  }
  gif.finish();
  return new Blob([gif.bytesView()],{type:'image/gif'});
}
async function record(name){
  const data=await chrome.storage.local.get(null);
  if(data.remember===false)return;
  const key='saved:'+name;
  data[key]=Date.now();
  await chrome.storage.local.set({[key]:data[key]});
  await chrome.storage.local.remove(Object.keys(data).filter(k=>k.startsWith('saved:')).sort((a,b)=>data[b]-data[a]).slice(50));
}
async function processJob(job,opts,card){
  const bar=card.querySelector('progress'),label=card.querySelector('span');
  function show(n,text){bar.value=n;label.textContent=text}
  const name=filename(job,job.type);
  if((await chrome.storage.local.get('saved:'+name))['saved:'+name]&&!confirm(t('已下载，是否再次保存？','Already saved. Download again?')+'\n'+name)){
    show(0,t('已跳过','Skipped'));return;
  }
  let file;
  try{
    show(0,t('准备中','Preparing'));
    if(job.type==='gif')file=URL.createObjectURL(await encode(job,opts,show));
    const id=await chrome.downloads.download({url:file||job.url,filename:name,conflictAction:'uniquify'});
    for(;;){
      const [s]=await chrome.downloads.search({id});
      if(!s||s.state==='interrupted')throw Error(t('已中断或取消','Interrupted or cancelled'));
      const size=mb(s.bytesReceived)+(s.totalBytes>0?' / '+mb(s.totalBytes):'');
      if(s.state==='complete'){
        show(1,'✓ '+t('已保存','Saved')+' · '+mb(s.bytesReceived));
        await record(name);break;
      }
      show(file?0.99:s.totalBytes>0?s.bytesReceived/s.totalBytes:0,t('下载中','Downloading')+' · '+size);
      await new Promise(r=>setTimeout(r,350));
    }
  }catch(e){show(0,t('未完成','Failed')+' · '+e.message)}
  finally{
    if(file)URL.revokeObjectURL(file);
    if(v.src){URL.revokeObjectURL(v.src);v.removeAttribute('src');v.load();v.hidden=true}
  }
}
async function start(){
  const key=location.hash.slice(1);
  const jobs=(await chrome.storage.session.get(key))[key];
  if(!jobs?.length)throw Error(t('任务已过期，请重新选择。','Queue expired. Please select again.'));
  await chrome.storage.session.remove(key);
  const opts=await chrome.storage.local.get(prefs);
  const cards=jobs.map(job=>{
    const card=element('article','',$('main'));
    element('b',filename(job,job.type),card);
    element('progress','',card).value=0;
    element('span',t('等待中','Queued'),card);
    return card;
  });
  for(const [i,job] of jobs.entries()){
    $('#count').textContent=(i+1)+' / '+jobs.length;
    await processJob(job,opts,cards[i]);
  }
  $('#note').textContent=t('任务已结束，可关闭此页。','Queue finished. You can close this tab.');
}
start().catch(e=>$('#note').textContent=e.message);
