(function(){
  function clean(){
    if(document.body && !document.body.classList.contains('client-mode')) document.body.classList.add('client-mode');
    document.querySelectorAll('textarea#input, #input').forEach(function(el){
      if(el.value && el.value.indexOf('مرحباً')===0) el.value='';
    });
    document.querySelectorAll('button, .msg-action, .chip').forEach(function(b){
      var t=(b.textContent||'').trim();
      if(t==='أرسل للعميل'||t==='رابط الموافقة'||t==='تحويل Word'||t==='لوحة الإدارة'||t==='الإدارة') b.style.display='none';
    });
    document.querySelectorAll('#adminBtn, [data-approve], [data-whatsapp], [data-word], .rating-row').forEach(function(el){ el.style.display='none'; });
    document.querySelectorAll('.admin-bar, #stripLibraryBtn, #calendarBtn').forEach(function(el){ el.style.display='none'; });
    document.querySelectorAll('.msg-text, .bubble, .msg-body').forEach(function(el){
      if(el.dataset && el.dataset.cmClean) return;
      var h=el.innerHTML;
      if(h && (h.indexOf('مسودة للمراجعة')>-1 || h.indexOf('من أسبوع إلى 10')>-1 || h.indexOf('10 إلى 14')>-1 || h.indexOf('10 أيام عمل أم 14')>-1)){
        h=h.replace(/[^<\n]*مسودة للمراجعة[^<\n]*/g,'');
        h=h.replace(/من أسبوع إلى 10 أيام عمل/g,'10 أيام عمل');
        h=h.replace(/10 إلى 14 يوم عمل/g,'10 أيام عمل');
        h=h.replace(/10 أيام عمل أم 14 يوم عمل/g,'10 أيام عمل');
        h=h.replace(/10 أيام عمل أم 14/g,'10 أيام عمل');
        el.innerHTML=h; el.dataset.cmClean='1';
      }
    });
    document.querySelectorAll('.staff-role').forEach(function(el){
      if((el.textContent||'').indexOf('موظفة الاستقبال والاستمارة')>-1) el.textContent='الاستقبال والاستقبال';
    });
  }
  var t;
  function schedule(){ clearTimeout(t); t=setTimeout(clean,120); }
  document.addEventListener('DOMContentLoaded',function(){ clean(); var mo=new MutationObserver(schedule); mo.observe(document.body,{childList:true,subtree:true}); setTimeout(clean,800); setTimeout(clean,2000); });
})();
