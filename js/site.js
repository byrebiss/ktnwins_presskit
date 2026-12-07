/* KTNWINS — главная: поле с предметами. Клик по предмету — поле уезжает, предмет встаёт на место, прилетает инфографика. */
(function(){
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const hero=$('.hero'), nav=$('#nav'), bg=$('.hero-bg'), title=$('.hero-title'), back=$('#backBtn'), mq=$('.marquee');
  const fine=matchMedia('(pointer:fine)').matches, mob=()=>innerWidth<=760;
  const PH=window.PHOTOS||[], TR=window.TRACKS||[], VD=window.VIDEOS||[];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const plural=(n,a,b,c)=>{const m=n%10,h=n%100;return m===1&&h!==11?a:m>=2&&m<=4&&(h<10||h>=20)?b:c};
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const pad=n=>String(n).padStart(2,'0');
  const toSec=s=>{const p=String(s).split(':').map(Number);return p.length===3?p[0]*3600+p[1]*60+p[2]:p[0]*60+(p[1]||0)};
  const fmt=t=>{t=Math.max(0,Math.floor(t));const h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=t%60;return (h?h+':'+pad(m):m)+':'+pad(s)};
  const wraps=$$('.it-wrap');
  const wrapOf=n=>{const b=$(`.it-wrap .item[data-open="${n}"]`);return b&&b.closest('.it-wrap')};

  const menuBtn=$('#menuBtn');
  menuBtn.addEventListener('click',()=>menuBtn.setAttribute('aria-expanded',nav.classList.toggle('open')));

  /* ---------- параллакс (только поле и предметы, надпись закреплена) ---------- */
  let live=true;
  function parallax(){
    if(!fine) return;
    const L=wraps.map(w=>({el:w,d:+w.dataset.depth||1,k:16,j:11}));
    L.push({el:bg,d:1,k:8,j:6});
    const eb=$('.earbuds'), mw=wrapOf('music'); if(eb&&mw) L.push({el:eb,d:+mw.dataset.depth||1,k:16,j:11}); // провод двигается вместе с плеером
    let tx=0,ty=0,cx=0,cy=0;
    hero.addEventListener('mousemove',e=>{ tx=e.clientX/innerWidth-.5; ty=e.clientY/innerHeight-.5; });
    hero.addEventListener('mouseleave',()=>{ tx=0; ty=0; });
    (function loop(){
      cx+=(tx-cx)*.025; cy+=(ty-cy)*.025;
      L.forEach(o=>o.el.style.translate=(-cx*o.k*o.d).toFixed(2)+'px '+(-cy*o.j*o.d).toFixed(2)+'px');
      requestAnimationFrame(loop);
    })();
  }
  function miniScreen(){
    const el=$('#miniCyc'); if(!el||!TR.length) return;
    el.innerHTML=TR.slice(0,3).map((t,i)=>`<div class="ln">${pad(i+1)} ${t.title}</div>`).join('');
    const ls=[...el.querySelectorAll('.ln')]; let i=0;
    const tick=()=>{ls.forEach((l,k)=>l.classList.toggle('on',k===i)); i=(i+1)%ls.length};
    tick(); setInterval(tick,2200);
  }
  if(getComputedStyle(document.documentElement).getPropertyValue('--sign').trim()) $$('.sign').forEach(s=>s.style.display='block');

  // появление главной идёт, пока растворяется интро: поле «доезжает» из зума без исчезновений
  addEventListener('site:show',()=>{
    document.documentElement.classList.add('site-on');
    gsap.from('.hero-bg',{scale:1.14,duration:1.6,ease:'power3.out'});
    gsap.from('.float',{scale:1.25,duration:1.4,stagger:.03,ease:'power3.out',clearProps:'transform'});
    gsap.from('.hero-title .k',{y:40,opacity:0,duration:1.1,delay:.25,ease:'power4.out'});
    gsap.from('.hero-title .sub,.hero-title .scr',{y:14,opacity:0,duration:.9,delay:.45,stagger:.1});
    gsap.from('nav.top,.marquee',{opacity:0,duration:.8,delay:.6});
    miniScreen();
  },{once:true});
  addEventListener('site:enter',()=>{ document.documentElement.classList.add('site-on'); parallax(); },{once:true});

  /* ---------- переход: поле уезжает, предмет встаёт на место ---------- */
  // цель для центра предмета (в % экрана) и масштаб
  const CFG={bio:[80,60,2.1],rider:[50,45,1.2],video:[20,58,1.3],booking:[51,40,1.7],photos:[50,63,1.25]};
  const MOB={bio:[50,27,1.3],rider:[50,26,.75],video:[50,26,.8],booking:[50,26,.9],photos:[50,26,.75]};
  let state=null, tl=null, busy=false, later=null;
  const onOpen={}, onClose={}, beforeClose={};
  let musGeo=null, vidGeo=null;

  /* райдер / букинг: предмет и текст — одна группа, ровно по центру страницы и по одной оси */
  const SIDE={rider:'right',booking:'left'}, PW={rider:[.5,780],booking:[.3,460]};
  function sideLayout(name,panel,r){
    const W=innerWidth,H=innerHeight, pr=$('#panels').getBoundingClientRect(), trc=title.getBoundingClientRect();
    const top=trc.top-H*.075+trc.height*.56+H*.04, bot=H*.95, av=bot-top, yc=top+av/2;
    const pw=Math.min(W*PW[name][0],PW[name][1]), gap=Math.max(36,W*.035);
    panel.style.cssText=`left:0;top:0;right:auto;bottom:auto;width:${pw}px;height:auto;max-height:${av}px`;
    const ph=panel.offsetHeight;
    let sc=CFG[name][2], iw=r.width*1.06*sc, ih=r.height*1.06*sc;
    const f=Math.min(1,av*.9/ih,(W*.9-gap-pw)/iw); sc*=f; iw*=f;
    const x0=(W-(iw+gap+pw))/2;
    const tx=SIDE[name]==='right'?x0+iw/2:x0+pw+gap+iw/2, pl=SIDE[name]==='right'?x0+iw+gap:x0;
    panel.style.left=(pl-pr.left)+'px'; panel.style.top=(Math.max(top,yc-ph/2)-pr.top)+'px';
    return {tx,ty:yc,sc};
  }
  function open(name){
    if(busy||state===name) return;
    if(state){ close(()=>open(name)); return; }
    const panel=$(`.panel[data-panel="${name}"]`), wrap=wrapOf(name); if(!panel||!wrap) return;
    busy=true; state=name; live=false; nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded','false');
    wraps.forEach(w=>w.inert=w!==wrap); // улетевшие предметы не ловят Tab
    gsap.killTweensOf([...wraps,bg]);
    const W=innerWidth,H=innerHeight;
    panel.classList.add('on'); gsap.set(panel,{autoAlpha:0,x:0,y:0}); hero.classList.toggle('mus',name==='music');
    const r=wrap.getBoundingClientRect(), pt=(wrap.style.translate||'0px 0px').split(' ').map(parseFloat);
    const cx=r.left+r.width/2-(pt[0]||0), cy=r.top+r.height/2-(pt[1]||0); // без параллакса: дальше он добавится и к предмету, и к проводу одинаково
    let tx,ty,sc,rot=0,st=null;
    if(name==='music'){
      st=panel.querySelector('.pl-stage').getBoundingClientRect();
      tx=st.left+st.width*(.0014+.2801/2); ty=st.top+st.height*(.2284+.7623/2);
      sc=st.height*.7623/(wrap.offsetHeight*.962); rot=14.2; // корпус на картинке ~96% высоты кадра mp3 (наклон 5°)
    } else if(SIDE[name]&&!mob()){ const g=sideLayout(name,panel,r); tx=g.tx; ty=g.ty; sc=g.sc;
    } else { if(SIDE[name]) panel.style.cssText=''; const c=(mob()?MOB:CFG)[name]; tx=c[0]/100*W; ty=c[1]/100*H; sc=c[2]; }
    const dx=tx-cx, dy=ty-cy;
    if(name==='music') musGeo={st,tx,ty,sc,rot}; if(name==='video') vidGeo={tx,ty};
    hero.classList.add('detail'); window.SFX&&SFX.whoosh(1.25,.45);
    tl=gsap.timeline({defaults:{duration:1.15,ease:'power3.inOut'},onComplete:()=>{busy=false; onOpen[name+'Done']&&onOpen[name+'Done'](panel,{x:tx,y:ty})}});
    tl.to(bg,{x:gsap.getProperty(bg,'x')+dx,y:gsap.getProperty(bg,'y')+dy},0);
    if(st){ const eb=$('.earbuds'); gsap.set(eb,{left:st.left,top:st.top,width:st.width,height:st.height}); tl.fromTo(eb,{autoAlpha:0},{autoAlpha:1,duration:.5,ease:'power2.out'},.85); }
    /* остальные предметы расходятся по лучам ОТ выбранного (гомотетия): расстояния между всеми только растут, никто не касается */
    const others=wraps.filter(w=>w!==wrap).map(w=>{ const b=w.getBoundingClientRect(); return {w,b,vx:b.left+b.width/2-cx,vy:b.top+b.height/2-cy}; });
    let f=1.6;
    others.forEach(o=>{
      const hw=o.b.width/2+60, hh=o.b.height/2+60, c=[];
      if(o.vx>1) c.push((W+hw-tx)/o.vx); else if(o.vx<-1) c.push((tx+hw)/-o.vx);
      if(o.vy>1) c.push((H+hh-ty)/o.vy); else if(o.vy<-1) c.push((ty+hh)/-o.vy);
      if(c.length) f=Math.max(f,Math.min(...c));
    });
    f=Math.min(f,14);
    tl.to(wrap,{x:gsap.getProperty(wrap,'x')+dx,y:gsap.getProperty(wrap,'y')+dy,scale:sc,rotation:rot},0);
    others.forEach(o=>tl.to(o.w,{x:gsap.getProperty(o.w,'x')+dx+o.vx*(f-1),y:gsap.getProperty(o.w,'y')+dy+o.vy*(f-1)},0));
    tl.to(title,{scale:mob()?.62:.56,y:-H*(mob()?.04:.075),duration:.9},.1)
      .to(mq,{yPercent:115,duration:.6},0)
      .to(back,{autoAlpha:1,duration:.4},.7)
      .fromTo(panel,{autoAlpha:0,x:-dx*.35,y:-dy*.35},{autoAlpha:1,x:0,y:0,duration:.8,ease:'power3.out'},.6);
    onOpen[name]&&onOpen[name](panel,{x:tx,y:ty});
  }
  function close(cb){
    if(!tl||busy) return;
    if(beforeClose[state]&&beforeClose[state](()=>close(cb))) return;
    busy=true; const name=state;
    if(later){ later.kill(); later=null; }
    onClose[name]&&onClose[name](); window.SFX&&SFX.whoosh(1,.38);
    tl.eventCallback('onReverseComplete',()=>{
      const p=$(`.panel[data-panel="${name}"]`); p.classList.remove('on');
      hero.classList.remove('detail','mus'); state=null; tl=null; busy=false; live=true; wraps.forEach(w=>w.inert=false);
      if(cb) cb();
    });
    tl.timeScale(1.35).reverse();
  }
  $$('[data-open]').forEach(b=>b.addEventListener('click',e=>{ if(e.target.closest('[data-act],.ln')) return; window.SFX&&SFX.click(); const n=b.dataset.open; if(state===n&&b.classList.contains('item')) close(); else open(n); }));
  back.addEventListener('click',()=>{ window.SFX&&SFX.click(); close(); });
  addEventListener('keydown',e=>{ if(e.key==='Escape'){ if(window.__vmClose&&window.__vmClose()) return; close(); } });

  /* букинг: телефон поднимается к надписи — на десктопе подстрочники уступают ему место */

  /* кто она: числа набегают */
  onOpen.bio=p=>{
    p.querySelectorAll('[data-count]').forEach(b=>{
      const to=+b.dataset.count, from=+(b.dataset.from||0), suf=b.dataset.suf||'', o={v:from};
      b.textContent=from+suf;
      gsap.to(o,{v:to,duration:1.6,delay:1,ease:'power2.out',onUpdate:()=>b.textContent=Math.round(o.v)+suf});
    });
  };

  /* фото: полароиды высыпаются из постера */
  const pile=$('#pile'); let pols=[], topZ=10, active=null;
  const words=['♡','set','backstage','moscow','one night','♡','higher','crew','sound','♡','night','friends'];
  function buildPile(){
    const list=PH.length?PH:Array.from({length:8},()=>({src:''}));
    pile.innerHTML=list.map((p,i)=>`<button class="pol" aria-label="Фото ${i+1}"><img src="${p.src}" alt="" loading="lazy" onerror="this.style.visibility='hidden'"><span>${pad(i+1)} ${words[i%words.length]}</span></button>`).join('');
    pols=[...pile.querySelectorAll('.pol')];
    pols.forEach(p=>p.addEventListener('click',()=>{ window.SFX&&SFX.click(.35); front(p); }));
  }
  function front(p){
    if(active&&active!==p){ active.classList.remove('top'); gsap.to(active,{scale:1,rotation:+active.dataset.rot,duration:.45,ease:'power2.out'}); }
    active=p; p.classList.add('top'); p.style.zIndex=++topZ;
    const W=pile.clientWidth,H=pile.clientHeight,pw=p.offsetWidth,ph=p.offsetHeight;
    const x=gsap.utils.clamp(pw*.12,W-pw*1.18,+gsap.getProperty(p,'x')), y=gsap.utils.clamp(ph*.12,H-ph*1.18,+gsap.getProperty(p,'y'));
    gsap.to(p,{x,y,scale:1.12,rotation:gsap.utils.random(-3,3),duration:.5,ease:'back.out(1.6)'});
  }
  const SLOTS=[[.02,.05],[.17,.44],[.01,.58],[.67,.03],[.83,.34],[.69,.58],[.25,.02]];
  const rs=$('#reshuffle'); let pO=null, lastPick=[], reBusy=false;
  function pickPhotos(){ // каждый раз другие 7 фото в случайном порядке
    const pool=PH.filter(p=>!lastPick.includes(p.src)), src=pool.length>=7?pool:PH.slice();
    const pick=gsap.utils.shuffle(src.slice()).slice(0,7); lastPick=pick.map(p=>p.src); return pick;
  }
  function pGeom(){
    const W=pile.clientWidth,H=pile.clientHeight,pw=Math.round(gsap.utils.clamp(120,240,Math.min(W*.16,(H-60)/1.6)));
    const ph=pw/.9+45, pr=pile.getBoundingClientRect();
    return {W,H,pw,ph,ox:pO.x-pr.left-pw/2,oy:pO.y-pr.top-ph/2};
  }
  function scatter(){
    const pick=pickPhotos();
    pile.innerHTML=pick.map((p,i)=>`<button class="pol${p.w>p.h*1.05?' wide':''}" aria-label="Фото"><img src="${p.src}" alt="" onerror="this.style.visibility='hidden'"><span>${words[gsap.utils.random(0,words.length-1,1)]}</span></button>`).join('');
    pols=[...pile.querySelectorAll('.pol')];
    pols.forEach(p=>p.addEventListener('click',()=>{ window.SFX&&SFX.click(.35); front(p); }));
    const {W,H,pw,ph,ox,oy}=pGeom(); pile.style.setProperty('--pw',pw+'px');
    active=null; topZ=10;
    const sl=gsap.utils.shuffle(SLOTS.slice()); // раскладка по слотам вокруг постера + случайные отклонения
    pols.forEach((p,i)=>{
      const rot=gsap.utils.random(-16,16); p.dataset.rot=rot; p.style.zIndex=++topZ;
      const wd=p.classList.contains('wide'), w=wd?pw*1.3:pw, h=wd?pw+45:ph; // горизонтальное фото — рамка шире и ниже
      const m=pw*.2, x=gsap.utils.clamp(m,Math.max(m,W-w-m),(sl[i][0]+gsap.utils.random(-.04,.04))*W), y=gsap.utils.clamp(m,Math.max(m,H-h-m),(sl[i][1]+gsap.utils.random(-.04,.04))*H);
      gsap.fromTo(p,{x:ox,y:oy,rotation:0,scale:.35,opacity:0},{x,y,rotation:rot,scale:1,opacity:1,duration:gsap.utils.random(.8,1.1),delay:i*.06,ease:'power3.out'});
      gsap.delayedCall(i*.06,()=>window.SFX&&SFX.whoosh(.5,.12));
    });
  }
  function placeRs(panel){ // кнопка «обновить» — над постером
    const w=wrapOf('photos'), h=w.offsetHeight*(mob()?MOB:CFG).photos[2], pr=panel.getBoundingClientRect();
    gsap.set(rs,{left:pO.x-pr.left-rs.offsetWidth/2,top:pO.y-h/2-pr.top-rs.offsetHeight-22});
    gsap.fromTo(rs,{autoAlpha:0,y:10},{autoAlpha:1,y:0,duration:.5,ease:'power3.out'});
  }
  onOpen.photos=(panel,o)=>{
    pO=o; pile.innerHTML=''; pols=[]; gsap.set(rs,{autoAlpha:0});
    later=gsap.delayedCall(.95,()=>{ later=null; scatter(); placeRs(panel); });
  };
  rs.addEventListener('click',()=>{
    if(reBusy||!pols.length) return; reBusy=true; window.SFX&&SFX.click(.45);
    gsap.fromTo(rs.querySelector('svg'),{rotation:0},{rotation:360,duration:.9,ease:'power2.inOut'});
    const {ox,oy}=pGeom(); window.SFX&&SFX.whoosh(.6,.2);
    gsap.to(pols,{x:ox,y:oy,rotation:0,scale:.35,opacity:0,duration:.45,stagger:.03,ease:'power2.in'});
    gsap.delayedCall(.45+.03*pols.length,()=>{ scatter(); reBusy=false; });
  });
  onClose.photos=()=>{ gsap.to(pols,{opacity:0,scale:.6,duration:.3,stagger:.01}); gsap.to(rs,{autoAlpha:0,duration:.2}); };

  /* ---------- переключатель двух режимов (музыка, видео): подложка скользит под активной кнопкой ---------- */
  function segSet(seg,m){
    const bs=[...seg.querySelectorAll('button')], th=seg.querySelector('.seg-th');
    bs.forEach(b=>{ const on=b.dataset.mode===m; b.classList.toggle('on',on); b.setAttribute('aria-selected',on); });
    const b=bs.find(b=>b.dataset.mode===m);
    if(b&&th){ th.style.width=b.offsetWidth+'px'; th.style.transform=`translateX(${b.offsetLeft}px)`; }
  }

  /* ---------- видео: ВИДЕО / CUTS — при переключении кассета и лента меняются сторонами ---------- */
  const vp=$('.p-video'), vfeed=$('#vfeed'), cutsEl=$('#cuts'), vSeg=$('#vidSeg'), vViews=$('.vviews');
  let vMode='video', vBusy=false, vPending=null;
  const ytId=u=>{ const m=String(u).match(/(?:youtu\.be\/|[?&]v=|shorts\/|embed\/|live\/)([\w-]{11})/); return m?m[1]:''; };
  /* сетка 16:9: сначала YouTube, затем наши. YouTube — «лёгкий»: обложка, iframe только по клику.
     Наши — постер-кадр (cover), по клику — модалка, видео целиком (contain), без автозапуска до клика */
  const vm=$('#vmodal'), vmBody=$('#vmBody'); let vmLast=null;
  function vBuild(){
    const YT=(window.YOUTUBE||[]).map(ytId).filter(Boolean), out=YT.map(id=>({yt:id})).concat(VD);
    vfeed.innerHTML=out.length?out.map((v,i)=>v.yt
      ?`<figure class="vitem vyt"><button class="vframe vthumb" data-yt="${v.yt}" aria-label="Смотреть видео на YouTube"><img src="https://img.youtube.com/vi/${v.yt}/maxresdefault.jpg" alt="" loading="lazy" data-fb="https://img.youtube.com/vi/${v.yt}/hqdefault.jpg"><i class="vplay-i" aria-hidden="true"></i></button><figcaption><b>${pad(i+1)}</b>youtube</figcaption></figure>`
      :`<figure class="vitem vown"><button class="vframe vthumb" data-v="${i-YT.length}" aria-label="Смотреть: ${esc(v.title||'видео')}"><img src="${esc(v.poster||'')}" alt="" loading="lazy" onerror="this.style.visibility='hidden'"><i class="vplay-i" aria-hidden="true"></i></button><figcaption><b>${pad(i+1)}</b>${esc(v.title||'')}</figcaption></figure>`).join('')
      :'<p class="vempty scrip">видео скоро ♡</p>';
    vfeed.querySelectorAll('img[data-fb]').forEach(im=>{
      const fb=()=>{ if(im.dataset.fb){ im.src=im.dataset.fb; im.dataset.fb=''; } };
      im.addEventListener('error',fb); im.addEventListener('load',()=>{ if(im.naturalWidth<=120) fb(); }); // нет maxres — YouTube отдаёт заглушку 120×90
    });
  }
  vfeed.addEventListener('click',e=>{
    const b=e.target.closest('.vthumb'); if(!b) return; window.SFX&&SFX.click(.4);
    if(b.dataset.yt){ vPauseAll(); const d=document.createElement('div'); d.className='vframe vyt-on'; d.dataset.yt=b.dataset.yt;
      d.innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&amp;rel=0&amp;playsinline=1" title="YouTube видео" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
      d._btn=b; b.replaceWith(d); return; }
    const v=VD[+b.dataset.v]; if(!v) return;
    vPauseAll(); vmLast=b;
    vmBody.innerHTML=`<video controls playsinline autoplay preload="metadata" poster="${esc(v.poster||'')}"><source src="${esc(v.src)}" type="video/mp4"></video><p class="vm-cap">${esc(v.title||'')}</p>`;
    vm.hidden=false; gsap.fromTo('.vm-box',{y:24,opacity:0},{y:0,opacity:1,duration:.4,ease:'power3.out'}); gsap.fromTo('.vm-back',{opacity:0},{opacity:1,duration:.3});
    vm.querySelector('.vm-close').focus({preventScroll:true});
  });
  function vmClose(){ if(vm.hidden) return false; vmBody.innerHTML=''; vm.hidden=true; if(vmLast){ vmLast.focus({preventScroll:true}); vmLast=null; } return true; }
  vm.addEventListener('click',e=>{ if(e.target.closest('[data-vm-close]')) vmClose(); });
  function vPauseAll(){
    vmClose();
    vfeed.querySelectorAll('.vyt-on').forEach(d=>d.replaceWith(d._btn)); // iframe убирается — звук гарантированно стихает
  }
  /* cuts: официальное встраивание Instagram (blockquote + embed.js), ссылки — в js/cuts.js */
  const isReel=u=>/^https:\/\/(www\.)?instagram\.com\/(reels?|p|tv)\/[\w-]+/i.test(String(u).trim());
  let igLoading=false;
  function igProcess(){
    if(window.instgrm&&instgrm.Embeds){ instgrm.Embeds.process(); return; }
    if(igLoading) return; igLoading=true;
    const sc=document.createElement('script'); sc.async=true; sc.src='https://www.instagram.com/embed.js';
    sc.onload=()=>{ window.instgrm&&instgrm.Embeds.process(); }; document.body.appendChild(sc);
  }
  function cutsBuild(){
    const list=(window.CUTS||[]).map(u=>String(u).trim()).filter(Boolean), prof=window.INSTAGRAM_PROFILE||'https://www.instagram.com/dj_katanawins/';
    cutsEl.innerHTML=list.map((u,i)=>{
      if(isReel(u)){ const link=u.split('?')[0].replace(/\/?$/,'/');
        return `<div class="cut"><blockquote class="instagram-media" data-instgrm-permalink="${esc(link)}" data-instgrm-version="14"><a href="${esc(link)}" target="_blank" rel="noopener">смотреть рилс в Instagram</a></blockquote></div>`; }
      return `<div class="cut cut-ph"><span class="scrip">cut ${pad(i+1)} ♡</span><small>скоро здесь будет рилс</small></div>`;
    }).join('')+`<a class="cuts-more" href="${esc(prof)}" target="_blank" rel="noopener"><small>@dj_katanawins</small><b>Смотреть в Instagram <i>→</i></b></a>`;
    if(list.some(isReel)) igProcess();
  }
  function setVideoMode(m,done,fast){
    if(vBusy) return;
    if(m===vMode){ done&&done(); return; }
    vBusy=true; vMode=m; segSet(vSeg,m); vPauseAll();
    const toC=m==='cuts', D=(fast||reduced.matches)?.5:1, wrap=wrapOf('video');
    const t=gsap.timeline({onComplete:()=>{ vBusy=false; const p=vPending; vPending=null; done&&done(); p&&p(); }});
    t.to(vViews,{autoAlpha:0,y:12,duration:.22,ease:'power2.in'},0)
     .add(()=>{
        $('#vEb1').textContent=toC?'Cuts':'Video'; $('#vEb2').textContent=toC?'reels · instagram':'live & backstage';
        if(toC){ vfeed.hidden=true; cutsEl.hidden=false; cutsBuild(); } else { cutsEl.innerHTML=''; cutsEl.hidden=true; vfeed.hidden=false; } // уход из cuts останавливает рилсы
        vViews.scrollTop=0;
      },.22)
     .to(vViews,{autoAlpha:1,y:0,duration:.45,ease:'power3.out'},D*.7);
    if(!mob()&&vidGeo){ // зеркало: кассета — на другую сторону, лента — на её место
      vp.style.transitionDuration=D+'s'; vp.classList.toggle('vmir',toC);
      t.to(wrap,{x:'+='+((toC?1:-1)*(innerWidth-2*vidGeo.tx)),duration:D,ease:'power3.inOut'},0);
      window.SFX&&SFX.whoosh(.8,.25);
    }
  }
  vSeg.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b||busy||state!=='video') return; window.SFX&&SFX.click(.45); setVideoMode(b.dataset.mode); });
  onOpen.video=()=>{
    if(!vfeed.dataset.built){ vBuild(); vfeed.dataset.built='1'; }
    vMode='video'; vfeed.hidden=false; cutsEl.hidden=true; cutsEl.innerHTML=''; vp.classList.remove('vmir'); vViews.scrollTop=0;
    $('#vEb1').textContent='Video'; $('#vEb2').textContent='live & backstage';
    requestAnimationFrame(()=>segSet(vSeg,'video'));
  };
  onClose.video=()=>vPauseAll();
  window.__vmClose=vmClose;
  beforeClose.video=k=>{
    if(vBusy){ vPending=k; return true; }
    if(vMode!=='video'){ setVideoMode('video',k,true); return true; }
    return false;
  };

  /* ---------- музыка: МИКСЫ / ОРИГИНАЛЬНЫЕ ТРЕКИ ---------- */
  const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9а-яё]+/g,'');
  const ORIG=(window.ORIGINALS||[]).map(o=>Object.assign({},o));
  (window.ORIGINAL_FILES||[]).forEach(f=>{ // mp3 из папки tracks (скрипт convert-tracks.command)
    const o=ORIG.find(o=>norm(o.title)===norm(f.title));
    if(o){ o.audio=f.file; o.len=f.len; } else ORIG.push({title:f.title,len:f.len,audio:f.file});
  });
  ORIG.forEach(o=>{ if(o.desc==null) o.desc=o.artist||''; if(!o.url) o.url=o.ym||''; });
  const ymIds=u=>{ const m=String(u).match(/album\/(\d+)\/track\/(\d+)/); return m?{album:m[1],track:m[2]}:null; };
  const ymWrap=$('#ym'), ymList=$('#ymList'), mSeg=$('#musSeg'), mp3Img=$('.w-mp3 .ph');
  if(window.YANDEX_ARTIST) $('#ymArtist').href=window.YANDEX_ARTIST;
  new Image().src='img/items/mp3_mirror.png';
  function ymBuild(){
    ymList.innerHTML=(window.YANDEX_TRACKS||[]).map(u=>{
      const id=ymIds(u); if(!id) return '';
      const o=ORIG.find(o=>{ const j=ymIds(o.ym); return j&&j.track===id.track; }), name=o?o.title:'трек';
      return `<div class="ym-item" data-track="${id.track}"><iframe src="https://music.yandex.ru/iframe/track/${id.track}/${id.album}" title="${esc(name)} — Яндекс Музыка" loading="lazy" allow="clipboard-write; autoplay; encrypted-media"></iframe><a class="ym-alt" href="${esc(u)}" target="_blank" rel="noopener">${esc(name)} — открыть в Яндекс Музыке</a></div>`;
    }).join('');
  }
  function ymFocus(t){ // у трека нет mp3 — показываем его плеер Яндекс Музыки
    const id=t&&ymIds(t.ym), el=id&&ymList.querySelector(`[data-track="${id.track}"]`);
    if(!el){ if(t&&t.url) window.open(t.url,'_blank','noopener'); return; }
    info.scrollTo({top:Math.max(0,el.offsetTop-14),behavior:reduced.matches?'auto':'smooth'});
    el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse');
  }

  const plList=$('#plList'), info=$('#plInfo'), pl=$('#pl');
  let mode='mix', L=TR, mBusy=false, mPending=null;
  let sel=0, curT=0, playing=false, pos=0, audio=null, lens=L.map(t=>toSec(t.len||0)), listKey='';
  function listHtml(){ // на экране плеера — окно из 5 строк вокруг выбранной
    const n=L.length, W=5, a=Math.max(0,Math.min(sel-2,n-W)), b=Math.min(n,a+W); let h='';
    for(let i=a;i<b;i++) h+=`<div class="ln${i===sel?' on':''}" data-i="${i}">${i===curT&&playing?'▶ ':''}${pad(i+1)} ${esc(L[i].title)}</div>`;
    return h;
  }
  function fillInfo(){
    const t=L[sel]; if(!t) return;
    $('#iNo').textContent=pad(sel+1)+' / '+pad(L.length);
    $('#iTtl').textContent=t.title; $('#iLen').textContent=t.len||''; $('#iDesc').textContent=t.desc||'';
    const a=$('#iLnk'); a.href=t.url||'#'; a.style.display=t.url?'':'none'; a.textContent=mode==='orig'?'яндекс музыка →':'слушать →';
    info.classList.toggle('noaudio',!t.audio);
  }
  function render(){
    if(!L.length) return;
    const k=mode+sel+'|'+curT+'|'+playing;
    if(plList&&k!==listKey){ listKey=k; plList.innerHTML=listHtml(); }
    const len=lens[curT]||0, pct=len?Math.min(100,pos/len*100):0;
    $('#ctBar').style.width=pct+'%'; $('#ctT').textContent=fmt(pos)+' / '+(L[curT].len||'—');
    pl.classList.toggle('playing',playing&&sel===curT);
    $('#ppBtn').innerHTML=playing?'<svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>':'<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg>';
  }
  function setSel(i){
    if(!L.length) return;
    i=(i+L.length)%L.length; if(i===sel) return; const dir=i>sel?1:-1; sel=i;
    gsap.timeline().to('#plNow',{y:dir*-14,opacity:0,duration:.18,ease:'power2.in'}).add(fillInfo).fromTo('#plNow',{y:dir*14},{y:0,opacity:1,duration:.3,ease:'power3.out'});
    render();
    if(info.classList.contains('ymonly')) ymFocus(L[sel]); // выбор на экране плеера — к его плееру Яндекса
  }
  function stopT(){ if(audio) audio.pause(); }
  function startT(){
    const t=L[curT]; if(!t||!t.audio){ playing=false; return; }
    if(!audio){ audio=new Audio(); audio.preload='none';
      audio.addEventListener('timeupdate',()=>{ pos=audio.currentTime; render(); });
      audio.addEventListener('loadedmetadata',()=>{ if(isFinite(audio.duration)) lens[curT]=audio.duration; });
      audio.addEventListener('ended',()=>next(true)); }
    if(!audio.src.endsWith(t.audio)){ audio.src=t.audio; if(pos) audio.currentTime=pos; }
    audio.play().catch(()=>{});
  }
  function play(){
    const t=L[sel]; if(!t) return;
    if(!t.audio){ ymFocus(t); return; }
    if(sel!==curT){ curT=sel; pos=0; if(audio) audio.removeAttribute('src'); }
    playing=!playing; playing?startT():stopT(); render();
  }
  function next(auto,dir=1){
    setSel(sel+dir); const t=L[sel];
    if((playing||auto)&&t&&t.audio){ curT=sel; pos=0; if(audio) audio.removeAttribute('src'); playing=true; startT(); }
    else if(auto){ playing=false; }
    render();
  }
  const act={play,prev:()=>next(false,-1),next:()=>next(false,1),up:()=>setSel(sel-1),down:()=>setSel(sel+1)};
  $$('[data-act]').forEach(b=>b.addEventListener('click',e=>{
    e.stopPropagation(); window.SFX&&SFX.click(.45);
    let a=b.dataset.act;
    if(b.classList.contains('hot')&&hero.classList.contains('mirx')) a={prev:'next',next:'prev'}[a]||a; // плеер отражён: левая кнопка стала правой
    act[a]();
    if(b.classList.contains('hot')){ b.classList.add('flash'); setTimeout(()=>b.classList.remove('flash'),160); }
  }));
  if(plList) plList.addEventListener('click',e=>{ e.stopPropagation(); const r=e.target.closest('.ln'); if(r){ window.SFX&&SFX.click(.35); setSel(+r.dataset.i); } });
  $('#ctProg').addEventListener('click',e=>{ const r=e.currentTarget.getBoundingClientRect(); pos=(e.clientX-r.left)/r.width*(lens[curT]||0); if(audio&&audio.src&&L[curT].audio) audio.currentTime=pos; render(); });
  addEventListener('keydown',e=>{
    if(state!=='music'||(e.target.closest&&e.target.closest('button,a,input,iframe'))) return;
    const k={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'prev',ArrowRight:'next',Enter:'play',' ':'play'}[e.key];
    if(k){ e.preventDefault(); act[k](); }
  });

  function setMusicMode(m,done,fast){
    if(mBusy) return;
    if(m===mode){ done&&done(); return; }
    mBusy=true; segSet(mSeg,m);
    if(playing){ playing=false; stopT(); } if(audio) audio.removeAttribute('src');
    const toO=m==='orig', D=(fast||reduced.matches)?.5:1, wrap=wrapOf('music'), eb=$('.earbuds');
    const t=gsap.timeline({onComplete:()=>{ mBusy=false; const p=mPending; mPending=null; done&&done(); p&&p(); }});
    // карточка: гаснет, меняет содержимое и переезжает на другую сторону (css transition), проявляется
    t.to(info,{autoAlpha:0,duration:.22,ease:'power2.in'},0)
     .add(()=>{
        mode=m; L=toO?ORIG:TR; lens=L.map(x=>toSec(x.len||0)); sel=0; curT=0; pos=0; listKey='';
        info.style.transitionDuration=D+'s'; hero.classList.toggle('mir',toO); info.classList.toggle('orig',toO);
        if(toO) ymBuild(); else ymList.innerHTML=''; // уход с треков останавливает плееры Яндекса
        ymWrap.hidden=!toO; info.classList.toggle('ymonly',toO&&!ORIG.some(o=>o.audio)); // своих mp3 пока нет — сразу плееры Яндекса
        info.scrollTop=0; fillInfo(); render(); fitInfo();
      },.22)
     .to(info,{autoAlpha:1,duration:.45,ease:'power3.out'},D*.75);
    if(musGeo){ // плеер с наушниками отражается относительно середины сцены
      const g=musGeo, dx=(toO?1:-1)*(2*(g.st.left+g.st.width/2)-2*g.tx);
      t.to(eb,{autoAlpha:0,duration:.2},0)
       .set(eb,{scaleX:toO?-1:1},.25)
       .to(wrap,{x:'+='+dx,rotation:toO?-g.rot:g.rot,scaleX:toO?-g.sc:g.sc,duration:D,ease:'power3.inOut'},0)
       .add(()=>{ hero.classList.toggle('mirx',toO); mp3Img.src=toO?'img/items/mp3_mirror.png':'img/items/mp3.png'; },D/2) // ребром к зрителю — подмена незаметна
       .to(eb,{autoAlpha:1,duration:.4},D*.85);
      window.SFX&&SFX.whoosh(.9,.3);
    }
  }
  function fitInfo(){ // в режиме треков карточка не выходит за низ экрана, внутри — прокрутка
    if(mode!=='orig'){ info.style.maxHeight=''; return; }
    info.style.maxHeight=Math.max(200,innerHeight*.97-info.getBoundingClientRect().top)+'px';
  }
  addEventListener('resize',()=>{ if(state==='music') fitInfo(); });
  mSeg.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b||busy||state!=='music') return; window.SFX&&SFX.click(.45); setMusicMode(b.dataset.mode); });
  onOpen.music=()=>{ requestAnimationFrame(()=>segSet(mSeg,mode)); };
  onClose.music=()=>{ if(playing){ playing=false; stopT(); render(); } };
  beforeClose.music=k=>{
    if(mBusy){ mPending=k; return true; }
    if(mode!=='mix'){ setMusicMode('mix',k,true); return true; }
    return false;
  };
  if(TR.length){ fillInfo(); render(); }
  const mpk=$('.w-mp3 .peek'); if(mpk&&TR.length) mpk.innerHTML=`${TR.length} ${plural(TR.length,'микс','микса','миксов')} · треки <b>→</b>`;
  const ppk=$('.w-poster .peek'); if(ppk&&PH.length) ppk.innerHTML=`${PH.length} фото · полароиды <b>→</b>`;

  /* ---------- био: параллакс «дальнего плана» ----------
     Широкий экран (две равные колонки): фото шириной с колонку текста. Текст прокручивается со скоростью 1,
     фото — намного медленнее (видимая скорость = (высота фото − окно) / вся прокрутка, не больше 0.3):
     к концу текста фото доходит ровно до своего нижнего края — без пустот и обрезанных краёв.
     Узкий экран (фото над текстом): фото сдвигается внутри рамки, эффект слабее. reduced-motion — без движения. */
  const bioPanel=$('.p-bio'), bioSide=$('.bio-side'), bioPh=$('.bio-photo'), bioImg=$('#bioImg');
  const bioWide=()=>innerWidth>=1000;
  let bioRaf=0, bioCur=null;
  function bioTick(){
    bioRaf=0;
    if(reduced.matches||!bioPanel.classList.contains('on')){ bioPh.style.transform=''; bioImg.style.transform=''; bioCur=null; return; }
    const st=bioPanel.scrollTop;
    let t;
    if(bioWide()){
      bioImg.style.transform='';
      const S=Math.max(1,bioPanel.scrollHeight-bioPanel.clientHeight), room=Math.max(0,bioSide.offsetHeight-bioPh.offsetHeight);
      const v=Math.min(.3,Math.max(0,(bioPh.offsetHeight-bioPanel.clientHeight)/S)); // видимая скорость фото
      t=Math.min(room,st*(1-v));
    } else {
      bioPh.style.transform='';
      const max=bioImg.offsetHeight-bioPh.clientHeight; // запас картинки внутри рамки
      t=Math.max(0,max)*-1+Math.max(0,Math.min(max,st*.2)); // картинка сползает вниз внутри рамки — отстаёт от текста
    }
    bioCur=bioCur==null?t:bioCur+(t-bioCur)*.35; if(Math.abs(t-bioCur)<.3) bioCur=t; // мягкое догоняние без задержки на глаз
    if(bioWide()) bioPh.style.transform=`translate3d(0,${bioCur.toFixed(2)}px,0) rotate(-1.5deg)`; // наклон «фото» сохраняется
    else bioImg.style.transform=`translate3d(0,${bioCur.toFixed(2)}px,0)`;
    if(bioCur!==t) bioRaf=requestAnimationFrame(bioTick);
  }
  const bioKick=()=>{ if(!bioRaf) bioRaf=requestAnimationFrame(bioTick); };
  bioPanel.addEventListener('scroll',bioKick,{passive:true}); addEventListener('resize',bioKick);
  if(reduced.addEventListener) reduced.addEventListener('change',bioKick);
  bioImg.addEventListener('load',bioKick);
  const bioOpen=onOpen.bio; onOpen.bio=p=>{ bioPanel.scrollTop=0; bioCur=null; bioKick(); bioOpen(p); };
})();
