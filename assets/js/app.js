/* One clock for everything that moves by itself: scenery, rain, line drawings inside the cards.
   All of it steps in the same frame, at most about 60 times a second, and only what is on the screen.
   Scrolling and the reader's own actions are not touched: they keep the full speed of the screen. */
(function(){'use strict';var W=window,D=document,H=D.documentElement,fns=[],own=new Map(),seen=new Map(),raf=0,to=0,last=0,n=0,hz=[],prev=0,wait=0,io=null,st=0,mv=-1e9,Y=-1;
  function loop(){if(raf||to||D.hidden||!busy())return;raf=requestAnimationFrame(tick);}
  function busy(){if(fns.length)return true;var r=false;own.forEach(function(o){if(o.vis&&!o.hold)r=true;});return r;}
  function tick(now){raf=0;
    /* fast screens (over 105 Hz): learn the length of one frame, then sleep through the frames between two steps */
    if(hz.length<14){if(prev)hz.push(now-prev);prev=now;if(hz.length===14){var m=hz.slice().sort(function(a,b){return a-b;})[4];wait=m<9.5?Math.ceil((Math.ceil(12.6/m)-1)*m+.6):0;}}
    if(now-last>=12.4){last=now;n++;
      for(var i=fns.slice(),k=0;k<i.length;k++)try{i[k](now);}catch(e){if(W.console)console.error(e);}
      var gl=now-mv<180;/* the page is sliding: every second step is enough */own.forEach(function(o,a){if(!o.vis||o.hold||(o.slow||gl)&&n&1||o.bg&&o.bg.classList.contains('sc'))return;a.currentTime=now-o.t0;});}/* never ask playState here: it makes the browser work out every style again */
    if(D.hidden||!busy())return;
    if(wait)to=setTimeout(function(){to=0;if(!raf)raf=requestAnimationFrame(tick);},wait);else raf=requestAnimationFrame(tick);}
  function drop(a,o){own.delete(a);var s=o.box&&seen.get(o.box);if(s){s.delete(a);if(!s.size){seen.delete(o.box);if(io)io.unobserve(o.box);}}}
  function held(o){var e=o.el,p=o.ps;try{return /^paused/.test(getComputedStyle(e,p||null).animationPlayState);}catch(x){return false;}}
  function take(a,ct){
    if(!(a instanceof W.CSSAnimation)||!a.effect||ct===null)return;
    var tm=a.effect.getTiming(),e=a.effect.target;if(tm.iterations!==Infinity||!e||e===H)return;
    var o={el:e,ps:a.effect.pseudoElement,box:e.closest('.scn,.nature,.nat-dom,.lx-lights,.fx-bg')?null:e.ownerSVGElement||e.parentElement,vis:true,hold:false,bg:e.closest('.scn,.nat-dom,.lx-lights')};
    o.slow=tm.duration>=9000&&!/run|go|dash/.test(a.animationName);o.t0=performance.now()-ct;
    try{a.pause();a.currentTime=ct;}catch(x){return;}
    own.set(a,o);if(!o.box){loop();return;}/* scenery always moves: a petal above the screen is on its way in */var s=seen.get(o.box);if(!s){seen.set(o.box,s=new Set());io.observe(o.box);}else s.forEach(function(b){var q=own.get(b);if(q)o.vis=q.vis;});s.add(a);loop();}
  function sweep(){st=0;own.forEach(function(o,a){if(!o.el.isConnected||a.playState==='idle')drop(a,o);else if(o.ps&&getComputedStyle(o.el,o.ps).content==='none'){drop(a,o);a.cancel();}else o.hold=held(o);});
    D.getAnimations().map(function(a){return own.has(a)||a.playState!=='running'?null:[a,a.currentTime];}).forEach(function(x){if(x)take(x[0],x[1]);});loop();}
  function soon(ms){if(!st)st=setTimeout(sweep,ms);}
  /* how far the page can scroll: asked once per change of size, not on every frame of a scroll */
  var mx=-1,ro=null;function maxY(){return Math.max(0,H.scrollHeight-H.clientHeight);}
  W.ENC_MAXY=function(){if(!ro&&W.ResizeObserver&&D.body){ro=new ResizeObserver(function(){mx=maxY();});ro.observe(D.body);ro.observe(H);W.addEventListener('resize',function(){mx=-1;},{passive:true});}if(mx<0||!ro)mx=maxY();return mx;};
  /* the scroll position, read once when it changes and before anything is redrawn */
  W.addEventListener('scroll',function(){mv=performance.now();Y=W.pageYOffset;},{passive:true,capture:true});
  W.ENC_Y=function(){return Y<0?W.pageYOffset:Y;};
  W.ENC_CLOCK={on:function(f){if(fns.indexOf(f)<0)fns.push(f);loop();},off:function(f){var i=fns.indexOf(f);if(i>=0)fns.splice(i,1);},count:function(){return own.size;}};
  D.addEventListener('visibilitychange',function(){if(D.hidden){cancelAnimationFrame(raf);clearTimeout(to);raf=to=0;}else{hz=[];prev=0;loop();}});
  if(!D.getAnimations||!W.IntersectionObserver||!W.CSSAnimation)return;
  io=new IntersectionObserver(function(es){es.forEach(function(e){var s=seen.get(e.target);if(s)s.forEach(function(a){var o=own.get(a);if(o)o.vis=e.isIntersecting;});});loop();},{rootMargin:'60px'});
  D.addEventListener('animationstart',function(){soon(60);},true);
  new MutationObserver(function(){soon(60);}).observe(H,{attributes:true,attributeFilter:['class','data-theme','data-bg']});
  var se=0;W.addEventListener('scroll',function(){clearTimeout(se);se=setTimeout(function(){soon(0);},900);},{passive:true});
  if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',function(){soon(300);});else soon(300);
})();
(function(){'use strict';window.ENC_REVEAL=function(node){for(var p=node&&node.parentElement;p;p=p.parentElement){if(p.tagName==='DETAILS')p.open=true;}
return node;};function revealHash(){var h=location.hash;if(!h||/^#!?\//.test(h))return;try{window.ENC_REVEAL(document.getElementById(decodeURIComponent(h.slice(1))));}catch(e){}}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a)return;var h=a.getAttribute('href');if(/^#!?\//.test(h))return;try{window.ENC_REVEAL(document.getElementById(decodeURIComponent(h.slice(1))));}catch(err){}},true);window.addEventListener('hashchange',revealHash);if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',revealHash);else revealHash();})();(function(){'use strict';var D=document,H=D.documentElement;var BUNDLE=!!window.ENC_BUNDLE;var ROOT='',scope=D,curFile='',curLesson='';var DONE_KEY='enc-done-v1',RECENT_KEY='enc-recent-v1',TOPIC_KEY='enc-topics-v1';var NAV=window.ENC_NAV||[],ALL=[],BYFILE={};NAV.forEach(function(d){d.lessons.forEach(function(l){l.d=d;ALL.push(l);BYFILE[l.f]=l;});});var mem={};function lsGet(k){try{var v=localStorage.getItem(k);return v===null?(k in mem?mem[k]:null):v;}catch(e){return k in mem?mem[k]:null;}}
function lsSet(k,v){mem[k]=v;try{localStorage.setItem(k,v);}catch(e){}}
function getJSON(k,d){try{var v=JSON.parse(lsGet(k)||'null');return v===null?d:v;}catch(e){return d;}}
function getDone(){var l=getJSON(DONE_KEY,[]);return Array.isArray(l)?l:[];}
function isDone(f){return getDone().indexOf(f)!==-1;}
function setDone(f,on){var l=getDone(),i=l.indexOf(f);if(on&&i===-1)l.push(f);if(!on&&i!==-1)l.splice(i,1);lsSet(DONE_KEY,JSON.stringify(l));}
function getTopics(){var o=getJSON(TOPIC_KEY,{});return(o&&typeof o==='object'&&!Array.isArray(o))?o:{};}
function topicList(f){var l=getTopics()[f];return Array.isArray(l)?l:[];}
function saveTopics(f,list){var o=getTopics();if(list.length)o[f]=list;else delete o[f];lsSet(TOPIC_KEY,JSON.stringify(o));}
var TDC={};function topicData(){var key=curFile;if(TDC[key]!==undefined)return TDC[key];var n=scope&&scope.querySelector?scope.querySelector('script.enc-topic-data'):null,v=null;if(n){try{v=JSON.parse(n.textContent);}catch(e){v=null;}}
return(TDC[key]=v);}
function topicTarget(id){var d=topicData();if(!d||!d.m)return null;var k=d.m[id];return(k==null||!d.t[k])?null:d.t[k];}
function lessonAllIds(){var d=topicData();return d&&d.ids?d.ids:lessonTopics().map(topicId);}
function chaseHash(){if(BUNDLE||window.ENC_SINGLE||location.hash.length<2)return;var id;try{id=decodeURIComponent(location.hash.slice(1));}catch(e){return;}
if(id.indexOf('!/')===0){var pp=id.slice(2).split('::');id=pp[1]||'';if(!id)return;}
if(D.getElementById(id))return;var t=topicTarget(id);if(!t)return;var cur=decodeURIComponent((location.pathname.split('/').pop()||''));if(cur===t)return;location.replace(new URL(t,location.href).href.split('#')[0]+'#'+encodeURIComponent(id));}
function topicRows(mine){$$('a.lrow[data-topic]',scope).forEach(function(a){var ids=(a.getAttribute('data-ids')||'').split(',').filter(Boolean),k=ids.filter(function(x){return mine.indexOf(x)!==-1;}).length;a.classList.toggle('done',ids.length>0&&k===ids.length);var old=$('.tp',a);if(old)old.remove();if(ids.length&&k){var t=el('span',{'class':'tp'},k+'/'+ids.length);var tid=$('.tid',a);if(tid)tid.appendChild(t);}});$$('.toc nav a[data-sec]',scope).forEach(function(a){a.classList.toggle('t-done',mine.indexOf(a.getAttribute('data-sec'))!==-1);});var td=topicData();$$('.topic-bar .tb-chips a',scope).forEach(function(a,i){var nm=a.getAttribute('href')||'';});}
function topicId(sec){var id=sec.id||'',p=keyFor(curFile)+'--';return BUNDLE&&id.indexOf(p)===0?id.slice(p.length):id;}
function lessonTopics(){return $$('.section[id]',scope).filter(function(s){if(s.closest('details')||/^(quiz|knowledge|refs)/i.test(s.id))return false;var n=s.querySelector('.section-head .secnum');return n&&/^\d+(?:\.\d+)?$/.test(n.textContent.trim());});}
function toggleTopic(sec){if(!curLesson)return;var id=topicId(sec),cur=topicList(curLesson),i=cur.indexOf(id);var ids=lessonAllIds();var allBefore=ids.length>0&&ids.every(function(x){return cur.indexOf(x)!==-1;});if(i===-1)cur.push(id);else cur.splice(i,1);saveTopics(curLesson,cur);var allNow=ids.length>0&&ids.every(function(x){return cur.indexOf(x)!==-1;});if(allNow&&!isDone(curLesson)){setDone(curLesson,true);toast('أكملت جميع مواضيع الدرس 🎉 — تم تعليم الدرس كمكتمل');}
else if(!allNow&&allBefore&&isDone(curLesson))setDone(curLesson,false);refreshProgress();}
function setAllTopics(on){if(!curLesson)return;saveTopics(curLesson,on?lessonAllIds():[]);}
function decorateTopics(){if(!curLesson)return;lessonTopics().forEach(function(sec){var head=$('.section-head',sec);if(!head||$('.t-check',head))return;var title=$('h2',head)?$('h2',head).textContent:'';var b=el('button',{'class':'t-check',type:'button','data-topic-btn':'','aria-pressed':'false','aria-label':'علّم الموضوع كمكتمل: '+title,title:'علّم الموضوع كمكتمل'},'<span aria-hidden="true">✓</span>');var num=$('.secnum',head);if(num&&num.nextSibling&&num.parentNode===head)head.insertBefore(b,num.nextSibling);else head.appendChild(b);var f=el('div',{'class':'t-foot'},'<button class="btn sm t-btn" type="button" data-topic-btn aria-pressed="false">علّم هذا الموضوع كمكتمل</button>');sec.appendChild(f);});var toc=$('details.toc',scope),nav=toc&&$('nav',toc);if(nav){$$('a[href^="#"]',nav).forEach(function(a){if($('.tk',a))return;var n=$('.n',a);if(!n||!/^\d+(?:\.\d+)?$/.test(n.textContent.trim()))return;a.insertBefore(el('span',{'class':'tk','aria-hidden':'true'},'✓'),a.firstChild);});if(!$('.toc-meter',nav))nav.insertBefore(el('div',{'class':'toc-meter'},'<span class="tm-label"></span><span class="meter"><i></i></span>'),nav.firstChild);}
var meta=$('.lesson-head .meta-row',scope);if(meta&&!$('.topic-prog',meta))meta.appendChild(el('li',{'class':'topic-prog'},''));}
function refreshTopics(){var done=getTopics();if(curLesson){var secs=lessonTopics(),mine=topicList(curLesson),k=0,allIds=lessonAllIds();k=allIds.filter(function(x){return mine.indexOf(x)!==-1;}).length;secs.forEach(function(sec){var on=mine.indexOf(topicId(sec))!==-1;sec.classList.toggle('is-done',on);$$('[data-topic-btn]',sec).forEach(function(b){b.setAttribute('aria-pressed',on?'true':'false');if(b.classList.contains('t-btn')){b.classList.toggle('done-on',on);b.textContent=on?'✓ الموضوع مكتمل — اضغط للتراجع':'علّم هذا الموضوع كمكتمل';}
else b.setAttribute('title',on?'الموضوع مكتمل — اضغط للتراجع':'علّم الموضوع كمكتمل');});});var byId={};secs.forEach(function(sec){byId[topicId(sec)]=sec;});$$('.toc nav a[href^="#"]',scope).forEach(function(a){var id=decodeURIComponent(a.getAttribute('href').slice(1)),sec=byId[id]||byId[id.replace(keyFor(curFile)+'--','')];a.classList.toggle('t-done',!!(sec&&mine.indexOf(topicId(sec))!==-1));});var pct=allIds.length?100*k/allIds.length:0;topicRows(mine);$$('.toc-meter',scope).forEach(function(m){var l=$('.tm-label',m),i=$('.meter i',m);if(l)l.textContent=k+' / '+allIds.length+' مواضيع مكتملة';if(i)i.style.width=pct+'%';});$$('.topic-prog',scope).forEach(function(li){li.innerHTML='<b>'+k+'/'+allIds.length+'</b> أقسام أنهيتها';li.classList.toggle('all',allIds.length>0&&k===allIds.length);});}
var doneL=getDone();function badge(a,f){var l=BYFILE[f],k=(done[f]||[]).length,host=a,old=$('.tp',host);if(old)old.remove();if(!l||!l.tc||!k||doneL.indexOf(f)!==-1)return;var t=el('span',{'class':'tp',title:k+' من '+l.tc+' مواضيع'},Math.min(k,l.tc)+'/'+l.tc);var lt=$('.lt',host);if(lt)host.insertBefore(t,lt.nextSibling);else{var lm=$('.lmeta',host);(lm||host).appendChild(t);}}
$$('#sideNav a[data-f]').forEach(function(a){badge(a,a.getAttribute('data-f'));});$$('a.lrow[data-lesson]',scope).forEach(function(a){badge(a,a.getAttribute('data-lesson'));});}
function $(s,r){return(r||D).querySelector(s);}
function $$(s,r){return Array.prototype.slice.call((r||D).querySelectorAll(s));}
function el(tag,attrs,html){var e=D.createElement(tag);if(attrs)for(var k in attrs)e.setAttribute(k,attrs[k]);if(html!=null)e.innerHTML=html;return e;}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function keyFor(f){return f.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');}
function href(f,anchor){return BUNDLE?'#/'+f+(anchor?'::'+anchor:''):ROOT+f+(anchor?'#'+anchor:'');}
function toast(msg){var t=el('div',{'class':'toast',role:'status'},esc(msg));D.body.appendChild(t);setTimeout(function(){t.remove();},2200);}
window.ENC_APPLY=applyPrefs;function applyPrefs(){if(!lsGet('enc-noir1')){lsSet('enc-noir1','1');lsSet('enc-theme','noir');}var th=lsGet('enc-theme')||'noir';H.setAttribute('data-bgv',lsGet('enc-bg')||'auto');if(['dark','light','cocoa','normal','andalus','noir'].indexOf(th)<0)th='normal';H.setAttribute('data-theme',th);H.setAttribute('data-palette',lsGet('enc-palette')||'amber');H.setAttribute('data-scene',lsGet('enc-scene')||'sea');H.classList.toggle('lx-focus',lsGet('enc-focus')==='on');if(window.ENC_SHEET)window.ENC_SHEET();var fs=lsGet('enc-fs');if(fs&&fs!=='md')H.setAttribute('data-fs',fs);else H.removeAttribute('data-fs');var fw=parseInt(lsGet('enc-fw'),10);if(fw>0&&fw<4)H.setAttribute('data-fw',String(fw));else H.removeAttribute('data-fw');var w=lsGet('enc-width');if(w==='wide')H.setAttribute('data-width','wide');else H.removeAttribute('data-width');var m=$('meta[name="theme-color"]');if(m)m.setAttribute('content',getComputedStyle(H).getPropertyValue('--bg').trim()||'#13191F');var b=$('#themeBtn');if(b){b.setAttribute('aria-pressed',th==='dark'?'false':'true');b.setAttribute('data-mode',th);var nm={dark:'داكن (مطر)',light:'فاتح',cocoa:'بني',normal:'ليلي',andalus:'أندلس',noir:'أسود'}[th]||th;b.setAttribute('aria-label','الثيم الحالي: '+nm+' — اضغط للتبديل (داكن / فاتح / بني / ليلي / أندلس / أسود)');b.setAttribute('title','الثيم: '+nm);if(!$('.i-moon',b))b.insertAdjacentHTML('beforeend','<svg class="i-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.2A8 8 0 1 1 9.8 4a6.4 6.4 0 0 0 10.2 10.2z"/><path d="M17 3.5l.6 1.7 1.7.6-1.7.6-.6 1.7-.6-1.7-1.7-.6 1.7-.6z" fill="currentColor" stroke="none"/></svg>');}}
function refreshProgress(){var done=getDone();var total=ALL.length,n=ALL.filter(function(l){return done.indexOf(l.f)!==-1;}).length;var chip=$('#progressChip');if(chip){chip.textContent=(total?Math.round(100*n/total):0)+'%';chip.setAttribute('title',n+' / '+total+' lessons completed');}
$$('[data-lessons]',scope).forEach(function(c){var list=(c.getAttribute('data-lessons')||'').split(',').filter(Boolean);var k=list.filter(function(x){return done.indexOf(x)!==-1;}).length;var bar=$('.meter i',c),lab=$('.mlabel',c);if(bar)bar.style.width=(list.length?100*k/list.length:0)+'%';if(lab)lab.textContent='أنهيت '+k+' من '+list.length;});$$('.lrow[data-lesson]',scope).forEach(function(r){r.classList.toggle('done',done.indexOf(r.getAttribute('data-lesson'))!==-1);});$$('#sideNav a[data-f]').forEach(function(a){var on=done.indexOf(a.getAttribute('data-f'))!==-1;a.classList.toggle('done',on);var dl=a.closest('.nav-lesson');if(dl)dl.classList.toggle('done',on);});$$('#sideNav .nav-domain').forEach(function(dEl){var links=$$('a[data-f]',dEl),k=links.filter(function(a){return a.classList.contains('done');}).length;var c=$('.dcount',dEl);if(c)c.textContent=k+'/'+links.length;});$$('[data-done-btn]',scope).forEach(function(b){var on=curLesson&&done.indexOf(curLesson)!==-1;b.classList.toggle('done-on',!!on);b.setAttribute('aria-pressed',on?'true':'false');b.textContent=on?'✓ الدرس مكتمل — اضغط للتراجع':'علّم الدرس كمكتمل';});refreshTopics();renderDashboard();}
function sideTopicHTML(l,t,idx){var tf=t[0],title=t[1],secs=t[2]||[],num=('0'+(idx+1)).slice(-2);if(secs.length>1){return '<li><details class="nav-topic" data-lf="'+esc(l.f)+'" data-ti="'+idx+'" data-tf="'+esc(tf)+'"><summary title="'+esc(title)+'"><span class="nav-caret" aria-hidden="true"></span><span class="tnum">'+num+'</span><span class="lt" dir="'+(/[؀-ۿ]/.test(title)?"rtl":"ltr")+'">'+esc(title)+'</span><a class="nav-go" href="'+href(tf)+'" data-tf-link="'+esc(tf)+'" title="افتح الموضوع" aria-label="افتح '+esc(title)+'">↗</a></summary><ul class="nav-secs"></ul></details></li>';}return '<li><a class="nav-topic-link" href="'+href(tf)+'" data-tf-link="'+esc(tf)+'"><span class="tnum">'+num+'</span><span class="lt" dir="'+(/[؀-ۿ]/.test(title)?"rtl":"ltr")+'">'+esc(title)+'</span></a></li>';}
function hydrateLesson(det){if(!det||det.dataset.hyd==='1')return;var l=BYFILE[det.getAttribute('data-f')];var ul=$('.nav-topics',det);if(!l||!ul)return;var h='<li><a class="nav-topic-overview" href="'+href(l.f)+'" data-overview="'+esc(l.f)+'"><span class="tnum">MAP</span><span class="lt">خريطة الدرس (<bdi dir="ltr">'+(l.topics?l.topics.length:0)+'</bdi>)</span></a></li>';(l.topics||[]).forEach(function(t,i){h+=sideTopicHTML(l,t,i);});ul.innerHTML=h;det.dataset.hyd='1';}
function hydrateTopic(det){if(!det||det.dataset.hyd==='1')return;var l=BYFILE[det.getAttribute('data-lf')],idx=parseInt(det.getAttribute('data-ti'),10),ul=$('.nav-secs',det);if(!l||!l.topics||!l.topics[idx]||!ul)return;var t=l.topics[idx],tf=t[0],secs=t[2]||[];ul.innerHTML=secs.map(function(s,si){return '<li><a href="'+href(tf,s[0])+'" data-sf="'+esc(tf)+'#'+esc(s[0])+'"><span class="snum">'+('0'+(si+1)).slice(-2)+'</span><span class="lt" dir="'+(/[؀-ۿ]/.test(s[1])?"rtl":"ltr")+'">'+esc(s[1])+'</span></a></li>';}).join('');det.dataset.hyd='1';}
function buildSidebar(){var host=$('#sideNav');if(!host||!NAV.length)return;var h='<div class="side-links"><a href="'+href('index.html')+'">لوحة التعلّم</a><a href="'+href('PROJECTS.html')+'">المشاريع</a><a class="rm-side" href="'+href('ROADMAP.html')+'">🧭 خريطة الطريق (Roadmap)</a></div>'+
'<div class="side-title">المجالات</div>';NAV.forEach(function(d,di){h+='<details class="nav-domain" data-d="'+d.n+'"><summary><span class="dnum">'+('0'+d.n).slice(-2)+'</span><span class="dname"><b>'+esc(d.ar)+'</b><small dir="ltr">'+esc(d.en)+'</small></span><span class="dcount"></span></summary><ul class="nav-lessons">'+
'<li><a href="'+href(d.folder+'/index.html')+'" data-p="'+d.folder+'/index.html"><span class="lt">نظرة عامة على المجال</span></a></li>';d.lessons.forEach(function(l){if(l.topics&&l.topics.length){h+='<li class="nav-lesson-item"><details class="nav-lesson" data-f="'+l.f+'"><summary><span class="nav-caret" aria-hidden="true"></span><span class="tick" aria-hidden="true">✓</span><span class="lt">'+(l.a&&l.a!==l.t?'<b dir="'+(/[؀-ۿ]/.test(l.a)?"rtl":"ltr")+'">'+esc(l.a)+'</b><small dir="ltr">'+esc(l.t)+'</small>':'<b dir="'+(/[؀-ۿ]/.test(l.t)?"rtl":"ltr")+'">'+esc(l.t)+'</b>')+'</span><a class="nav-go" href="'+href(l.f)+'" data-f="'+l.f+'" title="افتح خريطة الدرس" aria-label="افتح '+esc(l.t)+'">↗</a></summary><ul class="nav-topics"></ul></details></li>';}else{h+='<li><a href="'+href(l.f)+'" data-f="'+l.f+'"><span class="tick" aria-hidden="true">✓</span><span class="lt">'+(l.a&&l.a!==l.t?'<b dir="'+(/[؀-ۿ]/.test(l.a)?"rtl":"ltr")+'">'+esc(l.a)+'</b><small dir="ltr">'+esc(l.t)+'</small>':'<b dir="'+(/[؀-ۿ]/.test(l.t)?"rtl":"ltr")+'">'+esc(l.t)+'</b>')+'</span></a></li>';}});var nd=NAV[di+1];if(nd)h+='<li class="nav-next"><a href="'+href(nd.folder+'/index.html')+'"><small>بعد هذا المجال</small><b>'+esc(nd.ar)+'</b></a></li>';h+='</ul></details>';});host.innerHTML=h;host.addEventListener('toggle',function(e){var t=e.target;if(!t||!t.open)return;if(t.classList.contains('nav-lesson'))hydrateLesson(t);else if(t.classList.contains('nav-topic'))hydrateTopic(t);},true);host.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('#sideNav a.nav-go'))e.stopPropagation();},true);}
function markSidebar(){var cur=null;$$('#sideNav a[aria-current]').forEach(function(a){a.removeAttribute('aria-current');});$$('#sideNav .nav-domain,#sideNav .nav-lesson,#sideNav .nav-topic').forEach(function(d){d.classList.remove('has-current');});var targetLesson=curLesson||curFile;$$('#sideNav a[data-f],#sideNav a[data-p]').forEach(function(a){if((a.getAttribute('data-f')||a.getAttribute('data-p'))===targetLesson)cur=a;});if(!cur)return;cur.setAttribute('aria-current','page');var dEl=cur.closest('.nav-domain');if(dEl){dEl.open=true;dEl.classList.add('has-current');}var lDet=cur.closest('.nav-lesson');if(lDet){lDet.classList.add('has-current');if(curLesson&&curFile&&curFile!==curLesson){lDet.open=true;hydrateLesson(lDet);var tDet=$('.nav-topic[data-tf="'+curFile+'"]',lDet);if(tDet){tDet.open=true;hydrateTopic(tDet);tDet.classList.add('has-current');var tGo=$('a[data-tf-link="'+curFile+'"]',tDet);if(tGo){cur.removeAttribute('aria-current');tGo.setAttribute('aria-current','page');cur=tGo;}}else{var tLnk=$('a[data-tf-link="'+curFile+'"]',lDet);if(tLnk){cur.removeAttribute('aria-current');tLnk.setAttribute('aria-current','page');cur=tLnk;}}}}
var sb=$('#sidebar');if(sb)requestAnimationFrame(function(){sb.scrollTop=Math.max(0,sb.scrollTop+cur.getBoundingClientRect().top-sb.getBoundingClientRect().top-sb.clientHeight*.4);});}
var lastFocus=null;function openNav(on){var b=$('#navBtn'),s=$('#scrim');D.body.classList.toggle('nav-open',on);if(s)s.hidden=!on;if(b)b.setAttribute('aria-expanded',on?'true':'false');if(on){lastFocus=D.activeElement;var f=$('#sideNav a[aria-current]')||$('#sideNav a');if(f)f.focus();}
else if(lastFocus&&lastFocus.focus){lastFocus.focus();lastFocus=null;}}
var overlay=null,overlayReturn=null;function closeOverlay(){if(!overlay)return;overlay.remove();overlay=null;var sb=$('#settingsBtn');if(sb)sb.setAttribute('aria-expanded','false');if(overlayReturn&&overlayReturn.focus)overlayReturn.focus();}
function trapTab(e,box){if(e.key!=='Tab')return;var f=$$('a[href],button:not([disabled]),input,select,[tabindex="0"]',box).filter(function(x){return x.offsetParent!==null;});if(!f.length)return;var first=f[0],last=f[f.length-1];if(e.shiftKey&&D.activeElement===first){e.preventDefault();last.focus();}
else if(!e.shiftKey&&D.activeElement===last){e.preventDefault();first.focus();}}
function norm(s){return String(s).toLowerCase().replace(/[ً-ٰٟـ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/\s+/g,' ').trim();}
var searchWaiters=null;function loadSearch(cb){if(window.ENC_SEARCH)return cb();if(searchWaiters){searchWaiters.push(cb);return;}
searchWaiters=[cb];var packed=ROOT+'assets/js/search-index.pack.js';function done(failed){var queue=searchWaiters||[];searchWaiters=null;queue.forEach(function(f){f(failed||!window.ENC_SEARCH);});}
function loadScript(src,ok,no){var s=el('script',{src:src});s.onload=ok;s.onerror=function(){s.remove();no();};D.head.appendChild(s);}
function ensureFflate(next){if(window.fflate)return next();loadScript(ROOT+'assets/js/fflate-0.8.3.js',next,function(){done(true);});}
function gunzip(u8,next){if(window.DecompressionStream&&window.Response&&window.Blob){new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'))).text().then(next,function(){done(true);});}else{ensureFflate(function(){try{next(window.fflate.strFromU8(window.fflate.gunzipSync(u8)));}
catch(e){done(true);}});}}
function unpack(){if(window.ENC_SEARCH)return done(false);var u8;try{var bin=atob(window.ENC_SEARCH_PACK),n=bin.length,i;u8=new Uint8Array(n);for(i=0;i<n;i++)u8[i]=bin.charCodeAt(i);window.ENC_SEARCH_PACK=null;}catch(e){return done(true);}
gunzip(u8,function(txt){try{window.ENC_SEARCH=JSON.parse(txt);done(!window.ENC_SEARCH);}
catch(e){done(true);}});}
function loadPack(triesLeft){loadScript(packed,unpack,function(){if(triesLeft>0)return setTimeout(function(){loadPack(triesLeft-1);},150);done(true);});}
var spt=D.getElementById('enc-search-pack');if(spt&&!window.ENC_SEARCH_PACK){window.ENC_SEARCH_PACK=spt.textContent.trim();spt.textContent='';}
if(window.ENC_SEARCH_PACK)return unpack();if(!window.atob)return done(true);loadPack(1);}
if(!BUNDLE&&window.addEventListener)window.addEventListener('load',function(){var c=navigator.connection||{};if(c.saveData||/2g/.test(c.effectiveType||''))return;if(location.protocol==='file:')return;var got=false;function want(){if(got)return;got=true;loadSearch(function(){});}var sb=document.getElementById('searchBtn');if(sb)['pointerenter','focus','touchstart'].forEach(function(n){sb.addEventListener(n,want,{passive:true});});document.addEventListener('keydown',function(e){if(e.ctrlKey||e.metaKey||e.key==='/')want();});setTimeout(function(){if(got)return;var l=document.createElement('link');l.rel='prefetch';l.as='script';l.href=ROOT+'assets/js/search-index.pack.js';document.head.appendChild(l);},9000);});var INDEX=null;function buildIndex(){if(INDEX)return;INDEX=[];(window.ENC_SEARCH||[]).forEach(function(L){var dom=NAV.filter(function(d){return d.n===L.d;})[0];var dn=dom?('0'+dom.n).slice(-2)+' · '+dom.en:'';INDEX.push({ty:'Lesson',f:L.f,a:'',t1:L.t,t2:L.a,sub:dn,hay:norm(L.t+' '+L.a),hay2:norm(L.k||''),w:100});(L.s||[]).forEach(function(s){INDEX.push({ty:'Section',f:L.f,a:s[0],t1:s[1],t2:s[2],sub:L.t,hay:norm(s[1]+' '+s[2]),hay2:norm(L.t+' '+L.a),w:50});});});}
function search(q){var toks=norm(q).split(' ').filter(Boolean),out=[];if(!toks.length)return out;for(var i=0;i<INDEX.length;i++){var e=INDEX[i],score=0,ok=true;for(var j=0;j<toks.length;j++){var t=toks[j],p=e.hay.indexOf(t);if(p!==-1)score+=e.w+(p===0||e.hay.charAt(p-1)===' '?15:0)+(e.hay===t?40:0);else if(e.hay2.indexOf(t)!==-1)score+=e.w*0.25;else{ok=false;break;}}
if(ok)out.push([score-e.hay.length*0.05,e]);}
out.sort(function(x,y){return y[0]-x[0];});return out.slice(0,40).map(function(x){return x[1];});}
function hl(text,q){var s=esc(text);q.trim().split(/\s+/).filter(function(t){return t.length>1;}).forEach(function(t){try{s=s.replace(new RegExp('('+t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')(?![^<]*>)','ig'),'<mark>$1</mark>');}catch(e){}});return s;}
function openSearch(){closeOverlay();overlayReturn=D.activeElement;overlay=el('div',{'class':'overlay',role:'presentation'},'<div class="dialog" role="dialog" aria-modal="true" aria-label="بحث في الموسوعة">'+
'<div class="search-head"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>'+
'<input type="search" id="searchInput" placeholder="اسم درس، قسم، أو مصطلح… (مثال: middleware, deadlock, تضمين)" aria-label="كلمة البحث" autocomplete="off" spellcheck="false" aria-controls="searchResults">'+
'<button class="btn sm" type="button" data-close>إغلاق</button></div>'+
'<div class="search-results" id="searchResults" role="listbox" aria-label="نتائج البحث"></div>'+
'<div class="search-foot"><span><kbd>↑</kbd> <kbd>↓</kbd> للتنقل</span><span><kbd>Enter</kbd> للفتح</span><span><kbd>Esc</kbd> للإغلاق</span></div></div>');D.body.appendChild(overlay);var input=$('#searchInput',overlay),res=$('#searchResults',overlay),sel=-1,items=[];function hint(){res.innerHTML='<div class="search-empty"><b>ابحث في '+ALL.length+' درس</b>اكتب كلمة بالعربي أو بالإنجليزي. البحث في عناوين الدروس والأقسام.</div>';}
function render(){var q=input.value;if(!q.trim()||!INDEX){items=[];sel=-1;return hint();}
var r=search(q);if(!r.length){items=[];sel=-1;res.innerHTML='<div class="search-empty"><b>لا توجد نتائج لـ «'+esc(q)+'»</b>جرّب المصطلح بالإنجليزي (مثلًا <span class="ltr">index</span> بدل فهرس)، أو كلمة أقصر، أو تصفّح المجالات من الفهرس الجانبي.</div>';return;}
res.innerHTML=r.map(function(e,i){return'<a class="sr" role="option" id="sr'+i+'" href="'+href(e.f,e.a)+'"><span class="st"><span class="ty">'+e.ty+'</span>'+hl(e.t1,q)+'</span>'+
'<span class="ss">'+(e.t2?hl(e.t2,q)+' — ':'')+esc(e.sub)+'</span></a>';}).join('');items=$$('.sr',res);sel=0;mark();}
function mark(){items.forEach(function(a,i){a.classList.toggle('sel',i===sel);a.setAttribute('aria-selected',i===sel?'true':'false');});if(items[sel]){items[sel].scrollIntoView({block:'nearest'});input.setAttribute('aria-activedescendant','sr'+sel);}}
hint();loadSearch(function(failed){if(!failed)buildIndex();if(failed)res.innerHTML='<div class="search-empty"><b>تعذّر تحميل فهرس البحث</b>تأكّد من وجود ملف <span class="ltr">assets/js/search-index.pack.js</span> بجوار الصفحات.</div>';else if(input.value)render();});input.addEventListener('input',render);overlay.addEventListener('keydown',function(e){if(e.key==='ArrowDown'){e.preventDefault();if(items.length){sel=(sel+1)%items.length;mark();}}
else if(e.key==='ArrowUp'){e.preventDefault();if(items.length){sel=(sel-1+items.length)%items.length;mark();}}
else if(e.key==='Enter'&&D.activeElement===input&&items[sel]){e.preventDefault();items[sel].click();}
else trapTab(e,overlay);});overlay.addEventListener('click',function(e){if(e.target===overlay||e.target.closest('[data-close]'))return closeOverlay();if(e.target.closest('.sr')){overlayReturn=null;setTimeout(closeOverlay,0);}});input.focus();}
function seg(key,cur,opts){return'<div class="seg" role="group">'+opts.map(function(o){return'<button type="button" data-set="'+key+'" data-v="'+o[0]+'" aria-pressed="'+(cur===o[0])+'">'+o[1]+'</button>';}).join('')+'</div>';}
function openSettings(){if(overlay&&overlay.classList.contains('popover'))return closeOverlay();closeOverlay();overlayReturn=$('#settingsBtn');overlay=el('div',{'class':'popover',role:'dialog','aria-label':'إعدادات القراءة'});function draw(){overlay.innerHTML='<h2>إعدادات القراءة</h2>'+
'<div class="setrow"><span>حجم الخط</span>'+seg('enc-fs',lsGet('enc-fs')||'md',[['sm','صغير'],['md','عادي'],['lg','كبير'],['xl','أكبر']])+'</div>'+
'<div class="setrow"><span>سُمك الخط</span>'+seg('enc-fw',lsGet('enc-fw')||'0',[['0','عادي'],['1','أسمك'],['2','سميك'],['3','الأقصى']])+'</div>'+
'<div class="setrow"><span>عرض عمود القراءة</span>'+seg('enc-width',lsGet('enc-width')||'normal',[['normal','مريح'],['wide','واسع']])+'</div>'+
'<div class="setrow"><span>الوضع</span>'+seg('enc-theme',(function(){var _t=lsGet('enc-theme')||'dark';return['dark','light','cocoa','normal','andalus','noir'].indexOf(_t)>=0?_t:'normal';})(),[['dark','داكن'],['light','فاتح'],['cocoa','بني'],['normal','ليلي'],['andalus','أندلس'],['noir','أسود']])+'</div>'+
'<div class="setrow"><span>الألوان</span>'+(window.ENC_SWATCHES?window.ENC_SWATCHES():'')+'</div>'+
'<div class="setrow"><span>حركة المؤشر</span>'+seg('enc-cur',lsGet('enc-cur')||'on',[['on','هالة ونجوم'],['off','بسيط']])+'</div>'+
'<div class="setrow"><span>لوح القراءة</span>'+seg('enc-sheet',(window.ENC_SHEETV?window.ENC_SHEETV():'paper'),[['paper','ورق'],['silk','حرير'],['glass','زجاج'],['off','بلا لوح']])+'</div>'+'<div class="setrow"><span>تركيز القراءة</span>'+seg('enc-focus',lsGet('enc-focus')||'off',[['off','عادي'],['on','إضاءة الفقرة']])+'</div>'+
'<div class="setrow"><span>التقدّم (محفوظ محليًا على هذا الجهاز فقط)</span><div class="seg"><button type="button" data-act="export">تصدير</button><button type="button" data-act="import">استيراد</button><button type="button" data-act="reset">تصفير</button></div></div>'+(window.ENC_EXTRAS?'<div class="setrow"><span>المساعدة</span><div class="seg"><button type="button" data-act="tour">جولة تعريفية</button>'+(window.ENC_EXTRAS.download?'<button type="button" data-act="download">تحميل الموسوعة</button>':'')+'</div></div>':'');}
draw();D.body.appendChild(overlay);$('#settingsBtn').setAttribute('aria-expanded','true');overlay.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-set')){var k=b.getAttribute('data-set');lsSet(k,b.getAttribute('data-v'));applyPrefs();draw();var again=$('[data-set="'+k+'"][aria-pressed="true"]',overlay);if(again)again.focus();}
var act=b.getAttribute('data-act');if(act==='tour'||act==='download'){closeOverlay();window.ENC_EXTRAS[act]();return;}if(act==='export')exportProgress();if(act==='import')importProgress();if(act==='reset'&&window.confirm('هل أنت متأكد من رغبتك في مسح كل التقدّم وآخر الدروس؟')){lsSet(DONE_KEY,'[]');lsSet(RECENT_KEY,'[]');lsSet(TOPIC_KEY,'{}');refreshProgress();toast('تم تصفير التقدّم');}});overlay.addEventListener('keydown',function(e){trapTab(e,overlay);});var f=$('button',overlay);if(f)f.focus();}
function exportProgress(){var data=JSON.stringify({app:'ai-se-encyclopedia',version:2,exported:new Date().toISOString(),done:getDone(),topics:getTopics(),recent:getJSON(RECENT_KEY,[])},null,1);try{var a=el('a',{href:URL.createObjectURL(new Blob([data],{type:'application/json'})),download:'encyclopedia-progress.json'});D.body.appendChild(a);a.click();a.remove();toast('تم تصدير التقدّم');}catch(e){window.prompt('انسخ بيانات التقدّم:',data);}}
function importProgress(){var inp=el('input',{type:'file',accept:'application/json,.json'});inp.addEventListener('change',function(){var file=inp.files&&inp.files[0];if(!file)return;var r=new FileReader();r.onload=function(){try{var d=JSON.parse(r.result);if(!d||!Array.isArray(d.done))throw 0;var known=d.done.filter(function(f){return typeof f==='string'&&BYFILE[f];});var merged=getDone();known.forEach(function(f){if(merged.indexOf(f)===-1)merged.push(f);});lsSet(DONE_KEY,JSON.stringify(merged));var nTop=0;if(d.topics&&typeof d.topics==='object'&&!Array.isArray(d.topics)){var all=getTopics();Object.keys(d.topics).forEach(function(f){if(!BYFILE[f]||!Array.isArray(d.topics[f]))return;var cur=all[f]||[];var idsOk=null;if(BYFILE[f].tc===0)idsOk=[];else if(f===curLesson)idsOk=lessonAllIds();d.topics[f].forEach(function(id){if(typeof id==='string'&&(idsOk===null||idsOk.indexOf(id)!==-1)&&cur.indexOf(id)===-1){cur.push(id);nTop++;}});if(cur.length)all[f]=cur;});lsSet(TOPIC_KEY,JSON.stringify(all));}
refreshProgress();toast('تم استيراد '+known.length+' درس و'+nTop+' موضوع مكتمل');}catch(e){toast('تعذّر قراءة ملف التقدّم أو أن صيغته غير صحيحة');}};r.readAsText(file);});inp.click();}
function relTime(ts){var m=Math.round((Date.now()-ts)/60000);if(m<1)return'now';if(m<60)return m+'m ago';var h=Math.round(m/60);if(h<24)return h+'h ago';return Math.round(h/24)+'d ago';}
function renderDashboard(){var box=$('[data-dashboard]',scope);if(!box)return;var done=getDone(),total=ALL.length;var doneL=ALL.filter(function(l){return done.indexOf(l.f)!==-1;});var pct=total?Math.round(100*doneL.length/total):0;var fg=$('.ring .fg',box);if(fg)fg.setAttribute('stroke-dashoffset',(326.7*(1-(total?doneL.length/total:0))).toFixed(1));var set=function(sel,v){var e=$(sel,box);if(e)e.textContent=v;};set('[data-pct]',pct+'%');set('[data-count]',doneL.length+' / '+total);var mods=NAV.filter(function(d){return d.lessons.length&&d.lessons.every(function(l){return done.indexOf(l.f)!==-1;});}).length;var mins=function(a){return a.reduce(function(s,l){return s+(l.m||0);},0);};set('[data-stat="mods"]',mods+'/'+NAV.length);set('[data-stat="done-h"]',(mins(doneL)/60).toFixed(0));set('[data-stat="left-h"]',((mins(ALL)-mins(doneL))/60).toFixed(0));var next=ALL.filter(function(l){return done.indexOf(l.f)===-1;})[0];var recent=getJSON(RECENT_KEY,[]).filter(function(r){return r&&BYFILE[r.f];});var nx=$('[data-next]',box),h='';var last=recent.filter(function(r){return done.indexOf(r.f)===-1;})[0];if(last){var ll=BYFILE[last.f];h+='<a class="next-card" href="'+href(ll.f)+'"><small>أكمل آخر درس كنت تدرسه</small><b>'+esc(ll.t)+'</b><span>'+('0'+ll.d.n).slice(-2)+' · '+esc(ll.d.en)+' · ~'+ll.m+' min</span></a>';}
if(next&&(!last||last.f!==next.f))h+='<a class="next-card" href="'+href(next.f)+'"><small>الدرس المقترح التالي في المسار</small><b>'+esc(next.t)+'</b><span>'+('0'+next.d.n).slice(-2)+' · '+esc(next.d.en)+' · ~'+next.m+' min</span></a>';if(!next)h='<p class="empty">أتممت جميع الدروس 🎉 — انتقل إلى <a href="'+href('PROJECTS.html')+'">المشاريع العملية</a>.</p>';if(nx)nx.innerHTML=h;set('[data-path]',next?'المسار الحالي: المجال '+('0'+next.d.n).slice(-2)+' — '+next.d.ar:'المسار مكتمل');var ul=$('[data-recent]',box),em=$('[data-recent-empty]',box);if(ul)ul.innerHTML=recent.slice(0,5).map(function(r){var l=BYFILE[r.f];return'<li><a href="'+href(l.f)+'"><span>'+(done.indexOf(l.f)!==-1?'✓ ':'')+esc(l.t)+'</span><time>'+relTime(r.ts)+'</time></a></li>';}).join('');if(em)em.hidden=recent.length>0;}
var io=null;var TOCMQ=window.matchMedia?window.matchMedia('(max-width:899px), (min-width:1081px) and (max-width:1279px)'):null,tocPlace=null;function setupToc(toc){var main=toc.closest('main'),head=main&&main.querySelector('.lesson-head'),grid=main&&main.querySelector('.lesson-grid');if(!main||!head||!grid)return;var sum=toc.querySelector('summary');if(sum&&!sum.querySelector('.toc-cur'))sum.appendChild(el('span',{'class':'toc-cur','aria-hidden':'true'}));tocPlace=function(){if(TOCMQ&&TOCMQ.matches){if(toc.parentNode!==main)main.insertBefore(toc,head);}
else if(toc.parentNode!==grid){grid.appendChild(toc);toc.open=true;}};tocPlace();if(TOCMQ&&TOCMQ.matches)toc.open=false;toc.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('nav a');if(a&&TOCMQ&&TOCMQ.matches)toc.open=false;});}
if(TOCMQ){var tocChange=function(){if(tocPlace){tocPlace();var t=D.querySelector('details.toc');if(t&&TOCMQ.matches)t.open=false;}};if(TOCMQ.addEventListener)TOCMQ.addEventListener('change',tocChange);else if(TOCMQ.addListener)TOCMQ.addListener(tocChange);}
D.addEventListener('click',function(e){if(!TOCMQ||!TOCMQ.matches)return;$$('details.toc[open]').forEach(function(t){if(!t.contains(e.target))t.open=false;});});D.addEventListener('keydown',function(e){if(e.key!=='Escape'||!TOCMQ||!TOCMQ.matches)return;$$('details.toc[open]').forEach(function(t){t.open=false;});});function initPage(){$$('table',scope).forEach(function(t){if(!t.closest('.tablewrap')){var w=el('div',{'class':'tablewrap'});t.parentNode.insertBefore(w,t);w.appendChild(t);}});$$('.tablewrap',scope).forEach(function(w){if(!w.hasAttribute('tabindex')){w.setAttribute('tabindex','0');w.setAttribute('role','region');w.setAttribute('aria-label','جدول — قابل للتمرير');}});$$('.codebox.long',scope).forEach(function(c){if($('.code-more',c))return;var b=el('button',{'class':'code-more',type:'button','aria-expanded':'false'},'Show all '+c.getAttribute('data-lines')+' lines');c.appendChild(b);});$$('.prose p,.prose li,.prose td,.prose th,.prose h3,.prose h4,.prose figcaption,.prose summary,.section p,.section li,.section td,.proj li',scope).forEach(function(n){if(n.hasAttribute('dir')||n.classList.contains('ltr'))return;var t=n.textContent;if(!/[\u0600-\u06FF]/.test(t)&&/[A-Za-z]{3}/.test(t))n.setAttribute('dir','ltr');});var toc=$('details.toc',scope);if(toc)setupToc(toc);if(io){io.disconnect();io=null;}
var links={};$$('.toc a[href^="#"]',scope).forEach(function(a){links[decodeURIComponent(a.getAttribute('href').slice(1))]=a;});if('IntersectionObserver'in window&&Object.keys(links).length){io=new IntersectionObserver(function(entries){entries.forEach(function(en){if(!en.isIntersecting)return;for(var k in links){links[k].classList.remove('cur');links[k].removeAttribute('aria-current');}
var a=links[en.target.id];if(a){a.classList.add('cur');a.setAttribute('aria-current','location');var cn=$('.toc-cur',scope),tx=a.querySelector('span:last-child');if(cn&&tx)cn.textContent=a.querySelector('.n').textContent+' · '+tx.textContent;}});},{rootMargin:'-15% 0px -75% 0px'});$$('.section[id], .v9-depth[id]',scope).forEach(function(s){io.observe(s);});}
$$('.crumbs',D).forEach(function(cr){Array.prototype.slice.call(cr.childNodes).forEach(function(n){if(n.nodeType===3&&/\S/.test(n.nodeValue)){var sp=D.createElement('span');sp.className='crumb-dom';sp.setAttribute('dir','auto');sp.textContent=n.nodeValue.trim();n.replaceWith(sp);}});});if(curLesson&&BYFILE[curLesson]){var rec=getJSON(RECENT_KEY,[]).filter(function(r){return r&&r.f!==curLesson;});rec.unshift({f:curLesson,ts:Date.now()});lsSet(RECENT_KEY,JSON.stringify(rec.slice(0,8)));}
if(revealIO){revealIO.disconnect();revealIO=null;}
var rm=window.matchMedia&&window.matchMedia('(prefers-reduced-motion:reduce)').matches;var targets=$$('.prose>.section,.modules .dcard,.proj,.lessons li,.dashgrid .panel',scope);if(!rm&&'IntersectionObserver'in window){revealIO=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.add('in');revealIO.unobserve(en.target);}});},{rootMargin:'0px 0px -6% 0px'});targets.forEach(function(n,i){if(n.classList.contains('in'))return;var r=n.getBoundingClientRect();if(r.top<window.innerHeight&&r.bottom>0&&!n.classList.contains('dcard')){n.classList.add('in');return;}
n.classList.add('reveal');n.style.setProperty('--i',i%6);revealIO.observe(n);});}
decorateTopics();markSidebar();refreshProgress();onScroll();}
var revealIO=null,rbT=0;function onScroll(){if(!rbT)rbT=requestAnimationFrame(function(){rbT=0;var bar=$('.readbar i');if(!bar)return;var max=window.ENC_MAXY();bar.style.transform='scaleX('+(curLesson&&max>0?Math.min(1,window.ENC_Y()/max):0).toFixed(4)+')';});}
function fallbackCopy(text){var ta=el('textarea');ta.value=text;ta.style.cssText='position:fixed;opacity:0';D.body.appendChild(ta);ta.select();try{D.execCommand('copy');}catch(e){}
ta.remove();}
D.addEventListener('click',function(e){var t=e.target,c;if(!t.closest)return;if(t.closest('#themeBtn')){var cth=H.getAttribute('data-theme');var order=['dark','light','cocoa','normal','andalus','noir'];lsSet('enc-theme',order[(order.indexOf(cth)+1)%order.length]||'dark');return applyPrefs();}
if(t.closest('#searchBtn'))return openSearch();if(t.closest('#settingsBtn'))return openSettings();if(t.closest('#navBtn'))return openNav(!D.body.classList.contains('nav-open'));if(t.closest('#scrim'))return openNav(false);if(t.closest('#sideNav a')&&D.body.classList.contains('nav-open')){lastFocus=null;openNav(false);}
if(overlay&&overlay.classList.contains('popover')&&D.body.contains(t)&&!t.closest('.popover')&&!t.closest('#settingsBtn'))closeOverlay();if((c=t.closest('.copy'))){var text=$('pre code',c.closest('.codebox')).textContent;var ok=function(){c.classList.add('ok');c.textContent='Copied ✓';setTimeout(function(){c.classList.remove('ok');c.textContent='Copy';},1400);};if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(text).then(ok,function(){fallbackCopy(text);ok();});else{fallbackCopy(text);ok();}
return;}
if((c=t.closest('.code-more'))){var box=c.closest('.codebox'),open=box.classList.toggle('open');c.setAttribute('aria-expanded',open?'true':'false');c.textContent=open?'Collapse':'Show all '+box.getAttribute('data-lines')+' lines';if(!open)box.scrollIntoView({block:'nearest'});return;}
if((c=t.closest('[data-topic-btn]'))&&curLesson){var tsec=c.closest('.section');if(tsec)toggleTopic(tsec);return;}
if((c=t.closest('[data-done-btn]'))&&curLesson){var nowOn=!isDone(curLesson);setDone(curLesson,nowOn);setAllTopics(nowOn);refreshProgress();return;}
if((c=t.closest('.mcq .opts button'))){var q=c.closest('.mcq'),btns=$$('.opts button',q),right=parseInt(q.getAttribute('data-a'),10)-1,picked=btns.indexOf(c);btns.forEach(function(b,i){b.disabled=true;if(i===right)b.classList.add('right');});if(picked!==right)c.classList.add('wrong');var why=$('.why',q);if(why&&!$('.res',why))why.insertAdjacentHTML('afterbegin',picked===right?'<b class="res y">✓ إجابة صحيحة</b>':'<b class="res n">✗ إجابة غير صحيحة — الصواب هو '+'ABCDEF'.charAt(right)+'</b>');if(why)why.hidden=false;}});D.addEventListener('keydown',function(e){var tag=(e.target.tagName||'').toLowerCase(),typing=tag==='input'||tag==='textarea'||tag==='select'||e.target.isContentEditable;if((e.ctrlKey||e.metaKey)&&(e.key==='k'||e.key==='K')){e.preventDefault();return openSearch();}
if(e.key==='/'&&!typing&&!overlay){e.preventDefault();return openSearch();}
if(e.key==='Escape'){if(overlay)return closeOverlay();if(D.body.classList.contains('nav-open'))openNav(false);}});D.addEventListener('input',function(e){if(!e.target.matches||!e.target.matches('[data-filter]'))return;var q=norm(e.target.value),host=e.target.closest('main')||scope,shown=0;$$('.lessons li',host).forEach(function(li){var on=!q||norm(li.textContent).indexOf(q)!==-1;li.hidden=!on;if(on)shown++;});var em=$('.filter-empty',host);if(!shown&&!em)$('.lessons',host).insertAdjacentHTML('afterend','<p class="empty filter-empty">لا يوجد درس في هذا المجال بهذا الاسم — جرّب البحث العام (Ctrl K).</p>');else if(shown&&em)em.remove();});window.addEventListener('hashchange',function(){$$('.reveal').forEach(function(n){if(n.matches(':target')||n.querySelector(':target'))n.classList.add('in');});});window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',onScroll,{passive:true});window.addEventListener('storage',function(e){if(e.key===DONE_KEY||e.key===RECENT_KEY||e.key===TOPIC_KEY)refreshProgress();else if(e.key&&e.key.indexOf('enc-')===0)applyPrefs();});var opened=[];window.addEventListener('beforeprint',function(){$$('details',scope).forEach(function(d){if(!d.open){d.open=true;opened.push(d);}});});window.addEventListener('afterprint',function(){opened.forEach(function(d){d.open=false;});opened=[];});function route(){var h=decodeURIComponent(location.hash||''),file='index.html',anchor='';if(h.indexOf('#/')===0){var p=h.slice(2).split('::');file=p[0]||'index.html';anchor=p[1]||'';}
else if(h.length>1){var target=D.getElementById(h.slice(1));if(target&&target.closest('.b-page')===scope)return;if(target&&target.closest('.b-page'))file=target.closest('.b-page').getAttribute('data-page');else if(scope!==D){var raw=h.slice(1),ps=-1,got=null;while((ps=raw.indexOf('--',ps+1))!==-1){var cand=raw.slice(ps+2),tt=topicTarget(cand);if(tt){got=[tt,cand];break;}}
if(got){var dr=curFile.indexOf('/')>-1?curFile.slice(0,curFile.lastIndexOf('/')+1):'';location.replace('#/'+dr+got[0]+'::'+got[1]);}
return;}}
var page=$$('.b-page').filter(function(x){return x.getAttribute('data-page')===file;})[0]||$('.b-page[data-page=\"index.html\"]')||$('.b-page');if(page.getAttribute('data-page')!==file&&window.console&&console.warn)console.warn('Offline page is not bundled:',file);$$('.b-page').forEach(function(x){x.hidden=x!==page;});scope=page;curFile=page.getAttribute('data-page');curLesson=page.getAttribute('data-lesson')||'';var cont=$('.container');if(cont)cont.classList.toggle('narrow',page.hasAttribute('data-narrow'));var l=BYFILE[curFile];D.title=(l?l.t+' — ':'')+'AI Software Engineer Encyclopedia';initPage();var tEl=anchor?(D.getElementById(keyFor(curFile)+'--'+anchor)||D.getElementById(anchor)):null;if(!tEl&&anchor){var t2=topicTarget(anchor);if(t2){var dr2=curFile.indexOf('/')>-1?curFile.slice(0,curFile.lastIndexOf('/')+1):'';location.replace('#/'+dr2+t2+'::'+anchor);return;}}
if(tEl){if(window.ENC_REVEAL)window.ENC_REVEAL(tEl);tEl.scrollIntoView();}else if(h.indexOf('#/')===0||!h)window.scrollTo(0,0);var main=$('main',page);if(main&&h.indexOf('#/')===0){main.setAttribute('tabindex','-1');main.focus({preventScroll:true});}}
window.ENC_SOFT_REINIT=function(){var nr=D.body.getAttribute('data-root')||'';if(nr!==ROOT){ROOT=nr;buildSidebar();}
curFile=D.body.getAttribute('data-page')||'';curLesson=D.body.getAttribute('data-lesson')||'';scope=D;D.body.classList.remove('nav-open');var sc=$('#scrim');if(sc)sc.hidden=true;initPage();chaseHash();if(window.ENC_KATEX_RENDER){try{window.ENC_KATEX_RENDER();}catch(e){}}};function routeOfflineLink(e){if(!BUNDLE||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;var a=e.target.closest&&e.target.closest('a[href]');if(!a||a.target==='_blank'||a.hasAttribute('download')||a.hasAttribute('data-no-router'))return;var raw=a.getAttribute('href')||'';if(!raw||raw.charAt(0)==='#'||/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(raw))return;var resolved;try{resolved=new URL(raw,new URL(curFile||'index.html','https://offline.invalid/'));}
catch(err){return;}
if(resolved.origin!=='https://offline.invalid')return;var file;try{file=decodeURIComponent(resolved.pathname.replace(/^\/+/,''));}
catch(err2){return;}
if(!/\.html$/i.test(file))return;var exists=$$('.b-page').some(function(p){return p.getAttribute('data-page')===file;});if(!exists)return;e.preventDefault();var anchor=resolved.hash?decodeURIComponent(resolved.hash.slice(1)):'';location.hash='#/'+file+(anchor?'::'+anchor:'');}
function remapStaleKeys(){if(lsGet('enc-remap-stale-v1'))return;var MAP={};var done=getDone(),changed=false;Object.keys(MAP).forEach(function(bogus){var i=done.indexOf(bogus);if(i!==-1&&done.indexOf(MAP[bogus])===-1){done[i]=MAP[bogus];changed=true;}
else if(i!==-1){done.splice(i,1);changed=true;}});if(changed)lsSet(DONE_KEY,JSON.stringify(done));var topics=getTopics(),tChanged=false;Object.keys(MAP).forEach(function(bogus){if(topics[bogus]){var cur=topics[MAP[bogus]]||[];topics[bogus].forEach(function(id){if(cur.indexOf(id)===-1)cur.push(id);});topics[MAP[bogus]]=cur;delete topics[bogus];tChanged=true;}});if(tChanged)lsSet(TOPIC_KEY,JSON.stringify(topics));lsSet('enc-remap-stale-v1','1');}
function remapRenamedFoldersV2(){if(lsGet('enc-remap-folders-v2'))return;var FMAP={'17-Inside-the-Machine/':'02-Inside-the-Machine/','02-Linux-and-Command-Line/':'03-Linux-and-Command-Line/','03-CSharp-and-DotNET/':'04-CSharp-and-DotNET/','04-Backend-and-Web/':'05-Backend-and-Web/','05-Databases/':'06-Databases/','06-Security-and-Testing/':'07-Security-and-Testing/','07-Architecture-and-Design-Patterns/':'08-Architecture-and-Design-Patterns/','10-System-Design/':'09-System-Design/','09-DevOps-and-Cloud/':'10-DevOps-and-Cloud/','08-Angular/':'15-Angular/','18-Capstone-Graduation-Project/':'17-Capstone-Graduation-Project/'};function mapKey(k){if(typeof k!=='string')return k;for(var p in FMAP){if(Object.prototype.hasOwnProperty.call(FMAP,p)&&k.indexOf(p)===0)return FMAP[p]+k.slice(p.length);}return k;}var done=getDone(),dc=false,nd=[];done.forEach(function(k){var nk=mapKey(k);if(nk!==k)dc=true;if(nd.indexOf(nk)===-1)nd.push(nk);});if(dc)lsSet(DONE_KEY,JSON.stringify(nd));try{var rec=JSON.parse(lsGet(RECENT_KEY)||'[]');if(Array.isArray(rec)){var rc=false,nr=[];rec.forEach(function(k){var nk=mapKey(k);if(nk!==k)rc=true;if(nr.indexOf(nk)===-1)nr.push(nk);});if(rc)lsSet(RECENT_KEY,JSON.stringify(nr));}}catch(e){}var topics=getTopics(),tc=false,nt={};Object.keys(topics).forEach(function(k){var nk=mapKey(k);if(nk!==k)tc=true;var cur=nt[nk]||[];(Array.isArray(topics[k])?topics[k]:[]).forEach(function(id){if(cur.indexOf(id)===-1)cur.push(id);});nt[nk]=cur;});if(tc)lsSet(TOPIC_KEY,JSON.stringify(nt));lsSet('enc-remap-folders-v2','1');}
function boot(){remapStaleKeys();remapRenamedFoldersV2();ROOT=D.body.getAttribute('data-root')||'';H.classList.add('js');applyPrefs();buildSidebar();if(/Mac|iPhone|iPad/.test(navigator.platform||''))$$('.searchbtn kbd').forEach(function(k){k.textContent='⌘ K';});if(BUNDLE){D.addEventListener('click',routeOfflineLink,true);window.addEventListener('hashchange',route);route();}
else{curFile=D.body.getAttribute('data-page')||'';curLesson=D.body.getAttribute('data-lesson')||'';initPage();chaseHash();window.addEventListener('hashchange',chaseHash);}}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',boot);else boot();})();(function(){'use strict';var D=document,H=D.documentElement,W=window,NS='http://www.w3.org/2000/svg';var rmq=W.matchMedia?W.matchMedia('(prefers-reduced-motion:reduce)'):{matches:false,addEventListener:function(){}};function lsGet(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function lsSet(k,v){try{localStorage.setItem(k,v);}catch(e){}}
var fxOn=lsGet('enc-fx')!=='off';var LITE=(W.matchMedia&&W.matchMedia('(pointer:coarse)').matches)||W.innerWidth<900||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4)||(navigator.deviceMemory&&navigator.deviceMemory<=4);if(LITE)H.classList.add('nat-lite');/* nat-calm: only the background stands still (corner button). ui-still: the system asks for no motion at all */if(W.matchMedia){var uiQ=W.matchMedia('(prefers-reduced-motion:reduce)'),uiS=function(){H.classList.toggle('ui-still',uiQ.matches);};uiS();if(uiQ.addEventListener)uiQ.addEventListener('change',uiS);}if(lsGet('enc-side')==='off')H.classList.add('no-side');if(lsGet('enc-toc2')==='off')H.classList.add('no-toc');(function(){var f=parseInt(lsGet('enc-fw'),10);if(f>0&&f<4)H.setAttribute('data-fw',String(f));})();function theme(){var t=H.getAttribute('data-theme');if(t==='andalus'||t==='noir'||H.hasAttribute('data-bg'))t='normal';return['dark','light','cocoa','normal','andalus','noir'].indexOf(t)>=0?t:'dark';}
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function f(n){return Math.round(n*10)/10;}
function petal(r,w,cls,rot,notch){var d='M0 0C'+f(-w)+' '+f(-r*.22)+' '+f(-w*1.08)+' '+f(-r*.8)+' '+(notch?f(-w*.18)+' '+f(-r*.97)+'L0 '+f(-r*.9)+'L'+f(w*.18)+' '+f(-r*.97)+' ':'0 '+f(-r)+' ')+'C'+f(w*1.08)+' '+f(-r*.8)+' '+f(w)+' '+f(-r*.22)+' 0 0Z';var vein='M0 '+f(-r*.14)+'L0 '+f(-r*.66)+'M0 '+f(-r*.34)+'Q'+f(w*.3)+' '+f(-r*.44)+' '+f(w*.46)+' '+f(-r*.56)+'M0 '+f(-r*.34)+'Q'+f(-w*.3)+' '+f(-r*.44)+' '+f(-w*.46)+' '+f(-r*.56);return'<g transform="rotate('+f(rot)+')"><path class="pt '+(cls||'')+'" d="'+d+'"/><path class="pv" d="'+vein+'"/></g>';}
function flower(R,kind,r,n,rot,d){var s='',i,a;var w=Math.min(r*.6,r*Math.sin(Math.PI/n)*1.5);if(kind==='star'){for(i=0;i<n;i++)s+=petal(r,w,'b',rot+i*360/n,false);for(i=0;i<n;i++)s+=petal(r*.64,w*.62,'',rot+180/n+i*360/n,false);s+='<circle class="ctr" r="'+f(r*.13)+'"/>';for(i=0;i<14;i++){a=i*360/14*Math.PI/180;var l=r*(.2+.1*R()),x=Math.sin(a)*l,y=-Math.cos(a)*l;s+='<path class="sm" d="M'+f(Math.sin(a)*r*.1)+' '+f(-Math.cos(a)*r*.1)+'L'+f(x)+' '+f(y)+'"/><circle class="dt" r="1.8" cx="'+f(x)+'" cy="'+f(y)+'"/>';}}else if(kind==='round'){for(i=0;i<5;i++)s+=petal(r,r*.5,'',rot+i*72,true);s+='<circle class="ctr" r="'+f(r*.11)+'"/>';for(i=0;i<10;i++){a=(i*36+10)*Math.PI/180;s+='<path class="sm" d="M0 0L'+f(Math.sin(a)*r*.32)+' '+f(-Math.cos(a)*r*.32)+'"/><circle class="dt" r="1.6" cx="'+f(Math.sin(a)*r*.32)+'" cy="'+f(-Math.cos(a)*r*.32)+'"/>';}}else if(kind==='daisy'){var m=n+6,ww=Math.max(3,r*Math.sin(Math.PI/m)*1.1);for(i=0;i<m;i++)s+=petal(r,ww,i%2?'b':'',rot+i*360/m,false);s+='<circle class="ctr" r="'+f(r*.2)+'"/>';for(i=0;i<9;i++){a=i*40*Math.PI/180;s+='<circle class="dt" r="1.5" cx="'+f(Math.sin(a)*r*.1)+'" cy="'+f(-Math.cos(a)*r*.1)+'"/>';}}else if(kind==='bud'){var h=r,bw=r*.42;s+='<path class="pt b" d="M'+f(-bw)+' 0C'+f(-bw*1.3)+' '+f(-h*.55)+' '+f(-bw*.7)+' '+f(-h)+' '+f(-bw*.15)+' '+f(-h*1.02)+'C'+f(bw*.1)+' '+f(-h*.7)+' '+f(bw*.5)+' '+f(-h*.55)+' '+f(bw*.9)+' '+f(-h*.3)+'L'+f(bw)+' 0Z"/>'+
'<path class="pt" d="M'+f(bw)+' 0C'+f(bw*1.3)+' '+f(-h*.55)+' '+f(bw*.7)+' '+f(-h)+' '+f(bw*.15)+' '+f(-h*1.02)+'C'+f(-bw*.1)+' '+f(-h*.7)+' '+f(-bw*.5)+' '+f(-h*.55)+' '+f(-bw*.9)+' '+f(-h*.3)+'L'+f(-bw)+' 0Z" style="opacity:.96"/>'+
'<path class="pt" d="M'+f(-bw*.6)+' 0C'+f(-bw*.5)+' '+f(-h*.5)+' '+f(bw*.1)+' '+f(-h*.86)+' '+f(bw*.02)+' '+f(-h*.96)+'C'+f(bw*.4)+' '+f(-h*.6)+' '+f(bw*.6)+' '+f(-h*.3)+' '+f(bw*.6)+' 0Z"/>'+
'<path class="pv" d="M0 '+f(-h*.1)+'L0 '+f(-h*.7)+'"/>';}else if(kind==='sprig'){for(i=0;i<13;i++){a=(-70+i*140/12)*Math.PI/180;var L=r*(.75+.25*R()),x2=Math.sin(a)*L,y2=-Math.cos(a)*L;s+='<path class="sm" d="M0 0Q'+f(x2*.4)+' '+f(y2*.7)+' '+f(x2)+' '+f(y2)+'"/><circle class="dt" r="2.4" cx="'+f(x2)+'" cy="'+f(y2)+'"/>';}}
return'<g transform="translate('+f(R.x)+' '+f(R.y)+')"><g class="fl" style="--d:'+d+'s">'+s+'</g></g>';}
function leaf(x,y,len,w,rot,d,cls){var path='M0 0C'+f(w)+' '+f(-len*.25)+' '+f(w*.9)+' '+f(-len*.75)+' 0 '+f(-len)+'C'+f(-w*.9)+' '+f(-len*.75)+' '+f(-w)+' '+f(-len*.25)+' 0 0Z';var v='M0 '+f(-len*.04)+'L0 '+f(-len*.9),t,k;for(k=0;k<3;k++){t=.25+k*.2;v+='M0 '+f(-len*t)+'Q'+f(w*.45)+' '+f(-len*(t+.06))+' '+f(w*.72*(1-t*.45))+' '+f(-len*(t+.17))+'M0 '+f(-len*t)+'Q'+f(-w*.45)+' '+f(-len*(t+.06))+' '+f(-w*.72*(1-t*.45))+' '+f(-len*(t+.17));}
return'<g transform="translate('+f(x)+' '+f(y)+') rotate('+f(rot)+')"><g class="lf" style="--d:'+d+'s"><path class="'+(cls||'lfp')+'" d="'+path+'"/>'+(cls==='gh'?'':'<path class="lv" d="'+v+'"/>')+'</g></g>';}
function bez(p0,p1,p2,p3,t){var u=1-t;return[u*u*u*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t*t*t*p3[0],u*u*u*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t*t*t*p3[1]];}
function tang(p0,p1,p2,p3,t){var u=1-t,dx=3*u*u*(p1[0]-p0[0])+6*u*t*(p2[0]-p1[0])+3*t*t*(p3[0]-p2[0]),dy=3*u*u*(p1[1]-p0[1])+6*u*t*(p2[1]-p1[1])+3*t*t*(p3[1]-p2[1]);return Math.atan2(dx,-dy)*180/Math.PI;}
function cluster(seed,vb,list,ghosts,dots){if(LITE){ghosts=[];dots=0;}
var R=rng(seed),out=[],stems='',fl='',lv='',gh='',ds='';ghosts.forEach(function(g){gh+=leaf(g[0],g[1],g[2],g[3],g[4],R()*4,'gh');});list.forEach(function(b){var x0=b[0],y0=b[1],x1=b[2],y1=b[3],bend=b[4],dx=x1-x0,dy=y1-y0,len=Math.hypot(dx,dy),nx=-dy/len,ny=dx/len;var p0=[x0,y0],p3=[x1,y1],p1=[x0+dx*.25+nx*bend,y0+dy*.25+ny*bend],p2=[x0+dx*.7+nx*bend*.6,y0+dy*.7+ny*bend*.6];stems+='<path class="st" d="M'+f(x0)+' '+f(y0)+'C'+f(p1[0])+' '+f(p1[1])+' '+f(p2[0])+' '+f(p2[1])+' '+f(x1)+' '+f(y1)+'"/>';var nl=b[8]||0,side=R()<.5?1:-1;for(var i=0;i<nl;i++){var t=.22+(i+.5)*(.55/nl),pt=bez(p0,p1,p2,p3,t),ang=tang(p0,p1,p2,p3,t)+side*(38+R()*26),L=(b[9]||90)*(.75+R()*.5);lv+=leaf(pt[0],pt[1],L,L*(.3+R()*.08),ang,R()*5);side=-side;}
if(b[5]){var ang0=tang(p0,p1,p2,p3,1);var Rr={x:x1,y:y1};Rr=Object.assign(function(){return R();},{x:x1,y:y1});fl+=flower(Rr,b[5],b[6],b[7]||8,b[5]==='bud'||b[5]==='sprig'?ang0*(b[5]==='sprig'?.4:1):R()*360,R()*4);}});for(var k=0;k<(dots||0);k++)ds+='<circle class="dt '+(k%3?'':'s')+' fz" style="--d:'+f(R()*5)+'s" r="'+f(1.4+R()*2.2)+'" cx="'+f(vb[0]*(.25+R()*.7))+'" cy="'+f(vb[1]*(.08+R()*.6))+'"/>';return'<svg viewBox="0 0 '+vb[0]+' '+vb[1]+'" xmlns="'+NS+'" focusable="false">'+gh+stems+lv+fl+ds+'</svg>';}
var LAY_A=[[40,480,70,210,46,'round',66,5,3,84],[105,480,255,300,-52,'star',104,9,3,96],[205,480,400,360,-42,'bud',98,0,2,96],[150,480,335,175,64,'sprig',48,0,2,100],[15,420,36,115,26,'bud',70,0,2,70],[260,480,505,410,-26,'daisy',40,9,1,70],[60,480,160,390,20,null,0,0,3,120]];var GH_A=[[30,470,220,82,28],[120,470,250,90,52],[260,480,190,70,78],[10,400,200,74,6]];var LAY_B=[[60,480,150,250,-48,'star',92,8,3,90],[140,480,330,330,44,'round',72,5,3,88],[20,480,40,190,34,'daisy',52,9,2,80],[210,480,300,150,-58,'bud',86,0,2,86],[250,480,470,400,24,'sprig',44,0,2,90],[90,480,200,395,-16,null,0,0,3,110]];var GH_B=[[40,470,230,86,20],[150,480,240,84,60],[20,430,190,70,-8]];var LAY_T1=[[30,340,90,80,30,'bud',62,0,2,60],[100,340,230,170,-34,'round',50,5,2,70],[10,340,40,190,-20,'sprig',36,0,1,60],[160,340,330,260,30,'daisy',34,9,1,58]];var LAY_T2=[[40,340,120,110,36,'star',66,8,3,66],[110,340,290,230,-34,'bud',64,0,2,70],[10,340,20,180,22,'sprig',38,0,1,60],[180,340,360,150,40,'round',40,5,2,58]];var LAY_C=[[120,215,140,90,18,'bud',52,0,2,54],[300,215,330,120,-20,'sprig',30,0,1,50],[520,215,500,70,22,'bud',58,0,2,56],[700,215,735,118,-18,'daisy',26,9,1,48],[40,215,70,130,14,null,0,0,2,70],[610,215,640,135,14,null,0,0,2,66]];function cloudTile(seed,count,big){var R=rng(seed),g='',i,j;for(i=0;i<count;i++){var cx=(i+.2+R()*.6)*1600/count,cy=40+R()*(big?120:90),parts=5+Math.floor(R()*3);for(j=0;j<parts;j++){var rx=(big?90:70)+R()*90,ry=rx*(.34+R()*.12),px=cx+(j-parts/2)*rx*.85+(R()-.5)*40,py=cy+(R()-.5)*36;[-1600,0,1600].forEach(function(o){g+='<ellipse cx="'+f(px+o)+'" cy="'+f(py)+'" rx="'+f(rx)+'" ry="'+f(ry)+'" fill="url(#ncg)"/>';});}}
return'<svg viewBox="0 0 1600 300" preserveAspectRatio="xMinYMin slice" xmlns="'+NS+'" focusable="false"><defs><radialGradient id="ncg"><stop offset="0" stop-color="#5E748C" stop-opacity=".46"/><stop offset=".55" stop-color="#4A5E75" stop-opacity=".22"/><stop offset="1" stop-color="#3D5066" stop-opacity="0"/></radialGradient></defs>'+g+'</svg>';}
var stage,cv,ctx,flora={};function build(){if(D.querySelector('.nature'))return;stage=D.createElement('div');stage.className='nature';stage.setAttribute('aria-hidden','true');var sky=LITE?'<div class="nat-sky"><div class="nat-cl mid">'+cloudTile(23,4,false)+cloudTile(23,4,false)+cloudTile(23,4,false)+'</div></div>':'<div class="nat-sky"><div class="nat-cl far">'+cloudTile(11,3,true).repeat(1)+cloudTile(11,3,true)+cloudTile(11,3,true)+'</div>'+
'<div class="nat-cl mid">'+cloudTile(23,4,false)+cloudTile(23,4,false)+cloudTile(23,4,false)+'</div>'+
'<div class="nat-cl near">'+cloudTile(37,3,true)+cloudTile(37,3,true)+cloudTile(37,3,true)+'</div></div><div class="nat-mist"></div>';var fl='<div class="nat-c nat-bl">'+cluster(7,[620,460],LAY_A,GH_A,16)+'</div>'+
'<div class="nat-c nat-br">'+cluster(19,[620,460],LAY_B,GH_B,14)+'</div>'+
'<div class="nat-c nat-tl">'+cluster(5,[460,340],LAY_T1,[[40,340,170,64,18]],8)+'</div>'+
'<div class="nat-c nat-tr">'+cluster(31,[460,340],LAY_T2,[[30,340,180,66,10]],8)+'</div>'+
'<div class="nat-c nat-bc">'+cluster(43,[900,220],LAY_C,[],8)+'</div>';stage.innerHTML=sky+fl+nightHTML();cv=D.createElement('canvas');cv.className='nat-fx';stage.appendChild(cv);D.body.insertBefore(stage,D.body.firstChild);var moon=D.createElement('span');moon.className='nat-moon';moon.setAttribute('aria-hidden','true');moon.innerHTML='<i class="mr"></i><i class="mr b"></i>';D.body.insertBefore(moon,stage.nextSibling);ctx=cv.getContext&&cv.getContext('2d');cg=cv;gx=ctx;/* drops on the glass and the rain share one canvas: one full-screen layer less */if(theme()==='night')nightArt();}
var nightReady=false;function nightHTML(){var R=rng(77),n=LITE?14:32,h='<div class="nat-night"><i class="nat-stars s1"></i><i class="nat-stars s2"></i><i class="nat-milky"></i><i class="nat-stars s3"></i>',i;for(i=0;i<n;i++){h+='<i class="nat-star'+(i%3===0?' sp':'')+'" style="left:'+f(R()*100)+'%;top:'+f(R()*78)+'%;--s:'+f(2+R()*2.4)+'px;--d:'+f(3+R()*4)+'s;--dl:-'+f(R()*6)+'s"></i>';}
return h+'<div class="nat-clouds"><i class="nat-cloud c1"></i></div>'+
'<svg class="nat-ridge" viewBox="0 0 1440 240" preserveAspectRatio="none"><path class="r1" d="M0 150L90 120 170 142 260 96 340 128 430 84 520 130 610 104 700 140 790 92 880 126 980 88 1070 124 1170 100 1260 138 1350 110 1440 132V240H0Z"/>'+
'<path class="r2" d="M0 190L120 166 220 184 340 150 450 178 560 158 680 188 800 160 930 186 1050 156 1180 182 1300 164 1440 186V240H0Z"/>'+
'<path class="r3" d="M0 222L110 208 200 218 330 200 460 216 600 204 740 220 880 206 1010 218 1150 202 1290 216 1440 208V240H0Z"/></svg></div>';}
function starTile(size,count,r0,r1,seed){var c=D.createElement('canvas'),x,R=rng(seed),i,px,py,r,a,cols=['#F2F4F8','#B7C4D9','#B7C4D9','#7185A8'];c.width=c.height=size;x=c.getContext('2d');if(!x)return'';for(i=0;i<count;i++){r=r0+R()*(r1-r0);px=r*3+R()*(size-r*6);py=r*3+R()*(size-r*6);a=.3+R()*.7;x.fillStyle=cols[Math.floor(R()*cols.length)];x.globalAlpha=a;x.beginPath();x.arc(px,py,r,0,6.2832);x.fill();if(r>1){x.globalAlpha=a*.22;x.beginPath();x.arc(px,py,r*2.6,0,6.2832);x.fill();}}
return c.toDataURL('image/png');}
function cloudSprite(seed){var c=D.createElement('canvas'),x,R=rng(seed),i,W=760,Hh=240;c.width=W;c.height=Hh;x=c.getContext('2d');if(!x)return'';function puff(cx,cy,r,rgb,al){var g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,'rgba('+rgb+','+al+')');g.addColorStop(.62,'rgba('+rgb+','+al*.8+')');g.addColorStop(1,'rgba('+rgb+',0)');x.fillStyle=g;x.fillRect(cx-r,cy-r,r*2,r*2);}
var n=11,pts=[];for(i=0;i<n;i++){var u=i/(n-1),px=120+u*520+(R()-.5)*30,hump=Math.sin(u*Math.PI);pts.push([px,150-hump*(38+R()*26)+(R()-.5)*12,46+hump*34+R()*22]);}
for(i=0;i<n;i++)puff(pts[i][0],pts[i][1],pts[i][2]*1.9,'190,208,245',.22);for(i=0;i<n;i++)puff(pts[i][0],pts[i][1]+16,pts[i][2],'150,170,214',.55);for(i=0;i<n;i++)puff(pts[i][0],pts[i][1]-6,pts[i][2]*.92,'246,249,255',.95);for(i=0;i<n;i++)puff(pts[i][0]-6,pts[i][1]-22,pts[i][2]*.55,'255,255,255',1);return c.toDataURL('image/png');}
function nightArt(){if(nightReady||!stage)return;nightReady=true;var cs=D.querySelectorAll('.nat-cloud'),cu=[cloudSprite(5)];for(var ci=0;ci<cs.length;ci++)if(cu[0])cs[ci].style.backgroundImage='url('+cu[0]+')';var k=LITE?.75:1,L=stage.querySelectorAll('.nat-stars'),spec=[[440,230,.5,1.3,11,440],[600,90,.8,1.5,23,600],[720,34,1,2,37,720]];for(var i=0;i<L.length&&i<3;i++){var sp=spec[i],u=starTile(sp[0],Math.round(sp[1]*k),sp[2],sp[3],sp[4]);if(u){L[i].style.backgroundImage='url('+u+')';L[i].style.backgroundSize=sp[5]+'px '+sp[5]+'px';}}}
var meteors=[],nextMeteor=0,nightDirty=false,glowCool=null,glowWarm=null;function mkGlow(rgb){var c=D.createElement('canvas'),x,g;c.width=c.height=64;x=c.getContext('2d');g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba('+rgb+',1)');g.addColorStop(.25,'rgba('+rgb+',.55)');g.addColorStop(1,'rgba('+rgb+',0)');x.fillStyle=g;x.fillRect(0,0,64,64);return c;}
var METEOR_ANG=27*Math.PI/180,prevRects=[];function spawnMeteor(big,delay){var R=Math.random,ang=METEOR_ANG+(R()-.5)*.05,sp=big?420+R()*160:850+R()*450,len=big?240+R()*120:130+R()*190;meteors.push({x:cw*(.3+R()*.85),y:-40+R()*ch*.5,dx:-Math.cos(ang),dy:Math.sin(ang),sp:sp,len:len,w:big?2.8:1+R()*.9,age:-(delay||0),life:(big?2.2:.85+R()*.6),big:big});}
function nightFrame(now,dt){var i,m,a,hx,hy,tx,ty,g,gs,r,pad=34;if(now>=nextMeteor){var roll=Math.random();if(meteors.length<14){if(roll<.08)spawnMeteor(true,0);else if(roll<.3){var nn=4+Math.floor(Math.random()*4);for(i=0;i<nn;i++)spawnMeteor(false,i*(.12+Math.random()*.3));}
else spawnMeteor(false,0);}
nextMeteor=now+(LITE?1800+Math.random()*2600:800+Math.random()*1700);}
for(i=0;i<prevRects.length;i++){r=prevRects[i];ctx.clearRect(r[0],r[1],r[2],r[3]);}
prevRects.length=0;if(!meteors.length)return;if(!glowCool){glowCool=mkGlow('230,240,255');glowWarm=mkGlow('255,214,160');}
ctx.lineCap='round';for(i=meteors.length-1;i>=0;i--){m=meteors[i];m.age+=dt;if(m.age<0)continue;m.x+=m.dx*m.sp*dt;m.y+=m.dy*m.sp*dt;if(m.age>m.life||m.y>ch+60||m.x<-320){meteors.splice(i,1);continue;}
a=Math.sin(Math.PI*Math.min(1,m.age/m.life));a=Math.min(1,a*1.7);hx=m.x;hy=m.y;tx=hx-m.dx*m.len;ty=hy-m.dy*m.len;g=ctx.createLinearGradient(tx,ty,hx,hy);if(m.big){g.addColorStop(0,'rgba(255,190,130,0)');g.addColorStop(.65,'rgba(255,214,170,'+f(.4*a*100)/100+')');g.addColorStop(1,'rgba(255,246,232,'+f(a*100)/100+')');}
else{g.addColorStop(0,'rgba(183,196,217,0)');g.addColorStop(.7,'rgba(183,196,217,'+f(.45*a*100)/100+')');g.addColorStop(1,'rgba(242,244,248,'+f(a*100)/100+')');}
ctx.strokeStyle=g;ctx.lineWidth=m.w;ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(hx,hy);ctx.stroke();if(m.big){ctx.lineWidth=m.w*.45;ctx.beginPath();ctx.moveTo(tx+m.dy*5,ty-m.dx*5);ctx.lineTo(hx+m.dy*3,hy-m.dx*3);ctx.stroke();ctx.globalAlpha=a*.7;ctx.fillStyle='rgba(255,200,150,1)';for(var q=1;q<=4;q++){ctx.beginPath();ctx.arc(hx-m.dx*m.len*q*.2+Math.sin(m.age*18+q)*3,hy-m.dy*m.len*q*.2+Math.cos(m.age*15+q)*3,1.2,0,6.2832);ctx.fill();}}
gs=m.big?46:18;ctx.globalAlpha=a;ctx.drawImage(m.big?glowWarm:glowCool,hx-gs/2,hy-gs/2,gs,gs);ctx.globalAlpha=1;prevRects.push([Math.min(tx,hx)-pad,Math.min(ty,hy)-pad,Math.abs(hx-tx)+pad*2,Math.abs(hy-ty)+pad*2]);}}
var cw=0,ch=0,dpr=1,items=[],ripples=[],mode='',raf=0,last=0,wind=0;var LEAF_COLORS=['#9DB06E','#B9C68C','#C9A55F','#D28F5E','#AC6C3E','#8DA070','#E5B9A3','#DCA08A','#C7B26B'];var leafPaths=null;function mkLeafPaths(){if(leafPaths||!W.Path2D)return;leafPaths=[new Path2D('M0 0C.55 -.2 .5 -.72 0 -1C-.5 -.72 -.55 -.2 0 0Z'),new Path2D('M0 0C.8 -.1 .78 -.7 0 -1C-.78 -.7 -.8 -.1 0 0Z'),new Path2D('M0 0C.3 -.15 .62 -.4 .5 -.72C.38 -.9 .1 -.95 0 -1C-.1 -.95 -.38 -.9 -.5 -.72C-.62 -.4 -.3 -.15 0 0Z')];}
function size(){dpr=LITE?1:Math.min(W.devicePixelRatio||1,1.5);cw=W.innerWidth;ch=W.innerHeight;cv.width=Math.round(cw*dpr);cv.height=Math.round(ch*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);gTrail=null;}
var cg=null,gx=null,gTrail=null,gtx=null,gDrops=[],gBlobs=[],gMotes=[],gMode='',gFade=0,gSprite=null,gBlob=null;function mkGlassSprites(){if(gSprite)return;var c=D.createElement('canvas'),x,g;c.width=c.height=96;x=c.getContext('2d');function egg(sc){x.beginPath();x.moveTo(48,48-40*sc);x.bezierCurveTo(48+30*sc,48-36*sc,48+40*sc,48+10*sc,48+26*sc,48+32*sc);x.bezierCurveTo(48+14*sc,48+44*sc,48-14*sc,48+44*sc,48-26*sc,48+32*sc);x.bezierCurveTo(48-40*sc,48+10*sc,48-30*sc,48-36*sc,48,48-40*sc);x.closePath();}
egg(1);g=x.createLinearGradient(0,8,0,90);g.addColorStop(0,'rgba(0,4,10,.42)');g.addColorStop(.5,'rgba(40,60,84,.16)');g.addColorStop(1,'rgba(170,205,235,.34)');x.fillStyle=g;x.fill();x.save();egg(1);x.clip();g=x.createRadialGradient(48,92,4,48,84,36);g.addColorStop(0,'rgba(225,240,255,.62)');g.addColorStop(1,'rgba(225,240,255,0)');x.fillStyle=g;x.fillRect(0,40,96,56);x.restore();egg(1);x.lineWidth=2.2;g=x.createLinearGradient(0,8,0,92);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(.55,'rgba(120,150,180,.18)');g.addColorStop(1,'rgba(215,235,255,.55)');x.strokeStyle=g;x.stroke();x.fillStyle='rgba(255,255,255,.95)';x.beginPath();x.ellipse(34,30,5.5,3.2,-.7,0,6.2832);x.fill();x.fillStyle='rgba(255,255,255,.45)';x.beginPath();x.arc(62,66,2.4,0,6.2832);x.fill();gSprite=c;var b=D.createElement('canvas'),bx;b.width=b.height=128;bx=b.getContext('2d');g=bx.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,228,160,.55)');g.addColorStop(.5,'rgba(255,226,170,.22)');g.addColorStop(1,'rgba(255,226,170,0)');bx.fillStyle=g;bx.fillRect(0,0,128,128);gBlob=b;}
var G_MAX=LITE?60:170,TRN=9;function newGDrop(init){var R=Math.random,r=2.2+Math.pow(R(),2.1)*9;return{x:R()*cw,y:R()*ch,r:r,a:init?1:0,vy:0,go:0,pause:0,ph:R()*6.28,t:init?R()*8:0,hold:2+R()*12,life:12+R()*30,dist:0,maxd:50+R()*190,tr:null,tf:0};}
function seedGlass(){if(!gx)return;mkGlassSprites();gDrops=[];gBlobs=[];gMotes=[];gMode=theme();gFade=0;gTrail=null;if(gMode==='night'||gMode==='normal'){gx.clearRect(0,0,cw,ch);return;}
var R=Math.random,i;if(gMode==='dark'){var n=LITE?26:Math.round(Math.min(84,Math.max(46,cw*ch/11800)));for(i=0;i<n;i++)gDrops.push(newGDrop(true));}else{var nb=LITE?3:6,nm=LITE?14:34;for(i=0;i<nb;i++)gBlobs.push({x:R()*cw,y:R()*ch,s:220+R()*260,px:R()*6.28,py:R()*6.28,fx:.04+R()*.05,fy:.03+R()*.05,a:.8+R()*.5});for(i=0;i<nm;i++)gMotes.push({x:R()*cw,y:R()*ch,r:1.3+R()*2.4,vy:-(4+R()*9),ph:R()*6.28,f:.6+R()*1.6,sw:6+R()*16});}}
function glassFrame(now,dt){if(!gx)return;if(gMode!==theme())seedGlass();gFade=Math.min(1,gFade+dt/1.6);gx.clearRect(0,0,cw,ch);gx.globalAlpha=gFade;var i,d;if(gMode==='dark'){var movers=false;for(i=gDrops.length-1;i>=0;i--){d=gDrops[i];d.t+=dt;if(d.a<1&&(d.go||d.t<d.life))d.a=Math.min(1,d.a+dt*.5);if(!d.go&&d.t>d.life){d.a-=dt*.45;if(d.a<=0){gDrops[i]=newGDrop(false);}continue;}
if(!d.go&&d.r>4.6&&d.t>d.hold&&Math.random()<dt*(.03+d.r*.012)){d.go=1;d.vy=6;d.dist=0;d.maxd=50+Math.random()*190;d.tr=[];}
if(!d.go)continue;var steady=d.dist<d.maxd;if(d.pause>0){d.pause-=dt;d.vy*=.86;}
else{if(steady){d.vy+=(28+d.r*16)*dt;d.vy=Math.min(d.vy,40+d.r*22);if(Math.random()<dt*1.1)d.pause=.15+Math.random()*.9;}
else d.vy*=Math.pow(.015,dt);}
var ny=d.y+d.vy*dt,nx=d.x+(Math.sin(now/700+d.ph)*4+Math.sin(now/230+d.ph*2)*1.5)*dt*(d.vy>4?1:0);if(d.vy>1){d.dist+=d.vy*dt;var tr=d.tr||(d.tr=[]),tl=tr.length;if(!tl||(nx-tr[tl-2])*(nx-tr[tl-2])+(ny-tr[tl-1])*(ny-tr[tl-1])>25){tr.push(nx,ny);if(tr.length>TRN*2)tr.splice(0,2);}
d.r=Math.max(3.4,d.r-dt*.05*d.r);if(Math.random()<dt*.7&&d.r>4&&gDrops.length<G_MAX){var sb=newGDrop(false);sb.x=nx+(Math.random()-.5)*1.6;sb.y=ny-d.r*1.4;sb.r=.8+Math.random()*1.3;sb.a=1;sb.hold=1e9;sb.life=6+Math.random()*10;gDrops.push(sb);}
for(var q=gDrops.length-1;q>=0;q--){var o=gDrops[q];if(o===d||o.go)continue;var dx=o.x-nx,dy=o.y-ny;if(dx*dx+dy*dy<(d.r*.8+o.r)*(d.r*.8+o.r)){d.r=Math.min(11.5,Math.sqrt(d.r*d.r+o.r*o.r*.7));gDrops.splice(q,1);if(q<i)i--;}}}
d.x=nx;d.y=ny;if(!steady&&d.vy<1.5&&d.pause<=0){d.go=0;d.vy=0;d.t=0;d.hold=1e9;d.life=3+Math.random()*7;}
if(d.y>ch+20){gDrops[i]=newGDrop(false);}}
for(i=0;i<gDrops.length;i++){d=gDrops[i];if(!d.tr||!d.tr.length)continue;if(!(d.go&&d.pause<=0&&d.vy>6)){d.tf+=dt;if(d.tf>.08){d.tf=0;d.tr.splice(0,2);}}else d.tf=0;if(!d.tr.length)d.tr=null;else movers=true;}
if(movers){gx.lineCap='round';gx.lineJoin='round';for(var pass=0;pass<3;pass++){gx.beginPath();for(i=0;i<gDrops.length;i++){d=gDrops[i];var T=d.tr;if(!T)continue;var n=T.length>>1,lo=Math.floor(n*pass/3),hi=Math.min(n-1,Math.floor(n*(pass+1)/3));if(hi<=lo&&!(pass===2&&n>1))continue;gx.moveTo(T[lo*2],T[lo*2+1]);for(var k2=lo+1;k2<=hi;k2++)gx.lineTo(T[k2*2],T[k2*2+1]);if(pass===2)gx.lineTo(d.x,d.y);}
gx.globalAlpha=gFade*(pass===0?.08:pass===1?.15:.26);gx.lineWidth=pass===0?.7:pass===1?1:1.4;gx.strokeStyle='rgb(190,216,240)';gx.stroke();}}
for(i=0;i<gDrops.length;i++){d=gDrops[i];var st=d.go?1+Math.min(.55,d.vy/120):1;gx.globalAlpha=gFade*d.a;gx.drawImage(gSprite,d.x-d.r,d.y-d.r*1.15*st+d.r*(st-1)*.4,d.r*2,d.r*2.3*st);}}else{var B,k;for(i=0;i<gBlobs.length;i++){B=gBlobs[i];k=B.s*(1+.08*Math.sin(now/3000+B.px));gx.globalAlpha=gFade*B.a*(.65+.35*Math.sin(now/4200+B.py));gx.drawImage(gBlob,B.x+Math.sin(now/1000*B.fx+B.px)*cw*.12-k/2,B.y+Math.cos(now/1000*B.fy+B.py)*ch*.1-k/2,k,k);}
gx.globalAlpha=gFade;gx.globalCompositeOperation='source-over';var rg=gx.createLinearGradient(cw,0,cw*.35,ch*.9),sway=Math.sin(now/6000)*.02;rg.addColorStop(0,'rgba(255,215,130,.34)');rg.addColorStop(1,'rgba(255,224,150,0)');gx.fillStyle=rg;for(i=0;i<3;i++){var a0=.36+i*.17+sway;gx.beginPath();gx.moveTo(cw*(1-.05*i),-20);gx.lineTo(cw*(a0-.1),ch*1.05);gx.lineTo(cw*(a0+.05),ch*1.05);gx.closePath();gx.globalAlpha=gFade*(.55+.35*Math.sin(now/5000+i*2));gx.fill();}
for(i=0;i<gMotes.length;i++){var m=gMotes[i];m.y+=m.vy*dt;m.x+=Math.sin(now/1000*m.f+m.ph)*m.sw*dt;if(m.y<-10){m.y=ch+10;m.x=Math.random()*cw;}
var tw=.35+.65*Math.abs(Math.sin(now/1000*m.f+m.ph));gx.globalAlpha=gFade*tw*.85;gx.fillStyle='rgba(255,214,120,1)';gx.beginPath();gx.arc(m.x,m.y,m.r,0,6.2832);gx.fill();gx.globalAlpha=gFade*tw*.25;gx.beginPath();gx.arc(m.x,m.y,m.r*3.2,0,6.2832);gx.fill();}}
gx.globalAlpha=1;}
function seed(){items=[];ripples=[];mode=theme();clearDom();seedGlass();var small=cw<720,R=Math.random,i;if(mode==='night'){nightArt();meteors=[];prevRects.length=0;nextMeteor=performance.now()+900;spawnMeteor(false,0.4);spawnMeteor(false,1.1);}else if(mode==='light'){var n=LITE?8:Math.round(Math.min(24,Math.max(14,cw/62)));for(i=0;i<n;i++)items.push(newLeaf(true));}else if(mode==='jet'||mode==='cocoa'||mode==='pine'||mode==='plum'){buildDom();}else if(mode==='normal'){}else{var n2=LITE?42:Math.round(Math.min(150,Math.max(80,cw*ch/12000)));for(i=0;i<n2;i++)items.push(newDrop(true));}}
function petalPath(s){ctx.beginPath();ctx.moveTo(0,-s);ctx.bezierCurveTo(s*.85,-s*.45,s*.7,s*.55,0,s);ctx.bezierCurveTo(-s*.7,s*.55,-s*.85,-s*.45,0,-s);ctx.closePath();}
function leafPath(s){ctx.beginPath();ctx.moveTo(0,-s);ctx.bezierCurveTo(s*.95,-s*.3,s*.8,s*.6,0,s);ctx.bezierCurveTo(-s*.8,s*.6,-s*.95,-s*.3,0,-s);ctx.closePath();}
function starPath(s){ctx.beginPath();ctx.moveTo(0,-s);ctx.quadraticCurveTo(s*.14,-s*.14,s,0);ctx.quadraticCurveTo(s*.14,s*.14,0,s);ctx.quadraticCurveTo(-s*.14,s*.14,-s,0);ctx.quadraticCurveTo(-s*.14,-s*.14,0,-s);ctx.closePath();}
var nd=null,DOMM={jet:1,cocoa:1,pine:1,plum:1,normal:1};(function(){var tm=0,HH=D.documentElement;W.addEventListener('scroll',function(){if(!nd)return;if(!tm)nd.classList.add('sc');clearTimeout(tm);tm=setTimeout(function(){tm=0;if(nd)nd.classList.remove('sc');},160);},{passive:true,capture:true});})();function clearDom(){if(nd){nd.remove();nd=null;}}
function buildDom(){clearDom();if(!stage)return;var R=Math.random,L=LITE,m=mode,h='',i;function n(a,b){return L?b:a;}
function r(a,b){return a+R()*(b-a);}
function f1(v){return Math.round(v*10)/10;}
function glow(cls,rgb,size,cnt,a1,a2,dur){for(i=0;i<cnt;i++){var s2=r(size[0],size[1]);h+='<i class="nd '+cls+'" style="left:'+f1(r(-5,100))+'%;top:'+f1(r(-5,100))+'%;width:'+f1(s2)+'px;height:'+f1(s2)+'px;--c:'+rgb+';--a1:'+f1(r(a1[0],a1[1])*100)/100+';--a2:'+f1(r(a2[0],a2[1])*100)/100+';--dx:'+f1(r(-90,90))+'px;--dy:'+f1(r(-110,70))+'px;animation-duration:'+f1(r(dur[0],dur[1]))+'s;animation-delay:-'+f1(R()*dur[1])+'s"></i>';}}
function twinkle(sprite,size,cnt,dur){for(i=0;i<cnt;i++){var s2=r(size[0],size[1]);h+='<i class="nd nd-tw" style="left:'+f1(r(1,98))+'%;top:'+f1(r(1,98))+'%;width:'+f1(s2)+'px;height:'+f1(s2)+'px;background-image:'+fxUrl(sprite)+';--a:'+f1(r(.6,1)*100)/100+';animation-duration:'+f1(r(dur[0],dur[1]))+'s;animation-delay:-'+f1(R()*dur[1])+'s"></i>';}}
function rise(rgb,size,cnt,dur,a){for(i=0;i<cnt;i++){var s2=r(size[0],size[1]);h+='<i class="nd nd-rise" style="left:'+f1(r(0,100))+'%;width:'+f1(s2)+'px;height:'+f1(s2)+'px;--c:'+rgb+';--a:'+a+';--dx:'+f1(r(-60,60))+'px;animation-duration:'+f1(r(dur[0],dur[1]))+'s;animation-delay:-'+f1(R()*dur[1])+'s"></i>';}}
function fall(sprites,size,cnt,dur,drift,flip){for(i=0;i<cnt;i++){var s2=r(size[0],size[1]);h+='<i class="nd nd-fall" style="left:'+f1(r(-5,100))+'%;width:'+f1(s2)+'px;height:'+f1(s2*(flip?1.5:1))+'px;--a:'+f1(r(.55,.95)*100)/100+';--dx:'+f1(r(drift[0],drift[1]))+'px;animation-duration:'+f1(r(dur[0],dur[1]))+'s;animation-delay:-'+f1(R()*dur[1])+'s"><b style="background-image:'+fxUrl(sprites[Math.floor(R()*sprites.length)])+';--r0:'+f1(r(0,360))+'deg;animation-duration:'+f1(r(2.4,6))+'s"></b></i>';}}
function wander(cnt){for(i=0;i<cnt;i++){var s2=r(14,30);h+='<i class="nd nd-fly" style="left:'+f1(r(2,96))+'%;top:'+f1(r(30,98))+'%;width:'+f1(s2)+'px;height:'+f1(s2)+'px;--x1:'+f1(r(-90,90))+'px;--y1:'+f1(r(-70,70))+'px;--x2:'+f1(r(-90,90))+'px;--y2:'+f1(r(-70,70))+'px;--x3:'+f1(r(-90,90))+'px;--y3:'+f1(r(-70,70))+'px;animation-duration:'+f1(r(16,30))+'s,'+f1(r(2.2,5))+'s;animation-delay:-'+f1(R()*20)+'s,-'+f1(R()*5)+'s"></i>';}}
if(m==='jet'){glow('nd-bok','235,195,106',[60,150],n(7,3),[.05,.12],[.12,.26],[22,40]);twinkle('starG',[9,20],n(22,8),[3,7]);}
else if(m==='cocoa'){glow('nd-cloud','222,176,132',[240,400],n(3,0),[.10,.16],[.16,.26],[50,90]);glow('nd-dust','246,221,176',[14,30],n(10,3),[.2,.4],[.4,.8],[8,16]);rise('240,132,50',[10,26],n(16,6),[8,16],.9);}
else if(m==='pine'){glow('nd-cloud','130,176,104',[240,420],n(3,0),[.08,.14],[.14,.22],[50,90]);fall(['mapleA','mapleB','mapleC'],[20,40],n(10,5),[14,26],[-60,140],true);wander(n(12,5));}
else{glow('nd-bok','244,140,204',[60,140],n(6,3),[.06,.14],[.14,.28],[22,40]);fall(['petalA','petalB','petalA'],[14,28],n(11,5),[14,26],[40,220],true);twinkle('starW',[8,18],n(14,6),[3,7]);}
nd=D.createElement('div');nd.className='nat-dom nd-'+m;nd.setAttribute('aria-hidden','true');nd.innerHTML=h;stage.appendChild(nd);}
function newLeaf(init){var R=Math.random,petal=R()<.22,s=petal?7+R()*7:14+R()*20;return{x:R()*(cw+80)-40,y:init?R()*ch:-40-R()*200,s:s,p:petal,t:Math.floor(R()*3),c:petal?(R()<.5?'#EBC3B0':'#F2D2BE'):LEAF_COLORS[Math.floor(R()*LEAF_COLORS.length)],vy:22+R()*38,sw:18+R()*34,sf:.5+R()*.9,ph:R()*6.28,r:R()*6.28,vr:(R()-.5)*1.3,fl:R()*6.28,fv:.8+R()*1.6,a:.55+R()*.35};}
function newDrop(init){var R=Math.random,near=R()<.35;return{x:R()*(cw+200)-60,y:init?R()*ch:-30-R()*120,l:near?15+R()*14:8+R()*9,v:near?780+R()*260:520+R()*200,near:near,g:ch-R()*(ch*.09)-4};}
function drawLeaf(L){var fx=Math.cos(L.fl);ctx.save();ctx.translate(L.x,L.y);ctx.rotate(L.r);ctx.scale(Math.max(.18,Math.abs(fx))*(fx<0?-1:1),1);ctx.globalAlpha=L.a;ctx.fillStyle=L.c;if(L.p&&L.s>0.5){ctx.beginPath();ctx.ellipse(0,0,L.s*.55,L.s*.8,0,0,6.2832);ctx.fill();}
else{ctx.scale(L.s*.62,L.s);ctx.fill(leafPaths[L.t]);ctx.lineWidth=.06;ctx.strokeStyle='rgba(70,50,20,.35)';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-.92);ctx.stroke();}
ctx.restore();}
function frame(now){if(DOMM[mode]){raf=0;W.ENC_CLOCK.off(frame);return;}
if((LITE||W.ENC_PERF&&W.ENC_PERF.level>=1)&&now-last<30)return;var dt=Math.min(.05,(now-last)/1000||.016);last=now;if(mode==='night'){if(gMode!=='night')seedGlass();nightFrame(now,dt);return;}
ctx.clearRect(0,0,cw,ch);glassFrame(now,dt);if(mode==='light'){wind=Math.sin(now/7000)*14+10;for(var i=0;i<items.length;i++){var L=items[i];L.y+=L.vy*dt;L.x+=(wind+Math.sin(now/1000*L.sf+L.ph)*L.sw)*dt;L.r+=L.vr*dt;L.fl+=L.fv*dt;if(L.y>ch+40||L.x>cw+80)items[i]=L=newLeaf(false);drawLeaf(L);}}else if(mode==='jet'||mode==='cocoa'||mode==='pine'||mode==='plum'){}else{var slant=.2,a;ctx.lineCap='round';for(var pass=0;pass<2;pass++){ctx.beginPath();for(var j=0;j<items.length;j++){var d=items[j];if((pass===1)!==d.near)continue;d.y+=d.v*dt;d.x+=d.v*slant*dt;if(d.y>d.g){if(ripples.length<46&&Math.random()<(d.near?.8:.35))ripples.push({x:d.x,y:d.g,r:1,m:8+Math.random()*16,a:d.near?.38:.2});items[j]=d=newDrop(false);}
ctx.moveTo(d.x,d.y);ctx.lineTo(d.x-d.l*slant,d.y-d.l);}
ctx.lineWidth=pass?1.4:.8;ctx.strokeStyle=pass?'rgba(178,208,232,.5)':'rgba(160,190,215,.26)';ctx.stroke();}
ctx.lineWidth=1;for(var k=ripples.length-1;k>=0;k--){var rp=ripples[k];rp.r+=26*dt;a=rp.a*(1-rp.r/rp.m);if(a<=0){ripples.splice(k,1);continue;}
ctx.strokeStyle='rgba(180,210,235,'+f(a*100)/100+')';if(rp.r>0.5){ctx.beginPath();ctx.ellipse(rp.x,rp.y,rp.r,rp.r*.32,0,0,6.2832);ctx.stroke();}}}}
var LESSON=!!D.body.getAttribute('data-lesson');function running(){return fxOn&&!rmq.matches&&!D.hidden&&ctx;}
function start(){if(raf||!running())return;mkLeafPaths();last=performance.now();raf=1;W.ENC_CLOCK.on(frame);}
function stop(){clearDom();W.ENC_CLOCK.off(frame);raf=0;if(ctx)ctx.clearRect(0,0,cw,ch);if(gx)gx.clearRect(0,0,cw,ch);}
function refresh(){if(!ctx)return;stage.classList.toggle('nat-calm',!fxOn||rmq.matches);H.classList.toggle('nat-calm',!fxOn||rmq.matches);stop();if(running()){size();seed();start();}}
function dock(){var el=D.createElement('div');el.className='nat-dock';el.innerHTML='<div class="wrap dk"><button class="nat-btn is-panel" id="natFocus" type="button" aria-pressed="false" aria-label="وضع التركيز: إخفاء الشريطين الجانبيين"><svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button><span class="nat-tip">وضع التركيز</span></div>'+
'<div class="wrap dk"><button class="nat-btn is-panel" id="natToc" type="button" aria-pressed="true" aria-label="إظهار/إخفاء محتويات الصفحة"><svg viewBox="0 0 24 24"><path d="M5 6h14M5 12h10M5 18h12"/></svg></button><span class="nat-tip">محتويات الصفحة</span></div>'+
'<div class="wrap dk"><button class="nat-btn" id="natFx" type="button" aria-pressed="'+fxOn+'" aria-label="تشغيل/إيقاف حركة الخلفية (الأوراق والمطر والنجوم)">'+
'<svg class="i-leaf" viewBox="0 0 24 24"><path d="M5 19c0-8 5-13 14-14 0 9-5 14-14 14z"/><path d="M5 19c3-4 6-7 9-9"/></svg>'+
'<svg class="i-rain" viewBox="0 0 24 24"><path d="M7 15a4 4 0 0 1-.5-7.97A5.5 5.5 0 0 1 17 6.5 4.2 4.2 0 0 1 17.5 15z"/><path d="M8 18.5l-1 2M12 18.5l-1 2M16 18.5l-1 2"/></svg>'+
'<svg class="i-star" viewBox="0 0 24 24"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg></button>'+
'<span class="nat-tip">حركة الخلفية</span></div>'+
'<div class="wrap dk"><button class="nat-btn" id="natWt" type="button" aria-pressed="false" aria-label="سُمك الخط: عادي / أسمك / أسمك جدًا"><span class="aa" aria-hidden="true">B</span><i class="wt-dots" aria-hidden="true"><b></b><b></b><b></b></i></button><span class="nat-tip" id="natWtTip">سُمك الخط</span></div>'+
'<div class="wrap dk"><button class="nat-btn" id="natSnd" type="button" aria-pressed="false" aria-label="صوت الطبيعة (رياح وأوراق / مطر) — تشغيل أو إيقاف"><svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg></button>'+
'<div class="nat-vol"><div class="vi" dir="ltr"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/></svg><input id="natVol" type="range" min="0" max="100" step="1" aria-label="مستوى صوت الطبيعة"><output id="natVolV" for="natVol">50</output></div></div></div>'+
'<div class="wrap dk"><button class="nat-btn" id="natTop" type="button" aria-label="الرجوع لأعلى الصفحة">'+
'<svg class="ring" viewBox="0 0 44 44"><circle class="bg" cx="22" cy="22" r="20"/><circle class="fg" cx="22" cy="22" r="20" stroke-dasharray="125.7" stroke-dashoffset="125.7" stroke-linecap="round"/></svg>'+
'<svg viewBox="0 0 24 24"><path d="M12 18V6M6 11l6-6 6 6"/></svg></button><span class="nat-tip">لأعلى</span></div>'+
'<div class="wrap"><button class="nat-btn nat-mini" id="natDock" type="button" aria-expanded="true" aria-label="إخفاء/إظهار أزرار الركن"><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg><span class="lbl"></span></button></div>';D.body.appendChild(el);var top=el.querySelector('#natTop'),fg=el.querySelector('.fg'),tick=false;function onScroll(){if(tick)return;tick=true;requestAnimationFrame(function(){tick=false;var y=W.ENC_Y(),max=Math.max(1,W.ENC_MAXY()),p=Math.min(1,y/max);top.classList.toggle('show',y>420);fg.setAttribute('stroke-dashoffset',f(125.7*(1-p)));});}
W.addEventListener('scroll',onScroll,{passive:true});onScroll();top.addEventListener('click',function(){if(W.ENC_SCROLL&&!rmq.matches)W.ENC_SCROLL.to(0);else W.scrollTo(0,0);});var bFocus=el.querySelector('#natFocus'),bToc=el.querySelector('#natToc'),bNav=D.getElementById('navBtn');function hasToc(){return!!D.querySelector('details.toc');}
function sync(){bToc.parentNode.style.display=hasToc()?'':'none';var side=!H.classList.contains('no-side'),toc=!H.classList.contains('no-toc');bFocus.setAttribute('aria-pressed',(!side&&(!toc||!hasToc()))?'true':'false');bToc.setAttribute('aria-pressed',toc?'true':'false');if(bNav&&W.innerWidth>1080)bNav.setAttribute('aria-expanded',side?'true':'false');}
function setSide(on){H.classList.toggle('no-side',!on);lsSet('enc-side',on?'on':'off');sync();}
function setToc(on){H.classList.toggle('no-toc',!on);lsSet('enc-toc2',on?'on':'off');sync();}
bFocus.addEventListener('click',function(){var focus=this.getAttribute('aria-pressed')==='true';setSide(focus);if(hasToc()||focus)setToc(focus);});bToc.addEventListener('click',function(){setToc(H.classList.contains('no-toc'));});D.addEventListener('click',function(e){if(W.innerWidth>1080&&e.target.closest&&e.target.closest('#navBtn')){e.stopImmediatePropagation();e.preventDefault();if(bFocus.getAttribute('aria-pressed')==='true')setToc(true);setSide(H.classList.contains('no-side'));}},true);W.addEventListener('resize',sync);sync();var bDock=el.querySelector('#natDock'),stored=lsGet('enc-dock');function setDock(open){el.classList.toggle('closed',!open);bDock.setAttribute('aria-expanded',open?'true':'false');lsSet('enc-dock',open?'on':'off');}
bDock.addEventListener('click',function(){setDock(el.classList.contains('closed'));});var bSnd=el.querySelector('#natSnd'),vIn=el.querySelector('#natVol');var vOut=el.querySelector('#natVolV'),sndWrap=bSnd.parentNode,volT=0;function paintVol(){vIn.style.setProperty('--p',vIn.value+'%');if(vOut)vOut.textContent=vIn.value;}
function showVol(){sndWrap.classList.add('vol-open');clearTimeout(volT);volT=setTimeout(function(){sndWrap.classList.remove('vol-open');},4200);}
var bWt=el.querySelector('#natWt'),wtTip=el.querySelector('#natWtTip'),WT=['سُمك الخط: عادي','سُمك الخط: أسمك','سُمك الخط: أسمك جدًا','سُمك الخط: الأقصى'];new MutationObserver(function(){paintWt();}).observe(H,{attributes:true,attributeFilter:['data-fw']});function paintWt(){var f=parseInt(H.getAttribute('data-fw')||'0',10)||0;bWt.setAttribute('data-lv',f);bWt.setAttribute('aria-pressed',f>0?'true':'false');bWt.title=WT[f];if(wtTip)wtTip.textContent=WT[f];}
bWt.addEventListener('click',function(){var f=((parseInt(H.getAttribute('data-fw')||'0',10)||0)+1)%4;if(f)H.setAttribute('data-fw',f);else H.removeAttribute('data-fw');lsSet('enc-fw',String(f));paintWt();var o=D.querySelector('.popover');if(o){var bs=o.querySelectorAll('[data-set="enc-fw"]');[].forEach.call(bs,function(x){x.setAttribute('aria-pressed',x.getAttribute('data-v')===String(f)?'true':'false');});}});paintWt();vIn.value=Math.round(Snd.vol()*100);paintVol();vIn.addEventListener('input',function(){paintVol();showVol();Snd.setVol(vIn.value/100);});(function(){var lp=0;bSnd.addEventListener('pointerdown',function(e){if(e.pointerType==='mouse')return;lp=setTimeout(function(){lp=-1;showVol();},450);});['pointerup','pointercancel','pointerleave'].forEach(function(n){bSnd.addEventListener(n,function(){if(lp>0)clearTimeout(lp);});});bSnd.addEventListener('click',function(e){if(lp===-1){lp=0;e.stopImmediatePropagation();e.preventDefault();}},true);})();function paintSnd(pending){bSnd.setAttribute('aria-pressed',Snd.wants()?'true':'false');bSnd.title=Snd.wants()?(pending?'هيشتغل أول ما تلمس الصفحة':(theme()==='night'?'صوت الليل':theme()==='dark'?'صوت المطر':'صوت الرياح والأوراق')):'تشغيل صوت الطبيعة';}
var kickAt=0,hint=null,hintT=0;function hideHint(){clearTimeout(hintT);if(hint){hint.classList.remove('on');var h=hint;hint=null;setTimeout(function(){h.remove();},400);}}
function showHint(){if(hint)return;try{if(sessionStorage.getItem('enc-sndhint-hide')==='1')return;}catch(e){}
hint=D.createElement('div');hint.className='nat-hint';hint.setAttribute('role','status');hint.style.pointerEvents='auto';hint.innerHTML='<span aria-hidden="true">🔊</span> صوت الطبيعة متاح من زر السماعة<button class="nat-hint-x" type="button" aria-label="إخفاء التلميح من غير تشغيل الصوت">×</button>';hint.querySelector('.nat-hint-x').addEventListener('click',function(e){e.stopPropagation();if(typeof disarm==='function')disarm();hideHint();try{sessionStorage.setItem('enc-sndhint-hide','1');}catch(err){}});D.body.appendChild(hint);requestAnimationFrame(function(){if(hint)hint.classList.add('on');});hintT=setTimeout(hideHint,5000);W.addEventListener('scroll',hideHint,{once:true,passive:true});}
bSnd.addEventListener('click',function(){hideHint();if(Date.now()-kickAt<700){paintSnd(false);showVol();return;}
Snd.setOn(!Snd.wants());paintSnd(false);if(Snd.wants())showVol();});if(Snd.wants()){paintSnd(true);var EV=['pointerdown','pointerup','mousedown','click','touchend','keydown'],armed=false;var disarm=function(){EV.forEach(function(n){D.removeEventListener(n,kick,true);});armed=false;};var kick=function(e){if(e&&e.target&&e.target.closest&&e.target.closest('.nat-hint'))return;if(!Snd.wants())return disarm();kickAt=Date.now();Snd.setOn(true);setTimeout(function(){if(Snd.state()==='running'){disarm();paintSnd(false);hideHint();}},200);};var arm=function(){if(armed)return;armed=true;EV.forEach(function(n){D.addEventListener(n,kick,true);});};arm();var late=function(){if(!armed)return;try{Snd.setOn(true);}catch(e){}
setTimeout(function(){if(Snd.state()==='running'){disarm();paintSnd(false);}},350);},calmly=function(){setTimeout(function(){(W.requestIdleCallback||setTimeout)(late,{timeout:1500});},900);};if(D.readyState==='complete')calmly();else W.addEventListener('load',calmly);}else paintSnd(false);if(stored==='off'||(stored===null&&W.innerWidth<900)){el.classList.add('closed');bDock.setAttribute('aria-expanded','false');}
el.querySelector('#natFx').addEventListener('click',function(){fxOn=!fxOn;lsSet('enc-fx',fxOn?'on':'off');this.setAttribute('aria-pressed',fxOn?'true':'false');refresh();});}
function wireInteractions(){D.addEventListener('pointerdown',function(e){var b=e.target.closest&&e.target.closest('.btn,.iconbtn,.chip,.nat-btn,.searchbtn,.pager a');if(!b||rmq.matches)return;b.classList.add('rip-host');var r=b.getBoundingClientRect(),sz=Math.max(r.width,r.height)*2,s=D.createElement('span');s.className='rip';s.style.cssText='width:'+sz+'px;height:'+sz+'px;left:'+(e.clientX-r.left-sz/2)+'px;top:'+(e.clientY-r.top-sz/2)+'px';b.appendChild(s);setTimeout(function(){s.remove();},650);},{passive:true});var pt=0,mx=0,my=0;D.addEventListener('pointermove',function(e){if(rmq.matches||e.pointerType==='touch')return;mx=e.clientX/W.innerWidth*2-1;my=e.clientY/W.innerHeight*2-1;if(!pt)pt=requestAnimationFrame(function(){pt=0;if(stage){stage.style.setProperty('--px',mx.toFixed(3));stage.style.setProperty('--py',my.toFixed(3));}});},{passive:true});}
var themeBusy=false;D.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#themeBtn');if(b&&!themeBusy&&D.startViewTransition&&!rmq.matches&&(function(){var o=['dark','light','cocoa','normal','andalus','noir'],c=H.getAttribute('data-theme');return true})()){e.stopImmediatePropagation();e.preventDefault();themeBusy=true;var r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,rad=Math.hypot(Math.max(x,W.innerWidth-x),Math.max(y,W.innerHeight-y));var vt=D.startViewTransition(function(){b.click();});vt.ready.then(function(){H.animate({clipPath:['circle(0px at '+x+'px '+y+'px)','circle('+rad+'px at '+x+'px '+y+'px)']},{duration:650,easing:'cubic-bezier(.22,.8,.24,1)',pseudoElement:'::view-transition-new(root)'});}).catch(function(){});vt.finished.then(function(){themeBusy=false;},function(){themeBusy=false;});return;}
if(b&&themeBusy){themeBusy=false;return;}
var a=e.target.closest&&e.target.closest('a[href]');if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target==='_blank'||a.hasAttribute('download')||W.ENC_BUNDLE||rmq.matches)return;var u=a.getAttribute('href');if(!u||u.charAt(0)==='#'||/^(mailto:|tel:|javascript:)/i.test(u))return;if(a.protocol!==location.protocol||a.host!==location.host)return;if(W.ENC_SOFT?W.ENC_SOFT.same(a.href):(a.pathname===location.pathname&&a.search===location.search)){if(W.ENC_SOFT){e.preventDefault();W.ENC_SOFT.stay(a.href);}return;}
e.preventDefault();H.classList.add('nat-leaving');var hard=function(){if(W.ENC_SND)W.ENC_SND.dip();setTimeout(function(){location.href=a.href;},W.ENC_SOFT?0:170);};if(W.ENC_SOFT)W.ENC_SOFT.go(a.href,hard);else hard();},true);W.addEventListener('pageshow',function(){H.classList.remove('nat-leaving');themeBusy=false;});(function(){var wt=0;function clear(){H.classList.remove('nat-leaving');}
new MutationObserver(function(){if(H.classList.contains('nat-leaving')){if(!wt)wt=setTimeout(function(){wt=0;clear();},2500);}
else if(wt){clearTimeout(wt);wt=0;}}).observe(H,{attributes:true,attributeFilter:['class']});D.addEventListener('visibilitychange',function(){if(!D.hidden)clear();});W.addEventListener('focus',clear);})();var cvT=0;function cvJump(target){H.classList.add('cv-off');clearTimeout(cvT);if(target)setTimeout(function(){try{if(W.ENC_REVEAL)W.ENC_REVEAL(target);target.scrollIntoView();}catch(e){}},60);cvT=setTimeout(function(){H.classList.remove('cv-off');},2000);}
function hashEl(){try{return location.hash.length>1?D.getElementById(decodeURIComponent(location.hash.slice(1))):null;}catch(e){return null;}}
if(location.hash.length>1){H.classList.add('cv-off');var he=function(){cvJump(hashEl());};if(D.readyState==='complete')he();else W.addEventListener('load',he);}
D.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="#"]');if(a&&a.getAttribute('href').length>1&&!W.ENC_BUNDLE)H.classList.add('cv-off');},true);W.addEventListener('hashchange',function(){if(!W.ENC_BUNDLE)cvJump(hashEl());});function peekInit(){}
function petalsInit(){if(!W.matchMedia||!W.matchMedia('(pointer:fine)').matches||!D.body.animate)return;var COL=['#F4879B','#F9A8B6','#F6BDA8','#FFD76A','#E9B88A'];function petals(e){for(var i=0;i<7;i++){var p=D.createElement('span'),ang=(i/7)*6.283+Math.random()*.6,dist=22+Math.random()*26,rot=Math.random()*360;p.className='nat-petal';p.style.left=(e.clientX-5)+'px';p.style.top=(e.clientY-5)+'px';p.style.background=COL[i%COL.length];D.body.appendChild(p);var a=p.animate([{transform:'translate(0,0) rotate('+rot+'deg) scale(.6)',opacity:1},{transform:'translate('+Math.cos(ang)*dist+'px,'+(Math.sin(ang)*dist+14)+'px) rotate('+(rot+160)+'deg) scale(1)',opacity:0}],{duration:620+Math.random()*180,easing:'cubic-bezier(.2,.7,.3,1)'});a.onfinish=(function(n){return function(){n.remove();};})(p);}}
function splash(e){var x=e.clientX,y=e.clientY,i,r,d;for(i=0;i<2;i++){r=D.createElement('span');r.className='nat-ring';r.style.cssText='left:'+(x-7)+'px;top:'+(y-3)+'px;width:14px;height:6px';D.body.appendChild(r);var ra=r.animate([{transform:'scale(.3)',opacity:.9},{transform:'scale('+(4.2+i*2.2)+')',opacity:0}],{duration:560+i*220,delay:i*90,easing:'cubic-bezier(.2,.6,.3,1)',fill:'backwards'});ra.onfinish=(function(n){return function(){n.remove();};})(r);}
for(i=0;i<9;i++){var sz=3+Math.random()*3.5,dx=(Math.random()-.5)*64,up=16+Math.random()*26,dur=480+Math.random()*220;d=D.createElement('span');d.className='nat-drop';d.style.cssText='left:'+(x-sz/2)+'px;top:'+(y-sz/2)+'px;width:'+sz+'px;height:'+sz+'px';D.body.appendChild(d);var da=d.animate([{transform:'translate(0,0)',opacity:1,offset:0},{transform:'translate('+dx*.55+'px,'+(-up)+'px)',opacity:1,offset:.42},{transform:'translate('+dx+'px,'+(10+Math.random()*14)+'px) scale(.6)',opacity:0,offset:1}],{duration:dur,easing:'cubic-bezier(.3,.5,.5,1)'});da.onfinish=(function(n){return function(){n.remove();};})(d);}}
function sparks(e){for(var i=0;i<6;i++){var p=D.createElement('span'),ang=(i/6)*6.283+Math.random()*.7,dist=18+Math.random()*30,sz=6+Math.random()*8;p.className='nat-spark';p.style.cssText='left:'+(e.clientX-sz/2)+'px;top:'+(e.clientY-sz/2)+'px;width:'+sz+'px;height:'+sz+'px';D.body.appendChild(p);var a=p.animate([{transform:'translate(0,0) rotate(0) scale(.4)',opacity:1},{transform:'translate('+Math.cos(ang)*dist+'px,'+(Math.sin(ang)*dist+10)+'px) rotate('+(90+Math.random()*120)+'deg) scale(1)',opacity:0}],{duration:650+Math.random()*250,easing:'cubic-bezier(.2,.7,.3,1)'});a.onfinish=(function(n){return function(){n.remove();};})(p);}}
D.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse'||e.button!==0||rmq.matches)return;var th=H.getAttribute('data-theme');if(th==='night')sparks(e);else if(th==='dark')splash(e);else if(th==='light')petals(e);},{passive:true});}
var GLASS_ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="11" height="11" rx="2.5"/><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M6.5 8.5h4M6.5 11h2" stroke-opacity=".6"/></svg>';function sheet(){var s=lsGet('enc-sheet');return ['paper','silk','glass','off'].indexOf(s)<0?'paper':s;}
function glassLevel(){var v=parseInt(lsGet('enc-sheet-d'),10);return isNaN(v)?80:Math.max(0,Math.min(100,v));}
function glassApply(){var s=sheet(),v=glassLevel();H.classList.toggle('glass-off',s==='off');if(s!=='off')H.setAttribute('data-sheet',s);H.style.setProperty('--gv',(v/100).toFixed(2));[].forEach.call(D.querySelectorAll('.glass-btn'),function(b){b.setAttribute('aria-pressed',s==='off'?'false':'true');});}
W.ENC_SHEET=glassApply;W.ENC_SHEETV=sheet;
function glassInit(){glassApply(glassLevel());(function(){var gl=D.querySelector('.read-glass'),m=null,ro=W.ResizeObserver?new ResizeObserver(function(){queue();}):null,raf2=0;if(!gl){gl=D.createElement('div');gl.className='read-glass';gl.setAttribute('aria-hidden','true');var st=D.querySelector('.nature');D.body.insertBefore(gl,st?st.nextSibling:D.body.firstChild);}
function curMain(){var ms=D.querySelectorAll('main'),i;if(ms.length===1&&!W.ENC_BUNDLE)return ms[0];for(i=0;i<ms.length;i++)if(ms[i].getClientRects().length)return ms[i];return null;}
function place(){raf2=0;var nm=curMain();if(nm!==m){if(ro&&m)ro.unobserve(m);m=nm;if(ro&&m)ro.observe(m);}
if(!m){gl.style.width='0px';return;}
var r=m.getBoundingClientRect(),pad=W.innerWidth<=720?8:26,l=Math.max(0,r.left-pad),rr=Math.min(W.innerWidth,r.right+pad);gl.style.left=l+'px';gl.style.width=Math.max(0,rr-l)+'px';}
function queue(){if(!raf2)raf2=requestAnimationFrame(place);}
function later(){queue();setTimeout(queue,150);setTimeout(queue,700);}
later();W.addEventListener('resize',queue,{passive:true});W.addEventListener('hashchange',later);W.addEventListener('popstate',later);W.addEventListener('load',later);var pg=D.querySelector('.page');if(pg){if(ro)ro.observe(pg);pg.addEventListener('transitionend',queue);}
D.addEventListener('visibilitychange',queue);})();[].forEach.call(D.querySelectorAll('.top-actions'),function(bar){if(bar.querySelector('.glass-btn'))return;var b=D.createElement('button');b.type='button';b.className='iconbtn glass-btn';b.setAttribute('aria-label','لوح القراءة: إظهار أو إخفاء أو ضبط الشكل');b.setAttribute('aria-haspopup','dialog');b.title='لوح القراءة';b.innerHTML=GLASS_ICON;var th=bar.querySelector('[id$="themeBtn"]');bar.insertBefore(b,th||null);});glassApply(glassLevel());var pop=null,anchor=null;function close(){if(pop)pop.hidden=true;anchor=null;}
function build(){pop=D.createElement('div');pop.className='glass-pop';pop.setAttribute('role','dialog');pop.setAttribute('aria-label','لوح القراءة');pop.hidden=true;
pop.innerHTML='<div class="sh-top"><h2>لوح القراءة</h2><button type="button" class="sh-sw" role="switch" aria-label="إظهار لوح القراءة"><i></i></button></div><p>لوح هادئ يفصل الكلام عن الخلفية. أخفِه أو أعِده متى شئت.</p><div class="sh-kinds" role="group" aria-label="شكل اللوح"><button type="button" data-k="paper">ورق</button><button type="button" data-k="silk">حرير</button><button type="button" data-k="glass">زجاج</button></div><label class="gl-row"><span>الكثافة</span><input type="range" min="0" max="100" step="5" aria-label="كثافة اللوح"><output></output></label>';
D.body.appendChild(pop);var rg=pop.querySelector('input'),out=pop.querySelector('output'),sw=pop.querySelector('.sh-sw');
function paint(){var v=glassLevel(),s=sheet();rg.value=v;rg.style.setProperty('--p',v+'%');out.textContent=v;sw.setAttribute('aria-checked',String(s!=='off'));pop.classList.toggle('is-off',s==='off');[].forEach.call(pop.querySelectorAll('[data-k]'),function(x){x.setAttribute('aria-pressed',String(x.getAttribute('data-k')===s));});}
function put(s){lsSet('enc-sheet',s);if(s!=='off')lsSet('enc-sheet-last',s);glassApply();paint();}
rg.addEventListener('input',function(){lsSet('enc-sheet-d',rg.value);if(sheet()==='off')put(lsGet('enc-sheet-last')||'paper');glassApply();paint();});
pop.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if(b===sw)put(sheet()==='off'?(lsGet('enc-sheet-last')||'paper'):'off');else put(b.getAttribute('data-k'));});pop.__paint=paint;paint();}
D.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.glass-btn');if(b){if(!pop)build();if(!pop.hidden&&anchor===b)return close();anchor=b;pop.__paint();pop.hidden=false;var r=b.getBoundingClientRect(),w=Math.min(290,W.innerWidth-24);pop.style.top=(r.bottom+8)+'px';pop.style.left=Math.max(12,Math.min(W.innerWidth-w-12,r.left+r.width/2-w/2))+'px';return;}
if(pop&&!pop.hidden&&!e.target.closest('.glass-pop'))close();});D.addEventListener('keydown',function(e){if(e.key==='Escape')close();});W.addEventListener('scroll',function(){if(pop&&!pop.hidden)close();},{passive:true});}
function scrollbarInit(){if(LITE)return;var t=0;function bgs(on){[].forEach.call(D.querySelectorAll('.nature,.scn,.lx-lights'),function(e){e.classList.toggle('sc',!!on);});}W.addEventListener('scroll',function(){if(!t)bgs(1);else clearTimeout(t);t=setTimeout(function(){t=0;bgs(0);},700);},{passive:true});}
function roadmapBtn(){var bar=D.querySelector('.top-actions');if(!bar||D.getElementById('rmBtn'))return;var root=D.body.getAttribute('data-root')||'',a=D.createElement('a');a.id='rmBtn';a.className='rm-btn';a.href=W.ENC_BUNDLE?'#/ROADMAP.html':root+'ROADMAP.html';a.setAttribute('aria-label','خريطة الطريق: ترتيب الدراسة من البداية إلى النهاية');a.title='خريطة الطريق (Roadmap)';a.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8 18h6a3.5 3.5 0 0 0 0-7h-4a3.5 3.5 0 0 1 0-7h6"/></svg><span class="rm-lbl">Roadmap</span>';var chip=D.getElementById('progressChip');bar.insertBefore(a,chip||bar.firstChild);if((D.body.getAttribute('data-page')||'')==='ROADMAP.html')a.setAttribute('aria-current','page');}
function roadmapProgress(){if(W.ENC_ROAD)W.ENC_ROAD();if(W.ENC_LUX)W.ENC_LUX();}
W.ENC_RMPROG=roadmapProgress;function dlBtn(){if(W.ENC_BUNDLE)return;var old=D.getElementById('dlBtn');if((D.body.getAttribute('data-page')||'')!=='index.html'){if(old)old.remove();return;}
var head=D.querySelector('.page-head');if(!head||head.querySelector('#dlBtn'))return;var a=D.createElement('a');a.id='dlBtn';a.className='dl-btn';a.href=(D.body.getAttribute('data-root')||'')+'ROADMAP.html';a.setAttribute('aria-label','استعرض خريطة الطريق الكاملة للمنهج عبر 17 مجالًا');a.title='خريطة الطريق الكاملة (Roadmap)';a.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8 18h6a3.5 3.5 0 0 0 0-7h-4a3.5 3.5 0 0 1 0-7h6"/></svg><span class="dl-txt"><span class="dl-lbl">خريطة الطريق الكاملة</span><small class="dl-sub">17 مسارًا · 192 درسًا · تتبّع التقدّم</small></span>';head.classList.add('has-dl');var sub=head.querySelector('.sub');head.insertBefore(a,sub?sub.nextSibling:head.firstChild);}
W.ENC_DL=dlBtn;function roadmapInit(){dlBtn();roadmapBtn();roadmapProgress();if(W.ENC_BUNDLE)W.addEventListener('hashchange',function(){setTimeout(roadmapProgress,60);});W.addEventListener('storage',roadmapProgress);D.addEventListener('click',function(){setTimeout(roadmapProgress,80);},true);}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',roadmapInit);else roadmapInit();var NO_COLOR=/language-(console|text|http|markdown|diff)\b/;function sigTok(sp,i,dir){for(var j=i+dir;j>=0&&j<sp.length;j+=dir){var c=sp[j].className;if(c!=='t-w')return sp[j];if(sp[j].textContent.indexOf('\n')!==-1)return null;}return null;}
function colorCode(code){if(!code||code.__vc||NO_COLOR.test(code.className))return;code.__vc=1;var sp=code.children,DECL=/^(var|let|const|val|auto|final|int|string|bool|double|float|decimal|long|char|object|dynamic)$/;for(var i=0;i<sp.length;i++){var s=sp[i],cl=s.className;if(cl!=='t-n'&&cl!=='t-nx'&&cl!=='t-nv'&&cl!=='t-bp')continue;var tx=s.textContent;if(!tx||!/^[$@_A-Za-z]/.test(tx))continue;var pv=sigTok(sp,i,-1),nx=sigTok(sp,i,1),pt=pv?pv.textContent:'',nt=nx?nx.textContent:'',k='';if(cl==='t-bp')k='';else if(pt==='.'||pt==='?.')k=nt.charAt(0)==='('?'v-fn':'v-prop';else if(pt==='new')k='v-type';else if(nt.charAt(0)==='(')k='v-fn';else if(/^[A-Z][A-Z0-9_]{2,}$/.test(tx))k='v-const';else if(/^[A-Z]/.test(tx))k='v-type';else if(tx.charAt(0)==='_')k='v-field';else{k='v-var';var pc=pv?pv.className:'';if(DECL.test(pt)||pc==='t-kt'||pc==='t-kd'||(pv&&/\bv-type\b/.test(pc)&&/^(=|;|,|\)|:|in)$/.test(nt))||nt==='='||nt===':=')k+=' v-decl';}
if(k){s.className=cl+' '+k;if(/v-(var|field|prop|fn)/.test(k))s.setAttribute('data-v',tx);}}}
function codeColorInit(){if(!('IntersectionObserver'in W))return;var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){colorCode(e.target.querySelector('code'));io.unobserve(e.target);}});},{rootMargin:'700px 0px'});function scan(){[].forEach.call(D.querySelectorAll(W.ENC_BUNDLE?'.b-page:not([hidden]) pre':'pre'),function(p){if(!p.__vo){p.__vo=1;io.observe(p);}});}
W.ENC_CODESCAN=scan;scan();if(W.ENC_BUNDLE)W.addEventListener('hashchange',function(){setTimeout(scan,80);});var last=null;D.addEventListener('pointerover',function(e){var v=e.target.closest&&e.target.closest('pre [data-v]');if(last){[].forEach.call(last.querySelectorAll('.v-hl'),function(n){n.classList.remove('v-hl');});last=null;}
if(!v)return;var pre=v.closest('pre'),name=v.getAttribute('data-v');last=pre;[].forEach.call(pre.querySelectorAll('[data-v]'),function(n){if(n.getAttribute('data-v')===name)n.classList.add('v-hl');});},{passive:true});}
var FXS=(function(){var MP='M0,-1L.16,-.68L.4,-.8L.34,-.4L.7,-.52L.58,-.18L.96,.02L.56,.16L.66,.44L.28,.34L.1,.58L.06,.74L-.06,.74L-.1,.58L-.28,.34L-.66,.44L-.56,.16L-.96,.02L-.58,-.18L-.7,-.52L-.34,-.4L-.4,-.8L-.16,-.68Z';function sv(vb,b){return'<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+vb+'">'+b+'</svg>';}
function star(c){return sv('0 0 24 24','<path d="M12 0Q13.4 10.6 24 12Q13.4 13.4 12 24Q10.6 13.4 0 12Q10.6 10.6 12 0Z" fill="'+c+'"/>');}
function maple(a,b){return sv('-1.2 -1.2 2.4 2.4','<path d="'+MP+'" fill="'+a+'" stroke="'+b+'" stroke-width=".07"/><path d="M0 .74V-.8M0 .5L.6-.4M0 .5L-.6-.4" stroke="'+b+'" stroke-width=".05" fill="none"/>');}
function petal(a,b){return sv('0 0 24 36','<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient></defs><path d="M12 1C25 8 24 28 12 35C0 28 -1 8 12 1Z" fill="url(#g)"/>');}
return{starG:star('#FFE9A6'),starY:star('#E8BE62'),starW:star('#FFFFFF'),dia:sv('0 0 24 24','<path d="M12 1L22 12L12 23L2 12Z" fill="#E8BE62" stroke="#FFF3C4" stroke-width="1.4"/><path d="M12 6L17 12L12 18L7 12Z" fill="#000"/>'),bean:sv('0 0 24 24','<ellipse cx="12" cy="12" rx="6.6" ry="10" fill="#6B3F24" stroke="#F0C98C" stroke-width="1.2"/><path d="M11.6 3.4C7.6 8.6 15.4 15.4 12.4 20.6" fill="none" stroke="#F0C98C" stroke-width="1.6" stroke-linecap="round"/>'),ember:sv('0 0 24 24','<circle cx="12" cy="12" r="5" fill="#FFB458"/><circle cx="12" cy="12" r="9" fill="#F08A3C" fill-opacity=".35"/><circle cx="12" cy="12" r="2.4" fill="#FFF1C2"/>'),mapleA:maple('#7FB35A','#10200F'),mapleB:maple('#C9A84A','#3A2A10'),mapleC:maple('#4F7B3C','#0C170B'),petalA:petal('#FFC4E4','#C24E98'),petalB:petal('#F49DCD','#7A2358'),drop:sv('0 0 24 24','<path d="M12 1C12 1 4 11 4 16A8 8 0 0 0 20 16C20 11 12 1 12 1Z" fill="#F6C6E2" fill-opacity=".85" stroke="#fff" stroke-width="1.2"/><ellipse cx="9" cy="15" rx="1.8" ry="3.2" fill="#fff" transform="rotate(18 9 15)"/>')};})();var FXC={jet:{n:9,ring:'232,190,98',set:['starG','starW','dia','starY','starG'],size:[10,20],dist:[34,86],grav:0,spin:160,dur:[620,980]},pine:{n:7,ring:'171,214,124',set:['mapleA','mapleB','mapleC','mapleA'],size:[16,28],dist:[30,70],grav:64,spin:300,dur:[900,1300]},plum:{n:9,ring:'244,157,205',set:['petalA','petalB','drop','petalA','starW'],size:[11,22],dist:[30,80],grav:40,spin:220,dur:[800,1200]}};var FXU={};function fxUrl(k){return FXU[k]||(FXU[k]='url("data:image/svg+xml,'+encodeURIComponent(FXS[k])+'")');}
document.addEventListener('pointerdown',function(e){var th=document.documentElement.getAttribute('data-theme'),C=FXC[th];if(!C||!document.body.animate)return;if(W.matchMedia&&W.matchMedia('(prefers-reduced-motion:reduce)').matches)return;if(document.querySelectorAll('.enc-fx').length>40)return;var R=Math.random,n=W.innerWidth<900?Math.max(5,C.n-2):C.n,i,el,ang,dist,sz,dx,dy,d,sp;function mk(w,cls){var x=document.createElement('span');x.className='enc-fx';x.setAttribute('aria-hidden','true');x.style.cssText='position:fixed;pointer-events:none;z-index:9999;left:'+e.clientX+'px;top:'+e.clientY+'px;width:'+w+'px;height:'+w+'px;margin:'+(-w/2)+'px 0 0 '+(-w/2)+'px;will-change:transform,opacity;'+(cls||'');document.body.appendChild(x);return x;}
el=mk(26,'border-radius:50%;border:1.5px solid rgba('+C.ring+',.85);box-shadow:0 0 14px rgba('+C.ring+',.55),inset 0 0 8px rgba('+C.ring+',.3)');el.animate([{transform:'scale(.2)',opacity:.95},{transform:'scale(2.9)',opacity:0}],{duration:620,easing:'cubic-bezier(.2,.7,.3,1)'}).onfinish=function(){this.effect.target.remove();};for(i=0;i<n;i++){ang=(i/n)*6.2832+R()*.6;dist=C.dist[0]+R()*(C.dist[1]-C.dist[0]);sz=C.size[0]+R()*(C.size[1]-C.size[0]);dx=Math.cos(ang)*dist;dy=Math.sin(ang)*dist-8;d=C.dur[0]+R()*(C.dur[1]-C.dur[0]);sp=(R()-.5)*C.spin*2;el=mk(sz,'background:'+fxUrl(C.set[i%C.set.length])+' center/contain no-repeat;filter:drop-shadow(0 0 4px rgba('+C.ring+',.55))');el.animate([{transform:'translate(0,0) rotate(0deg) scale(.2)',opacity:1},{transform:'translate('+dx+'px,'+dy+'px) rotate('+sp*.5+'deg) scale(1)',opacity:1,offset:.42},{transform:'translate('+dx*1.18+'px,'+(dy+C.grav)+'px) rotate('+sp+'deg) scale(.65)',opacity:0}],{duration:d,easing:'cubic-bezier(.2,.75,.3,1)'}).onfinish=function(){this.effect.target.remove();};}
if(W.ENC_SND&&W.ENC_SND.tap)W.ENC_SND.tap(th);},true);document.addEventListener('visibilitychange',function(){document.documentElement.classList.toggle('anim-paused',document.hidden);});var Snd=(function(){var AC=W.AudioContext||W.webkitAudioContext,ac=null,master=null,comp=null,G={},mode='dark',on=false,timer=0,vol=parseFloat(lsGet('enc-vol3'));if(isNaN(vol))vol=.03;function gOf(v){return v<=0?0:.42*Math.pow(v/.14,.9);}
function R(a,b){return a+Math.random()*(b-a);}
function noiseBuf(c,sec){var n=Math.floor(c.sampleRate*sec),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0),b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0;for(var i=0;i<n;i++){var w=Math.random()*2-1;b0=.99886*b0+w*.0555179;b1=.99332*b1+w*.0750759;b2=.969*b2+w*.153852;b3=.8665*b3+w*.3104856;b4=.55*b4+w*.5329522;b5=-.7616*b5-w*.016898;d[i]=(b0+b1+b2+b3+b4+b5+b6+w*.5362)*.11;b6=w*.115926;}
return b;}
function bq(c,type,f,q){var n=c.createBiquadFilter();n.type=type;n.frequency.value=f;if(q)n.Q.value=q;return n;}
function gain(c,v){var g=c.createGain();g.gain.value=v;return g;}
function chain(a){for(var i=0;i<a.length-1;i++)a[i].connect(a[i+1]);}
function mkEcho(c,dest,time,fb,wet,lp){var inp=gain(c,1),d=c.createDelay(2),f=gain(c,fb),l=bq(c,'lowpass',lp||2600),w=gain(c,wet);d.delayTime.value=time;inp.connect(d);d.connect(l);l.connect(f);f.connect(d);l.connect(w);w.connect(dest);return inp;}
function panner(c){if(!c.createStereoPanner)return gain(c,1);var p=c.createStereoPanner();p.pan.value=R(-.8,.8);return p;}
var nightRaw=null,nightDur=0,nightStartAt=0;function nightB64(cb){if(W.ENC_NIGHT_MP3)return cb(W.ENC_NIGHT_MP3);var tag=D.getElementById('enc-night-audio');if(tag)return cb(W.ENC_NIGHT_MP3=tag.textContent.trim());var s=D.createElement('script');s.src=(D.body.getAttribute('data-root')||'')+'assets/js/night-audio.js';s.onload=function(){cb(W.ENC_NIGHT_MP3);};s.onerror=function(){cb(null);};D.head.appendChild(s);}
function loadNightLoop(c,bus){if(!bus||!c.decodeAudioData)return;nightB64(function(b64){if(!b64)return;var bin=atob(b64),n=bin.length,u=new Uint8Array(n),i;for(i=0;i<n;i++)u[i]=bin.charCodeAt(i);c.decodeAudioData(u.buffer,function(buf){var s=c.createBufferSource();s.buffer=buf;s.loop=true;s.connect(bus);var off=0;try{off=parseFloat(sessionStorage.getItem('enc-night-off')||'0')%buf.duration;}catch(e){}nightDur=buf.duration;nightStartAt=c.currentTime-off;s.start(0,off);},function(){});});}
function build(c,kind,dest){var mix=gain(c,0);mix.connect(dest);var buf=c.__nb||(c.__nb=noiseBuf(c,6)),srcs=[],g,nbus=null,send=null;function loop(off){var s=c.createBufferSource();s.buffer=buf;s.loop=true;s.start(0,off);srcs.push(s);return s;}
function lfo(f,depth,param){var o=c.createOscillator(),gg=gain(c,depth);o.frequency.value=f;o.connect(gg);gg.connect(param);o.start();srcs.push(o);}
var now=c.currentTime;if(kind==='dark'){g=gain(c,.50);chain([loop(0),bq(c,'highpass',700),bq(c,'lowpass',9000),g,mix]);lfo(.06,.07,g.gain);chain([loop(2.3),bq(c,'bandpass',2400,.7),gain(c,.20),mix]);g=gain(c,.30);chain([loop(4.1),bq(c,'lowpass',420),g,mix]);lfo(.04,.05,g.gain);}else if(kind==='sea'){g=gain(c,.20);chain([loop(0),bq(c,'lowpass',240),g,mix]);lfo(.05,.06,g.gain);g=gain(c,.055);chain([loop(2.6),bq(c,'bandpass',900,.5),g,mix]);lfo(.083,.035,g.gain);chain([loop(4.4),bq(c,'highpass',3800),gain(c,.008),mix]);}else if(kind==='fount'){var fb=bq(c,'bandpass',2500,.5);g=gain(c,.05);chain([loop(0),fb,g,mix]);lfo(.21,500,fb.frequency);lfo(.63,.012,g.gain);g=gain(c,.075);chain([loop(2.2),bq(c,'bandpass',820,.7),g,mix]);lfo(1.3,.018,g.gain);lfo(.09,.02,g.gain);chain([loop(4.7),bq(c,'lowpass',260),gain(c,.09),mix]);}else if(kind==='sand'){var sb=bq(c,'bandpass',420,.7);g=gain(c,.30);chain([loop(0),sb,g,mix]);lfo(.05,170,sb.frequency);lfo(.037,.13,g.gain);g=gain(c,.03);chain([loop(3.1),bq(c,'bandpass',2600,.8),g,mix]);lfo(.06,.02,g.gain);}else if(kind==='night'){nbus=gain(c,1.0);nbus.connect(mix);}else if(kind==='jet'){var jb=bq(c,'bandpass',650,.6);g=gain(c,.13);chain([loop(0),bq(c,'lowpass',200),g,mix]);lfo(.05,.05,g.gain);g=gain(c,.04);chain([loop(2.1),jb,g,mix]);lfo(.06,180,jb.frequency);lfo(.04,.025,g.gain);chain([loop(3.7),bq(c,'bandpass',4200,1.1),gain(c,.010),mix]);}else if(kind==='cocoa'){send=mkEcho(c,mix,.09,.26,.3,3000);g=gain(c,.30);chain([loop(0),bq(c,'lowpass',170),g,mix]);lfo(.07,.08,g.gain);var flb=bq(c,'bandpass',620,.8);g=gain(c,.10);chain([loop(3.3),flb,g,mix]);lfo(.31,180,flb.frequency);lfo(.5,.05,g.gain);chain([loop(1.2),bq(c,'highpass',3000),gain(c,.02),mix]);}else if(kind==='plum'){send=mkEcho(c,mix,.42,.48,.62,3600);var pw=bq(c,'bandpass',360,.8);g=gain(c,.20);chain([loop(0),pw,g,mix]);lfo(.05,140,pw.frequency);lfo(.04,.09,g.gain);chain([loop(1.9),bq(c,'lowpass',230),gain(c,.08),mix]);var rg=gain(c,.05);chain([loop(5.2),bq(c,'highpass',3500),rg,mix]);lfo(.08,.02,rg.gain);chain([loop(6.1),bq(c,'bandpass',1400,.6),gain(c,.03),mix]);}else if(kind==='pine'){send=mkEcho(c,mix,.31,.3,.32,2400);var wb=bq(c,'bandpass',420,.7);g=gain(c,.34);chain([loop(0),wb,g,mix]);lfo(.045,170,wb.frequency);lfo(.07,.14,g.gain);chain([loop(1.4),bq(c,'bandpass',2600,.7),gain(c,.05),mix]);var bk=bq(c,'bandpass',1700,2.2),bg=gain(c,.05);chain([loop(4.4),bk,bg,mix]);lfo(5.3,.025,bg.gain);lfo(.2,500,bk.frequency);var bk2=bq(c,'bandpass',3100,2.6),bg2=gain(c,.03);chain([loop(2.9),bk2,bg2,mix]);lfo(8.1,.018,bg2.gain);lfo(.13,700,bk2.frequency);}else{var bp=bq(c,'bandpass',520,.7);g=gain(c,.40);chain([loop(0),bp,g,mix]);lfo(.09,230,bp.frequency);lfo(.06,.18,g.gain);g=gain(c,.10);chain([loop(1.7),bq(c,'highpass',2600),bq(c,'lowpass',7500),g,mix]);lfo(.11,.06,g.gain);chain([loop(3.9),bq(c,'lowpass',260),gain(c,.12),mix]);}
return{kind:kind,mix:mix,buf:buf,srcs:srcs,bus:nbus,send:send,t:{a:now+.2,b:now+(kind==='light'?R(1.5,5):kind==='night'?R(10,22):R(5,11))}};}
function env(c,node,t0,peak,atk,dur){var p=node.gain;p.setValueAtTime(0.0001,t0);p.linearRampToValueAtTime(peak,t0+atk);p.exponentialRampToValueAtTime(0.0001,t0+dur);}
function thunder(c,g,s0,k){var len=R(6,9.5)*(k<1?.75:1),pk=R(1.2,1.55)*k,dir=Math.random()<.5?-1:1,pan=c.createStereoPanner?c.createStereoPanner():gain(c,1);if(pan.pan){pan.pan.setValueAtTime(dir*R(.15,.6),s0);pan.pan.linearRampToValueAtTime(-dir*R(.15,.6),s0+len);}
function layer(freqFrom,freqTo,type,q,amp,off){var s=c.createBufferSource(),f=bq(c,type,freqFrom,q),e=gain(c,0),a=e.gain;s.buffer=g.buf;s.loop=true;f.frequency.setValueAtTime(freqFrom,s0);f.frequency.exponentialRampToValueAtTime(freqTo,s0+len);a.setValueAtTime(0.0001,s0);a.linearRampToValueAtTime(amp,s0+R(.5,1.1));a.linearRampToValueAtTime(amp*.35,s0+len*.3);a.linearRampToValueAtTime(amp*.85,s0+len*.45);a.linearRampToValueAtTime(amp*.3,s0+len*.65);a.linearRampToValueAtTime(amp*.5,s0+len*.75);a.exponentialRampToValueAtTime(0.0001,s0+len);chain([s,f,e,pan]);s.start(s0,off);s.stop(s0+len+.2);}
pan.connect(g.mix);layer(R(900,1300),150,'lowpass',.7,pk,R(0,3));layer(R(380,520),240,'bandpass',.9,pk*.75,R(3,5));}
function bellAt(c,g,t,f,amp,dur){var pn=panner(c);[[1,1],[2.76,.28],[5.4,.1],[8.9,.04]].forEach(function(pt){var o=c.createOscillator(),e=gain(c,0);o.type='sine';o.frequency.value=f*pt[0];env(c,e,t,amp*pt[1],.004,dur/(pt[0]>2?pt[0]*.5:1));chain([o,e,pn]);o.start(t);o.stop(t+dur+.1);});pn.connect(g.mix);if(g.send)pn.connect(g.send);}
function plinkAt(c,g,t,f,amp){var o=c.createOscillator(),e=gain(c,0),pn=panner(c);o.type='sine';o.frequency.setValueAtTime(f*.78,t);o.frequency.exponentialRampToValueAtTime(f*1.25,t+.05);env(c,e,t,amp,.003,.42);chain([o,e,pn]);pn.connect(g.mix);if(g.send)pn.connect(g.send);o.start(t);o.stop(t+.5);}
function dripAt(c,g,t){var s5=c.createBufferSource(),e5=gain(c,0),d5=R(.02,.05),pn=panner(c);s5.buffer=g.buf;env(c,e5,t,R(.08,.2),.002,d5);chain([s5,bq(c,'bandpass',R(700,2600),1.1),e5,pn,g.mix]);if(g.send)pn.connect(g.send);s5.start(t,R(0,5),d5+.03);}
function snapAt(c,g,t,big){var s4=c.createBufferSource(),e4=gain(c,0),f4=bq(c,'bandpass',R(1200,4800),1.2),d4=R(.006,.03),pn=panner(c);s4.buffer=g.buf;env(c,e4,t,R(.08,.34)*(big?1.4:1),.003,d4);chain([s4,f4,e4,pn,g.mix]);if(g.send&&Math.random()<.35)pn.connect(g.send);s4.start(t,R(0,5),d4+.03);if(Math.random()<(big?.6:.26)){var o=c.createOscillator(),e=gain(c,0);o.type='sine';o.frequency.setValueAtTime(R(260,520),t);o.frequency.exponentialRampToValueAtTime(70,t+.07);env(c,e,t,R(.1,.22),.002,.09);chain([o,e,pn]);o.start(t);o.stop(t+.12);}}
function schedule(c,g,until){var now=c.currentTime,t=g.t,i;if(t.a<now)t.a=now+R(.05,.4);if(g.kind==='dark'){while(t.a<until){var o=c.createOscillator(),e=gain(c,0),p=panner(c),f=R(1500,4200);o.type='sine';o.frequency.setValueAtTime(f,t.a);o.frequency.exponentialRampToValueAtTime(f*.6,t.a+.03);env(c,e,t.a,R(.015,.05),.004,.035);chain([o,e,p,g.mix]);o.start(t.a);o.stop(t.a+.06);t.a+=R(.05,.24);}
if(t.b<now)t.b=now+R(6,14);while(t.b<until){thunder(c,g,t.b,1);if(Math.random()<.4)thunder(c,g,t.b+R(2.4,4),.55);t.b+=R(18,40);}}else if(g.kind==='cocoa'){while(t.a<until){var bn=Math.random()<.35?Math.floor(R(3,8)):1,tt=t.a;for(i=0;i<bn;i++){snapAt(c,g,tt,false);tt+=R(.012,.06);}
t.a=tt+R(.08,1.1);}
if(t.b<now)t.b=now+R(4,9);while(t.b<until){var s8=c.createBufferSource(),e8=gain(c,0);s8.buffer=g.buf;env(c,e8,t.b,R(.2,.34),.02,.55);chain([s8,bq(c,'lowpass',150),e8,g.mix]);s8.start(t.b,R(0,5),.7);for(i=0;i<9;i++)snapAt(c,g,t.b+.05+i*R(.03,.1),true);t.b+=R(9,22);}}else if(g.kind==='sea'){while(t.a<until){var wv=R(.75,1.1),wp=panner(c),wl=R(6.5,9);[[bq(c,'lowpass',620),.42*wv,2.6,0],[bq(c,'bandpass',1500,.5),.15*wv,3,.5],[bq(c,'highpass',3600),.05*wv,3.2,1.2]].forEach(function(q){var s=c.createBufferSource(),e=gain(c,0);s.buffer=g.buf;s.loop=true;env(c,e,t.a+q[3],q[1],q[2],wl);chain([s,q[0],e,wp]);s.start(t.a+q[3],R(0,5));s.stop(t.a+q[3]+wl+.1);});wp.connect(g.mix);t.a+=R(6,9.5);}}else if(g.kind==='fount'){while(t.a<until){dripAt(c,g,t.a);t.a+=R(.12,.75);}}else if(g.kind==='sand'){while(t.a<until){var sg=c.createBufferSource(),sx=gain(c,0),sl=R(4,7);sg.buffer=g.buf;sg.loop=true;env(c,sx,t.a,R(.12,.24),sl*.45,sl);chain([sg,bq(c,'bandpass',R(300,760),.9),sx,panner(c),g.mix]);sg.start(t.a,R(0,5));sg.stop(t.a+sl+.1);t.a+=R(5,11);}}else if(g.kind==='plum'){while(t.a<until){var pf=R(620,1900),cl=Math.random()<.3?2+Math.floor(R(0,2)):1;for(i=0;i<cl;i++)dripAt(c,g,t.a+i*R(.18,.4));t.a+=R(1.0,4.2);}
if(t.b<now)t.b=now+R(3,7);while(t.b<until){var s6=c.createBufferSource(),e6=gain(c,0);s6.buffer=g.buf;env(c,e6,t.b,R(.10,.2),1.6,2.8);chain([s6,bq(c,'bandpass',R(300,520),.8),e6,panner(c),g.mix]);s6.start(t.b,R(0,5),4.6);t.b+=R(6,12);}}else if(g.kind==='jet'){if(t.a<now)t.a=now+R(.2,1);while(t.a<until){var sj=c.createBufferSource(),ej=gain(c,0),dj=R(.05,.22);sj.buffer=g.buf;env(c,ej,t.a,R(.02,.06),.012,dj);chain([sj,bq(c,'bandpass',R(500,1700),.7),ej,panner(c),g.mix]);sj.start(t.a,R(0,5),dj+.05);t.a+=R(.35,2.4);}
if(t.b<now)t.b=now+R(3,8);while(t.b<until){var s7=c.createBufferSource(),e7=gain(c,0);s7.buffer=g.buf;env(c,e7,t.b,R(.05,.11),1.8,3.2);chain([s7,bq(c,'bandpass',R(2400,3600),1.1),e7,panner(c),g.mix]);s7.start(t.b,R(0,5),5.2);t.b+=R(6,13);}}else if(g.kind==='pine'){while(t.a<until){var s9=c.createBufferSource(),e9=gain(c,0);s9.buffer=g.buf;env(c,e9,t.a,R(.12,.26),1.8,3.4);chain([s9,bq(c,'bandpass',R(260,560),.8),e9,panner(c),g.mix]);s9.start(t.a,R(0,5),5);var rs=c.createBufferSource(),re=gain(c,0);rs.buffer=g.buf;env(c,re,t.a+R(.5,2),R(.05,.11),.1,R(.4,.9));chain([rs,bq(c,'bandpass',R(2000,4200),1),re,panner(c),g.mix]);rs.start(t.a,R(0,4),1.3);t.a+=R(3,8);}
while(t.b<until){var kd=Math.random(),pn2=panner(c),t0=t.b,ii,o2,e2,f0;if(kd<.5){f0=R(1700,2600);for(ii=0,i=Math.floor(R(3,5));ii<i;ii++){o2=c.createOscillator();e2=gain(c,0);o2.type='sine';var tn=t0+ii*R(.2,.3);o2.frequency.setValueAtTime(f0*(1+ii*.1),tn);o2.frequency.exponentialRampToValueAtTime(f0*R(.8,1.3),tn+.16);env(c,e2,tn,R(.05,.1),.02,.24);chain([o2,e2,pn2]);o2.start(tn);o2.stop(tn+.3);}}
else if(kd<.8){f0=R(400,500);for(ii=0;ii<3;ii++){o2=c.createOscillator();e2=gain(c,0);o2.type='sine';var tc=t0+ii*.5+(ii?.1:0);o2.frequency.setValueAtTime(f0,tc);o2.frequency.linearRampToValueAtTime(f0*.92,tc+.3);env(c,e2,tc,.09,.06,.38);chain([o2,e2,bq(c,'lowpass',900),pn2]);o2.start(tc);o2.stop(tc+.45);}}
else{for(ii=0,i=Math.floor(R(7,12));ii<i;ii++){var sw2=c.createBufferSource(),ew=gain(c,0),tw2=t0+ii*.07;sw2.buffer=g.buf;env(c,ew,tw2,R(.1,.16),.002,.02);chain([sw2,bq(c,'bandpass',2200,1.4),ew,pn2]);sw2.start(tw2,R(0,5),.04);}}
pn2.connect(g.mix);if(g.send)pn2.connect(g.send);t.b+=R(4,10);}}else if(g.kind==='night'){if(t.b<now)t.b=now+R(8,20);while(t.b<until){var ow=c.createOscillator(),oe=gain(c,0),ol=bq(c,'lowpass',900),op=panner(c),of0=R(330,410),ot=t.b,oa=R(.16,.26);ow.type='triangle';ow.frequency.setValueAtTime(of0,ot);ow.frequency.linearRampToValueAtTime(of0*.93,ot+.42);ow.frequency.setValueAtTime(of0*.9,ot+.75);ow.frequency.linearRampToValueAtTime(of0*.8,ot+1.35);oe.gain.setValueAtTime(0.0001,ot);oe.gain.linearRampToValueAtTime(oa,ot+.12);oe.gain.exponentialRampToValueAtTime(0.0001,ot+.5);oe.gain.setValueAtTime(0.0001,ot+.75);oe.gain.linearRampToValueAtTime(oa*.9,ot+.9);oe.gain.exponentialRampToValueAtTime(0.0001,ot+1.45);chain([ow,oe,ol,op,g.mix]);ow.start(ot);ow.stop(ot+1.6);t.b+=R(18,40);}}else{while(t.a<until){var s3=c.createBufferSource(),e3=gain(c,0),f3=bq(c,'bandpass',R(3200,6500),1.1),d=R(.25,.75);s3.buffer=g.buf;env(c,e3,t.a,R(.10,.24),.06,d);chain([s3,f3,e3,panner(c),g.mix]);s3.start(t.a,R(0,4),d+.05);t.a+=R(.7,3.2);}
while(t.b<until){var kd=Math.random(),pn=panner(c),t0=t.b,amp=R(.06,.13),tt,oo,ee,n=0;if(kd<.4){n=Math.floor(R(3,6));var base=R(2800,4200);for(i=0;i<n;i++){tt=t0+i*R(.13,.19);oo=c.createOscillator();ee=gain(c,0);oo.type='sine';oo.frequency.setValueAtTime(base*(1+i*.02),tt);oo.frequency.exponentialRampToValueAtTime(base*R(1.15,1.5),tt+.08);env(c,ee,tt,amp,.012,.12);chain([oo,ee,pn,g.mix]);oo.start(tt);oo.stop(tt+.14);}}else if(kd<.75){var car=c.createOscillator(),md=c.createOscillator(),mg=gain(c,R(350,700)),ev=gain(c,0),dur=R(.5,.9);car.type='sine';car.frequency.value=R(3200,4600);md.frequency.value=R(18,30);md.connect(mg);mg.connect(car.frequency);env(c,ev,t0,amp*.9,.08,dur);chain([car,ev,pn,g.mix]);car.start(t0);md.start(t0);car.stop(t0+dur+.05);md.stop(t0+dur+.05);}else{for(i=0;i<2;i++){tt=t0+i*.32;oo=c.createOscillator();ee=gain(c,0);oo.type='sine';var f0=i?R(2500,2800):R(3300,3700);oo.frequency.setValueAtTime(f0,tt);oo.frequency.linearRampToValueAtTime(i?f0*1.18:f0*.78,tt+.26);env(c,ee,tt,amp,.05,.28);chain([oo,ee,pn,g.mix]);oo.start(tt);oo.stop(tt+.3);}}
t.b+=R(3.5,9);}}}
function ensure(){if(ac||!AC)return ac;ac=new AC();master=gain(ac,gOf(vol));comp=ac.createDynamicsCompressor();comp.threshold.value=-20;comp.ratio.value=4;master.connect(comp);comp.connect(ac.destination);G.light=build(ac,'light',master);G.dark=build(ac,'dark',master);G.night=build(ac,'night',master);G.jet=build(ac,'jet',master);G.cocoa=build(ac,'cocoa',master);G.pine=build(ac,'pine',master);G.plum=build(ac,'plum',master);G.sea=build(ac,'sea',master);G.sand=build(ac,'sand',master);G.fount=build(ac,'fount',master);return ac;}
var rampT=0;function mixes(sec,sw){if(!ac)return;clearInterval(rampT);var ks=['light','dark','night','jet','cocoa','pine','plum','sea','sand','fount'],LV={fount:1.25,sea:1.35,sand:1.2,light:2.2,dark:1,night:.8,jet:.95,cocoa:1.15,pine:1.5,plum:1.05},from={},to={},t0=performance.now(),ms=Math.max(50,sec*1000);ks.forEach(function(k){from[k]=G[k].mix.gain.value;to[k]=on&&k===mode?LV[k]:0;});function step(){var x=Math.min(1,(performance.now()-t0)/ms),now=ac.currentTime;ks.forEach(function(k){var f=from[k],t=to[k],v,p;if(sw){if(t<f){p=Math.min(1,x/.5);v=t+(f-t)*Math.pow(Math.cos(p*Math.PI/2),1.5);}
else{p=Math.max(0,Math.min(1,(x-.3)/.7));v=f+(t-f)*Math.pow(Math.sin(p*Math.PI/2),1.5);}}else v=t>=f?f+(t-f)*Math.sin(x*Math.PI/2):t+(f-t)*Math.cos(x*Math.PI/2);var g=G[k].mix.gain;g.cancelScheduledValues(now);g.setTargetAtTime(v,now,.04);});if(x>=1)clearInterval(rampT);}
step();rampT=setInterval(step,40);}
function tick(){if(!ac||!on||!G[mode])return;schedule(ac,G[mode],ac.currentTime+8);try{sessionStorage.setItem('enc-snd-t',String(Date.now()));if(nightDur)sessionStorage.setItem('enc-night-off',String((ac.currentTime-nightStartAt)%nightDur));}catch(e){}}
function nk(m){return m==='noir'?'pine':m==='andalus'?'fount':m!=='normal'?m:({mount:'pine',desert:'sand'})[W.ENC_SCENE?W.ENC_SCENE():(lsGet('enc-scene')||'')]||'sea';}
var api={scene:function(){api.setMode(H.getAttribute('data-theme')||'dark');},wants:function(){return lsGet('enc-snd2')!=='off';},vol:function(){return vol;},setOn:function(v){lsSet('enc-snd2',v?'on':'off');on=v;var back=0;try{back=Date.now()-parseInt(sessionStorage.getItem('enc-snd-t')||'0',10)<600000;}catch(e){}
if(v){if(!ensure())return;ac.resume();mixes(back?.35:1.8);tick();clearInterval(timer);timer=setInterval(tick,3000);}
else{clearInterval(timer);if(ac){mixes(.6);setTimeout(function(){if(!on&&ac)ac.suspend();},1100);}}},setMode:function(m){m=nk(m);if(m===mode)return;mode=m;if(ac&&on){mixes(2.2,true);tick();}},dip:function(){if(ac&&on){try{sessionStorage.setItem('enc-snd-t',String(Date.now()));if(nightDur)sessionStorage.setItem('enc-night-off',String((ac.currentTime-nightStartAt)%nightDur));master.gain.cancelScheduledValues(ac.currentTime);master.gain.setTargetAtTime(0,ac.currentTime,.045);}catch(e){}}},restore:function(){if(ac&&on){try{master.gain.cancelScheduledValues(ac.currentTime);master.gain.setTargetAtTime(gOf(vol),ac.currentTime,.15);}catch(e){}}},state:function(){return ac?ac.state:'none';},setVol:function(v){v=Math.max(0,Math.min(1,v));vol=v;lsSet('enc-vol3',String(v));if(master){var n=ac.currentTime;master.gain.cancelScheduledValues(n);master.gain.setTargetAtTime(gOf(v),n,.04);}},tap:function(m){if(!ac||!on||!master||ac.state!=='running')return;var c=ac,t=c.currentTime;function one(f,amp,dur,type,glide){var o=c.createOscillator(),e=gain(c,0);o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(glide)o.frequency.exponentialRampToValueAtTime(f*glide,t+dur*.6);env(c,e,t,amp,.003,dur);chain([o,e,master]);o.start(t);o.stop(t+dur+.05);}
function ns(fq,amp,dur){var G0=G[m];if(!G0)return;var s=c.createBufferSource(),e=gain(c,0);s.buffer=G0.buf;env(c,e,t,amp,.003,dur);chain([s,bq(c,'bandpass',fq,1.2),e,master]);s.start(t,R(0,5),dur+.02);}
if(m==='jet'){ns(1500,.3,.1);ns(700,.2,.14);}
else if(m==='cocoa'){one(210,.34,.1,'triangle',.5);ns(2400,.35,.05);}
else if(m==='pine'){ns(4200,.3,.16);ns(2600,.2,.1);}
else if(m==='plum'){ns(1500,.3,.05);ns(900,.2,.09);}},_tap:function(){if(!ac)return null;var an=ac.createAnalyser();an.fftSize=2048;comp.connect(an);return an;},_build:build,_schedule:schedule};mode=(function(){var _t=H.getAttribute('data-theme');return nk(['dark','light','cocoa','normal','andalus','noir'].indexOf(_t)>=0?_t:'dark');})();W.addEventListener('pagehide',function(){api.dip();});W.addEventListener('pageshow',function(e){if(e.persisted)api.restore();});D.addEventListener('visibilitychange',function(){if(!ac)return;if(D.hidden)ac.suspend();else if(on)ac.resume();});W.ENC_SND=api;return api;})();
function boot(){var go=function(){init();};if(W.requestIdleCallback)W.requestIdleCallback(go,{timeout:1500});else setTimeout(go,250);}
function init(){var steps=[function(){build();dock();},function(){wireInteractions();refresh();},function(){peekInit();scrollbarInit();petalsInit();},function(){glassInit();},function(){codeColorInit();}];(function next(){var st=steps.shift();if(!st)return;try{st();}catch(e){if(W.console)console.error(e);}requestAnimationFrame(function(){setTimeout(next,0);});})();new MutationObserver(function(){var _rt=H.getAttribute('data-theme');Snd.setMode(['dark','light','cocoa','normal','andalus','noir'].indexOf(_rt)>=0?_rt:'dark');if(theme()==='night')nightArt();if(ctx&&mode!==theme()){seed();start();}}).observe(H,{attributes:true,attributeFilter:['data-theme','data-bg']});var rt=0;W.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){if(running()){size();seed();}},200);});D.addEventListener('visibilitychange',function(){if(D.hidden)stop();else refresh();});if(rmq.addEventListener)rmq.addEventListener('change',refresh);}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',boot);else boot();})();(function(){'use strict';var W=window,D=document,H=D.documentElement;var rmq=W.matchMedia?W.matchMedia('(prefers-reduced-motion:reduce)'):{matches:false};var OMEGA=7.5;var raf=0,mode='',pos=0,tgt=0,last=0,lastT=0,vel=0;var anim=null,trackpadUntil=0,cvOffT=0;function maxY(){return W.ENC_MAXY();}
function curY(){return W.pageYOffset||H.scrollTop||0;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function on(){return!rmq.matches;}
function stop(){if(raf)cancelAnimationFrame(raf);raf=0;mode='';anim=null;H.classList.remove('enc-gliding');}
function drift(){var c=curY(),d=c-last;if(Math.abs(d)>0.5){pos+=d;tgt+=d;if(anim)anim.from+=d;}}
function put(y){W.scrollTo(0,y);last=curY();}
function frame(now){raf=0;var dt=Math.min(0.05,Math.max(0.001,(now-lastT)/1000));lastT=now;drift();if(mode==='wheel'){tgt=clamp(tgt,0,maxY());var x=pos-tgt,k=Math.exp(-OMEGA*dt),j=vel+OMEGA*x;pos=tgt+(x+j*dt)*k;vel=(vel-OMEGA*j*dt)*k;if(Math.abs(tgt-pos)<0.35&&Math.abs(vel)<8){pos=tgt;vel=0;put(pos);return stop();}
put(pos);}else if(mode==='ease'){var p=clamp((now-anim.t0)/anim.dur,0,1);var e=p<.5?8*p*p*p*p:1-Math.pow(-2*p+2,4)/2;var to=clamp(anim.to(),0,maxY());pos=anim.from+(to-anim.from)*e;tgt=to;put(pos);if(p>=1){put(to);return stop();}}
raf=requestAnimationFrame(frame);}
function kick(m){mode=m;H.classList.add('enc-gliding');lastT=performance.now();if(!raf)raf=requestAnimationFrame(frame);}
function glideBy(dy){if(mode!=='wheel'){stop();pos=last=curY();tgt=pos;vel=0;}
else drift();tgt=clamp(tgt+dy,0,maxY());kick('wheel');}
function glideTo(to,ms){var fn=typeof to==='function'?to:function(){return to;};stop();pos=last=curY();var dist=Math.abs(clamp(fn(),0,maxY())-pos);if(!on()||dist<2){put(clamp(fn(),0,maxY()));return;}
anim={from:pos,to:fn,t0:performance.now(),dur:ms||clamp(520+Math.sqrt(dist)*16,650,1500)};kick('ease');}
function elTop(el){if(W.ENC_REVEAL)W.ENC_REVEAL(el);var cs=getComputedStyle(el),hs=getComputedStyle(H);return el.getBoundingClientRect().top+curY()-(parseFloat(cs.scrollMarginTop)||0)-(parseFloat(hs.scrollPaddingTop)||0);}
function toEl(el,ms){glideTo(function(){return elTop(el);},ms);}
W.ENC_SCROLL={to:function(t,ms){if(t&&t.nodeType===1)toEl(t,ms);else glideTo(+t||0,ms);},stop:stop};function scrollableInside(n,dy){for(;n&&n.nodeType===1&&n!==D.body&&n!==H;n=n.parentElement){var oy=getComputedStyle(n).overflowY;if((oy==='auto'||oy==='scroll')&&n.scrollHeight>n.clientHeight+1){if(dy<0?n.scrollTop>0:n.scrollTop+n.clientHeight<n.scrollHeight-1)return true;}}
return false;}
function locked(){return D.body.classList.contains('nav-open')||getComputedStyle(D.body).overflowY==='hidden'||getComputedStyle(H).overflowY==='hidden';}
W.addEventListener('wheel',function(e){if(e.defaultPrevented||!on()||e.ctrlKey||e.metaKey||e.shiftKey)return;if(Math.abs(e.deltaX)>Math.abs(e.deltaY))return;var now=performance.now(),dy=e.deltaY;if(!dy)return;var wd=Math.abs(e.wheelDeltaY||0),notch=wd>=120&&wd%120===0;if(e.deltaMode===0&&!notch&&(Math.abs(dy)<50||dy!==Math.round(dy)))trackpadUntil=now+450;if(now<trackpadUntil){if(mode==='wheel')stop();return;}
if(e.target.closest&&e.target.closest('.overlay,[role="dialog"],.popover'))return;if(scrollableInside(e.target,dy)||locked())return;var edge=dy<0?curY()<=0:curY()>=maxY()-1;if(edge&&mode!=='wheel')return;if(e.deltaMode===1)dy*=40;else if(e.deltaMode===2)dy*=H.clientHeight*0.9;e.preventDefault();glideBy(dy);},{passive:false});W.addEventListener('keydown',function(e){if(e.defaultPrevented||!on()||e.ctrlKey||e.metaKey||e.altKey)return;var k=e.key,t=e.target,tag=(t.tagName||'').toLowerCase();if(/^(input|textarea|select)$/.test(tag)||t.isContentEditable)return;if(t.closest&&t.closest('.overlay,[role="dialog"],.popover,[role="listbox"],[role="menu"],[role="slider"]'))return;if(scrollableInside(t,1)||scrollableInside(t,-1)){if(t!==D.body&&t!==H)return;}
var vh=H.clientHeight,dy=0,abs=null;if(k==='ArrowDown')dy=60;else if(k==='ArrowUp')dy=-60;else if(k==='PageDown')dy=vh*0.88;else if(k==='PageUp')dy=-vh*0.88;else if(k===' '||k==='Spacebar'){if(/^(button|summary|a)$/.test(tag)&&!e.shiftKey&&tag!=='a')return;if(t.getAttribute&&/^(button|checkbox|switch|tab)$/.test(t.getAttribute('role')||''))return;dy=(e.shiftKey?-1:1)*vh*0.88;}
else if(k==='Home')abs=0;else if(k==='End')abs=maxY();else return;if(e.shiftKey&&k!==' ')return;e.preventDefault();if(abs!==null)glideTo(k==='End'?function(){return maxY();}:0);else glideBy(dy);});['touchstart','mousedown','pointerdown'].forEach(function(n){W.addEventListener(n,function(){if(raf)stop();},{passive:true,capture:true});});W.addEventListener('hashchange',function(){stop();});if(rmq.addEventListener)rmq.addEventListener('change',function(){if(rmq.matches)stop();});D.addEventListener('click',function(e){if(e.defaultPrevented||!on()||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;var a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a||(a.target&&a.target!=='_self')||a.hasAttribute('download'))return;var href=a.getAttribute('href');if(href.indexOf('#/')===0)return;var id;try{id=decodeURIComponent(href.slice(1));}catch(err){return;}
var el=id?D.getElementById(id):null;if(id&&!el)return;e.preventDefault();if(el)toEl(el);else glideTo(0);clearTimeout(cvOffT);cvOffT=setTimeout(function(){H.classList.remove('cv-off');},3500);try{if(/^https?:$/.test(location.protocol)&&history.pushState&&location.hash!==href)history.pushState(null,'',href||location.pathname+location.search);}catch(err){}
if(el){if(!el.hasAttribute('tabindex'))el.setAttribute('tabindex','-1');try{el.focus({preventScroll:true});}catch(err){}}});})();(function(){'use strict';var W=window,D=document,H=D.documentElement;var FILE=!/^https?:$/.test(location.protocol);if(W.ENC_BUNDLE||!history.pushState||!W.DOMParser||!W.URL)return;if(FILE?!(W.DecompressionStream&&W.Blob&&W.Response):!W.fetch)return;try{history.scrollRestoration='manual';}catch(e){}
var CLEAN=false;/* build_cloudflare.py turns this on */var cache={},busy=false;var siteRoot=new URL(D.body.getAttribute('data-root')||'./',location.href).href.split('#')[0].split('?')[0];var docBase=location.href.split('#')[0];function keyOf(url){var u=new URL(url,location.href);if(!FILE)return u.pathname.replace(/\/index\.html$/,'/').replace(/\.html$/,'')+u.search;var m=/^#!\/(.+)$/.exec(u.hash);if(m){var k=m[1].split('::')[0];try{return decodeURIComponent(k);}catch(e){return k;}}
var h=u.href.split('#')[0].split('?')[0];if(W.ENC_SINGLE&&h===docBase.split('?')[0])return'index.html';if(h.indexOf(siteRoot)!==0)return null;try{return decodeURIComponent(h.slice(siteRoot.length));}catch(e){return h.slice(siteRoot.length);}}
var shown=keyOf(docBase);var oneP={};function loadOne(rel){if(W.ENC_PAGES&&W.ENC_PAGES[rel])return Promise.resolve();if(!oneP[rel])oneP[rel]=new Promise(function(ok,no){var s=D.createElement('script');s.src=siteRoot+'assets/js/pages/'+rel.replace(/\//g,'__')+'.js';s.onload=ok;s.onerror=no;D.head.appendChild(s);});return oneP[rel];}
function fromPack(rel){return loadOne(rel).catch(function(e){delete oneP[rel];throw e;}).then(function(){var b=W.ENC_PAGES&&W.ENC_PAGES[rel];if(!b)throw new Error('page not packed: '+rel);var bin=atob(b),n=bin.length,u8=new Uint8Array(n),i;for(i=0;i<n;i++)u8[i]=bin.charCodeAt(i);return new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'))).text();});}
function load(url){var k=keyOf(url);if(k==null)return Promise.reject(new Error('outside the site'));if(!cache[k])cache[k]=FILE?fromPack(k):fetch(CLEAN?new URL(url,location.href).href.split('#')[0].replace(/(\/)index\.html$|\.html$/,'$1'):new URL(url,location.href).href.split('#')[0],{credentials:'same-origin'}).then(function(r){if(!r.ok)throw new Error(r.status);return r.text();});cache[k].catch(function(){delete cache[k];});return cache[k];}
function absolutize(scope,base){function isRel(u){return u&&u.charAt(0)!=='#'&&u.charAt(0)!=='/'&&!/^[a-z][a-z0-9+.-]*:/i.test(u);}var as=[].slice.call(scope.querySelectorAll('a[href]')),i,h;if(scope.matches&&scope.matches('a[href]'))as.push(scope);for(i=0;i<as.length;i++){h=as[i].getAttribute('href');if(isRel(h)){h=new URL(h,base).href;as[i].setAttribute('href',W.ENC_ASSET&&W.ENC_ASSET(h,as[i])||h);}}var ms=scope.querySelectorAll('[src]'),s;for(i=0;i<ms.length;i++){s=ms[i].getAttribute('src');if(isRel(s)){s=new URL(s,base).href;ms[i].setAttribute('src',W.ENC_ASSET&&W.ENC_ASSET(s)||s);}}}
function swap(html,url,restoreY){var doc=new DOMParser().parseFromString(html,'text/html');var np=doc.querySelector('.page'),op=D.querySelector('.page');if(!np||!op||!doc.body.hasAttribute('data-page')||!doc.querySelector('script[src*="assets/js/app.js"]')||/<script(?![^>]*src=)(?![^>]*type\s*=\s*[\"']application\/json[\"'])/i.test(doc.body.innerHTML))throw new Error('not a soft page');if(W.ENC_SCROLL)W.ENC_SCROLL.stop();['data-root','data-page','data-lesson'].forEach(function(n){if(FILE&&n==='data-root')return;if(doc.body.hasAttribute(n))D.body.setAttribute(n,doc.body.getAttribute(n));else D.body.removeAttribute(n);});D.title=doc.title;var m=doc.querySelector('meta[name="description"]'),om=D.querySelector('meta[name="description"]');if(m&&om)om.setAttribute('content',m.getAttribute('content'));var virt=FILE?new URL(keyOf(url),siteRoot).href:'';['.brand','.crumbs'].forEach(function(s){var a=D.querySelector('.topbar '+s),b=doc.querySelector('.topbar '+s);if(a&&b){var c=D.importNode(b,true);a.replaceWith(c);if(FILE)absolutize(c,virt);}});var root=D.body.getAttribute('data-root')||'';var chip=D.getElementById('progressChip');if(chip)chip.setAttribute('href',root+'index.html');var rm=D.getElementById('rmBtn');if(rm){rm.setAttribute('href',root+'ROADMAP.html');if(D.body.getAttribute('data-page')==='ROADMAP.html')rm.setAttribute('aria-current','page');else rm.removeAttribute('aria-current');}
while(op.firstChild)op.removeChild(op.firstChild);while(np.firstChild)op.appendChild(D.adoptNode(np.firstChild));if(FILE)absolutize(op,virt);H.classList.remove('cv-off');shown=keyOf(location.href);var u=new URL(url,location.href);if(restoreY===undefined){var el=null;try{var hh=u.hash||'',an='';if(hh.indexOf('#!/')===0){var pp=hh.slice(3).split('::');an=pp[1]||'';}else if(hh.length>1){an=hh.slice(1);}el=an?D.getElementById(decodeURIComponent(an)):null;}catch(e){}
if(el){if(W.ENC_REVEAL)W.ENC_REVEAL(el);H.classList.add('cv-off');el.scrollIntoView();setTimeout(function(){H.classList.remove('cv-off');},2500);}else W.scrollTo(0,0);}else W.scrollTo(0,restoreY);if(W.ENC_SOFT_REINIT)W.ENC_SOFT_REINIT();if(W.ENC_CODESCAN)W.ENC_CODESCAN();if(W.ENC_RMPROG)W.ENC_RMPROG();if(W.ENC_DL)W.ENC_DL();var mn=D.querySelector('main');if(mn){mn.setAttribute('tabindex','-1');try{mn.focus({preventScroll:true});}catch(e){}}
W.dispatchEvent(new Event('resize'));if(W.ENC_PERF)W.ENC_PERF.hold(1800);}
function anchorOf(url){var u;try{u=new URL(url,location.href);}catch(e){return'';}var h=u.hash||'';if(h.indexOf('#!/')===0){var p=h.slice(3).split('::');return p[1]||'';}return h.length>1?h.slice(1):'';}
function nav(url,push,restoreY,fail){if(busy)return;busy=true;var wait=new Promise(function(r){setTimeout(r,160);});var lim=new Promise(function(_,rej){setTimeout(function(){rej(new Error('timeout'));},8000);});Promise.all([Promise.race([load(url),lim]),wait]).then(function(r){if(push){try{history.replaceState({y:W.pageYOffset||H.scrollTop||0},'');}catch(e){}
var an=anchorOf(url);try{history.pushState({soft:1},'',FILE?docBase+'#!/'+keyOf(url)+(an?'::'+an:''):url);}catch(e){try{if(FILE)location.hash='#!/'+keyOf(url)+(an?'::'+an:'');}catch(e2){}}}
swap(r[0],url,restoreY);requestAnimationFrame(function(){requestAnimationFrame(function(){H.classList.remove('nat-leaving');busy=false;});});}).catch(function(){busy=false;delete cache[keyOf(url)];fail();});}
W.ENC_ABSOLUTIZE=absolutize;W.ENC_SOFT={go:function(url,fail){nav(url,true,undefined,fail);},same:function(url){return keyOf(url)===shown;},stay:function(url){var h=new URL(url,location.href).hash,el=null;try{var ha=anchorOf(url);el=ha?D.getElementById(decodeURIComponent(ha)):null;}catch(e){}
if(el){if(W.ENC_SCROLL)W.ENC_SCROLL.to(el);else el.scrollIntoView();if(!FILE&&location.hash!==h)try{history.pushState(null,'',h);}catch(e){}return;}if(h.length>1&&!/^#!\//.test(h)){location.hash=h;return;}if(W.ENC_SCROLL)W.ENC_SCROLL.to(0);else W.scrollTo(0,0);}};W.addEventListener('popstate',function(e){if(keyOf(location.href)===shown)return;H.classList.add('nat-leaving');nav(location.href,false,e.state&&typeof e.state.y==='number'?e.state.y:0,function(){location.reload();});});if(FILE&&keyOf(location.href)!==shown){H.classList.add('nat-leaving');nav(location.href,false,0,function(){H.classList.remove('nat-leaving');});}
var hov=0;D.addEventListener('touchstart',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a||a.getAttribute('href').charAt(0)==='#'||a.hasAttribute('download')||!/\.html?$/.test(a.pathname)||W.ENC_SOFT.same(a.href))return;load(a.href).catch(function(){});},{passive:true});D.addEventListener('pointerover',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a||a.host!==location.host||a.protocol!==location.protocol||a.getAttribute('href').charAt(0)==='#')return;if(a.hasAttribute('download')||!/\.html?$/.test(a.pathname)||W.ENC_SOFT.same(a.href))return;clearTimeout(hov);hov=setTimeout(function(){load(a.href).catch(function(){});},60);},{passive:true});})();(function(){'use strict';var W=window,D=document,H=D.documentElement;var KEY='enc-perf',LKEY='enc-perf-lvl',TTL=3*864e5;function lsGet(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function lsSet(k,v){try{localStorage.setItem(k,v);}catch(e){}}
var pref=lsGet(KEY)||'auto',level=0,holdUntil=0,raf=0,buf=[],winT=0,bad=0,runUntil=0,lastT=0;var api=W.ENC_PERF={level:0,hold:function(ms){holdUntil=performance.now()+ms;buf=[];bad=0;},set:set,get:function(){return level;}};function paint(l){level=api.level=l;for(var i=1;i<=3;i++)H.classList.toggle('perf-'+i,l>=i);}
function save(l){try{localStorage.removeItem(LKEY);}catch(e){}}
function set(v){pref=String(v);lsSet(KEY,pref);if(pref==='full'){paint(0);save(0);}
else if(/^[123]$/.test(pref)){paint(+pref);}
else{paint(0);save(0);arm(25000);}}
if(/^[123]$/.test(pref))paint(+pref);else save(0);
function median(a){a=a.slice().sort(function(x,y){return x-y;});return a[a.length>>1];}
function tick(now){var dt=now-lastT;lastT=now;if(!D.hidden&&D.hasFocus()&&now>holdUntil&&dt>0&&dt<250)buf.push(dt);if(now-winT>=1000){if(buf.length>=6){if(median(buf)>45)bad++;else bad=0;if(bad>=3&&level<2&&pref==='auto'){paint(level+1);save(level);bad=0;holdUntil=now+1800;}}
buf=[];winT=now;}
if(!(now<runUntil&&pref==='auto'&&level<2)){W.ENC_CLOCK.off(tick);raf=0;}}
function arm(ms){if(pref!=='auto'||level>=3)return;runUntil=Math.max(runUntil,performance.now()+ms);buf=[];bad=0;winT=lastT=performance.now();if(!raf){raf=1;W.ENC_CLOCK.on(tick);}}
W.addEventListener('load',function(){holdUntil=performance.now()+1500;arm(30000);});D.addEventListener('visibilitychange',function(){if(!D.hidden){holdUntil=performance.now()+1200;arm(10000);}});new MutationObserver(function(){holdUntil=performance.now()+1500;arm(10000);}).observe(H,{attributes:true,attributeFilter:['data-theme']});if(D.readyState==='complete')arm(30000);})();document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-copy-prompt]');if(!b)return;var t=b.closest('.rm-prompt').querySelector('.rm-prompt-t').textContent,old=b.textContent;function ok(){b.textContent='اتنسخ ✓';setTimeout(function(){b.textContent=old;},1800);}
function fallback(){var a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();try{document.execCommand('copy');ok();}catch(err){}a.remove();}
if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,fallback);else fallback();});(function(){var D=document,AR=/[؀-ۿ]/,NEED=/[A-Za-z0-9<>=!&|+*/%←-⇿≠-≥]/;var CH="A-Za-z0-9_$@#<>=!&|+*\\/%^~?:.,;()\\[\\]{}'\"`\\\\\\-\\u2190-\\u21ff\\u2260-\\u2265";var PROSE=new RegExp('['+CH+']+(?:[ \\t]+['+CH+']+)*','g'),ARRUN=/[؀-ۿ]+(?:[ \t]+[؀-ۿ]+)*/g;function texts(root,test,skip){var w=D.createTreeWalker(root,NodeFilter.SHOW_TEXT),out=[],n;while((n=w.nextNode()))if(test(n.nodeValue)&&n.parentElement&&!n.parentElement.closest(skip))out.push(n);return out;}
function code(root){var list=root.matches&&root.matches('pre code')?[root]:root.querySelectorAll?Array.prototype.slice.call(root.querySelectorAll('pre code:not([data-ar])')):[];list.forEach(function(cd){if(cd.closest('.b-page[hidden]'))return;texts(cd,function(v){return AR.test(v);},'.enc-code-ar').forEach(function(node){var text=node.nodeValue,m,at=0,frag=D.createDocumentFragment();ARRUN.lastIndex=0;while((m=ARRUN.exec(text))){frag.appendChild(D.createTextNode(text.slice(at,m.index)));var b=D.createElement('bdi');b.className='enc-code-ar';b.dir='rtl';b.textContent=m[0];frag.appendChild(b);at=ARRUN.lastIndex;}
frag.appendChild(D.createTextNode(text.slice(at)));node.replaceWith(frag);});cd.setAttribute('data-ar','1');});}
function prose(root){texts(root,function(v){return NEED.test(v);},'pre,code,bdi,svg,script,style,textarea,[contenteditable="true"]').forEach(function(node){var text=node.nodeValue,m,at=0,frag=D.createDocumentFragment(),changed=false;PROSE.lastIndex=0;while((m=PROSE.exec(text))){var token=m[0].replace(/^[?:.,; \t]+|[?:.,; \t]+$/g,'');if(!NEED.test(token))continue;var start=m.index+m[0].indexOf(token);frag.appendChild(D.createTextNode(text.slice(at,start)));var b=D.createElement('bdi');b.className='enc-inline-ltr';b.dir='ltr';b.textContent=token;frag.appendChild(b);at=start+token.length;changed=true;}
if(changed){frag.appendChild(D.createTextNode(text.slice(at)));node.replaceWith(frag);}});}
function mark(root){if(!root.querySelectorAll)return;var l=root.querySelectorAll('bdi[dir="ltr"]:not(.bd-long)'),i,b;for(i=0;i<l.length;i++){b=l[i];if(b.textContent.length>30)b.classList.add('bd-long');}}
window.ENC_BIDI_MARK=function(){mark(D.body);};var pending=[],timer=0;function flush(){timer=0;var q=pending;pending=[];q.forEach(function(n){if(n.isConnected)mark(n);});q.forEach(function(n){if(!n.isConnected)return;code(n);if(n.closest&&n.closest('main')&&!n.closest('main[data-bidi]'))prose(n);});}
function queue(n){pending.push(n);if(!timer)timer=setTimeout(flush,80);}
function init(){D.querySelectorAll('main:not([data-bidi])').forEach(function(m){queue(m);});code(D.body);if(window.requestIdleCallback)requestIdleCallback(function(){mark(D.body);},{timeout:1200});else setTimeout(function(){mark(D.body);},300);new MutationObserver(function(ms){ms.forEach(function(m){Array.prototype.forEach.call(m.addedNodes,function(n){if(n.nodeType===1&&n.tagName!=='BDI'&&!n.classList.contains('enc-code-ar')&&!n.classList.contains('enc-inline-ltr')&&!(n.closest&&n.closest('svg')))queue(n);});});}).observe(D.body,{childList:true,subtree:true});window.addEventListener('hashchange',function(){D.querySelectorAll('main:not([data-bidi])').forEach(queue);});}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',init);else init();})();
/* ---- Copy whole topic (added 2026-11-30) ---- */
(function(){
var D=document,W=window;
var LABEL='📋 نسخ الموضوع للـ AI',SLABEL='📋 نسخ للـ AI';
var DONE='تم النسخ ✓';
var FAIL='تعذّر النسخ';
function isMobile(){return !!W.ENC_BUNDLE||!!D.querySelector('.b-page');}
function isTopicPage(){
  if(D.querySelector('main .topic-head'))return true;
  var p=D.body.getAttribute('data-page')||'';
  return /^PROJECTS_V10\/p\d\d-[^\/]+\.html$/.test(p)||/(^|\/)capstone-guide\.html$/.test(p);
}
function hasClass(el,n){return !!(el.classList&&el.classList.contains(n));}
function childEls(node,tag){
  var out=[],c=node.childNodes;
  for(var i=0;i<c.length;i++)if(c[i].nodeType===1&&(!tag||c[i].tagName===tag))out.push(c[i]);
  return out;
}
function injectSectionButtons(){
  var main=D.querySelector('main#main')||D.querySelector('main');
  if(!main)return;
  var article=main.querySelector('article.prose');
  var sections=[];
  if(article){
    var secs=article.querySelectorAll('section.section');
    for(var i=0;i<secs.length;i++)sections.push(secs[i]);
  }else{
    var ms=childEls(main,'SECTION');
    for(var j=0;j<ms.length;j++)sections.push(ms[j]);
  }
  for(var k=0;k<sections.length;k++){
    var sec=sections[k];
    var heads=childEls(sec);
    var head=null;
    for(var h=0;h<heads.length;h++)if(hasClass(heads[h],'section-head')){head=heads[h];break;}
    if(!head)continue;
    if(!head.querySelector('h2'))continue;
    if(head.querySelector('.copy-section-btn'))continue;
    var btn=D.createElement('button');
    btn.type='button';
    btn.className='copy-section-btn';
    btn.textContent=SLABEL;
    btn.setAttribute('aria-label','نسخ هذا القسم برومبتًا جاهزًا للـ AI');
    (function(s,b){
      b.addEventListener('click',function(){copyAI(s,b,SLABEL);});
    })(sec,btn);
    // Insert BEFORE the .kind badge (not after it): the kind badge, secnum
    // and t-check keep their exact positions; the button sits in the
    // heading row on the left side, next to the kind. Appending after the
    // kind would push the kind badge right by the button width (measured:
    // +83px on the SIMD heading) and break the no-disturbance rule.
    var kindEl=head.querySelector('.kind');
    if(kindEl)head.insertBefore(btn,kindEl);
    else head.appendChild(btn);
  }
}
/* the prompt itself is made by ai-copy.js */
function copyAI(section,b,label){
  var back=function(ms){setTimeout(function(){b.classList.remove('ok');b.textContent=label;},ms);};
  if(!W.ENC_AI){b.textContent=FAIL;return back(2000);}
  W.ENC_AI.copy(section,function(){b.classList.add('ok');b.textContent=DONE;back(2500);},function(){b.textContent=FAIL;back(2500);});
}
function inject(){
  if(isMobile())return;
  if(!isTopicPage())return;
  var tbar=D.querySelector('main nav.topic-bar');
  var head=D.querySelector('main header.lesson-head');
  if(tbar&&!tbar.querySelector('.copy-topic-btn')){
    var btn=D.createElement('button');
    btn.type='button';
    btn.className='copy-topic-btn';
    btn.textContent=LABEL;
    btn.setAttribute('aria-label','نسخ الموضوع كاملًا برومبتًا جاهزًا للـ AI');
    btn.addEventListener('click',function(){copyAI(null,btn,LABEL);});
    var tbPos=tbar.querySelector('.tb-pos');
    if(tbPos&&tbPos.nextSibling)tbar.insertBefore(btn,tbPos.nextSibling);
    else tbar.appendChild(btn);
  }else if(!tbar&&head&&!head.querySelector('.topic-copybar')){
    var bar=D.createElement('div');
    bar.className='topic-copybar';
    var btn2=D.createElement('button');
    btn2.type='button';
    btn2.className='copy-topic-btn';
    btn2.textContent=LABEL;
    btn2.setAttribute('aria-label','نسخ الموضوع كاملًا برومبتًا جاهزًا للـ AI');
    btn2.addEventListener('click',function(){copyAI(null,btn2,LABEL);});
    bar.appendChild(btn2);
    head.appendChild(bar);
  }
  injectSectionButtons();
}


var origReinit=W.ENC_SOFT_REINIT;
if(origReinit){
  W.ENC_SOFT_REINIT=function(){origReinit();if(W.ENC_AI)W.ENC_AI.close();try{inject();}catch(e){}};
}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',inject);
else inject();
})();

/* Figures: fit overflowing SVG labels into their boxes, and tap a figure to enlarge it. */
(function () {
  function fit(svg) {
    if (svg.dataset.fit || svg.closest('.enc-zoom')) return;
    var sr = svg.getBoundingClientRect();
    if (!sr.width || !svg.viewBox.baseVal || !svg.viewBox.baseVal.width) return;
    svg.dataset.fit = '1';
    var s = sr.width / svg.viewBox.baseVal.width;
    var rects = Array.prototype.map.call(svg.querySelectorAll('rect'), function (r) { return r.getBoundingClientRect(); });
    Array.prototype.forEach.call(svg.querySelectorAll('text'), function (t) {
      var r = t.getBoundingClientRect();
      if (!r.width || !t.textContent.trim()) return;
      var cs = getComputedStyle(t), a = cs.textAnchor;
      if (a !== 'middle') a = ((a === 'start') === (cs.direction !== 'rtl')) ? 'left' : 'right';
      var avail = Infinity, out = Math.max(sr.left - r.left, r.right - sr.right);
      if (out > 4 * s) avail = r.width - (a === 'middle' ? 2 : 1) * out - 8 * s;
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2, best = null;
      rects.forEach(function (q) {
        if (q.width < sr.width * .95 && cx > q.left && cx < q.right && cy > q.top && cy < q.bottom &&
            (!best || q.width * q.height < best.width * best.height)) best = q;
      });
      if (best && r.width > best.width + 6 * s) {
        var b = best.width - 12 * s;
        if (a === 'left') b = Math.min(b, best.right - r.left - 6 * s);
        if (a === 'right') b = Math.min(b, r.right - best.left - 6 * s);
        avail = Math.min(avail, b);
      }
      if (avail === Infinity || avail < 20 * s) return;
      var f = avail / r.width, fs = parseFloat(cs.fontSize);
      if (t.querySelector('tspan')) { t.style.fontSize = (fs * f) + 'px'; return; }
      if (f < .85) t.style.fontSize = (fs * Math.max(f / .85, .72)) + 'px';
      t.setAttribute('textLength', Math.floor(avail / t.getScreenCTM().a));
      t.setAttribute('lengthAdjust', 'spacingAndGlyphs');
    });
  }
  function init() {
    var svgs = document.querySelectorAll('figure.figure svg[viewBox]');
    if (!('IntersectionObserver' in window)) { Array.prototype.forEach.call(svgs, fit); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) { io.unobserve(x.target); fit(x.target); } });
    }, { rootMargin: '400px' });
    Array.prototype.forEach.call(svgs, function (v) { io.observe(v); });
  }
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(init);

  /* picture viewer: the picture, what it says, where it comes from, and the way back to its place in the lesson */
  var FIGS = 'main figure.figure, main figure.u3-photo';
  function figPic(f) { return f.querySelector('img, svg[viewBox]'); }
  function goTo(t) {
    if (window.ENC_REVEAL) window.ENC_REVEAL(t);
    var r = t.getBoundingClientRect(), y = window.scrollY + r.top - Math.max(84, (innerHeight - r.height) / 2);
    if (window.ENC_SCROLL && window.ENC_SCROLL.to) window.ENC_SCROLL.to(t); else window.scrollTo(0, y);
    window.ENC_FLASH && window.ENC_FLASH(t);
  }
  function openZoom(fig, back) {
    var all = Array.prototype.filter.call(document.querySelectorAll(FIGS), function (f) { return figPic(f) && f.getClientRects().length; });
    var at = Math.max(0, all.indexOf(fig)), ov = document.createElement('div'), last = back || document.activeElement;
    ov.className = 'enc-zoom';
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'عارض الصور');
    function btn(c, t, lab) { var b = document.createElement('button'); b.type = 'button'; b.className = c; b.textContent = t; if (lab) b.setAttribute('aria-label', lab); return b; }
    var box = document.createElement('div'), bar = document.createElement('div'), cap = document.createElement('p'), cr = document.createElement('p'), row = document.createElement('div'),
      x = btn('enc-zoom-x', '✕', 'أغلق العارض'), pv = btn('ez-b', '→', 'الصورة السابقة'), nx = btn('ez-b', '←', 'الصورة التالية'), go = btn('ez-b ez-go', 'اذهب إلى مكانها في الدرس'), num = document.createElement('span');
    bar.className = 'ez-bar'; cap.className = 'ez-cap'; cr.className = 'ez-cr'; row.className = 'ez-row'; num.className = 'ez-n';
    row.appendChild(pv); row.appendChild(num); row.appendChild(nx); row.appendChild(go); bar.appendChild(cap); bar.appendChild(cr); bar.appendChild(row);
    ov.appendChild(box); ov.appendChild(bar); ov.appendChild(x);
    function show(n) {
      at = (n + all.length) % all.length;
      var f = all[at], el = figPic(f), c = el.cloneNode(true), fc = f.querySelector('figcaption'), src = f.querySelector('.fig-cr, .cr'), t = '';
      c.removeAttribute('loading'); c.removeAttribute('width'); c.removeAttribute('height');
      box.className = 'enc-zoom-box figure'; box.textContent = ''; box.appendChild(c);
      if (fc) { var k = fc.cloneNode(true); k.querySelectorAll('.fig-cr, .cr, small').forEach(function (e) { e.remove(); }); if (!fc.classList.contains('fig-cr')) t = (k.querySelector('h3') || k).textContent; }
      cap.textContent = (t || el.getAttribute('alt') || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim();
      cr.textContent = ''; if (src) Array.prototype.forEach.call(src.cloneNode(true).childNodes, function (e) { cr.appendChild(e.cloneNode(true)); });
      cap.hidden = !cap.textContent; cr.hidden = !cr.textContent; num.textContent = (at + 1) + ' / ' + all.length;
      num.hidden = pv.hidden = nx.hidden = all.length < 2; ov.scrollTop = 0;
    }
    function close(place) { ov.remove(); document.removeEventListener('keydown', key, true); if (place) goTo(all[at]); else if (last && last.focus) try { last.focus({ preventScroll: true }); } catch (e) {} }
    function key(e) {
      if (e.key === 'Escape') { e.stopPropagation(); close(); }
      else if (e.key === 'ArrowLeft' && all.length > 1) { e.preventDefault(); e.stopPropagation(); show(at + 1); }
      else if (e.key === 'ArrowRight' && all.length > 1) { e.preventDefault(); e.stopPropagation(); show(at - 1); }
      else if (e.key === 'Tab') { var q = Array.prototype.filter.call(ov.querySelectorAll('a[href], button'), function (b) { return b.getClientRects().length; }), i = q.indexOf(document.activeElement); e.preventDefault(); e.stopPropagation(); q[(i + (e.shiftKey ? -1 : 1) + q.length) % q.length].focus(); }
    }
    ov.addEventListener('click', function (e) {
      if (e.target.closest('a')) return;
      if (e.target.closest('.ez-bar')) { var b = e.target.closest('button'); if (b === pv) show(at - 1); else if (b === nx) show(at + 1); else if (b === go) close(true); return; }
      close();
    });
    document.addEventListener('keydown', key, true);
    show(at); document.body.appendChild(ov); x.focus();
  }
  document.addEventListener('click', function (e) {
    if (!e.target.closest || e.target.closest('.enc-zoom, a, button')) return;
    var fig = e.target.closest('figure.figure, figure.u3-photo'); if (!fig) return;
    var el = e.target.closest('img, svg[viewBox]'); if (!el || !fig.contains(el)) return;
    openZoom(fig);
  });
  /* mark the place a link has just led to */
  var flT = 0;
  window.ENC_FLASH = function (t) {
    if (!t || t.id === 'main') return;
    var s = t.matches('section, .section') ? t.querySelector('.section-head') || t : /^H[1-6]$/.test(t.tagName) ? t.closest('.uc-h') || t : t;
    document.querySelectorAll('.enc-here').forEach(function (e) { e.classList.remove('enc-here'); });
    void s.offsetWidth; s.classList.add('enc-here'); clearTimeout(flT); flT = setTimeout(function () { s.classList.remove('enc-here'); }, 2600);
  };
  function byHash(h) { try { return h.length > 1 && !/^#!?\//.test(h) ? document.getElementById(decodeURIComponent(h.slice(1))) : null; } catch (e) { return null; } }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="#"]');
    if (a && a.host === location.host && a.pathname === location.pathname) { var t = byHash(a.hash); if (t) setTimeout(function () { window.ENC_FLASH(t); }, 500); }
    /* the joints between two cards lead to the card they name */
    var j = e.target.closest && e.target.closest('.uj, .ul-j');
    if (j && j.nextElementSibling) { var n = j.nextElementSibling; if (window.ENC_SCROLL && window.ENC_SCROLL.to) window.ENC_SCROLL.to(n); else n.scrollIntoView(); window.ENC_FLASH(n); }
  });
  function hashFlash() { var t = byHash(location.hash); if (t) setTimeout(function () { window.ENC_FLASH(t); }, 700); }
  window.addEventListener('hashchange', hashFlash); if (location.hash.length > 1) window.addEventListener('load', hashFlash);
})();

/* ===== Interactive Animated Diagrams Engine (ENC_ANIM) ===== */
(function(){
  'use strict';
  var NS='http://www.w3.org/2000/svg';
  var RM=window.matchMedia&&window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  function mk(tag,attrs,text){
    var e=document.createElementNS(NS,tag);
    if(attrs)Object.keys(attrs).forEach(function(k){e.setAttribute(k,attrs[k]);});
    if(text!==undefined)e.textContent=text;
    return e;
  }
  function h(tag,cls,text){
    var e=document.createElement(tag);
    if(cls)e.className=cls;
    if(text!==undefined)e.textContent=text;
    return e;
  }

  /* ---------- Scenario Specs ---------- */
  var SPECS={
    'http-lifecycle':{
      badge:'INTERACTIVE · HTTP',
      title:'محاكاة حيّة: رحلة طلب HTTP داخل ASP.NET Core',
      viewBox:'0 0 820 210',
      nodes:[
        {id:'client',x:12,y:66,w:78,h:64,t:'Client',s:'Browser/App'},
        {id:'proxy',x:112,y:66,w:84,h:64,t:'Proxy',s:'nginx/TLS'},
        {id:'kestrel',x:218,y:66,w:84,h:64,t:'Kestrel',s:'HttpContext'},
        {id:'mw',x:324,y:66,w:88,h:64,t:'Middleware',s:'Log/Auth/RL'},
        {id:'route',x:434,y:66,w:82,h:64,t:'Routing',s:'{id:int}'},
        {id:'bind',x:538,y:66,w:86,h:64,t:'Binding',s:'JSON/Model'},
        {id:'action',x:646,y:66,w:82,h:64,t:'Action',s:'Use Case'},
        {id:'db',x:748,y:66,w:60,h:64,t:'DB',s:'SQL'}
      ],
      edges:[
        ['client','proxy'],['proxy','kestrel'],['kestrel','mw'],['mw','route'],
        ['route','bind'],['bind','action'],['action','db']
      ],
      scenarios:[
        {label:'200 OK · GET /products/7',code:'200 OK',tone:'ok',steps:[
          {n:'client',p:'REQ',lbl:'إرسال الطلب من العميل',d:'يرسل المتصفح أو التطبيق طلب GET /api/products/7 عبر HTTPS.',st:'outbound',lat:'0 ms',stop:'—'},
          {n:'proxy',p:'TLS',lbl:'فك التشفير في Reverse Proxy',d:'ينهي nginx اتصال TLS ويضيف X-Forwarded-Proto وX-Forwarded-For ثم يمرّر الطلب داخليًا.',st:'forwarding',lat:'2 ms',stop:'—'},
          {n:'kestrel',p:'CTX',lbl:'استقبال Kestrel وإنشاء HttpContext',d:'يحوّل Kestrel بيانات الشبكة الخام إلى HttpContext داخل ASP.NET Core.',st:'parsed',lat:'3 ms',stop:'—'},
          {n:'mw',p:'MW',lbl:'المرور بالـ Middleware Pipeline',d:'تبدأ Stopwatch لقياس الزمن، وتُنفَّذ ForwardedHeaders ثم Logging ثم Auth ثم Rate Limiter.',st:'entering',lat:'4 ms',stop:'—'},
          {n:'route',p:'OK',lbl:'مطابقة القالب في Routing',d:'يطابق المسار /api/products/7 القالب /api/products/{id:int} لأن 7 عدد صحيح.',st:'matched',lat:'5 ms',stop:'—'},
          {n:'bind',p:'id=7',lbl:'ربط البيانات (Model Binding)',d:'يستخرج الـ Binder القيمة 7 ويحوّلها إلى int id ويرسلها لمعامل الـ Action.',st:'bound',lat:'5 ms',stop:'—'},
          {n:'action',p:'SVC',lbl:'استدعاء منطق العمل (Use Case)',d:'يُستدعى ProductService المعزول عن HTTP لطلب المنتج رقم 7.',st:'running',lat:'6 ms',stop:'—'},
          {n:'db',p:'SQL',lbl:'استعلام قاعدة البيانات',d:'تجلب قاعدة البيانات السجل رقم 7 عبر Index Seek وترجعه كـ DTO.',st:'hit',lat:'14 ms',stop:'—'},
          {n:'mw',p:'200',ret:'ok',lbl:'عودة الرد بعكس اتجاه الـ Middleware',d:'يعود JSON مع الرمز 200 OK عبر نفس الـ Middleware بالعكس فتسجّل Stopwatch الزمن الكلي (17 ms).',st:'200 OK',lat:'17 ms',stop:'Completed'},
          {n:'client',p:'200',ret:'ok',lbl:'وصول الاستجابة النهائية للعميل',d:'يستقبل العميل 200 OK مع جسم JSON للمنتج Keyboard.',st:'200 OK',lat:'19 ms',stop:'Completed'}
        ]},
        {label:'404 Routing · /products/abc',code:'404',tone:'err',steps:[
          {n:'client',p:'REQ',lbl:'إرسال طلب بمسار غير مطابق',d:'يرسل العميل GET /api/products/abc.',st:'outbound',lat:'0 ms',stop:'—'},
          {n:'proxy',p:'TLS',lbl:'مرور الطلب عبر Proxy',d:'يمرّ الطلب سليمًا عبر Reverse Proxy لأن المشكلة ليست في الشبكة.',st:'forwarding',lat:'2 ms',stop:'—'},
          {n:'kestrel',p:'CTX',lbl:'إنشاء HttpContext',d:'يبني Kestrel كائن HttpContext للطلب.',st:'parsed',lat:'3 ms',stop:'—'},
          {n:'mw',p:'MW',lbl:'دخول الـ Middleware',d:'تسجّل Logging بداية الطلب وتمرّره إلى Routing.',st:'entering',lat:'4 ms',stop:'—'},
          {n:'route',p:'404',ret:'err',tone:'err',lbl:'توقّف مبكر عند Routing (404)',d:'القالب يشترط :int و"abc" ليست عددًا! لا يوجد Endpoint مطابق فلا يصل الطلب إلى Binding أو Action ولن تتوقّف أي Breakpoint داخلهما.',st:'404 Route',lat:'5 ms',stop:'Routing'},
          {n:'client',p:'404',ret:'err',tone:'err',lbl:'إرجاع 404 من التوجيه مباشرة',d:'الدرس الأساسي: هذه 404 معناها مسار غير موجود — افحص قوالب المسارات لا قاعدة البيانات!',st:'404 NotFound',lat:'7 ms',stop:'Routing'}
        ]},
        {label:'404 Resource · /products/99',code:'404',tone:'warn',steps:[
          {n:'client',p:'REQ',lbl:'إرسال GET /api/products/99',d:'المسار صحيح شكليًا ويحمل رقمًا صحيحًا (99).',st:'outbound',lat:'0 ms',stop:'—'},
          {n:'route',p:'OK',lbl:'نجاح Routing',d:'يتطابق المسار لأن 99 يطابق قيد :int.',st:'matched',lat:'4 ms',stop:'—'},
          {n:'bind',p:'id=99',lbl:'نجاح Model Binding',d:'يتم استخراج id=99 وتمريره للـ Action.',st:'bound',lat:'5 ms',stop:'—'},
          {n:'action',p:'SVC',lbl:'تنفيذ الـ Action والخدمة',d:'على عكس 404 السابقة، الـ Breakpoint داخل الـ Action ستتوقّف هنا فعلًا!',st:'running',lat:'6 ms',stop:'—'},
          {n:'db',p:'NULL',tone:'warn',lbl:'المنتج 99 غير موجود في DB',d:'لا يعيد الاستعلام أي سجل، فترجع الخدمة نتيجة "غير موجود".',st:'empty',lat:'12 ms',stop:'Action/DB'},
          {n:'client',p:'404',ret:'err',tone:'warn',lbl:'404 من الـ Action (مورد مفقود)',d:'هنا المشكلة ليست في المسارات بل في البيانات أو المعرّف المطلوب.',st:'404 Resource',lat:'15 ms',stop:'Action/DB'}
        ]},
        {label:'400 Bad JSON · POST',code:'400',tone:'warn',steps:[
          {n:'client',p:'JSON',lbl:'إرسال POST بجسم JSON مكسور',d:'يرسل العميل POST /api/products لكن الفاصلة أو القوس مفقود في الجسم.',st:'outbound',lat:'0 ms',stop:'—'},
          {n:'route',p:'OK',lbl:'نجاح Routing',d:'يتطابق المسار /api/products مع طريقة POST.',st:'matched',lat:'4 ms',stop:'—'},
          {n:'bind',p:'400',ret:'err',tone:'err',lbl:'فشل Model Binding / Formatter',d:'يفشل قارئ JSON في تحويل الجسم ويسجّل الخطأ في ModelState ويُرجع 400 Bad Request فورًا دون تنفيذ سطر واحد من الـ Action.',st:'400 BadReq',lat:'6 ms',stop:'Model Binding'},
          {n:'client',p:'400',ret:'err',tone:'warn',lbl:'استلام ProblemDetails (400)',d:'يعود الرد من حدّ الربط نفسه قبل أي منطق عمل أو استعلام SQL.',st:'400 BadReq',lat:'8 ms',stop:'Model Binding'}
        ]},
        {label:'401 Unauth · No Token',code:'401',tone:'err',steps:[
          {n:'client',p:'NO-JWT',lbl:'طلب لمسار محمي بدون Token',d:'يرسل العميل طلبًا إلى endpoint تحمل RequireAuthorization() بلا Authorization header.',st:'outbound',lat:'0 ms',stop:'—'},
          {n:'proxy',p:'TLS',lbl:'وصول الطلب عبر Proxy',d:'يمرّ الطلب إلى Kestrel ويُنشأ HttpContext.',st:'forwarding',lat:'2 ms',stop:'—'},
          {n:'mw',p:'401',ret:'err',tone:'err',lbl:'اعتراض مبكر (Short-Circuit) عند Auth Middleware',d:'لا تجد Authentication Middleware توكن صالحًا فتوقف المسار فورًا وتُرجع 401 دون المرور بأي Controller أو DB.',st:'401 Unauth',lat:'4 ms',stop:'Middleware'},
          {n:'client',p:'401',ret:'err',tone:'err',lbl:'401 Unauthorized للعميل',d:'استخدام Short-Circuit في الـ Middleware يحمي الخلفية ويوفر موارد المعالج وقاعدة البيانات.',st:'401 Unauth',lat:'6 ms',stop:'Middleware'}
        ]}
      ]
    },

    'tcp-proxy-tls':{
      badge:'INTERACTIVE · NETWORK',
      title:'TCP + TLS + Forwarded Headers خلف Reverse Proxy',
      viewBox:'0 0 760 205',
      nodes:[
        {id:'c',x:30,y:66,w:140,h:68,t:'Client',s:'IP: 203.0.113.9'},
        {id:'n',x:310,y:66,w:150,h:68,t:'nginx Proxy',s:'TLS Terminator'},
        {id:'k',x:590,y:66,w:140,h:68,t:'Kestrel API',s:'Internal HTTP'}
      ],
      edges:[['c','n'],['n','k']],
      scenarios:[
        {label:'Trusted Proxy (صحيح)',code:'HTTPS OK',tone:'ok',steps:[
          {n:'c',p:'SYN',lbl:'مصافحة TCP الثلاثية (Client ↔ nginx)',d:'تبدأ الجلسة بـ SYN ثم SYN-ACK ثم ACK لتأسيس قناة TCP موثوقة قبل أي TLS.',st:'TCP Handshake',lat:'1 RTT',stop:'—'},
          {n:'n',p:'TLS',lbl:'إنهاء TLS عند nginx',d:'يتفاوض العميل وnginx على TLS 1.3 ويصبح الاتصال الخارجي مشفّرًا (HTTPS).',st:'TLS 1.3',lat:'2 RTT',stop:'—'},
          {n:'k',p:'XFF',tone:'ok',lbl:'إرسال HTTP داخلي + Headers موثوقة',d:'يمرّر nginx الطلب داخليًا مع X-Forwarded-Proto: https وX-Forwarded-For: 203.0.113.9.',st:'Forwarded',lat:'+1 ms',stop:'—'},
          {n:'k',p:'OK',tone:'ok',lbl:'استعادة Scheme=https والـ IP الحقيقي',d:'لأن عنوان nginx داخل KnownProxies، تقبل UseForwardedHeaders الهيدرز قبل UseHttpsRedirection فلا تقع حلقة توجيه.',st:'Scheme=https',lat:'OK',stop:'Verified'}
        ]},
        {label:'Spoofed X-Forwarded-For',code:'BLOCKED',tone:'err',steps:[
          {n:'c',p:'FAKE',tone:'warn',lbl:'مهاجم يرسل X-Forwarded-For مزوّرًا',d:'يضع العميل Header: X-Forwarded-For: 1.2.3.4 في محاولة للتحايل على Rate Limit.',st:'Spoof Attempt',lat:'—',stop:'—'},
          {n:'n',p:'STRIP',tone:'ok',lbl:'nginx يلحق IP الحقيقي في نهاية السلسلة',d:'يبقى IP العميل الحقيقي (203.0.113.9) موثّقًا كآخر قفزة صادرة من nginx.',st:'Append IP',lat:'+1 ms',stop:'—'},
          {n:'k',p:'SAFE',tone:'ok',lbl:'ForwardLimit=1 يمنع التزوير',d:'بقراءة قفزة واحدة فقط من الوكيل الموثوق (KnownProxies)، يتجاهل Kestrel القيمة 1.2.3.4 المزوّرة.',st:'Spoof Ignored',lat:'OK',stop:'Hardened'}
        ]},
        {label:'Redirect Loop Bug',code:'307 LOOP',tone:'err',steps:[
          {n:'c',p:'HTTPS',lbl:'العميل يطلب https://shop.com',d:'يصل الطلب الخارجي مشفّرًا إلى nginx.',st:'HTTPS',lat:'—',stop:'—'},
          {n:'n',p:'HTTP',tone:'warn',lbl:'nginx يمرّره HTTP داخليًا',d:'يتواصل nginx مع Kestrel عبر HTTP داخلي.',st:'HTTP internal',lat:'—',stop:'—'},
          {n:'k',p:'307',ret:'err',tone:'err',lbl:'UseHttpsRedirection قبل UseForwardedHeaders!',d:'يرى Kestrel أن Request.Scheme=http فيعيد 307 Redirect إلى https://shop.com!',st:'307 Redirect',lat:'∞',stop:'Loop Bug'},
          {n:'c',p:'LOOP',ret:'err',tone:'err',lbl:'حلقة إعادة توجيه لا نهائية',d:'يرجع المتصفح لإرسال HTTPS لـ nginx ويعيد Kestrel توجيهه حتى يفشل المتصفح بـ ERR_TOO_MANY_REDIRECTS.',st:'ERR_LOOP',lat:'FAILED',stop:'Loop Bug'}
        ]}
      ]
    },

    'dsa-lookup':{
      badge:'INTERACTIVE · DSA',
      title:'Linear Scan O(n) مقابل Dictionary Hash Lookup O(1)',
      viewBox:'0 0 780 230',
      nodes:[
        {id:'a0',x:40,y:44,w:52,h:44,t:'12',s:'[0]'},
        {id:'a1',x:98,y:44,w:52,h:44,t:'45',s:'[1]'},
        {id:'a2',x:156,y:44,w:52,h:44,t:'08',s:'[2]'},
        {id:'a3',x:214,y:44,w:52,h:44,t:'73',s:'[3]'},
        {id:'a4',x:272,y:44,w:52,h:44,t:'29',s:'[4]'},
        {id:'a5',x:330,y:44,w:52,h:44,t:'91',s:'[5]'},
        {id:'a6',x:388,y:44,w:52,h:44,t:'16',s:'[6]'},
        {id:'a7',x:446,y:44,w:52,h:44,t:'54',s:'[7]'},
        {id:'a8',x:504,y:44,w:52,h:44,t:'67',s:'[8]'},
        {id:'a9',x:562,y:44,w:52,h:44,t:'33',s:'[9]'},
        {id:'a10',x:620,y:44,w:52,h:44,t:'84',s:'[10]'},
        {id:'a11',x:678,y:44,w:52,h:44,t:'42',s:'[11]'},
        {id:'hk',x:40,y:146,w:150,h:52,t:'hash(42) % 12',s:'O(1) formula'},
        {id:'b0',x:250,y:146,w:105,h:52,t:'bucket [0..5]',s:'skipped'},
        {id:'b6',x:388,y:146,w:125,h:52,t:'bucket [6]: 42',s:'DIRECT HIT'},
        {id:'b7',x:545,y:146,w:105,h:52,t:'bucket [7..11]',s:'skipped'}
      ],
      edges:[['a0','a1'],['a1','a2'],['a2','a3'],['a3','a4'],['a4','a5'],['a5','a6'],['a6','a7'],['a7','a8'],['a8','a9'],['a9','a10'],['a10','a11'],['hk','b6']],
      scenarios:[
        {label:'Find 42 (at index 11)',code:'12 vs 1',tone:'ok',steps:[
          {n:'a0',p:'≠',lbl:'Array: فحص الخانة [0] (12 ≠ 42)',d:'في البحث الخطي لا نعرف مكان القيمة، فنفحص كل خانة بالتتابع.',st:'Linear: 1/12',lat:'O(n)',stop:'—'},
          {n:'a3',p:'≠',lbl:'Array: فحص الخانات [1]..[3]',d:'4 مقارنات وحتى الآن لم نجد القيمة.',st:'Linear: 4/12',lat:'O(n)',stop:'—'},
          {n:'a7',p:'≠',lbl:'Array: وصلنا للمنتصف [7]',d:'8 مقارنات — ومع مليون عنصر ستحتاج وسطيًا 500,000 مقارنة!',st:'Linear: 8/12',lat:'O(n)',stop:'—'},
          {n:'a11',p:'=',tone:'warn',lbl:'Array: وُجدت 42 بعد 12 مقارنة!',d:'احتاجت List.Contains(42) إلى 12 عملية مقارنة في نهاية المصفوفة.',st:'Linear: 12 ops',lat:'O(n)',stop:'12 ops'},
          {n:'hk',p:'#6',lbl:'Dictionary: حساب hash(42) % 12 = 6',d:'الآن لنبحث عن نفس القيمة في Hash Table / Dictionary: خطوة حسابية واحدة تحدد الخانة فورًا.',st:'Hash: compute',lat:'O(1)',stop:'—'},
          {n:'b6',p:'HIT',tone:'ok',lbl:'Dictionary: إصابة مباشرة في عملية واحدة!',d:'تحقق مباشر من bucket[6] ووجدنا 42 — مع 12 عنصرًا أو 10 ملايين عنصر يظل المتوسط O(1)!',st:'Hash: 1 op',lat:'O(1)',stop:'1 op'}
        ]},
        {label:'Missing Key (99)',code:'12 vs 1',tone:'err',steps:[
          {n:'a0',p:'≠',lbl:'Array: بداية المسح الكامل',d:'يبحث عن 99 بدءًا من أول عنصر.',st:'Linear: 1',lat:'O(n)',stop:'—'},
          {n:'a6',p:'≠',lbl:'Array: تجاوزنا المنتصف',d:'لا توجد أي إشارة تخبرنا أن 99 غير موجودة.',st:'Linear: 7',lat:'O(n)',stop:'—'},
          {n:'a11',p:'NO',tone:'err',lbl:'Array: تأكدنا من الغياب بعد 12 مقارنة',d:'أسوأ حالة في List.Contains عند عدم وجود العنصر: مسح كل العناصر بالكامل.',st:'Linear: 12 ops',lat:'O(n)',stop:'Miss=12'},
          {n:'hk',p:'#3',lbl:'Dictionary: حساب bucket(99)',d:'نذهب مباشرةً إلى الخانة المحسوبة فقط.',st:'Hash: compute',lat:'O(1)',stop:'—'},
          {n:'b6',p:'EMPTY',tone:'ok',lbl:'Dictionary: الخانة فارغة = غير موجود فورًا!',d:'عملية واحدة حسمت الغياب — لهذا نستخدم HashSet لتسريع عمليات التحقق بدل الحلقات المتداخلة O(n²).',st:'Hash: 1 op',lat:'O(1)',stop:'Miss=1'}
        ]}
      ]
    },

    'sql-index-seek':{
      badge:'INTERACTIVE · SQL',
      title:'B-Tree Index Seek مقابل Full Table Scan وترقيم Keyset',
      viewBox:'0 0 780 225',
      nodes:[
        {id:'root',x:320,y:22,w:140,h:48,t:'Root Page',s:'[1..500k | 500k+]'},
        {id:'br1',x:130,y:94,w:136,h:48,t:'Branch L1',s:'[1..250k]'},
        {id:'br2',x:510,y:94,w:136,h:48,t:'Branch R1',s:'[500k..1M]'},
        {id:'lf1',x:40,y:164,w:116,h:46,t:'Leaf 1..N',s:'scanned'},
        {id:'lf2',x:176,y:164,w:116,h:46,t:'Leaf 124',s:'id=1042 ✓'},
        {id:'lf3',x:312,y:164,w:116,h:46,t:'Leaf 125..M',s:'scanned'},
        {id:'lf4',x:448,y:164,w:116,h:46,t:'Leaf M+1..',s:'scanned'},
        {id:'lf5',x:584,y:164,w:152,h:46,t:'Keyset Tail',s:'WHERE id > lastId'}
      ],
      edges:[['root','br1'],['root','br2'],['br1','lf1'],['br1','lf2'],['br2','lf4'],['br2','lf5'],['lf1','lf2'],['lf2','lf3'],['lf3','lf4'],['lf4','lf5']],
      scenarios:[
        {label:'B-Tree Seek (3 Reads)',code:'3 I/O',tone:'ok',steps:[
          {n:'root',p:'P1',lbl:'قراءة صفحة الجذر (Root Page)',d:'يحتوي الـ B-Tree لـ 1M صف على 3 مستويات فقط. قراءة 1: 1042 أصغر من 500,000 → اذهب يسارًا.',st:'Logical Reads: 1',lat:'0.1 ms',stop:'—'},
          {n:'br1',p:'P2',lbl:'قراءة الفرع الداخلي (Branch L1)',d:'قراءة 2: يحدد النطاق الفرعي الذي يضم id=1042.',st:'Logical Reads: 2',lat:'0.2 ms',stop:'—'},
          {n:'lf2',p:'HIT',tone:'ok',lbl:'إصابة صفحة الأوراق (Leaf 124)',d:'قراءة 3: وصلنا للصف المطلوب فورًا (Covering Index يمنع Key Lookup الإضافي).',st:'Logical Reads: 3',lat:'0.4 ms',stop:'Seek Done'}
        ]},
        {label:'Full Table Scan (بطيء)',code:'SCAN',tone:'err',steps:[
          {n:'lf1',p:'IO',tone:'warn',lbl:'مسح الصفحات من البداية',d:'عند غياب الفهرس أو كتابة دالة غير SARGable مثل WHERE YEAR(CreatedAt)=2026 يضطر المحرك للمسح الكامل.',st:'Reads: 25%',lat:'12 ms',stop:'—'},
          {n:'lf2',p:'IO',tone:'warn',lbl:'متابعة القراءة (لا توقف رغم العثور!)',d:'قد يجد المحرك الصف ويستمر في فحص بقية الجدول لأن الفهرس غير متاح أو غير مرتّب.',st:'Reads: 50%',lat:'28 ms',stop:'—'},
          {n:'lf3',p:'IO',tone:'err',lbl:'استهلاك الـ Buffer Pool والـ CPU',d:'مسح الصفحات يطرد البيانات الساخنة من الذاكرة (Buffer Thrashing).',st:'Reads: 75%',lat:'46 ms',stop:'—'},
          {n:'lf4',p:'IO',tone:'err',lbl:'انتهاء المسح الكامل (100%)',d:'في جدول بملايين الصفوف يتحول الطلب من 0.4ms إلى عشرات أو مئات ms مع ضغط I/O عالٍ.',st:'Reads: 100%',lat:'64 ms',stop:'Scan Slow'}
        ]},
        {label:'Keyset vs OFFSET Pagination',code:'O(log N)',tone:'ok',steps:[
          {n:'root',p:'SEEK',lbl:'Keyset يبدأ من آخر id شوهد',d:'بدل OFFSET 500000 الذي يجلب ويرمي 500k صف، نكتب WHERE id > 500000 ORDER BY id LIMIT 20.',st:'Seek Start',lat:'0.1 ms',stop:'—'},
          {n:'br2',p:'P2',lbl:'القفز مباشرةً لموقع الصفحة 25,000',d:'لا يهم عمق الصفحة: زمن الصفحة الأولى ≈ زمن الصفحة 25,000!',st:'Logical Reads: 2',lat:'0.3 ms',stop:'—'},
          {n:'lf5',p:'20',tone:'ok',lbl:'قراءة 20 صفًا فقط وإرجاع nextCursor',d:'ثبات الزمن + عدم تكرار أو سقوط صفوف عند إدخال سجلات جديدة بالتوازي.',st:'Rows Read: 20',lat:'0.6 ms',stop:'Fast Page'}
        ]}
      ]
    },

    'docker-multistage':{
      badge:'INTERACTIVE · DOCKER',
      title:'Docker Multi-Stage Build وفعالية Layer Cache',
      viewBox:'0 0 780 215',
      nodes:[
        {id:'s1_base',x:24,y:44,w:128,h:58,t:'FROM sdk:9.0',s:'Stage 1: Build'},
        {id:'s1_csproj',x:172,y:44,w:136,h:58,t:'COPY *.csproj',s:'+ dotnet restore'},
        {id:'s1_src',x:328,y:44,w:136,h:58,t:'COPY . .',s:'+ dotnet publish'},
        {id:'s2_base',x:24,y:134,w:160,h:58,t:'FROM aspnet:9.0',s:'Stage 2: Slim (~220MB)'},
        {id:'s2_app',x:210,y:134,w:160,h:58,t:'COPY --from=build',s:'Published DLLs only'},
        {id:'s2_user',x:396,y:134,w:146,h:58,t:'USER $APP_UID',s:'Non-root hardened'},
        {id:'img',x:576,y:86,w:176,h:70,t:'Production Image',s:'~220MB (no SDK/src!)'}
      ],
      edges:[['s1_base','s1_csproj'],['s1_csproj','s1_src'],['s1_src','s2_app'],['s2_base','s2_app'],['s2_app','s2_user'],['s2_user','img']],
      scenarios:[
        {label:'Clean Build (أول مرة)',code:'~220MB',tone:'ok',steps:[
          {n:'s1_base',p:'PULL',lbl:'تنزيل صورة SDK للبناء فقط (~850MB)',d:'تُستخدم مرحلة البناء لتصريف الكود؛ لن تدخل أدوات البناء ولا NuGet cache إلى الصورة النهائية.',st:'SDK: 850MB',lat:'Cold',stop:'—'},
          {n:'s1_csproj',p:'REST',lbl:'نسخ *.csproj ثم dotnet restore',d:'ننسخ ملفات المشاريع قبل الكود لكي نخزّن حزم NuGet في طبقة مستقلة.',st:'Building Layer',lat:'Cold',stop:'—'},
          {n:'s1_src',p:'PUB',lbl:'نسخ الشيفرة وdotnet publish',d:'يُبنى ناتج Release داخل /app/publish.',st:'Publishing',lat:'Cold',stop:'—'},
          {n:'s2_base',p:'SLIM',lbl:'البدء بصورة Runtime نظيفة',d:'تبدأ المرحلة الثانية من aspnet:9.0 الخفيفة بدل SDK الثقيلة.',st:'Base: ~220MB',lat:'Stage 2',stop:'—'},
          {n:'s2_app',p:'COPY',lbl:'نسخ مخرجات Publish فقط',d:'تُترك الشيفرة المصدرية وحزم البناء خلفًا، فلا توجد أسرار أو ملفات تطوير في الإنتاج.',st:'Artifact Only',lat:'Stage 2',stop:'—'},
          {n:'s2_user',p:'SEC',tone:'ok',lbl:'التشغيل بمستخدم غير root',d:'تقليل سطح الهجوم لو تم اختراق التطبيق داخل الحاوية.',st:'Non-Root',lat:'Hardened',stop:'—'},
          {n:'img',p:'OK',tone:'ok',lbl:'صورة إنتاجية ~220MB بدل ~850MB!',d:'أسرع في الـ pull والنشر على Kubernetes وأصغر سطح هجوم بكثير.',st:'Final: ~220MB',lat:'-74% Size',stop:'Ready'}
        ]},
        {label:'Edit .cs Only (Cache HIT)',code:'FAST',tone:'ok',steps:[
          {n:'s1_base',p:'HIT',tone:'cached',lbl:'FROM sdk:9.0 — CACHED',d:'لم يتغير السطر ولا الصورة الأساسية.',st:'CACHE HIT',lat:'0s',stop:'—'},
          {n:'s1_csproj',p:'HIT',tone:'cached',lbl:'COPY *.csproj + restore — CACHED!',d:'لأن تعديلك كان في ملف .cs فقط ولم يتغير *.csproj، يعيد Docker استخدام طبقة استعادة الحزم كاملة فورًا!',st:'CACHE HIT',lat:'0s',stop:'—'},
          {n:'s1_src',p:'BUILD',tone:'warn',lbl:'إعادة بناء الشيفرة فقط',d:'تُنفَّذ فقط الطبقات التي تبدأ من ملفات .cs المعدّلة.',st:'REBUILD',lat:'4s',stop:'—'},
          {n:'s2_app',p:'COPY',lbl:'نسخ DLL الجديدة للمرحلة الثانية',d:'طبقة runtime الأساسية تبقى مخزنة مؤقتًا (CACHED).',st:'Update Layer',lat:'1s',stop:'—'},
          {n:'img',p:'5s',tone:'ok',lbl:'بناء سريع في ~5 ثوانٍ!',d:'هذا بالضبط سبب فصل COPY *.csproj قبل COPY . . في كل Dockerfile احترافي.',st:'Total: ~5s',lat:'HIT x3',stop:'Fast CI'}
        ]},
        {label:'Edit .csproj (Cache MISS)',code:'REBUILD',tone:'warn',steps:[
          {n:'s1_base',p:'HIT',tone:'cached',lbl:'FROM sdk:9.0 — CACHED',d:'الصورة الأساسية ما زالت مخزنة.',st:'CACHE HIT',lat:'0s',stop:'—'},
          {n:'s1_csproj',p:'MISS',tone:'err',lbl:'تغيير *.csproj يكسر Cache الطبقة!',d:'أي تعديل في الحزم يبطل طبقة restore وكل الطبقات التي تليها في Dockerfile.',st:'CACHE MISS',lat:'22s',stop:'—'},
          {n:'s1_src',p:'MISS',tone:'warn',lbl:'إعادة publish بسبب كسر الطبقة السابقة',d:'يتسلسل إبطال الـ cache من أعلى لأسفل.',st:'REBUILD',lat:'6s',stop:'—'},
          {n:'img',p:'28s',tone:'warn',lbl:'بناء كامل للطبقات التابعة (~28s)',d:'لهذا نرتّب تعليمات Dockerfile من الأقل تغيّرًا إلى الأكثر تغيّرًا.',st:'Total: ~28s',lat:'MISS x2',stop:'Rebuilt'}
        ]}
      ]
    },

    'system-design-flow':{
      badge:'INTERACTIVE · SYSTEM DESIGN',
      title:'تدفق الزيارات في معمارية ويب موزّعة وقابلة للتوسّع',
      viewBox:'0 0 820 225',
      nodes:[
        {id:'cli',x:12,y:80,w:84,h:58,t:'Clients',s:'Web/Mobile'},
        {id:'cdn',x:116,y:80,w:86,h:58,t:'CDN / WAF',s:'Edge/DDoS'},
        {id:'lb',x:222,y:80,w:88,h:58,t:'Load Bal.',s:'L7 / TLS'},
        {id:'api',x:330,y:80,w:102,h:58,t:'API Pool',s:'Stateless xN'},
        {id:'redis',x:470,y:22,w:122,h:56,t:'Redis Cache',s:'TTL + Jitter'},
        {id:'db',x:470,y:134,w:122,h:58,t:'Primary DB',s:'Writes + Outbox'},
        {id:'rep',x:632,y:134,w:160,h:58,t:'Read Replica',s:'Async Reads'},
        {id:'mq',x:632,y:22,w:160,h:56,t:'Queue / Worker',s:'Idempotent jobs'}
      ],
      edges:[['cli','cdn'],['cdn','lb'],['lb','api'],['api','redis'],['api','db'],['db','rep'],['db','mq']],
      scenarios:[
        {label:'Cache Hit (~4ms)',code:'HIT · 4ms',tone:'ok',steps:[
          {n:'cli',p:'GET',lbl:'طلب قراءة بيانات المنتج',d:'يرسل العميل GET /products/42.',st:'Read',lat:'0 ms',stop:'—'},
          {n:'cdn',p:'WAF',lbl:'فحص Edge وDDoS وتمرير الطلب',d:'إذا لم يكن الملف ساكنًا في الـ CDN يمرّ الطلب عبر WAF نحو Load Balancer.',st:'Edge Pass',lat:'1 ms',stop:'—'},
          {n:'lb',p:'LB',lbl:'توزيع الحمل على Stateless API',d:'يختار Load Balancer نسخة API سليمة (Readiness Probe OK).',st:'Balanced',lat:'2 ms',stop:'—'},
          {n:'api',p:'API',lbl:'فحص Redis أولًا (Cache-Aside)',d:'تقرأ الخدمة المفتاح tenant:prod:42 من Redis.',st:'Lookup',lat:'3 ms',stop:'—'},
          {n:'redis',p:'HIT',tone:'ok',lbl:'Redis Cache HIT — لم نلمس DB!',d:'البيانات جاهزة في الذاكرة وتُرجع خلال أجزاء من ms دون استهلاك اتصالات PostgreSQL.',st:'CACHE HIT',lat:'4 ms',stop:'Done'},
          {n:'cli',p:'200',ret:'ok',lbl:'رد سريع جدًا (4ms)',d:'في أوقات الذروة يتحمّل Redis عشرات آلاف الطلبات/ثانية بتكلفة أقل بكثير.',st:'200 OK',lat:'4 ms',stop:'Fast Path'}
        ]},
        {label:'Cache Miss (~38ms)',code:'MISS · 38ms',tone:'warn',steps:[
          {n:'api',p:'GET',lbl:'بداية طلب غير مخزّن مؤقتًا',d:'نفس المسار عبر CDN → LB → API Pool.',st:'Lookup',lat:'2 ms',stop:'—'},
          {n:'redis',p:'MISS',tone:'warn',lbl:'Redis Cache MISS',d:'المفتاح غير موجود أو انتهت صلاحيته (TTL + Jitter لتجنب Stampede).',st:'CACHE MISS',lat:'4 ms',stop:'—'},
          {n:'rep',p:'SQL',lbl:'استعلام Read Replica',d:'توجّه القراءة إلى Read Replica لتخفيف الحمل عن Primary DB.',st:'Replica Query',lat:'29 ms',stop:'—'},
          {n:'redis',p:'SET',tone:'ok',lbl:'ملء الـ Cache (مع TTL عشوائي)',d:'يُحفظ الناتج في Redis لمنع تكرار نفس الاستعلام (Singleflight يحمي من Thundering Herd).',st:'Populated',lat:'33 ms',stop:'—'},
          {n:'cli',p:'200',ret:'ok',lbl:'إرجاع الرد للعميل (~38ms)',d:'الطلب التالي لنفس المفتاح سيكون HIT بـ 4ms فقط.',st:'200 OK',lat:'38 ms',stop:'Filled'}
        ]},
        {label:'Write + Transactional Outbox',code:'ATOMIC',tone:'ok',steps:[
          {n:'api',p:'POST',lbl:'طلب إنشاء طلب شراء (Idempotency-Key)',d:'تتحقق الـ API من مفتاح منع التكرار قبل بدء الـ transaction.',st:'Write',lat:'2 ms',stop:'—'},
          {n:'db',p:'TX',tone:'ok',lbl:'حفظ الطلب + حدث Outbox في Transaction واحدة!',d:'نكتب سجل الطلب وسجل OutboxMessage معًا ذريًا — لا مشكلة Dual Write ولا ضياع أحداث عند تعطل الشبكة.',st:'ACID Commit',lat:'14 ms',stop:'—'},
          {n:'mq',p:'JOB',tone:'ok',lbl:'نشر الحدث ومعالجة Worker بشكل Idempotent',d:'يلتقط Outbox Publisher الحدث وينشره للطابور لإرسال البريد وتحديث الفهرس مع أمان إعادة التنفيذ.',st:'Async OK',lat:'Async',stop:'Consistent'},
          {n:'redis',p:'DEL',tone:'warn',lbl:'إبطال مفتاح الـ Cache القديم',d:'تُحذف مفاتيح الكتالوج/المخزون المتأثرة لضمان حداثة القراءات.',st:'Invalidated',lat:'16 ms',stop:'Consistent'}
        ]},
        {label:'Traffic Spike (Circuit Breaker)',code:'10x LOAD',tone:'err',steps:[
          {n:'cdn',p:'10x',tone:'warn',lbl:'قفزة زيارات 10 أضعاف',d:'يتحمّل CDN/Edge الموجة الأولى ويطبّق Rate Limiting على مستوى Tenant.',st:'Throttled',lat:'—',stop:'—'},
          {n:'api',p:'HPA',tone:'ok',lbl:'التوسع الأفقي للـ Stateless API Pool',d:'لأن الخدمات بلا حالة محلية (Stateless)، تضيف Kubernetes نسخًا جديدة فورًا.',st:'Scale Out',lat:'—',stop:'—'},
          {n:'db',p:'FULL',tone:'err',lbl:'حماية قاعدة البيانات عبر Bulkhead',d:'لو اقترب Pool الاتصال من الامتلاء يفتح Circuit Breaker مؤقتًا ويرجع بيانات قديمة مقبولة أو 429 بدل الانهيار الشامل.',st:'Protected',lat:'Degraded',stop:'No Cascade'}
        ]}
      ]
    },

    'llm-inference':{
      badge:'INTERACTIVE · LLM',
      title:'مرحلتي Prefill وDecode + ذاكرة KV Cache',
      viewBox:'0 0 780 215',
      nodes:[
        {id:'prompt',x:20,y:60,w:122,h:66,t:'Prompt Tokens',s:'[T1 T2 T3 T4 T5]'},
        {id:'prefill',x:172,y:60,w:136,h:66,t:'Prefill (GPU)',s:'Parallel · Compute'},
        {id:'kv',x:338,y:60,w:128,h:66,t:'KV Cache',s:'VRAM (O(L))'},
        {id:'decode',x:496,y:60,w:136,h:66,t:'Decode Loop',s:'1 tok/step · MemBW'},
        {id:'out',x:660,y:60,w:102,h:66,t:'SSE Stream',s:'TTFT + TPOT'}
      ],
      edges:[['prompt','prefill'],['prefill','kv'],['kv','decode'],['decode','out']],
      scenarios:[
        {label:'With KV Cache (الإنتاج)',code:'FAST TPOT',tone:'ok',steps:[
          {n:'prompt',p:'512t',lbl:'إدخال 512 Token دفعة واحدة',d:'يدخل الـ prompt كاملًا معًا ويمكن معالجته بالتوازي على GPU.',st:'Prompt: 512t',lat:'0 ms',stop:'—'},
          {n:'prefill',p:'MAT',tone:'ok',lbl:'Prefill بالتوازي — يحسب TTFT',d:'تحسب مصفوفات K وV لجميع توكنات الـ prompt في خطوة متوازية واحدة (Compute-Bound).',st:'Prefill OK',lat:'180 ms',stop:'TTFT'},
          {n:'kv',p:'SAVE',tone:'ok',lbl:'تخزين K وV في KV Cache',d:'تُحفظ النتائج داخل ذاكرة GPU (VRAM) حتى لا يعاد حسابها لكل توكن جديد.',st:'KV Stored',lat:'185 ms',stop:'—'},
          {n:'decode',p:'t+1',lbl:'Decode لتوليد التوكن التالي (1..N)',d:'يقرأ الـ Decoder من KV Cache ويحسب توكنًا واحدًا فقط في كل خطوة (Memory-Bandwidth-Bound).',st:'TPOT: ~18ms',lat:'203 ms',stop:'—'},
          {n:'out',p:'SSE',tone:'ok',lbl:'بث متدفق سريع للمستخدم',d:'TTFT = 180ms (زمن أول حرف) وTPOT = 18ms/token ثابت تقريبًا مع طول الإجابة القصير.',st:'Stream OK',lat:'Smooth',stop:'Done'}
        ]},
        {label:'Without KV Cache (إعادة حساب)',code:'O(n²) SLOW',tone:'err',steps:[
          {n:'prompt',p:'512t',lbl:'البدء بنفس الـ prompt',d:'ندخل 512 token.',st:'Prompt: 512t',lat:'0 ms',stop:'—'},
          {n:'prefill',p:'512',tone:'warn',lbl:'توليد التوكن #1 (حساب 512 توكن)',d:'الخطوة الأولى تشبه الحالة العادية.',st:'Step 1: 512t',lat:'180 ms',stop:'—'},
          {n:'prefill',p:'513',tone:'err',lbl:'إعادة حساب 513 توكن من الصفر!',d:'بلا KV Cache يعيد النموذج ضرب كل الـ K/V السابقة لكل توكن جديد.',st:'Step 2: 513t',lat:'361 ms',stop:'—'},
          {n:'decode',p:'O(n²)',tone:'err',lbl:'انفجار زمني عند التوكن #100',d:'بدل ثوانٍ معدودة يتضاعف الحمل تربيعيًا ويصبح TPOT بطيئًا للغاية ومكلفًا جدًا.',st:'100x Recompute',lat:'~18 s!',stop:'Unusable'}
        ]}
      ]
    },

    'rag-pipeline':{
      badge:'INTERACTIVE · RAG',
      title:'خط أنابيب Enterprise Hybrid RAG مع عزل ACL',
      viewBox:'0 0 820 218',
      nodes:[
        {id:'q',x:12,y:76,w:78,h:60,t:'Query',s:'User + JWT'},
        {id:'acl',x:110,y:76,w:88,h:60,t:'ACL Filter',s:'Tenant/Role'},
        {id:'bm25',x:220,y:24,w:106,h:54,t:'BM25 Lexical',s:'Exact IDs'},
        {id:'vec',x:220,y:126,w:106,h:54,t:'Dense Vector',s:'Semantic'},
        {id:'rrf',x:350,y:76,w:86,h:60,t:'RRF Fusion',s:'Top-40'},
        {id:'rerank',x:458,y:76,w:92,h:60,t:'Reranker',s:'Top-6'},
        {id:'budget',x:572,y:76,w:96,h:60,t:'Prompt + Guard',s:'Token Budget'},
        {id:'llm',x:690,y:76,w:112,h:60,t:'LLM + Cite',s:'Grounded Answer'}
      ],
      edges:[['q','acl'],['acl','bm25'],['acl','vec'],['bm25','rrf'],['vec','rrf'],['rrf','rerank'],['rerank','budget'],['budget','llm']],
      scenarios:[
        {label:'Full Hybrid RAG',code:'GROUNDED',tone:'ok',steps:[
          {n:'q',p:'Q',lbl:'وصول سؤال المستخدم مع هويته',d:'مثال: "ما سياسة إرجاع الطلب رقم ORD-442؟" مع JWT يحمل tenant_id وroles.',st:'Auth OK',lat:'0 ms',stop:'—'},
          {n:'acl',p:'RLS',tone:'ok',lbl:'تطبيق فلتر الصلاحيات قبل البحث (Pre-Retrieval)',d:'نحصر نطاق الفهرسة على tenant_id ومجموعات المستخدم فقط لمنع تسريب مستندات أي عميل آخر.',st:'Tenant Isolated',lat:'3 ms',stop:'—'},
          {n:'bm25',p:'LEX',lbl:'بحث BM25 اللفظي',d:'يلتقط الكود الدقيق ORD-442 الذي قد تضيعه الـ Embeddings وحدها.',st:'Top-25 Lex',lat:'16 ms',stop:'—'},
          {n:'vec',p:'VEC',lbl:'بحث Vector الدلالي',d:'يفهم المعنى المرادف مثل "استرداد" و"إرجاع" حتى لو اختلفت الصياغة.',st:'Top-25 Vec',lat:'28 ms',stop:'—'},
          {n:'rrf',p:'RRF',tone:'ok',lbl:'دمج النتائج بـ Reciprocal Rank Fusion',d:'تُوحَّد قوائم الترتيب دون تعارض مقاييس الدرجات وتُختار أفضل 40 مقطعًا.',st:'Merged Top-40',lat:'32 ms',stop:'—'},
          {n:'rerank',p:'TOP6',tone:'ok',lbl:'إعادة ترتيب دقيقة بـ Cross-Encoder Reranker',d:'يرفع أدق 6 مقاطع ويقلل الضجيج داخل نافذة السياق.',st:'Top-6 Precision',lat:'92 ms',stop:'—'},
          {n:'budget',p:'SAFE',lbl:'ضبط ميزانية التوكن وفحص Injection',d:'تُحاط المقاطع كبيانات غير موثوقة وتُحترم سعة الـ Prompt Budget.',st:'Guarded',lat:'98 ms',stop:'—'},
          {n:'llm',p:'CITE',tone:'ok',lbl:'توليد الإجابة مع استشهادات موثّقة',d:'كل معلومة تحمل رابط المقطع المصدر [1][2]، أو اعتذار صريح (Abstention) عند غياب الدليل.',st:'Grounded OK',lat:'~420 ms',stop:'Cited'}
        ]},
        {label:'ACL Blocked (أمان)',code:'0 LEAK',tone:'err',steps:[
          {n:'q',p:'Q',lbl:'مستخدم يحاول الاستعلام عن مستندات Tenant آخر',d:'سؤال يطلب تفاصيل عقد شركة أخرى.',st:'Tenant A',lat:'0 ms',stop:'—'},
          {n:'acl',p:'DENY',ret:'err',tone:'err',lbl:'المنع الحتمي قبل الاسترجاع!',d:'لأن ACL يعمل كشرط قبل الترتيب وليس بعد توليد الإجابة، ترجع مجموعة المقاطع فارغة صفرًا.',st:'0 Chunks',lat:'3 ms',stop:'ACL Pre-Filter'},
          {n:'llm',p:'ABST',tone:'ok',lbl:'رد آمن بالرفض (Abstention)',d:'النموذج لم يرَ المستند أصلًا فيستحيل تسريب أي سطر منه حتى مع Prompt Injection!',st:'Zero Leak',lat:'4 ms',stop:'Safe'}
        ]}
      ]
    },

    'agent-mcp-loop':{
      badge:'INTERACTIVE · MCP AGENT',
      title:'دورة الوكيل الذكي المقيّدة وبروتوكول MCP',
      viewBox:'0 0 800 218',
      nodes:[
        {id:'goal',x:14,y:76,w:84,h:60,t:'Goal',s:'Task + Budget'},
        {id:'plan',x:120,y:76,w:92,h:60,t:'LLM Plan',s:'Choose Tool'},
        {id:'schema',x:234,y:76,w:102,h:60,t:'Schema Check',s:'JSON Strict'},
        {id:'gate',x:358,y:76,w:102,h:60,t:'Approval Gate',s:'Risk/Policy'},
        {id:'mcp',x:482,y:76,w:104,h:60,t:'MCP Tool',s:'Sandboxed'},
        {id:'obs',x:608,y:76,w:88,h:60,t:'Observe',s:'Validate Out'},
        {id:'done',x:716,y:76,w:72,h:60,t:'Finish',s:'Cited/Log'}
      ],
      edges:[['goal','plan'],['plan','schema'],['schema','gate'],['gate','mcp'],['mcp','obs'],['obs','done']],
      scenarios:[
        {label:'Read Tool (تلقائي آمن)',code:'AUTO OK',tone:'ok',steps:[
          {n:'goal',p:'INIT',lbl:'استلام هدف المستخدم + سقف الخطوات والتكلفة',d:'مثال: max_steps=5, max_cost=$0.10 لمنع الحلقات المفتوحة.',st:'Step 1/5',lat:'$0.00',stop:'—'},
          {n:'plan',p:'CALL',lbl:'النموذج يختار أداة get_order_status',d:'يصدر طلب استدعاء منظمًا (Structured Tool Call) عبر عميل MCP.',st:'Step 1/5',lat:'$0.01',stop:'—'},
          {n:'schema',p:'OK',tone:'ok',lbl:'التحقق من JSON Schema',d:'نتحقق أن order_id نص صالح ولا توجد حقول غير مسموحة قبل أي تنفيذ.',st:'Schema Valid',lat:'$0.01',stop:'—'},
          {n:'gate',p:'READ',tone:'ok',lbl:'سياسة المخاطر: قراءة فقط = مسموح',d:'أدوات القراءة المقيّدة بالـ Tenant تُنفَّذ دون إزعاج المستخدم.',st:'Auto Allowed',lat:'$0.01',stop:'—'},
          {n:'mcp',p:'MCP',tone:'ok',lbl:'تنفيذ الأداة داخل MCP Server معزول',d:'تُنفَّذ بصلاحيات أقل امتياز (Least Privilege) وتُعاد البيانات فقط.',st:'Executed',lat:'$0.01',stop:'—'},
          {n:'obs',p:'OBS',lbl:'معالجة النتيجة كبيانات غير موثوقة',d:'لا نثق بأي تعليمات نصية قد تأتي داخل ناتج الأداة (Indirect Injection Guard).',st:'Observed',lat:'$0.02',stop:'—'},
          {n:'done',p:'DONE',tone:'ok',lbl:'إجابة موثّقة وسجل تدقيق كامل',d:'تمت المهمة في خطوة واحدة مع TraceId كامل.',st:'Complete',lat:'$0.02',stop:'Verified'}
        ]},
        {label:'Write Tool (موافقة بشرية)',code:'HITL',tone:'warn',steps:[
          {n:'plan',p:'REF',tone:'warn',lbl:'الوكيل يقترح refund_order($140)',d:'هذه أداة كتابة ذات أثر مالي لا يمكن التراجع عنه بسهولة.',st:'Step 2/5',lat:'$0.03',stop:'—'},
          {n:'schema',p:'OK',lbl:'Schema صالح ولكن العملية عالية المخاطر',d:'يتطابق المعامل مع JSON Schema لكن تصنيف الأداة = HIGH RISK.',st:'Risk: HIGH',lat:'$0.03',stop:'—'},
          {n:'gate',p:'WAIT',tone:'warn',lbl:'توقّف إجباري عند Human Approval Gate!',d:'يُعرض ملخص الإجراء للمستخدم/المشرف مع زر تأكيد أو رفض — لا تنفيذ قبل الموافقة.',st:'Awaiting Human',lat:'PAUSED',stop:'HITL Gate'},
          {n:'mcp',p:'RUN',tone:'ok',lbl:'تنفيذ بعد الموافقة بـ Idempotency Key',d:'يُنفَّذ الاسترداد مرة واحدة فقط بعد وصول توقيع الموافقة.',st:'Executed x1',lat:'$0.04',stop:'Approved'},
          {n:'done',p:'LOG',tone:'ok',lbl:'توثيق من وافق ومتى وبأي معرّف',d:'سجل تدقيق جاهز للامتثال والمحاسبة.',st:'Audited',lat:'$0.04',stop:'Done'}
        ]},
        {label:'Loop Budget Stop (حماية التكلفة)',code:'TRIPPED',tone:'err',steps:[
          {n:'goal',p:'CAP',lbl:'سقف الميزانية max_steps=5',d:'يفترض النظام أن أي وكيل يدور أكثر من 5 مرات دخل حلقة غير منتجة.',st:'Budget: 5',lat:'$0.00',stop:'—'},
          {n:'obs',p:'ERR',tone:'warn',lbl:'الأداة فشلت وأعاد الوكيل المحاولة',d:'Step 3 → 4 → 5 بدون تقدم فعلي أو تغيّر في المدخلات.',st:'Step 5/5',lat:'$0.09',stop:'—'},
          {n:'gate',p:'STOP',ret:'err',tone:'err',lbl:'Circuit Breaker يوقف الحلقة فورًا!',d:'يتوقّف الوكيل بأمان، يعرض آخر نتيجة جزئية ويسجّل الحدث لتفادي استنزاف الفاتورة.',st:'HALTED',lat:'$0.10 CAP',stop:'Circuit Stop'}
        ]}
      ]
    },

    'capstone-e2e':{
      badge:'INTERACTIVE · CAPSTONE',
      title:'المعمارية الكاملة لمشروع التخرج ShopCore AI (المجالات 01–16)',
      viewBox:'0 0 840 250',
      nodes:[
        {id:'ui',x:12,y:92,w:102,h:66,t:'Angular SSE',s:'D08 · Signals'},
        {id:'gw',x:138,y:92,w:108,h:66,t:'.NET Gateway',s:'D04/D06 · JWT'},
        {id:'rc',x:274,y:24,w:116,h:56,t:'Semantic Cache',s:'D05 · Redis'},
        {id:'pg',x:274,y:160,w:116,h:56,t:'Postgres + RLS',s:'D05/D07 · Outbox'},
        {id:'rag',x:424,y:92,w:116,h:66,t:'Hybrid RAG+MCP',s:'D11/D12/D13'},
        {id:'ops',x:572,y:24,w:122,h:56,t:'OTel + Eval CI',s:'D14 · Guardrails'},
        {id:'k8s',x:572,y:160,w:122,h:56,t:'K8s + FinOps',s:'D09/D16 · Canary'},
        {id:'out',x:722,y:92,w:104,h:66,t:'User Value',s:'SLA + Profit'}
      ],
      edges:[['ui','gw'],['gw','rc'],['gw','pg'],['rc','rag'],['pg','rag'],['gw','rag'],['rag','ops'],['pg','k8s'],['ops','out'],['k8s','out'],['rag','out']],
      scenarios:[
        {label:'SSE Ask + Hybrid RAG',code:'<450ms TTFT',tone:'ok',steps:[
          {n:'ui',p:'SSE',lbl:'Angular يرسل السؤال ويفتح SSE Stream',d:'Domain 08: واجهة Signals مع AbortController لإيقاف التوليد وحفظ التكلفة.',st:'UI Ready',lat:'0 ms',stop:'—'},
          {n:'gw',p:'JWT',tone:'ok',lbl:'.NET Gateway تتحقق من الهوية وحجز التوكن الذري',d:'Domains 04/06: JWT + Rate Limit + Pre-Call Token Reservation يمنع تجاوز الباقة.',st:'Quota Locked',lat:'14 ms',stop:'—'},
          {n:'rc',p:'CHK',lbl:'فحص Redis Semantic Cache أولًا',d:'Domain 05: إن طابق سؤال سابق بنفس المعنى والـ Tenant تُوفَّر تكلفة الـ LLM فورًا.',st:'Cache Checked',lat:'19 ms',stop:'—'},
          {n:'rag',p:'RAG',tone:'ok',lbl:'Hybrid RAG (BM25+pgvector+RRF) + أدوات MCP',d:'Domains 11/12/13: عزل ACL قبل البحث + Reranker + قوالب Structured Output.',st:'Grounded Ctx',lat:'140 ms',stop:'—'},
          {n:'ops',p:'TEL',tone:'ok',lbl:'تسجيل TraceId وفحص Guardrails والتكلفة',d:'Domain 14: تتبّع OpenTelemetry + كشف PII/Injection + تسوية فرق التوكن الفعلي.',st:'Traced',lat:'390 ms',stop:'—'},
          {n:'out',p:'VAL',tone:'ok',lbl:'بث الإجابة مع الاستشهادات وهامش ربح محسوب',d:'Domain 16: كل استجابة مقاسة بزمن TTFT وتكلفتها الدقيقة مقابل اشتراك العميل.',st:'TTFT OK',lat:'410 ms',stop:'Shipped'}
        ]},
        {label:'Checkout + Outbox',code:'ACID SAFE',tone:'ok',steps:[
          {n:'ui',p:'BUY',lbl:'إتمام الطلب بـ Idempotency-Key',d:'يمنع النقر المزدوج خصم المبلغ مرتين.',st:'Idempotent',lat:'0 ms',stop:'—'},
          {n:'gw',p:'AUTH',lbl:'التحقق من الملكية والمخزون',d:'منع IDOR وفحص TenantId.',st:'Authorized',lat:'10 ms',stop:'—'},
          {n:'pg',p:'TX',tone:'ok',lbl:'حفظ الطلب + Outbox في Transaction واحدة',d:'PostgreSQL مع RLS لعزل الشركات وOptimistic Concurrency لحماية المخزون.',st:'Committed',lat:'28 ms',stop:'—'},
          {n:'k8s',p:'WRK',tone:'ok',lbl:'معالجة Worker داخل Kubernetes',d:'نشر الأحداث وإصدار الفاتورة وتحديث فهرس RAG بشكل غير متزامن مع Readiness Probes.',st:'Async Done',lat:'Async',stop:'Reliable'}
        ]},
        {label:'CI Eval + Canary Release',code:'SAFE SHIP',tone:'ok',steps:[
          {n:'ops',p:'EVAL',tone:'ok',lbl:'بوابة Paired CI Eval قبل أي نشر',d:'Domain 14: مقارنة الـ Prompt/Model الجديد ضد Golden Set ومعايرة Cohen’s Kappa.',st:'Gate PASS',lat:'CI',stop:'—'},
          {n:'k8s',p:'10%',tone:'warn',lbl:'طرح تدريجي Canary لـ 10% من الزيارات',d:'Domain 09: مراقبة SLO Burn Rate وكلفة كل Tenant لحظيًا.',st:'Canary 10%',lat:'Rollout',stop:'—'},
          {n:'out',p:'100%',tone:'ok',lbl:'ترقية 100% أو Rollback تلقائي',d:'كل مكوّن من Domain 01 حتى Domain 16 يعمل معًا في خط إنتاج واحد متكامل.',st:'Production',lat:'Live',stop:'Capstone OK'}
        ]}
      ]
    }
  };

  /* ---------- Renderer ---------- */
  function centerOf(n){return {x:n.x+n.w/2,y:n.y+n.h/2};}
  function makeEdgeKey(a,b){return a+'->'+b;}

  function hydrate(fig){
    if(fig.dataset.animReady==='1')return;
    var key=fig.getAttribute('data-anim');
    var spec=SPECS[key];
    if(!spec)return;
    fig.dataset.animReady='1';
    fig.classList.add('is-ready');

    var cap=fig.querySelector('figcaption');
    var head=h('div','enc-anim-head');
    head.appendChild(h('span','enc-anim-badge',spec.badge));
    head.appendChild(h('div','enc-anim-title',spec.title));

    var tabs=h('div','enc-anim-scenarios');
    tabs.setAttribute('role','group');
    tabs.setAttribute('aria-label','سيناريوهات المحاكاة');

    var stage=h('div','enc-anim-stage');
    var svg=mk('svg',{viewBox:spec.viewBox,role:'img','aria-label':spec.title});
    var defs=mk('defs');
    var mDef=mk('marker',{id:'ea-mk-'+key+'-'+Math.floor(Math.random()*99999),viewBox:'0 0 10 10',refX:'8',refY:'5',markerWidth:'5',markerHeight:'5',orient:'auto'});
    mDef.appendChild(mk('path',{d:'M1 1l8 4-8 4z',fill:'var(--border-strong)'}));
    defs.appendChild(mDef);
    svg.appendChild(defs);

    var nMap={};
    spec.nodes.forEach(function(n){nMap[n.id]=n;});

    var edgeEls={};
    var edgeG=mk('g');
    spec.edges.forEach(function(pair){
      var a=nMap[pair[0]],b=nMap[pair[1]];
      if(!a||!b)return;
      var ca=centerOf(a),cb=centerOf(b);
      var ln=mk('line',{x1:ca.x,y1:ca.y,x2:cb.x,y2:cb.y,'class':'ea-edge'});
      edgeG.appendChild(ln);
      edgeEls[makeEdgeKey(pair[0],pair[1])]=ln;
      edgeEls[makeEdgeKey(pair[1],pair[0])]=ln;
    });
    svg.appendChild(edgeG);

    var nodeEls={};
    var nodeG=mk('g');
    spec.nodes.forEach(function(n){
      var g=mk('g',{'class':'ea-node','data-nid':n.id});
      g.appendChild(mk('rect',{x:n.x,y:n.y,width:n.w,height:n.h,rx:9}));
      var c=centerOf(n);
      g.appendChild(mk('text',{'class':'ea-ntitle',x:c.x,y:c.y-4},n.t));
      g.appendChild(mk('text',{'class':'ea-nsub',x:c.x,y:c.y+13},n.s));
      nodeG.appendChild(g);
      nodeEls[n.id]=g;
    });
    svg.appendChild(nodeG);

    // Moving packet group
    var pktRing=mk('circle',{'class':'ea-pkt-ring',r:18,cx:0,cy:0});
    var pktCircle=mk('circle',{'class':'ea-pkt',r:15,cx:0,cy:0,fill:'var(--accent)'});
    var pktLbl=mk('text',{'class':'ea-pkt-lbl',x:0,y:0},'');
    var pktG=mk('g',{style:'pointer-events:none;opacity:0'});
    pktG.appendChild(pktRing);
    pktG.appendChild(pktCircle);
    pktG.appendChild(pktLbl);
    svg.appendChild(pktG);
    stage.appendChild(svg);

    var prog=h('div','enc-anim-progress');
    var progBar=h('i');
    prog.appendChild(progBar);

    var metrics=h('div','enc-anim-metrics');
    var log=h('div','enc-anim-log');
    var logTitle=h('div','ea-lt');
    var logDesc=h('p','ea-ld');
    log.appendChild(logTitle);
    log.appendChild(logDesc);

    var ctrl=h('div','enc-anim-ctrl');
    var bPlay=h('button','enc-anim-btn primary','▶ تشغيل');
    bPlay.type='button';
    var bPrev=h('button','enc-anim-btn','→ السابق');
    bPrev.type='button';
    var bNext=h('button','enc-anim-btn','← التالي');
    bNext.type='button';
    var bReset=h('button','enc-anim-btn','↺ إعادة');
    bReset.type='button';
    var stepCnt=h('span','enc-anim-stepcount','0 / 0');
    ctrl.appendChild(bPlay);ctrl.appendChild(bPrev);ctrl.appendChild(bNext);ctrl.appendChild(bReset);ctrl.appendChild(stepCnt);

    // State
    var scIdx=0,stIdx=0,timer=null,playing=false;

    function stopPlay(){
      playing=false;
      if(timer){clearInterval(timer);timer=null;}
      bPlay.textContent='▶ تشغيل';
    }
    function startPlay(){
      var sc=spec.scenarios[scIdx];
      if(stIdx>=sc.steps.length-1)stIdx=0;
      playing=true;
      bPlay.textContent='⏸ إيقاف';
      renderStep();
      timer=setInterval(function(){
        var cur=spec.scenarios[scIdx];
        if(stIdx<cur.steps.length-1){stIdx++;renderStep();}
        else stopPlay();
      },RM?1800:1450);
    }

    function renderMetrics(sc,st){
      metrics.innerHTML='';
      var m1=h('span',sc.tone==='ok'?'m-ok':sc.tone==='warn'?'m-warn':'m-err');
      m1.innerHTML='Result: <b></b>';m1.querySelector('b').textContent=st.st||sc.code;
      var m2=h('span');m2.innerHTML='Latency/Cost: <b></b>';m2.querySelector('b').textContent=st.lat||'—';
      var m3=h('span');m3.innerHTML='Boundary: <b></b>';m3.querySelector('b').textContent=st.stop||'—';
      metrics.appendChild(m1);metrics.appendChild(m2);metrics.appendChild(m3);
    }

    function renderStep(){
      var sc=spec.scenarios[scIdx];
      var st=sc.steps[stIdx];
      var visited={};
      for(var i=0;i<stIdx;i++)visited[sc.steps[i].n]=true;

      spec.nodes.forEach(function(n){
        var el=nodeEls[n.id];
        el.classList.remove('is-active','is-visited','is-ok','is-warn','is-err','is-cached','is-dim');
        if(n.id===st.n){
          el.classList.add('is-active');
          if(st.tone==='ok')el.classList.add('is-ok');
          else if(st.tone==='warn')el.classList.add('is-warn');
          else if(st.tone==='err')el.classList.add('is-err');
          else if(st.tone==='cached')el.classList.add('is-cached');
        }else if(visited[n.id]){
          el.classList.add('is-visited');
        }
      });

      Object.keys(edgeEls).forEach(function(ek){
        edgeEls[ek].classList.remove('is-flow','is-ret-ok','is-ret-err');
      });
      if(stIdx>0){
        var prev=sc.steps[stIdx-1].n,cur=st.n;
        var ek=makeEdgeKey(prev,cur);
        if(edgeEls[ek]){
          edgeEls[ek].classList.add(st.ret==='ok'?'is-ret-ok':st.ret==='err'?'is-ret-err':'is-flow');
        }
      }

      var target=nMap[st.n];
      if(target){
        var c=centerOf(target);
        pktG.style.opacity='1';
        pktCircle.setAttribute('cx',c.x);pktCircle.setAttribute('cy',target.y-8);
        pktRing.setAttribute('cx',c.x);pktRing.setAttribute('cy',target.y-8);
        pktLbl.setAttribute('x',c.x);pktLbl.setAttribute('y',target.y-8);
        pktLbl.textContent=(st.p||'•').slice(0,5);
        var pColor=st.tone==='err'?'var(--err)':st.tone==='warn'?'var(--warn)':st.tone==='ok'||st.tone==='cached'?'var(--ok)':'var(--accent)';
        pktCircle.setAttribute('fill',pColor);
        pktRing.setAttribute('stroke',pColor);
      }

      var pct=Math.round(((stIdx+1)/sc.steps.length)*100);
      progBar.style.width=pct+'%';
      stepCnt.textContent=(stIdx+1)+' / '+sc.steps.length;

      logTitle.innerHTML='';
      logTitle.appendChild(h('span','',st.lbl));
      var badge=h('span','ea-sttag '+(st.tone==='ok'||st.tone==='cached'?'ok':st.tone==='warn'?'warn':st.tone==='err'?'err':''),st.st||sc.code);
      logTitle.appendChild(badge);
      logDesc.textContent=st.d;
      renderMetrics(sc,st);
    }

    function drawTabs(){
      tabs.innerHTML='';
      spec.scenarios.forEach(function(sc,i){
        var b=h('button','enc-anim-tab',sc.label);
        b.type='button';
        b.setAttribute('aria-pressed',i===scIdx?'true':'false');
        b.addEventListener('click',function(){
          stopPlay();
          scIdx=i;stIdx=0;
          drawTabs();renderStep();
        });
        tabs.appendChild(b);
      });
    }

    // Allow clicking nodes to jump to first step mentioning that node
    spec.nodes.forEach(function(n){
      nodeEls[n.id].addEventListener('click',function(){
        var sc=spec.scenarios[scIdx];
        for(var i=0;i<sc.steps.length;i++){
          if(sc.steps[i].n===n.id){stopPlay();stIdx=i;renderStep();break;}
        }
      });
    });

    bPlay.addEventListener('click',function(){if(playing)stopPlay();else startPlay();});
    bPrev.addEventListener('click',function(){stopPlay();if(stIdx>0){stIdx--;renderStep();}});
    bNext.addEventListener('click',function(){stopPlay();var sc=spec.scenarios[scIdx];if(stIdx<sc.steps.length-1){stIdx++;renderStep();}});
    bReset.addEventListener('click',function(){stopPlay();stIdx=0;renderStep();});

    // Clear existing non-caption fallback and mount
    var fb=fig.querySelector('.enc-anim-fallback');
    fig.insertBefore(head,fb||cap||null);
    fig.insertBefore(tabs,fb||cap||null);
    fig.insertBefore(stage,fb||cap||null);
    fig.insertBefore(prog,fb||cap||null);
    fig.insertBefore(ctrl,fb||cap||null);
    fig.insertBefore(metrics,fb||cap||null);
    fig.insertBefore(log,fb||cap||null);

    drawTabs();
    renderStep();
  }

  function scan(){
    document.querySelectorAll('.enc-anim[data-anim]').forEach(hydrate);
  }
  window.ENC_ANIM_INIT=scan;window.ENC_ANIM_SPECS=SPECS;
  var prevReinit=window.ENC_SOFT_REINIT;
  if(prevReinit){
    window.ENC_SOFT_REINIT=function(){prevReinit();try{scan();}catch(e){}};
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',scan);
  else scan();
})();
/* ===== roadmap v2 ===== */
(function(){
  'use strict';
  var W=window,D=document,PK='enc-rm-projects-v1',GK='enc-rm-goal',HK='enc-rm-pace';
  function get(k){try{return localStorage.getItem(k);}catch(e){return null;}}
  function put(k,v){try{localStorage.setItem(k,v);}catch(e){}}
  function arr(k){try{var a=JSON.parse(get(k)||'[]');return Array.isArray(a)?a:[];}catch(e){return [];}}
  function qa(s,r){return Array.prototype.slice.call((r||D).querySelectorAll(s));}
  function calm(){return D.documentElement.classList.contains('nat-lite')||matchMedia('(prefers-reduced-motion:reduce)').matches;}
  function num(n,one,two,few,many){return n===1?one:n===2?two:n%100>=3&&n%100<=10?n+' '+few:n+' '+many;}
  function set(el,v){if(el)el.style.setProperty('--v',v.toFixed(4));}
  function txt(el,t){if(el&&el.textContent!==t)el.textContent=t;}
  function hours(m){return num(Math.max(1,Math.round(m/60)),'ساعة واحدة','ساعتين','ساعات','ساعة');}
  function link(f){return W.ENC_BUNDLE?'#/'+f:(D.body.getAttribute('data-root')||'')+f;}

  function update(){
    var root=D.querySelector('.rd-root');if(!root)return;
    init(root);
    var done=arr('enc-done-v1'),pj=arr(PK),goal=get(GK)||'full',btn=D.querySelector('.rd-goal-b[data-goal="'+goal+'"]');
    if(!btn){goal='full';btn=D.querySelector('.rd-goal-b[data-goal="full"]');}
    var want=btn.getAttribute('data-tr'),cur=null,next=null,left=0,all=0,ok=0,pOk=0,pAll=0;
    function fits(tr,stage){
      if(goal==='full')return !stage.classList.contains('opt');
      for(var i=0;i<want.length;i++)if(tr.indexOf(want.charAt(i))!==-1)return true;
      return false;
    }
    qa('.rd-goal-b').forEach(function(b){b.setAttribute('aria-pressed',String(b===btn));});
    qa('.rd-chk').forEach(function(b){
      var on=pj.indexOf(b.getAttribute('data-proj'))!==-1;
      b.setAttribute('aria-pressed',String(on));txt(b.querySelector('.l'),on?'أنجزت المشروع':'علّم المشروع كمنجَز');
    });
    qa('.rd-stage',root).forEach(function(st){
      var id=st.getAttribute('data-s'),sn=0,sk=0,used=false,stepsDone=0,steps=qa('.rd-step',st);
      steps.forEach(function(sp){
        var ls=qa('.rd-l',sp),k=0,fit=fits(sp.getAttribute('data-tr'),st),first=null;
        ls.forEach(function(a){
          var on=done.indexOf(a.getAttribute('data-lesson'))!==-1;a.classList.toggle('done',on);
          if(on)k++;else{if(!first)first=a;if(fit)left+=+a.getAttribute('data-m');}
        });
        var p=pj.indexOf(sp.getAttribute('data-step'))!==-1,read=k===ls.length,full=read&&p;
        sn+=ls.length;sk+=k;if(full)stepsDone++;
        if(fit){used=true;all+=ls.length;ok+=k;pAll++;if(p)pOk++;if(first&&!cur){cur=sp;next=first;}}
        sp.classList.toggle('off',!fit);sp.classList.toggle('done',full);
        set(sp.querySelector('.rd-no'),k/ls.length);
        txt(sp.querySelector('[data-state]'),full?'اكتملت الخطوة':read?'بقي المشروع':!fit&&goal!=='full'?'ليست ضمن هدفك':k?'أنهيت '+k+' من '+ls.length:'');
      });
      var gate=pj.indexOf('G'+id)!==-1,v=sk/sn,fin=sk===sn&&gate;
      if(used){pAll++;if(gate)pOk++;}
      st.classList.toggle('off',!used&&!st.classList.contains('opt'));
      set(st.querySelector('[data-bar]').parentNode,v);set(st.querySelector('.rd-steps'),stepsDone/steps.length);
      txt(st.querySelector('[data-lab]'),fin?'اكتملت المرحلة':sk?'أنهيت '+sk+' من '+num(sn,'درس','درسين','دروس','درسًا'):'لم تبدأ هذه المرحلة بعد');
      qa('[data-s="'+id+'"]').forEach(function(n){
        if(n===st)return;
        if(n.classList.contains('go')){n.classList.toggle('on',v>0);set(n,v);return;}
        set(n,v);n.classList.toggle('done',fin);n.classList.toggle('off',!used&&!st.classList.contains('opt'));
      });
    });
    qa('.rd-step.cur,.rd-node.cur').forEach(function(x){if(x!==cur)x.classList.remove('cur');});
    if(cur){
      cur.classList.add('cur');
      var nd=D.querySelector('.rd-node[data-s="'+cur.closest('.rd-stage').getAttribute('data-s')+'"]');if(nd)nd.classList.add('cur');
      if(!root.__opened&&(!location.hash||/^#!?\//.test(location.hash)))cur.open=true;
    }
    root.__opened=1;
    set(D.querySelector('[data-all-bar]'),all?ok/all:0);
    txt(D.querySelector('[data-now-k]'),cur?'خطوتك الآن':'وصلت');
    txt(D.querySelector('[data-now]'),cur?cur.getAttribute('data-step')+' · '+cur.querySelector('.rd-st>b').textContent:'أنهيت كل دروس هذا الهدف');
    txt(D.querySelector('[data-all-lab]'),ok||pOk?'أنهيت '+ok+' من '+all+' درسًا، و'+pOk+' من '+pAll+' مشروعًا':'لم تبدأ بعد');
    qa('.rd-continue').forEach(function(a){
      var f=next?next.getAttribute('data-lesson'):a.getAttribute('data-first');a.setAttribute('href',link(f));
      txt(a,!ok&&!pOk?'ابدأ الرحلة ←':next?'أكمل من حيث توقفت ←':'راجع من البداية ←');
    });
    var pace=+(get(HK)||10);if([5,10,15,25].indexOf(pace)===-1)pace=10;
    qa('[data-pace]').forEach(function(b){b.setAttribute('aria-pressed',String(+b.getAttribute('data-pace')===pace));});
    var mo=Math.max(1,Math.round(left/60/pace/4.35));
    txt(D.querySelector('[data-eta]'),left?'بقي لك نحو '+hours(left)+' دراسة، أي قرابة '+num(mo,'شهر واحد','شهرين','أشهر','شهرًا')+'. أضف وقت المشاريع فوقها.':'أنهيت كل الدروس. بقيت لك المشاريع فقط.');
    qa('.rd-d').forEach(function(d){
      var p=d.getAttribute('data-folder'),ls=qa('.rd-l[data-lesson^="'+p+'"]',root),k=ls.filter(function(a){return a.classList.contains('done');}).length,v=ls.length?k/ls.length:0;
      set(d.querySelector('[data-bar]').parentNode,v);txt(d.querySelector('[data-dl]'),Math.round(v*100)+'%');
    });
  }

  function init(root){
    if(root.__rd)return;root.__rd=1;
    var main=root.closest('main')||D.body;
    if('IntersectionObserver' in W){
      main.classList.add('rd-js');
      var live=qa('.rd-map,.rd-how,.rd-art,.rd-next,.rd-gi',main);
      var lo=new IntersectionObserver(function(es){es.forEach(function(e){
        e.target.classList.toggle('play',e.isIntersecting);
        qa('svg.rd-road',e.target).forEach(function(s){if(!s.pauseAnimations)return;if(e.isIntersecting&&!calm())s.unpauseAnimations();else s.pauseAnimations();});
      });},{rootMargin:'60px'});
      live.forEach(function(x){x.classList.add('rd-live');lo.observe(x);});
      if(!calm()){
        var rv=qa('.rd-sh,.rd-step,.rd-gate,.rd-goal-b,.rd-how li,.rd-count,.rd-d,.rd-route,.rd-week,.rd-fix>div',main);
        var ro=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting&&e.boundingClientRect.top>0)return;var t=e.target;t.classList.add('in');ro.unobserve(t);setTimeout(function(){t.classList.remove('rd-rv','in');},900);});},{rootMargin:'0px 0px 80px'});
        rv.forEach(function(x){x.classList.add('rd-rv');ro.observe(x);});
        qa('[data-count]',main).forEach(function(b){
          var n=+b.getAttribute('data-count'),t0=0;
          function tick(t){if(!t0)t0=t;var k=Math.min(1,(t-t0)/1100);b.textContent=Math.round(n*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(tick);}
          requestAnimationFrame(tick);setTimeout(function(){b.textContent=n;},1500);
        });
      }
    }
    var links=qa('.rd-nav a[data-s]',root),stages=qa('.rd-stage',root),box=root.querySelector('.rd-nav-in'),here=null,busy=0;
    function spy(){
      busy=0;if(!root.isConnected){W.removeEventListener('scroll',onS);return;}
      var y=150,c=null;stages.forEach(function(s){if(s.getBoundingClientRect().top<=y)c=s;});
      if(root.getBoundingClientRect().bottom<y)c=null;
      if(c===here)return;here=c;
      links.forEach(function(a){
        var on=!!c&&a.getAttribute('data-s')===c.getAttribute('data-s');a.classList.toggle('here',on);
        if(on){a.setAttribute('aria-current','step');var r=a.getBoundingClientRect(),b=box.getBoundingClientRect();box.scrollBy({left:r.left+r.width/2-b.left-b.width/2,behavior:calm()?'auto':'smooth'});}else a.removeAttribute('aria-current');
      });
    }
    function onS(){if(!busy)busy=requestAnimationFrame(spy);}
    W.addEventListener('scroll',onS,{passive:true});spy();
  }

  D.addEventListener('click',function(e){
    if(!e.target.closest||!D.querySelector('.rd-root'))return;
    var b=e.target.closest('.rd-chk,.rd-goal-b,[data-pace],.rd-all');
    if(b){
      if(b.classList.contains('rd-chk')){
        var id=b.getAttribute('data-proj'),a=arr(PK),i=a.indexOf(id);
        if(i===-1){a.push(id);b.classList.add('pop');setTimeout(function(){b.classList.remove('pop');},600);}else a.splice(i,1);
        put(PK,JSON.stringify(a));
      }else if(b.hasAttribute('data-goal'))put(GK,b.getAttribute('data-goal'));
      else if(b.hasAttribute('data-pace'))put(HK,b.getAttribute('data-pace'));
      else{
        var open=b.getAttribute('aria-expanded')!=='true';
        qa('.rd-step',b.closest('.rd-stage')).forEach(function(d){d.open=open;});
        b.setAttribute('aria-expanded',String(open));b.textContent=open?'أغلق كل الخطوات':'افتح كل الخطوات';
      }
      update();return;
    }
    var h=e.target.closest('a[href^="#step-"]');
    if(h){var t=D.getElementById(h.getAttribute('href').slice(1));if(t)t.open=true;}
  });
  function boot(){update();var h=location.hash;if(/^#step-/.test(h)){var t=D.getElementById(h.slice(1));if(t)t.open=true;}}
  W.ENC_ROAD=update;
  W.addEventListener('storage',update);
  if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',boot);else boot();
})();
/* ===== lux: lights, constellations, palettes ===== */
(function(){
  'use strict';
  var W=window,D=document,H=D.documentElement,NAV=W.ENC_NAV||[],last=null;
  var PAL=[['amber','كهرمان'],['emerald','زمرد'],['sapphire','ياقوت'],['rose','ورد'],['violet','بنفسج'],['sunset','غروب'],['turquoise','فيروز'],['gold','ذهب'],['ruby','عقيق'],['olive','زيتون'],['indigo','نيلي'],['silver','فضة'],['copper','نحاس'],['mint','نعناع'],['moon','قمري'],['aurora','شفق'],['nebula','سديم'],['peacock','طاووس'],['coral','مرجان'],['lava','جمر'],['orchid','أوركيد'],['ocean','محيط'],['pome','رمان'],['rainbow','قوس قزح'],['saffron','زعفران'],['lavender','خزامى'],['forest','غابة'],['cherry','كرز'],['ice','جليد'],['sand','رمال']];
  var THM=[['noir','أسود'],['dark','داكن'],['light','فاتح'],['cocoa','بني'],['normal','ليلي'],['andalus','أندلس']];
  function get(k){try{return localStorage.getItem(k);}catch(e){return null;}}
  function done(){try{var a=JSON.parse(get('enc-done-v1')||'[]');return Array.isArray(a)?a:[];}catch(e){return [];}}
  function qa(s,r){return Array.prototype.slice.call((r||D).querySelectorAll(s));}
  function calm(){return H.classList.contains('nat-lite')||matchMedia('(prefers-reduced-motion:reduce)').matches;}
  function link(f){return W.ENC_BUNDLE?'#/'+f:(D.body.getAttribute('data-root')||'')+f;}
  function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}

  /* every domain has its own constellation: one star per lesson, laid along the symbol of the domain */
  var FIG=['','M60 14L32 46M60 14L88 46M32 46L16 84M32 46L46 84M88 46L74 84M88 46L104 84','M34 26H86V74H34ZM46 26V10M60 26V10M74 26V10M46 74V90M60 74V90M74 74V90M34 40H18M34 60H18M86 40H102M86 60H102','M12 14H108V86H12ZM28 34L46 49L28 64M58 66H86','M50 26A26 26 0 1 0 50 74M76 28V72M94 28V72M66 40H104M66 60H104','M18 12H102V42H18ZM18 58H102V88H18ZM32 27H52M32 73H52M60 42V58','M24 24A36 12 0 0 1 96 24A36 12 0 0 1 24 24V76A36 12 0 0 0 96 76V24M24 50A36 12 0 0 0 96 50','M60 8L94 20V48C94 70 78 84 60 92C42 84 26 70 26 48V20ZM44 50L56 62L78 38','M60 8L98 29V71L60 92L22 71V29ZM22 29L60 50L98 29M60 50V92','M60 10A40 40 0 1 1 59.900 10M20 50H100M60 10C38 28 38 72 60 90C82 72 82 28 60 10','M34 80H88A19 19 0 0 0 91 42A29 29 0 0 0 37 36A22 22 0 0 0 34 80ZM61 70V50M51 59L61 49L71 59','M18 30L60 14L102 50L60 86L18 70L60 50L18 30L60 86M18 70L60 14M60 50H102','M18 14H102V68H58L38 88V68H18ZM60 24L65 36L77 41L65 46L60 58L55 46L43 41L55 36Z','M60 50L60 14M60 50L96 32M60 50L96 70M60 50L60 88M60 50L24 70M60 50L24 32M60 14L96 32M60 88L24 70','M60 26A24 24 0 1 1 59.900 26M60 26V10M60 74V90M36 50H20M84 50H100M43 33L31 21M77 33L89 21M43 67L31 79M77 67L89 79','M10 14H110V86H10ZM10 32H110M40 32V86M54 48H96M54 62H84','M14 86H108M26 86V62H40V86M52 86V46H66V86M78 86V30H92V86M20 44L48 26L64 32L98 10','M60 18L110 40L60 62L10 40ZM32 50V72C46 84 74 84 88 72V50M110 40V70'];
  var SCN={"sea": "<svg class=\"st\" viewBox=\"0 0 1600 900\" preserveAspectRatio=\"xMidYMax slice\"><defs><radialGradient id=\"mhg\"><stop offset=\".18\" stop-opacity=\".55\"/><stop offset=\".5\" stop-opacity=\".16\"/><stop offset=\"1\" stop-opacity=\"0\"/><\/radialGradient><\/defs><g class=\"tw0\"><circle cx=\"926\" cy=\"476\" r=\"1.5\"/><circle cx=\"381\" cy=\"96\" r=\"1.5\"/><circle cx=\"811\" cy=\"463\" r=\"2.0\"/><circle cx=\"121\" cy=\"36\" r=\"0.9\"/><circle cx=\"400\" cy=\"531\" r=\"0.9\"/><circle cx=\"1341\" cy=\"284\" r=\"1.5\"/><circle cx=\"591\" cy=\"30\" r=\"0.7\"/><circle cx=\"136\" cy=\"17\" r=\"0.7\"/><circle cx=\"859\" cy=\"74\" r=\"2.0\"/><circle cx=\"681\" cy=\"15\" r=\"1.5\"/><circle cx=\"122\" cy=\"476\" r=\"1.5\"/><circle cx=\"858\" cy=\"392\" r=\"0.7\"/><circle cx=\"622\" cy=\"20\" r=\"0.9\"/><circle cx=\"299\" cy=\"218\" r=\"1.5\"/><circle cx=\"150\" cy=\"76\" r=\"0.7\"/><circle cx=\"1274\" cy=\"464\" r=\"0.9\"/><circle cx=\"1284\" cy=\"157\" r=\"1.1\"/><circle cx=\"988\" cy=\"80\" r=\"1.5\"/><circle cx=\"488\" cy=\"401\" r=\"1.1\"/><circle cx=\"258\" cy=\"233\" r=\"1.5\"/><circle cx=\"141\" cy=\"275\" r=\"1.5\"/><circle cx=\"755\" cy=\"543\" r=\"2.0\"/><circle cx=\"1345\" cy=\"534\" r=\"2.0\"/><circle cx=\"68\" cy=\"21\" r=\"2.0\"/><circle cx=\"279\" cy=\"74\" r=\"0.7\"/><circle cx=\"699\" cy=\"360\" r=\"0.7\"/><circle cx=\"1173\" cy=\"14\" r=\"2.0\"/><circle cx=\"147\" cy=\"82\" r=\"0.7\"/><circle cx=\"1505\" cy=\"468\" r=\"1.5\"/><circle cx=\"635\" cy=\"89\" r=\"1.5\"/><circle cx=\"23\" cy=\"376\" r=\"1.1\"/><circle cx=\"1020\" cy=\"247\" r=\"1.1\"/><circle cx=\"438\" cy=\"393\" r=\"0.9\"/><circle cx=\"718\" cy=\"41\" r=\"0.7\"/><circle cx=\"438\" cy=\"423\" r=\"1.5\"/><circle cx=\"926\" cy=\"328\" r=\"0.7\"/><circle cx=\"725\" cy=\"316\" r=\"2.0\"/><circle cx=\"1575\" cy=\"272\" r=\"0.9\"/><circle cx=\"223\" cy=\"548\" r=\"1.1\"/><circle cx=\"1462\" cy=\"11\" r=\"1.5\"/><circle cx=\"1105\" cy=\"532\" r=\"2.0\"/><circle cx=\"840\" cy=\"397\" r=\"0.9\"/><circle cx=\"1126\" cy=\"514\" r=\"1.1\"/><circle cx=\"496\" cy=\"399\" r=\"0.7\"/><circle cx=\"1033\" cy=\"84\" r=\"0.7\"/><circle cx=\"58\" cy=\"223\" r=\"0.7\"/><circle cx=\"963\" cy=\"152\" r=\"2.0\"/><circle cx=\"899\" cy=\"539\" r=\"2.0\"/><circle cx=\"1374\" cy=\"390\" r=\"2.0\"/><circle cx=\"1173\" cy=\"509\" r=\"0.9\"/><circle cx=\"772\" cy=\"28\" r=\"2.0\"/><circle cx=\"190\" cy=\"170\" r=\"0.7\"/><circle cx=\"969\" cy=\"504\" r=\"0.9\"/><circle cx=\"392\" cy=\"429\" r=\"2.0\"/><circle cx=\"397\" cy=\"159\" r=\"0.9\"/><circle cx=\"1269\" cy=\"510\" r=\"0.7\"/><circle cx=\"1436\" cy=\"543\" r=\"1.5\"/><\/g><g class=\"tw1\"><circle cx=\"1040\" cy=\"194\" r=\"0.9\"/><circle cx=\"621\" cy=\"145\" r=\"0.7\"/><circle cx=\"1331\" cy=\"161\" r=\"2.0\"/><circle cx=\"495\" cy=\"30\" r=\"1.5\"/><circle cx=\"1311\" cy=\"301\" r=\"1.5\"/><circle cx=\"1128\" cy=\"85\" r=\"1.1\"/><circle cx=\"1153\" cy=\"110\" r=\"1.5\"/><circle cx=\"437\" cy=\"214\" r=\"0.7\"/><circle cx=\"1289\" cy=\"203\" r=\"1.1\"/><circle cx=\"1552\" cy=\"120\" r=\"0.9\"/><circle cx=\"363\" cy=\"192\" r=\"1.5\"/><circle cx=\"808\" cy=\"430\" r=\"0.9\"/><circle cx=\"383\" cy=\"403\" r=\"2.0\"/><circle cx=\"528\" cy=\"9\" r=\"2.0\"/><circle cx=\"427\" cy=\"248\" r=\"0.7\"/><circle cx=\"1202\" cy=\"495\" r=\"2.0\"/><circle cx=\"467\" cy=\"255\" r=\"0.9\"/><circle cx=\"97\" cy=\"106\" r=\"0.7\"/><circle cx=\"861\" cy=\"502\" r=\"1.1\"/><circle cx=\"1145\" cy=\"75\" r=\"1.1\"/><circle cx=\"912\" cy=\"255\" r=\"0.7\"/><circle cx=\"269\" cy=\"94\" r=\"1.1\"/><circle cx=\"287\" cy=\"35\" r=\"0.7\"/><circle cx=\"1302\" cy=\"76\" r=\"1.5\"/><circle cx=\"927\" cy=\"559\" r=\"1.1\"/><circle cx=\"1403\" cy=\"484\" r=\"0.7\"/><circle cx=\"1356\" cy=\"391\" r=\"1.5\"/><circle cx=\"1309\" cy=\"118\" r=\"1.1\"/><circle cx=\"947\" cy=\"554\" r=\"0.7\"/><circle cx=\"45\" cy=\"235\" r=\"0.7\"/><circle cx=\"293\" cy=\"207\" r=\"2.0\"/><circle cx=\"828\" cy=\"256\" r=\"0.9\"/><circle cx=\"1194\" cy=\"324\" r=\"0.9\"/><circle cx=\"566\" cy=\"173\" r=\"0.7\"/><circle cx=\"1281\" cy=\"532\" r=\"1.5\"/><circle cx=\"64\" cy=\"284\" r=\"2.0\"/><circle cx=\"39\" cy=\"139\" r=\"1.5\"/><circle cx=\"1595\" cy=\"144\" r=\"0.7\"/><circle cx=\"159\" cy=\"202\" r=\"0.9\"/><circle cx=\"1095\" cy=\"37\" r=\"0.9\"/><circle cx=\"1258\" cy=\"163\" r=\"1.5\"/><circle cx=\"922\" cy=\"464\" r=\"0.9\"/><circle cx=\"949\" cy=\"334\" r=\"0.9\"/><circle cx=\"634\" cy=\"549\" r=\"1.1\"/><circle cx=\"902\" cy=\"350\" r=\"2.0\"/><circle cx=\"878\" cy=\"35\" r=\"0.9\"/><circle cx=\"1481\" cy=\"530\" r=\"1.5\"/><circle cx=\"594\" cy=\"168\" r=\"2.0\"/><circle cx=\"426\" cy=\"311\" r=\"0.9\"/><circle cx=\"841\" cy=\"548\" r=\"0.7\"/><circle cx=\"90\" cy=\"528\" r=\"1.5\"/><circle cx=\"1103\" cy=\"469\" r=\"1.5\"/><circle cx=\"695\" cy=\"444\" r=\"1.5\"/><circle cx=\"60\" cy=\"266\" r=\"0.9\"/><circle cx=\"24\" cy=\"290\" r=\"1.1\"/><circle cx=\"1023\" cy=\"125\" r=\"2.0\"/><circle cx=\"47\" cy=\"384\" r=\"1.5\"/><\/g><g class=\"tw2\"><circle cx=\"1048\" cy=\"487\" r=\"2.0\"/><circle cx=\"1103\" cy=\"42\" r=\"2.0\"/><circle cx=\"30\" cy=\"541\" r=\"0.7\"/><circle cx=\"668\" cy=\"451\" r=\"2.0\"/><circle cx=\"9\" cy=\"87\" r=\"1.5\"/><circle cx=\"645\" cy=\"235\" r=\"2.0\"/><circle cx=\"220\" cy=\"297\" r=\"1.5\"/><circle cx=\"962\" cy=\"384\" r=\"1.5\"/><circle cx=\"689\" cy=\"89\" r=\"1.1\"/><circle cx=\"504\" cy=\"103\" r=\"0.7\"/><circle cx=\"1042\" cy=\"195\" r=\"0.9\"/><circle cx=\"0\" cy=\"276\" r=\"2.0\"/><circle cx=\"1314\" cy=\"102\" r=\"0.7\"/><circle cx=\"673\" cy=\"303\" r=\"1.5\"/><circle cx=\"1231\" cy=\"377\" r=\"1.1\"/><circle cx=\"277\" cy=\"395\" r=\"0.9\"/><circle cx=\"324\" cy=\"201\" r=\"1.5\"/><circle cx=\"79\" cy=\"524\" r=\"1.1\"/><circle cx=\"1065\" cy=\"179\" r=\"0.7\"/><circle cx=\"434\" cy=\"208\" r=\"0.7\"/><circle cx=\"95\" cy=\"180\" r=\"1.1\"/><circle cx=\"283\" cy=\"461\" r=\"1.1\"/><circle cx=\"972\" cy=\"366\" r=\"1.1\"/><circle cx=\"137\" cy=\"318\" r=\"1.1\"/><circle cx=\"1509\" cy=\"45\" r=\"0.9\"/><circle cx=\"854\" cy=\"30\" r=\"1.5\"/><circle cx=\"1193\" cy=\"12\" r=\"2.0\"/><circle cx=\"852\" cy=\"338\" r=\"1.5\"/><circle cx=\"1062\" cy=\"526\" r=\"0.7\"/><circle cx=\"1018\" cy=\"497\" r=\"1.1\"/><circle cx=\"347\" cy=\"350\" r=\"1.5\"/><circle cx=\"1298\" cy=\"441\" r=\"0.9\"/><circle cx=\"278\" cy=\"137\" r=\"1.5\"/><circle cx=\"922\" cy=\"482\" r=\"1.1\"/><circle cx=\"1376\" cy=\"322\" r=\"2.0\"/><circle cx=\"84\" cy=\"287\" r=\"2.0\"/><circle cx=\"931\" cy=\"194\" r=\"0.7\"/><circle cx=\"1288\" cy=\"118\" r=\"1.5\"/><circle cx=\"973\" cy=\"262\" r=\"0.9\"/><circle cx=\"463\" cy=\"278\" r=\"1.1\"/><circle cx=\"1433\" cy=\"229\" r=\"0.7\"/><circle cx=\"1281\" cy=\"6\" r=\"1.5\"/><circle cx=\"202\" cy=\"126\" r=\"0.9\"/><circle cx=\"536\" cy=\"16\" r=\"1.1\"/><circle cx=\"863\" cy=\"281\" r=\"1.5\"/><circle cx=\"1091\" cy=\"343\" r=\"0.9\"/><circle cx=\"1008\" cy=\"88\" r=\"0.9\"/><circle cx=\"1053\" cy=\"262\" r=\"1.1\"/><circle cx=\"1115\" cy=\"536\" r=\"1.1\"/><circle cx=\"1030\" cy=\"5\" r=\"2.0\"/><circle cx=\"1114\" cy=\"124\" r=\"1.5\"/><circle cx=\"827\" cy=\"275\" r=\"0.9\"/><circle cx=\"1075\" cy=\"324\" r=\"0.7\"/><circle cx=\"1437\" cy=\"23\" r=\"0.7\"/><circle cx=\"1481\" cy=\"363\" r=\"0.9\"/><circle cx=\"1276\" cy=\"256\" r=\"0.9\"/><\/g><\/svg><svg class=\"mo\" viewBox=\"0 0 1600 900\" preserveAspectRatio=\"xMidYMax slice\"><g class=\"moon\"><circle class=\"mh\" cx=\"130\" cy=\"190\" r=\"230\"/><circle class=\"mh\" cx=\"130\" cy=\"190\" r=\"110\"/><circle class=\"mb\" cx=\"130\" cy=\"190\" r=\"46\"/><\/g><g class=\"gl\"><ellipse cx=\"134\" cy=\"615\" rx=\"24\" ry=\"1.6\" style=\"--i:0\"/><ellipse cx=\"131\" cy=\"624\" rx=\"30\" ry=\"1.6\" style=\"--i:1\"/><ellipse cx=\"131\" cy=\"633\" rx=\"22\" ry=\"1.6\" style=\"--i:2\"/><ellipse cx=\"123\" cy=\"642\" rx=\"30\" ry=\"1.6\" style=\"--i:3\"/><ellipse cx=\"133\" cy=\"651\" rx=\"26\" ry=\"1.6\" style=\"--i:4\"/><ellipse cx=\"144\" cy=\"660\" rx=\"36\" ry=\"1.6\" style=\"--i:5\"/><ellipse cx=\"124\" cy=\"669\" rx=\"31\" ry=\"1.6\" style=\"--i:6\"/><ellipse cx=\"134\" cy=\"678\" rx=\"45\" ry=\"1.6\" style=\"--i:0\"/><ellipse cx=\"116\" cy=\"687\" rx=\"46\" ry=\"1.6\" style=\"--i:1\"/><ellipse cx=\"114\" cy=\"696\" rx=\"37\" ry=\"1.6\" style=\"--i:2\"/><ellipse cx=\"152\" cy=\"705\" rx=\"40\" ry=\"1.6\" style=\"--i:3\"/><ellipse cx=\"105\" cy=\"714\" rx=\"47\" ry=\"1.6\" style=\"--i:4\"/><ellipse cx=\"126\" cy=\"723\" rx=\"58\" ry=\"1.6\" style=\"--i:5\"/><ellipse cx=\"133\" cy=\"732\" rx=\"56\" ry=\"1.6\" style=\"--i:6\"/><ellipse cx=\"108\" cy=\"741\" rx=\"58\" ry=\"1.6\" style=\"--i:0\"/><ellipse cx=\"153\" cy=\"750\" rx=\"52\" ry=\"1.6\" style=\"--i:1\"/><ellipse cx=\"136\" cy=\"759\" rx=\"58\" ry=\"1.6\" style=\"--i:2\"/><ellipse cx=\"158\" cy=\"768\" rx=\"61\" ry=\"1.6\" style=\"--i:3\"/><ellipse cx=\"149\" cy=\"777\" rx=\"67\" ry=\"1.6\" style=\"--i:4\"/><ellipse cx=\"115\" cy=\"786\" rx=\"76\" ry=\"1.6\" style=\"--i:5\"/><ellipse cx=\"163\" cy=\"795\" rx=\"75\" ry=\"1.6\" style=\"--i:6\"/><ellipse cx=\"128\" cy=\"804\" rx=\"65\" ry=\"1.6\" style=\"--i:0\"/><ellipse cx=\"159\" cy=\"813\" rx=\"77\" ry=\"1.6\" style=\"--i:1\"/><ellipse cx=\"176\" cy=\"822\" rx=\"77\" ry=\"1.6\" style=\"--i:2\"/><ellipse cx=\"93\" cy=\"831\" rx=\"73\" ry=\"1.6\" style=\"--i:3\"/><ellipse cx=\"90\" cy=\"840\" rx=\"77\" ry=\"1.6\" style=\"--i:4\"/><\/g><\/svg><div class=\"wv w0\"><svg viewBox=\"0 0 3200 900\" preserveAspectRatio=\"none\"><path d=\"M0 900L0 611.5L20 613.9L40 614.5L60 613.8L80 613.0L100 612.6L120 612.2L140 610.9L160 608.4L180 605.4L200 603.5L220 603.9L240 606.6L260 610.3L280 613.3L300 614.5L320 614.1L340 613.2L360 612.7L380 612.4L400 611.5L420 609.4L440 606.4L460 604.0L480 603.5L500 605.5L520 609.1L540 612.5L560 614.3L580 614.4L600 613.5L620 612.8L640 612.5L660 611.9L680 610.2L700 607.4L720 604.6L740 603.4L760 604.6L780 607.8L800 611.5L820 613.9L840 614.5L860 613.8L880 613.0L900 612.6L920 612.2L940 610.9L960 608.4L980 605.4L1000 603.5L1020 603.9L1040 606.6L1060 610.3L1080 613.3L1100 614.5L1120 614.1L1140 613.2L1160 612.7L1180 612.4L1200 611.5L1220 609.4L1240 606.4L1260 604.0L1280 603.5L1300 605.5L1320 609.1L1340 612.5L1360 614.3L1380 614.4L1400 613.5L1420 612.8L1440 612.5L1460 611.9L1480 610.2L1500 607.4L1520 604.6L1540 603.4L1560 604.6L1580 607.8L1600 611.5L1620 613.9L1640 614.5L1660 613.8L1680 613.0L1700 612.6L1720 612.2L1740 610.9L1760 608.4L1780 605.4L1800 603.5L1820 603.9L1840 606.6L1860 610.3L1880 613.3L1900 614.5L1920 614.1L1940 613.2L1960 612.7L1980 612.4L2000 611.5L2020 609.4L2040 606.4L2060 604.0L2080 603.5L2100 605.5L2120 609.1L2140 612.5L2160 614.3L2180 614.4L2200 613.5L2220 612.8L2240 612.5L2260 611.9L2280 610.2L2300 607.4L2320 604.6L2340 603.4L2360 604.6L2380 607.8L2400 611.5L2420 613.9L2440 614.5L2460 613.8L2480 613.0L2500 612.6L2520 612.2L2540 610.9L2560 608.4L2580 605.4L2600 603.5L2620 603.9L2640 606.6L2660 610.3L2680 613.3L2700 614.5L2720 614.1L2740 613.2L2760 612.7L2780 612.4L2800 611.5L2820 609.4L2840 606.4L2860 604.0L2880 603.5L2900 605.5L2920 609.1L2940 612.5L2960 614.3L2980 614.4L3000 613.5L3020 612.8L3040 612.5L3060 611.9L3080 610.2L3100 607.4L3120 604.6L3140 603.4L3160 604.6L3180 607.8L3200 611.5L3200 900Z\"/><path class=\"cr\" d=\"M0 611.5L20 613.9L40 614.5L60 613.8L80 613.0L100 612.6L120 612.2L140 610.9L160 608.4L180 605.4L200 603.5L220 603.9L240 606.6L260 610.3L280 613.3L300 614.5L320 614.1L340 613.2L360 612.7L380 612.4L400 611.5L420 609.4L440 606.4L460 604.0L480 603.5L500 605.5L520 609.1L540 612.5L560 614.3L580 614.4L600 613.5L620 612.8L640 612.5L660 611.9L680 610.2L700 607.4L720 604.6L740 603.4L760 604.6L780 607.8L800 611.5L820 613.9L840 614.5L860 613.8L880 613.0L900 612.6L920 612.2L940 610.9L960 608.4L980 605.4L1000 603.5L1020 603.9L1040 606.6L1060 610.3L1080 613.3L1100 614.5L1120 614.1L1140 613.2L1160 612.7L1180 612.4L1200 611.5L1220 609.4L1240 606.4L1260 604.0L1280 603.5L1300 605.5L1320 609.1L1340 612.5L1360 614.3L1380 614.4L1400 613.5L1420 612.8L1440 612.5L1460 611.9L1480 610.2L1500 607.4L1520 604.6L1540 603.4L1560 604.6L1580 607.8L1600 611.5L1620 613.9L1640 614.5L1660 613.8L1680 613.0L1700 612.6L1720 612.2L1740 610.9L1760 608.4L1780 605.4L1800 603.5L1820 603.9L1840 606.6L1860 610.3L1880 613.3L1900 614.5L1920 614.1L1940 613.2L1960 612.7L1980 612.4L2000 611.5L2020 609.4L2040 606.4L2060 604.0L2080 603.5L2100 605.5L2120 609.1L2140 612.5L2160 614.3L2180 614.4L2200 613.5L2220 612.8L2240 612.5L2260 611.9L2280 610.2L2300 607.4L2320 604.6L2340 603.4L2360 604.6L2380 607.8L2400 611.5L2420 613.9L2440 614.5L2460 613.8L2480 613.0L2500 612.6L2520 612.2L2540 610.9L2560 608.4L2580 605.4L2600 603.5L2620 603.9L2640 606.6L2660 610.3L2680 613.3L2700 614.5L2720 614.1L2740 613.2L2760 612.7L2780 612.4L2800 611.5L2820 609.4L2840 606.4L2860 604.0L2880 603.5L2900 605.5L2920 609.1L2940 612.5L2960 614.3L2980 614.4L3000 613.5L3020 612.8L3040 612.5L3060 611.9L3080 610.2L3100 607.4L3120 604.6L3140 603.4L3160 604.6L3180 607.8L3200 611.5\"/><\/svg><\/div><div class=\"wv w1\"><svg viewBox=\"0 0 3200 900\" preserveAspectRatio=\"none\"><path d=\"M0 900L0 662.7L20 666.5L40 668.1L60 667.6L80 666.3L100 665.2L120 664.7L140 664.1L160 662.7L180 659.6L200 655.3L220 651.0L240 648.3L260 648.6L280 651.9L300 657.2L320 662.7L340 666.5L360 668.1L380 667.6L400 666.3L420 665.2L440 664.7L460 664.1L480 662.7L500 659.6L520 655.3L540 651.0L560 648.3L580 648.6L600 651.9L620 657.2L640 662.7L660 666.5L680 668.1L700 667.6L720 666.3L740 665.2L760 664.7L780 664.1L800 662.7L820 659.6L840 655.3L860 651.0L880 648.3L900 648.6L920 651.9L940 657.2L960 662.7L980 666.5L1000 668.1L1020 667.6L1040 666.3L1060 665.2L1080 664.7L1100 664.1L1120 662.7L1140 659.6L1160 655.3L1180 651.0L1200 648.3L1220 648.6L1240 651.9L1260 657.2L1280 662.7L1300 666.5L1320 668.1L1340 667.6L1360 666.3L1380 665.2L1400 664.7L1420 664.1L1440 662.7L1460 659.6L1480 655.3L1500 651.0L1520 648.3L1540 648.6L1560 651.9L1580 657.2L1600 662.7L1620 666.5L1640 668.1L1660 667.6L1680 666.3L1700 665.2L1720 664.7L1740 664.1L1760 662.7L1780 659.6L1800 655.3L1820 651.0L1840 648.3L1860 648.6L1880 651.9L1900 657.2L1920 662.7L1940 666.5L1960 668.1L1980 667.6L2000 666.3L2020 665.2L2040 664.7L2060 664.1L2080 662.7L2100 659.6L2120 655.3L2140 651.0L2160 648.3L2180 648.6L2200 651.9L2220 657.2L2240 662.7L2260 666.5L2280 668.1L2300 667.6L2320 666.3L2340 665.2L2360 664.7L2380 664.1L2400 662.7L2420 659.6L2440 655.3L2460 651.0L2480 648.3L2500 648.6L2520 651.9L2540 657.2L2560 662.7L2580 666.5L2600 668.1L2620 667.6L2640 666.3L2660 665.2L2680 664.7L2700 664.1L2720 662.7L2740 659.6L2760 655.3L2780 651.0L2800 648.3L2820 648.6L2840 651.9L2860 657.2L2880 662.7L2900 666.5L2920 668.1L2940 667.6L2960 666.3L2980 665.2L3000 664.7L3020 664.1L3040 662.7L3060 659.6L3080 655.3L3100 651.0L3120 648.3L3140 648.6L3160 651.9L3180 657.2L3200 662.7L3200 900Z\"/><path class=\"cr\" d=\"M0 662.7L20 666.5L40 668.1L60 667.6L80 666.3L100 665.2L120 664.7L140 664.1L160 662.7L180 659.6L200 655.3L220 651.0L240 648.3L260 648.6L280 651.9L300 657.2L320 662.7L340 666.5L360 668.1L380 667.6L400 666.3L420 665.2L440 664.7L460 664.1L480 662.7L500 659.6L520 655.3L540 651.0L560 648.3L580 648.6L600 651.9L620 657.2L640 662.7L660 666.5L680 668.1L700 667.6L720 666.3L740 665.2L760 664.7L780 664.1L800 662.7L820 659.6L840 655.3L860 651.0L880 648.3L900 648.6L920 651.9L940 657.2L960 662.7L980 666.5L1000 668.1L1020 667.6L1040 666.3L1060 665.2L1080 664.7L1100 664.1L1120 662.7L1140 659.6L1160 655.3L1180 651.0L1200 648.3L1220 648.6L1240 651.9L1260 657.2L1280 662.7L1300 666.5L1320 668.1L1340 667.6L1360 666.3L1380 665.2L1400 664.7L1420 664.1L1440 662.7L1460 659.6L1480 655.3L1500 651.0L1520 648.3L1540 648.6L1560 651.9L1580 657.2L1600 662.7L1620 666.5L1640 668.1L1660 667.6L1680 666.3L1700 665.2L1720 664.7L1740 664.1L1760 662.7L1780 659.6L1800 655.3L1820 651.0L1840 648.3L1860 648.6L1880 651.9L1900 657.2L1920 662.7L1940 666.5L1960 668.1L1980 667.6L2000 666.3L2020 665.2L2040 664.7L2060 664.1L2080 662.7L2100 659.6L2120 655.3L2140 651.0L2160 648.3L2180 648.6L2200 651.9L2220 657.2L2240 662.7L2260 666.5L2280 668.1L2300 667.6L2320 666.3L2340 665.2L2360 664.7L2380 664.1L2400 662.7L2420 659.6L2440 655.3L2460 651.0L2480 648.3L2500 648.6L2520 651.9L2540 657.2L2560 662.7L2580 666.5L2600 668.1L2620 667.6L2640 666.3L2660 665.2L2680 664.7L2700 664.1L2720 662.7L2740 659.6L2760 655.3L2780 651.0L2800 648.3L2820 648.6L2840 651.9L2860 657.2L2880 662.7L2900 666.5L2920 668.1L2940 667.6L2960 666.3L2980 665.2L3000 664.7L3020 664.1L3040 662.7L3060 659.6L3080 655.3L3100 651.0L3120 648.3L3140 648.6L3160 651.9L3180 657.2L3200 662.7\"/><\/svg><\/div><svg class=\"bt\" viewBox=\"0 0 1600 900\" preserveAspectRatio=\"xMidYMax slice\"><g class=\"boat\"><path d=\"M1220 640h76l-14 15h-48z\"/><path d=\"M1256 636V570l34 60zM1250 636V584l-26 48z\"/><circle class=\"lamp\" cx=\"1292\" cy=\"634\" r=\"2.4\"/><\/g><\/svg><div class=\"wv w2\"><svg viewBox=\"0 0 3200 900\" preserveAspectRatio=\"none\"><path d=\"M0 900L0 733.8L20 738.6L40 741.2L60 741.7L80 740.7L100 739.2L120 737.8L140 737.0L160 736.5L180 735.7L200 733.8L220 730.5L240 725.9L260 720.6L280 716.0L300 713.2L320 713.1L340 716.0L360 721.2L380 727.6L400 733.8L420 738.6L440 741.2L460 741.7L480 740.7L500 739.2L520 737.8L540 737.0L560 736.5L580 735.7L600 733.8L620 730.5L640 725.9L660 720.6L680 716.0L700 713.2L720 713.1L740 716.0L760 721.2L780 727.6L800 733.8L820 738.6L840 741.2L860 741.7L880 740.7L900 739.2L920 737.8L940 737.0L960 736.5L980 735.7L1000 733.8L1020 730.5L1040 725.9L1060 720.6L1080 716.0L1100 713.2L1120 713.1L1140 716.0L1160 721.2L1180 727.6L1200 733.8L1220 738.6L1240 741.2L1260 741.7L1280 740.7L1300 739.2L1320 737.8L1340 737.0L1360 736.5L1380 735.7L1400 733.8L1420 730.5L1440 725.9L1460 720.6L1480 716.0L1500 713.2L1520 713.1L1540 716.0L1560 721.2L1580 727.6L1600 733.8L1620 738.6L1640 741.2L1660 741.7L1680 740.7L1700 739.2L1720 737.8L1740 737.0L1760 736.5L1780 735.7L1800 733.8L1820 730.5L1840 725.9L1860 720.6L1880 716.0L1900 713.2L1920 713.1L1940 716.0L1960 721.2L1980 727.6L2000 733.8L2020 738.6L2040 741.2L2060 741.7L2080 740.7L2100 739.2L2120 737.8L2140 737.0L2160 736.5L2180 735.7L2200 733.8L2220 730.5L2240 725.9L2260 720.6L2280 716.0L2300 713.2L2320 713.1L2340 716.0L2360 721.2L2380 727.6L2400 733.8L2420 738.6L2440 741.2L2460 741.7L2480 740.7L2500 739.2L2520 737.8L2540 737.0L2560 736.5L2580 735.7L2600 733.8L2620 730.5L2640 725.9L2660 720.6L2680 716.0L2700 713.2L2720 713.1L2740 716.0L2760 721.2L2780 727.6L2800 733.8L2820 738.6L2840 741.2L2860 741.7L2880 740.7L2900 739.2L2920 737.8L2940 737.0L2960 736.5L2980 735.7L3000 733.8L3020 730.5L3040 725.9L3060 720.6L3080 716.0L3100 713.2L3120 713.1L3140 716.0L3160 721.2L3180 727.6L3200 733.8L3200 900Z\"/><path class=\"cr\" d=\"M0 733.8L20 738.6L40 741.2L60 741.7L80 740.7L100 739.2L120 737.8L140 737.0L160 736.5L180 735.7L200 733.8L220 730.5L240 725.9L260 720.6L280 716.0L300 713.2L320 713.1L340 716.0L360 721.2L380 727.6L400 733.8L420 738.6L440 741.2L460 741.7L480 740.7L500 739.2L520 737.8L540 737.0L560 736.5L580 735.7L600 733.8L620 730.5L640 725.9L660 720.6L680 716.0L700 713.2L720 713.1L740 716.0L760 721.2L780 727.6L800 733.8L820 738.6L840 741.2L860 741.7L880 740.7L900 739.2L920 737.8L940 737.0L960 736.5L980 735.7L1000 733.8L1020 730.5L1040 725.9L1060 720.6L1080 716.0L1100 713.2L1120 713.1L1140 716.0L1160 721.2L1180 727.6L1200 733.8L1220 738.6L1240 741.2L1260 741.7L1280 740.7L1300 739.2L1320 737.8L1340 737.0L1360 736.5L1380 735.7L1400 733.8L1420 730.5L1440 725.9L1460 720.6L1480 716.0L1500 713.2L1520 713.1L1540 716.0L1560 721.2L1580 727.6L1600 733.8L1620 738.6L1640 741.2L1660 741.7L1680 740.7L1700 739.2L1720 737.8L1740 737.0L1760 736.5L1780 735.7L1800 733.8L1820 730.5L1840 725.9L1860 720.6L1880 716.0L1900 713.2L1920 713.1L1940 716.0L1960 721.2L1980 727.6L2000 733.8L2020 738.6L2040 741.2L2060 741.7L2080 740.7L2100 739.2L2120 737.8L2140 737.0L2160 736.5L2180 735.7L2200 733.8L2220 730.5L2240 725.9L2260 720.6L2280 716.0L2300 713.2L2320 713.1L2340 716.0L2360 721.2L2380 727.6L2400 733.8L2420 738.6L2440 741.2L2460 741.7L2480 740.7L2500 739.2L2520 737.8L2540 737.0L2560 736.5L2580 735.7L2600 733.8L2620 730.5L2640 725.9L2660 720.6L2680 716.0L2700 713.2L2720 713.1L2740 716.0L2760 721.2L2780 727.6L2800 733.8L2820 738.6L2840 741.2L2860 741.7L2880 740.7L2900 739.2L2920 737.8L2940 737.0L2960 736.5L2980 735.7L3000 733.8L3020 730.5L3040 725.9L3060 720.6L3080 716.0L3100 713.2L3120 713.1L3140 716.0L3160 721.2L3180 727.6L3200 733.8\"/><\/svg><\/div><div class=\"wv w3\"><svg viewBox=\"0 0 3200 900\" preserveAspectRatio=\"none\"><path d=\"M0 900L0 815.3L20 820.5L40 824.0L60 825.9L80 826.2L100 825.3L120 823.8L140 822.2L160 820.8L180 819.9L200 819.3L220 818.8L240 817.9L260 816.1L280 813.3L300 809.3L320 804.3L340 798.8L360 793.6L380 789.3L400 786.7L420 786.2L440 788.1L460 792.1L480 797.8L500 804.5L520 811.2L540 817.2L560 821.9L580 824.8L600 826.1L620 826.0L640 824.8L660 823.2L680 821.7L700 820.5L720 819.7L740 819.2L760 818.5L780 817.4L800 815.3L820 812.1L840 807.7L860 802.5L880 797.0L900 792.0L920 788.2L940 786.3L960 786.6L980 789.2L1000 793.9L1020 800.0L1040 806.7L1060 813.3L1080 818.9L1100 823.0L1120 825.5L1140 826.2L1160 825.7L1180 824.3L1200 822.7L1220 821.2L1240 820.2L1260 819.5L1280 819.0L1300 818.2L1320 816.8L1340 814.4L1360 810.7L1380 806.0L1400 800.7L1420 795.3L1440 790.6L1460 787.4L1480 786.1L1500 787.2L1520 790.6L1540 795.8L1560 802.2L1580 809.0L1600 815.3L1620 820.5L1640 824.0L1660 825.9L1680 826.2L1700 825.3L1720 823.8L1740 822.2L1760 820.8L1780 819.9L1800 819.3L1820 818.8L1840 817.9L1860 816.1L1880 813.3L1900 809.3L1920 804.3L1940 798.8L1960 793.6L1980 789.3L2000 786.7L2020 786.2L2040 788.1L2060 792.1L2080 797.8L2100 804.5L2120 811.2L2140 817.2L2160 821.9L2180 824.8L2200 826.1L2220 826.0L2240 824.8L2260 823.2L2280 821.7L2300 820.5L2320 819.7L2340 819.2L2360 818.5L2380 817.4L2400 815.3L2420 812.1L2440 807.7L2460 802.5L2480 797.0L2500 792.0L2520 788.2L2540 786.3L2560 786.6L2580 789.2L2600 793.9L2620 800.0L2640 806.7L2660 813.3L2680 818.9L2700 823.0L2720 825.5L2740 826.2L2760 825.7L2780 824.3L2800 822.7L2820 821.2L2840 820.2L2860 819.5L2880 819.0L2900 818.2L2920 816.8L2940 814.4L2960 810.7L2980 806.0L3000 800.7L3020 795.3L3040 790.6L3060 787.4L3080 786.1L3100 787.2L3120 790.6L3140 795.8L3160 802.2L3180 809.0L3200 815.3L3200 900Z\"/><path class=\"cr\" d=\"M0 815.3L20 820.5L40 824.0L60 825.9L80 826.2L100 825.3L120 823.8L140 822.2L160 820.8L180 819.9L200 819.3L220 818.8L240 817.9L260 816.1L280 813.3L300 809.3L320 804.3L340 798.8L360 793.6L380 789.3L400 786.7L420 786.2L440 788.1L460 792.1L480 797.8L500 804.5L520 811.2L540 817.2L560 821.9L580 824.8L600 826.1L620 826.0L640 824.8L660 823.2L680 821.7L700 820.5L720 819.7L740 819.2L760 818.5L780 817.4L800 815.3L820 812.1L840 807.7L860 802.5L880 797.0L900 792.0L920 788.2L940 786.3L960 786.6L980 789.2L1000 793.9L1020 800.0L1040 806.7L1060 813.3L1080 818.9L1100 823.0L1120 825.5L1140 826.2L1160 825.7L1180 824.3L1200 822.7L1220 821.2L1240 820.2L1260 819.5L1280 819.0L1300 818.2L1320 816.8L1340 814.4L1360 810.7L1380 806.0L1400 800.7L1420 795.3L1440 790.6L1460 787.4L1480 786.1L1500 787.2L1520 790.6L1540 795.8L1560 802.2L1580 809.0L1600 815.3L1620 820.5L1640 824.0L1660 825.9L1680 826.2L1700 825.3L1720 823.8L1740 822.2L1760 820.8L1780 819.9L1800 819.3L1820 818.8L1840 817.9L1860 816.1L1880 813.3L1900 809.3L1920 804.3L1940 798.8L1960 793.6L1980 789.3L2000 786.7L2020 786.2L2040 788.1L2060 792.1L2080 797.8L2100 804.5L2120 811.2L2140 817.2L2160 821.9L2180 824.8L2200 826.1L2220 826.0L2240 824.8L2260 823.2L2280 821.7L2300 820.5L2320 819.7L2340 819.2L2360 818.5L2380 817.4L2400 815.3L2420 812.1L2440 807.7L2460 802.5L2480 797.0L2500 792.0L2520 788.2L2540 786.3L2560 786.6L2580 789.2L2600 793.9L2620 800.0L2640 806.7L2660 813.3L2680 818.9L2700 823.0L2720 825.5L2740 826.2L2760 825.7L2780 824.3L2800 822.7L2820 821.2L2840 820.2L2860 819.5L2880 819.0L2900 818.2L2920 816.8L2940 814.4L2960 810.7L2980 806.0L3000 800.7L3020 795.3L3040 790.6L3060 787.4L3080 786.1L3100 787.2L3120 790.6L3140 795.8L3160 802.2L3180 809.0L3200 815.3\"/><\/svg><\/div><em class=\"shoot\"><\/em>", "mount": "<svg class=\"st\" viewBox=\"0 0 1600 900\" preserveAspectRatio=\"xMidYMax slice\"><defs><radialGradient id=\"mhg\"><stop offset=\".18\" stop-opacity=\".55\"/><stop offset=\".5\" stop-opacity=\".16\"/><stop offset=\"1\" stop-opacity=\"0\"/><\/radialGradient><\/defs><g class=\"tw0\"><circle cx=\"926\" cy=\"476\" r=\"1.5\"/><circle cx=\"381\" cy=\"96\" r=\"1.5\"/><circle cx=\"811\" cy=\"463\" r=\"2.0\"/><circle cx=\"121\" cy=\"36\" r=\"0.9\"/><circle cx=\"400\" cy=\"531\" r=\"0.9\"/><circle cx=\"1341\" cy=\"284\" r=\"1.5\"/><circle cx=\"591\" cy=\"30\" r=\"0.7\"/><circle cx=\"136\" cy=\"17\" r=\"0.7\"/><circle cx=\"859\" cy=\"74\" r=\"2.0\"/><circle cx=\"681\" cy=\"15\" r=\"1.5\"/><circle cx=\"122\" cy=\"476\" r=\"1.5\"/><circle cx=\"858\" cy=\"392\" r=\"0.7\"/><circle cx=\"622\" cy=\"20\" r=\"0.9\"/><circle cx=\"299\" cy=\"218\" r=\"1.5\"/><circle cx=\"150\" cy=\"76\" r=\"0.7\"/><circle cx=\"1274\" cy=\"464\" r=\"0.9\"/><circle cx=\"1284\" cy=\"157\" r=\"1.1\"/><circle cx=\"988\" cy=\"80\" r=\"1.5\"/><circle cx=\"488\" cy=\"401\" r=\"1.1\"/><circle cx=\"258\" cy=\"233\" r=\"1.5\"/><circle cx=\"141\" cy=\"275\" r=\"1.5\"/><circle cx=\"755\" cy=\"543\" r=\"2.0\"/><circle cx=\"1345\" cy=\"534\" r=\"2.0\"/><circle cx=\"68\" cy=\"21\" r=\"2.0\"/><circle cx=\"279\" cy=\"74\" r=\"0.7\"/><circle cx=\"699\" cy=\"360\" r=\"0.7\"/><circle cx=\"1173\" cy=\"14\" r=\"2.0\"/><circle cx=\"147\" cy=\"82\" r=\"0.7\"/><circle cx=\"1505\" cy=\"468\" r=\"1.5\"/><circle cx=\"635\" cy=\"89\" r=\"1.5\"/><circle cx=\"23\" cy=\"376\" r=\"1.1\"/><circle cx=\"1020\" cy=\"247\" r=\"1.1\"/><circle cx=\"438\" cy=\"393\" r=\"0.9\"/><circle cx=\"718\" cy=\"41\" r=\"0.7\"/><circle cx=\"438\" cy=\"423\" r=\"1.5\"/><circle cx=\"926\" cy=\"328\" r=\"0.7\"/><circle cx=\"725\" cy=\"316\" r=\"2.0\"/><circle cx=\"1575\" cy=\"272\" r=\"0.9\"/><circle cx=\"223\" cy=\"548\" r=\"1.1\"/><circle cx=\"1462\" cy=\"11\" r=\"1.5\"/><circle cx=\"1105\" cy=\"532\" r=\"2.0\"/><circle cx=\"840\" cy=\"397\" r=\"0.9\"/><circle cx=\"1126\" cy=\"514\" r=\"1.1\"/><circle cx=\"496\" cy=\"399\" r=\"0.7\"/><circle cx=\"1033\" cy=\"84\" r=\"0.7\"/><circle cx=\"58\" cy=\"223\" r=\"0.7\"/><circle cx=\"963\" cy=\"152\" r=\"2.0\"/><circle cx=\"899\" cy=\"539\" r=\"2.0\"/><circle cx=\"1374\" cy=\"390\" r=\"2.0\"/><circle cx=\"1173\" cy=\"509\" r=\"0.9\"/><circle cx=\"772\" cy=\"28\" r=\"2.0\"/><circle cx=\"190\" cy=\"170\" r=\"0.7\"/><circle cx=\"969\" cy=\"504\" r=\"0.9\"/><circle cx=\"392\" cy=\"429\" r=\"2.0\"/><circle cx=\"397\" cy=\"159\" r=\"0.9\"/><circle cx=\"1269\" cy=\"510\" r=\"0.7\"/><circle cx=\"1436\" cy=\"543\" r=\"1.5\"/><\/g><g class=\"tw1\"><circle cx=\"1040\" cy=\"194\" r=\"0.9\"/><circle cx=\"621\" cy=\"145\" r=\"0.7\"/><circle cx=\"1331\" cy=\"161\" r=\"2.0\"/><circle cx=\"495\" cy=\"30\" r=\"1.5\"/><circle cx=\"1311\" cy=\"301\" r=\"1.5\"/><circle cx=\"1128\" cy=\"85\" r=\"1.1\"/><circle cx=\"1153\" cy=\"110\" r=\"1.5\"/><circle cx=\"437\" cy=\"214\" r=\"0.7\"/><circle cx=\"1289\" cy=\"203\" r=\"1.1\"/><circle cx=\"1552\" cy=\"120\" r=\"0.9\"/><circle cx=\"363\" cy=\"192\" r=\"1.5\"/><circle cx=\"808\" cy=\"430\" r=\"0.9\"/><circle cx=\"383\" cy=\"403\" r=\"2.0\"/><circle cx=\"528\" cy=\"9\" r=\"2.0\"/><circle cx=\"427\" cy=\"248\" r=\"0.7\"/><circle cx=\"1202\" cy=\"495\" r=\"2.0\"/><circle cx=\"467\" cy=\"255\" r=\"0.9\"/><circle cx=\"97\" cy=\"106\" r=\"0.7\"/><circle cx=\"861\" cy=\"502\" r=\"1.1\"/><circle cx=\"1145\" cy=\"75\" r=\"1.1\"/><circle cx=\"912\" cy=\"255\" r=\"0.7\"/><circle cx=\"269\" cy=\"94\" r=\"1.1\"/><circle cx=\"287\" cy=\"35\" r=\"0.7\"/><circle cx=\"1302\" cy=\"76\" r=\"1.5\"/><circle cx=\"927\" cy=\"559\" r=\"1.1\"/><circle cx=\"1403\" cy=\"484\" r=\"0.7\"/><circle cx=\"1356\" cy=\"391\" r=\"1.5\"/><circle cx=\"1309\" cy=\"118\" r=\"1.1\"/><circle cx=\"947\" cy=\"554\" r=\"0.7\"/><circle cx=\"45\" cy=\"235\" r=\"0.7\"/><circle cx=\"293\" cy=\"207\" r=\"2.0\"/><circle cx=\"828\" cy=\"256\" r=\"0.9\"/><circle cx=\"1194\" cy=\"324\" r=\"0.9\"/><circle cx=\"566\" cy=\"173\" r=\"0.7\"/><circle cx=\"1281\" cy=\"532\" r=\"1.5\"/><circle cx=\"64\" cy=\"284\" r=\"2.0\"/><circle cx=\"39\" cy=\"139\" r=\"1.5\"/><circle cx=\"1595\" cy=\"144\" r=\"0.7\"/><circle cx=\"159\" cy=\"202\" r=\"0.9\"/><circle cx=\"1095\" cy=\"37\" r=\"0.9\"/><circle cx=\"1258\" cy=\"163\" r=\"1.5\"/><circle cx=\"922\" cy=\"464\" r=\"0.9\"/><circle cx=\"949\" cy=\"334\" r=\"0.9\"/><circle cx=\"634\" cy=\"549\" r=\"1.1\"/><circle cx=\"902\" cy=\"350\" r=\"2.0\"/><circle cx=\"878\" cy=\"35\" r=\"0.9\"/><circle cx=\"1481\" cy=\"530\" r=\"1.5\"/><circle cx=\"594\" cy=\"168\" r=\"2.0\"/><circle cx=\"426\" cy=\"311\" r=\"0.9\"/><circle cx=\"841\" cy=\"548\" r=\"0.7\"/><circle cx=\"90\" cy=\"528\" r=\"1.5\"/><circle cx=\"1103\" cy=\"469\" r=\"1.5\"/><circle cx=\"695\" cy=\"444\" r=\"1.5\"/><circle cx=\"60\" cy=\"266\" r=\"0.9\"/><circle cx=\"24\" cy=\"290\" r=\"1.1\"/><circle cx=\"1023\" cy=\"125\" r=\"2.0\"/><circle cx=\"47\" cy=\"384\" r=\"1.5\"/><\/g><g class=\"tw2\"><circle cx=\"1048\" cy=\"487\" r=\"2.0\"/><circle cx=\"1103\" cy=\"42\" r=\"2.0\"/><circle cx=\"30\" cy=\"541\" r=\"0.7\"/><circle cx=\"668\" cy=\"451\" r=\"2.0\"/><circle cx=\"9\" cy=\"87\" r=\"1.5\"/><circle cx=\"645\" cy=\"235\" r=\"2.0\"/><circle cx=\"220\" cy=\"297\" r=\"1.5\"/><circle cx=\"962\" cy=\"384\" r=\"1.5\"/><circle cx=\"689\" cy=\"89\" r=\"1.1\"/><circle cx=\"504\" cy=\"103\" r=\"0.7\"/><circle cx=\"1042\" cy=\"195\" r=\"0.9\"/><circle cx=\"0\" cy=\"276\" r=\"2.0\"/><circle cx=\"1314\" cy=\"102\" r=\"0.7\"/><circle cx=\"673\" cy=\"303\" r=\"1.5\"/><circle cx=\"1231\" cy=\"377\" r=\"1.1\"/><circle cx=\"277\" cy=\"395\" r=\"0.9\"/><circle cx=\"324\" cy=\"201\" r=\"1.5\"/><circle cx=\"79\" cy=\"524\" r=\"1.1\"/><circle cx=\"1065\" cy=\"179\" r=\"0.7\"/><circle cx=\"434\" cy=\"208\" r=\"0.7\"/><circle cx=\"95\" cy=\"180\" r=\"1.1\"/><circle cx=\"283\" cy=\"461\" r=\"1.1\"/><circle cx=\"972\" cy=\"366\" r=\"1.1\"/><circle cx=\"137\" cy=\"318\" r=\"1.1\"/><circle cx=\"1509\" cy=\"45\" r=\"0.9\"/><circle cx=\"854\" cy=\"30\" r=\"1.5\"/><circle cx=\"1193\" cy=\"12\" r=\"2.0\"/><circle cx=\"852\" cy=\"338\" r=\"1.5\"/><circle cx=\"1062\" cy=\"526\" r=\"0.7\"/><circle cx=\"1018\" cy=\"497\" r=\"1.1\"/><circle cx=\"347\" cy=\"350\" r=\"1.5\"/><circle cx=\"1298\" cy=\"441\" r=\"0.9\"/><circle cx=\"278\" cy=\"137\" r=\"1.5\"/><circle cx=\"922\" cy=\"482\" r=\"1.1\"/><circle cx=\"1376\" cy=\"322\" r=\"2.0\"/><circle cx=\"84\" cy=\"287\" r=\"2.0\"/><circle cx=\"931\" cy=\"194\" r=\"0.7\"/><circle cx=\"1288\" cy=\"118\" r=\"1.5\"/><circle cx=\"973\" cy=\"262\" r=\"0.9\"/><circle cx=\"463\" cy=\"278\" r=\"1.1\"/><circle cx=\"1433\" cy=\"229\" r=\"0.7\"/><circle cx=\"1281\" cy=\"6\" r=\"1.5\"/><circle cx=\"202\" cy=\"126\" r=\"0.9\"/><circle cx=\"536\" cy=\"16\" r=\"1.1\"/><circle cx=\"863\" cy=\"281\" r=\"1.5\"/><circle cx=\"1091\" cy=\"343\" r=\"0.9\"/><circle cx=\"1008\" cy=\"88\" r=\"0.9\"/><circle cx=\"1053\" cy=\"262\" r=\"1.1\"/><circle cx=\"1115\" cy=\"536\" r=\"1.1\"/><circle cx=\"1030\" cy=\"5\" r=\"2.0\"/><circle cx=\"1114\" cy=\"124\" r=\"1.5\"/><circle cx=\"827\" cy=\"275\" r=\"0.9\"/><circle cx=\"1075\" cy=\"324\" r=\"0.7\"/><circle cx=\"1437\" cy=\"23\" r=\"0.7\"/><circle cx=\"1481\" cy=\"363\" r=\"0.9\"/><circle cx=\"1276\" cy=\"256\" r=\"0.9\"/><\/g><\/svg><svg class=\"mo\" viewBox=\"0 0 1600 900\" preserveAspectRatio=\"xMidYMax slice\"><g class=\"moon\"><circle class=\"mh\" cx=\"1470\" cy=\"170\" r=\"190\"/><circle class=\"mh\" cx=\"1470\" cy=\"170\" r=\"91\"/><circle class=\"mb\" cx=\"1470\" cy=\"170\" r=\"38\"/><\/g><\/svg><svg class=\"r1\" viewBox=\"0 0 1600 900\" preserveAspectRatio=\"xMidYMax slice\"><path d=\"M0 900L0 611.1L10 609.4L20 608.0L30 606.5L40 604.9L50 602.9L60 600.5L70 597.6L80 594.1L90 590.2L100 585.9L110 581.4L120 577.0L130 572.9L140 569.3L150 566.4L160 564.5L170 563.6L180 563.9L190 565.2L200 567.5L210 570.5L220 574.1L230 577.9L240 581.7L250 585.0L260 587.7L270 589.5L280 590.2L290 589.9L300 588.3L310 585.8L320 582.4L330 578.5L340 574.2L350 569.9L360 566.0L370 562.6L380 560.1L390 558.6L400 558.1L410 558.8L420 560.5L430 563.0L440 566.1L450 569.7L460 573.3L470 576.7L480 579.6L490 581.8L500 583.1L510 583.4L520 582.6L530 580.8L540 578.1L550 574.6L560 570.3L570 565.6L580 560.5L590 555.3L600 550.1L610 545.0L620 540.1L630 535.3L640 530.8L650 526.5L660 522.3L670 518.2L680 514.2L690 510.2L700 506.2L710 502.3L720 498.5L730 494.9L740 491.5L750 488.3L760 485.6L770 483.4L780 481.6L790 480.4L800 479.8L810 479.6L820 479.9L830 480.4L840 481.2L850 482.2L860 483.1L870 483.9L880 484.6L890 485.1L900 485.5L910 485.6L920 485.8L930 485.9L940 486.2L950 486.8L960 487.8L970 489.3L980 491.4L990 494.1L1000 497.5L1010 501.5L1020 506.0L1030 510.9L1040 516.1L1050 521.3L1060 526.5L1070 531.4L1080 536.0L1090 540.0L1100 543.5L1110 546.3L1120 548.4L1130 549.9L1140 550.8L1150 551.3L1160 551.4L1170 551.1L1180 550.8L1190 550.4L1200 550.0L1210 549.9L1220 550.0L1230 550.4L1240 551.2L1250 552.5L1260 554.2L1270 556.5L1280 559.4L1290 562.9L1300 567.1L1310 571.9L1320 577.3L1330 583.4L1340 590.1L1350 597.3L1360 604.8L1370 612.6L1380 620.4L1390 628.1L1400 635.4L1410 642.0L1420 647.8L1430 652.6L1440 656.2L1450 658.5L1460 659.5L1470 659.1L1480 657.4L1490 654.7L1500 651.0L1510 646.5L1520 641.7L1530 636.6L1540 631.6L1550 626.9L1560 622.6L1570 618.8L1580 615.7L1590 613.2L1600 611.1L1600 900Z\"/><\/svg><b class=\"fog f1\"><\/b><svg class=\"r2\" viewBox=\"0 0 1600 900\" preserveAspectRatio=\"xMidYMax slice\"><path d=\"M0 900L0 715.0L10 720.8L20 725.2L30 727.9L40 729.1L50 728.9L60 727.6L70 725.8L80 723.7L90 721.8L100 720.3L110 719.4L120 719.1L130 719.3L140 719.7L150 720.2L160 720.4L170 720.0L180 718.8L190 716.6L200 713.4L210 709.2L220 704.2L230 698.5L240 692.5L250 686.2L260 680.0L270 673.9L280 668.2L290 662.9L300 658.1L310 653.9L320 650.2L330 647.1L340 644.5L350 642.5L360 641.0L370 639.9L380 639.3L390 638.9L400 638.6L410 638.3L420 637.8L430 637.0L440 635.7L450 633.8L460 631.5L470 628.7L480 625.5L490 622.2L500 619.0L510 615.9L520 613.2L530 610.9L540 609.1L550 607.6L560 606.4L570 605.1L580 603.8L590 602.1L600 600.1L610 597.7L620 595.0L630 592.3L640 590.0L650 588.5L660 588.0L670 589.1L680 591.9L690 596.5L700 602.9L710 610.8L720 619.9L730 629.5L740 639.1L750 648.1L760 656.0L770 662.3L780 666.8L790 669.5L800 670.4L810 669.8L820 668.1L830 665.8L840 663.2L850 660.7L860 658.7L870 657.1L880 656.1L890 655.6L900 655.4L910 655.3L920 655.2L930 655.0L940 654.6L950 654.1L960 653.6L970 653.3L980 653.4L990 654.1L1000 655.4L1010 657.5L1020 660.1L1030 663.1L1040 666.2L1050 669.0L1060 671.2L1070 672.6L1080 673.1L1090 672.6L1100 671.3L1110 669.5L1120 667.6L1130 666.1L1140 665.5L1150 666.1L1160 668.2L1170 672.0L1180 677.4L1190 684.0L1200 691.6L1210 699.6L1220 707.4L1230 714.5L1240 720.4L1250 724.9L1260 727.8L1270 729.0L1280 728.9L1290 727.7L1300 725.9L1310 723.8L1320 721.9L1330 720.4L1340 719.4L1350 719.1L1360 719.2L1370 719.7L1380 720.2L1390 720.4L1400 720.0L1410 718.9L1420 716.8L1430 713.6L1440 709.5L1450 704.6L1460 699.0L1470 693.0L1480 686.7L1490 680.4L1500 674.4L1510 668.6L1520 663.3L1530 658.5L1540 654.2L1550 650.5L1560 647.3L1570 644.7L1580 642.6L1590 641.1L1600 640.0L1600 900Z\"/><\/svg><b class=\"fog f2\"><\/b><svg class=\"r3\" viewBox=\"0 0 1600 900\" preserveAspectRatio=\"xMidYMax slice\"><path d=\"M0 900L0 722.8L10 723.9L20 725.4L30 727.3L40 729.4L50 731.8L60 734.3L70 736.8L80 739.2L90 741.4L100 743.4L110 745.0L120 746.3L130 747.1L140 747.6L150 747.8L160 747.7L170 747.5L180 747.1L190 746.8L200 746.5L210 746.4L220 746.5L230 746.9L240 747.5L250 748.3L260 749.2L270 750.3L280 751.4L290 752.4L300 753.3L310 754.0L320 754.6L330 755.1L340 755.4L350 755.7L360 756.1L370 756.5L380 757.1L390 757.9L400 759.0L410 760.3L420 761.8L430 763.5L440 765.3L450 767.0L460 768.5L470 769.8L480 770.7L490 771.2L500 771.2L510 770.8L520 770.0L530 768.9L540 767.6L550 766.4L560 765.3L570 764.4L580 764.0L590 764.1L600 764.7L610 765.8L620 767.3L630 769.3L640 771.5L650 773.8L660 776.2L670 778.4L680 780.4L690 782.2L700 783.6L710 784.7L720 785.7L730 786.4L740 787.0L750 787.7L760 788.4L770 789.3L780 790.2L790 791.4L800 792.6L810 793.8L820 794.9L830 795.8L840 796.4L850 796.6L860 796.4L870 795.8L880 794.8L890 793.5L900 792.1L910 790.6L920 789.2L930 788.2L940 787.7L950 787.8L960 788.5L970 789.9L980 791.9L990 794.4L1000 797.3L1010 800.3L1020 803.3L1030 806.0L1040 808.2L1050 809.9L1060 810.9L1070 811.1L1080 810.5L1090 809.3L1100 807.6L1110 805.5L1120 803.2L1130 800.9L1140 798.8L1150 797.0L1160 795.6L1170 794.6L1180 794.0L1190 793.7L1200 793.6L1210 793.5L1220 793.4L1230 793.0L1240 792.1L1250 790.6L1260 788.5L1270 785.7L1280 782.2L1290 778.0L1300 773.3L1310 768.2L1320 762.8L1330 757.2L1340 751.7L1350 746.4L1360 741.5L1370 736.9L1380 732.9L1390 729.5L1400 726.8L1410 724.6L1420 723.2L1430 722.3L1440 722.1L1450 722.4L1460 723.3L1470 724.6L1480 726.4L1490 728.4L1500 730.7L1510 733.2L1520 735.7L1530 738.1L1540 740.4L1550 742.5L1560 744.3L1570 745.7L1580 746.8L1590 747.5L1600 747.8L1600 900Z\"/><path d=\"M-10 683L-6.8 696.8L-8.2 696.8L-3.6 710.1L-6.5 710.1L-0.4 723.5L-4.7 723.5L2.8 736.8L-3.0 736.8L-10.0 736.8L-17.0 736.8L-22.8 736.8L-15.3 723.5L-19.6 723.5L-13.5 710.1L-16.4 710.1L-11.8 696.8L-13.2 696.8ZM7 663L11.5 681.7L9.5 681.7L15.9 700.3L11.9 700.3L20.4 718.9L14.4 718.9L24.8 737.5L16.8 737.5L7.0 737.5L-2.8 737.5L-10.8 737.5L-0.4 718.9L-6.4 718.9L2.1 700.3L-1.9 700.3L4.5 681.7L2.5 681.7ZM24 671L28.2 688.1L26.3 688.1L32.3 705.4L28.6 705.4L36.5 722.8L30.9 722.8L40.6 740.1L33.1 740.1L24.0 740.1L14.9 740.1L7.4 740.1L17.1 722.8L11.5 722.8L19.4 705.4L15.7 705.4L21.7 688.1L19.8 688.1ZM41 698L43.7 709.7L42.5 709.7L46.4 721.0L44.0 721.0L49.1 732.4L45.5 732.4L51.9 743.7L47.0 743.7L41.0 743.7L35.0 743.7L30.1 743.7L36.5 732.4L32.9 732.4L38.0 721.0L35.6 721.0L39.5 709.7L38.3 709.7ZM58 673L62.5 691.7L60.5 691.7L67.0 710.4L62.9 710.4L71.5 729.1L65.4 729.1L75.9 747.8L67.9 747.8L58.0 747.8L48.1 747.8L40.1 747.8L50.6 729.1L44.5 729.1L53.1 710.4L49.0 710.4L55.5 691.7L53.5 691.7ZM75 710L77.5 720.4L76.4 720.4L80.1 730.9L77.8 730.9L82.6 741.5L79.2 741.5L85.1 752.0L80.6 752.0L75.0 752.0L69.4 752.0L64.9 752.0L70.8 741.5L67.4 741.5L72.2 730.9L69.9 730.9L73.6 720.4L72.5 720.4ZM92 713L94.6 723.4L93.4 723.4L97.2 734.2L94.9 734.2L99.8 745.0L96.3 745.0L102.4 755.8L97.7 755.8L92.0 755.8L86.3 755.8L81.6 755.8L87.7 745.0L84.2 745.0L89.1 734.2L86.8 734.2L90.6 723.4L89.4 723.4ZM109 700L112.5 714.5L111.0 714.5L116.1 729.3L112.9 729.3L119.6 744.1L114.9 744.1L123.2 758.8L116.8 758.8L109.0 758.8L101.2 758.8L94.8 758.8L103.1 744.1L98.4 744.1L105.1 729.3L101.9 729.3L107.0 714.5L105.5 714.5ZM126 700L129.7 715.1L128.0 715.1L133.3 730.3L130.0 730.3L137.0 745.6L132.0 745.6L140.6 760.8L134.1 760.8L126.0 760.8L117.9 760.8L111.4 760.8L120.0 745.6L115.0 745.6L122.0 730.3L118.7 730.3L124.0 715.1L122.3 715.1ZM143 705L146.4 718.9L144.9 718.9L149.9 733.2L146.8 733.2L153.3 747.4L148.7 747.4L156.7 761.7L150.5 761.7L143.0 761.7L135.5 761.7L129.3 761.7L137.3 747.4L132.7 747.4L139.2 733.2L136.1 733.2L141.1 718.9L139.6 718.9ZM160 712L163.0 724.7L161.6 724.7L165.9 737.1L163.3 737.1L168.9 749.4L164.9 749.4L171.8 761.7L166.5 761.7L160.0 761.7L153.5 761.7L148.2 761.7L155.1 749.4L151.1 749.4L156.7 737.1L154.1 737.1L158.4 724.7L157.0 724.7ZM177 703L180.5 717.6L178.9 717.6L184.0 732.2L180.8 732.2L187.5 746.7L182.8 746.7L191.0 761.2L184.7 761.2L177.0 761.2L169.3 761.2L163.0 761.2L171.2 746.7L166.5 746.7L173.2 732.2L170.0 732.2L175.1 717.6L173.5 717.6ZM194 688L198.3 706.5L196.4 706.5L202.7 724.5L198.8 724.5L207.0 742.6L201.2 742.6L211.3 760.6L203.5 760.6L194.0 760.6L184.5 760.6L176.7 760.6L186.8 742.6L181.0 742.6L189.2 724.5L185.3 724.5L191.6 706.5L189.7 706.5ZM211 720L213.4 730.2L212.3 730.2L215.8 740.3L213.7 740.3L218.2 750.4L215.0 750.4L220.6 760.4L216.3 760.4L211.0 760.4L205.7 760.4L201.4 760.4L207.0 750.4L203.8 750.4L208.3 740.3L206.2 740.3L209.7 730.2L208.6 730.2ZM228 712L230.9 724.2L229.6 724.2L233.9 736.4L231.2 736.4L236.8 748.6L232.8 748.6L239.7 760.8L234.4 760.8L228.0 760.8L221.6 760.8L216.3 760.8L223.2 748.6L219.2 748.6L224.8 736.4L222.1 736.4L226.4 724.2L225.1 724.2ZM245 702L248.6 716.8L247.0 716.8L252.2 731.8L249.0 731.8L255.8 746.8L250.9 746.8L259.4 761.8L252.9 761.8L245.0 761.8L237.1 761.8L230.6 761.8L239.1 746.8L234.2 746.8L241.0 731.8L237.8 731.8L243.0 716.8L241.4 716.8ZM262 706L265.4 720.4L263.9 720.4L268.9 734.7L265.8 734.7L272.3 749.1L267.7 749.1L275.8 763.4L269.6 763.4L262.0 763.4L254.4 763.4L248.2 763.4L256.3 749.1L251.7 749.1L258.2 734.7L255.1 734.7L260.1 720.4L258.6 720.4ZM279 707L282.5 721.8L280.9 721.8L286.0 736.3L282.8 736.3L289.4 750.8L284.7 750.8L292.9 765.2L286.7 765.2L279.0 765.2L271.3 765.2L265.1 765.2L273.3 750.8L268.6 750.8L275.2 736.3L272.0 736.3L277.1 721.8L275.5 721.8ZM296 679L301.3 701.1L298.9 701.1L306.5 723.0L301.8 723.0L311.8 745.0L304.7 745.0L317.1 766.9L307.6 766.9L296.0 766.9L284.4 766.9L274.9 766.9L287.3 745.0L280.2 745.0L290.2 723.0L285.5 723.0L293.1 701.1L290.7 701.1ZM313 698L317.2 715.2L315.3 715.2L321.5 732.9L317.7 732.9L325.7 750.6L320.0 750.6L330.0 768.2L322.3 768.2L313.0 768.2L303.7 768.2L296.0 768.2L306.0 750.6L300.3 750.6L308.3 732.9L304.5 732.9L310.7 715.2L308.8 715.2ZM330 726L332.6 736.8L331.4 736.8L335.2 747.5L332.8 747.5L337.8 758.3L334.3 758.3L340.3 769.1L335.7 769.1L330.0 769.1L324.3 769.1L319.7 769.1L325.7 758.3L322.2 758.3L327.2 747.5L324.8 747.5L328.6 736.8L327.4 736.8ZM347 689L351.8 709.1L349.7 709.1L356.7 729.3L352.3 729.3L361.5 749.5L355.0 749.5L366.4 769.7L357.7 769.7L347.0 769.7L336.3 769.7L327.6 769.7L339.0 749.5L332.5 749.5L341.7 729.3L337.3 729.3L344.3 709.1L342.2 709.1ZM364 715L367.3 728.6L365.8 728.6L370.7 742.5L367.7 742.5L374.0 756.3L369.5 756.3L377.3 770.2L371.3 770.2L364.0 770.2L356.7 770.2L350.7 770.2L358.5 756.3L354.0 756.3L360.3 742.5L357.3 742.5L362.2 728.6L360.7 728.6ZM381 729L383.6 739.2L382.4 739.2L386.1 749.8L383.8 749.8L388.7 760.5L385.2 760.5L391.2 771.1L386.6 771.1L381.0 771.1L375.4 771.1L370.8 771.1L376.8 760.5L373.3 760.5L378.2 749.8L375.9 749.8L379.6 739.2L378.4 739.2ZM398 689L403.0 710.1L400.8 710.1L408.0 731.0L403.5 731.0L413.0 751.9L406.3 751.9L418.0 772.7L409.0 772.7L398.0 772.7L387.0 772.7L378.0 772.7L389.7 751.9L383.0 751.9L392.5 731.0L388.0 731.0L395.2 710.1L393.0 710.1ZM415 690L420.1 711.1L417.8 711.1L425.2 732.4L420.6 732.4L430.4 753.7L423.4 753.7L435.5 775.0L426.3 775.0L415.0 775.0L403.7 775.0L394.5 775.0L406.6 753.7L399.6 753.7L409.4 732.4L404.8 732.4L412.2 711.1L409.9 711.1ZM432 691L437.2 712.6L434.9 712.6L442.4 734.3L437.7 734.3L447.7 756.1L440.6 756.1L452.9 777.9L443.5 777.9L432.0 777.9L420.5 777.9L411.1 777.9L423.4 756.1L416.3 756.1L426.3 734.3L421.6 734.3L429.1 712.6L426.8 712.6ZM449 692L454.3 714.3L451.9 714.3L459.6 736.5L454.9 736.5L465.0 758.6L457.8 758.6L470.3 780.8L460.7 780.8L449.0 780.8L437.3 780.8L427.7 780.8L440.2 758.6L433.0 758.6L443.1 736.5L438.4 736.5L446.1 714.3L443.7 714.3ZM466 715L470.1 731.8L468.3 731.8L474.3 749.0L470.5 749.0L478.4 766.2L472.8 766.2L482.5 783.3L475.1 783.3L466.0 783.3L456.9 783.3L449.5 783.3L459.2 766.2L453.6 766.2L461.5 749.0L457.7 749.0L463.7 731.8L461.9 731.8ZM483 737L485.9 748.7L484.6 748.7L488.8 760.7L486.2 760.7L491.7 772.8L487.8 772.8L494.6 784.9L489.4 784.9L483.0 784.9L476.6 784.9L471.4 784.9L478.2 772.8L474.3 772.8L479.8 760.7L477.2 760.7L481.4 748.7L480.1 748.7ZM500 716L504.2 733.0L502.3 733.0L508.3 750.4L504.6 750.4L512.5 767.8L506.9 767.8L516.7 785.2L509.2 785.2L500.0 785.2L490.8 785.2L483.3 785.2L493.1 767.8L487.5 767.8L495.4 750.4L491.7 750.4L497.7 733.0L495.8 733.0ZM517 728L520.4 741.9L518.9 741.9L523.8 756.0L520.7 756.0L527.2 770.1L522.6 770.1L530.5 784.2L524.4 784.2L517.0 784.2L509.6 784.2L503.5 784.2L511.4 770.1L506.8 770.1L513.3 756.0L510.2 756.0L515.1 741.9L513.6 741.9ZM534 703L538.8 723.0L536.6 723.0L543.5 742.8L539.2 742.8L548.3 762.6L541.8 762.6L553.0 782.4L544.5 782.4L534.0 782.4L523.5 782.4L515.0 782.4L526.2 762.6L519.7 762.6L528.8 742.8L524.5 742.8L531.4 723.0L529.2 723.0ZM551 727L554.2 740.4L552.8 740.4L557.4 753.7L554.5 753.7L560.6 767.0L556.3 767.0L563.7 780.3L558.0 780.3L551.0 780.3L544.0 780.3L538.3 780.3L545.7 767.0L541.4 767.0L547.5 753.7L544.6 753.7L549.2 740.4L547.8 740.4ZM568 734L570.7 745.4L569.5 745.4L573.3 756.4L570.9 756.4L576.0 767.5L572.4 767.5L578.6 778.6L573.8 778.6L568.0 778.6L562.2 778.6L557.4 778.6L563.6 767.5L560.0 767.5L565.1 756.4L562.7 756.4L566.5 745.4L565.3 745.4ZM585 700L589.7 719.4L587.6 719.4L594.4 738.9L590.2 738.9L599.1 758.5L592.7 758.5L603.7 778.0L595.3 778.0L585.0 778.0L574.7 778.0L566.3 778.0L577.3 758.5L570.9 758.5L579.8 738.9L575.6 738.9L582.4 719.4L580.3 719.4ZM602 732L604.8 743.9L603.5 743.9L607.6 755.5L605.1 755.5L610.4 767.2L606.6 767.2L613.2 778.9L608.2 778.9L602.0 778.9L595.8 778.9L590.8 778.9L597.4 767.2L593.6 767.2L598.9 755.5L596.4 755.5L600.5 743.9L599.2 743.9ZM619 693L624.3 714.8L621.9 714.8L629.6 737.0L624.8 737.0L634.9 759.1L627.8 759.1L640.2 781.2L630.7 781.2L619.0 781.2L607.3 781.2L597.8 781.2L610.2 759.1L603.1 759.1L613.2 737.0L608.4 737.0L616.1 714.8L613.7 714.8ZM636 739L638.7 750.7L637.5 750.7L641.4 762.0L639.0 762.0L644.1 773.3L640.5 773.3L646.8 784.6L642.0 784.6L636.0 784.6L630.0 784.6L625.2 784.6L631.5 773.3L627.9 773.3L633.0 762.0L630.6 762.0L634.5 750.7L633.3 750.7ZM653 733L656.3 746.7L654.8 746.7L659.7 760.6L656.7 760.6L663.0 774.6L658.5 774.6L666.4 788.5L660.4 788.5L653.0 788.5L645.6 788.5L639.6 788.5L647.5 774.6L643.0 774.6L649.3 760.6L646.3 760.6L651.2 746.7L649.7 746.7ZM670 725L674.0 742.1L672.2 742.1L678.1 758.9L674.4 758.9L682.1 775.6L676.6 775.6L686.1 792.4L678.9 792.4L670.0 792.4L661.1 792.4L653.9 792.4L663.4 775.6L657.9 775.6L665.6 758.9L661.9 758.9L667.8 742.1L666.0 742.1ZM687 738L690.5 752.2L688.9 752.2L694.0 766.7L690.8 766.7L697.4 781.2L692.7 781.2L700.9 795.7L694.7 795.7L687.0 795.7L679.3 795.7L673.1 795.7L681.3 781.2L676.6 781.2L683.2 766.7L680.0 766.7L685.1 752.2L683.5 752.2ZM704 737L707.7 752.1L706.0 752.1L711.4 767.4L708.0 767.4L715.0 782.8L710.1 782.8L718.7 798.1L712.1 798.1L704.0 798.1L695.9 798.1L689.3 798.1L697.9 782.8L693.0 782.8L700.0 767.4L696.6 767.4L702.0 752.1L700.3 752.1ZM721 752L723.9 763.9L722.6 763.9L726.7 775.8L724.2 775.8L729.6 787.8L725.7 787.8L732.5 799.7L727.3 799.7L721.0 799.7L714.7 799.7L709.5 799.7L716.3 787.8L712.4 787.8L717.8 775.8L715.3 775.8L719.4 763.9L718.1 763.9ZM738 752L741.0 764.0L739.6 764.0L743.9 776.3L741.2 776.3L746.9 788.6L742.9 788.6L749.8 800.9L744.5 800.9L738.0 800.9L731.5 800.9L726.2 800.9L733.1 788.6L729.1 788.6L734.8 776.3L732.1 776.3L736.4 764.0L735.0 764.0ZM755 754L757.9 766.1L756.6 766.1L760.8 778.0L758.2 778.0L763.6 790.0L759.8 790.0L766.5 802.0L761.3 802.0L755.0 802.0L748.7 802.0L743.5 802.0L750.2 790.0L746.4 790.0L751.8 778.0L749.2 778.0L753.4 766.1L752.1 766.1ZM772 722L776.9 742.7L774.7 742.7L781.7 762.9L777.3 762.9L786.6 783.2L780.0 783.2L791.5 803.4L782.7 803.4L772.0 803.4L761.3 803.4L752.5 803.4L764.0 783.2L757.4 783.2L766.7 762.9L762.3 762.9L769.3 742.7L767.1 742.7ZM789 751L792.3 764.5L790.8 764.5L795.5 778.1L792.6 778.1L798.8 791.7L794.4 791.7L802.0 805.2L796.2 805.2L789.0 805.2L781.8 805.2L776.0 805.2L783.6 791.7L779.2 791.7L785.4 778.1L782.5 778.1L787.2 764.5L785.7 764.5ZM806 764L808.6 774.7L807.4 774.7L811.2 785.6L808.9 785.6L813.8 796.4L810.3 796.4L816.4 807.3L811.7 807.3L806.0 807.3L800.3 807.3L795.6 807.3L801.7 796.4L798.2 796.4L803.1 785.6L800.8 785.6L804.6 774.7L803.4 774.7ZM823 723L828.2 744.7L825.8 744.7L833.3 766.2L828.7 766.2L838.5 787.7L831.5 787.7L843.6 809.2L834.3 809.2L823.0 809.2L811.7 809.2L802.4 809.2L814.5 787.7L807.5 787.7L817.3 766.2L812.7 766.2L820.2 744.7L817.8 744.7ZM840 719L845.5 741.8L843.0 741.8L851.0 764.7L846.0 764.7L856.5 787.5L849.1 787.5L862.0 810.4L852.1 810.4L840.0 810.4L827.9 810.4L818.0 810.4L830.9 787.5L823.5 787.5L834.0 764.7L829.0 764.7L837.0 741.8L834.5 741.8ZM857 724L862.2 745.5L859.9 745.5L867.4 767.2L862.7 767.2L872.6 788.9L865.6 788.9L877.8 810.5L868.5 810.5L857.0 810.5L845.5 810.5L836.2 810.5L848.4 788.9L841.4 788.9L851.3 767.2L846.6 767.2L854.1 745.5L851.8 745.5ZM874 769L876.4 779.0L875.3 779.0L878.9 789.1L876.7 789.1L881.3 799.3L878.0 799.3L883.8 809.5L879.4 809.5L874.0 809.5L868.6 809.5L864.2 809.5L870.0 799.3L866.7 799.3L871.3 789.1L869.1 789.1L872.7 779.0L871.6 779.0ZM891 755L894.2 767.8L892.7 767.8L897.3 781.0L894.5 781.0L900.5 794.2L896.2 794.2L903.7 807.4L898.0 807.4L891.0 807.4L884.0 807.4L878.3 807.4L885.8 794.2L881.5 794.2L887.5 781.0L884.7 781.0L889.3 767.8L887.8 767.8ZM908 715L913.4 737.4L911.0 737.4L918.8 759.9L913.9 759.9L924.2 782.4L916.9 782.4L929.6 804.9L919.9 804.9L908.0 804.9L896.1 804.9L886.4 804.9L899.1 782.4L891.8 782.4L902.1 759.9L897.2 759.9L905.0 737.4L902.6 737.4ZM925 749L928.2 762.1L926.8 762.1L931.5 775.6L928.6 775.6L934.7 789.1L930.4 789.1L938.0 802.7L932.1 802.7L925.0 802.7L917.9 802.7L912.0 802.7L919.6 789.1L915.3 789.1L921.4 775.6L918.5 775.6L923.2 762.1L921.8 762.1ZM942 752L945.0 764.4L943.6 764.4L948.0 776.8L945.3 776.8L950.9 789.2L946.9 789.2L953.9 801.7L948.6 801.7L942.0 801.7L935.4 801.7L930.1 801.7L937.1 789.2L933.1 789.2L938.7 776.8L936.0 776.8L940.4 764.4L939.0 764.4ZM959 742L962.6 757.4L961.0 757.4L966.2 772.4L963.0 772.4L969.8 787.4L964.9 787.4L973.4 802.4L966.9 802.4L959.0 802.4L951.1 802.4L944.6 802.4L953.1 787.4L948.2 787.4L955.0 772.4L951.8 772.4L957.0 757.4L955.4 757.4ZM976 757L978.9 769.1L977.6 769.1L981.7 781.1L979.2 781.1L984.6 793.0L980.7 793.0L987.5 805.0L982.3 805.0L976.0 805.0L969.7 805.0L964.5 805.0L971.3 793.0L967.4 793.0L972.8 781.1L970.3 781.1L974.4 769.1L973.1 769.1ZM993 767L995.5 777.6L994.4 777.6L998.1 788.1L995.8 788.1L1000.6 798.7L997.2 798.7L1003.1 809.2L998.6 809.2L993.0 809.2L987.4 809.2L982.9 809.2L988.8 798.7L985.4 798.7L990.2 788.1L987.9 788.1L991.6 777.6L990.5 777.6ZM1010 748L1013.9 764.9L1012.2 764.9L1017.9 781.4L1014.3 781.4L1021.8 797.8L1016.5 797.8L1025.8 814.3L1018.7 814.3L1010.0 814.3L1001.3 814.3L994.2 814.3L1003.5 797.8L998.2 797.8L1005.7 781.4L1002.1 781.4L1007.8 764.9L1006.1 764.9ZM1027 754L1030.9 770.6L1029.1 770.6L1034.8 786.8L1031.3 786.8L1038.7 803.0L1033.4 803.0L1042.6 819.2L1035.6 819.2L1027.0 819.2L1018.4 819.2L1011.4 819.2L1020.6 803.0L1015.3 803.0L1022.7 786.8L1019.2 786.8L1024.9 770.6L1023.1 770.6ZM1044 773L1047.0 785.9L1045.6 785.9L1049.9 798.2L1047.3 798.2L1052.9 810.6L1048.9 810.6L1055.9 823.0L1050.5 823.0L1044.0 823.0L1037.5 823.0L1032.1 823.0L1039.1 810.6L1035.1 810.6L1040.7 798.2L1038.1 798.2L1042.4 785.9L1041.0 785.9ZM1061 780L1063.7 791.6L1062.5 791.6L1066.3 802.7L1063.9 802.7L1069.0 813.8L1065.4 813.8L1071.7 824.9L1066.9 824.9L1061.0 824.9L1055.1 824.9L1050.3 824.9L1056.6 813.8L1053.0 813.8L1058.1 802.7L1055.7 802.7L1059.5 791.6L1058.3 791.6ZM1078 765L1081.6 780.2L1080.0 780.2L1085.1 795.0L1081.9 795.0L1088.7 809.8L1083.9 809.8L1092.2 824.7L1085.8 824.7L1078.0 824.7L1070.2 824.7L1063.8 824.7L1072.1 809.8L1067.3 809.8L1074.1 795.0L1070.9 795.0L1076.0 780.2L1074.4 780.2ZM1095 753L1099.1 770.7L1097.3 770.7L1103.3 788.0L1099.6 788.0L1107.4 805.3L1101.8 805.3L1111.6 822.5L1104.1 822.5L1095.0 822.5L1085.9 822.5L1078.4 822.5L1088.2 805.3L1082.6 805.3L1090.4 788.0L1086.7 788.0L1092.7 770.7L1090.9 770.7ZM1112 775L1114.7 785.9L1113.5 785.9L1117.3 797.0L1114.9 797.0L1120.0 808.0L1116.4 808.0L1122.6 819.1L1117.8 819.1L1112.0 819.1L1106.2 819.1L1101.4 819.1L1107.6 808.0L1104.0 808.0L1109.1 797.0L1106.7 797.0L1110.5 785.9L1109.3 785.9ZM1129 771L1131.6 782.3L1130.4 782.3L1134.3 793.2L1131.9 793.2L1136.9 804.2L1133.3 804.2L1139.5 815.2L1134.8 815.2L1129.0 815.2L1123.2 815.2L1118.5 815.2L1124.7 804.2L1121.1 804.2L1126.1 793.2L1123.7 793.2L1127.6 782.3L1126.4 782.3ZM1146 761L1149.0 773.6L1147.7 773.6L1152.1 786.3L1149.4 786.3L1155.1 799.0L1151.0 799.0L1158.2 811.7L1152.7 811.7L1146.0 811.7L1139.3 811.7L1133.8 811.7L1141.0 799.0L1136.9 799.0L1142.6 786.3L1139.9 786.3L1144.3 773.6L1143.0 773.6ZM1163 747L1166.7 762.8L1165.0 762.8L1170.4 778.3L1167.1 778.3L1174.2 793.7L1169.1 793.7L1177.9 809.2L1171.2 809.2L1163.0 809.2L1154.8 809.2L1148.1 809.2L1156.9 793.7L1151.8 793.7L1158.9 778.3L1155.6 778.3L1161.0 762.8L1159.3 762.8ZM1180 743L1183.9 759.0L1182.2 759.0L1187.8 775.3L1184.3 775.3L1191.7 791.6L1186.5 791.6L1195.7 808.0L1188.6 808.0L1180.0 808.0L1171.4 808.0L1164.3 808.0L1173.5 791.6L1168.3 791.6L1175.7 775.3L1172.2 775.3L1177.8 759.0L1176.1 759.0ZM1197 728L1201.7 748.3L1199.6 748.3L1206.5 768.0L1202.2 768.0L1211.2 787.8L1204.8 787.8L1216.0 807.6L1207.4 807.6L1197.0 807.6L1186.6 807.6L1178.0 807.6L1189.2 787.8L1182.8 787.8L1191.8 768.0L1187.5 768.0L1194.4 748.3L1192.3 748.3ZM1214 735L1218.4 752.8L1216.4 752.8L1222.8 771.0L1218.8 771.0L1227.1 789.3L1221.2 789.3L1231.5 807.5L1223.6 807.5L1214.0 807.5L1204.4 807.5L1196.5 807.5L1206.8 789.3L1200.9 789.3L1209.2 771.0L1205.2 771.0L1211.6 752.8L1209.6 752.8ZM1231 768L1233.3 778.0L1232.3 778.0L1235.6 787.6L1233.5 787.6L1237.9 797.2L1234.8 797.2L1240.3 806.9L1236.1 806.9L1231.0 806.9L1225.9 806.9L1221.7 806.9L1227.2 797.2L1224.1 797.2L1228.5 787.6L1226.4 787.6L1229.7 778.0L1228.7 778.0ZM1248 753L1251.1 766.0L1249.7 766.0L1254.2 779.0L1251.4 779.0L1257.4 792.0L1253.1 792.0L1260.5 805.0L1254.9 805.0L1248.0 805.0L1241.1 805.0L1235.5 805.0L1242.9 792.0L1238.6 792.0L1244.6 779.0L1241.8 779.0L1246.3 766.0L1244.9 766.0ZM1265 748L1268.2 761.5L1266.7 761.5L1271.3 774.8L1268.5 774.8L1274.5 788.0L1270.2 788.0L1277.7 801.2L1272.0 801.2L1265.0 801.2L1258.0 801.2L1252.3 801.2L1259.8 788.0L1255.5 788.0L1261.5 774.8L1258.7 774.8L1263.3 761.5L1261.8 761.5ZM1282 739L1285.4 753.1L1283.9 753.1L1288.8 767.2L1285.7 767.2L1292.2 781.3L1287.6 781.3L1295.5 795.4L1289.4 795.4L1282.0 795.4L1274.6 795.4L1268.5 795.4L1276.4 781.3L1271.8 781.3L1278.3 767.2L1275.2 767.2L1280.1 753.1L1278.6 753.1ZM1299 721L1303.0 737.4L1301.2 737.4L1307.1 754.2L1303.4 754.2L1311.1 771.0L1305.7 771.0L1315.1 787.8L1307.9 787.8L1299.0 787.8L1290.1 787.8L1282.9 787.8L1292.3 771.0L1286.9 771.0L1294.6 754.2L1290.9 754.2L1296.8 737.4L1295.0 737.4ZM1316 718L1319.6 733.6L1318.0 733.6L1323.3 748.7L1320.0 748.7L1326.9 763.8L1322.0 763.8L1330.5 778.9L1324.0 778.9L1316.0 778.9L1308.0 778.9L1301.5 778.9L1310.0 763.8L1305.1 763.8L1312.0 748.7L1308.7 748.7L1314.0 733.6L1312.4 733.6ZM1333 703L1337.0 720.0L1335.2 720.0L1340.9 736.5L1337.4 736.5L1344.9 753.0L1339.5 753.0L1348.9 769.6L1341.7 769.6L1333.0 769.6L1324.3 769.6L1317.1 769.6L1326.5 753.0L1321.1 753.0L1328.6 736.5L1325.1 736.5L1330.8 720.0L1329.0 720.0ZM1350 677L1355.0 697.6L1352.8 697.6L1360.0 718.6L1355.5 718.6L1365.1 739.5L1358.3 739.5L1370.1 760.4L1361.0 760.4L1350.0 760.4L1339.0 760.4L1329.9 760.4L1341.7 739.5L1334.9 739.5L1344.5 718.6L1340.0 718.6L1347.2 697.6L1345.0 697.6ZM1367 709L1369.6 719.7L1368.4 719.7L1372.2 730.5L1369.9 730.5L1374.8 741.4L1371.3 741.4L1377.4 752.2L1372.7 752.2L1367.0 752.2L1361.3 752.2L1356.6 752.2L1362.7 741.4L1359.2 741.4L1364.1 730.5L1361.8 730.5L1365.6 719.7L1364.4 719.7ZM1384 684L1387.7 699.0L1386.0 699.0L1391.4 714.5L1388.1 714.5L1395.2 730.0L1390.1 730.0L1398.9 745.5L1392.2 745.5L1384.0 745.5L1375.8 745.5L1369.1 745.5L1377.9 730.0L1372.8 730.0L1379.9 714.5L1376.6 714.5L1382.0 699.0L1380.3 699.0ZM1401 668L1405.4 685.9L1403.4 685.9L1409.7 704.1L1405.8 704.1L1414.1 722.3L1408.2 722.3L1418.5 740.5L1410.6 740.5L1401.0 740.5L1391.4 740.5L1383.5 740.5L1393.8 722.3L1387.9 722.3L1396.2 704.1L1392.3 704.1L1398.6 685.9L1396.6 685.9ZM1418 670L1422.1 686.7L1420.2 686.7L1426.1 703.6L1422.5 703.6L1430.2 720.5L1424.7 720.5L1434.2 737.4L1426.9 737.4L1418.0 737.4L1409.1 737.4L1401.8 737.4L1411.3 720.5L1405.8 720.5L1413.5 703.6L1409.9 703.6L1415.8 686.7L1413.9 686.7ZM1435 662L1439.4 680.6L1437.4 680.6L1443.9 699.1L1439.9 699.1L1448.3 717.6L1442.3 717.6L1452.8 736.1L1444.8 736.1L1435.0 736.1L1425.2 736.1L1417.2 736.1L1427.7 717.6L1421.7 717.6L1430.1 699.1L1426.1 699.1L1432.6 680.6L1430.6 680.6ZM1452 647L1457.4 669.4L1455.0 669.4L1462.8 691.8L1457.9 691.8L1468.1 714.2L1460.9 714.2L1473.5 736.6L1463.8 736.6L1452.0 736.6L1440.2 736.6L1430.5 736.6L1443.1 714.2L1435.9 714.2L1446.1 691.8L1441.2 691.8L1449.0 669.4L1446.6 669.4ZM1469 680L1472.5 694.3L1470.9 694.3L1476.1 709.1L1472.9 709.1L1479.6 723.8L1474.8 723.8L1483.1 738.5L1476.8 738.5L1469.0 738.5L1461.2 738.5L1454.9 738.5L1463.2 723.8L1458.4 723.8L1465.1 709.1L1461.9 709.1L1467.1 694.3L1465.5 694.3ZM1486 653L1491.3 675.1L1488.9 675.1L1496.6 697.2L1491.9 697.2L1502.0 719.4L1494.8 719.4L1507.3 741.6L1497.7 741.6L1486.0 741.6L1474.3 741.6L1464.7 741.6L1477.2 719.4L1470.0 719.4L1480.1 697.2L1475.4 697.2L1483.1 675.1L1480.7 675.1ZM1503 687L1506.5 701.3L1504.9 701.3L1510.1 716.0L1506.9 716.0L1513.6 730.7L1508.8 730.7L1517.1 745.4L1510.8 745.4L1503.0 745.4L1495.2 745.4L1488.9 745.4L1497.2 730.7L1492.4 730.7L1499.1 716.0L1495.9 716.0L1501.1 701.3L1499.5 701.3ZM1520 659L1525.4 681.9L1523.0 681.9L1530.8 704.5L1526.0 704.5L1536.3 727.1L1528.9 727.1L1541.7 749.7L1531.9 749.7L1520.0 749.7L1508.1 749.7L1498.3 749.7L1511.1 727.1L1503.7 727.1L1514.0 704.5L1509.2 704.5L1517.0 681.9L1514.6 681.9ZM1537 670L1542.1 690.6L1539.8 690.6L1547.1 711.7L1542.6 711.7L1552.2 732.7L1545.3 732.7L1557.2 753.8L1548.1 753.8L1537.0 753.8L1525.9 753.8L1516.8 753.8L1528.7 732.7L1521.8 732.7L1531.4 711.7L1526.9 711.7L1534.2 690.6L1531.9 690.6ZM1554 690L1558.0 706.8L1556.2 706.8L1562.1 723.6L1558.4 723.6L1566.1 740.4L1560.7 740.4L1570.1 757.3L1562.9 757.3L1554.0 757.3L1545.1 757.3L1537.9 757.3L1547.3 740.4L1541.9 740.4L1549.6 723.6L1545.9 723.6L1551.8 706.8L1550.0 706.8ZM1571 690L1575.2 707.2L1573.3 707.2L1579.4 724.7L1575.6 724.7L1583.6 742.3L1578.0 742.3L1587.9 759.9L1580.3 759.9L1571.0 759.9L1561.7 759.9L1554.1 759.9L1564.0 742.3L1558.4 742.3L1566.4 724.7L1562.6 724.7L1568.7 707.2L1566.8 707.2ZM1588 700L1591.7 715.5L1590.0 715.5L1595.3 730.8L1592.0 730.8L1599.0 746.1L1594.1 746.1L1602.7 761.4L1596.1 761.4L1588.0 761.4L1579.9 761.4L1573.3 761.4L1581.9 746.1L1577.0 746.1L1584.0 730.8L1580.7 730.8L1586.0 715.5L1584.3 715.5ZM1605 697L1608.9 713.3L1607.1 713.3L1612.8 729.4L1609.3 729.4L1616.6 745.6L1611.4 745.6L1620.5 761.8L1613.5 761.8L1605.0 761.8L1596.5 761.8L1589.5 761.8L1598.6 745.6L1593.4 745.6L1600.7 729.4L1597.2 729.4L1602.9 713.3L1601.1 713.3Z\"/><\/svg><i style=\"left:28.9%;top:72.7%;--i:0\"><\/i><i style=\"left:31.6%;top:77.6%;--i:1\"><\/i><i style=\"left:48.4%;top:68.0%;--i:2\"><\/i><i style=\"left:92.1%;top:82.6%;--i:3\"><\/i><i style=\"left:74.3%;top:59.0%;--i:4\"><\/i><i style=\"left:76.7%;top:79.7%;--i:5\"><\/i><i style=\"left:63.0%;top:73.1%;--i:6\"><\/i><i style=\"left:68.1%;top:60.0%;--i:7\"><\/i><i style=\"left:31.9%;top:72.7%;--i:8\"><\/i><i style=\"left:58.0%;top:84.8%;--i:9\"><\/i><i style=\"left:32.3%;top:87.5%;--i:10\"><\/i><i style=\"left:22.9%;top:84.6%;--i:11\"><\/i><i style=\"left:25.6%;top:86.0%;--i:12\"><\/i><i style=\"left:5.5%;top:61.6%;--i:13\"><\/i><i style=\"left:80.4%;top:91.7%;--i:14\"><\/i><i style=\"left:15.1%;top:93.5%;--i:15\"><\/i><i style=\"left:25.0%;top:84.1%;--i:16\"><\/i><i style=\"left:5.9%;top:73.4%;--i:17\"><\/i><em class=\"shoot\"><\/em>", "desert": "<svg class=\"st\" viewBox=\"0 0 1600 900\" preserveAspectRatio=\"xMidYMax slice\"><defs><radialGradient id=\"mhg\"><stop offset=\".18\" stop-opacity=\".55\"/><stop offset=\".5\" stop-opacity=\".16\"/><stop offset=\"1\" stop-opacity=\"0\"/><\/radialGradient><\/defs><g class=\"tw0\"><circle cx=\"926\" cy=\"476\" r=\"1.5\"/><circle cx=\"381\" cy=\"96\" r=\"1.5\"/><circle cx=\"811\" cy=\"463\" r=\"2.0\"/><circle cx=\"121\" cy=\"36\" r=\"0.9\"/><circle cx=\"400\" cy=\"531\" r=\"0.9\"/><circle cx=\"1341\" cy=\"284\" r=\"1.5\"/><circle cx=\"591\" cy=\"30\" r=\"0.7\"/><circle cx=\"136\" cy=\"17\" r=\"0.7\"/><circle cx=\"859\" cy=\"74\" r=\"2.0\"/><circle cx=\"681\" cy=\"15\" r=\"1.5\"/><circle cx=\"122\" cy=\"476\" r=\"1.5\"/><circle cx=\"858\" cy=\"392\" r=\"0.7\"/><circle cx=\"622\" cy=\"20\" r=\"0.9\"/><circle cx=\"299\" cy=\"218\" r=\"1.5\"/><circle cx=\"150\" cy=\"76\" r=\"0.7\"/><circle cx=\"1274\" cy=\"464\" r=\"0.9\"/><circle cx=\"1284\" cy=\"157\" r=\"1.1\"/><circle cx=\"988\" cy=\"80\" r=\"1.5\"/><circle cx=\"488\" cy=\"401\" r=\"1.1\"/><circle cx=\"258\" cy=\"233\" r=\"1.5\"/><circle cx=\"141\" cy=\"275\" r=\"1.5\"/><circle cx=\"755\" cy=\"543\" r=\"2.0\"/><circle cx=\"1345\" cy=\"534\" r=\"2.0\"/><circle cx=\"68\" cy=\"21\" r=\"2.0\"/><circle cx=\"279\" cy=\"74\" r=\"0.7\"/><circle cx=\"699\" cy=\"360\" r=\"0.7\"/><circle cx=\"1173\" cy=\"14\" r=\"2.0\"/><circle cx=\"147\" cy=\"82\" r=\"0.7\"/><circle cx=\"1505\" cy=\"468\" r=\"1.5\"/><circle cx=\"635\" cy=\"89\" r=\"1.5\"/><circle cx=\"23\" cy=\"376\" r=\"1.1\"/><circle cx=\"1020\" cy=\"247\" r=\"1.1\"/><circle cx=\"438\" cy=\"393\" r=\"0.9\"/><circle cx=\"718\" cy=\"41\" r=\"0.7\"/><circle cx=\"438\" cy=\"423\" r=\"1.5\"/><circle cx=\"926\" cy=\"328\" r=\"0.7\"/><circle cx=\"725\" cy=\"316\" r=\"2.0\"/><circle cx=\"1575\" cy=\"272\" r=\"0.9\"/><circle cx=\"223\" cy=\"548\" r=\"1.1\"/><circle cx=\"1462\" cy=\"11\" r=\"1.5\"/><circle cx=\"1105\" cy=\"532\" r=\"2.0\"/><circle cx=\"840\" cy=\"397\" r=\"0.9\"/><circle cx=\"1126\" cy=\"514\" r=\"1.1\"/><circle cx=\"496\" cy=\"399\" r=\"0.7\"/><circle cx=\"1033\" cy=\"84\" r=\"0.7\"/><circle cx=\"58\" cy=\"223\" r=\"0.7\"/><circle cx=\"963\" cy=\"152\" r=\"2.0\"/><circle cx=\"899\" cy=\"539\" r=\"2.0\"/><circle cx=\"1374\" cy=\"390\" r=\"2.0\"/><circle cx=\"1173\" cy=\"509\" r=\"0.9\"/><circle cx=\"772\" cy=\"28\" r=\"2.0\"/><circle cx=\"190\" cy=\"170\" r=\"0.7\"/><circle cx=\"969\" cy=\"504\" r=\"0.9\"/><circle cx=\"392\" cy=\"429\" r=\"2.0\"/><circle cx=\"397\" cy=\"159\" r=\"0.9\"/><circle cx=\"1269\" cy=\"510\" r=\"0.7\"/><circle cx=\"1436\" cy=\"543\" r=\"1.5\"/><\/g><g class=\"tw1\"><circle cx=\"1040\" cy=\"194\" r=\"0.9\"/><circle cx=\"621\" cy=\"145\" r=\"0.7\"/><circle cx=\"1331\" cy=\"161\" r=\"2.0\"/><circle cx=\"495\" cy=\"30\" r=\"1.5\"/><circle cx=\"1311\" cy=\"301\" r=\"1.5\"/><circle cx=\"1128\" cy=\"85\" r=\"1.1\"/><circle cx=\"1153\" cy=\"110\" r=\"1.5\"/><circle cx=\"437\" cy=\"214\" r=\"0.7\"/><circle cx=\"1289\" cy=\"203\" r=\"1.1\"/><circle cx=\"1552\" cy=\"120\" r=\"0.9\"/><circle cx=\"363\" cy=\"192\" r=\"1.5\"/><circle cx=\"808\" cy=\"430\" r=\"0.9\"/><circle cx=\"383\" cy=\"403\" r=\"2.0\"/><circle cx=\"528\" cy=\"9\" r=\"2.0\"/><circle cx=\"427\" cy=\"248\" r=\"0.7\"/><circle cx=\"1202\" cy=\"495\" r=\"2.0\"/><circle cx=\"467\" cy=\"255\" r=\"0.9\"/><circle cx=\"97\" cy=\"106\" r=\"0.7\"/><circle cx=\"861\" cy=\"502\" r=\"1.1\"/><circle cx=\"1145\" cy=\"75\" r=\"1.1\"/><circle cx=\"912\" cy=\"255\" r=\"0.7\"/><circle cx=\"269\" cy=\"94\" r=\"1.1\"/><circle cx=\"287\" cy=\"35\" r=\"0.7\"/><circle cx=\"1302\" cy=\"76\" r=\"1.5\"/><circle cx=\"927\" cy=\"559\" r=\"1.1\"/><circle cx=\"1403\" cy=\"484\" r=\"0.7\"/><circle cx=\"1356\" cy=\"391\" r=\"1.5\"/><circle cx=\"1309\" cy=\"118\" r=\"1.1\"/><circle cx=\"947\" cy=\"554\" r=\"0.7\"/><circle cx=\"45\" cy=\"235\" r=\"0.7\"/><circle cx=\"293\" cy=\"207\" r=\"2.0\"/><circle cx=\"828\" cy=\"256\" r=\"0.9\"/><circle cx=\"1194\" cy=\"324\" r=\"0.9\"/><circle cx=\"566\" cy=\"173\" r=\"0.7\"/><circle cx=\"1281\" cy=\"532\" r=\"1.5\"/><circle cx=\"64\" cy=\"284\" r=\"2.0\"/><circle cx=\"39\" cy=\"139\" r=\"1.5\"/><circle cx=\"1595\" cy=\"144\" r=\"0.7\"/><circle cx=\"159\" cy=\"202\" r=\"0.9\"/><circle cx=\"1095\" cy=\"37\" r=\"0.9\"/><circle cx=\"1258\" cy=\"163\" r=\"1.5\"/><circle cx=\"922\" cy=\"464\" r=\"0.9\"/><circle cx=\"949\" cy=\"334\" r=\"0.9\"/><circle cx=\"634\" cy=\"549\" r=\"1.1\"/><circle cx=\"902\" cy=\"350\" r=\"2.0\"/><circle cx=\"878\" cy=\"35\" r=\"0.9\"/><circle cx=\"1481\" cy=\"530\" r=\"1.5\"/><circle cx=\"594\" cy=\"168\" r=\"2.0\"/><circle cx=\"426\" cy=\"311\" r=\"0.9\"/><circle cx=\"841\" cy=\"548\" r=\"0.7\"/><circle cx=\"90\" cy=\"528\" r=\"1.5\"/><circle cx=\"1103\" cy=\"469\" r=\"1.5\"/><circle cx=\"695\" cy=\"444\" r=\"1.5\"/><circle cx=\"60\" cy=\"266\" r=\"0.9\"/><circle cx=\"24\" cy=\"290\" r=\"1.1\"/><circle cx=\"1023\" cy=\"125\" r=\"2.0\"/><circle cx=\"47\" cy=\"384\" r=\"1.5\"/><\/g><g class=\"tw2\"><circle cx=\"1048\" cy=\"487\" r=\"2.0\"/><circle cx=\"1103\" cy=\"42\" r=\"2.0\"/><circle cx=\"30\" cy=\"541\" r=\"0.7\"/><circle cx=\"668\" cy=\"451\" r=\"2.0\"/><circle cx=\"9\" cy=\"87\" r=\"1.5\"/><circle cx=\"645\" cy=\"235\" r=\"2.0\"/><circle cx=\"220\" cy=\"297\" r=\"1.5\"/><circle cx=\"962\" cy=\"384\" r=\"1.5\"/><circle cx=\"689\" cy=\"89\" r=\"1.1\"/><circle cx=\"504\" cy=\"103\" r=\"0.7\"/><circle cx=\"1042\" cy=\"195\" r=\"0.9\"/><circle cx=\"0\" cy=\"276\" r=\"2.0\"/><circle cx=\"1314\" cy=\"102\" r=\"0.7\"/><circle cx=\"673\" cy=\"303\" r=\"1.5\"/><circle cx=\"1231\" cy=\"377\" r=\"1.1\"/><circle cx=\"277\" cy=\"395\" r=\"0.9\"/><circle cx=\"324\" cy=\"201\" r=\"1.5\"/><circle cx=\"79\" cy=\"524\" r=\"1.1\"/><circle cx=\"1065\" cy=\"179\" r=\"0.7\"/><circle cx=\"434\" cy=\"208\" r=\"0.7\"/><circle cx=\"95\" cy=\"180\" r=\"1.1\"/><circle cx=\"283\" cy=\"461\" r=\"1.1\"/><circle cx=\"972\" cy=\"366\" r=\"1.1\"/><circle cx=\"137\" cy=\"318\" r=\"1.1\"/><circle cx=\"1509\" cy=\"45\" r=\"0.9\"/><circle cx=\"854\" cy=\"30\" r=\"1.5\"/><circle cx=\"1193\" cy=\"12\" r=\"2.0\"/><circle cx=\"852\" cy=\"338\" r=\"1.5\"/><circle cx=\"1062\" cy=\"526\" r=\"0.7\"/><circle cx=\"1018\" cy=\"497\" r=\"1.1\"/><circle cx=\"347\" cy=\"350\" r=\"1.5\"/><circle cx=\"1298\" cy=\"441\" r=\"0.9\"/><circle cx=\"278\" cy=\"137\" r=\"1.5\"/><circle cx=\"922\" cy=\"482\" r=\"1.1\"/><circle cx=\"1376\" cy=\"322\" r=\"2.0\"/><circle cx=\"84\" cy=\"287\" r=\"2.0\"/><circle cx=\"931\" cy=\"194\" r=\"0.7\"/><circle cx=\"1288\" cy=\"118\" r=\"1.5\"/><circle cx=\"973\" cy=\"262\" r=\"0.9\"/><circle cx=\"463\" cy=\"278\" r=\"1.1\"/><circle cx=\"1433\" cy=\"229\" r=\"0.7\"/><circle cx=\"1281\" cy=\"6\" r=\"1.5\"/><circle cx=\"202\" cy=\"126\" r=\"0.9\"/><circle cx=\"536\" cy=\"16\" r=\"1.1\"/><circle cx=\"863\" cy=\"281\" r=\"1.5\"/><circle cx=\"1091\" cy=\"343\" r=\"0.9\"/><circle cx=\"1008\" cy=\"88\" r=\"0.9\"/><circle cx=\"1053\" cy=\"262\" r=\"1.1\"/><circle cx=\"1115\" cy=\"536\" r=\"1.1\"/><circle cx=\"1030\" cy=\"5\" r=\"2.0\"/><circle cx=\"1114\" cy=\"124\" r=\"1.5\"/><circle cx=\"827\" cy=\"275\" r=\"0.9\"/><circle cx=\"1075\" cy=\"324\" r=\"0.7\"/><circle cx=\"1437\" cy=\"23\" r=\"0.7\"/><circle cx=\"1481\" cy=\"363\" r=\"0.9\"/><circle cx=\"1276\" cy=\"256\" r=\"0.9\"/><\/g><\/svg><svg class=\"mo\" viewBox=\"0 0 1600 900\" preserveAspectRatio=\"xMidYMax slice\"><g class=\"moon\"><circle class=\"mh\" cx=\"1450\" cy=\"180\" r=\"190\"/><circle class=\"mh\" cx=\"1450\" cy=\"180\" r=\"90\"/><path class=\"mb\" d=\"M1462 138A44 44 0 1 0 1490 206A36 36 0 1 1 1462 138Z\"/><\/g><\/svg><svg class=\"d0\" viewBox=\"0 0 1600 900\" preserveAspectRatio=\"xMidYMax slice\"><path d=\"M0 900L0 612.2L10 608.5L20 604.8L30 600.9L40 597.1L50 593.3L60 589.5L70 585.8L80 582.1L90 578.6L100 575.2L110 571.9L120 568.9L130 565.9L140 563.2L150 560.7L160 558.5L170 556.5L180 554.7L190 553.2L200 552.0L210 551.1L220 550.4L230 550.1L240 550.0L250 550.2L260 550.8L270 551.6L280 552.7L290 554.1L300 555.7L310 557.6L320 559.8L330 562.2L340 564.8L350 567.6L360 570.6L370 573.8L380 577.2L390 580.6L400 584.2L410 587.9L420 591.7L430 595.5L440 599.3L450 603.1L460 606.9L470 610.7L480 614.3L490 617.9L500 621.3L510 624.6L520 627.6L530 630.5L540 633.1L550 635.3L560 637.3L570 638.8L580 639.8L590 639.8L600 638.8L610 637.3L620 635.3L630 633.0L640 630.4L650 627.6L660 624.5L670 621.3L680 617.9L690 614.3L700 610.6L710 606.9L720 603.1L730 599.3L740 595.4L750 591.6L760 587.9L770 584.2L780 580.6L790 577.1L800 573.8L810 570.6L820 567.6L830 564.7L840 562.1L850 559.7L860 557.6L870 555.7L880 554.0L890 552.7L900 551.6L910 550.8L920 550.2L930 550.0L940 550.1L950 550.4L960 551.1L970 552.0L980 553.2L990 554.7L1000 556.5L1010 558.5L1020 560.8L1030 563.3L1040 566.0L1050 568.9L1060 572.0L1070 575.2L1080 578.7L1090 582.2L1100 585.8L1110 589.6L1120 593.3L1130 597.2L1140 601.0L1150 604.8L1160 608.6L1170 612.3L1180 615.9L1190 619.4L1200 622.8L1210 625.9L1220 628.9L1230 631.6L1240 634.1L1250 636.2L1260 638.0L1270 639.3L1280 640.0L1290 639.4L1300 638.2L1310 636.5L1320 634.4L1330 631.9L1340 629.2L1350 626.3L1360 623.1L1370 619.8L1380 616.3L1390 612.7L1400 609.0L1410 605.2L1420 601.4L1430 597.6L1440 593.8L1450 590.0L1460 586.3L1470 582.6L1480 579.1L1490 575.6L1500 572.4L1510 569.2L1520 566.3L1530 563.6L1540 561.1L1550 558.8L1560 556.7L1570 554.9L1580 553.4L1590 552.2L1600 551.2L1600 900Z\"/><path class=\"cr\" d=\"M0 612.2L10 608.5L20 604.8L30 600.9L40 597.1L50 593.3L60 589.5L70 585.8L80 582.1L90 578.6L100 575.2L110 571.9L120 568.9L130 565.9L140 563.2L150 560.7L160 558.5L170 556.5L180 554.7L190 553.2L200 552.0L210 551.1L220 550.4L230 550.1L240 550.0L250 550.2L260 550.8L270 551.6L280 552.7L290 554.1L300 555.7L310 557.6L320 559.8L330 562.2L340 564.8L350 567.6L360 570.6L370 573.8L380 577.2L390 580.6L400 584.2L410 587.9L420 591.7L430 595.5L440 599.3L450 603.1L460 606.9L470 610.7L480 614.3L490 617.9L500 621.3L510 624.6L520 627.6L530 630.5L540 633.1L550 635.3L560 637.3L570 638.8L580 639.8L590 639.8L600 638.8L610 637.3L620 635.3L630 633.0L640 630.4L650 627.6L660 624.5L670 621.3L680 617.9L690 614.3L700 610.6L710 606.9L720 603.1L730 599.3L740 595.4L750 591.6L760 587.9L770 584.2L780 580.6L790 577.1L800 573.8L810 570.6L820 567.6L830 564.7L840 562.1L850 559.7L860 557.6L870 555.7L880 554.0L890 552.7L900 551.6L910 550.8L920 550.2L930 550.0L940 550.1L950 550.4L960 551.1L970 552.0L980 553.2L990 554.7L1000 556.5L1010 558.5L1020 560.8L1030 563.3L1040 566.0L1050 568.9L1060 572.0L1070 575.2L1080 578.7L1090 582.2L1100 585.8L1110 589.6L1120 593.3L1130 597.2L1140 601.0L1150 604.8L1160 608.6L1170 612.3L1180 615.9L1190 619.4L1200 622.8L1210 625.9L1220 628.9L1230 631.6L1240 634.1L1250 636.2L1260 638.0L1270 639.3L1280 640.0L1290 639.4L1300 638.2L1310 636.5L1320 634.4L1330 631.9L1340 629.2L1350 626.3L1360 623.1L1370 619.8L1380 616.3L1390 612.7L1400 609.0L1410 605.2L1420 601.4L1430 597.6L1440 593.8L1450 590.0L1460 586.3L1470 582.6L1480 579.1L1490 575.6L1500 572.4L1510 569.2L1520 566.3L1530 563.6L1540 561.1L1550 558.8L1560 556.7L1570 554.9L1580 553.4L1590 552.2L1600 551.2\"/><\/svg><svg class=\"d1\" viewBox=\"0 0 1600 900\" preserveAspectRatio=\"xMidYMax slice\"><path d=\"M0 900L0 621.6L10 622.5L20 623.5L30 624.7L40 626.1L50 627.7L60 629.5L70 631.4L80 633.4L90 635.7L100 638.0L110 640.5L120 643.2L130 645.9L140 648.8L150 651.8L160 654.9L170 658.0L180 661.3L190 664.6L200 668.0L210 671.5L220 675.0L230 678.5L240 682.0L250 685.6L260 689.1L270 692.7L280 696.2L290 699.7L300 703.1L310 706.5L320 709.8L330 713.0L340 716.1L350 719.1L360 722.0L370 724.7L380 727.3L390 729.8L400 732.0L410 734.1L420 735.9L430 737.4L440 738.7L450 739.6L460 740.0L470 739.4L480 738.4L490 737.1L500 735.5L510 733.6L520 731.5L530 729.2L540 726.8L550 724.1L560 721.4L570 718.4L580 715.4L590 712.3L600 709.0L610 705.7L620 702.3L630 698.9L640 695.4L650 691.9L660 688.3L670 684.8L680 681.2L690 677.7L700 674.2L710 670.7L720 667.3L730 663.9L740 660.6L750 657.3L760 654.2L770 651.1L780 648.1L790 645.3L800 642.6L810 639.9L820 637.5L830 635.1L840 633.0L850 630.9L860 629.1L870 627.3L880 625.8L890 624.4L900 623.3L910 622.3L920 621.4L930 620.8L940 620.3L950 620.1L960 620.0L970 620.1L980 620.4L990 620.9L1000 621.6L1010 622.5L1020 623.5L1030 624.7L1040 626.1L1050 627.7L1060 629.5L1070 631.4L1080 633.4L1090 635.7L1100 638.0L1110 640.5L1120 643.2L1130 645.9L1140 648.8L1150 651.8L1160 654.9L1170 658.0L1180 661.3L1190 664.6L1200 668.0L1210 671.5L1220 675.0L1230 678.5L1240 682.0L1250 685.6L1260 689.1L1270 692.7L1280 696.2L1290 699.7L1300 703.1L1310 706.5L1320 709.8L1330 713.0L1340 716.1L1350 719.1L1360 722.0L1370 724.7L1380 727.3L1390 729.8L1400 732.0L1410 734.1L1420 735.9L1430 737.4L1440 738.7L1450 739.6L1460 740.0L1470 739.4L1480 738.4L1490 737.1L1500 735.5L1510 733.6L1520 731.5L1530 729.2L1540 726.8L1550 724.1L1560 721.4L1570 718.4L1580 715.4L1590 712.3L1600 709.0L1600 900Z\"/><path class=\"cr\" d=\"M0 621.6L10 622.5L20 623.5L30 624.7L40 626.1L50 627.7L60 629.5L70 631.4L80 633.4L90 635.7L100 638.0L110 640.5L120 643.2L130 645.9L140 648.8L150 651.8L160 654.9L170 658.0L180 661.3L190 664.6L200 668.0L210 671.5L220 675.0L230 678.5L240 682.0L250 685.6L260 689.1L270 692.7L280 696.2L290 699.7L300 703.1L310 706.5L320 709.8L330 713.0L340 716.1L350 719.1L360 722.0L370 724.7L380 727.3L390 729.8L400 732.0L410 734.1L420 735.9L430 737.4L440 738.7L450 739.6L460 740.0L470 739.4L480 738.4L490 737.1L500 735.5L510 733.6L520 731.5L530 729.2L540 726.8L550 724.1L560 721.4L570 718.4L580 715.4L590 712.3L600 709.0L610 705.7L620 702.3L630 698.9L640 695.4L650 691.9L660 688.3L670 684.8L680 681.2L690 677.7L700 674.2L710 670.7L720 667.3L730 663.9L740 660.6L750 657.3L760 654.2L770 651.1L780 648.1L790 645.3L800 642.6L810 639.9L820 637.5L830 635.1L840 633.0L850 630.9L860 629.1L870 627.3L880 625.8L890 624.4L900 623.3L910 622.3L920 621.4L930 620.8L940 620.3L950 620.1L960 620.0L970 620.1L980 620.4L990 620.9L1000 621.6L1010 622.5L1020 623.5L1030 624.7L1040 626.1L1050 627.7L1060 629.5L1070 631.4L1080 633.4L1090 635.7L1100 638.0L1110 640.5L1120 643.2L1130 645.9L1140 648.8L1150 651.8L1160 654.9L1170 658.0L1180 661.3L1190 664.6L1200 668.0L1210 671.5L1220 675.0L1230 678.5L1240 682.0L1250 685.6L1260 689.1L1270 692.7L1280 696.2L1290 699.7L1300 703.1L1310 706.5L1320 709.8L1330 713.0L1340 716.1L1350 719.1L1360 722.0L1370 724.7L1380 727.3L1390 729.8L1400 732.0L1410 734.1L1420 735.9L1430 737.4L1440 738.7L1450 739.6L1460 740.0L1470 739.4L1480 738.4L1490 737.1L1500 735.5L1510 733.6L1520 731.5L1530 729.2L1540 726.8L1550 724.1L1560 721.4L1570 718.4L1580 715.4L1590 712.3L1600 709.0\"/><g class=\"palm\"><path d=\"M1500 806C1506 760 1500 728 1494 700\" fill=\"none\"/><path d=\"M1494 700C1470 684 1452 690 1440 708M1494 700C1476 670 1456 664 1438 672M1494 700C1516 676 1536 676 1552 692M1494 700C1508 664 1530 656 1546 662M1494 700C1520 696 1534 708 1540 724M1494 700C1476 704 1464 716 1460 732\" fill=\"none\"/><\/g><\/svg><svg class=\"d2\" viewBox=\"0 0 1600 900\" preserveAspectRatio=\"xMidYMax slice\"><path d=\"M0 900L0 848.7L10 846.4L20 844.0L30 841.5L40 838.9L50 836.1L60 833.3L70 830.3L80 827.3L90 824.2L100 821.0L110 817.8L120 814.5L130 811.1L140 807.8L150 804.4L160 800.9L170 797.5L180 794.0L190 790.5L200 787.1L210 783.6L220 780.2L230 776.7L240 773.3L250 770.0L260 766.7L270 763.4L280 760.2L290 757.0L300 753.9L310 750.9L320 747.9L330 745.0L340 742.2L350 739.5L360 736.9L370 734.4L380 732.0L390 729.7L400 727.5L410 725.5L420 723.5L430 721.7L440 720.0L450 718.4L460 716.9L470 715.6L480 714.4L490 713.4L500 712.5L510 711.7L520 711.1L530 710.6L540 710.2L550 710.1L560 710.0L570 710.1L580 710.3L590 710.7L600 711.2L610 711.9L620 712.7L630 713.7L640 714.8L650 716.0L660 717.3L670 718.8L680 720.4L690 722.2L700 724.1L710 726.1L720 728.2L730 730.4L740 732.7L750 735.2L760 737.7L770 740.3L780 743.1L790 745.9L800 748.8L810 751.8L820 754.8L830 757.9L840 761.1L850 764.4L860 767.6L870 771.0L880 774.4L890 777.8L900 781.2L910 784.6L920 788.1L930 791.6L940 795.0L950 798.5L960 801.9L970 805.4L980 808.8L990 812.1L1000 815.5L1010 818.7L1020 822.0L1030 825.1L1040 828.2L1050 831.2L1060 834.1L1070 836.9L1080 839.7L1090 842.3L1100 844.8L1110 847.1L1120 849.3L1130 851.4L1140 853.3L1150 855.0L1160 856.6L1170 857.9L1180 858.9L1190 859.7L1200 860.0L1210 859.5L1220 858.6L1230 857.5L1240 856.1L1250 854.5L1260 852.8L1270 850.8L1280 848.7L1290 846.4L1300 844.0L1310 841.5L1320 838.9L1330 836.1L1340 833.3L1350 830.3L1360 827.3L1370 824.2L1380 821.0L1390 817.8L1400 814.5L1410 811.1L1420 807.8L1430 804.4L1440 800.9L1450 797.5L1460 794.0L1470 790.5L1480 787.1L1490 783.6L1500 780.2L1510 776.7L1520 773.3L1530 770.0L1540 766.7L1550 763.4L1560 760.2L1570 757.0L1580 753.9L1590 750.9L1600 747.9L1600 900Z\"/><path class=\"cr\" d=\"M0 848.7L10 846.4L20 844.0L30 841.5L40 838.9L50 836.1L60 833.3L70 830.3L80 827.3L90 824.2L100 821.0L110 817.8L120 814.5L130 811.1L140 807.8L150 804.4L160 800.9L170 797.5L180 794.0L190 790.5L200 787.1L210 783.6L220 780.2L230 776.7L240 773.3L250 770.0L260 766.7L270 763.4L280 760.2L290 757.0L300 753.9L310 750.9L320 747.9L330 745.0L340 742.2L350 739.5L360 736.9L370 734.4L380 732.0L390 729.7L400 727.5L410 725.5L420 723.5L430 721.7L440 720.0L450 718.4L460 716.9L470 715.6L480 714.4L490 713.4L500 712.5L510 711.7L520 711.1L530 710.6L540 710.2L550 710.1L560 710.0L570 710.1L580 710.3L590 710.7L600 711.2L610 711.9L620 712.7L630 713.7L640 714.8L650 716.0L660 717.3L670 718.8L680 720.4L690 722.2L700 724.1L710 726.1L720 728.2L730 730.4L740 732.7L750 735.2L760 737.7L770 740.3L780 743.1L790 745.9L800 748.8L810 751.8L820 754.8L830 757.9L840 761.1L850 764.4L860 767.6L870 771.0L880 774.4L890 777.8L900 781.2L910 784.6L920 788.1L930 791.6L940 795.0L950 798.5L960 801.9L970 805.4L980 808.8L990 812.1L1000 815.5L1010 818.7L1020 822.0L1030 825.1L1040 828.2L1050 831.2L1060 834.1L1070 836.9L1080 839.7L1090 842.3L1100 844.8L1110 847.1L1120 849.3L1130 851.4L1140 853.3L1150 855.0L1160 856.6L1170 857.9L1180 858.9L1190 859.7L1200 860.0L1210 859.5L1220 858.6L1230 857.5L1240 856.1L1250 854.5L1260 852.8L1270 850.8L1280 848.7L1290 846.4L1300 844.0L1310 841.5L1320 838.9L1330 836.1L1340 833.3L1350 830.3L1360 827.3L1370 824.2L1380 821.0L1390 817.8L1400 814.5L1410 811.1L1420 807.8L1430 804.4L1440 800.9L1450 797.5L1460 794.0L1470 790.5L1480 787.1L1490 783.6L1500 780.2L1510 776.7L1520 773.3L1530 770.0L1540 766.7L1550 763.4L1560 760.2L1570 757.0L1580 753.9L1590 750.9L1600 747.9\"/><\/svg><i class=\"sn\" style=\"top:69%;--i:0;width:73px\"><\/i><i class=\"sn\" style=\"top:76%;--i:1;width:99px\"><\/i><i class=\"sn\" style=\"top:69%;--i:2;width:173px\"><\/i><i class=\"sn\" style=\"top:70%;--i:3;width:166px\"><\/i><i class=\"sn\" style=\"top:79%;--i:4;width:127px\"><\/i><i class=\"sn\" style=\"top:84%;--i:5;width:167px\"><\/i><i class=\"sn\" style=\"top:76%;--i:6;width:95px\"><\/i><i class=\"sn\" style=\"top:93%;--i:7;width:92px\"><\/i><i class=\"sn\" style=\"top:73%;--i:8;width:89px\"><\/i><i class=\"sn\" style=\"top:80%;--i:9;width:139px\"><\/i><i class=\"sn\" style=\"top:88%;--i:10;width:151px\"><\/i><i class=\"sn\" style=\"top:74%;--i:11;width:108px\"><\/i><em class=\"shoot\"><\/em>", "andalus": "<svg class=\"st\" viewBox=\"0 0 1600 900\" preserveAspectRatio=\"xMidYMax slice\"><defs><radialGradient id=\"mhg\"><stop offset=\".18\" stop-opacity=\".55\"/><stop offset=\".5\" stop-opacity=\".16\"/><stop offset=\"1\" stop-opacity=\"0\"/><\/radialGradient><\/defs><g class=\"tw0\"><circle cx=\"926\" cy=\"476\" r=\"1.5\"/><circle cx=\"381\" cy=\"96\" r=\"1.5\"/><circle cx=\"811\" cy=\"463\" r=\"2.0\"/><circle cx=\"121\" cy=\"36\" r=\"0.9\"/><circle cx=\"400\" cy=\"531\" r=\"0.9\"/><circle cx=\"1341\" cy=\"284\" r=\"1.5\"/><circle cx=\"591\" cy=\"30\" r=\"0.7\"/><circle cx=\"136\" cy=\"17\" r=\"0.7\"/><circle cx=\"859\" cy=\"74\" r=\"2.0\"/><circle cx=\"681\" cy=\"15\" r=\"1.5\"/><circle cx=\"122\" cy=\"476\" r=\"1.5\"/><circle cx=\"858\" cy=\"392\" r=\"0.7\"/><circle cx=\"622\" cy=\"20\" r=\"0.9\"/><circle cx=\"299\" cy=\"218\" r=\"1.5\"/><circle cx=\"150\" cy=\"76\" r=\"0.7\"/><circle cx=\"1274\" cy=\"464\" r=\"0.9\"/><circle cx=\"1284\" cy=\"157\" r=\"1.1\"/><circle cx=\"988\" cy=\"80\" r=\"1.5\"/><circle cx=\"488\" cy=\"401\" r=\"1.1\"/><circle cx=\"258\" cy=\"233\" r=\"1.5\"/><circle cx=\"141\" cy=\"275\" r=\"1.5\"/><circle cx=\"755\" cy=\"543\" r=\"2.0\"/><circle cx=\"1345\" cy=\"534\" r=\"2.0\"/><circle cx=\"68\" cy=\"21\" r=\"2.0\"/><circle cx=\"279\" cy=\"74\" r=\"0.7\"/><circle cx=\"699\" cy=\"360\" r=\"0.7\"/><circle cx=\"1173\" cy=\"14\" r=\"2.0\"/><circle cx=\"147\" cy=\"82\" r=\"0.7\"/><circle cx=\"1505\" cy=\"468\" r=\"1.5\"/><circle cx=\"635\" cy=\"89\" r=\"1.5\"/><circle cx=\"23\" cy=\"376\" r=\"1.1\"/><circle cx=\"1020\" cy=\"247\" r=\"1.1\"/><circle cx=\"438\" cy=\"393\" r=\"0.9\"/><circle cx=\"718\" cy=\"41\" r=\"0.7\"/><circle cx=\"438\" cy=\"423\" r=\"1.5\"/><circle cx=\"926\" cy=\"328\" r=\"0.7\"/><circle cx=\"725\" cy=\"316\" r=\"2.0\"/><circle cx=\"1575\" cy=\"272\" r=\"0.9\"/><circle cx=\"223\" cy=\"548\" r=\"1.1\"/><circle cx=\"1462\" cy=\"11\" r=\"1.5\"/><circle cx=\"1105\" cy=\"532\" r=\"2.0\"/><circle cx=\"840\" cy=\"397\" r=\"0.9\"/><circle cx=\"1126\" cy=\"514\" r=\"1.1\"/><circle cx=\"496\" cy=\"399\" r=\"0.7\"/><circle cx=\"1033\" cy=\"84\" r=\"0.7\"/><circle cx=\"58\" cy=\"223\" r=\"0.7\"/><circle cx=\"963\" cy=\"152\" r=\"2.0\"/><circle cx=\"899\" cy=\"539\" r=\"2.0\"/><circle cx=\"1374\" cy=\"390\" r=\"2.0\"/><circle cx=\"1173\" cy=\"509\" r=\"0.9\"/><circle cx=\"772\" cy=\"28\" r=\"2.0\"/><circle cx=\"190\" cy=\"170\" r=\"0.7\"/><circle cx=\"969\" cy=\"504\" r=\"0.9\"/><circle cx=\"392\" cy=\"429\" r=\"2.0\"/><circle cx=\"397\" cy=\"159\" r=\"0.9\"/><circle cx=\"1269\" cy=\"510\" r=\"0.7\"/><circle cx=\"1436\" cy=\"543\" r=\"1.5\"/><\/g><g class=\"tw1\"><circle cx=\"1040\" cy=\"194\" r=\"0.9\"/><circle cx=\"621\" cy=\"145\" r=\"0.7\"/><circle cx=\"1331\" cy=\"161\" r=\"2.0\"/><circle cx=\"495\" cy=\"30\" r=\"1.5\"/><circle cx=\"1311\" cy=\"301\" r=\"1.5\"/><circle cx=\"1128\" cy=\"85\" r=\"1.1\"/><circle cx=\"1153\" cy=\"110\" r=\"1.5\"/><circle cx=\"437\" cy=\"214\" r=\"0.7\"/><circle cx=\"1289\" cy=\"203\" r=\"1.1\"/><circle cx=\"1552\" cy=\"120\" r=\"0.9\"/><circle cx=\"363\" cy=\"192\" r=\"1.5\"/><circle cx=\"808\" cy=\"430\" r=\"0.9\"/><circle cx=\"383\" cy=\"403\" r=\"2.0\"/><circle cx=\"528\" cy=\"9\" r=\"2.0\"/><circle cx=\"427\" cy=\"248\" r=\"0.7\"/><circle cx=\"1202\" cy=\"495\" r=\"2.0\"/><circle cx=\"467\" cy=\"255\" r=\"0.9\"/><circle cx=\"97\" cy=\"106\" r=\"0.7\"/><circle cx=\"861\" cy=\"502\" r=\"1.1\"/><circle cx=\"1145\" cy=\"75\" r=\"1.1\"/><circle cx=\"912\" cy=\"255\" r=\"0.7\"/><circle cx=\"269\" cy=\"94\" r=\"1.1\"/><circle cx=\"287\" cy=\"35\" r=\"0.7\"/><circle cx=\"1302\" cy=\"76\" r=\"1.5\"/><circle cx=\"927\" cy=\"559\" r=\"1.1\"/><circle cx=\"1403\" cy=\"484\" r=\"0.7\"/><circle cx=\"1356\" cy=\"391\" r=\"1.5\"/><circle cx=\"1309\" cy=\"118\" r=\"1.1\"/><circle cx=\"947\" cy=\"554\" r=\"0.7\"/><circle cx=\"45\" cy=\"235\" r=\"0.7\"/><circle cx=\"293\" cy=\"207\" r=\"2.0\"/><circle cx=\"828\" cy=\"256\" r=\"0.9\"/><circle cx=\"1194\" cy=\"324\" r=\"0.9\"/><circle cx=\"566\" cy=\"173\" r=\"0.7\"/><circle cx=\"1281\" cy=\"532\" r=\"1.5\"/><circle cx=\"64\" cy=\"284\" r=\"2.0\"/><circle cx=\"39\" cy=\"139\" r=\"1.5\"/><circle cx=\"1595\" cy=\"144\" r=\"0.7\"/><circle cx=\"159\" cy=\"202\" r=\"0.9\"/><circle cx=\"1095\" cy=\"37\" r=\"0.9\"/><circle cx=\"1258\" cy=\"163\" r=\"1.5\"/><circle cx=\"922\" cy=\"464\" r=\"0.9\"/><circle cx=\"949\" cy=\"334\" r=\"0.9\"/><circle cx=\"634\" cy=\"549\" r=\"1.1\"/><circle cx=\"902\" cy=\"350\" r=\"2.0\"/><circle cx=\"878\" cy=\"35\" r=\"0.9\"/><circle cx=\"1481\" cy=\"530\" r=\"1.5\"/><circle cx=\"594\" cy=\"168\" r=\"2.0\"/><circle cx=\"426\" cy=\"311\" r=\"0.9\"/><circle cx=\"841\" cy=\"548\" r=\"0.7\"/><circle cx=\"90\" cy=\"528\" r=\"1.5\"/><circle cx=\"1103\" cy=\"469\" r=\"1.5\"/><circle cx=\"695\" cy=\"444\" r=\"1.5\"/><circle cx=\"60\" cy=\"266\" r=\"0.9\"/><circle cx=\"24\" cy=\"290\" r=\"1.1\"/><circle cx=\"1023\" cy=\"125\" r=\"2.0\"/><circle cx=\"47\" cy=\"384\" r=\"1.5\"/><\/g><g class=\"tw2\"><circle cx=\"1048\" cy=\"487\" r=\"2.0\"/><circle cx=\"1103\" cy=\"42\" r=\"2.0\"/><circle cx=\"30\" cy=\"541\" r=\"0.7\"/><circle cx=\"668\" cy=\"451\" r=\"2.0\"/><circle cx=\"9\" cy=\"87\" r=\"1.5\"/><circle cx=\"645\" cy=\"235\" r=\"2.0\"/><circle cx=\"220\" cy=\"297\" r=\"1.5\"/><circle cx=\"962\" cy=\"384\" r=\"1.5\"/><circle cx=\"689\" cy=\"89\" r=\"1.1\"/><circle cx=\"504\" cy=\"103\" r=\"0.7\"/><circle cx=\"1042\" cy=\"195\" r=\"0.9\"/><circle cx=\"0\" cy=\"276\" r=\"2.0\"/><circle cx=\"1314\" cy=\"102\" r=\"0.7\"/><circle cx=\"673\" cy=\"303\" r=\"1.5\"/><circle cx=\"1231\" cy=\"377\" r=\"1.1\"/><circle cx=\"277\" cy=\"395\" r=\"0.9\"/><circle cx=\"324\" cy=\"201\" r=\"1.5\"/><circle cx=\"79\" cy=\"524\" r=\"1.1\"/><circle cx=\"1065\" cy=\"179\" r=\"0.7\"/><circle cx=\"434\" cy=\"208\" r=\"0.7\"/><circle cx=\"95\" cy=\"180\" r=\"1.1\"/><circle cx=\"283\" cy=\"461\" r=\"1.1\"/><circle cx=\"972\" cy=\"366\" r=\"1.1\"/><circle cx=\"137\" cy=\"318\" r=\"1.1\"/><circle cx=\"1509\" cy=\"45\" r=\"0.9\"/><circle cx=\"854\" cy=\"30\" r=\"1.5\"/><circle cx=\"1193\" cy=\"12\" r=\"2.0\"/><circle cx=\"852\" cy=\"338\" r=\"1.5\"/><circle cx=\"1062\" cy=\"526\" r=\"0.7\"/><circle cx=\"1018\" cy=\"497\" r=\"1.1\"/><circle cx=\"347\" cy=\"350\" r=\"1.5\"/><circle cx=\"1298\" cy=\"441\" r=\"0.9\"/><circle cx=\"278\" cy=\"137\" r=\"1.5\"/><circle cx=\"922\" cy=\"482\" r=\"1.1\"/><circle cx=\"1376\" cy=\"322\" r=\"2.0\"/><circle cx=\"84\" cy=\"287\" r=\"2.0\"/><circle cx=\"931\" cy=\"194\" r=\"0.7\"/><circle cx=\"1288\" cy=\"118\" r=\"1.5\"/><circle cx=\"973\" cy=\"262\" r=\"0.9\"/><circle cx=\"463\" cy=\"278\" r=\"1.1\"/><circle cx=\"1433\" cy=\"229\" r=\"0.7\"/><circle cx=\"1281\" cy=\"6\" r=\"1.5\"/><circle cx=\"202\" cy=\"126\" r=\"0.9\"/><circle cx=\"536\" cy=\"16\" r=\"1.1\"/><circle cx=\"863\" cy=\"281\" r=\"1.5\"/><circle cx=\"1091\" cy=\"343\" r=\"0.9\"/><circle cx=\"1008\" cy=\"88\" r=\"0.9\"/><circle cx=\"1053\" cy=\"262\" r=\"1.1\"/><circle cx=\"1115\" cy=\"536\" r=\"1.1\"/><circle cx=\"1030\" cy=\"5\" r=\"2.0\"/><circle cx=\"1114\" cy=\"124\" r=\"1.5\"/><circle cx=\"827\" cy=\"275\" r=\"0.9\"/><circle cx=\"1075\" cy=\"324\" r=\"0.7\"/><circle cx=\"1437\" cy=\"23\" r=\"0.7\"/><circle cx=\"1481\" cy=\"363\" r=\"0.9\"/><circle cx=\"1276\" cy=\"256\" r=\"0.9\"/><\/g><\/svg><svg class=\"mo\" viewBox=\"0 0 1600 900\" preserveAspectRatio=\"xMidYMax slice\"><g class=\"moon\"><circle class=\"mh\" cx=\"1174\" cy=\"190\" r=\"85\"/><circle class=\"mh\" cx=\"1174\" cy=\"190\" r=\"40\"/><circle class=\"mb\" cx=\"1174\" cy=\"190\" r=\"17\"/><\/g><\/svg><div class=\"gir\"><svg viewBox=\"0 0 1920 1120\" preserveAspectRatio=\"xMidYMid slice\"><defs><pattern id=\"girp\" width=\"160\" height=\"160\" patternUnits=\"userSpaceOnUse\"><path d=\"M128.0 99.9L108.1 108.1L99.9 128.0L80.0 119.8L60.1 128.0L51.9 108.1L32.0 99.9L40.2 80.0L32.0 60.1L51.9 51.9L60.1 32.0L80.0 40.2L99.9 32.0L108.1 51.9L128.0 60.1L119.8 80.0ZM107.7 91.5L96.2 96.2L91.5 107.7L80.0 103.0L68.5 107.7L63.8 96.2L52.3 91.5L57.0 80.0L52.3 68.5L63.8 63.8L68.5 52.3L80.0 57.0L91.5 52.3L96.2 63.8L107.7 68.5L103.0 80.0ZM128.0 99.9L160.0 113.1M99.9 128.0L113.1 160.0M60.1 128.0L46.9 160.0M32.0 99.9L0.0 113.1M32.0 60.1L0.0 46.9M60.1 32.0L46.9 0.0M99.9 32.0L113.1 0.0M128.0 60.1L160.0 46.9M0 24L24 0M136 0L160 24M160 136L136 160M24 160L0 136\"/><\/pattern><\/defs><rect width=\"1920\" height=\"1120\" fill=\"url(#girp)\"/><\/svg><\/div><svg class=\"a0\" viewBox=\"0 0 1600 900\" preserveAspectRatio=\"xMidYMax slice\"><path class=\"wl\" fill-rule=\"evenodd\" d=\"M-40 440H1640V900H-40ZM54 900V595A58 58 0 1 1 146 595V900ZM254 900V595A58 58 0 1 1 346 595V900ZM454 900V595A58 58 0 1 1 546 595V900ZM654 900V595A58 58 0 1 1 746 595V900ZM854 900V595A58 58 0 1 1 946 595V900ZM1054 900V595A58 58 0 1 1 1146 595V900ZM1254 900V595A58 58 0 1 1 1346 595V900ZM1454 900V595A58 58 0 1 1 1546 595V900Z\"/><path class=\"cr\" d=\"M54 900V595A58 58 0 1 1 146 595V900M254 900V595A58 58 0 1 1 346 595V900M454 900V595A58 58 0 1 1 546 595V900M654 900V595A58 58 0 1 1 746 595V900M854 900V595A58 58 0 1 1 946 595V900M1054 900V595A58 58 0 1 1 1146 595V900M1254 900V595A58 58 0 1 1 1346 595V900M1454 900V595A58 58 0 1 1 1546 595V900\"/><path class=\"cr\" d=\"M-40 454H1640M-40 462H1640\"/><\/svg><div class=\"ros ra\"><svg viewBox=\"0 0 600 600\"><circle cx=\"300\" cy=\"300\" r=\"291\"/><circle cx=\"300\" cy=\"300\" r=\"296\"/><path d=\"M591.0 300.0L94.2 505.8M568.8 411.4L31.2 411.4M505.8 505.8L9.0 300.0M411.4 568.8L31.2 188.6M300.0 591.0L94.2 94.2M188.6 568.8L188.6 31.2M94.2 505.8L300.0 9.0M31.2 411.4L411.4 31.2M9.0 300.0L505.8 94.2M31.2 188.6L568.8 188.6M94.2 94.2L591.0 300.0M188.6 31.2L568.8 411.4M300.0 9.0L505.8 505.8M411.4 31.2L411.4 568.8M505.8 94.2L300.0 591.0M568.8 188.6L188.6 568.8M516.0 300.0L217.3 499.6M499.6 382.7L147.3 452.7M452.7 452.7L100.4 382.7M382.7 499.6L84.0 300.0M300.0 516.0L100.4 217.3M217.3 499.6L147.3 147.3M147.3 452.7L217.3 100.4M100.4 382.7L300.0 84.0M84.0 300.0L382.7 100.4M100.4 217.3L452.7 147.3M147.3 147.3L499.6 217.3M217.3 100.4L516.0 300.0M300.0 84.0L499.6 382.7M382.7 100.4L452.7 452.7M452.7 147.3L382.7 499.6M499.6 217.3L300.0 516.0M438.0 300.0L172.5 352.8M427.5 352.8L162.0 300.0M397.6 397.6L172.5 247.2M352.8 427.5L202.4 202.4M300.0 438.0L247.2 172.5M247.2 427.5L300.0 162.0M202.4 397.6L352.8 172.5M172.5 352.8L397.6 202.4M162.0 300.0L427.5 247.2M172.5 247.2L438.0 300.0M202.4 202.4L427.5 352.8M247.2 172.5L397.6 397.6M300.0 162.0L352.8 427.5M352.8 172.5L300.0 438.0M397.6 202.4L247.2 427.5M427.5 247.2L202.4 397.6M516.0 300.0L585.4 356.8L499.6 382.7M499.6 382.7L542.0 461.7L452.7 452.7M452.7 452.7L461.7 542.0L382.7 499.6M382.7 499.6L356.8 585.4L300.0 516.0M300.0 516.0L243.2 585.4L217.3 499.6M217.3 499.6L138.3 542.0L147.3 452.7M147.3 452.7L58.0 461.7L100.4 382.7M100.4 382.7L14.6 356.8L84.0 300.0M84.0 300.0L14.6 243.2L100.4 217.3M100.4 217.3L58.0 138.3L147.3 147.3M147.3 147.3L138.3 58.0L217.3 100.4M217.3 100.4L243.2 14.6L300.0 84.0M300.0 84.0L356.8 14.6L382.7 100.4M382.7 100.4L461.7 58.0L452.7 147.3M452.7 147.3L542.0 138.3L499.6 217.3M499.6 217.3L585.4 243.2L516.0 300.0\"/><\/svg><\/div><div class=\"ros rb\"><svg viewBox=\"0 0 600 600\"><circle cx=\"300\" cy=\"300\" r=\"291\"/><circle cx=\"300\" cy=\"300\" r=\"296\"/><path d=\"M591.0 300.0L94.2 505.8M568.8 411.4L31.2 411.4M505.8 505.8L9.0 300.0M411.4 568.8L31.2 188.6M300.0 591.0L94.2 94.2M188.6 568.8L188.6 31.2M94.2 505.8L300.0 9.0M31.2 411.4L411.4 31.2M9.0 300.0L505.8 94.2M31.2 188.6L568.8 188.6M94.2 94.2L591.0 300.0M188.6 31.2L568.8 411.4M300.0 9.0L505.8 505.8M411.4 31.2L411.4 568.8M505.8 94.2L300.0 591.0M568.8 188.6L188.6 568.8M516.0 300.0L217.3 499.6M499.6 382.7L147.3 452.7M452.7 452.7L100.4 382.7M382.7 499.6L84.0 300.0M300.0 516.0L100.4 217.3M217.3 499.6L147.3 147.3M147.3 452.7L217.3 100.4M100.4 382.7L300.0 84.0M84.0 300.0L382.7 100.4M100.4 217.3L452.7 147.3M147.3 147.3L499.6 217.3M217.3 100.4L516.0 300.0M300.0 84.0L499.6 382.7M382.7 100.4L452.7 452.7M452.7 147.3L382.7 499.6M499.6 217.3L300.0 516.0M438.0 300.0L172.5 352.8M427.5 352.8L162.0 300.0M397.6 397.6L172.5 247.2M352.8 427.5L202.4 202.4M300.0 438.0L247.2 172.5M247.2 427.5L300.0 162.0M202.4 397.6L352.8 172.5M172.5 352.8L397.6 202.4M162.0 300.0L427.5 247.2M172.5 247.2L438.0 300.0M202.4 202.4L427.5 352.8M247.2 172.5L397.6 397.6M300.0 162.0L352.8 427.5M352.8 172.5L300.0 438.0M397.6 202.4L247.2 427.5M427.5 247.2L202.4 397.6M516.0 300.0L585.4 356.8L499.6 382.7M499.6 382.7L542.0 461.7L452.7 452.7M452.7 452.7L461.7 542.0L382.7 499.6M382.7 499.6L356.8 585.4L300.0 516.0M300.0 516.0L243.2 585.4L217.3 499.6M217.3 499.6L138.3 542.0L147.3 452.7M147.3 452.7L58.0 461.7L100.4 382.7M100.4 382.7L14.6 356.8L84.0 300.0M84.0 300.0L14.6 243.2L100.4 217.3M100.4 217.3L58.0 138.3L147.3 147.3M147.3 147.3L138.3 58.0L217.3 100.4M217.3 100.4L243.2 14.6L300.0 84.0M300.0 84.0L356.8 14.6L382.7 100.4M382.7 100.4L461.7 58.0L452.7 147.3M452.7 147.3L542.0 138.3L499.6 217.3M499.6 217.3L585.4 243.2L516.0 300.0\"/><\/svg><\/div><svg class=\"a1\" viewBox=\"0 0 1600 900\" preserveAspectRatio=\"xMidYMax slice\"><path class=\"wl\" fill-rule=\"evenodd\" d=\"M-40 330H1640V900H-40ZM68 900V677A128 128 0 1 1 272 677V900ZM488 900V677A128 128 0 1 1 692 677V900ZM908 900V677A128 128 0 1 1 1112 677V900ZM1328 900V677A128 128 0 1 1 1532 677V900Z\"/><path class=\"va\" d=\"M10.4 669.5A174 174 0 0 1 -1.4 630.7L44.0 622.6A128 128 0 0 0 52.6 651.1ZM-3.8 590.3A174 174 0 0 1 3.1 550.4L47.3 563.5A128 128 0 0 0 42.2 592.9ZM19.1 513.2A174 174 0 0 1 43.2 480.7L76.8 512.3A128 128 0 0 0 59.0 536.2ZM74.2 454.6A174 174 0 0 1 110.4 436.5L126.2 479.7A128 128 0 0 0 99.6 493.1ZM149.8 427.1A174 174 0 0 1 190.2 427.1L184.9 472.9A128 128 0 0 0 155.1 472.9ZM229.6 436.5A174 174 0 0 1 265.8 454.6L240.4 493.1A128 128 0 0 0 213.8 479.7ZM296.8 480.7A174 174 0 0 1 320.9 513.2L281.0 536.2A128 128 0 0 0 263.2 512.3ZM336.9 550.4A174 174 0 0 1 343.8 590.3L297.8 592.9A128 128 0 0 0 292.7 563.5ZM341.4 630.7A174 174 0 0 1 329.6 669.5L287.4 651.1A128 128 0 0 0 296.0 622.6ZM430.4 669.5A174 174 0 0 1 418.6 630.7L464.0 622.6A128 128 0 0 0 472.6 651.1ZM416.2 590.3A174 174 0 0 1 423.1 550.4L467.3 563.5A128 128 0 0 0 462.2 592.9ZM439.1 513.2A174 174 0 0 1 463.2 480.7L496.8 512.3A128 128 0 0 0 479.0 536.2ZM494.2 454.6A174 174 0 0 1 530.4 436.5L546.2 479.7A128 128 0 0 0 519.6 493.1ZM569.8 427.1A174 174 0 0 1 610.2 427.1L604.9 472.9A128 128 0 0 0 575.1 472.9ZM649.6 436.5A174 174 0 0 1 685.8 454.6L660.4 493.1A128 128 0 0 0 633.8 479.7ZM716.8 480.7A174 174 0 0 1 740.9 513.2L701.0 536.2A128 128 0 0 0 683.2 512.3ZM756.9 550.4A174 174 0 0 1 763.8 590.3L717.8 592.9A128 128 0 0 0 712.7 563.5ZM761.4 630.7A174 174 0 0 1 749.6 669.5L707.4 651.1A128 128 0 0 0 716.0 622.6ZM850.4 669.5A174 174 0 0 1 838.6 630.7L884.0 622.6A128 128 0 0 0 892.6 651.1ZM836.2 590.3A174 174 0 0 1 843.1 550.4L887.3 563.5A128 128 0 0 0 882.2 592.9ZM859.1 513.2A174 174 0 0 1 883.2 480.7L916.8 512.3A128 128 0 0 0 899.0 536.2ZM914.2 454.6A174 174 0 0 1 950.4 436.5L966.2 479.7A128 128 0 0 0 939.6 493.1ZM989.8 427.1A174 174 0 0 1 1030.2 427.1L1024.9 472.9A128 128 0 0 0 995.1 472.9ZM1069.6 436.5A174 174 0 0 1 1105.8 454.6L1080.4 493.1A128 128 0 0 0 1053.8 479.7ZM1136.8 480.7A174 174 0 0 1 1160.9 513.2L1121.0 536.2A128 128 0 0 0 1103.2 512.3ZM1176.9 550.4A174 174 0 0 1 1183.8 590.3L1137.8 592.9A128 128 0 0 0 1132.7 563.5ZM1181.4 630.7A174 174 0 0 1 1169.6 669.5L1127.4 651.1A128 128 0 0 0 1136.0 622.6ZM1270.4 669.5A174 174 0 0 1 1258.6 630.7L1304.0 622.6A128 128 0 0 0 1312.6 651.1ZM1256.2 590.3A174 174 0 0 1 1263.1 550.4L1307.3 563.5A128 128 0 0 0 1302.2 592.9ZM1279.1 513.2A174 174 0 0 1 1303.2 480.7L1336.8 512.3A128 128 0 0 0 1319.0 536.2ZM1334.2 454.6A174 174 0 0 1 1370.4 436.5L1386.2 479.7A128 128 0 0 0 1359.6 493.1ZM1409.8 427.1A174 174 0 0 1 1450.2 427.1L1444.9 472.9A128 128 0 0 0 1415.1 472.9ZM1489.6 436.5A174 174 0 0 1 1525.8 454.6L1500.4 493.1A128 128 0 0 0 1473.8 479.7ZM1556.8 480.7A174 174 0 0 1 1580.9 513.2L1541.0 536.2A128 128 0 0 0 1523.2 512.3ZM1596.9 550.4A174 174 0 0 1 1603.8 590.3L1557.8 592.9A128 128 0 0 0 1552.7 563.5ZM1601.4 630.7A174 174 0 0 1 1589.6 669.5L1547.4 651.1A128 128 0 0 0 1556.0 622.6Z\"/><path class=\"vb\" d=\"M30.7 704.4A174 174 0 0 1 10.4 669.5L52.6 651.1A128 128 0 0 0 67.6 676.8ZM-1.4 630.7A174 174 0 0 1 -3.8 590.3L42.2 592.9A128 128 0 0 0 44.0 622.6ZM3.1 550.4A174 174 0 0 1 19.1 513.2L59.0 536.2A128 128 0 0 0 47.3 563.5ZM43.2 480.7A174 174 0 0 1 74.2 454.6L99.6 493.1A128 128 0 0 0 76.8 512.3ZM110.4 436.5A174 174 0 0 1 149.8 427.1L155.1 472.9A128 128 0 0 0 126.2 479.7ZM190.2 427.1A174 174 0 0 1 229.6 436.5L213.8 479.7A128 128 0 0 0 184.9 472.9ZM265.8 454.6A174 174 0 0 1 296.8 480.7L263.2 512.3A128 128 0 0 0 240.4 493.1ZM320.9 513.2A174 174 0 0 1 336.9 550.4L292.7 563.5A128 128 0 0 0 281.0 536.2ZM343.8 590.3A174 174 0 0 1 341.4 630.7L296.0 622.6A128 128 0 0 0 297.8 592.9ZM329.6 669.5A174 174 0 0 1 309.3 704.4L272.4 676.8A128 128 0 0 0 287.4 651.1ZM450.7 704.4A174 174 0 0 1 430.4 669.5L472.6 651.1A128 128 0 0 0 487.6 676.8ZM418.6 630.7A174 174 0 0 1 416.2 590.3L462.2 592.9A128 128 0 0 0 464.0 622.6ZM423.1 550.4A174 174 0 0 1 439.1 513.2L479.0 536.2A128 128 0 0 0 467.3 563.5ZM463.2 480.7A174 174 0 0 1 494.2 454.6L519.6 493.1A128 128 0 0 0 496.8 512.3ZM530.4 436.5A174 174 0 0 1 569.8 427.1L575.1 472.9A128 128 0 0 0 546.2 479.7ZM610.2 427.1A174 174 0 0 1 649.6 436.5L633.8 479.7A128 128 0 0 0 604.9 472.9ZM685.8 454.6A174 174 0 0 1 716.8 480.7L683.2 512.3A128 128 0 0 0 660.4 493.1ZM740.9 513.2A174 174 0 0 1 756.9 550.4L712.7 563.5A128 128 0 0 0 701.0 536.2ZM763.8 590.3A174 174 0 0 1 761.4 630.7L716.0 622.6A128 128 0 0 0 717.8 592.9ZM749.6 669.5A174 174 0 0 1 729.3 704.4L692.4 676.8A128 128 0 0 0 707.4 651.1ZM870.7 704.4A174 174 0 0 1 850.4 669.5L892.6 651.1A128 128 0 0 0 907.6 676.8ZM838.6 630.7A174 174 0 0 1 836.2 590.3L882.2 592.9A128 128 0 0 0 884.0 622.6ZM843.1 550.4A174 174 0 0 1 859.1 513.2L899.0 536.2A128 128 0 0 0 887.3 563.5ZM883.2 480.7A174 174 0 0 1 914.2 454.6L939.6 493.1A128 128 0 0 0 916.8 512.3ZM950.4 436.5A174 174 0 0 1 989.8 427.1L995.1 472.9A128 128 0 0 0 966.2 479.7ZM1030.2 427.1A174 174 0 0 1 1069.6 436.5L1053.8 479.7A128 128 0 0 0 1024.9 472.9ZM1105.8 454.6A174 174 0 0 1 1136.8 480.7L1103.2 512.3A128 128 0 0 0 1080.4 493.1ZM1160.9 513.2A174 174 0 0 1 1176.9 550.4L1132.7 563.5A128 128 0 0 0 1121.0 536.2ZM1183.8 590.3A174 174 0 0 1 1181.4 630.7L1136.0 622.6A128 128 0 0 0 1137.8 592.9ZM1169.6 669.5A174 174 0 0 1 1149.3 704.4L1112.4 676.8A128 128 0 0 0 1127.4 651.1ZM1290.7 704.4A174 174 0 0 1 1270.4 669.5L1312.6 651.1A128 128 0 0 0 1327.6 676.8ZM1258.6 630.7A174 174 0 0 1 1256.2 590.3L1302.2 592.9A128 128 0 0 0 1304.0 622.6ZM1263.1 550.4A174 174 0 0 1 1279.1 513.2L1319.0 536.2A128 128 0 0 0 1307.3 563.5ZM1303.2 480.7A174 174 0 0 1 1334.2 454.6L1359.6 493.1A128 128 0 0 0 1336.8 512.3ZM1370.4 436.5A174 174 0 0 1 1409.8 427.1L1415.1 472.9A128 128 0 0 0 1386.2 479.7ZM1450.2 427.1A174 174 0 0 1 1489.6 436.5L1473.8 479.7A128 128 0 0 0 1444.9 472.9ZM1525.8 454.6A174 174 0 0 1 1556.8 480.7L1523.2 512.3A128 128 0 0 0 1500.4 493.1ZM1580.9 513.2A174 174 0 0 1 1596.9 550.4L1552.7 563.5A128 128 0 0 0 1541.0 536.2ZM1603.8 590.3A174 174 0 0 1 1601.4 630.7L1556.0 622.6A128 128 0 0 0 1557.8 592.9ZM1589.6 669.5A174 174 0 0 1 1569.3 704.4L1532.4 676.8A128 128 0 0 0 1547.4 651.1Z\"/><path class=\"cr\" d=\"M68 900V677A128 128 0 1 1 272 677V900M488 900V677A128 128 0 1 1 692 677V900M908 900V677A128 128 0 1 1 1112 677V900M1328 900V677A128 128 0 1 1 1532 677V900\"/><path class=\"cr\" d=\"M-40 344H1640M-40 352H1640\"/><\/svg><svg class=\"rip\" viewBox=\"0 0 1600 900\" preserveAspectRatio=\"xMidYMax slice\"><rect x=\"-40\" y=\"846\" width=\"1680\" height=\"60\"/><g><ellipse cx=\"150\" cy=\"872\" rx=\"120\" ry=\"14\" style=\"--i:0\"/><ellipse cx=\"150\" cy=\"872\" rx=\"120\" ry=\"14\" style=\"--i:1\"/><ellipse cx=\"150\" cy=\"872\" rx=\"120\" ry=\"14\" style=\"--i:2\"/><\/g><g><ellipse cx=\"800\" cy=\"872\" rx=\"120\" ry=\"14\" style=\"--i:0\"/><ellipse cx=\"800\" cy=\"872\" rx=\"120\" ry=\"14\" style=\"--i:1\"/><ellipse cx=\"800\" cy=\"872\" rx=\"120\" ry=\"14\" style=\"--i:2\"/><\/g><g><ellipse cx=\"1450\" cy=\"872\" rx=\"120\" ry=\"14\" style=\"--i:0\"/><ellipse cx=\"1450\" cy=\"872\" rx=\"120\" ry=\"14\" style=\"--i:1\"/><ellipse cx=\"1450\" cy=\"872\" rx=\"120\" ry=\"14\" style=\"--i:2\"/><\/g><\/svg><svg class=\"lan\" style=\"--i:0;transform-origin:8.44% 0\" viewBox=\"0 0 1600 900\" preserveAspectRatio=\"xMidYMin slice\"><path class=\"ch\" d=\"M135 0V150\"/><circle class=\"lg\" cx=\"135\" cy=\"200\" r=\"150\"/><g transform=\"translate(135 150) scale(1.00)\"><path class=\"lb\" d=\"M0 0L16 18H-16ZM-20 18H20L26 30V66L14 84H-14L-26 66V30Z\"/><path class=\"lw\" d=\"M-19 32H-8V64H-14L-19 60ZM-5 32H5V64H-5ZM19 32H8V64H14L19 60Z\"/><path class=\"lb\" d=\"M-7 84H7L0 100Z\"/><\/g><\/svg><svg class=\"lan\" style=\"--i:1;transform-origin:21.56% 0\" viewBox=\"0 0 1600 900\" preserveAspectRatio=\"xMidYMin slice\"><path class=\"ch\" d=\"M345 0V70\"/><circle class=\"lg\" cx=\"345\" cy=\"106\" r=\"108\"/><g transform=\"translate(345 70) scale(0.72)\"><path class=\"lb\" d=\"M0 0L16 18H-16ZM-20 18H20L26 30V66L14 84H-14L-26 66V30Z\"/><path class=\"lw\" d=\"M-19 32H-8V64H-14L-19 60ZM-5 32H5V64H-5ZM19 32H8V64H14L19 60Z\"/><path class=\"lb\" d=\"M-7 84H7L0 100Z\"/><\/g><\/svg><svg class=\"lan\" style=\"--i:2;transform-origin:79.69% 0\" viewBox=\"0 0 1600 900\" preserveAspectRatio=\"xMidYMin slice\"><path class=\"ch\" d=\"M1275 0V90\"/><circle class=\"lg\" cx=\"1275\" cy=\"126\" r=\"108\"/><g transform=\"translate(1275 90) scale(0.72)\"><path class=\"lb\" d=\"M0 0L16 18H-16ZM-20 18H20L26 30V66L14 84H-14L-26 66V30Z\"/><path class=\"lw\" d=\"M-19 32H-8V64H-14L-19 60ZM-5 32H5V64H-5ZM19 32H8V64H14L19 60Z\"/><path class=\"lb\" d=\"M-7 84H7L0 100Z\"/><\/g><\/svg><svg class=\"lan\" style=\"--i:3;transform-origin:91.38% 0\" viewBox=\"0 0 1600 900\" preserveAspectRatio=\"xMidYMin slice\"><path class=\"ch\" d=\"M1462 0V190\"/><circle class=\"lg\" cx=\"1462\" cy=\"240\" r=\"150\"/><g transform=\"translate(1462 190) scale(1.00)\"><path class=\"lb\" d=\"M0 0L16 18H-16ZM-20 18H20L26 30V66L14 84H-14L-26 66V30Z\"/><path class=\"lw\" d=\"M-19 32H-8V64H-14L-19 60ZM-5 32H5V64H-5ZM19 32H8V64H14L19 60Z\"/><path class=\"lb\" d=\"M-7 84H7L0 100Z\"/><\/g><\/svg><i class=\"jas\" style=\"left:62%;--i:0\"><\/i><i class=\"jas\" style=\"left:74%;--i:1\"><\/i><i class=\"jas\" style=\"left:19%;--i:2\"><\/i><i class=\"jas\" style=\"left:24%;--i:3\"><\/i><i class=\"jas\" style=\"left:96%;--i:4\"><\/i><i class=\"jas\" style=\"left:90%;--i:5\"><\/i><i class=\"jas\" style=\"left:86%;--i:6\"><\/i><i class=\"jas\" style=\"left:4%;--i:7\"><\/i><i class=\"jas\" style=\"left:6%;--i:8\"><\/i><i class=\"jas\" style=\"left:27%;--i:9\"><\/i><i class=\"jas\" style=\"left:42%;--i:10\"><\/i><i class=\"jas\" style=\"left:61%;--i:11\"><\/i>", "lib": "<svg class=\"df\" viewBox=\"0 0 1 1\" width=\"0\" height=\"0\"><defs><radialGradient id=\"mhg\"><stop offset=\".1\" stop-opacity=\".7\"/><stop offset=\".5\" stop-opacity=\".18\"/><stop offset=\"1\" stop-opacity=\"0\"/><\/radialGradient><\/defs><\/svg><svg class=\"sh\" viewBox=\"0 0 1600 900\" preserveAspectRatio=\"xMidYMax slice\"><path class=\"ba\" d=\"M188 73H210V172H188ZM258 70H276V172H258ZM293 65H318V172H293ZM320 76H346V172H320ZM461 91H476V172H461ZM598 72H612V172H598ZM676 83H694V172H676ZM940 55H959V172H940ZM1058 56H1073V172H1058ZM1212 64H1227V172H1212ZM1230 76H1246V172H1230ZM1353 61H1377V172H1353ZM1588 89H1605V172H1588ZM1664 59H1677V172H1664ZM1679 58H1692V172H1679ZM1693 67H1706V172H1693ZM1709 71H1727V172H1709ZM-1 218H13V332H-1ZM33 230H54V332H33ZM57 240H80V332H57ZM227 232H250V332H227ZM475 245H495V332H475ZM583 237H607V332H583ZM648 252H663V332H648ZM682 239H695V332H682ZM731 234H745V332H731ZM1011 219H1030V332H1011ZM1153 252H1170V332H1153ZM1509 230H1529V332H1509ZM1622 230H1648V332H1622ZM1697 217H1715V332H1697ZM1717 250H1734V332H1717ZM-16 381H4V492H-16ZM205 404H232V492H205ZM281 388H296V492H281ZM318 410H342V492H318ZM487 408H505V492H487ZM671 387H692V492H671ZM755 413H773V492H755ZM776 381H802V492H776ZM821 413H842V492H821ZM878 377H904V492H878ZM969 414H986V492H969ZM987 390H1001V492H987ZM1026 399H1046V492H1026ZM1127 407H1144V492H1127ZM1241 395H1266V492H1241ZM1269 392H1296V492H1269ZM1568 405H1588V492H1568ZM1641 407H1662V492H1641ZM1665 412H1688V492H1665ZM118 535H135V652H118ZM188 569H212V652H188ZM343 553H369V652H343ZM480 551H507V652H480ZM589 555H604V652H589ZM1010 549H1033V652H1010ZM1034 557H1057V652H1034ZM1157 545H1170V652H1157ZM1417 548H1432V652H1417ZM1433 557H1457V652H1433ZM1513 534H1531V652H1513ZM-42 694H-25V812H-42ZM257 702H278V812H257ZM301 714H321V812H301ZM338 731H360V812H338ZM465 695H483V812H465ZM485 713H512V812H485ZM648 734H663V812H648ZM666 721H687V812H666ZM715 722H740V812H715ZM741 730H768V812H741ZM878 698H897V812H878ZM1025 724H1050V812H1025ZM1205 728H1229V812H1205ZM1279 718H1299V812H1279ZM1360 696H1382V812H1360Z\"/><path class=\"bb\" d=\"M-19 65H7V172H-19ZM8 64H26V172H8ZM43 90H58V172H43ZM59 94H72V172H59ZM213 74H237V172H213ZM477 58H492V172H477ZM510 65H525V172H510ZM570 73H596V172H570ZM769 84H790V172H769ZM878 66H900V172H878ZM901 80H921V172H901ZM923 64H938V172H923ZM1037 85H1057V172H1037ZM1623 87H1645V172H1623ZM1648 83H1663V172H1648ZM-23 230H-3V332H-23ZM83 241H109V332H83ZM188 218H210V332H188ZM211 252H224V332H211ZM321 248H341V332H321ZM565 239H580V332H565ZM665 250H679V332H665ZM746 250H768V332H746ZM878 246H896V332H878ZM897 227H922V332H897ZM1273 244H1286V332H1273ZM1404 251H1427V332H1404ZM1467 232H1485V332H1467ZM188 408H204V492H188ZM259 381H279V492H259ZM445 393H459V492H445ZM462 394H486V492H462ZM506 409H526V492H506ZM694 410H717V492H694ZM934 395H949V492H934ZM1108 401H1126V492H1108ZM1364 395H1383V492H1364ZM1471 388H1489V492H1471ZM1490 378H1512V492H1490ZM1513 393H1527V492H1513ZM1590 404H1609V492H1590ZM1612 403H1639V492H1612ZM1691 378H1713V492H1691ZM95 559H116V652H95ZM714 560H734V652H714ZM989 567H1009V652H989ZM1338 553H1352V652H1338ZM1387 550H1414V652H1387ZM1488 572H1512V652H1488ZM1692 573H1718V652H1692ZM689 714H714V812H689ZM797 709H811V812H797ZM899 705H912V812H899ZM913 711H931V812H913ZM1001 697H1024V812H1001ZM1155 724H1176V812H1155ZM1230 717H1246V812H1230ZM1263 696H1276V812H1263ZM1495 710H1522V812H1495ZM1612 714H1628V812H1612ZM1655 703H1668V812H1655ZM1716 720H1740V812H1716Z\"/><path class=\"bc\" d=\"M-42 78H-20V172H-42ZM73 84H99V172H73ZM116 85H143V172H116ZM238 93H255V172H238ZM347 62H365V172H347ZM366 74H383V172H366ZM445 79H458V172H445ZM493 67H508V172H493ZM648 63H674V172H648ZM721 77H739V172H721ZM975 59H999V172H975ZM1108 88H1127V172H1108ZM1167 56H1189V172H1167ZM1191 93H1210V172H1191ZM1268 63H1284V172H1268ZM1338 86H1351V172H1338ZM1378 94H1391V172H1378ZM1477 67H1501V172H1477ZM110 233H127V332H110ZM445 231H472V332H445ZM547 225H562V332H547ZM923 242H936V332H923ZM1108 227H1132V332H1108ZM1133 250H1151V332H1133ZM1241 246H1254V332H1241ZM1568 242H1595V332H1568ZM1737 254H1754V332H1737ZM-42 409H-17V492H-42ZM115 375H142V492H115ZM297 402H316V492H297ZM529 407H542V492H529ZM648 407H670V492H648ZM740 386H754V492H740ZM1338 407H1361V492H1338ZM-42 549H-28V652H-42ZM3 561H18V652H3ZM21 565H35V652H21ZM79 547H94V652H79ZM213 534H227V652H213ZM321 563H340V652H321ZM418 570H432V652H418ZM525 567H544V652H525ZM561 562H588V652H561ZM757 555H771V652H757ZM772 573H788V652H772ZM791 541H817V652H791ZM897 548H923V652H897ZM1108 547H1126V652H1108ZM1129 571H1154V652H1129ZM1635 536H1659V652H1635ZM1746 569H1760V652H1746ZM-9 707H6V812H-9ZM91 729H117V812H91ZM120 724H134V812H120ZM228 716H255V812H228ZM770 713H795V812H770ZM955 697H981V812H955ZM982 734H998V812H982ZM1053 706H1069V812H1053ZM1178 704H1204V812H1178ZM1248 694H1262V812H1248ZM1471 723H1494V812H1471Z\"/><path class=\"bd\" d=\"M27 81H40V172H27ZM100 82H115V172H100ZM277 79H291V172H277ZM418 75H442V172H418ZM528 74H552V172H528ZM696 77H719V172H696ZM741 83H768V172H741ZM793 89H810V172H793ZM961 72H974V172H961ZM1017 86H1035V172H1017ZM1128 54H1146V172H1128ZM1149 64H1166V172H1149ZM1286 63H1303V172H1286ZM1422 70H1448V172H1422ZM1449 76H1476V172H1449ZM1503 84H1518V172H1503ZM1608 69H1622V172H1608ZM16 230H32V332H16ZM129 236H152V332H129ZM343 230H369V332H343ZM522 249H545V332H522ZM696 228H713V332H696ZM770 227H790V332H770ZM791 235H818V332H791ZM819 235H834V332H819ZM1031 253H1053V332H1031ZM1255 221H1271V332H1255ZM1338 227H1358V332H1338ZM1359 216H1379V332H1359ZM1380 224H1401V332H1380ZM1428 232H1448V332H1428ZM1486 223H1508V332H1486ZM1596 242H1621V332H1596ZM91 390H114V492H91ZM343 402H361V492H343ZM545 410H563V492H545ZM565 407H578V492H565ZM579 393H606V492H579ZM951 389H967V492H951ZM1002 413H1025V492H1002ZM1047 403H1060V492H1047ZM1199 399H1214V492H1199ZM1215 401H1240V492H1215ZM38 541H60V652H38ZM63 542H78V652H63ZM433 542H458V652H433ZM670 544H690V652H670ZM691 562H713V652H691ZM737 535H754V652H737ZM819 541H834V652H819ZM945 538H960V652H945ZM1241 544H1268V652H1241ZM1369 562H1386V652H1369ZM1460 539H1486V652H1460ZM1610 569H1634V652H1610ZM1719 540H1744V652H1719ZM188 728H206V812H188ZM209 732H227V812H209ZM281 722H300V812H281ZM322 734H337V812H322ZM436 705H462V812H436ZM530 734H549V812H530ZM570 722H586V812H570ZM812 715H837V812H812ZM1568 720H1585V812H1568ZM1586 705H1611V812H1586ZM1669 707H1695V812H1669Z\"/><path class=\"be\" d=\"M553 70H567V172H553ZM813 55H830V172H813ZM1001 76H1015V172H1001ZM1247 60H1267V172H1247ZM1568 57H1587V172H1568ZM1729 59H1756V172H1729ZM-42 236H-25V332H-42ZM714 243H730V332H714ZM1449 219H1466V332H1449ZM1650 230H1671V332H1650ZM1674 217H1694V332H1674ZM233 410H256V492H233ZM720 403H739V492H720ZM805 384H818V492H805ZM1146 384H1173V492H1146ZM1386 401H1399V492H1386ZM1740 381H1763V492H1740ZM-27 554H0V652H-27ZM459 573H478V652H459ZM508 535H522V652H508ZM547 561H560V652H547ZM648 539H668V652H648ZM926 541H944V652H926ZM1594 574H1608V652H1594ZM1662 553H1689V652H1662ZM-24 703H-11V812H-24ZM418 713H433V812H418ZM514 725H529V812H514ZM550 695H569V812H550ZM587 727H614V812H587ZM932 714H954V812H932ZM1108 705H1130V812H1108ZM1132 704H1154V812H1132ZM1338 704H1357V812H1338ZM1631 705H1654V812H1631ZM1696 707H1714V812H1696Z\"/><path class=\"bg\" d=\"M11 76H23M11 156H23M46 102H55M46 156H55M76 96H96M76 156H96M103 94H112M103 156H112M119 97H140M119 156H140M241 105H252M241 156H252M280 91H288M280 156H288M350 74H362M350 156H362M369 86H380M369 156H380M421 87H439M421 156H439M448 91H455M448 156H455M464 103H473M464 156H473M513 77H522M513 156H522M531 86H549M531 156H549M556 82H564M556 156H564M573 85H593M573 156H593M601 84H609M601 156H609M651 75H671M651 156H671M699 89H716M699 156H716M816 67H827M816 156H827M881 78H897M881 156H897M904 92H918M904 156H918M926 76H935M926 156H935M943 67H956M943 156H956M978 71H996M978 156H996M1020 98H1032M1020 156H1032M1040 97H1054M1040 156H1054M1111 100H1124M1111 156H1124M1170 68H1186M1170 156H1186M1194 105H1207M1194 156H1207M1215 76H1224M1215 156H1224M1356 73H1374M1356 156H1374M1381 106H1388M1381 156H1388M1452 88H1473M1452 156H1473M1480 79H1498M1480 156H1498M1571 69H1584M1571 156H1584M1591 101H1602M1591 156H1602M1651 95H1660M1651 156H1660M1696 79H1703M1696 156H1703M1712 83H1724M1712 156H1724M1732 71H1753M1732 156H1753M-20 242H-6M-20 316H-6M2 230H10M2 316H10M19 242H29M19 316H29M86 253H106M86 316H106M113 245H124M113 316H124M132 248H149M132 316H149M191 230H207M191 316H207M214 264H221M214 316H221M230 244H247M230 316H247M324 260H338M324 316H338M346 242H366M346 316H366M448 243H469M448 316H469M478 257H492M478 316H492M586 249H604M586 316H604M668 262H676M668 316H676M699 240H710M699 316H710M717 255H727M717 316H727M749 262H765M749 316H765M773 239H787M773 316H787M881 258H893M881 316H893M900 239H919M900 316H919M1014 231H1027M1014 316H1027M1034 265H1050M1034 316H1050M1136 262H1148M1136 316H1148M1244 258H1251M1244 316H1251M1258 233H1268M1258 316H1268M1276 256H1283M1276 316H1283M1341 239H1355M1341 316H1355M1362 228H1376M1362 316H1376M1383 236H1398M1383 316H1398M1407 263H1424M1407 316H1424M1431 244H1445M1431 316H1445M1470 244H1482M1470 316H1482M1489 235H1505M1489 316H1505M1512 242H1526M1512 316H1526M1571 254H1592M1571 316H1592M1599 254H1618M1599 316H1618M1625 242H1645M1625 316H1645M1677 229H1691M1677 316H1691M1700 229H1712M1700 316H1712M1720 262H1731M1720 316H1731M1740 266H1751M1740 316H1751M-39 421H-20M-39 476H-20M-13 393H1M-13 476H1M94 402H111M94 476H111M118 387H139M118 476H139M236 422H253M236 476H253M262 393H276M262 476H276M284 400H293M284 476H293M300 414H313M300 476H313M321 422H339M321 476H339M490 420H502M490 476H502M509 421H523M509 476H523M532 419H539M532 476H539M697 422H714M697 476H714M743 398H751M743 476H751M758 425H770M758 476H770M779 393H799M779 476H799M808 396H815M808 476H815M881 389H901M881 476H901M954 401H964M954 476H964M1005 425H1022M1005 476H1022M1050 415H1057M1050 476H1057M1130 419H1141M1130 476H1141M1202 411H1211M1202 476H1211M1244 407H1263M1244 476H1263M1272 404H1293M1272 476H1293M1341 419H1358M1341 476H1358M1367 407H1380M1367 476H1380M1389 413H1396M1389 476H1396M1474 400H1486M1474 476H1486M1493 390H1509M1493 476H1509M1516 405H1524M1516 476H1524M1593 416H1606M1593 476H1606M1644 419H1659M1644 476H1659M1668 424H1685M1668 476H1685M1694 390H1710M1694 476H1710M1743 393H1760M1743 476H1760M-39 561H-31M-39 636H-31M-24 566H-3M-24 636H-3M6 573H15M6 636H15M24 577H32M24 636H32M41 553H57M41 636H57M66 554H75M66 636H75M82 559H91M82 636H91M121 547H132M121 636H132M191 581H209M191 636H209M216 546H224M216 636H224M324 575H337M324 636H337M346 565H366M346 636H366M421 582H429M421 636H429M436 554H455M436 636H455M462 585H475M462 636H475M483 563H504M483 636H504M511 547H519M511 636H519M528 579H541M528 636H541M550 573H557M550 636H557M592 567H601M592 636H601M651 551H665M651 636H665M673 556H687M673 636H687M717 572H731M717 636H731M740 547H751M740 636H751M760 567H768M760 636H768M775 585H785M775 636H785M794 553H814M794 636H814M822 553H831M822 636H831M929 553H941M929 636H941M948 550H957M948 636H957M992 579H1006M992 636H1006M1013 561H1030M1013 636H1030M1037 569H1054M1037 636H1054M1111 559H1123M1111 636H1123M1132 583H1151M1132 636H1151M1160 557H1167M1160 636H1167M1244 556H1265M1244 636H1265M1341 565H1349M1341 636H1349M1390 562H1411M1390 636H1411M1420 560H1429M1420 636H1429M1463 551H1483M1463 636H1483M1516 546H1528M1516 636H1528M1613 581H1631M1613 636H1631M1638 548H1656M1638 636H1656M1665 565H1686M1665 636H1686M1695 585H1715M1695 636H1715M1722 552H1741M1722 636H1741M1749 581H1757M1749 636H1757M-21 715H-14M-21 796H-14M-6 719H3M-6 796H3M94 741H114M94 796H114M123 736H131M123 796H131M260 714H275M260 796H275M284 734H297M284 796H297M304 726H318M304 796H318M325 746H334M325 796H334M341 743H357M341 796H357M421 725H430M421 796H430M439 717H459M439 796H459M517 737H526M517 796H526M533 746H546M533 796H546M553 707H566M553 796H566M573 734H583M573 796H583M590 739H611M590 796H611M651 746H660M651 796H660M692 726H711M692 796H711M718 734H737M718 796H737M881 710H894M881 796H894M902 717H909M902 796H909M916 723H928M916 796H928M935 726H951M935 796H951M958 709H978M958 796H978M985 746H995M985 796H995M1028 736H1047M1028 796H1047M1056 718H1066M1056 796H1066M1111 717H1127M1111 796H1127M1135 716H1151M1135 796H1151M1158 736H1173M1158 796H1173M1181 716H1201M1181 796H1201M1208 740H1226M1208 796H1226M1251 706H1259M1251 796H1259M1282 730H1296M1282 796H1296M1571 732H1582M1571 796H1582M1589 717H1608M1589 796H1608M1615 726H1625M1615 796H1625M1634 717H1651M1634 796H1651M1699 719H1711M1699 796H1711M1719 732H1737M1719 796H1737\"/><g class=\"bkm\" style=\"--i:6\"><path class=\"bb\" d=\"M1392 60H1419V172H1392Z\"/><path class=\"bg\" d=\"M1395 74H1416M1395 80H1416\"/><\/g><g class=\"bkm\" style=\"--i:0\"><path class=\"bb\" d=\"M418 236H443V332H418Z\"/><path class=\"bg\" d=\"M421 250H440M421 256H440\"/><\/g><g class=\"bkm\" style=\"--i:0\"><path class=\"bb\" d=\"M498 239H521V332H498Z\"/><path class=\"bg\" d=\"M501 253H518M501 259H518\"/><\/g><g class=\"bkm\" style=\"--i:2\"><path class=\"ba\" d=\"M418 384H444V492H418Z\"/><path class=\"bg\" d=\"M421 398H441M421 404H441\"/><\/g><g class=\"bkm\" style=\"--i:2\"><path class=\"bd\" d=\"M907 387H932V492H907Z\"/><path class=\"bg\" d=\"M910 401H929M910 407H929\"/><\/g><g class=\"bkm\" style=\"--i:0\"><path class=\"bc\" d=\"M1174 406H1196V492H1174Z\"/><path class=\"bg\" d=\"M1177 420H1193M1177 426H1193\"/><\/g><g class=\"bkm\" style=\"--i:7\"><path class=\"ba\" d=\"M1714 377H1738V492H1714Z\"/><path class=\"bg\" d=\"M1717 391H1735M1717 397H1735\"/><\/g><g class=\"bkm\" style=\"--i:2\"><path class=\"ba\" d=\"M878 562H895V652H878Z\"/><path class=\"bg\" d=\"M881 576H892M881 582H892\"/><\/g><g class=\"bkm\" style=\"--i:8\"><path class=\"bc\" d=\"M963 545H988V652H963Z\"/><path class=\"bg\" d=\"M966 559H985M966 565H985\"/><\/g><g class=\"bkm\" style=\"--i:7\"><path class=\"bb\" d=\"M1271 535H1297V652H1271Z\"/><path class=\"bg\" d=\"M1274 549H1294M1274 555H1294\"/><\/g><g class=\"bkm\" style=\"--i:6\"><path class=\"bd\" d=\"M1353 560H1368V652H1353Z\"/><path class=\"bg\" d=\"M1356 574H1365M1356 580H1365\"/><\/g><g class=\"bkm\" style=\"--i:2\"><path class=\"bb\" d=\"M1568 556H1591V652H1568Z\"/><path class=\"bg\" d=\"M1571 570H1588M1571 576H1588\"/><\/g><g class=\"bkm\" style=\"--i:7\"><path class=\"bb\" d=\"M362 707H379V812H362Z\"/><path class=\"bg\" d=\"M365 721H376M365 727H376\"/><\/g><g class=\"bkm\" style=\"--i:0\"><path class=\"bc\" d=\"M1742 697H1755V812H1742Z\"/><path class=\"bg\" d=\"M1745 711H1752M1745 717H1752\"/><\/g><path class=\"wo\" d=\"M-60 172H1700V187H-60ZM-60 332H1700V347H-60ZM-60 492H1700V507H-60ZM-60 652H1700V667H-60ZM-60 812H1700V827H-60ZM-71 -20H-49V900H-71ZM159 -20H181V900H159ZM389 -20H411V900H389ZM619 -20H641V900H619ZM849 -20H871V900H849ZM1079 -20H1101V900H1079ZM1309 -20H1331V900H1309ZM1539 -20H1561V900H1539Z\"/><path class=\"wo\" fill-rule=\"evenodd\" d=\"M-60 -20H1700V72H-60ZM-47 73V52A102 70 0 0 1 157 52V73ZM183 73V52A102 70 0 0 1 387 52V73ZM413 73V52A102 70 0 0 1 617 52V73ZM643 73V52A102 70 0 0 1 847 52V73ZM873 73V52A102 70 0 0 1 1077 52V73ZM1103 73V52A102 70 0 0 1 1307 52V73ZM1333 73V52A102 70 0 0 1 1537 52V73ZM1563 73V52A102 70 0 0 1 1767 52V73Z\"/><path class=\"wh\" d=\"M-60 173H1700M-60 333H1700M-60 493H1700M-60 653H1700M-60 813H1700M-60 73H1700\"/><g class=\"cd\" style=\"--i:0\"><circle class=\"cg\" cx=\"285\" cy=\"268\" r=\"105\"/><path class=\"wax\" d=\"M278 284H292V324H278Z\"/><path class=\"br\" d=\"M265 323H305L297 332H273Z\"/><path class=\"fm\" d=\"M285 254C296 270 292 283 285 283C278 283 274 270 285 254Z\"/><\/g><g class=\"gb\"><path class=\"brl\" d=\"M975 318V332M957 332H993\"/><circle class=\"gs\" cx=\"975\" cy=\"286\" r=\"28\"/><g class=\"gr2\"><ellipse cx=\"975\" cy=\"286\" rx=\"28\" ry=\"28\"/><ellipse class=\"e2\" cx=\"975\" cy=\"286\" rx=\"28\" ry=\"28\"/><\/g><path class=\"brl\" d=\"M953 258A36 36 0 0 0 997 314\"/><\/g><g class=\"cd\" style=\"--i:2\"><circle class=\"cg\" cx=\"1205\" cy=\"268\" r=\"105\"/><path class=\"wax\" d=\"M1198 284H1212V324H1198Z\"/><path class=\"br\" d=\"M1185 323H1225L1217 332H1193Z\"/><path class=\"fm\" d=\"M1205 254C1216 270 1212 283 1205 283C1198 283 1194 270 1205 254Z\"/><\/g><g class=\"cd\" style=\"--i:3\"><circle class=\"cg\" cx=\"55\" cy=\"428\" r=\"105\"/><path class=\"wax\" d=\"M48 444H62V484H48Z\"/><path class=\"br\" d=\"M35 483H75L67 492H43Z\"/><path class=\"fm\" d=\"M55 414C66 430 62 443 55 443C48 443 44 430 55 414Z\"/><\/g><g class=\"hg\"><path class=\"brl\" d=\"M1417 418H1453M1417 491H1453\"/><path class=\"gt\" d=\"M1421 421H1449L1437 454L1449 488H1421L1433 454Z\"/><path class=\"sd\" pathLength=\"1\" d=\"M1435 452V486\"/><path class=\"sm\" d=\"M1423 487L1435 472L1447 487Z\"/><\/g><g class=\"cd\" style=\"--i:5\"><circle class=\"cg\" cx=\"285\" cy=\"588\" r=\"105\"/><path class=\"wax\" d=\"M278 604H292V644H278Z\"/><path class=\"br\" d=\"M265 643H305L297 652H273Z\"/><path class=\"fm\" d=\"M285 574C296 590 292 603 285 603C278 603 274 590 285 574Z\"/><\/g><g class=\"cd\" style=\"--i:6\"><circle class=\"cg\" cx=\"1205\" cy=\"588\" r=\"105\"/><path class=\"wax\" d=\"M1198 604H1212V644H1198Z\"/><path class=\"br\" d=\"M1185 643H1225L1217 652H1193Z\"/><path class=\"fm\" d=\"M1205 574C1216 590 1212 603 1205 603C1198 603 1194 590 1205 574Z\"/><\/g><g class=\"gb\"><path class=\"brl\" d=\"M55 798V812M37 812H73\"/><circle class=\"gs\" cx=\"55\" cy=\"766\" r=\"28\"/><g class=\"gr2\"><ellipse cx=\"55\" cy=\"766\" rx=\"28\" ry=\"28\"/><ellipse class=\"e2\" cx=\"55\" cy=\"766\" rx=\"28\" ry=\"28\"/><\/g><path class=\"brl\" d=\"M33 738A36 36 0 0 0 77 794\"/><\/g><g class=\"cd\" style=\"--i:8\"><circle class=\"cg\" cx=\"1435\" cy=\"748\" r=\"105\"/><path class=\"wax\" d=\"M1428 764H1442V804H1428Z\"/><path class=\"br\" d=\"M1415 803H1455L1447 812H1423Z\"/><path class=\"fm\" d=\"M1435 734C1446 750 1442 763 1435 763C1428 763 1424 750 1435 734Z\"/><\/g><g class=\"ck\"><path class=\"cb\" d=\"M1160 158Q1215 120 1270 158V430L1215 470L1160 430Z\"/><path class=\"ci\" d=\"M1174 290H1256V420L1215 450L1174 420Z\"/><g class=\"pd\"><path class=\"brl\" d=\"M1215 280V392\"/><circle class=\"pb\" cx=\"1215\" cy=\"402\" r=\"15\"/><\/g><circle class=\"cf\" cx=\"1215\" cy=\"214\" r=\"50\"/><path class=\"ct\" d=\"M1253.0 214.0L1258.0 214.0M1247.9 233.0L1252.2 235.5M1234.0 246.9L1236.5 251.2M1215.0 252.0L1215.0 257.0M1196.0 246.9L1193.5 251.2M1182.1 233.0L1177.8 235.5M1177.0 214.0L1172.0 214.0M1182.1 195.0L1177.8 192.5M1196.0 181.1L1193.5 176.8M1215.0 176.0L1215.0 171.0M1234.0 181.1L1236.5 176.8M1247.9 195.0L1252.2 192.5\"/><path class=\"ch1\" d=\"M1215 214V186\"/><path class=\"ch2\" d=\"M1215 214V176\"/><\/g><\/svg><div class=\"ros rc\"><svg viewBox=\"0 0 460 460\"><circle cx=\"230\" cy=\"230\" r=\"223\"/><circle cx=\"230\" cy=\"230\" r=\"227\"/><path d=\"M453.1 230.0L72.2 387.8M436.1 315.4L23.9 315.4M387.8 387.8L6.9 230.0M315.4 436.1L23.9 144.6M230.0 453.1L72.2 72.2M144.6 436.1L144.6 23.9M72.2 387.8L230.0 6.9M23.9 315.4L315.4 23.9M6.9 230.0L387.8 72.2M23.9 144.6L436.1 144.6M72.2 72.2L453.1 230.0M144.6 23.9L436.1 315.4M230.0 6.9L387.8 387.8M315.4 23.9L315.4 436.1M387.8 72.2L230.0 453.1M436.1 144.6L144.6 436.1M395.6 230.0L166.6 383.0M383.0 293.4L112.9 347.1M347.1 347.1L77.0 293.4M293.4 383.0L64.4 230.0M230.0 395.6L77.0 166.6M166.6 383.0L112.9 112.9M112.9 347.1L166.6 77.0M77.0 293.4L230.0 64.4M64.4 230.0L293.4 77.0M77.0 166.6L347.1 112.9M112.9 112.9L383.0 166.6M166.6 77.0L395.6 230.0M230.0 64.4L383.0 293.4M293.4 77.0L347.1 347.1M347.1 112.9L293.4 383.0M383.0 166.6L230.0 395.6M335.8 230.0L132.3 270.5M327.7 270.5L124.2 230.0M304.8 304.8L132.3 189.5M270.5 327.7L155.2 155.2M230.0 335.8L189.5 132.3M189.5 327.7L230.0 124.2M155.2 304.8L270.5 132.3M132.3 270.5L304.8 155.2M124.2 230.0L327.7 189.5M132.3 189.5L335.8 230.0M155.2 155.2L327.7 270.5M189.5 132.3L304.8 304.8M230.0 124.2L270.5 327.7M270.5 132.3L230.0 335.8M304.8 155.2L189.5 327.7M327.7 189.5L155.2 304.8M395.6 230.0L448.8 273.5L383.0 293.4M383.0 293.4L415.5 353.9L347.1 347.1M347.1 347.1L353.9 415.5L293.4 383.0M293.4 383.0L273.5 448.8L230.0 395.6M230.0 395.6L186.5 448.8L166.6 383.0M166.6 383.0L106.1 415.5L112.9 347.1M112.9 347.1L44.5 353.9L77.0 293.4M77.0 293.4L11.2 273.5L64.4 230.0M64.4 230.0L11.2 186.5L77.0 166.6M77.0 166.6L44.5 106.1L112.9 112.9M112.9 112.9L106.1 44.5L166.6 77.0M166.6 77.0L186.5 11.2L230.0 64.4M230.0 64.4L273.5 11.2L293.4 77.0M293.4 77.0L353.9 44.5L347.1 112.9M347.1 112.9L415.5 106.1L383.0 166.6M383.0 166.6L448.8 186.5L395.6 230.0\"/><\/svg><\/div><div class=\"wg\"><\/div><i style=\"left:83%;top:90%;--i:0\"><\/i><i style=\"left:79%;top:68%;--i:1\"><\/i><i style=\"left:83%;top:37%;--i:2\"><\/i><i style=\"left:73%;top:20%;--i:3\"><\/i><i style=\"left:72%;top:41%;--i:4\"><\/i><i style=\"left:5%;top:91%;--i:5\"><\/i><i style=\"left:78%;top:28%;--i:6\"><\/i><i style=\"left:9%;top:68%;--i:7\"><\/i><i style=\"left:71%;top:75%;--i:8\"><\/i><i style=\"left:82%;top:43%;--i:9\"><\/i><i style=\"left:76%;top:48%;--i:10\"><\/i><i style=\"left:82%;top:73%;--i:11\"><\/i><i class=\"jas pg\" style=\"left:4%;--i:0\"><\/i><i class=\"jas pg\" style=\"left:12%;--i:2\"><\/i><i class=\"jas pg\" style=\"left:72%;--i:4\"><\/i><i class=\"jas pg\" style=\"left:79%;--i:6\"><\/i><i class=\"jas pg\" style=\"left:83%;--i:8\"><\/i>"};
  var PRJ=[0,5,7,9,15,13,14,17];
  function walk(d){
    var p=D.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d);var L=p.getTotalLength(),n=Math.max(60,Math.round(L/2)),o=[];
    /* a point is worked out when it is asked for: a drawing needs about ten of its hundreds */
    return {n:n,at:function(i){if(!o[i]){var q=p.getPointAtLength(L*i/n);o[i]=[q.x,q.y];}return o[i];}};
  }
  var WALK={};
  function sky(k,on,w,h,sc){
    var f=FIG[k]||FIG[17],P=WALK[k]||(WALK[k]=walk(f)),R=rng(k*7919+13),n=on.length,s='',i,N=P.n,lit='',tx=w/2-60*sc,ty=h/2-50*sc;
    for(i=0;i<w*h/1500;i++)s+='<circle'+(i%5===0?' class="tw" style="--i:'+i+'"':'')+' cx="'+(R()*w).toFixed(0)+'" cy="'+(R()*h).toFixed(0)+'" r="'+(.4+R()*.8).toFixed(1)+'" opacity=".55"/>';
    s+='<g transform="translate('+tx.toFixed(1)+' '+ty.toFixed(1)+') scale('+sc+')"><path class="fig" d="'+f+'"/>';
    var at=on.map(function(x,q){return Math.round(N*(n===1?.5:q/(n-1)));});
    if(n>1&&on.every(Boolean))lit=f;/* every star is lit: that is the whole drawing */
    else for(i=1;i<n;i++)if(on[i]&&on[i-1])for(var z=at[i-1];z<=at[i];z++){var a=P.at(z),b=z>0?P.at(z-1):null;lit+=(z===at[i-1]||!b||Math.hypot(a[0]-b[0],a[1]-b[1])>4?'M':'L')+a[0].toFixed(1)+' '+a[1].toFixed(1);}
    if(lit)s+='<path class="fig on" d="'+lit+'"/>';
    for(i=0;i<n;i++){var c=P.at(at[i]),xy=' cx="'+c[0].toFixed(1)+'" cy="'+c[1].toFixed(1)+'"';s+='<g class="st'+(on[i]?' on':'')+'" style="--i:'+i+'"><circle class="halo"'+xy+' r="5.500"/><circle'+xy+' r="'+(on[i]?2.6:1.9)+'"/></g>';}
    return '<svg class="lx-k" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="xMidYMid meet">'+s+'<g class="lf">'+RUN(f)+(LIFE[k]||'')+'</g></g></svg>';
  }
  function dom(n){for(var i=0;i<NAV.length;i++)if(NAV[i].n===n)return NAV[i];return null;}

  function picker(){
    var th=H.getAttribute('data-theme'),pl=H.getAttribute('data-palette')||'amber';
    return '<div class="lx-ths" role="group" aria-label="الثيم">'+THM.map(function(t){return '<button type="button" class="lx-th" data-set="enc-theme" data-v="'+t[0]+'" aria-pressed="'+(t[0]===th)+'">'+t[1]+'</button>';}).join('')+'</div>'+swatches(pl)+scenes();
  }
  function swatches(pl){
    pl=pl||H.getAttribute('data-palette')||'amber';
    return '<div class="lx-sws" role="group" aria-label="الألوان">'+PAL.map(function(p){return '<button type="button" class="lx-sw" data-set="enc-palette" data-v="'+p[0]+'" aria-pressed="'+(p[0]===pl)+'"><i aria-hidden="true"></i>'+p[1]+'</button>';}).join('')+'</div>';
  }
  var SCENES=[['sea','بحر الليل'],['mount','غابة الجبل'],['desert','ليل الصحراء']];
  function scene(){var s=get('enc-scene');return SCN[s]&&s!=='andalus'&&s!=='lib'?s:'sea';}
  function scenes(){var c=scene();return '<div class="lx-scs" role="group" aria-label="خلفية الثيم الليلي وصوته">'+SCENES.map(function(s){return '<button type="button" class="lx-sc" data-set="enc-scene" data-v="'+s[0]+'" aria-pressed="'+(s[0]===c)+'">'+s[1]+'</button>';}).join('')+'</div>'+(W.ENC_BGS?W.ENC_BGS():'');}
  W.ENC_SWATCHES=function(){return swatches()+scenes();};
  W.ENC_SCENE=scene;
  function stage(){
    var x=D.querySelector('.scn');var th=H.getAttribute('data-theme');var own={andalus:'andalus',cocoa:'lib'}[th];if(th!=='normal'&&!own){if(x)x.remove();return;}
    var s=own||scene();if(!x){x=D.createElement('div');x.className='scn';x.setAttribute('aria-hidden','true');D.body.insertBefore(x,D.body.firstChild);}
    if(x.getAttribute('data-s')!==s){x.setAttribute('data-s',s);x.innerHTML=SCN[s];}
  }

  var io='IntersectionObserver' in W?new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('play',e.isIntersecting);});},{rootMargin:'80px'}):null;
  function live(x){if(x.__lx)return;x.__lx=1;x.classList.add('lx-live');if(io)io.observe(x);else x.classList.add('play');}

  function lights(){
    if(D.querySelector('.lx-lights'))return;
    var l=D.createElement('div');l.className='lx-lights';l.setAttribute('aria-hidden','true');l.innerHTML='<i></i><i></i><i></i>';
    var pg=D.querySelector('.page');if(pg)pg.parentNode.insertBefore(l,pg);
  }

  function galaxy(dn){
    var g=D.querySelector('[data-galaxy]');if(!g)return;
    var total=0,k=0,next=null;
    qa('[data-l]',g).forEach(function(c){var on=dn.indexOf(c.getAttribute('data-l'))!==-1;total++;if(on)k++;c.classList.toggle('on',on);});
    for(var i=0;i<NAV.length&&!next;i++)for(var j=0;j<NAV[i].lessons.length;j++)if(dn.indexOf(NAV[i].lessons[j].f)===-1){next={d:NAV[i],l:NAV[i].lessons[j]};break;}
    var go=g.querySelector('.arm.go');if(go)go.style.setProperty('--v',next?((next.d.n-1)/16).toFixed(3):1);
    qa('.gx-n',g).forEach(function(a){a.classList.toggle('now',!!next&&k>0&&+a.getAttribute('data-d')===next.d.n);});
    var b=D.querySelector('[data-lx-next]');
    if(b){b.setAttribute('href',link(next?next.l.f:NAV[0].lessons[0].f));var t=!k?'ابدأ أول درس ←':next?'أكمل من حيث توقفت ←':'أضأت السماء كلها ✦';if(b.textContent!==t)b.textContent=t;}
    if(!g.__ev){
      g.__ev=1;live(g);
      var c=g.querySelector('.gx-c'),pct=c.querySelector('[data-pct]'),tx=c.querySelector('[data-gx-t]'),ct=c.querySelector('[data-count]'),keep=null;
      var on=function(e){
        var a=e.target.closest&&e.target.closest('.gx-n');if(!a)return;
        if(!keep)keep=[pct.textContent,tx.textContent,ct.textContent];
        var n=+a.getAttribute('data-d'),d=dom(n),q=done(),m=d?d.lessons.filter(function(l){return q.indexOf(l.f)!==-1;}).length:0;
        qa('g.hot',g).forEach(function(x){x.classList.remove('hot');});
        var gg=g.querySelector('g[data-d="'+n+'"]');if(gg)gg.classList.add('hot');
        c.style.setProperty('--gc',a.style.getPropertyValue('--lv'));
        pct.textContent=('0'+n).slice(-2);tx.textContent=a.getAttribute('data-t');ct.textContent='أنهيت '+m+' من '+a.getAttribute('data-n');
      };
      var off=function(e){
        if(!keep||(e.relatedTarget&&e.relatedTarget.closest&&e.relatedTarget.closest('.gx-n')))return;
        qa('g.hot',g).forEach(function(x){x.classList.remove('hot');});c.style.removeProperty('--gc');
        pct.textContent=keep[0];tx.textContent=keep[1];ct.textContent=keep[2];keep=null;
      };
      g.addEventListener('pointerover',on);g.addEventListener('pointerout',off);g.addEventListener('focusin',on);g.addEventListener('focusout',off);
    }
  }

  function heads(dn){
    var hd=D.querySelector('main .page-head:not(.lx-hero):not(.rd-head),main .lesson-head');if(!hd)return;
    var pg=D.body.getAttribute('data-page')||'',fo=pg.split('/')[0],d=null,on=[],seed=99;
    NAV.forEach(function(x){if(x.folder===fo)d=x;});
    if(d&&/\/index\.html$/.test(pg)){on=d.lessons.map(function(l){return dn.indexOf(l.f)!==-1;});seed=d.n;}
    else if(d){
      var f=pg.replace(/--t\d+\.html$/,'.html'),ix=-1;d.lessons.forEach(function(l,i){if(l.f===f)ix=i;});
      if(ix>=0){
        var L=d.lessons[ix],tp={};try{tp=JSON.parse(get('enc-topics-v1')||'{}')||{};}catch(e){}
        var n=Math.max(4,Math.min(24,L.tc||8)),k=dn.indexOf(f)!==-1?n:Math.min(n,((tp[f]||[]).length)*n/(L.tc||n));
        for(var i=0;i<n;i++)on.push(i<Math.floor(k));seed=d.n*40+ix;
      }
    }
    if(!on.length)for(var z=0;z<12;z++)on.push(true);
    hd.classList.toggle('has-con',true);var key=seed+':'+on.map(Number).join('');if(hd.__k===key)return;hd.__k=key;
    var c=hd.querySelector('.lx-con');if(!c){c=D.createElement('div');c.className='lx-con';c.setAttribute('aria-hidden','true');hd.insertBefore(c,hd.firstChild);live(c);}
    c.innerHTML=sky(d?d.n:17,on,240,200,1.7);
  }

  function burst(){
    if(calm()||!D.body.animate)return;
    var cs=getComputedStyle(H),col=['--l1','--l2','--l3'].map(function(v){return cs.getPropertyValue(v).trim();}),x=innerWidth/2,y=innerHeight-60;
    for(var i=0;i<34;i++){(function(i){
      var s=D.createElementNS('http://www.w3.org/2000/svg','svg'),z=10+Math.random()*16;s.setAttribute('viewBox','0 0 24 24');s.setAttribute('width',z);s.setAttribute('height',z);s.setAttribute('class','lx-burst');s.setAttribute('aria-hidden','true');
      s.innerHTML='<path fill="'+col[i%3]+'" d="M12 0l2.600 9.400L24 12l-9.400 2.600L12 24l-2.600-9.400L0 12l9.400-2.600z"/>';D.body.appendChild(s);
      var a=-Math.PI*(.12+.76*Math.random()),r=170+Math.random()*320,dx=Math.cos(a)*r,dy=Math.sin(a)*r;
      s.animate([{transform:'translate('+x+'px,'+y+'px) scale(.2)',opacity:1},{transform:'translate('+(x+dx)+'px,'+(y+dy)+'px) scale(1) rotate(140deg)',opacity:1,offset:.6},{transform:'translate('+(x+dx*1.1)+'px,'+(y+dy+110)+'px) scale(.3) rotate(260deg)',opacity:0}],{duration:1500+Math.random()*700,easing:'cubic-bezier(.15,.7,.3,1)'}).onfinish=function(){s.remove();};
    })(i);}
  }
  function cheer(f){
    var d=null;NAV.forEach(function(x){if(x.lessons.some(function(l){return l.f===f;}))d=x;});if(!d)return;
    var dn=done(),k=d.lessons.filter(function(l){return dn.indexOf(l.f)!==-1;}).length,n=d.lessons.length,old=D.querySelector('.lx-toast');if(old)old.remove();
    var t=D.createElement('div');t.className='lx-toast';t.setAttribute('role','status');
    t.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0l2.600 9.400L24 12l-9.400 2.600L12 24l-2.600-9.400L0 12l9.400-2.600z"/></svg><span></span>';
    t.lastChild.textContent=k===n?'اكتملت سماء مجال '+d.ar:'أضأت نجمة جديدة في مجال '+d.ar+' ('+k+' من '+n+')';
    D.body.appendChild(t);burst();setTimeout(function(){t.remove();},4200);
  }

  /* let the page appear first, then do f: measuring is cheap once the page has been laid out */
  function shown(f){if(D.hidden)setTimeout(f,0);else requestAnimationFrame(function(){setTimeout(f,0);});return 1;}
  function run(){
    lights();stage();cursors();shown(rail);emerge();
    var dn=done();
    if(last){var add=dn.filter(function(f){return last.indexOf(f)===-1;});if(add.length===1)cheer(add[0]);}
    last=dn;
    today();galaxy(dn);heads(dn);if(W.ENC_FX)W.ENC_FX();groups(dn);board(dn);domCards(dn);reading();focusMode();wires();
    qa('.lx-sky[data-sky]').forEach(function(s){
      var d=dom(+s.getAttribute('data-sky'));if(!d)return;
      var on=d.lessons.map(function(l){return dn.indexOf(l.f)!==-1;}),k=on.map(Number).join('');if(s.__k===k)return;s.__k=k;s.innerHTML=sky(d.n,on,440,150,1.25).replace('meet','slice');live(s);
    });
    qa('article.proj[id^="project-"]').forEach(function(a){
      if(a.querySelector('.lx-pj'))return;var n=+a.id.slice(8),b=D.createElement('div'),on=[];for(var i=0;i<14;i++)on.push(true);
      b.className='lx-pj';b.setAttribute('aria-hidden','true');b.innerHTML=sky(PRJ[n]||17,on,200,170,1.35);a.insertBefore(b,a.firstChild);live(b);
      a.style.setProperty('--lv','var(--'+['','accent','err','info','plum','ok','warn','accent'][n]+')');
    });
    qa('[data-picker]').forEach(function(p){var k=H.getAttribute('data-theme')+H.getAttribute('data-palette')+scene()+H.getAttribute('data-bgv')+!!W.ENC_BGS;if(p.__k!==k){var a=D.activeElement,v=a&&p.contains(a)?a.getAttribute('data-v'):'';p.__k=k;p.innerHTML=picker();if(v){var b=p.querySelector('[data-v="'+v+'"]');if(b)b.focus({preventScroll:true});}}});
    qa('.lessons,.topic-list').forEach(function(u){
      if(u.__d)return;u.__d=1;qa('.topic-list .lmeta').forEach(function(l){var q=/^\s*~?\s*(\d+)\s*min\s*$/.exec(l.textContent);if(q)l.textContent='نحو '+dur(+q[1]);});var r=qa('.lrow',u),m=r.map(function(a){var x=/(\d+)\s*(?:min|دقيقة|دقائق)/.exec((a.querySelector('.lmeta')||a).textContent);return x?+x[1]:0;}),mx=Math.max.apply(null,m.concat(1));
      r.forEach(function(a,i){var l=a.querySelector('.lmeta');if(!l||!m[i])return;var e=D.createElement('span');e.className='lx-dur';e.setAttribute('aria-hidden','true');e.style.setProperty('--d',(m[i]/mx).toFixed(3));e.innerHTML='<i></i>';l.appendChild(e);});
    });
    qa('#sideNav .nav-domain').forEach(function(d){var a=qa('a[data-f]',d);if(a.length)d.style.setProperty('--v',(a.filter(function(x){return x.classList.contains('done');}).length/a.length).toFixed(3));});
  }
  W.ENC_LUX=run;W.ENC_WIRE=wire;W.ENC_LIVE=live;
  (function(){var c=D.currentScript,s=D.createElement('script');if(!c||!c.src)return;s.src=new URL('fx.js',c.src).href;s.onload=function(){shown(run);};D.head.appendChild(s);var x=D.createElement('script');x.src=new URL('extras.js',c.src).href;D.head.appendChild(x);var z=D.createElement('script');z.src=new URL('ai-copy.js',c.src).href;D.head.appendChild(z);})();
  /* ---- life inside the drawings: k = domain ---- */
  var RUN=function(d,c){return '<path class="run '+(c||'')+'" pathLength="1" d="'+d+'"/>';},DOT=function(x,y,r,c,i){return '<circle class="fl bx '+c+'" cx="'+x+'" cy="'+y+'" r="'+r+'" style="--i:'+(i||0)+'"/>';};
  var LIFE=['',
    RUN('M60 14L32 46L16 84','r2')+RUN('M60 14L88 46L104 84','r3')+DOT(60,14,5,'pl'),
    '<rect class="ln bx pl" x="48" y="38" width="24" height="24" rx="3"/>'+RUN('M18 40H34V60H18','r2')+RUN('M102 60H86V40H102','r3')+DOT(60,50,3.500,'bl'),
    '<rect class="fl bl" x="92" y="58" width="6" height="12"/><path class="ln dr" pathLength="1" d="M58 34H98"/><path class="ln dr" pathLength="1" style="--i:1" d="M58 46H84"/>',
    '<g class="hv"><path class="ln" d="M36 50H50M43 43V57" opacity=".8"/></g>'+RUN('M76 28V72','r2')+RUN('M94 72V28','r3'),
    DOT(92,27,3,'bl')+DOT(82,27,3,'bl',2)+DOT(92,73,3,'bl',1)+DOT(82,73,3,'bl',3)+RUN('M32 27H60V73H32','r2'),
    DOT(60,24,4,'dp')+DOT(44,26,3,'dp',1)+DOT(76,26,3,'dp',2)+'<path class="ln bx pl" d="M36 62A36 8 0 0 0 84 62"/>',
    '<path class="ln dr" pathLength="1" style="stroke-width:4" d="M44 50L56 62L78 38"/><path class="ln up" d="M36 56H84" opacity=".6"/>',
    '<g class="hv"><path class="ln" d="M60 26L76 35V53L60 62L44 53V35ZM44 35L60 44L76 35M60 44V62"/></g>',
    '<ellipse class="ln bx mr" cx="60" cy="50" rx="40" ry="40"/><ellipse class="ln bx mr" cx="60" cy="50" rx="40" ry="40" style="--i:1"/>',
    '<path class="ln up" d="M60 72V54M52 61L60 53L68 61"/>'+DOT(42,90,2.500,'up',1)+DOT(80,90,2.500,'up',3),
    DOT(18,30,5,'pl')+DOT(18,70,5,'pl')+DOT(60,14,5,'pl',1)+DOT(60,50,5,'pl',1)+DOT(60,86,5,'pl',1)+DOT(102,50,7,'pl',2)+RUN('M18 30L60 50L102 50','r2')+RUN('M18 70L60 86L102 50','r3'),
    '<path class="fl bx sp" d="M60 24L65 36L77 41L65 46L60 58L55 46L43 41L55 36Z" opacity=".85"/>'+DOT(30,58,3,'bl')+DOT(38,58,3,'bl',1)+DOT(46,58,3,'bl',2),
    '<g class="sp fo"><circle class="fl" cx="60" cy="24" r="4"/><circle class="fl" cx="82" cy="63" r="4"/><circle class="fl" cx="38" cy="63" r="4"/><circle class="ln" cx="60" cy="50" r="26" stroke-dasharray="3 7"/></g>'+DOT(60,50,6,'pl'),
    '<g class="sp fo"><circle class="ln" cx="60" cy="50" r="32" stroke-dasharray="9 8"/></g><path class="ln dr" pathLength="1" style="stroke-width:3" d="M50 51L58 59L72 43"/>',
    '<g class="mo2"><path class="fl" d="M88 58L88 76L92.500 72L96 79L99 77.500L95.500 71H101Z"/></g>'+DOT(17,23,2.500,'bl')+DOT(25,23,2.500,'bl',1)+DOT(33,23,2.500,'bl',2)+'<rect class="fl bx pl" x="16" y="42" width="16" height="6" rx="3"/>',
    '<rect class="fl gr" x="28" y="64" width="10" height="22"/><rect class="fl gr" x="54" y="48" width="10" height="38" style="--i:1"/><rect class="fl gr" x="80" y="32" width="10" height="54" style="--i:2"/>'+RUN('M20 44L48 26L64 32L98 10','r2'),
    '<g class="tz"><path class="ln" d="M110 40V70"/><circle class="fl" cx="110" cy="74" r="4.500"/></g>'+DOT(24,16,2.500,'pl')+DOT(60,6,3,'pl',1)+DOT(96,14,2.500,'pl',2)];

  /* ---- cards of the home board ---- */
  function jget(k,d){try{return JSON.parse(get(k)||'')||d;}catch(e){return d;}}
  function jset(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
  function dkey(t){return t.getFullYear()+'-'+('0'+(t.getMonth()+1)).slice(-2)+'-'+('0'+t.getDate()).slice(-2);}
  var seen='';
  function today(){
    var pg=D.body.getAttribute('data-page')||'';if(pg===seen||!/^\d\d-/.test(pg)||/\/index\.html$/.test(pg))return;seen=pg;
    var o=jget('enc-days-v1',{}),k=dkey(new Date());o[k]=(o[k]||0)+1;var ks=Object.keys(o).sort();while(ks.length>400)delete o[ks.shift()];jset('enc-days-v1',o);
  }
  function open2(dn){
    var tp=jget('enc-topics-v1',{}),r=[];
    NAV.forEach(function(d){d.lessons.forEach(function(l){if(dn.indexOf(l.f)!==-1)return;var n=(l.topics||[]).length,ids=tp[l.f]||[];
      (l.topics||[]).forEach(function(t){if(/^(اختبر نفسك|المراجع)/.test(t[1])||t[2].length&&t[2].every(function(s){return ids.indexOf(s[0])!==-1;}))return;r.push({f:t[0],t:t[1],d:d,l:l,m:Math.max(5,Math.round((l.m||60)/n))});});});});
    return r;
  }
  var mins=30;
  function board(dn){
    var box=D.querySelector('[data-days]');if(!box)return;
    var o=jget('enc-days-v1',{}),t=new Date(),h='',st=0,x=new Date(t);
    for(var i=27;i>=0;i--){var q=new Date(t);q.setDate(t.getDate()-i);var v=o[dkey(q)]||0;h+='<i class="'+(v?'d'+Math.min(3,Math.ceil(v/3)):'')+(i?'':' td')+'" title="'+dkey(q)+'"></i>';}
    if(!o[dkey(x)])x.setDate(x.getDate()-1);while(o[dkey(x)]){st++;x.setDate(x.getDate()-1);}
    box.innerHTML=h;D.querySelector('[data-streak]').textContent=st?(st===1?'يوم واحد. افتح درسًا غدًا لتبدأ سلسلة.':st===2?'يومان متتاليان. استمر.':num(st,'أيام متتالية','يومًا متتاليًا','','')+'. استمر.'):'كل يوم تفتح فيه درسًا تضيء نجمته هنا.';
    plan(dn);if(!D.querySelector('[data-disc]').firstChild)disc(dn);
  }
  function plan(dn){
    var u=D.querySelector('[data-plan]'),l=open2(dn),s=0,h='',n=0;
    for(var i=0;i<l.length&&n<3&&i<60;i++)if(s+l[i].m<=mins){s+=l[i].m;n++;h+='<li><a href="'+link(l[i].f)+'"><span>'+esc(l[i].t)+'</span><em>'+dur(l[i].m)+'</em></a></li>';}
    u.innerHTML=h||(l[0]?'<li><a href="'+link(l[0].f)+'"><span>'+esc(l[0].t)+'</span><em>ابدأ به وأكمله لاحقًا</em></a></li>':'<li>أنهيت كل الموضوعات.</li>');
    var dl=D.querySelector('[data-dial]');if(dl){dl.style.setProperty('--v',Math.min(1,(s||mins)/60));dl.querySelector('b').textContent=s||mins;dl.title=(s||mins)+' دقيقة من ساعة';}
    qa('[data-min]').forEach(function(b){b.setAttribute('aria-pressed',String(+b.getAttribute('data-min')===mins));});
  }
  function disc(dn){
    var u=D.querySelector('[data-disc]'),l=open2(dn);if(!l.length)return;var p=l[Math.floor(Math.random()*l.length)],on=[];for(var i=0;i<12;i++)on.push(true);
    u.innerHTML='<a class="lx-disc lx-flip lx-live play" href="'+link(p.f)+'" style="--lv:var(--'+LV[p.d.n]+')">'+sky(p.d.n,on,240,104,1)+'<b dir="auto">'+esc(p.t.split(/ [—–] /)[0])+'</b><span>'+esc(p.d.ar)+'، '+dur(p.m)+'</span></a>';
  }
  D.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('[data-min],.lx-shuf,[data-goalset]');if(!b)return;
    if(b.hasAttribute('data-min')){mins=+b.getAttribute('data-min');plan(done());}
    else if(b.classList.contains('lx-shuf'))disc(done());
    else try{localStorage.setItem('enc-rm-goal',b.getAttribute('data-goalset'));}catch(x){}
  },true);

  function groups(dn){
    qa('.lx-group[data-st]').forEach(function(g){
      var a=0,b=0;qa('a.dcard',g).forEach(function(c){(c.getAttribute('data-lessons')||'').split(',').forEach(function(f){if(!f)return;b++;if(dn.indexOf(f)!==-1)a++;});});
      var p=g.querySelector('.lx-gp');if(p)p.textContent=a?'أنهيت '+a+' من '+b+' درسًا':num(b,'دروس','درسًا','','');
      var r=g.nextElementSibling;if(r&&r.classList.contains('lx-road'))r.classList.toggle('ok',b>0&&a===b);
    });
    qa('.lx-road,.lx-rt').forEach(live);
    qa('.lx-pc>div[data-fig]').forEach(function(x){if(x.firstChild)return;var on=[];for(var i=0;i<12;i++)on.push(true);x.innerHTML=sky(+x.getAttribute('data-fig'),on,250,140,1.200);live(x);});
  }

  /* ---- three cards on every domain page ---- */
  function domCards(dn){
    var m=/^(\d\d)-[^\/]+\/index\.html$/.exec(D.body.getAttribute('data-page')||''),hd=D.querySelector('main .page-head');if(!m||!hd)return;
    var d=dom(+m[1]);if(!d)return;var nx=null,left=0,k=0;d.lessons.forEach(function(l){if(dn.indexOf(l.f)!==-1)k++;else{left+=l.m||0;if(!nx)nx=l;}});
    var x=D.querySelector('.lx-dom'),key=d.n+':'+k;if(x&&x.__k===key)return;
    if(!x){x=D.createElement('section');x.className='lx-dom lx-live';x.setAttribute('aria-label','ملخص المجال');hd.parentNode.insertBefore(x,hd.nextSibling);live(x);}
    x.__k=key;x.style.setProperty('--lv','var(--'+LV[d.n]+')');
    var n2=dom(d.n+1),v=(k/d.lessons.length).toFixed(3),full=function(n){var a=[];for(var i=0;i<n;i++)a.push(true);return a;};
    var play='<svg class="lx-k" viewBox="0 0 120 100" aria-hidden="true"><g class="lf"><circle class="ln" cx="60" cy="50" r="30"/><circle class="ln bx pl" cx="60" cy="50" r="38"/><path class="fl hv" d="M72 36V64L48 50Z"/></g></svg>';
    x.innerHTML=(nx?'<a href="'+link(nx.f)+'"><div><small>'+(k?'أكمل من هنا':'ابدأ من هنا')+'</small><b>'+esc((nx.a||nx.t).split(/[:،]/)[0])+'</b><small>'+dur(nx.m||0)+'</small></div>'+play+'</a>':'<div><div><small>المجال</small><b>أنهيت كل دروسه</b></div>'+play+'</div>')+
      '<div><div><small>الوقت الباقي</small><b>'+(left?dur(left):'لا شيء')+'</b><small>أنهيت '+k+' من '+d.lessons.length+'</small></div><svg class="lx-ring" viewBox="0 0 104 88" aria-hidden="true" style="--v:'+v+'"><circle cx="52" cy="44" r="36"/><circle class="v" pathLength="1" cx="52" cy="44" r="36"/><path class="hnd" d="M52 44V20"/></svg></div>'+
      (n2?'<a href="'+link(n2.folder+'/index.html')+'" style="--lv:var(--'+LV[n2.n]+')"><div><small>المجال التالي</small><b>'+esc(n2.ar)+'</b><small>'+num(n2.lessons.length,'دروس','درسًا','','')+'</small></div>'+sky(n2.n,full(10),120,100,.900)+'</a>':'<a href="'+link('PROJECTS.html')+'"><div><small>بعد التخرج</small><b>المشاريع التطبيقية</b><small>7 مشاريع</small></div>'+sky(17,full(10),120,100,.900)+'</a>');
  }
  /* ---- wires: every card leads to the next one ---- */
  var ro=W.ResizeObserver?new ResizeObserver(function(l){l.forEach(function(e){wire(e.target);});}):null;
  function wire(b){
    var k=[].filter.call(b.children,function(e){return e.tagName!=='svg'&&e.offsetWidth;}),dn=done(),h='',key=b.offsetWidth+'x'+b.offsetHeight+':'+dn.length+':'+k.length;if(k.length<2||b.__w===key&&b.querySelector('.lx-wire'))return;b.__w=key;
    for(var i=0;i<k.length-1;i++){
      var a=k[i],z=k[i+1],al=a.offsetLeft,at=a.offsetTop,aw=a.offsetWidth,ah=a.offsetHeight,zl=z.offsetLeft,zt=z.offsetTop,zw=z.offsetWidth,zh=z.offsetHeight,p,q,d;
      if(Math.abs(at-zt)<8){var rt=zl<al,m=(at+Math.min(at+ah,zt+zh))/2+(i%2?18:-18);p=[rt?al:al+aw,m];q=[rt?zl+zw:zl,m];d='M'+p+'C'+[(p[0]+q[0])/2,p[1]-14,(p[0]+q[0])/2,q[1]+14,q[0],q[1]];}
      else{p=[al+aw/2,at+ah];q=[zl+zw/2,zt];var y=(p[1]+q[1])/2,s=q[0]>p[0]?1:-1,r=Math.min(14,(q[1]-p[1])/2);
        d=Math.abs(p[0]-q[0])<4?'M'+p+'L'+q:'M'+p+'V'+(y-r)+'Q'+p[0]+' '+y+' '+(p[0]+s*r)+' '+y+'H'+(q[0]-s*r)+'Q'+q[0]+' '+y+' '+q[0]+' '+(y+r)+'V'+q[1];}
      var fs=(a.getAttribute('data-lessons')||'').split(','),ok=fs[0]&&fs.every(function(f){return dn.indexOf(f)!==-1;});
      h+='<g style="--c:'+(getComputedStyle(a).getPropertyValue('--lv')?'var(--w'+i+')':'var(--l1)')+';--w'+i+':'+(a.style.getPropertyValue('--lv')||'var(--lv,var(--l1))')+';--i:'+i+'"><path class="w0'+(ok?' ok':'')+'" d="'+d+'"/><path class="w1" pathLength="1" d="'+d+'"/><circle cx="'+p[0]+'" cy="'+p[1]+'" r="5"/><circle class="to" cx="'+q[0]+'" cy="'+q[1]+'" r="5"/></g>';
    }
    var g=b.querySelector('.lx-wire');if(!g){b.classList.add('lx-wired');g=D.createElementNS('http://www.w3.org/2000/svg','svg');g.setAttribute('class','lx-wire');g.setAttribute('aria-hidden','true');b.appendChild(g);if(ro)ro.observe(b);live(b);b.classList.add('lx-live');}
    g.innerHTML=h;
  }
  var vio=W.IntersectionObserver?new IntersectionObserver(function(l){l.forEach(function(e){e.target.classList.toggle('vis',e.isIntersecting);});},{rootMargin:'40px'}):null;
  function vis(){if(vio)vio.disconnect();qa('.prose .codebox+.codebox.output,.prose .codebox+.enc-walk,.lessons>li').forEach(function(e){if(vio)vio.observe(e);else e.classList.add('vis');});}
  var wq=0;function wires(){if(!wq)wq=shown(function(){wq=0;qa('.lx-group .modules,.lx-dom').forEach(wire);});vis();}

  /* ---- reading: heading marks, labelled paragraphs, rhythm ---- */
  var IC={
    prob:'M12 3L22 20H2ZM12 10V14M12 17V17.200',idea:'M9 18H15M10 21H14M7.500 13A6 6 0 1 1 16.500 13C15.500 14 15 15 15 16H9C9 15 8.500 14 7.500 13Z',code:'M8 7L3 12L8 17M16 7L21 12L16 17M14 4L10 20',
    trap:'M12 3L20 6V12C20 17 16 20 12 21C8 20 4 17 4 12V6ZM9 9L15 15M15 9L9 15',try:'M4 20L5 15L16 4L20 8L9 19ZM14 6L18 10',cmp:'M12 4V20M5 20H19M4 8H20M4 8L1.500 14H6.500ZM20 8L17.500 14H22.500Z',
    sum:'M4 12L9 17L20 6',real:'M3 21H21M5 21V9L12 4L19 9V21M10 21V14H14V21',why:'M9 9A3 3 0 1 1 13 11.800C12 12.300 12 13 12 14M12 17.500V17.700M12 2A10 10 0 1 0 12 22A10 10 0 1 0 12 2',how:'M5 6H7M11 6H20M5 12H7M11 12H20M5 18H7M11 18H20',x:'M12 3L14.500 9.500L21 12L14.500 14.500L12 21L9.500 14.500L3 12L9.500 9.500Z'};
  var KN=[['trap',/فخ|خطأ|أخطاء|احذر|تحذير|لا تفعل|مخاطر|حدود|يفشل|ينهار|فشل/],['prob',/المشكلة|مشكلة|معطيات|السؤال/],['try',/تمرين|تدر[ّ]?ب|جر[ّ]?ب|طب[ّ]?ق بنفسك|تحد[يّ]|اختبر/],['cmp',/مقارنة|الفرق|فروق|مقابل|متى تختار|متى تستخدم|أيهما|المفارقة| vs /i],['sum',/خلاصة|الخلاصة|ملخص|النتيجة|قائمة تحقق|تذك[ّ]?ر|قاعدة|القاعدة|ستتمكن|ستحصل|الأثر/],['real',/واقعي|سيناريو|السيناريو|حالة حقيقية|في الإنتاج|في العمل|كمهندس|مشروع/],['code',/ code|الكود|كود|مثال|المثال|تطبيق|بناء|اكتب|query/i],['idea',/النموذج الذهني|الفكرة|فكرة|ببساطة|ما هو|ما هي|تعريف|المفهوم/],['why',/لماذا|لم |لِم|ماذا/],['how',/كيف|خطوات|خطوة|آلية/]];
  function kind(t){for(var i=0;i<KN.length;i++)if(KN[i][1].test(t))return KN[i][0];return 'x';}
  var io2=null,now=null;
  function reading(){
    var pr=D.querySelector('.prose');if(!pr||pr.__r)return;pr.__r=1;H.classList.add('lx-r');
    qa('.prose>.section').forEach(function(s){
      var t=s.querySelector(':scope>h3')?'h3':'h4';
      qa(':scope>'+t,s).forEach(function(h){
        var k=kind(h.textContent),x=D.createElement('span');x.className='lx-tx';while(h.firstChild)x.appendChild(h.firstChild);x.dir=/[\u0600-\u06FF]/.test(x.textContent)?'rtl':'ltr';
        h.className=(h.className+' lx-hd h-'+k).trim();h.innerHTML='<span class="lx-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path pathLength="1" d="'+IC[k]+'"/></svg></span>';h.appendChild(x);
      });
      qa(':scope>p',s).forEach(function(p){if(p.textContent.length>430&&!p.querySelector('img,br,.katex-display'))breath(p);});
    });
    qa('.prose p>strong:first-child').forEach(function(b){
      if(b.previousSibling&&b.previousSibling.textContent.trim())return;var t=b.textContent.trim();if(t.length>64||!/[:؟.]$/.test(t)&&!/^\s*:/.test((b.nextSibling||{}).textContent||''))return;
      var p=b.parentNode,k=kind(t);if(p.closest('.callout:not(.ecomm-track)'))return;p.classList.add('lx-lb');if(k!=='x')p.classList.add('h-'+k);
    });
    qa('.prose .codehead .ctitle').forEach(function(c){if(!/[\u0600-\u06FF]/.test(c.textContent))c.setAttribute('data-en','');});
    if(!W.IntersectionObserver)return;if(io2)io2.disconnect();
    io2=new IntersectionObserver(function(l){l.forEach(function(e){if(e.isIntersecting){if(now===e.target)return;var o=now&&now.closest('.section'),ns=e.target.closest('.section');if(now)now.classList.remove('lx-now');now=e.target;now.classList.add('lx-now');if(o!==ns){if(o)o.classList.remove('lx-fs');if(ns)ns.classList.add('lx-fs');}if(now.classList.contains('lx-hd'))now.classList.add('lx-in');}});},{rootMargin:'-36% 0px -62% 0px'});
    qa('.prose>.section>*:not(.section-head):not(.t-foot)').forEach(function(e){io2.observe(e);});
  }
  /* a long paragraph gets a small breath at the full stop nearest to its middle */
  function breath(p){
    var L=p.textContent.length,at=0,best=null;
    [].forEach.call(p.childNodes,function(n){var t=n.textContent;if(n.nodeType===3){var re=/[^\dA-Za-z.\s][.؟!](?=\s+\S)/g,m;while((m=re.exec(t))){var q=at+m.index+2,w=Math.abs(q/L-.5);if(w<.2&&(!best||w<best.w))best={n:n,i:m.index+2,w:w};}}at+=t.length;});
    if(!best)return;var r=best.n.splitText(best.i),s=D.createElement('span');s.className='lx-pb';p.insertBefore(s,r);
  }
  function focusMode(){H.classList.toggle('lx-focus',get('enc-focus')==='on');}

  /* ---- pointer ---- */
  var lastCur='';
  function cursors(){
    var cs=getComputedStyle(H),v=function(n){return cs.getPropertyValue(n).trim();},a=v('--l1'),b=v('--l2'),c=v('--l3'),key=a+b+c+H.getAttribute('data-theme');
    if(!a||key===lastCur)return;lastCur=key;
    var px=function(x){var t=D.createElement('i');t.style.color=x;D.body.appendChild(t);var r=getComputedStyle(t).color;t.remove();return r;};
    a=px(a);b=px(b);c=px(c);var ol=H.getAttribute('data-theme')==='light'?'#fff':'#0B1016',dk=H.getAttribute('data-theme')==='light'?'#3A2A20':'#fff';
    var u=function(w,h,s,x,y,f){return 'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+b+'"/><stop offset=".5" stop-color="'+a+'"/><stop offset="1" stop-color="'+c+'"/></linearGradient></defs>'+s+'</svg>')+'") '+x+' '+y+','+f;};
    var G='fill="url(#g)" stroke="'+ol+'" stroke-width="1.700" stroke-linejoin="round"',LN='fill="none" stroke="'+dk+'" stroke-opacity=".6" stroke-width="1.100" stroke-linecap="round" stroke-linejoin="round"',OCT='M17 2.500L21.200 6.800H27.200V12.800L31.500 17L27.200 21.200V27.200H21.200L17 31.500L12.800 27.200H6.800V21.200L2.500 17L6.800 12.800V6.800H12.800Z';
    var SHP={
      noir:['<path d="M4 3L23.500 13L15 15.600L11.800 24Z" '+G+'/><path d="M4 3L15 15.600" '+LN+'/><path d="M27.500 18.500a6.300 6.300 0 1 0 2.600 9.200a5.600 5.600 0 0 1-2.600-9.200z" fill="'+b+'" stroke="'+ol+'" stroke-width="1"/>',4,3,'<circle cx="17" cy="17" r="13" '+G+'/><circle cx="12.500" cy="13" r="3" '+LN+'/><circle cx="21" cy="20" r="3.800" '+LN+'/><circle cx="20" cy="10.500" r="1.700" '+LN+'/><circle cx="12.500" cy="22" r="1.500" '+LN+'/>'],
      normal:['<path d="M9 9C15 11 24 18 30 30C20 25 12 16 9 9Z" fill="'+c+'" fill-opacity=".55"/><path d="M9 9C13 14 18 21 20 30C13 23 9.500 15 9 9Z" fill="'+a+'" fill-opacity=".7"/><path d="M8 1l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" '+G+'/>',8,8,'<path d="M17 2l3.600 11.400L32 17l-11.400 3.600L17 32l-3.600-11.400L2 17l11.400-3.600z" '+G+'/><circle cx="17" cy="17" r="2.600" fill="'+dk+'"/>'],
      andalus:['<path d="M3 3L22 9.500L17.500 13L23 18.500L18.500 23L13 17.500L9.500 22Z" '+G+'/><path d="M3 3L15 15" '+LN+'/><path d="M26 20.500l1.600 1.700h2.200v2.200l1.700 1.600-1.700 1.600v2.200h-2.200L26 31.500l-1.600-1.700h-2.200v-2.200L20.500 26l1.700-1.600v-2.200h2.200z" fill="'+b+'" stroke="'+ol+'" stroke-width=".8"/>',3,3,'<path d="'+OCT+'" '+G+'/><circle cx="17" cy="17" r="5.200" '+LN+'/><path d="M17 11.800V6M17 28V22.200M11.800 17H6M28 17H22.200" '+LN+'/>'],
      cocoa:['<path d="M3 3C15 4 27 11 30 29C23 25 17 26 12 20.500C8 16 5 10 3 3Z" '+G+'/><path d="M3 3L25 25M11 11L18 10M14.500 14.500L23 14M18.500 18.500L26.500 19M11 11L10.500 17M14.500 14.500L15 21.500" '+LN+'/>',3,3,'<path d="M17 8C12 4 6 4.500 3 6V27C7 25 13 25.500 17 29C21 25.500 27 25 31 27V6C28 4.500 22 4 17 8Z" '+G+'/><path d="M17 8V28M7 11.500q4-.8 7 1M7 16q4-.8 7 1M27 11.500q-4-.8-7 1M27 16q-4-.8-7 1" '+LN+'/>'],
      light:['<path d="M3 3C18 2 28 10 28 27C12 27 3 18 3 3Z" '+G+'/><path d="M3 3L30 30M10 10H17.500M15 15H23M10 10V17.500M15 15V23" '+LN+'/>',3,3,'<g '+G+'>'+[0,72,144,216,288].map(function(d){return '<path d="M17 17C10.500 12 11.500 3 17 2.500C22.500 3 23.500 12 17 17Z" transform="rotate('+d+' 17 17)"/>';}).join('')+'</g><circle cx="17" cy="17" r="3.600" fill="'+dk+'"/>'],
      dark:['<path d="M3 3L20 8.500L27 25L15.500 29L6 18Z" '+G+'/><path d="M3 3L15 16L20 8.500M15 16L27 25M15 16L15.500 29M15 16L6 18" '+LN+'/>',3,3,'<path d="M9 5H25L32 14L17 31L2 14Z" '+G+'/><path d="M2 14H32M9 5L12.500 14L17 31L21.500 14L25 5M12.500 14L17 5L21.500 14" '+LN+'/>']
    }[H.getAttribute('data-theme')]||null;if(!SHP)return;
    var arrow=u(32,32,SHP[0],SHP[1],SHP[2],'auto'),star=u(34,34,SHP[3],17,17,'pointer');
    var beam=u(20,34,'<path d="M5 4q5 0 5 4v18q0 4-5 4M15 4q-5 0-5 4v18q0 4 5 4" fill="none" stroke="'+ol+'" stroke-width="4.200" stroke-linecap="round"/><path d="M5 4q5 0 5 4v18q0 4-5 4M15 4q-5 0-5 4v18q0 4 5 4" fill="none" stroke="'+a+'" stroke-width="1.900" stroke-linecap="round"/><path d="M10 13.500l1.400 2.600L14 17l-2.600 1.400L10 21l-1.400-2.600L6 17l2.600-.900z" fill="'+b+'"/>',10,17,'text');
    var st=D.getElementById('lxCur');if(!st){st=D.createElement('style');st.id='lxCur';D.head.appendChild(st);}
    st.textContent='@media (hover:hover) and (pointer:fine){html,body{cursor:'+arrow+'!important}main :is(p,li,h1,h2,h3,h4,h5,h6,td,th,blockquote,figcaption,dd,dt,pre,code,.lede,.sub),input:is([type=text],[type=search]),textarea{cursor:'+beam+'!important}:is(a,button:not(:disabled),summary,label,select,[role=button],input:is([type=checkbox],[type=radio],[type=range])),:is(a,button:not(:disabled),summary,label) *{cursor:'+star+'!important}}';
  }
  var FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
  if(FINE)(function(){
    var el=null,x=0,y=0,cx=0,cy=0,raf=0,pool=[],pi=0,dx=0,dy=0,HOT='a,button,summary,label,select,[role=button],input[type=checkbox],input[type=radio],input[type=range]',TXT='main p,main li,main pre,main td,main h1,main h2,main h3,input,textarea';
    function mk(){
      el=D.createElement('div');el.className='lx-cur';el.setAttribute('aria-hidden','true');el.innerHTML='<i></i>';D.body.appendChild(el);
      for(var i=0;i<12;i++){var s=D.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('class','lx-dust');s.setAttribute('aria-hidden','true');s.innerHTML='<path d="M12 0l2.600 9.400L24 12l-9.400 2.600L12 24l-2.600-9.400L0 12l9.400-2.600z"/>';D.body.appendChild(s);pool.push(s);}
    }
    function step(){
      raf=0;cx+=(x-cx)*.2;cy+=(y-cy)*.2;el.style.transform='translate3d('+cx.toFixed(1)+'px,'+cy.toFixed(1)+'px,0)';
      if(Math.abs(x-cx)+Math.abs(y-cy)>.3)raf=requestAnimationFrame(step);
    }
    var sc=0;
    D.addEventListener('pointermove',function(e){
      if(e.pointerType==='touch'||calm()||get('enc-cur')==='off'){if(el)el.classList.remove('on');return;}
      if(!el||!el.isConnected){mk();cx=e.clientX;cy=e.clientY;}
      x=e.clientX;y=e.clientY;el.classList.add('on');
      var t=e.target.closest?e.target:null,hot=!!(t&&t.closest(HOT)),txt=!hot&&!!(t&&t.closest(TXT));
      el.classList.toggle('hot',hot);el.classList.toggle('txt',txt);
      if(!raf)raf=requestAnimationFrame(step);
      if(!txt&&Math.hypot(x-dx,y-dy)>30){
        dx=x;dy=y;var s=pool[pi++%pool.length],ox=(Math.random()-.5)*16,z=.5+Math.random()*.8;
        s.animate([{transform:'translate('+(x-5+ox)+'px,'+(y+6)+'px) scale('+z+')',opacity:.9},{transform:'translate('+(x-5+ox*2.200)+'px,'+(y+38)+'px) scale(.1) rotate(120deg)',opacity:0}],{duration:850,easing:'ease-out'});
      }
      if(!sc)sc=requestAnimationFrame(function(){sc=0;var q=D.querySelector('.scn');if(q){q.style.setProperty('--px',(x/innerWidth*2-1).toFixed(2));q.style.setProperty('--py',(y/innerHeight*2-1).toFixed(2));}});
    },{passive:true});
    D.addEventListener('pointerdown',function(){if(el)el.classList.add('dn');},{passive:true});
    D.addEventListener('pointerup',function(){if(el)el.classList.remove('dn');},{passive:true});
    H.addEventListener('mouseleave',function(){if(el)el.classList.remove('on');});
  })();

  /* ---- star rail beside the scrollbar ---- */
  var RL=[],rh=0;
  function rail(){
    var r=D.querySelector('.lx-rail'),hs=qa('main h2').filter(function(h){return !h.closest('.lx-dash,.rd-nav,[hidden],details:not([open])')&&h.textContent.trim();});
    if(hs.length>34)hs=hs.filter(function(h,i){return i%Math.ceil(hs.length/34)===0;});
    if(hs.length<2){if(r)r.remove();RL=[];return;}
    if(r&&RL.length===hs.length&&RL[0].h===hs[0]&&RL[RL.length-1].h===hs[hs.length-1]){spots();return;}
    if(!r){r=D.createElement('div');r.className='lx-rail';r.setAttribute('aria-hidden','true');D.body.appendChild(r);}
    r.textContent='';
    RL=hs.map(function(h){var b=D.createElement('button'),s=D.createElement('span');b.type='button';b.tabIndex=-1;s.textContent=h.textContent.trim().replace(/\s+/g,' ').slice(0,90);b.appendChild(s);r.appendChild(b);
      b.addEventListener('click',function(){var t=h.closest('section[id],.section')||h;if(W.ENC_SCROLL)W.ENC_SCROLL.to(t);else t.scrollIntoView();});return {h:h,b:b,y:0};});
    spots();setTimeout(spots,900);
  }
  function spots(){
    if(!RL.length)return;rh=H.scrollHeight;var vh=innerHeight-60,y0=scrollY,prev=-20;
    RL.forEach(function(o){o.y=o.h.getBoundingClientRect().top+y0;});
    RL.forEach(function(o){var t=Math.max(prev+13,o.y/rh*vh);prev=t;o.b.style.top=Math.min(vh-10,t).toFixed(0)+'px';});marks();
  }
  function marks(){var p=scrollY+innerHeight*.36,at=null;RL.forEach(function(o){var on=o.y<=p;o.b.classList.toggle('on',on);o.b.classList.remove('at');if(on)at=o;});if(at)at.b.classList.add('at');}
  var mt=0;
  W.addEventListener('scroll',function(){if(mt||!RL.length)return;mt=setTimeout(function(){mt=0;if(Math.abs(H.scrollHeight-rh)>40)spots();else marks();},130);},{passive:true});
  W.addEventListener('resize',function(){setTimeout(spots,200);},{passive:true});

  /* ---- blocks rise as they come into view (nothing is hidden beforehand) ---- */
  var eo=null;
  function emerge(){
    if(!('IntersectionObserver' in W)||!D.body.animate)return;
    if(!eo)eo=new IntersectionObserver(function(es){var k=0;es.forEach(function(e){
      if(!e.isIntersecting)return;eo.unobserve(e.target);if(W.ENC_MOVE||e.boundingClientRect.top<innerHeight*.55||calm())return;
      e.target.animate([{opacity:.05,transform:'translateY(34px)'},{opacity:1,transform:'none'}],{duration:750,delay:Math.min(k++,5)*70,easing:'cubic-bezier(.2,.75,.2,1)',fill:'backwards'});
    });});
    qa('main :is(.lx-card,.panel,.proj,.codebox,.figure,.callout,.quiz,.card,.tablewrap,.section-head,.lx-gh,.lx-look,.lx-road,.lx-rt,.lx-pc,.lx-stats,.lx-dom>*,.lrow,.topic-pager,.mcq)').forEach(function(x){if(x.__em)return;x.__em=1;eo.observe(x);});
  }

  /* ---- what is inside: any link to a domain, a lesson or a topic ---- */
  var BYF=null;
  function info(a){
    if(a.tagName==='SUMMARY')a=a.querySelector('a.nav-go')||(a.nextElementSibling&&a.nextElementSibling.querySelector('a[data-p]'));if(!a)return null;
    if(!BYF){BYF={};NAV.forEach(function(d){BYF[d.folder+'/index.html']={k:'d',d:d};d.lessons.forEach(function(l){BYF[l.f]={k:'l',d:d,l:l};(l.topics||[]).forEach(function(t,i){BYF[t[0]]={k:'t',d:d,l:l,t:t,i:i};});});});}
    var h=a.getAttribute('href')||'';if(!h||/^#(?![!\/])/.test(h))return null;
    var m=/(\d\d-[^\/?#]+\/[^\/?#]+\.html)(?:[?#]|::|$)/.exec(decodeURI(/^#/.test(h)?h:a.href));return m&&BYF[m[1]]||null;
  }
  function num(n,few,many,one,two){if(n===1)return one;if(n===2)return two;var m=n%100;return n+' '+(m>=3&&m<=10?few:many);}
  function dur(m){return m<60?num(m,'دقائق','دقيقة','دقيقة واحدة','دقيقتان'):'نحو '+num(Math.round(m/60),'ساعات','ساعة','ساعة واحدة','ساعتين');}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function bd(s){return ' dir="'+(/[\u0600-\u06FF]/.test(s)?'rtl':'ltr')+'">'+esc(s);}
  var LV=['','info','info','info','info','accent','accent','accent','plum','plum','plum','ok','ok','ok','ok','warn','warn','warn'];
  function body(o){
    var dn=done(),tp={},on=[],rows=[],kind,title,meta,foot='',CAP=6;try{tp=JSON.parse(get('enc-topics-v1')||'{}')||{};}catch(e){}
    if(o.k==='d'){
      var c=0,mins=0;o.d.lessons.forEach(function(l){var k=dn.indexOf(l.f)!==-1;on.push(k);if(k)c++;mins+=l.m||0;rows.push([l.a||l.t,k,dur(l.m||0)]);});
      kind='المجال '+o.d.n;title=o.d.ar;meta=num(rows.length,'دروس','درسًا','درس واحد','درسان')+'، '+dur(mins)+(c?'، أنهيت '+c:'');
      var nx=on.indexOf(false);if(c&&nx>1)rows=rows.slice(nx-1);
    }else if(o.k==='l'){
      var ts=o.l.topics||[],dl=dn.indexOf(o.l.f)!==-1,ids=tp[o.l.f]||[];
      ts.forEach(function(t){var k=dl||(t[2].length>0&&t[2].every(function(s){return ids.indexOf(s[0])!==-1;}));on.push(k);rows.push([t[1],k,num(t[2].length,'أقسام','قسمًا','قسم واحد','قسمان')]);});
      kind='درس في '+o.d.ar;title=o.l.a||o.l.t;meta=num(ts.length,'موضوعات','موضوعًا','موضوع واحد','موضوعان')+'، '+dur(o.l.m||0)+(dl?'، أنهيته':'');
    }else{
      var id2=tp[o.l.f]||[],d2=dn.indexOf(o.l.f)!==-1;
      o.t[2].forEach(function(s){var k=d2||id2.indexOf(s[0])!==-1;on.push(k);rows.push([s[1],k,'']);});
      kind='الموضوع '+(o.i+1)+' من '+o.l.topics.length;title=o.t[1];meta='من درس '+(o.l.a||o.l.t);
    }
    rows=rows.filter(function(r,i){return rows.findIndex(function(q){return q[0]===r[0];})===i;});var tot=on.length,kd=on.filter(Boolean).length,nxt='',ndx;if(o.k==='d'){ndx=NAV[NAV.indexOf(o.d)+1];nxt=ndx&&ndx.ar;}else if(o.k==='l'){ndx=o.d.lessons[o.d.lessons.indexOf(o.l)+1];nxt=ndx&&(ndx.a||ndx.t);}else{ndx=o.l.topics[o.i+1];nxt=ndx&&ndx[1];}
    if(on.length<4)while(on.length<4)on.push(on.length>0&&on[0]);
    if(on.length>26)on=on.slice(0,26);
    var more=rows.length-CAP;if(more>0)foot=o.k==='d'?(more===1?'ودرس آخر':'و'+num(more,'دروس أخرى','درسًا آخر','','درسان آخران')):o.k==='l'?(more===1?'وموضوع آخر':'و'+num(more,'موضوعات أخرى','موضوعًا آخر','','موضوعان آخران')):(more===1?'وقسم آخر':'و'+num(more,'أقسام أخرى','قسمًا آخر','','قسمان آخران'));
    return '<div class="hd"><div><small>'+esc(kind)+'</small><h4'+bd(title)+'</h4></div>'+sky(o.d.n,on,130,106,1).replace(/<path class="fig(?: on)?"/g,'$& pathLength="1"')+'<i class="pkb" aria-hidden="true">'+('0'+o.d.n).slice(-2)+'</i></div><p class="mt">'+esc(meta)+'</p>'+(tot?'<span class="pg" style="--p:'+(kd/tot).toFixed(3)+'"><i></i></span>':'')+
      (rows.length?'<ul>'+rows.slice(0,CAP).map(function(r,i){return '<li class="'+(r[1]?'done':'')+'" style="--i:'+i+'"><span'+bd(r[0])+'</span>'+(r[2]?'<em>'+r[2]+'</em>':'')+'</li>';}).join('')+'</ul>':'')+(foot?'<p class="ft">'+foot+'</p>':'')+(nxt?'<p class="to"><small>يوصلك إلى</small><b'+bd(nxt)+'</b></p>':'');
  }
  (function(){
    var win=null,cur=null,st=0,ht=0,mx=0,my=0;
    function hide(){clearTimeout(st);cur=null;if(win)win.classList.remove('on');}
    function place(a){
      var r=a.getBoundingClientRect(),w=win.offsetWidth,h=win.offsetHeight,vw=H.clientWidth,vh=innerHeight,g=14,x,y,side=a.closest('.sidebar,.toc');
      var mid=function(){return Math.max(66,Math.min(r.top+r.height/2-h/2,vh-h-10));};
      if(side){var q=side.getBoundingClientRect();x=q.left>vw/2?q.left-w-g:q.right+g;y=mid();}
      else if(r.width<vw*.45&&r.height>120&&r.left-w-g>8){x=r.left-w-g;y=mid();}
      else if(r.width<vw*.45&&r.height>120&&r.right+w+g<vw-8){x=r.right+g;y=mid();}
      else{
        x=Math.max(10,Math.min((r.width>420?mx:r.left+r.width/2)-w/2,vw-w-10));
        var top=r.height>90?my-16:r.top,bot=r.height>90?my+24:r.bottom;
        y=bot+10+h<vh?bot+10:top-h-10>62?top-h-10:Math.max(62,vh-h-10);
        if(y<bot&&y+h>top)x=mx-w-34>10?mx-w-34:Math.min(vw-w-10,mx+34);
      }
      win.style.left=x.toFixed(0)+'px';win.style.top=y.toFixed(0)+'px';
    }
    function show(a,o){
      if(!win||!win.isConnected){win=D.createElement('div');win.className='lx-peek';win.setAttribute('role','tooltip');D.body.appendChild(win);}
      win.style.setProperty('--lv','var(--'+(LV[o.d.n]||'accent')+')');win.innerHTML='<div class="pk">'+body(o)+'</div>';place(a);var ar=a.getBoundingClientRect();win.style.setProperty('--ox',Math.max(0,Math.min(100,(ar.left+ar.width/2-parseFloat(win.style.left))/Math.max(1,win.offsetWidth)*100)).toFixed(0)+'%');win.style.setProperty('--oy',Math.max(0,Math.min(100,(ar.top+ar.height/2-parseFloat(win.style.top))/Math.max(1,win.offsetHeight)*100)).toFixed(0)+'%');requestAnimationFrame(function(){if(cur===a)win.classList.add('on');});
    }
    function enter(a,wait){
      if(a===cur)return;var o=a.matches('.gx-n,a,summary')?info(a):null;if(!o||a.closest('.crumbs,.popover')||a.getAttribute('aria-current')==='page'){hide();return;}
      clearTimeout(st);clearTimeout(ht);var open=win&&win.classList.contains('on');cur=a;st=setTimeout(function(){if(cur===a&&a.isConnected)show(a,o);},open?90:wait);
    }
    if(FINE){
      D.addEventListener('pointerover',function(e){if(e.pointerType==='touch')return;mx=e.clientX;my=e.clientY;var a=e.target.closest&&e.target.closest('a[href],#sideNav summary');if(a)enter(a,a.closest('.prose,.section,.sidebar')?520:340);else if(cur){clearTimeout(ht);ht=setTimeout(hide,90);}},{passive:true});
      D.addEventListener('pointermove',function(e){mx=e.clientX;my=e.clientY;},{passive:true});
      H.addEventListener('mouseleave',hide);
      /* names of the icon buttons */
      var tip=null,TS='.iconbtn[title],.nat-btn[title],.chip[title],.rm-btn[title],.lx-tiped';
      D.addEventListener('pointerover',function(e){
        var b=e.target.closest&&e.target.closest(TS);if(!b){if(tip)tip.classList.remove('on');return;}
        if(b.title){b.setAttribute('data-lt',b.title);b.removeAttribute('title');b.classList.add('lx-tiped');}
        if(!tip||!tip.isConnected){tip=D.createElement('div');tip.className='lx-tip';tip.setAttribute('aria-hidden','true');D.body.appendChild(tip);}
        tip.textContent=b.getAttribute('data-lt');var r=b.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight,v=b.closest('.nat-dock');
        tip.style.left=Math.max(8,Math.min(v?r.right+12:r.left+r.width/2-w/2,H.clientWidth-w-8))+'px';tip.style.top=(v?r.top+r.height/2-h/2:r.bottom+9)+'px';tip.classList.add('on');
      },{passive:true});
      D.addEventListener('click',function(){if(tip)tip.classList.remove('on');},true);
    }
    D.addEventListener('focusin',function(e){if(e.target.matches&&e.target.matches('a[href]:focus-visible')&&!e.target.closest('.prose,.section'))enter(e.target,420);else hide();});
    D.addEventListener('keydown',function(e){if(e.key==='Escape')hide();});
    D.addEventListener('click',hide,true);W.addEventListener('scroll',hide,{passive:true});
  })();


  /* theme and colour buttons outside the settings window */
  D.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('[data-picker] [data-set]');if(!b)return;
    var set=function(){try{localStorage.setItem(b.getAttribute('data-set'),b.getAttribute('data-v'));}catch(x){}if(W.ENC_APPLY)W.ENC_APPLY();run();};
    if(!D.startViewTransition||calm())return set();
    var r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,q=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
    var vt=D.startViewTransition(set);
    vt.ready.then(function(){H.animate({clipPath:['circle(0px at '+x+'px '+y+'px)','circle('+q+'px at '+x+'px '+y+'px)']},{duration:700,easing:'cubic-bezier(.22,.8,.24,1)',pseudoElement:'::view-transition-new(root)'});}).catch(function(){});
  });
  new MutationObserver(function(){run();if(W.ENC_SND&&W.ENC_SND.scene)W.ENC_SND.scene();}).observe(H,{attributes:true,attributeFilter:['data-theme','data-palette','data-scene','data-bgv']});

  /* light that follows the pointer */
  if(matchMedia('(hover:hover) and (pointer:fine)').matches){
    var LSEL='a.dcard,.panel,.proj,.card,.quiz,.brief>div,.rd-step,.rd-goal-b,.next-card,.complete,li.fx-li',cur=null,ev=null,raf=0;
    var paint=function(){
      raf=0;var c=ev.target.closest?ev.target.closest(LSEL):null;
      if(c!==cur){if(cur){cur.classList.remove('lx-on');cur.style.removeProperty('--rx');cur.style.removeProperty('--ry');}cur=c;if(c)c.classList.add('lx-on');}
      if(!c)return;
      var r=c.getBoundingClientRect(),x=ev.clientX-r.left,y=ev.clientY-r.top;c.style.setProperty('--mx',x.toFixed(0)+'px');c.style.setProperty('--my',y.toFixed(0)+'px');
      if((c.classList.contains('lx-card')||c.classList.contains('fx-li'))&&!calm()){c.style.setProperty('--ry',((x/r.width-.5)*7).toFixed(2)+'deg');c.style.setProperty('--rx',((.5-y/r.height)*6).toFixed(2)+'deg');}
    };
    D.addEventListener('pointermove',function(e){ev=e;if(!raf)raf=requestAnimationFrame(paint);},{passive:true});
  }
  if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',run);else run();
})();
