// Only fetch previews as their cards approach the viewport.
const previews=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
    if(isIntersecting&&target.dataset.src){
      target.src=target.dataset.src;
      delete target.dataset.src;
    }else if(!isIntersecting)target.pause();
  }
},{rootMargin:'80px'});
let cards=[],historyNames=new Set();
async function historyList(){
  const data=await chrome.storage.local.get(null);
  const rows=Object.entries(data).filter(([k])=>k.startsWith('saved:')).sort((a,b)=>b[1]-a[1]);
  historyNames=new Set(rows.map(([k])=>k.slice(6)));
  $('#history').replaceChildren();
  for(const [k,date] of rows.slice(0,50))element('p',new Date(date).toLocaleDateString()+' · '+k.slice(6),$('#history'));
  if(!rows.length)$('#history').textContent=t('暂无下载','No downloads');
  for(const card of cards)card.refresh();
}
$('#clear').onclick=async()=>{
  const keys=Object.keys(await chrome.storage.local.get(null)).filter(k=>k.startsWith('saved:'));
  await chrome.storage.local.remove(keys);
  await historyList();
};
function update(){
  const n=cards.filter(c=>c.check.checked).length;
  $('#save').textContent=t('下载所选','Download')+' ('+n+')';
  $('#save').disabled=!n||n>50;
  $('#all').checked=n===cards.length;
  $('#all').indeterminate=!!n&&n<cards.length;
}
$('#all').onchange=()=>{for(const c of cards)c.check.checked=$('#all').checked;update()};
$('#save').onclick=()=>send(cards.filter(c=>c.check.checked).map(c=>c.job($('#format').value.toLowerCase())));
async function send(jobs){
  if(!await chrome.runtime.sendMessage({action:'queue',jobs}).catch(()=>false))
    $('#status').textContent=t('无法新建任务，请重试。','Could not start queue. Retry.');
}
function render(item){
  const card=$('template').content.firstElementChild.cloneNode(true);
  const check=card.querySelector('input'),select=card.querySelector('select'),v=card.querySelector('video');
  const job=type=>({...item.variants[select.selectedIndex],author:item.author,date:item.date,type});
  const [mp4,gif]=card.querySelectorAll('button');
  const label=card.querySelector('span');
  label.textContent=[item.author?'@'+item.author:'',item.date,
    [t('当前可见','Visible'),t('页面中','On page'),t('最近加载','Recent')][item.rank]].filter(Boolean).join(' · ');
  for(const variant of item.variants)element('option',variant.size||t('原始尺寸','Original'),select);
  function refresh(){
    const saved=['mp4','gif'].filter(type=>historyNames.has(filename(job(type),type)));
    card.querySelector('small').textContent=saved.length?'✓ '+saved.join(' / ').toUpperCase():'';
  }
  select.onchange=()=>{delete v.dataset.src;v.src=job('mp4').url;refresh()};
  v.dataset.src=job('mp4').url;
  previews.observe(v);
  refresh();
  check.onchange=update;
  mp4.onclick=()=>send([job('mp4')]);gif.onclick=()=>send([job('gif')]);
  cards.push({check,job,refresh});
  $('main').append(card);
}
let generation=0;
async function scan(){
  const ticket=++generation;
  previews.disconnect();cards=[];$('main').replaceChildren();$('#batch').hidden=true;
  const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
  const items=await chrome.tabs.sendMessage(tab.id,{action:'scan'}).catch(()=>null);
  if(ticket!==generation)return;
  $('#status').textContent=!items?t('请打开或刷新 X 页面，再试一次。','Open or refresh an X tab and retry.'):
    items.length?t('找到 '+items.length+' 个媒体 · 最多显示前 50 个',items.length+' found · showing up to 50'):
    t('请先播放媒体。暂不支持仅有分段流的视频。','Play media first. Stream-only videos are unsupported.');
  if(items?.length){
    items.slice(0,50).forEach(render);$('#batch').hidden=false;update();
  }
}
async function init(){
  const obj=await chrome.storage.local.get(prefs);
  for(const [key,value] of Object.entries(obj)){
    const el=$('#'+key),prop=typeof value==='boolean'?'checked':'value';
    el[prop]=value;
    el.onchange=()=>chrome.storage.local.set({[key]:el[prop]});
  }
  await historyList();await scan();
}
$('#scan').onclick=scan;
init();
