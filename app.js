(function(){
  var header=document.getElementById('header');
  var menuBtn=document.getElementById('menuBtn');
  var navLinks=document.getElementById('navLinks');
  function onScroll(){ if(window.scrollY>24) header.classList.add('scrolled'); else header.classList.remove('scrolled'); }
  onScroll(); window.addEventListener('scroll',onScroll,{passive:true});
  if(menuBtn){
    menuBtn.addEventListener('click',function(){ menuBtn.classList.toggle('open'); navLinks.classList.toggle('open'); document.body.classList.toggle('scroll-lock'); });
    navLinks.querySelectorAll('a').forEach(function(a){ a.addEventListener('click',function(){ menuBtn.classList.remove('open'); navLinks.classList.remove('open'); document.body.classList.remove('scroll-lock'); }); });
  }
  var io=new IntersectionObserver(function(entries){ entries.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }); },{threshold:.12});
  document.querySelectorAll('.reveal').forEach(function(el,i){ el.style.transitionDelay=(i%3)*70+'ms'; io.observe(el); });
  var glow=document.getElementById('cursorGlow');
  if(glow && matchMedia('(pointer:fine)').matches){
    window.addEventListener('mousemove',function(e){ glow.style.transform='translate('+e.clientX+'px,'+e.clientY+'px) translate(-50%,-50%)'; });
  } else if(glow){ glow.style.display='none'; }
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
  document.querySelectorAll('a[href^="#"]').forEach(function(a){
    a.addEventListener('click',function(e){ var t=document.querySelector(a.getAttribute('href')); if(t){ e.preventDefault(); t.scrollIntoView({behavior:'smooth',block:'start'}); } });
  });
  var deferred=null, ib=document.getElementById('installBtn');
  window.addEventListener('beforeinstallprompt',function(e){ e.preventDefault(); deferred=e; if(ib) ib.hidden=false; });
  if(ib) ib.addEventListener('click',function(){ if(deferred){ deferred.prompt(); deferred=null; ib.hidden=true; } });
  if('serviceWorker' in navigator){ window.addEventListener('load',function(){ navigator.serviceWorker.register('sw.js').catch(function(){}); }); }
  var secs=['home','services','work','contact'];
  var mio=new IntersectionObserver(function(es){ es.forEach(function(en){ if(en.isIntersecting){ var id=en.target.id; document.querySelectorAll('.mobile-app-nav a[data-mnav]').forEach(function(a){ a.classList.toggle('active',a.getAttribute('data-mnav')===id); }); } }); },{rootMargin:'-40% 0px -50% 0px'});
  secs.forEach(function(id){ var el=document.getElementById(id); if(el) mio.observe(el); });

  // work archive filters
  var fbar=document.querySelector('.filter-bar');
  if(fbar){
    var fbtns=fbar.querySelectorAll('.filter-btn');
    var fcards=document.querySelectorAll('[data-cat]');
    fbtns.forEach(function(btn){
      btn.addEventListener('click',function(){
        var f=btn.getAttribute('data-filter');
        fbtns.forEach(function(b){ b.classList.toggle('active',b===btn); b.setAttribute('aria-pressed',b===btn?'true':'false'); });
        fcards.forEach(function(card){
          var cats=(card.getAttribute('data-cat')||'').split(/\s+/);
          var show=(f==='all'||cats.indexOf(f)>-1);
          card.hidden=!show;
          if(show && !card.classList.contains('in')) card.classList.add('in');
        });
      });
    });
  }
  var page=document.body&&document.body.getAttribute('data-page');
  if(page){ var map={services:'services',work:'work',contact:'request',portal:'portal',packages:'services',about:'services'}; var active=map[page]||'home'; document.querySelectorAll('.mobile-app-nav a[data-mnav]').forEach(function(a){a.classList.toggle('active',a.getAttribute('data-mnav')===active);}); }
})();