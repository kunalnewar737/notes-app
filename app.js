const $=id=>document.getElementById(id), note=$('note'), store=localStorage;
const I={back:'<path d="M15 4l-8 8 8 8"/>',undo:'<path d="M9 4L3 10l6 6M3 10h12a5.5 5.5 0 010 11h-2"/>',
share:'<path d="M8 9H6v12h12V9h-2M12 15V2M8 6l4-4 4 4"/>',more:'<path stroke-width="3.6" d="M4 12h.1M12 12h.1M20 12h.1"/>',
done:'<path d="M5 13l5 5 9-12"/>',check:'<circle cx="5" cy="6" r="3"/><circle cx="5" cy="18" r="3"/><path d="M12 6h10M12 18h10"/>',
clip:'<path d="M20 11l-8.5 8.5a5 5 0 01-7-7L13 4a3.3 3.3 0 015 5l-8.500 8.500a1.700 1.700 0 01-2.400-2.400L15 7"/>',
pen:'<circle cx="12" cy="12" r="10"/><path d="M8 21l4-13 4 13M10 14h4"/>',table:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 15h18M12 4v16"/>',
new:'<path d="M12 4H5a2 2 0 00-2 2v13a2 2 0 002 2h13a2 2 0 002-2v-7M10 14l11-11"/>'};
const icon=(el,n)=>el.innerHTML=`<svg viewBox="0 0 24 24">${I[n]}</svg>`;
['back','undo','share','more','done','check','new'].forEach(n=>icon($(n),n));icon($('check2'),'check');
document.querySelectorAll('[data-i]').forEach(e=>icon(e,e.dataset.i));

let history=JSON.parse(store.history||'[]'), prev=note.value=store.note||'', last=0;
function ui(){$('undo').disabled=!history.length;$('share').disabled=!note.value}
function save(){store.note=prev=note.value;store.history=JSON.stringify(history.slice(-100));ui()}
note.addEventListener('input',e=>{const now=Date.now();
  if(now-last>800||e.data===' '||e.inputType!=='insertText')history.push(prev);
  last=now;save()});
function set(v){history.push(note.value);note.value=v;last=0;save()}
// keep the keyboard open when tapping toolbar buttons
document.querySelectorAll('.bar button:not(#done)').forEach(b=>b.onpointerdown=e=>e.preventDefault());

function mode(edit){$('done').hidden=!edit;$('format').hidden=!edit;$('bottom').hidden=edit}
note.onfocus=()=>mode(true);note.onblur=()=>mode(false);
$('done').onclick=()=>{save();note.blur()};
$('back').onclick=()=>note.blur();
$('undo').onclick=()=>{const text=note.value;if(!text.trim())return;note.blur();set('');send(text)};
$('new').onclick=()=>{if(!note.value||confirm('Clear this note?')){set('');note.focus()}};
const checklist=()=>{const s=note.selectionStart,v=note.value,i=v.lastIndexOf('\n',s-1)+1;set(v.slice(0,i)+'○ '+v.slice(i));note.focus();note.setSelectionRange(s+2,s+2)};
$('check').onclick=$('check2').onclick=checklist;
document.querySelectorAll('.na').forEach(b=>b.onclick=()=>toast('Not in this version'));
$('share').onclick=()=>navigator.share?navigator.share({text:note.value}).catch(()=>{}):navigator.clipboard.writeText(note.value).then(()=>toast('Copied'));
function toast(t){const d=document.createElement('div');d.textContent=t;d.className='g';d.style.cssText='position:fixed;top:45%;left:50%;transform:translateX(-50%);padding:10px 18px;white-space:nowrap';document.body.append(d);setTimeout(()=>d.remove(),2200)}

// keep the format bar just above the native keyboard
const vv=window.visualViewport;
function place(){const k=Math.max(0,innerHeight-vv.height-vv.offsetTop);
  $('format').style.bottom=k?k+8+'px':'';$('top').style.transform=`translateY(${vv.offsetTop}px)`;note.style.bottom=k+'px'}
vv.onresize=vv.onscroll=place;

const dark=matchMedia('(prefers-color-scheme:dark)');
function theme(){const t=$('theme').value=store.theme||'system';const d=t==='dark'||t==='system'&&dark.matches;
  document.documentElement.dataset.theme=d?'dark':'light';document.querySelector('[name=theme-color]').content=d?'#000000':'#ffffff'}
$('theme').onchange=e=>{store.theme=e.target.value;theme()};dark.onchange=theme;theme();

$('code').value=store.code||=crypto.randomUUID();
$('code').onchange=async e=>{const s=await sub();if(s){await api({action:'unsubscribe',endpoint:s.endpoint}).catch(()=>{});await s.unsubscribe()}store.code=e.target.value.trim();status()};
async function api(body){const r=await fetch(CONFIG.functionUrl,{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({code:store.code,...body})});
  const j=await r.json();if(!r.ok)throw Error(j.error||r.status);return j}
async function send(text){try{const r=await api({action:'notify',text});
  if(!r.sent)toast(r.total?'Notification failed':'No device registered')}catch{toast('Notification not sent')}}
const supported='serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window;
if(supported)navigator.serviceWorker.register('sw.js');
const sub=async()=>supported?(await navigator.serviceWorker.ready).pushManager.getSubscription():null;
async function status(msg){const s=await sub();$('enable').checked=!!s;
  $('status').textContent=msg||(!supported?'Push is unavailable here. On iPhone, add to Home Screen first.':
  `Permission: ${Notification.permission}${Notification.permission==='denied'?' (allow it in iPhone Settings > Notifications)':''}. This device: ${s?'subscribed':'not subscribed'}.`)}
$('enable').onchange=async e=>{try{
  if(e.target.checked){if(await Notification.requestPermission()!=='granted')return status();
    const reg=await navigator.serviceWorker.ready;
    const s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:CONFIG.vapidPublicKey});
    try{await api({action:'subscribe',subscription:s})}catch(x){await s.unsubscribe();throw x}}
  else{const s=await sub();if(s){await api({action:'unsubscribe',endpoint:s.endpoint});await s.unsubscribe()}}
  status()}catch(x){status('Could not update: '+x.message)}};
$('more').onclick=()=>{note.blur();$('settings').showModal();status()};
$('test').onclick=async()=>{try{const r=await api({action:'notify'});status(`Push service accepted ${r.sent} of ${r.total}. Check the receiving device.`)}catch(x){status('Failed: '+x.message)}};
ui();
const fix=()=>{scrollTo(0,0);place();note.style.transform=`translateY(${vv.offsetTop}px)`};
vv.onresize=vv.onscroll=fix;
note.addEventListener('focus',()=>setTimeout(fix,300));
document.addEventListener('visibilitychange',()=>{if(document.hidden)note.blur();else setTimeout(fix,300)});
