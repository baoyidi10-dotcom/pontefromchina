'use strict';
/* The paper layer is useful even with media turned off. */
const Ponte = (() => {
 const root = document.documentElement;
 const lang = root.dataset.lang;
 const t = (en,pt,zh) => ({en,pt,zh})[lang];
 const one = (s,ctx = document) => ctx.querySelector(s);
 const all = (s,ctx = document) => [...ctx.querySelectorAll(s)];
 const media = window.matchMedia('(prefers-reduced-motion: reduce)');
 const reduced = () => media.matches;
 const clamp = (value, low = 0, high = 1) => Math.min(high,Math.max(low,value));

 const mast = one('.mast');
 const menu = one('#navigator');
 const languages = one('.language');
 const layer = () => one('dialog[open]');
 const origins = new WeakMap();
 const focus = el => { if (el) el.focus({preventScroll:true}); };
 const signal = (node,type) => node.dispatchEvent(new Event(type));
 const locked = () => {
   root.classList.toggle('has-overlay', !!layer());
   signal(document,'ponte:layer');
 };
 const close = (node,restore=true) => {
   if (!node?.open) return;
   const origin = origins.get(node);
   node.close();
   origins.delete(node);
   signal(node,'ponte:reset');
   locked();
   if (restore && origin?.isConnected) focus(origin);
 };
 const show = (node,from=document.activeElement) => {
   if (!node || node.open) return;
   languages.open = false;
   if (menu.open && node !== menu) {
     from = origins.get(menu);
     close(menu,false);
   }
   origins.set(node,from);
   node.showModal();
   if(node===menu) focus(one('[data-close]',node));
   node.scrollTop = 0;
   locked();
   signal(node,'ponte:open');
 };
 const closeAll = () => all('dialog[open]').reverse().forEach(node => close(node,false));
 // Native dialogs provide inert siblings, platform Escape behaviour and a keyboard focus loop.
 all('dialog').forEach(node => {
   let pressOutside = false;
   function outside(e){
     const r = node.getBoundingClientRect();
     return e.target===node && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom);
   }
   node.addEventListener('pointerdown',e => {pressOutside=outside(e)});
   node.addEventListener('click',e => {
     if (pressOutside && outside(e)) close(node);
     pressOutside=false;
   });
   node.addEventListener('cancel',e => {e.preventDefault();close(node)});
   node.addEventListener('close',() => {
     if (node.open || !origins.has(node)) return;
     origins.delete(node);
     signal(node,'ponte:reset');
     locked();
   });
 });
 window.addEventListener('pagehide',() => {closeAll();languages.open=false});
 const copy = async text => {
   // No fallback app URL. On an insecure origin the user selects the visible text.
   if (!navigator.clipboard?.writeText) return false;
   try {await navigator.clipboard.writeText(text);return true} catch {return false}
 };
 let questionTimer;
 const selectText = node => {
   const range=document.createRange();
   range.selectNodeContents(node);
   const selection=getSelection();
   selection.removeAllRanges();
   selection.addRange(range);
 };
 document.addEventListener('click',async e => {
   const hit = e.target.closest('button,a,summary');
   if (!languages.contains(e.target)) languages.open=false;
   if (!hit || e.defaultPrevented) return;
   if (hit.matches('[data-close]')) close(hit.closest('dialog'));
   else if (hit.matches('[data-menu]')) show(menu,hit);
   else if (hit.matches('[data-talk]')) show(one('#direct'),hit);
   else if (hit.matches('[data-wechat]')) {
     one('#wechat .status').textContent='';
     show(one('#wechat'),hit);
   } else if (hit.matches('[data-credits]')) show(one('#credits'),hit);
   else if (hit.matches('[data-zoom]')) show(one('#detail'),hit);
   else if (hit.matches('[data-question]')){
     const question=one('#supplier-question');
     const status=one('.question-tools [role=status]');
     const success=await copy(question.textContent);
     status.textContent=success?t('Copied','Copiado','已复制'):t('Select the text above to copy.','Selecione o texto acima para copiar.','请选择上方文字，手动复制。');
     if (!success) selectText(question);
     clearTimeout(questionTimer);
     questionTimer=setTimeout(()=>{status.textContent=''},success?3500:6500);
   } else if (hit.matches('[data-copy-value]')){
     const success=await copy(hit.dataset.copyValue);
     if (!one('#wechat').open) return;
     one('#wechat .status').textContent=success?t('ID copied','ID copiado','已复制微信号'):t('Select the ID above to copy it.','Selecione o ID acima para copiar.','请选择上方的微信号，手动复制。');
     if (!success) selectText(one('.qr-body b'));
   }
 });
 document.addEventListener('keydown',e => {
   if (e.key==='Escape' && languages.open) {
     e.preventDefault();
     languages.open=false;
     focus(one('summary',languages));
   }
 });
 document.addEventListener('focusin',e=>{
   if (languages.open && !languages.contains(e.target)) languages.open=false;
 });
 const times=all('[data-zone]').map(el=>[el,new Intl.DateTimeFormat('en-GB',{timeZone:el.dataset.zone,hour12:false,hour:'2-digit',minute:'2-digit',second:'2-digit'})]);
 const skies=all('[data-sky]').map(el=>[el,new Intl.DateTimeFormat('en-GB',{timeZone:el.dataset.sky,hourCycle:'h23',hour:'2-digit'})]);
 function tick(){
   if (document.hidden) return;
   const now=new Date();
   times.forEach(([el,formatter])=>{
     const value=formatter.format(now);
     const visible=el.hasAttribute('data-minute')?value.slice(0,5):value;
     if(el.textContent!==visible)el.textContent=visible;
     el.setAttribute('datetime',now.toISOString());
   });
   skies.forEach(([el,formatter])=>{
     const hour=Number(formatter.format(now));
     el.classList.toggle('moon',hour<6||hour>=18);
   });
 }
 tick();
 window.setInterval(tick,1000);
 document.addEventListener('visibilitychange',tick);
 // Only known static anchors can follow a language change.
 const home = root.dataset.page==='site';
 const common = ['top','about','how','faq','contact','sign-off'];
 const known = common.concat(home?['sample','ponte-offers','ponte-services','service-sourcing','supplier','orders','brand-support','service-digital','desk','business-concierge','concierge-title','services','servicos','explore-fairs','feira','riscos','como','contato','brazil']:['pain','pricing']);
 const localIDs = {servicos:'services',como:'how',contato:'contact'};
 const routes=all('a[data-language]').map(el=>[el,el.getAttribute('href')]);
 function refreshLanguages() {
   const marker=mast.offsetHeight+Math.min(160,innerHeight*.21);
   const visible=known.filter(id=>{
     const el=document.getElementById(id);
     if (!el) return false;
     const r=el.getBoundingClientRect();
     return r.top<=marker && r.bottom>marker;
   });
   const previous=location.hash.slice(1);
   const current=visible.includes(previous)?previous:visible.filter(id=>!['concierge-title','services','servicos','ponte-services','feira','riscos'].includes(id)).at(-1);
   const anchor=localIDs[current]||current;
   for(const [el,base] of routes) {
     const id=home && el.dataset.language==='pt'?Object.keys(localIDs).find(key=>localIDs[key]===anchor)||anchor:anchor;
     el.setAttribute('href',base+(id && id!=='top'?'#'+id:''));
   }
 }
 document.addEventListener('pointerdown',e=>{
   if(e.target.closest('.languages,.language'))refreshLanguages();
 },true);
 languages.addEventListener('toggle',()=>{if(languages.open)refreshLanguages()});
 menu.addEventListener('ponte:open',refreshLanguages);
 document.addEventListener('focusin',e=>{if(e.target.matches('[data-language]'))refreshLanguages()});
 const headerSize=()=>parseFloat(getComputedStyle(root).scrollPaddingTop)||mast.clientHeight;
 function focusOn(target){
   if (!target.matches('a,button,summary,input,textarea,[tabindex]')) target.tabIndex=-1;
   focus(target);
 }
 function jumpTarget(id){
   const target=document.getElementById(id);
   if (target?.classList.contains('service')) chooseService(+target.dataset.project,true);
   if (target?.classList.contains('read-choice')) markClaim(+target.dataset.slice);
   if (target?.id==='supplier-question'){
     const note=target.closest('details');
     if (note) note.open=true;
     return one('.switcher');
   }
   return target;
 }
 function followHash(){
   const id=location.hash.slice(1);
   if (!id) return;
   const target=jumpTarget(id);
   if (target) {
     window.scrollTo({top:target.getBoundingClientRect().top+window.scrollY-(id==='top'?0:headerSize()),behavior:'instant'});
   }
 }

 document.addEventListener('click',e=>{
   const anchor=e.target.closest('a[href^="#"]');
   if (!anchor || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
   const id=anchor.getAttribute('href').slice(1);
   if (!document.getElementById(id)) return;
   e.preventDefault();
   if (menu.open) close(menu,false);
   const target=jumpTarget(id);
   if (location.hash!=='#'+id) {
     try{history.pushState(null,'','#'+id)}
     catch {location.hash=id}
   }
   const y=target.getBoundingClientRect().top+window.scrollY-(id==='top'?0:headerSize());
   if (anchor.hasAttribute('data-follow') && cinema && !reduced()) travel(y,target);
   else {
     endTravel();
     focusOn(target);
     if (reduced()) mast.classList.toggle('underway',y>Math.min(64,size.h*.09));
     window.scrollTo({top:y,behavior:reduced()?'instant':'smooth'});
   }
 });
 // Native scrolling is untouched. The optional film cut plays once only when the link is pressed.
 let travelFrame=0;
 function endTravel(){if (travelFrame) cancelAnimationFrame(travelFrame);travelFrame=0}
 function travel(destination,target){
   endTravel();
   const start=performance.now(),from=window.scrollY,duration=2280;
   const step=now=>{
     const t=clamp((now-start)/duration);
     const p=t*t*(3-2*t);
     window.scrollTo({top:from+(destination-from)*p,behavior:'instant'});
     if (t<1) travelFrame=requestAnimationFrame(step);
     else {travelFrame=0;focusOn(target)}
   };
   travelFrame=requestAnimationFrame(step);
 }
 for (const event of ['wheel','touchstart','pointerdown','keydown']) window.addEventListener(event,endTravel,{passive:true,capture:true});


 // The poster, brief and specimen take precedence over the field photographs.
 const loadPictures=section=>{
   if(!section)return;
   all('template[data-image]',section).forEach(el=>el.replaceWith(el.content));
 };
 const lower=all('.field-images,.daybreak');
 if(lower.length && window.IntersectionObserver){
   const nearby=new IntersectionObserver(entries=>{
     entries.forEach(({target,isIntersecting})=>{
       if(!isIntersecting)return;
       loadPictures(target);
       nearby.unobserve(target);
     });
   },{rootMargin:'850px 0px'});
   lower.forEach(el=>nearby.observe(el));
 } else lower.forEach(loadPictures);

 // One native disclosure drives one notebook photograph. The user can also flip through the stack.
 const services=all('.service');
 const records=all('.record');
 const paper=one('.photo-roll');
 let selected=0,flipping;
 const saveData=!!navigator.connection?.saveData;
 function chooseService(index,open=false){
   if (!services.length) return;
   index=(index+services.length)%services.length;
   const active=services[index];
   if (open) active.open=true;
   services.forEach(el=>{ if(el!==active)el.open=false });
   if (selected===index && records[index].classList.contains('current')) return;
   loadPictures(paper);
   const last=selected;
   selected=index;
   window.clearTimeout(flipping);
   records.forEach((el,i)=>{
     el.classList.toggle('current',i===index);
     el.classList.toggle('under',i===(index+1)%records.length);
     el.classList.toggle('last',i===(index+2)%records.length);
     el.classList.toggle('exiting',i===last && !reduced());
     el.setAttribute('aria-hidden',String(i!==index));
     const player=one('video',el);
     if(player)scene(player,i===index && paper.offsetWidth>=365);
   });
   flipping=setTimeout(()=>records.forEach(el=>el.classList.remove('exiting')),600);
   one('.photo-index').textContent='0'+(index+1)+' / 0'+records.length;
   one('.current-record').textContent=one('summary span',active).textContent;
 }
 services.forEach((el,i)=>{
   el.addEventListener('toggle',()=>{if(el.open)chooseService(i)});
   one('summary',el).addEventListener('click',()=>{
     const start=el.getBoundingClientRect().top;
     requestAnimationFrame(()=>{
       if(!el.open)return;
       const end=el.getBoundingClientRect().top;
       if(start>=headerSize() && end<headerSize()+16)window.scrollBy({top:end-headerSize()-22,behavior:'instant'});
     });
   });
 });
 all('[data-advance]').forEach(el=>el.addEventListener('click',()=>chooseService(selected+Number(el.dataset.advance),true)));
 if (paper) {
   let start;
   paper.addEventListener('pointerdown',e=>{
     if(e.isPrimary){start=[e.clientX,e.clientY];paper.setPointerCapture(e.pointerId)}
   });
   paper.addEventListener('pointerup',e=>{
     if(!e.isPrimary||!start)return;
     const delta=e.clientX-start[0];
     if(Math.abs(delta)>38 && Math.abs(delta)>1.5*Math.abs(e.clientY-start[1]))chooseService(selected+(delta>0?-1:1),true);
     start=null;
   });
   paper.addEventListener('pointercancel',()=>{start=null});
 }
 // Read the three highlighted claims in either direction.
 const slices=all('.read-choice'),lines=all('.proof-line button');
 function markClaim(i){
   slices.forEach((section,n)=>{
     const active=n===i;
     if(section.open!==active)section.open=active;
     lines[n].classList.toggle('marked',active);
     lines[n].setAttribute('aria-expanded',String(active));
   });
 }
 slices.forEach((el,i)=>el.addEventListener('toggle',()=>{
   if(!el.open){
     if(!slices.some(section=>section.open))markClaim(-1);
     return;
   }
   markClaim(i);
   const top=el.getBoundingClientRect().top;
   if(top<headerSize() && top>-el.offsetHeight)window.scrollBy({top:top-headerSize()-24,behavior:'instant'});
 }));
 lines.forEach((btn,i)=>btn.addEventListener('click',()=>{
   markClaim(i);
   const target=slices[i],area=target.getBoundingClientRect();
   focus(one('summary',target));
   if(area.top<headerSize() || area.bottom>innerHeight-26){
     window.scrollBy({top:area.top-headerSize()-24,behavior:reduced()?'instant':'smooth'});
   }
 }));
 const choices=all('[name="stop"]'),clearPlan=one('[data-clear-plan]');
 function plan(){return choices.filter(el=>el.checked).map(el=>el.value)}
 function clear(){
   choices.forEach(el=>{el.checked=false});
   if (clearPlan) clearPlan.hidden=true;
 }
 clearPlan?.addEventListener('click',()=>{clear();focus(choices[0])});
 choices.forEach(el=>{
   el.autocomplete='off';
   el.addEventListener('change',()=>{clearPlan.hidden=!plan().length});
 });
 window.addEventListener('pageshow',clear);
 const specimen=one('.example'),patch=one('.patch');
 let large=false;
 function sampleSize(value) {
   large=value;
   specimen.classList.toggle('full-width',value);
   all('[data-size]').forEach(el=>el.setAttribute('aria-pressed',String(Boolean(+el.dataset.size)===value)));
   one('[data-width]').textContent=value?86:80;
   one('[data-inner]').textContent=value?80:74;
   all('.estimate>span').forEach((note,i)=>note.hidden=i!==Number(value));
 }
 all('[data-size]').forEach(el=>el.addEventListener('click',()=>sampleSize(!!Number(el.dataset.size))));
 if (patch) {
   const lens=one('.magnify');
   const lensImage='assets/embroidery-detail.webp';
   patch.addEventListener('pointermove',e=>{
     if(e.pointerType!=='mouse' || innerWidth<760||menu.open) return;
     const r=patch.getBoundingClientRect();
     const x=clamp(e.clientX-r.left,0,r.width),y=clamp(e.clientY-r.top,0,r.height);
     if(!lens.style.backgroundImage)lens.style.backgroundImage='url('+lensImage+'),url(assets/embroidery.webp)';
     lens.style.left=x+'px';
     lens.style.top=y+'px';
     lens.style.backgroundSize=(r.width*2.35)+'px auto';
     const half=lens.clientWidth*.5;
     lens.style.backgroundPosition=(half-x*2.35)+'px '+(half-y*2.35)+'px';
     patch.classList.add('checking');
   });
   for (const type of ['pointerleave','pointercancel','click'])patch.addEventListener(type,()=>patch.classList.remove('checking'));
   const detail=one('#detail'),pan=one('.image-pan'),art=one('img',pan),zoomControls=all('[data-scale]');
   let x=0,y=0,scale=1;
   const hands=new Map();
   let gesture=null;
   const render=()=>{
     const maxX=Math.max(0,(art.clientWidth*scale-pan.clientWidth)*.5);
     const maxY=Math.max(0,(art.clientHeight*scale-pan.clientHeight)*.5);
     x=clamp(x,-maxX,maxX);y=clamp(y,-maxY,maxY);
     art.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+scale+')';
     const label=one('.zoom-value');
     label.textContent=Math.round(scale*100)+'%';
     label.setAttribute('aria-label',label.textContent+' · '+label.dataset.label);
     zoomControls[0].disabled=scale<=1;
     zoomControls[2].disabled=scale>=6;
   };
   function zoom(newValue,atX=0,atY=0){
     const prev=scale;scale=clamp(newValue,1,6);
     x=atX-(atX-x)*scale/prev;
     y=atY-(atY-y)*scale/prev;
     render();
   }
   function center(){
     const r=pan.getBoundingClientRect();
     const [a,b]=hands.values();
     if (!a)return null;
     return {x:(b?(a.x+b.x)/2:a.x)-r.left-r.width/2,y:(b?(a.y+b.y)/2:a.y)-r.top-r.height/2,d:b?Math.hypot(a.x-b.x,a.y-b.y):0};
   }
   art.addEventListener('load',()=>{if(detail.open)render()});
   art.addEventListener('error',()=>{
     if(art.getAttribute('src')===lensImage)art.src='assets/embroidery.webp';
   });
   detail.addEventListener('ponte:open',()=>{
     // A change to a lazy image can interrupt decode() even if the new image is sound.
     art.loading='eager';
     if(art.getAttribute('src')!==lensImage)art.src=lensImage;
     x=0;y=0;scale=innerWidth<700?2.4:1.7;
     render();
     focus(pan);
   });
   detail.addEventListener('ponte:reset',()=>{hands.clear();gesture=null});
   addEventListener('resize',()=>{if(detail.open) render()});
   zoomControls.forEach(el=>el.addEventListener('click',()=>{
     const change=Number(el.dataset.scale);
     zoom(change?scale*Math.pow(1.32,change):1);
   }));
   pan.addEventListener('pointerdown',e=>{
     if (e.button!==0)return;
     pan.setPointerCapture(e.pointerId);
     hands.set(e.pointerId,{x:e.clientX,y:e.clientY});gesture=center();
   });
   pan.addEventListener('pointermove',e=>{
     if(!gesture||!hands.has(e.pointerId))return;
     hands.set(e.pointerId,{x:e.clientX,y:e.clientY});
     const next=center();
     x+=next.x-gesture.x;y+=next.y-gesture.y;
     if(next.d>1 && gesture.d>1)zoom(scale*next.d/gesture.d,next.x,next.y);
     else render();
     gesture=next;
   });
   for(const type of ['pointerup','lostpointercapture','pointercancel']){
     pan.addEventListener(type,e=>{hands.delete(e.pointerId);gesture=center()});
   }
   pan.addEventListener('dblclick',()=>zoom(scale>1.5?1:2.5));
   pan.addEventListener('wheel',e=>{
     if(e.ctrlKey || e.metaKey)return;
     e.preventDefault();
     const r=pan.getBoundingClientRect();
     zoom(scale*Math.pow(.998,e.deltaY),e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2);
   },{passive:false});
   detail.addEventListener('keydown',e=>{
     if(e.altKey||e.metaKey||e.ctrlKey)return;
     if(['+','='].includes(e.key))zoom(scale*1.3);
     else if(e.key==='-')zoom(scale/1.3);
     else if(['0','Home'].includes(e.key))zoom(1);
     else if(e.key==='ArrowLeft') x+=58;
     else if(e.key==='ArrowRight') x-=58;
     else if(e.key==='ArrowUp') y+=58;
     else if(e.key==='ArrowDown') y-=58;
     else return;
     render();e.preventDefault();
   });
 }


 // Local silent films. A poster remains underneath until a decoded frame is playing.
 const film=one('#film'),play=one('.film-play'),clockLine=one('.timecode');
 const landing=one('.opening'),stage=one('.stage'),passage=one('.passage');
 const bridge=one('[data-scene="crossing"]'),stitch=one('[data-scene="stitch"]');
 const rollVideo=one('[data-scene="cut"]');
 const visitMovie=one('[data-movie="hall"]'),run=one('[data-run]');
 const tall=window.matchMedia('(max-aspect-ratio:4/5)');
 const activePage=()=>!document.hidden&&!layer();
 const autoplay=()=>!reduced() && !saveData;
 let userPaused=false,failed=false,userGestured=false;
 function mediaURL(id){return 'assets/'+id+'.mp4'}
 function playMovie(v,name){
   if(!v||v.dataset.wait==='1')return;
   v.muted=true;
   v.playsInline=true;
   if(!v.hasAttribute('src'))v.src=mediaURL(name);
   if (v.ended) v.currentTime=0;
   v.dataset.wait='1';
   const request=v.play();
   if(request)request.catch(e=>{
     if(e.name==='AbortError')return;
     if(v===film){
       userPaused=true;
       if (e.name!=='NotAllowedError')filmUnavailable();
     }
     if(v===visitMovie && v.error) unavailableFair();
   }).finally(()=>{delete v.dataset.wait});
   else delete v.dataset.wait;
 }
 function toggleFilm(button,v) {
   if(v===film && failed){
     button.dataset.state='failed';
     button.setAttribute('aria-label',t('Retry film','Tentar novamente','重新加载影片'));
     return;
   }
   const state=v.ended&&v===film?'ended':!v.paused&&!v.ended?'playing':'';
   if(state)button.dataset.state=state;
   else delete button.dataset.state;
   button.setAttribute('aria-label',state==='playing'?button.dataset.pause:state==='ended'?button.dataset.again:button.dataset.play);
 }
 function filmUnavailable(){
   userPaused=true;failed=true;
   // WebKit can leave paused=false after a failed media request.
   if(!film.paused)film.pause();
   film.classList.remove('visible');
   const note=one('.film-error');
   note.textContent=note.dataset.error;
   toggleFilm(play,film);
   clockLine.style.setProperty('--progress',0);
 }
 function unavailableFair(){
   if(!run || run.disabled)return;
   visitMovie.classList.remove('visible');
   run.disabled=true;
   const note=document.createElement('span');
   note.setAttribute('role','status');
   note.textContent=t('Film unavailable','Vídeo indisponível','影片暂不可用');
   run.parentElement.replaceChildren(note);
 }
 all('video').forEach(v=>{
   v.muted=true;
   v.addEventListener('playing',()=>{
     if(!activePage()){v.pause();return}
     v.classList.add('visible');
     if(v===film){failed=false;one('.film-error').textContent=''}
   });
   v.addEventListener('error',()=>{
     v.classList.remove('visible');
     if(v===film && film.hasAttribute('src'))filmUnavailable();
     if(v===visitMovie)unavailableFair();
   });
   const control=v===film?play:v===visitMovie?run:null;
   if(control)for(const event of ['play','pause','ended'])v.addEventListener(event,()=>toggleFilm(control,v));
 });
 film.addEventListener('timeupdate',()=>clockLine.style.setProperty('--progress',film.duration?film.currentTime/film.duration:0));
 play.hidden=false;
 const firstFilm=()=>film.dataset.film+(tall.matches?'-tall':'');
 function toggleRun(){
   if(!failed && !film.error && !film.paused && !film.ended){userPaused=true;film.pause();return}
   if(failed || film.error){
     failed=false;
     one('.film-error').textContent='';
     film.removeAttribute('src');film.load();
   }
   userPaused=false;
   userGestured=true;
   playMovie(film,firstFilm());
 }
 play.addEventListener('click',toggleRun);
 tall.addEventListener('change',()=>{
   if(!film.hasAttribute('src'))return;
   const stopped=film.ended||userPaused;
   film.pause();
   film.classList.remove('visible');
   film.removeAttribute('src');film.load();
   userPaused=stopped;
   if(!stopped)drawSoon();
 });
 if(run)run.addEventListener('click',()=>{
   if(visitMovie.paused||visitMovie.ended)playMovie(visitMovie,'hall');
   else visitMovie.pause();
 });
 function scene(v,shouldPlay) {
   if(!v)return;
   if (!shouldPlay||!autoplay()||!activePage()||v.ended||v.error) {
     if(!v.paused)v.pause();
     return;
   }
   if(v.paused&&v.dataset.started!=='1') {
     v.dataset.started='1';
     playMovie(v,v.dataset.scene);
   }
 }
 function manageMedia(visibility,progress){
   const canSee=visibility && activePage() && progress<.18;
   if(canSee&&film.paused&&!film.ended&&!failed&&(autoplay()||userGestured)&&!userPaused)playMovie(film,firstFilm());
   else if(!canSee&&!film.paused)film.pause();
   if(!stage)return;
   scene(bridge,cinema && progress>.075 && progress<.48);
   scene(stitch,cinema && progress>.35 && progress<.84);
   if(visitMovie && !visitMovie.paused){
     const r=visitMovie.getBoundingClientRect();
     if(!activePage()||r.bottom<50||r.top>innerHeight)visitMovie.pause();
   }
   if(rollVideo && !rollVideo.paused) {
     const r=rollVideo.getBoundingClientRect();
     if(!activePage()||r.bottom<50||r.top>innerHeight)rollVideo.pause();
   }
 }
 // The line follows two cubic curves. Its end becomes a thread on the edge of the sample.
 const trace=one('.trace'),shuttle=one('.shuttle');
 const air=one('.air-patch'),line=one('.trace path'),bead=one('.trace circle');
 const smooth=p=>p*p*(3-2*p);
 const within=(p,a,b)=>clamp((p-a)/(b-a));
 const ease=(p,a,b)=>smooth(within(p,a,b));
 const mix=(a,b,t)=>a+(b-a)*t;
 const lerpRow=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
 let cinema=false;
 let size={w:0,h:0,range:0};
 function measure(){
   const h=landing.offsetHeight,w=root.clientWidth;
   const viewport=window.visualViewport?.height||innerHeight;
   const applies=Boolean(stage && !reduced() && h>=545 && w>=312 && h<=Math.max(innerHeight,viewport)+4);
   cinema=applies;
   root.classList.toggle('cinema',applies);
   if (stage){
     root.style.setProperty('--scene-height',h+'px');
     size={w,h,range:one('.approach').offsetHeight-h};
   }else size={w,h,range:0};
   drawSoon();
 }
 // Coordinates follow Art/patch.js. The 800 × 520 patch has a 3-unit margin.
 // The travelling point follows the centre of the satin edge to the right-hand gauge.
 const threadFrame=one('.thread-frame'),edge=one('.edge-run'),turn=one('.last-turn');
 const gauges=[one('.dimension.outer'),one('.dimension.inner')],benchLabel=one('.bench-caption');
 const needle=(x,y)=>{bead.setAttribute('cx',x);bead.setAttribute('cy',y)};
 function pointOnCurve(a,t){
   const q=1-t;
   return [0,1].map(i=>a[i]*q*q*q+3*a[2+i]*q*q*t+3*a[4+i]*q*t*t+a[6+i]*t*t*t);
 }
 function edgePoint(t){
   const quarter=41*Math.PI/2;
   const distance=(347+quarter+688)*t;
   if(distance<347)return [18,406-distance];
   if(distance<347+quarter){
     const theta=(distance-347)/41;
     return [59-41*Math.cos(theta),59-41*Math.sin(theta)];
   }
   return [59+distance-347-quarter,18];
 }
 function placePatch(p,fall,phone){
   const {w,h}=size,r=patch.getBoundingClientRect();
   const gauge=gauges[Number(large)].getBoundingClientRect();
   const appear=ease(p,.59,.80),establish=ease(p,.64,.978);
   const lift=ease(fall,0,.72);
   const anchorX=w*(phone?.50:.71),anchorY=h*(phone?.395:.49);
   const x=mix(mix(anchorX,.5*w,establish),r.left+r.width/2,ease(fall,0,.56));
   const big=Math.min(w*(phone?.76:.465),h*.86);
   const width=mix(mix(big*.63,big,appear),r.width,ease(fall,0,.71));
   const labelBottom=benchLabel.getBoundingClientRect().bottom;
   // Keep both edges on screen while the work surface comes up to meet the patch.
   // Subtract last frame's translation before measuring the undisturbed target.
   const prior=parseFloat(specimen.style.getPropertyValue('--catch'))||0;
   const rest=r.top+r.height/2-prior;
   const drop=mix(mix(anchorY,.5*h,establish),rest,lift);
   const limit=h-width*263/806-Math.min(64,h*.094);
   const radius=Math.min(110,h*.16);
   const safe=Math.min(drop,limit)-Math.max(0,radius-Math.abs(drop-limit))**2/(4*radius);
   const y=mix(safe,drop,ease(fall,.87,1));
   if(fall>0){
     specimen.style.setProperty('--catch',(y-rest)+'px');
     specimen.style.setProperty('--bench-label',ease(y-width*263/806-labelBottom,28,57)*ease(fall,.48,.68));
   }
   const angle=mix(mix(9,-5,appear),0,lift);
   air.style.width=width+'px';
   air.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%) rotate('+angle+'deg)';
   air.style.opacity=String(appear);
   const sign=large?-1:1,s=width/806;
   // Reflect the path when a returning visitor has chosen the interior width.
   const rad=angle*Math.PI/180,c=Math.cos(rad),u=Math.sin(rad);
   const world=(a,b)=>{
     const dx=(a-403)*s,dy=(b-263)*s*sign;
     return [x+c*dx-u*dy,y+u*dx+c*dy];
   };
   const along=ease(p,.742,.998),threadOut=ease(fall,.015,.72);
   const [startX,startY]=world(18,406);
   const progress=ease(p,.72,.76);
   threadFrame.setAttribute('transform','translate('+x+' '+y+') rotate('+angle+') scale('+s+' '+s*sign+') translate(-403 -263)');
   threadFrame.setAttribute('opacity',progress*(1-ease(fall,.68,.86)));
   edge.setAttribute('stroke-width',2.65/s);
   edge.style.strokeDashoffset=1-along;
   const scale=806/Math.max(1,r.width);
   const tipX=403+gauge.width*scale/2;
   const tipY=263+sign*(gauge.top+gauge.height/2-r.top-r.height/2)*scale;
   const last=[747,18,777,18,tipX,tipY+42,tipX,tipY];
   // Split the cubic at the point itself. A percentage of path length would trail
   // the point near the corners, particularly at the smaller phone scale.
   const end=pointOnCurve(last,threadOut);
   const a=mix(747,777,threadOut);
   const b=mix(a,mix(777,tipX,threadOut),threadOut);
   const cY=mix(18,mix(18,tipY+42,threadOut),threadOut);
   turn.setAttribute('stroke-width',2.25/s);
   turn.setAttribute('d',threadOut>0?'M747 18 C'+[a,18,b,cY,...end].join(' '):'');
   // Tie the end of the thread to the measured DOM tick as the sample settles.
   if (p>=.742){
     const at=threadOut>0?end:edgePoint(along);
     needle(...world(...at));
   }
   return [startX,startY];
 }
 function drawThread(p,fall){
   const {w,h}=size;
   const phone=w/h<=.8 || (w<=760 && w<=h);
   air.hidden=p<.59;
   if(air.hidden)threadFrame.setAttribute('opacity','0');
   const startOfEdge=air.hidden?null:placePatch(p,fall,phone);
   const marked=p>=.714;
   bead.classList.toggle('on-edge',marked);
   bead.setAttribute('r',marked?(phone?5.2:6.25):5);
   bead.style.opacity=String(1-ease(fall,.75,.88));
   trace.style.opacity=String(ease(p,.01,.064));
   line.style.opacity=String(1-ease(p,.736,.887));
   if(p>=.887)return;
   // Match the bridge after the equivalent object-fit cover calculation.
   const fw=Math.max(w,h*16/9),fh=fw*9/16;
   const sx=u=>w*.5+(u-.5)*fw,sy=v=>h*.5+(v-.5)*fh;
   const arch=[sx(.329),sy(.553),sx(.398),sy(.354),sx(.549),sy(.266),sx(.64),sy(.426)];
   const start=phone?[.81*w,.451*h,.65*w,.442*h,.26*w,.45*h,.11*w,.455*h]:[.83*w,.671*h,.67*w,.641*h,.41*w,.71*h,.24*w,.696*h];
   const loop=phone?[.12*w,.50*h,.14*w,.69*h,.75*w,.63*h,.51*w,.40*h]:[.03*w,.78*h,.55*w,.89*h,.49*w,.20*h,.72*w,.50*h];
   let thread=lerpRow(lerpRow(start,arch,ease(p,.085,.32)),loop,ease(p,.35,.60));
   if(startOfEdge){
     const [x,y]=startOfEdge,rise=(large?-1:1);
     const loose=phone?[.06*w,y-.08*h*rise,.17*w,y-.03*h*rise,x-.23*w,y+.14*h*rise,x,y]:
       [.045*w,.8*h,.27*w,.93*h,x-.14*w,y+.20*h*rise,x,y];
     thread=lerpRow(thread,loose,ease(p,.595,.742));
   }
   line.setAttribute('d','M'+thread.slice(0,2).join(' ')+' C'+thread.slice(2).join(' '));
   const portion=within(p,.01,.23);
   line.style.strokeDashoffset=1-portion;
   if(p<.742)needle(...pointOnCurve(thread,portion));
 }
 function compose(){
   if(!stage)return 0;
   const {h,range}=size;
   const p=cinema?clamp(window.scrollY/range):0;
   const sectionY=specimen.getBoundingClientRect().top;
   const landingPoint=headerSize()+Math.min(.09*h,60);
   const fall=clamp((h-sectionY)/(h-landingPoint));
   const inView=cinema && p>.001 && sectionY>landingPoint;
   const cover=cinema&&p>.155;
   if (landing.inert!==cover) landing.inert=cover;
   if (shuttle.hidden===inView)shuttle.hidden=!inView;
   const real=!(inView && p>=.77);
   if ((patch.style.visibility==='hidden')===real) patch.style.visibility=real?'':'hidden';
   if(inView && fall>0){
     const vars=specimen.style;
     vars.setProperty('--readable',ease(fall,.29,.58));
     vars.setProperty('--dimensions',ease(fall,.675,.82));
     vars.setProperty('--right-rule',ease(fall,.705,.84));
     vars.setProperty('--left-rule',ease(fall,.80,.945));
   }
   else if(specimen.style.length)specimen.style.removeProperty('--readable');
   if (!cinema||p<=.001){
     if (passage.style.cssText)passage.removeAttribute('style');
     if (stage.style.backgroundColor)stage.style.removeProperty('background-color');
     return 0;
   }
   if (!inView && !stage.getBoundingClientRect().bottom)return p;
   if (sectionY<-5)return p;
   const cut=ease(p,.02,.247);
   const sceneIn=ease(p,.305,.585),sceneOut=ease(p,.715,.955);
   const arch=1-ease(p,.31,.54);
   const type=ease(p,.35,.54)*(1-ease(p,.65,.79));
   const css=(name,value)=>passage.style.setProperty('--'+name,value);
   css('cut',(1-cut)*100+'%');
   css('arc',Math.sin(cut*Math.PI)*17+'%');
   css('arch',arch);
   css('push',1+ease(p,.27,.52)*.23);
   css('sew',sceneIn*(1-sceneOut));
   css('crop',(1-sceneIn)*67+'%');
   css('lean',(1-sceneIn)*-7+'deg');
   css('sew-size',.81+.19*sceneIn+.12*sceneOut);
   css('closeup',1.08+ease(p,.53,.79)*.23);
   css('type',type);
   css('lift',(1-type)*34+'px');
   const paper=ease(p,.8,1);
   passage.style.backgroundColor='rgb('+[mix(7,206,paper),mix(25,223,paper),mix(29,215,paper)].join(',')+')';
   if(inView)drawThread(p,fall);
   return p;
 }


 const steps=one('.steps'),items=all('.steps li'),inkDrawing=one('.plate-art');
 let nextFrame=0;
 function draw(){
   nextFrame=0;
   const p=compose();
   const passed=window.scrollY>Math.min(64,size.h*.09);
   if (mast.classList.contains('underway')!==passed)mast.classList.toggle('underway',passed);
   if(steps) {
     const rect=steps.getBoundingClientRect();
     if (rect.top<innerHeight && rect.bottom>0) {
       const threshold=innerHeight*.64;
       if(inkDrawing) {
         const fill=clamp((innerHeight-rect.top)/(innerHeight*.6+rect.height*.65));
         inkDrawing.style.setProperty('--crossed',reduced()?1:fill);
       }
       steps.style.setProperty('--thread',reduced()?1:clamp((threshold-rect.top)/rect.height));
       items.forEach(el=>el.classList.toggle('visited',reduced()||el.getBoundingClientRect().top<=threshold));
     }
   }
   manageMedia(scrollY<size.h*.75,p);
 }
 function drawSoon(){if (!nextFrame)nextFrame=requestAnimationFrame(draw)}
 addEventListener('scroll',drawSoon,{passive:true});
 addEventListener('resize',measure,{passive:true});
 addEventListener('pageshow',measure);
 document.addEventListener('visibilitychange',drawSoon);
 document.addEventListener('ponte:layer',drawSoon);
 media.addEventListener('change',()=>{
   endTravel();
   if (reduced()){
     userGestured=false;
     all('video').forEach(v=>v.pause());
   }
   measure();
 });
 if (window.ResizeObserver) new ResizeObserver(measure).observe(landing);
 measure();
 // Headings and the sticky boundary depend on final type metrics.
 // Shortcuts contain only fixed destinations. No form value is read from the address.
 const shortcuts=new Map([
   ['#brief',['#top','.mast .ponte-launcher']],
   ['#call-time',['#about','.bio [data-clock]']],
   ['#brief-product',['#top','.actions [data-enquire="source"]']],
   ['#close-up',['#sample','.patch']]
 ]);
 function routeToSection(){
   const route=shortcuts.get(location.hash);
   const trigger=route && one(route[1]);
   if(trigger){
     try{history.replaceState(null,'',route[0])}
     catch{location.hash=route[0]}
   }
   if(location.hash)followHash();
   if(trigger && !layer())trigger.click();
 }
 window.addEventListener('hashchange',routeToSection);
 document.addEventListener('DOMContentLoaded',async()=>{
   await document.fonts.ready;
   measure();
   routeToSection();
 },{once:true});
 return {lang,t,root,one,all,show,close,copy,focus,clamp,plan,clear,large:()=>large,media,reduced};
})();
