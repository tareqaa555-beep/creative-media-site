(function(){
  function clean(){
    if(document.body && !document.body.classList.contains('client-mode')) document.body.classList.add('client-mode');
    document.querySelectorAll('#input').forEach(function(el){ if(el.value && el.value.indexOf('مرحباً')===0) el.value=''; });
    document.querySelectorAll('button, .msg-action, .chip').forEach(function(b){
      var t=(b.textContent||'').trim();
      if(t==='أرسل للعميل'||t==='رابط الموافقة'||t==='تحويل Word'||t==='لوحة الإدارة'||t==='الإدارة') b.style.display='none';
    });
    document.querySelectorAll('#adminBtn, [data-approve], [data-whatsapp], [data-word], .rating-row').forEach(function(el){ el.style.display='none'; });
    document.querySelectorAll('.admin-bar, #stripLibraryBtn, #calendarBtn').forEach(function(el){ el.style.display='none'; });
    document.querySelectorAll('.bubble, .msg-body, .msg-text').forEach(function(el){
      if(el.dataset && el.dataset.cmClean2) return;
      var h=el.innerHTML; if(!h) return;
      if(h.indexOf('اقتراح ترقية')>-1 || h.indexOf('تبدأ من 80')>-1 || h.indexOf('تبدأ من 250')>-1){
        var d=document.createElement('div'); d.innerHTML=h;
        d.querySelectorAll('*').forEach(function(n){
          var tx=(n.textContent||'');
          if(n.children.length===0 && (tx.indexOf('اقتراح ترقية')>-1 || tx.indexOf('تبدأ من 80')>-1 || tx.indexOf('تبدأ من 250')>-1)){ n.style.display='none'; }
        });
        h=d.innerHTML;
      }
      h=h.replace(/[^<\n]*مسودة للمراجعة[^<\n]*/g,'');
      h=h.replace(/من أسبوع إلى 10 أيام عمل/g,'10 أيام عمل');
      h=h.replace(/10 إلى 14 يوم عمل/g,'10 أيام عمل');
      h=h.replace(/10 أيام عمل أم 14/g,'10 أيام عمل');
      h=h.replace(/اسمه «عسل تعز»|اسمه "عسل تعز"|باسم «عسل تعز»|باسم "عسل تعز"|«عسل تعز»/g,'محلك');
      h=h.replace(/شارع الرئيس/g,'عنوان المحل');
      el.innerHTML=h; el.dataset.cmClean2='1';
    });
    document.querySelectorAll('.staff-role').forEach(function(el){
      if((el.textContent||'').indexOf('موظفة الاستقبال والاستمارة')>-1) el.textContent='الاستقبال والاستمارة';
    });
  }
  var t; function schedule(){ clearTimeout(t); t=setTimeout(clean,100); }
  document.addEventListener('DOMContentLoaded',function(){ clean(); new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true}); setTimeout(clean,600); setTimeout(clean,1500); setTimeout(clean,3000); });
})();
