const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const base='https://video.twimg.com/';
const gif=base+'tweet_video/abc-X.mp4?tag=123';
const video=base+'ext_tw_video/123/vid/avc1/';
const thumb='https://pbs.twimg.com/ext_tw_video_thumb/123/pu/img/test.jpg';
const node={currentSrc:'blob:https://x.com/abc',poster:thumb,style:{backgroundImage:''},
  getBoundingClientRect:()=>({height:100,bottom:120,top:20}),
  closest:()=>({querySelector:()=>({dateTime:'2026-01-05T20:00:00Z',closest:()=>({pathname:'/sample/status/50'})})}),
  querySelectorAll:()=>[]};
const ctx=vm.createContext({URL,innerHeight:800,document:{querySelectorAll:()=>[node]},
  performance:{getEntriesByType:()=>[gif,video+'320x180/a.mp4',video+'1280x720/b.mp4',video+'320x180/a.mp4?tag=1',video+'320x180/part.m4s'].map(name=>({name}))}});
vm.runInContext(fs.readFileSync('media.js','utf8')+'\n'+fs.readFileSync('content.js','utf8').split('chrome.runtime.onMessage')[0],ctx);
const result=ctx.collect();
assert.equal(result.length,2);
assert.equal(result[0].variants.length,2);
assert.equal(result[0].variants[0].size,'1280×720');
assert.equal(ctx.collect(node).length,1);
assert.equal(ctx.filename({...result[0],url:result[0].variants[0].url},'mp4'),'X_sample_2026-01-05_123_1280×720.mp4');
assert.equal(ctx.filename({url:gif,author:'../bad'},'gif'),'X_abc-X.gif');
for(const v of ['https://example.com/tweet_video/a.mp4',base+'tweet_video/../a.mp4',video+'320x180/seg/1.mp4',base+'tweet_video/a.m3u8'])assert.equal(ctx.media(v),undefined);
node.poster='https://pbs.twimg.com/tweet_video_thumb/abc-X.jpg';
assert.equal(ctx.collect(node)[0].variants[0].url,gif);
console.log('media, filtering, variants, association and filenames OK');
