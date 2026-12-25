/* Download button (ZIP or one HTML file) and the guided tour for new readers.
   Loaded by app.js; the pages work without it. Styles: "u6" block of style.css. */
(function(){'use strict';
  var W=window,D=document,H=D.documentElement;
  if(W.ENC_EXTRAS)return;
  var SITE=null;/* build_cloudflare.py writes the download sizes here in the folder that is uploaded */
  var WEB=/^https?:$/.test(location.protocol)&&!W.ENC_SINGLE,DL=WEB||!!SITE&&!W.ENC_SINGLE,rm=W.matchMedia&&W.matchMedia('(prefers-reduced-motion: reduce)');
  function q(s,r){return(r||D).querySelector(s);}
  function qa(s,r){return[].slice.call((r||D).querySelectorAll(s));}
  function el(t,a,h){var e=D.createElement(t),k;for(k in a||{})e.setAttribute(k,a[k]);if(h!=null)e.innerHTML=h;return e;}
  function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){}return null;}
  function ss(k,v){try{if(v===undefined)return sessionStorage.getItem(k);if(v===null)sessionStorage.removeItem(k);else sessionStorage.setItem(k,v);}catch(e){}return null;}
  function root(){return D.body.getAttribute('data-root')||'';}
  function mb(n){return Math.max(1,Math.round(n/1048576));}
  function visible(e){if(!e||!e.isConnected)return false;var r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>4&&r.height>4&&c.visibility!=='hidden'&&c.display!=='none';}
  function trap(e,box){if(e.key!=='Tab')return;var f=qa('a[href],button:not([disabled])',box).filter(visible);if(!f.length)return;var a=f[0],z=f[f.length-1];
    if(e.shiftKey&&(D.activeElement===a||!box.contains(D.activeElement))){e.preventDefault();z.focus();}else if(!e.shiftKey&&(D.activeElement===z||!box.contains(D.activeElement))){e.preventDefault();a.focus();}}
  function say(msg){var t=el('div',{'class':'toast',role:'status'});t.textContent=msg;D.body.appendChild(t);setTimeout(function(){t.remove();},4200);}
  var ICO={
    dl:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12"/><path d="m7 11 5 5 5-5"/><path d="M4 20h16"/></svg>',
    zip:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M12 9v2M12 13v2M12 17v1"/></svg>',
    html:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="m10 12-2 2.5 2 2.5M14 12l2 2.5-2 2.5"/></svg>',
    tour:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/></svg>'};

  /* ---------- download ---------- */
  var info=SITE,job=null,dlg=null,back=null;
  function getInfo(){if(info)return Promise.resolve(info);return fetch(root()+'assets/download/info.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error('info '+r.status);return r.json();}).then(function(j){return info=j;});}
  function part(url,size,sig,tick){var tries=0;function go(){return fetch(url,{signal:sig}).then(function(r){
      if(r.status!==200)throw new Error('part '+r.status);if(!r.body||!r.body.getReader)return r.blob().then(function(b){tick(b.size);return b;});
      var rd=r.body.getReader(),out=[],n=0;function next(){return rd.read().then(function(x){if(x.done)return new Blob(out);out.push(x.value);n+=x.value.length;tick(x.value.length);return next();});}
      return next().catch(function(e){tick(-n);throw e;});
    }).then(function(b){if(b.size!==size){tick(-b.size);throw new Error('size');}return b;}).catch(function(e){if(sig.aborted||++tries>3)throw e;return new Promise(function(k){setTimeout(k,900*tries);}).then(go);});}
    return go();}
  function start(kind){if(job&&job.run)return;var it=info[kind],ac=new AbortController(),j=job={kind:kind,run:true,got:0,size:it.size,ac:ac,step:'load'};
    var base=root()+'assets/download/',out=new Array(it.parts.length),i=0;
    function worker(){if(i>=it.parts.length)return Promise.resolve();var k=i++,p=it.parts[k];return part(base+p.f,p.size,ac.signal,function(n){j.got+=n;paint();}).then(function(b){out[k]=b;return worker();});}
    paint();
    Promise.all([worker(),worker()]).then(function(){var b=new Blob(out,{type:'application/zip'});if(!it.gzip)return b;j.step='open';paint();
      return new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).blob().then(function(x){return new Blob([x],{type:'text/html'});});
    }).then(function(b){if(job!==j)return;var u=URL.createObjectURL(b),a=el('a',{href:u,download:it.name});D.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u);},120000);
      j.run=false;j.step='done';paint();if(!dlg)say('اكتمل التحميل: '+it.name);
    }).catch(function(){if(job!==j)return;j.run=false;j.step='fail';ac.abort();paint();if(!dlg)say('توقف التحميل. افتح نافذة التحميل وحاول مرة أخرى.');});}
  function pct(){return job?Math.min(100,Math.max(0,Math.round(100*job.got/job.size))):0;}
  function paint(){var b=q('#encDlBtn');if(b){b.classList.toggle('busy',!!(job&&job.run));b.style.setProperty('--p',pct()+'%');}
    if(!dlg)return;var box=q('.dx-state',dlg);if(!box)return;var on=!!(job&&job.run);qa('[data-kind]',dlg).forEach(function(x){x.disabled=on;x.classList.toggle('on',!!job&&job.kind===x.getAttribute('data-kind'));});
    if(!job){box.innerHTML='';box.removeAttribute('data-k');return;}
    if(job.step==='load'||job.step==='open'){if(box.getAttribute('data-k')!=='run'){box.setAttribute('data-k','run');box.innerHTML='<div class="dx-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i></div><p class="dx-num" aria-live="off"></p><button type="button" class="btn sm" data-stop>إيقاف التحميل</button>';}
      q('.dx-bar',box).setAttribute('aria-valuenow',pct());q('.dx-bar i',box).style.width=pct()+'%';
      q('.dx-num',box).textContent=job.step==='open'?'اكتمل التنزيل، ويجري تجهيز الملف…':pct()+'% — '+mb(job.got)+' من '+mb(job.size)+' ميجابايت. يمكنك إغلاق هذه النافذة ومتابعة القراءة.';return;}
    box.setAttribute('data-k',job.step);
    if(job.step==='done')box.innerHTML='<p class="dx-ok"><b>اكتمل التحميل.</b> '+(job.kind==='zip'?'فُكّ ضغط الملف، ثم افتح <bdi dir="ltr">index.html</bdi> من داخل المجلد.':'افتح الملف بالنقر المزدوج. قد يحتاج إلى ثوانٍ قليلة في كل مرة تفتحه، لأنه يحمل الموسوعة كلها.')+'</p>';
    else box.innerHTML='<p class="dx-bad"><b>توقف التحميل.</b> تأكد من اتصالك بالإنترنت، ثم اضغط على الاختيار مرة أخرى.</p>';}
  function closeDl(){if(!dlg)return;dlg.remove();dlg=null;if(back&&back.isConnected)back.focus();}
  function openDl(){if(!DL||dlg)return;back=D.activeElement;dlg=el('div',{'class':'overlay dx',role:'dialog','aria-modal':'true','aria-labelledby':'dxH'});
    dlg.innerHTML='<div class="dx-box"><button type="button" class="dx-x" data-close aria-label="إغلاق">×</button><h2 id="dxH">تحميل الموسوعة</h2><p class="dx-lede">اقرأ الموسوعة كاملة على جهازك بلا إنترنت: الدروس والأكواد والصور والبحث والثيمات. اختر الشكل الذي يناسبك.</p><div class="dx-cards"><p class="dx-wait">جارٍ قراءة أحجام الملفات…</p></div><div class="dx-state" aria-live="polite"></div></div>';
    D.body.appendChild(dlg);q('[data-close]',dlg).focus();
    dlg.addEventListener('click',function(e){if(e.target===dlg||e.target.closest('[data-close]'))return closeDl();var b=e.target.closest('[data-kind]');if(b)return start(b.getAttribute('data-kind'));if(e.target.closest('[data-stop]')&&job){var j=job;job=null;j.ac.abort();paint();q('[data-kind]',dlg).focus();}});
    dlg.addEventListener('keydown',function(e){if(e.key==='Escape'){e.stopPropagation();closeDl();}else trap(e,dlg);});
    getInfo().then(function(j){if(!dlg)return;var gz=!!W.DecompressionStream;
      function card(k,t,s,l){var off=!WEB||k==='html'&&j.html.gzip&&!gz;return '<div class="dx-card">'+'<span class="dx-ic">'+ICO[k]+'</span><h3>'+t+'</h3><p>'+s+'</p><ul>'+l.map(function(x){return'<li>'+x+'</li>';}).join('')+'</ul><button type="button" class="btn primary" '+(off?'disabled':'data-kind="'+k+'"')+'>'+(off&&WEB?'متصفحك لا يدعم هذا الاختيار':'تحميل · '+mb(j[k].size)+' ميجابايت')+'</button></div>';}
      if(!WEB)q('.dx-state',dlg).innerHTML='<p class="dx-ok"><b>أنت تفتح نسخة الموقع من جهازك.</b> يعمل التحميل بعد رفع الموقع على الإنترنت وفتحه من رابطه.</p>';
      q('.dx-cards',dlg).innerHTML=card('html','ملف <bdi dir="ltr">HTML</bdi> واحد','الموسوعة كلها في ملف واحد.',['لا يحتاج إلى فك ضغط','سهل النقل على فلاشة أو إرساله','حجمه على جهازك نحو '+mb(j.html.raw)+' ميجابايت','الأنسب للكمبيوتر'])+card('zip','ملف <bdi dir="ltr">ZIP</bdi>','مجلد فيه كل الصفحات والصور كملفات منفصلة.',['يفتح أسرع بعد فك الضغط','الأنسب للقراءة اليومية الطويلة','حجمه بعد الفك نحو '+mb(j.zip.raw)+' ميجابايت','ابدأ من index.html']);paint();
    }).catch(function(){if(dlg)q('.dx-cards',dlg).innerHTML='<p class="dx-bad">ملفات التحميل غير متاحة الآن. حاول مرة أخرى بعد قليل.</p>';});}

  /* ---------- guided tour ---------- */
  var LESSON='01-CS-and-Programming/01-Data-Structures-and-Algorithms--t02.html',small=function(){return innerWidth<900;};
  var S=[
    {p:'home',t:'أهلًا بك في الموسوعة',x:'هذه موسوعة عربية تأخذك من أساسيات الحاسوب حتى بناء منتج <bdi dir="ltr">AI</bdi> كامل: 17 مجالًا و192 درسًا. سأريك أين تجد كل شيء في ثلاثة أجزاء: الصفحة الرئيسية، ثم خريطة الطريق، ثم الدرس من الداخل. ويمكنك أن تتخطى أي جزء، أو الجولة كلها، من الأزرار التي تحت كل خطوة.'},
    {p:'home',s:'.lx-cta [data-lx-next]',t:'ابدأ من هنا',x:'إذا كنت مبتدئًا فاضغط هذا الزر، وسيفتح لك أول درس. وعندما تعود لاحقًا سيأخذك الزر نفسه إلى الدرس التالي لآخر ما أنهيته.'},
    {p:'home',s:'[data-galaxy]',t:'خريطة المجالات',x:'كل كوكب مجال، وكل نجمة حوله درس. اضغط على أي كوكب لتدخل مجاله. وكلما أنهيت درسًا أضاءت نجمته، فترى تقدّمك بعينك.'},
    {p:'home',s:function(){return small()?q('#navBtn'):q('#sidebar');},t:'فهرس المنهج',x:function(){return small()?'هذا الزر يفتح الفهرس: كل المجالات، وداخل كل مجال دروسه، وداخل كل درس موضوعاته.':'هنا كل المجالات بالترتيب. اضغط على مجال لتظهر دروسه، ثم على درس لتظهر موضوعاته. والمجالات الأولى أساس لما بعدها.';}},
    {p:'home',s:'#searchBtn',t:'البحث',x:'تبحث عن كلمة مثل <bdi dir="ltr">JWT</bdi> أو «فهرس»؟ اكتبها هنا وستظهر لك الدروس التي تشرحها. ومن لوحة المفاتيح: <kbd>Ctrl</kbd> + <kbd>K</kbd>.'},
    {p:'home',s:'#progressChip',bar:1,t:'نسبة تقدّمك',x:'يعرض هذا الرقم ما أنهيته من الموسوعة كلها. تقدّمك محفوظ على جهازك فقط، ولا تحتاج إلى حساب.'},
    {p:'home',s:'#settingsBtn',t:'إعدادات القراءة',x:'من هنا تكبّر الخط، وتزيد سُمكه، وتوسّع عمود القراءة، وتغيّر الألوان. ومن هنا أيضًا تصدّر تقدّمك لتنقله إلى جهاز آخر.'},
    {p:'home',s:'#themeBtn',t:'شكل الموسوعة',x:'كل ضغطة تنقلك إلى ثيم جديد: داكن، وفاتح، وبني، وليلي، وأندلس، وأسود. اختر ما يريح عينك، وسيُحفظ اختيارك.'},
    {p:'home',s:function(){var b=q('#encDlBtn');return visible(b)?b:q('.lx-cta [data-enc-dl]');},web:1,t:'تحميل الموسوعة',x:'تريد القراءة بلا إنترنت؟ حمّل الموسوعة كاملة من هنا، إما في ملف <bdi dir="ltr">HTML</bdi> واحد وإما في ملف <bdi dir="ltr">ZIP</bdi>.'},
    {p:'home',s:'#rmBtn',t:'خريطة الطريق',x:'بقي أهم زر: إذا كنت لا تعرف ماذا تدرس أولًا، فهذه الصفحة تجيبك. اضغط «التالي» لندخلها، وسأشرح لك كيف تمشي فيها.'},
    {p:'road',s:'.rd-now',t:'خطوتك الآن',x:'ابدأ من هذا الصندوق دائمًا. يعرض الخطوة التي عليك الآن، وزره يفتح لك درسها. وكلما أنهيت خطوة انتقل وحده إلى التي بعدها.'},
    {p:'road',s:'.rd-map',t:'الطريق كله في صورة',x:'كل دائرة مرحلة، وعددها 11، ومعها زمنها. امشِ من 1 إلى 11 بالترتيب؛ لأن كل مرحلة تحتاج إلى ما قبلها. دائرة + فرع اختياري للواجهات. اضغط على أي دائرة لتصل إلى مرحلتها.'},
    {p:'road',s:'.rd-goals',t:'القرار الأول: ما هدفك؟',x:'اختر هدفًا، فتظهر لك الخطوات التي تحتاجها فقط:<ul class="tr-if"><li><b>لم تقرر بعد؟</b> اترك «الرحلة كاملة».</li><li><b>تريد الخوادم والـ <bdi dir="ltr">APIs</bdi>؟</b> <bdi dir="ltr">Backend Engineer</bdi>.</li><li><b>تريد تطبيقات فوق <bdi dir="ltr">ChatGPT</bdi> وأمثاله؟</b> <bdi dir="ltr">AI Product Engineer</bdi>.</li><li><b>تريد تدريب النماذج؟</b> <bdi dir="ltr">Applied ML Engineer</bdi>.</li></ul>ويمكنك تغيير اختيارك في أي وقت.'},
    {p:'road',s:'.rd-pace',t:'القرار الثاني: كم ساعة في الأسبوع؟',x:'اختر رقمًا تقدر عليه فعلًا، وستحسب لك الصفحة متى تنتهي. إذا كنت محتارًا فابدأ بـ 5 ساعات. القليل المنتظم أفضل من الكثير المتقطع.'},
    {p:'road',s:'.rd-how',t:'كل خطوة تمشي هكذا',x:'أربعة أفعال تتكرر من أول الطريق إلى آخره: <b>ادرس</b> الدروس، ثم <b>طبّق</b> المشروع الصغير وحدك، ثم <b>اختبر نفسك</b> بالسؤال، ثم <b>انتقل</b> إلى الخطوة التالية.'},
    {p:'road',s:'.rd-stage .rd-sh',t:'المرحلة',x:'كل مرحلة تبدأ بعنوان يقول ماذا ستتعلم. وتحته «لماذا هنا؟»، ثم عدد الخطوات والدروس والساعات، وشريط يمتلئ كلما تقدمت.'},
    {p:'road',s:function(){var d=qa('.rd-step').filter(visible)[0];if(d)d.open=true;return d;},t:'الخطوة من الداخل',x:'اضغط على الخطوة لتفتحها. ستجد فيها بالترتيب: الدروس، ثم نصيحة، ثم مشروعًا صغيرًا مع شرط نجاحه، ثم سؤالًا تجيب عنه بكلامك.'},
    {p:'road',s:'.rd-gate ul',t:'القرار الثالث: هل أنتقل إلى المرحلة التالية؟',x:'في آخر كل مرحلة مشروع كبير وقائمة «أنت جاهز للانتقال إذا». اقرأها بندًا بندًا:<ul class="tr-if"><li><b>كل البنود تحققت؟</b> علّم المشروع كمنجَز وانتقل.</li><li><b>بند واحد ناقص؟</b> أكمله أولًا، ثم انتقل.</li><li><b>لا تستطيع المشروع وحدك؟</b> ارجع إلى الدرس المكتوب تحت القائمة، ثم أعد المحاولة.</li></ul>'},
    {p:'road',s:'#short .rd-routes',t:'وقتك ضيق؟',x:'هنا مساران مختصران لمن عنده أساس في البرمجة. اختر واحدًا فقط وادرس دروسه بالترتيب. إذا كنت مبتدئًا تمامًا فاتركهما الآن، وابدأ من المرحلة 1.'},
    {p:'road',s:'.rd-fix',t:'إذا تعثرت',x:'لم تفهم درسًا؟ تراكمت عليك الدروس؟ توقفت في مشروع؟ لكل مشكلة حل قصير هنا. ارجع إلى هذا الجزء كلما شعرت أنك واقف.'},
    {p:'lesson',s:'.topic-bar',t:'داخل الدرس',x:'والآن هذا درس حقيقي. كل درس مقسّم إلى موضوعات قصيرة، ويعرض هذا الشريط رقم الموضوع الذي تقرؤه، وينقلك بين الموضوعات بضغطة.'},
    {p:'lesson',s:'.copy-topic-btn',t:'اسأل الـ <bdi dir="ltr">AI</bdi>',x:'لم تفهم جزءًا؟ هذا الزر ينسخ الموضوع كله برومبتًا جاهزًا، فيه الشرح والأكواد والجداول والرسوم، ثم يعطيك الصور. الصقه في أي <bdi dir="ltr">AI</bdi> وسيشرحه لك من الصفر. ولكل قسم زر مثله بجانب عنوانه.'},
    {p:'lesson',s:'.uc .codebox',t:'الأكواد وشرحها',x:'كل مثال له عنوان وزر <bdi dir="ltr">Copy</bdi> لنسخه. وتحته النتيجة التي ستراها عند التشغيل، ثم الشرح خطوة بخطوة. لا يُشترط أن تعرف البرمجة قبل أن تبدأ.'},
    {p:'lesson',s:'figure.figure',t:'الرسوم والصور',x:'اضغط على أي صورة لتكبّرها، ثم تنقّل بين صور الصفحة بالأسهم. وتحت كل صورة شرحها، ومصدرها إن وُجد.'},
    {p:'lesson',s:'.t-btn',t:'سجّل ما أنهيته',x:'عندما تنهي قسمًا اضغط هذا الزر. هكذا تتحرك نسبة تقدّمك، وتعرف في المرة القادمة أين توقفت.'},
    {p:'lesson',s:function(){return q('.nat-dock');},t:'أدوات القراءة',x:'من هنا: وضع التركيز، ومحتويات الصفحة، وحركة الخلفية، وصوت الطبيعة، وسُمك الخط. ويمكنك إخفاؤها كلها بزر واحد.'},
    {p:'lesson',s:'.pager',t:'التالي والسابق',x:'في نهاية كل موضوع زرّان ينقلانك إلى التالي أو السابق. اتبع زر «التالي» وستمشي في المنهج بالترتيب.'},
    {p:'lesson',t:'أنت جاهز الآن',x:'عرفت كل ما تحتاج إليه. وإذا نسيت شيئًا فزر «جولة تعريفية» على جانب الصفحة يعيد هذه الجولة من أولها.',end:1}
  ];
  var cur=-1,lay=null,hole,card,raf=0,tgt=null,wasFocus=null,tok=0,last='';
  function steps(){return S.filter(function(s){return(!s.web||DL)&&(!s.bar||visible(q('#progressChip')));});}
  function onPage(p){return p==='road'?!!q('.rd-map'):p==='home'?!!q('[data-galaxy]')&&!q('.topic-bar'):!!q('.topic-bar')&&!!q('.uc .codebox');}
  function pick(s){var e=typeof s.s==='function'?s.s():s.s?qa(s.s).filter(visible)[0]:null;return visible(e)?e:null;}
  function build(){lay=el('div',{'class':'tr',role:'dialog','aria-modal':'true','aria-labelledby':'trH','aria-describedby':'trX'});hole=el('div',{'class':'tr-hole','aria-hidden':'true'});card=el('div',{'class':'tr-card'});lay.appendChild(hole);lay.appendChild(card);D.body.appendChild(lay);H.classList.add('tr-on');
    lay.addEventListener('click',function(e){var b=e.target.closest('[data-go]');if(!b)return;var g=b.getAttribute('data-go');if(g==='next')show(cur+1);else if(g==='prev')show(cur-1);else if(g==='part')show(nextPart(cur));else if(g==='again')begin();else if(g==='first'){finish(true);jump(root()+'index.html');}else finish(g==='end');});}
  function keys(e){if(!lay)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();finish(false);}else if(e.key==='ArrowLeft'){e.preventDefault();e.stopPropagation();if(cur<steps().length-1)show(cur+1);}else if(e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();if(cur>0)show(cur-1);}else trap(e,card);}
  function jump(url){var a=el('a',{href:url,style:'position:fixed;inset:auto 0 0 auto;width:1px;height:1px;opacity:0'});D.body.appendChild(a);a.click();setTimeout(function(){a.remove();},0);}
  var PART={home:'الصفحة الرئيسية',road:'خريطة الطريق',lesson:'داخل الدرس'};
  function nextPart(i){var L=steps(),p=L[i].p;while(i<L.length&&L[i].p===p)i++;return i<L.length?i:-1;}
  function draw(s,i,n){var last=!!s.end,np=nextPart(i);card.innerHTML='<div class="tr-top"><span class="tr-n">'+(i+1)+' من '+n+'</span><span class="tr-p">'+PART[s.p]+'</span></div><h2 id="trH">'+s.t+'</h2><p id="trX">'+(typeof s.x==='function'?s.x():s.x)+'</p><div class="tr-bar" aria-hidden="true"><i style="width:'+(100*(i+1)/n)+'%"></i></div><div class="tr-act">'+
      (i===0?'<button type="button" class="btn primary" data-go="next">ابدأ الجولة ←</button><button type="button" class="btn" data-go="skip">تخطّي، سأستكشف وحدي</button>':last?'<button type="button" class="btn primary" data-go="end">ابدأ القراءة</button><button type="button" class="btn" data-go="again">أعد الجولة من أولها</button>':'<button type="button" class="btn" data-go="prev">→ السابق</button><button type="button" class="btn primary" data-go="next">التالي ←</button>')+'</div>'+(i===0||last?'':'<div class="tr-sk">'+(np>0?'<button type="button" class="tr-skip" data-go="part">تخطّي إلى: '+PART[steps()[np].p]+'</button>':'')+'<button type="button" class="tr-skip" data-go="skip">تخطّي الجولة ✕</button></div>');}
  function place(){raf=0;if(!lay)return;var vw=H.clientWidth,vh=innerHeight,c=card.getBoundingClientRect(),cw=card.offsetWidth,ch=card.offsetHeight,x,y;
    if(tgt&&!tgt.isConnected)tgt=pick(steps()[cur]);
    lay.classList.toggle('mid',!tgt);if(!tgt){hole.style.opacity=0;hole.style.transform='translate('+vw/2+'px,'+vh/2+'px)';hole.style.width=hole.style.height='0px';x=(vw-cw)/2;y=(vh-ch)/2;}
    else{var r=tgt.getBoundingClientRect(),g=8,l=Math.max(6,r.left-g),t=Math.max(6,r.top-g),R=Math.min(vw-6,r.right+g),b=Math.min(vh-6,r.bottom+g);if(b<t+20){b=t+20;}
      hole.style.opacity=1;hole.style.transform='translate('+l+'px,'+t+'px)';hole.style.width=(R-l)+'px';hole.style.height=(b-t)+'px';
      var m=16;x=Math.min(vw-cw-12,Math.max(12,(l+R)/2-cw/2));
      if(b+m+ch<vh-8)y=b+m;else if(t-m-ch>8)y=t-m-ch;else if(l-m-cw>8){x=l-m-cw;y=Math.min(vh-ch-12,Math.max(12,(t+b)/2-ch/2));}else if(R+m+cw<vw-8){x=R+m;y=Math.min(vh-ch-12,Math.max(12,(t+b)/2-ch/2));}else{y=vh-ch-12;x=Math.max(12,Math.min(vw-cw-12,l+12));}}
    var k=Math.round(x)+','+Math.round(y);if(k!==last){last=k;card.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px)';}
    raf=requestAnimationFrame(place);}
  function reveal(e){var f=e;while(f&&f!==D.body){var p=getComputedStyle(f).position;if(p==='fixed'||p==='sticky'&&f.classList.contains('topbar'))return;f=f.parentElement;}
    if(W.ENC_SCROLL)W.ENC_SCROLL.stop();var r=e.getBoundingClientRect(),h=Math.min(r.height,innerHeight*.5),y=pageYOffset+r.top-Math.max(80,(innerHeight-h)/2-(small()?110:60));W.scrollTo({top:Math.max(0,y),behavior:'instant'});}
  function show(i){var L=steps(),s=L[i],my=++tok,dir=i<cur?-1:1;if(!s)return finish(true);if(!lay)build();lay.classList.add('wait');cur=i;ss('enc-tour',String(i));
    var t0=Date.now(),went=false;
    (function ready(){if(my!==tok||!lay)return;
      if(!onPage(s.p)){if(!went){went=true;jump(root()+(s.p==='home'?'index.html':s.p==='road'?'ROADMAP.html':LESSON));}if(Date.now()-t0<9000)return void setTimeout(ready,120);return finish(false);}
      var e=s.s?pick(s):null;if(s.s&&!e){if(Date.now()-t0<(went?4000:1200))return void setTimeout(ready,120);return show(i+dir);}
      tgt=e;if(e){reveal(e);if(went)setTimeout(function(){if(my===tok&&tgt)reveal(tgt);},450);}else if(i===0)W.scrollTo({top:0,behavior:'instant'});
      draw(s,i,L.length);lay.classList.remove('wait');last='';if(!raf)raf=requestAnimationFrame(place);var f=q('.btn.primary',card);if(f)f.focus({preventScroll:true});
    })();}
  function begin(){wasFocus=D.activeElement;closeDl();cur=-1;var ov=q('.popover');if(ov)ov.remove();D.body.classList.remove('nav-open');btn.classList.remove('hint');show(0);}
  function finish(done){tok++;ls('enc-tour-v2','1');ss('enc-tour',null);if(raf)cancelAnimationFrame(raf);raf=0;tgt=null;cur=-1;if(lay){lay.remove();lay=null;}H.classList.remove('tr-on');
    if(!done)say('تخطّيت الجولة. تجدها في أي وقت في زر «جولة تعريفية» على جانب الصفحة.');btn.classList.add('hint');setTimeout(function(){btn.classList.remove('hint');},5200);if(wasFocus&&wasFocus.isConnected&&wasFocus!==D.body)wasFocus.focus({preventScroll:true});}

  /* ---------- buttons ---------- */
  var btn=el('button',{type:'button',id:'encTourBtn','class':'tour-tab',title:'جولة تعريفية: شرح سريع لكل ما في الموسوعة','aria-label':'ابدأ الجولة التعريفية من البداية'},ICO.tour+'<span>جولة تعريفية</span>');
  btn.addEventListener('click',begin);
  /* the download is written out on the side of every page, on phones too */
  var dtab=DL?el('button',{type:'button',id:'encDlTab','class':'tour-tab dl-tab','data-enc-dl':'','aria-haspopup':'dialog','aria-label':'تحميل الموسوعة',title:'تحميل الموسوعة كاملة'},ICO.dl+'<span>تحميل<i> الموسوعة</i></span>'):null;
  if(dtab)dtab.addEventListener('click',openDl);
  function put(){if(!btn.isConnected)D.body.appendChild(btn);if(dtab&&!dtab.isConnected)D.body.appendChild(dtab);
    var sl=q('#sideNav .side-links');if(sl&&!q('[data-enc-x]',sl)){var tb=el('button',{type:'button','class':'side-x','data-enc-x':'tour'},ICO.tour+'<span>جولة تعريفية</span>');tb.addEventListener('click',begin);sl.appendChild(tb);
      if(DL){var db=el('button',{type:'button','class':'side-x','data-enc-x':'dl','aria-haspopup':'dialog'},ICO.dl+'<span>تحميل الموسوعة</span>');db.addEventListener('click',function(){D.body.classList.remove('nav-open');openDl();});sl.appendChild(db);}else tb.classList.add('one');}
    var ct=q('.lx-cta');if(ct&&!q('[data-enc-tour]',ct)){var tc=el('button',{type:'button','class':'btn dl-cta','data-enc-tour':''},ICO.tour+'<span>جولة تعريفية</span>');tc.addEventListener('click',begin);ct.appendChild(tc);}
    if(!DL)return;
    var bar=q('.top-actions');if(bar&&!q('#encDlBtn')){var b=el('button',{type:'button',id:'encDlBtn','class':'iconbtn xdl','aria-label':'تحميل الموسوعة','aria-haspopup':'dialog',title:'تحميل الموسوعة كاملة'},ICO.dl+'<span>تحميل</span>');b.addEventListener('click',openDl);bar.insertBefore(b,q('#settingsBtn')||null);}
    var c=q('.lx-cta');if(c&&!q('[data-enc-dl]',c)){var d=el('button',{type:'button','class':'btn dl-cta','data-enc-dl':'','aria-haspopup':'dialog'},ICO.dl+'<span>تحميل الموسوعة</span>');d.addEventListener('click',openDl);c.appendChild(d);}}
  /* on phones the tab steps aside while reading down and returns on the way up */
  var ly=0;W.addEventListener('scroll',function(){var y=pageYOffset;if(Math.abs(y-ly)<24)return;var aw=y>ly&&y>300;btn.classList.toggle('away',aw);if(dtab)dtab.classList.toggle('away',aw);ly=y;},{passive:true});
  W.ENC_EXTRAS={download:DL?openDl:null,tour:begin};
  put();D.addEventListener('keydown',keys,true);
  var pg=q('.page');if(pg&&W.MutationObserver)new MutationObserver(put).observe(pg,{childList:true});
  var at=ss('enc-tour');if(at!==null&&/^\d+$/.test(at)&&steps()[+at]&&onPage(steps()[+at].p))show(+at);
  else if(ss('enc-tour',null),!ls('enc-tour-v2')&&onPage('home')&&!location.hash)setTimeout(function(){if(!lay&&onPage('home')&&!q('.overlay,.popover'))begin();},1400);
})();
