(function(){
  /* ---------- Portal local fallback (works on static hosting, no server) ---------- */
  var STORE_KEY='cm_portal_requests_v1';
  function readAll(){ try{ return JSON.parse(localStorage.getItem(STORE_KEY)||'[]')||[]; }catch(e){ return []; } }
  function writeAll(a){ try{ localStorage.setItem(STORE_KEY, JSON.stringify(a.slice(0,200))); }catch(e){} }
  function digits(s){ return String(s||'').replace(/\D/g,'').slice(-9); }
  function genCode(){ var y=new Date().getFullYear(); var n=Math.floor(1000+Math.random()*9000); return 'CM-'+y+'-'+n; }
  function apiLocal(payload){
    payload=payload||{};
    if(payload.action==='create'){
      var all=readAll();
      var code=genCode(); while(all.some(function(r){return r.code===code})) code=genCode();
      var now=new Date().toISOString();
      var req={ code:code, name:payload.name||'', phone:payload.phone||'', service:payload.service||'', budget:payload.budget||'', details:payload.details||'', status:'جديد', createdAt:now, updatedAt:now, history:[{status:'جديد', at:now, note:'وصلنا طلبك وسجلناه عندنا.'}] };
      all.unshift(req); writeAll(all);
      try{ localStorage.setItem('cm_last_portal_code', code); }catch(e){}
      return {ok:true, code:code, request:req};
    }
    if(payload.action==='get'){
      var code=String(payload.code||'').trim().toUpperCase();
      var list=readAll();
      var found=list.find(function(r){ return r.code===code && digits(r.phone)===digits(payload.phone); });
      if(!found) return {ok:false, error:'لم نجد الطلب. تأكد من كود الطلب ورقم الجوال.'};
      return {ok:true, request:found};
    }
    return {ok:false, error:'طلب غير معروف'};
  }
  var origFetch=window.fetch?window.fetch.bind(window):null;
  window.fetch=function(url,opts){
    try{
      var u=String(url||'');
      if(u.indexOf('/api/portal')>-1){
        var body={}; try{ body=JSON.parse((opts&&opts.body)||'{}'); }catch(e){}
        var res=apiLocal(body);
        return Promise.resolve({ ok: !!res.ok, status: res.ok?200:400, json: function(){ return Promise.resolve(res); } });
      }
    }catch(e){}
    if(origFetch) return origFetch(url,opts);
    return Promise.reject(new Error('fetch not available'));
  };
  /* Add WhatsApp send shortcut on portal success */
  document.addEventListener('DOMContentLoaded', function(){
    var box=document.getElementById('createSuccess');
    if(box){
      var obs=new MutationObserver(function(){
        if(box.hidden) return;
        if(document.getElementById('cmWaSend')) return;
        var codeEl=document.getElementById('createdCode');
        var a=document.createElement('a'); a.id='cmWaSend'; a.target='_blank'; a.rel='noopener';
        a.className='btn btn-ghost'; a.style.marginTop='8px'; a.style.display='inline-block';
        a.textContent='إرسال الطلب عبر واتساب للفريق';
        a.href='https://wa.me/967773201030?text='+encodeURIComponent('مرحباً Creative Media، هذا طلبي: '+(codeEl?codeEl.textContent:''));
        var actions=box.querySelector('.success-actions')||box; actions.appendChild(a);
      });
      obs.observe(box,{attributes:true,attributeFilter:['hidden']});
    }
  });

  /* ---------- Site basics ---------- */
  var header=document.getElementById('header');
  var menuBtn=document.getElementById('menuBtn');
  var navLinks=document.getElementById('navLinks');
  function onScroll(){ if(!header) return; if(window.scrollY>24) header.classList.add('scrolled'); else header.classList.remove('scrolled'); }
  onScroll(); window.addEventListener('scroll',onScroll,{passive:true});
  if(menuBtn&&navLinks){
    menuBtn.addEventListener('click',function(){ menuBtn.classList.toggle('open'); navLinks.classList.toggle('open'); document.body.classList.toggle('scroll-lock'); });
    navLinks.querySelectorAll('a').forEach(function(a){ a.addEventListener('click',function(){ menuBtn.classList.remove('open'); navLinks.classList.remove('open'); document.body.classList.remove('scroll-lock'); }); });
  }
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(entries){ entries.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }); },{threshold:0.12});
    document.querySelectorAll('.reveal').forEach(function(el,i){ el.style.transitionDelay=(i%3)*70+'ms'; io.observe(el); });
  }
  var glow=document.getElementById('cursorGlow');
  if(glow){ if(window.matchMedia('(pointer:fine)').matches){ window.addEventListener('mousemove',function(e){ glow.style.transform='translate('+e.clientX+'px,'+e.clientY+'px) translate(-50%,-50%)'; }); } else { glow.style.display='none'; } }
  var form=document.getElementById('quoteForm');
  if(form){
    form.addEventListener('submit',function(e){
      e.preventDefault();
      var name=document.getElementById('qName').value.trim();
      var service=document.getElementById('qService').value;
      var msg=document.getElementById('qMsg').value.trim();
      var text='مرحباً Creative Media،\nأنا: '+(name||'زائر')+'\nالخدمة المطلوبة: '+service+(msg?'\nتفاصيل المشروع: '+msg:'');
      window.open('https://wa.me/967773201030?text='+encodeURIComponent(text),'_blank');
    });
  }
  var deferred=null, ib=document.getElementById('installBtn');
  window.addEventListener('beforeinstallprompt',function(e){ e.preventDefault(); deferred=e; if(ib) ib.hidden=false; });
  if(ib) ib.addEventListener('click',function(){ if(deferred){ deferred.prompt(); deferred=null; ib.hidden=true; } });
  if('serviceWorker' in navigator){ window.addEventListener('load',function(){ navigator.serviceWorker.register('sw.js').catch(function(){}); }); }
  var page=document.body&&document.body.getAttribute('data-page');
  if(page){ var map={services:'services',work:'work',contact:'request',portal:'portal',packages:'services',about:'services'}; var active=map[page]||'home'; document.querySelectorAll('.mobile-app-nav a[data-mnav]').forEach(function(a){ a.classList.toggle('active',a.getAttribute('data-mnav')===active); }); }
})();
