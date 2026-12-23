// Accept complete X media files only. Never download a playlist fragment.
function media(raw){
  if(!raw) return;
  let u;
  try {u=new URL(raw)} catch {return}
  if(u.username||u.password) return;
  const p=u.pathname;
  if(u.origin==='https://pbs.twimg.com'){
    const t=p.match(/^\/tweet_video_thumb\/([\w-]+)(?:\.\w+)?(?::\w+)?$/);
    if(t) return media('https://video.twimg.com/tweet_video/'+t[1]+'.mp4');
    const id=p.match(/^\/(?:ext_tw_video_thumb|amplify_video_thumb)\/(\d+)\//);
    if(id) return {id:id[1]};
  }
  if(u.origin!=='https://video.twimg.com')return;
  const gif=p.match(/^\/tweet_video\/([\w-]+)\.mp4$/);
  const movie=p.match(/^\/(?:ext_tw_video|amplify_video)\/(\d+)\/vid\/(?:avc1\/)?(?:(\d+)x(\d+)\/)?[\w-]+\.mp4$/);
  if(!gif&&!movie)return;
  const size=movie?.[2]?movie[2]+'×'+movie[3]:'';
  return {id:(gif||movie)[1],url:u.href,size,area:size?+movie[2]*movie[3]:0,gif:!!gif};
}
function filename(item,type){
  const m=media(item.url);
  if(!m?.url || !['gif','mp4'].includes(type))throw Error('Invalid media');
  return ['X',/^\w{1,20}$/.test(item.author||'')?item.author:'',
    /^\d{4}-\d\d-\d\d$/.test(item.date||'')?item.date:'',
    m.id.slice(0,70),type==='mp4'?m.size:''].filter(Boolean).join('_')+'.'+type;
}
