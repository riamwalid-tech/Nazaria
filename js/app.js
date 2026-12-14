const $=s=>document.querySelector(s),fmt=n=>new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR'}).format(n);
const ld=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return Array.isArray(v)?v:d}catch(e){return d}};
const sv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const byId=id=>P.find(p=>p.id===id),CN=Object.fromEntries(C),ACC=['ties','belts','neck','rings'];
let bag=ld('nz_bag2',[]).filter(i=>byId(i.id)),wish=ld('nz_wish2',[]).filter(i=>byId(i)),view=null,flt={},sort='f',last=null,tt;
const NAV=C.map(([k,l])=>[l,'cat:'+k]).concat([['Gift Ideas','gift:acc']]);
function img(id,alt){return `<img src="${IM[id]}" data-m="${id}" alt="${alt||''}" loading="lazy" decoding="async">`}
function fit(root){(root||document).querySelectorAll('img[data-m]').forEach(el=>{const b=el.parentElement,w=b.clientWidth,h=b.clientHeight;if(!w||!h)return;const [ar,fx,fy]=M[el.dataset.m],box=w/h;let px=50,py=50;
 if(ar<box){const v=ar/box;py=(1-v)?Math.min(1,Math.max(0,(fy-.36*v)/(1-v)))*100:0}else if(ar>box){const v=box/ar;px=(1-v)?Math.min(1,Math.max(0,(fx-.5*v)/(1-v)))*100:0}
 el.style.objectPosition=px+'% '+py+'%'})}
function card(p){const on=wish.includes(p.id);return `<div class="card"><button class="heart ${on?'on':''}" data-heart="${p.id}" aria-pressed="${on}" aria-label="${on?'Remove from':'Add to'} wishlist: ${p.n}">${on?'♥':'♡'}</button><button class="open" data-open="${p.id}"><div class="img">${img(p.id,p.n)}</div><b>${p.n}</b><i>${fmt(p.p)}</i></button></div>`}
const first=(c,n)=>P.filter(p=>p.c===c).slice(0,n);
function group(c,label,t,n){return `<section class="shelf"><small>${label}</small><h2>${t}</h2><div class="row4">${first(c,n||4).map(card).join('')}</div><button class="btn" data-shop="cat:${c}">Shop all ${CN[c]}</button></section>`}
function split(id,rev,t,c,cta){return `<section class="split ${rev?'rev':''}"><div class="img">${img(id,'')}</div><div class="t"><h2>${t}</h2><button class="btn" data-shop="cat:${c}">${cta}</button></div></section>`}
function page(){
 $('#hero').innerHTML=[23,81,62].map((id,i)=>`<div class="pn"><div style="position:absolute;inset:0">${img(id,'')}</div></div>`).join('')+`<div class="txt"><small>NEW SEASON</small><h1>The Holiday Edit</h1><div class="links"><button data-shop="all:1">Shop New In</button><button data-shop="gift:acc">Gift Ideas</button></div></div>`;
 $('#tiles').innerHTML=[['shirts',46],['tees',25],['polos',67],['pants',61],['ties',55],['belts',70],['neck',77],['rings',48]].map(([c,id])=>`<button class="tile" data-shop="cat:${c}"><div class="img">${img(id,CN[c])}</div><span>${CN[c]}</span></button>`).join('');
 if(!$('#reels').children.length)$('#reels').innerHTML=[8,34,27,46,36,10].map(id=>{const p=byId(id);return `<button class="reel" data-open="${id}"><div class="img">${img(id,p.n)}</div><b>${p.n}</b><i>${fmt(p.p)}</i></button>`}).join('');
 $('#shelves').innerHTML=group('shirts','SHIRTS','Everyday Shirts')+group('tees','T-SHIRTS','Oversized Tees')+split(47,0,'Polos for every season','polos','Shop Polos')+group('polos','POLOS','Polo Edit')+group('pants','TROUSERS AND JEANS','Wide-Leg Fits')+split(66,1,'Shirts that wear easy','shirts','Shop Shirts')+`<section class="shelf"><small>ACCESSORIES</small><h2>Finishing Touches</h2><div class="row4">${[70,37,77,48].map(id=>card(byId(id))).join('')}</div><button class="btn" data-shop="gift:acc">Shop Accessories</button></section>`;
 document.querySelectorAll('#hero img').forEach(i=>i.loading='eager');fit()}
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2200)}
function counts(){const n=bag.reduce((a,i)=>a+i.q,0);$('#bc').textContent=n||'';$('#wc').textContent=wish.length||''}
function persist(){sv('nz_bag2',bag);sv('nz_wish2',wish);counts()}
function filtered(){let r=P.filter(p=>(!flt.cat||p.c===flt.cat)&&(!flt.gift||ACC.includes(p.c))&&(!flt.q||(p.n+' '+CN[p.c]).toLowerCase().includes(flt.q)));if(sort==='a')r.sort((a,b)=>a.p-b.p);if(sort==='d')r.sort((a,b)=>b.p-a.p);return r}
function title(){if(flt.gift)return 'Gift Ideas';return flt.cat?CN[flt.cat]:'New In'}
function list(){const r=filtered();return `<div class="tools"><span>${r.length} ${r.length===1?'item':'items'}</span><label>Sort <select id="so"><option value="f">Featured</option><option value="a">Price: low to high</option><option value="d">Price: high to low</option></select></label></div>`+(r.length?`<div class="grid2">${r.map(card).join('')}</div>`:'<p class="empty">No items match. Try a different search or category.</p>')}
function render(){if(!view)return;const b=$('#db'),f=$('#df');f.hidden=true;
 if(view==='menu'){$('#dt').textContent='Menu';b.innerHTML='<div class="menu">'+NAV.map(([l,k],i)=>`<button data-shop="${k}" style="--i:${i}"><em>${String(i+1).padStart(2,'0')}</em><span>${l}</span><i aria-hidden="true">→</i></button>`).join('')+'<div class="msub"><button data-view="wish" style="--i:9">Wishlist</button><button data-view="bag" style="--i:10">Bag</button><a href="account.html" style="--i:11">Account</a></div></div>'}
 else if(view==='shop'){$('#dt').textContent=title();b.innerHTML=list();$('#so').value=sort}
 else if(view==='search'){$('#dt').textContent='Search';b.innerHTML='<input type="search" id="q" placeholder="Search shirts, belts, necklaces" aria-label="Search" value="'+(flt.q||'')+'"><div id="sr"></div>';sr()}
 else if(view==='wish'){$('#dt').textContent='Wishlist';b.innerHTML=wish.length?`<div class="grid2">${wish.map(i=>card(byId(i))).join('')}</div>`:'<p class="empty">Your wishlist is empty. Tap the heart on any item to save it.</p>'}
 else if(view==='bag'){$('#dt').textContent='Bag';if(!bag.length){b.innerHTML='<p class="empty">Your bag is empty.</p>';return}
  b.innerHTML=bag.map(i=>{const p=byId(i.id);return `<div class="row"><div class="img">${img(p.id,p.n)}</div><div class="m"><b>${p.n}</b><br>${fmt(p.p)}<div class="q"><button data-q="${p.id}:-1" aria-label="Decrease quantity">−</button> ${i.q} <button data-q="${p.id}:1" aria-label="Increase quantity">+</button> <button data-rm="${p.id}" style="border:0;text-decoration:underline;width:auto">Remove</button></div></div><b>${fmt(p.p*i.q)}</b></div>`}).join('');
  const t=bag.reduce((a,i)=>a+byId(i.id).p*i.q,0);f.hidden=false;f.innerHTML=`<div style="display:flex;justify-content:space-between"><span>Subtotal</span><b>${fmt(t)}</b></div><button class="btn" id="co">Checkout</button>`}
 else if(view.startsWith('p:')){const p=byId(+view.slice(2));$('#dt').textContent=p.n;const on=wish.includes(p.id);b.innerHTML=`<div class="pd"><div class="img">${img(p.id,p.n)}</div><h2>${p.n}</h2><p>${CN[p.c]} · ${fmt(p.p)}</p><p>${p.d}</p><button class="btn" data-add="${p.id}" style="background:var(--ink);color:#fff;margin:6px 6px 0 0">Add to bag</button><button class="btn" data-heart="${p.id}" aria-pressed="${on}">${on?'Remove from wishlist':'Add to wishlist'}</button></div>`}
 else if(view.startsWith('i:')){$('#dt').textContent=view.slice(2);b.innerHTML='<p class="empty">This page is not part of the demo yet.</p>'}
 requestAnimationFrame(()=>fit(b))}
function sr(){const q=($('#q')||{}).value||'';flt={q:q.trim().toLowerCase()};const r=q.trim()?filtered():[];$('#sr').innerHTML=q.trim()?(r.length?`<div class="grid2">${r.map(card).join('')}</div>`:'<p class="empty">No results for “'+q.replace(/[<>&"]/g,'')+'”.</p>'):'<p class="empty">Type to search the collection.</p>';fit($('#sr'))}
function open(v){if(!view)last=document.activeElement;view=v;render();$('#dr').classList.add('on');$('#scrim').classList.add('on');$('#dx').focus();document.body.style.overflow='hidden'}
function close(){view=null;$('#dr').classList.remove('on');$('#scrim').classList.remove('on');document.body.style.overflow='';if(last)last.focus()}
function shop(spec){flt={};sort='f';spec.split('|').forEach(x=>{const [k,v]=x.split(':');if(k!=='all')flt[k]=v});open('shop')}
function addBag(id){const i=bag.find(x=>x.id===id);i?i.q++:bag.push({id,q:1});persist();toast('Added to bag')}
function toggleW(id){wish=wish.includes(id)?wish.filter(x=>x!==id):[...wish,id];persist()}
function refresh(){page();reveal(true);counts();render()}
document.addEventListener('click',e=>{const t=e.target.closest('[data-view],[data-shop],[data-open],[data-heart],[data-add],[data-q],[data-rm],[data-info],#co,#dx,#scrim');if(!t)return;
 if(t.id==='dx'||t.id==='scrim')return close();
 if(t.id==='co')return toast('Demo store: checkout is not connected');
 if(t.dataset.view)return open(t.dataset.view);
 if(t.dataset.shop)return shop(t.dataset.shop);
 if(t.dataset.open)return open('p:'+t.dataset.open);
 if(t.dataset.info)return open('i:'+t.dataset.info);
 if(t.dataset.heart){const id=+t.dataset.heart;toggleW(id);toast(wish.includes(id)?'Saved to wishlist':'Removed from wishlist');return refresh()}
 if(t.dataset.add)return addBag(+t.dataset.add);
 if(t.dataset.q){const[id,d]=t.dataset.q.split(':');const i=bag.find(x=>x.id===+id);i.q+=+d;if(i.q<1)bag=bag.filter(x=>x!==i);persist();return render()}
 if(t.dataset.rm){bag=bag.filter(x=>x.id!==+t.dataset.rm);persist();return render()}});
document.addEventListener('input',e=>{if(e.target.id==='q')sr()});
document.addEventListener('change',e=>{if(e.target.id==='so'){sort=e.target.value;render()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&view)close();
 if(e.key==='Tab'&&view){const f=[...$('#dr').querySelectorAll('button,input,select')].filter(x=>!x.closest('[hidden]'));if(!f.length)return;const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
$('#nl').addEventListener('submit',e=>{e.preventDefault();const m=$('#nlm'),v=$('#em').value.trim();if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)){m.textContent='Enter a valid email address.';m.style.color='#a3202f';return}m.textContent='Thank you. You are subscribed.';m.style.color='var(--green)';$('#em').value=''});
const hd=document.querySelector('header'),sc=()=>hd.classList.toggle('solid',scrollY>40);addEventListener('scroll',sc,{passive:true});sc();
addEventListener('resize',()=>fit());addEventListener('load',()=>fit());
page();counts();
function initReels(){const el=$('#reels');if(!el)return;const orig=[...el.children],rm=matchMedia('(prefers-reduced-motion: reduce)');let setW=0,step=0,pos=0,last=0,lastI=0,hover=false,drag=null,supp=false,vis=true;
 function build(){el.querySelectorAll('[data-clone]').forEach(c=>c.remove());step=orig[1].offsetLeft-orig[0].offsetLeft;setW=step*orig.length;if(!setW)return;const n=1+Math.ceil(el.clientWidth/setW);for(let k=0;k<n;k++)orig.forEach(o=>{const c=o.cloneNode(true);c.dataset.clone=1;c.tabIndex=-1;c.setAttribute('aria-hidden','true');el.appendChild(c)});fit(el);el.scrollLeft=pos=setW}
 function wrap(){const s=el.scrollLeft;if(s>=2*setW)el.scrollLeft=s-setW;else if(s<setW)el.scrollLeft=s+setW}
 el.addEventListener('scroll',wrap,{passive:true});
 function tick(t){requestAnimationFrame(tick);const dt=Math.min(64,t-(last||t));last=t;if(!vis||rm.matches||document.hidden||!setW)return;if(hover||drag||t-lastI<1500){pos=el.scrollLeft;return}pos+=dt*0.04;if(pos>=2*setW)pos-=setW;el.scrollLeft=pos}
 const now=()=>performance.now();
 el.addEventListener('mouseenter',()=>hover=true);el.addEventListener('mouseleave',()=>{hover=false;lastI=now()-1000});
 el.addEventListener('focusin',()=>hover=true);el.addEventListener('focusout',()=>{hover=false;lastI=now()});
 ['touchstart','touchend','wheel'].forEach(ev=>el.addEventListener(ev,()=>lastI=now(),{passive:true}));
 el.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0){drag={x:e.clientX,s:el.scrollLeft,m:0};el.classList.add('dragging')}});
 addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x;drag.m=Math.max(drag.m,Math.abs(dx));el.scrollLeft=drag.s-dx});
 addEventListener('pointerup',()=>{if(!drag)return;if(drag.m>5)supp=true;drag=null;el.classList.remove('dragging');lastI=now();pos=el.scrollLeft});
 el.addEventListener('click',e=>{if(supp){e.preventDefault();e.stopPropagation();supp=false}},true);
 document.querySelectorAll('.rb').forEach(b=>b.addEventListener('click',()=>{lastI=now();el.scrollBy({left:(b.classList.contains('next')?2:-2)*step,behavior:rm.matches?'auto':'smooth'})}));
 new IntersectionObserver(([x])=>vis=x.isIntersecting).observe(el);
 let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(build,200)});
 build();requestAnimationFrame(tick)}
initReels();
document.body.classList.add('intro');setTimeout(()=>document.body.classList.remove('intro'),3200);
let io;
function reveal(instant){if(!io)io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
 document.querySelectorAll('.cream .orn,.cream small,.cream h2,#tiles .tile,.looks small,.looks h2,.looks .rw,#shelves .shelf>small,#shelves .shelf>h2,#shelves .shelf>.btn,#shelves .card,#shelves .split .t,#shelves .split .img,.social>*,.soc .si,footer .fcols>div,footer .legal').forEach(el=>{if(el.dataset.rv)return;el.dataset.rv=1;el.classList.add('rv');el.style.setProperty('--d',([...el.parentElement.children].indexOf(el)%4)*90+'ms');if(instant)el.classList.add('in');else io.observe(el)})}
const ic=p=>'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';
const SOC=[['instagram','Instagram','<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>'],['facebook','Facebook','<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>'],['tiktok','TikTok','<path d="M21 7.9v4a9.9 9.9 0 0 1-5-2v4.5a6.5 6.5 0 1 1-8-6.3v4.3a2.5 2.5 0 1 0 4 2V3h4.1A6 6 0 0 0 21 7.9z"/>'],['youtube','YouTube','<path d="M2.5 17a24.1 24.1 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.6 49.6 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.1 24.1 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.6 49.6 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/>'],['whatsapp','WhatsApp','<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z"/>'],['telegram','Telegram','<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4 20-7z"/>'],['x','X','<path d="M4 4l16 16M20 4 4 20"/>'],['email','Email','<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>']];
const SOCURL=Object.assign({instagram:'',facebook:'',tiktok:'',youtube:'',whatsapp:'',telegram:'',x:'',email:''},(window.NZ_CONFIG||{}).social||{});
$('#soc').innerHTML=SOC.map(([k,l,p])=>`<button class="si" data-soc="${k}" title="${l}" aria-label="Nazaria on ${l}">${ic(p)}</button>`).join('');
$('#soc').addEventListener('click',e=>{const b=e.target.closest('[data-soc]');if(!b)return;const u=SOCURL[b.dataset.soc];if(u)window.open(u,'_blank','noopener');else toast('Add your '+b.title+' link to activate this icon')});
reveal(false);

function accLabel(){const a=$('#acc');if(!a)return;let u=null;try{u=window.NZAuth&&NZAuth.user()}catch(e){}a.textContent=u&&u.name?u.name.split(' ')[0].slice(0,12):'Login';a.setAttribute('aria-label',u?'Your account':'Login or register')}
accLabel();addEventListener('pageshow',accLabel);addEventListener('storage',accLabel);
