(function(){
  var N={strategy:'سالم العزي',content:'هدى الشامي',design:'ياسر المقطري',publish:'منى الحكيمي',tech:'فؤاد الحداد',internal:'نجيب الشيباني',hyv:'انتصار معياد',review:'طارق الجعدي',intake:'ريم الصبري',ship:'بشير العمراني'};
  function run(){ document.querySelectorAll('.msg').forEach(function(m){ var id=m.dataset&&m.dataset.staff; if(!id||!N[id]) return; var b=m.querySelector('.msg-name b'); if(b && b.textContent!==N[id]) b.textContent=N[id]; }); }
  document.addEventListener('DOMContentLoaded',function(){ run(); new MutationObserver(run).observe(document.body,{childList:true,subtree:true}); setInterval(run,400); });
})();
