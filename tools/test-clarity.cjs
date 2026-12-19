const vm = require('node:vm');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const code = fs.readFileSync(__dirname + '/../js/clarity-consent.js', 'utf8');
function run({path='/',query='',hash='',referrer='',stored=null,external=false,blockedStorage=false}={}) {
 const elements=[], events={}, cookies=[];
 const timers = new Map();
 let now = Date.now(), nextTimer = 0;
 const setTimeout = (callback, delay) => {
  const id = ++nextTimer;
  timers.set(id, {callback, delay, due: now + delay});
  return id;
 };
 const advance = ms => {
  const end = now + ms;
  for (const [id, timer] of timers) {
   if (timer.due > end) break;
   timers.delete(id);
   now = timer.due;
   timer.callback();
  }
  now = end;
 };
 const make=tag=>({tag,focus(){this.focused=true},children:[],dataset:{},setAttribute(k,v){this[k]=v},appendChild(e){this.children.push(e);elements.push(e)},append(...es){es.forEach(e=>this.appendChild(e))},addEventListener(k,fn){this[k]=fn},remove(){this.removed=true},showModal(){this.open=true},close(){this.open=false}});
 const head=make('head'),body=make('body');let value=stored,reloads=0;
 const footer=make('footer');
 const document={currentScript:{dataset:{project:'abc123',consent:external?'external':'',paths:'/,/index.php,/refbook.sk.php,/privacy.php,/terms.php,/privacy,/terms'},src:'https://example.com/js/clarity-consent.js',closest(selector){return selector==='footer'?footer:null}},head,body,documentElement:{lang:'sk',setAttribute(k,v){this[k]=v}},createElement:make,contains(el){return elements.includes(el)},get cookie(){return ''},set cookie(c){cookies.push(c)}};
 document.referrer=referrer;
 document.addEventListener = (name, handler) => { events[name] = handler; };
 const window={addEventListener(k,fn){events[k]=fn},removeEventListener(k){delete events[k]}};
 const location={pathname:path,search:query,hash,origin:'https://sub.example.com',hostname:'sub.example.com',reload(){reloads++}};
 const documentElement=document.documentElement;
 const localStorage={getItem(){return value},setItem(k,v){if(blockedStorage) throw new Error('Storage unavailable'); value=v},removeItem(){if(blockedStorage) throw new Error('Storage unavailable'); value=null}};
 vm.runInNewContext(code,{document,window,location,localStorage,URL,URLSearchParams,Date:{now:()=>now},setTimeout,clearTimeout:id=>timers.delete(id)});
 const updateStorage = (next, key='clarity-consent-v1-abc123') => {
  value=next;
  events.storage({storageArea:localStorage,key});
 };
 return {elements,events,window,body,footer,documentElement,cookies,localStorage,updateStorage,advance,get expiryDelay(){return timers.values().next().value?.delay},get reloads(){return reloads},get value(){return value},scripts:()=>elements.filter(e=>e.tag==='script')};
}
let s=run();assert.equal(s.scripts().length,0);let accept=s.elements.find(e=>e.textContent==='Povoliť analytiku');accept.click();assert.equal(s.scripts().length,1);assert.equal(s.scripts()[0].src,'https://www.clarity.ms/tag/abc123');assert.equal(s.body['data-clarity-mask'],'true');assert.equal(s.documentElement['data-clarity-mask'],'true');assert.equal(s.window.clarity.q[0][1].ad_Storage,'denied');
s.elements.find(e=>e.textContent==='Nastavenia analytiky').click();s.elements.filter(e=>e.textContent==='Odmietnuť').at(-1).click();assert.equal(s.reloads,1);assert.equal(JSON.parse(s.value).granted,false);assert.ok(s.cookies.some(c=>c.includes('Domain=.example.com')));assert.ok(s.cookies.some(c=>c.startsWith('_clck=') && c.includes('Secure') && c.includes('SameSite=None')));
s=run({path:'/refbook.sk.php',query:'?data=42',stored:JSON.stringify({granted:true,expires:Date.now()+10000})});assert.equal(s.body['data-clarity-mask'],'true');assert.equal(s.documentElement['data-clarity-mask'],'true');assert.equal(s.scripts().length,1);
s=run();s.elements.find(e=>e.textContent==='Odmietnuť').click();assert.equal(s.scripts().length,0);
for(const path of ['/login.php','/calculator.php','/admin.php'])assert.equal(run({path}).elements.length,0);
for (const path of ['/privacy.php','/privacy']) {
 s=run({path});
 assert.equal(s.elements.some(e=>e.textContent==='Povoliť analytiku'),false);
 s.elements.find(e=>e.textContent==='Nastavenia analytiky').click();
 assert.ok(s.elements.some(e=>e.textContent==='Povoliť analytiku'));
}
for(const path of ['/terms.php','/terms'])assert.ok(run({path}).elements.some(e=>e.textContent==='Povoliť analytiku'));
assert.equal(run({query:'?token=private'}).elements.length,0);
assert.ok(run({path:'/refbook.sk.php',query:'?data=1'}).elements.some(e=>e.textContent==='Povoliť analytiku'));
assert.equal(run({path:'/refbook.sk.php',query:'?data=1&token=private'}).elements.length,0);
assert.equal(run({path:'/',query:'?data=1'}).elements.length,0);
const granted=JSON.stringify({granted:true,expires:Date.now()+10000});
for (const query of ['?data=abc','?data=1&data=2','?data[]=1','?data=0','?data=01','?data=%31','']) {
 assert.equal(run({path:'/refbook.sk.php',query,stored:granted}).elements.length,0);
}
for (const query of ['?lang=private','?slug=private','?page=private','?category=private']) {
 assert.equal(run({query,stored:granted}).elements.length,0);
}
assert.equal(run({hash:'#private',stored:granted}).elements.length,0);
assert.equal(run({hash:'#obsah',stored:granted}).scripts().length,1);
for (const referrer of ['https://sub.example.com/?page=private','https://other.example.com/refbook.sk.php?data=1']) {
 assert.equal(run({referrer,stored:granted}).elements.length,0);
}
assert.equal(run({referrer:'https://sub.example.com/refbook.sk.php?data=1',stored:granted}).scripts().length,1);
s=run({stored:JSON.stringify({granted:true,expires:Date.now()-1})});assert.equal(s.scripts().length,0);
s=run({stored:JSON.stringify({granted:true,expires:Date.now()+10000})});assert.equal(s.scripts().length,1);
s=run({external:true});assert.equal(s.scripts().length,0);s.events['site:analytics-consent']({detail:true});s.events['site:analytics-consent']({detail:true});assert.equal(s.scripts().length,1);s.events['site:analytics-consent']({detail:false});assert.equal(s.reloads,1);
s=run();
const firstDialog=s.elements.find(e=>e.tag==='dialog');
const settings=s.footer.children[0];
assert.equal(firstDialog.open,true);
firstDialog.cancel({preventDefault(){}});
assert.equal(firstDialog.open,false);
assert.equal(JSON.parse(s.value).granted,false);
settings.click();
const settingsDialog=s.elements.filter(e=>e.tag==='dialog').at(-1);
settingsDialog.cancel({preventDefault(){}});
assert.equal(settings.focused,true);
assert.equal(settings['aria-expanded'],'false');
for (const [value,key] of [
 [null,null],
 [null,undefined],
 [JSON.stringify({granted:false,expires:Date.now()+10000}),undefined],
 [JSON.stringify({granted:true,expires:'invalid'}),undefined],
 [JSON.stringify({granted:true,expires:Date.now()-1}),undefined],
]) {
 s=run({stored:granted});
 s.updateStorage(value,key);
 assert.equal(s.reloads,1);
 assert.equal(s.window.clarity.q.at(-1)[1].analytics_Storage,'denied');
 assert.ok(s.cookies.some(c=>c.startsWith('_clsk=; Max-Age=0')));
}
s=run({stored:granted});
s.localStorage.setItem('',null);
s.events.pageshow({persisted:true});
assert.equal(s.reloads,1);
s=run();
s.updateStorage(granted);
assert.equal(s.scripts().length,1);
s=run();
s.updateStorage(JSON.stringify({granted:false,expires:Date.now()+10000}));
assert.equal(s.elements.find(e=>e.tag==='dialog').open,false);
s=run({stored:granted});
const firstExpiry = s.expiryDelay;
s.updateStorage(JSON.stringify({granted:true,expires:Date.now()+20000}));
s.advance(firstExpiry);
assert.equal(s.reloads,0);
s.advance(s.expiryDelay);
assert.equal(s.reloads,1);
assert.equal(s.window.clarity.q.at(-1)[1].analytics_Storage,'denied');
assert.equal(s.expiryDelay,undefined);
for (const blockedStorage of [false,true]) {
 s=run({blockedStorage});
 s.elements.find(e=>e.textContent==='Povoliť analytiku').click();
 assert.equal(s.expiryDelay,2 ** 31 - 1);
 s.advance(180 * 86400000 - 1);
 assert.equal(s.reloads,0);
 s.advance(1);
 assert.equal(s.reloads,1);
 assert.ok(s.cookies.some(c=>c.startsWith('_clck=; Max-Age=0')));
}
assert.equal(run({referrer:'not a url',stored:granted}).elements.length,0);
s=run();
s.elements.find(e=>e.textContent==='Odmietnuť').click();
assert.equal(s.scripts().length,0);
assert.equal(s.expiryDelay,2 ** 31 - 1);
s.advance(180 * 86400000 - 1);
assert.equal(s.elements.some(e=>e.tag==='dialog' && e.open),false);
s.advance(1);
assert.equal(s.value,null);
assert.equal(s.scripts().length,0);
assert.equal(s.elements.filter(e=>e.tag==='dialog' && e.open).length,1);
s=run({stored:JSON.stringify({granted:false,expires:Date.now()+10000})});
assert.equal(s.elements.some(e=>e.tag==='dialog'),false);
s.advance(s.expiryDelay);
assert.equal(s.value,null);
assert.equal(s.elements.filter(e=>e.tag==='dialog' && e.open).length,1);
s=run({path:'/privacy.php',stored:JSON.stringify({granted:false,expires:Date.now()+10000})});
s.advance(s.expiryDelay);
assert.equal(s.value,null);
assert.equal(s.elements.some(e=>e.tag==='dialog'),false);
s=run({stored:JSON.stringify({granted:false,expires:Date.now()+100000})});
s.updateStorage(null,null);
assert.equal(s.expiryDelay,undefined);
assert.equal(s.elements.filter(e=>e.tag==='dialog' && e.open).length,1);
s=run({blockedStorage:true});
s.elements.find(e=>e.textContent==='Odmietnuť').click();
s.advance(180 * 86400000);
assert.equal(s.scripts().length,0);
assert.equal(s.elements.filter(e=>e.tag==='dialog' && e.open).length,1);
console.log('PASS: consent gating, project ID, masking, revocation, cookies, expiry, duplicate prevention, private paths and tokens.');

