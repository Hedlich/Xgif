const $=s=>document.querySelector(s);
const zh=chrome.i18n.getUILanguage().startsWith('zh');
const t=(cn,en)=>zh?cn:en;
document.documentElement.lang=t('zh','en');
const prefs={width:'640',fps:'15',colors:'256',hover:true,remember:true};
for(const el of document.querySelectorAll('[data-en]'))if(!zh)el.textContent=el.dataset.en;
function element(tag,label,parent){
  const el=document.createElement(tag);
  el.textContent=label;
  parent.append(el);
  return el;
}
