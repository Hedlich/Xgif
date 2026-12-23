importScripts('media.js');
chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
  if(msg.action!=='queue'||sender.id!==chrome.runtime.id)return;
  (async()=>{
    if(!Array.isArray(msg.jobs)||!msg.jobs.length||msg.jobs.length>50)throw Error();
    for(const j of msg.jobs)filename(j,j.type);
    const key=crypto.randomUUID();
    await chrome.storage.session.set({[key]:msg.jobs});
    try{await chrome.tabs.create({url:chrome.runtime.getURL('convert.html#'+key)})}
    catch(e){await chrome.storage.session.remove(key);throw e}
  })().then(()=>reply(true),()=>reply(false));
  return true;
});
