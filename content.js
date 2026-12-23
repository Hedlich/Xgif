function collect(target){
  const map=new Map();
  function add(raw,rank,node){
    const m=media(raw);
    if(!m)return;
    const item=map.get(m.id)||{id:m.id,rank:3,variants:[]};
    if(rank<item.rank){
      item.rank=rank;
      const time=node?.closest('article')?.querySelector('a[href*="/status/"] time');
      item.author=time?.closest('a')?.pathname.match(/^\/(\w+)\/status\//)?.[1]||'';
      item.date=time?.dateTime?.slice(0,10)||'';
    }
    if(m.url&&!item.variants.some(v=>v.size===m.size))item.variants.push(m);
    map.set(m.id,item);
  }
  for(const r of performance.getEntriesByType('resource').reverse())add(r.name,2);
  const nodes=target?[target]:document.querySelectorAll('video,img[src*="tweet_video_thumb"],[style*="tweet_video_thumb"]');
  for(const el of nodes){
    const rect=el.getBoundingClientRect();
    const rank=rect.height&&rect.bottom>0&&rect.top<innerHeight?0:1;
    for(const src of [el.currentSrc,el.src,el.poster,el.style.backgroundImage.match(/url\(["']?([^"')]+)/)?.[1],
      ...Array.from(el.querySelectorAll('source'),s=>s.src)])add(src,rank,el);
  }
  return [...map.values()].filter(i=>i.variants.length&&(!target||i.rank<2))
    .sort((a,b)=>a.rank-b.rank).map(i=>({...i,variants:i.variants.sort((a,b)=>b.area-a.area)}));
}
chrome.runtime.onMessage.addListener((m,_,reply)=>{
  if(m.action==='scan')reply(collect());
});
let enabled=true;
chrome.storage.local.get({hover:true}).then(o=>enabled=o.hover);
chrome.storage.onChanged.addListener(c=>{if(c.hover){enabled=c.hover.newValue;hide()}});
let host,box;
function hide(){host?.remove();host=box=null}
document.addEventListener('pointerover',e=>{
  if(!enabled||host?.contains(e.target))return;
  const area=e.target.closest?.('[data-testid="videoPlayer"],[data-testid="videoComponent"],video');
  const video=area?.querySelector('video')||area?.closest('video');
  if(!video){hide();return}
  if(box===video)return;
  hide();
  const item=collect(video)[0];
  if(!item)return;
  box=video;
  const rect=video.getBoundingClientRect();
  if(rect.width<96||rect.height<48){hide();return}
  host=document.createElement('div');
  host.style.cssText='position:fixed;z-index:2147483646;top:'+Math.max(5,rect.top+10)+'px;left:'+(rect.right-92)+'px';
  const root=host.attachShadow({mode:'closed'});
  const b=document.createElement('button');
  b.style.cssText='background:#71edc8;color:#10201c;border:none;box-shadow:0 2px 12px #0005;border-radius:20px;padding:9px 15px;font:bold 14px Arial;cursor:pointer';
  const type=item.variants[0].gif?'gif':'mp4';
  b.textContent='↓ '+type.toUpperCase();
  b.title='Xgif';
  b.onclick=async ev=>{
    if(!ev.isTrusted||!box?.isConnected||collect(box)[0]?.id!==item.id)return hide();
    ev.stopPropagation();
    b.disabled=true;
    try{await chrome.runtime.sendMessage({action:'queue',jobs:[{...item.variants[0],author:item.author,date:item.date,type}]})}
    finally{hide()}
  };
  root.append(b);document.documentElement.append(host);
},true);
for(const event of ['scroll','resize','blur'])window.addEventListener(event,hide,true);
document.addEventListener('pointerout',e=>{if(!e.relatedTarget)hide()},true);
