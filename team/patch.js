(function(){
  function dl(blob,name){ var a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){URL.revokeObjectURL(a.href);},1500); }
  function renderSvg(el,txt){
    if(el.dataset.cmSvg) return; var m=txt.match(/<svg[\s\S]*?<\/svg>/i); if(!m) return; el.dataset.cmSvg='1';
    var svgText=m[0]; if(svgText.indexOf('xmlns')<0) svgText=svgText.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"');
    var wrap=document.createElement('div'); wrap.className='cm-poster'; wrap.style.cssText='margin:10px 0;padding:10px;border:1px solid #e5e0d5;border-radius:12px;background:#fff';
    var box=document.createElement('div'); box.style.cssText='max-width:100%;overflow:hidden'; box.innerHTML=svgText;
    var svg=box.querySelector('svg'); if(svg){ svg.style.maxWidth='100%'; svg.style.height='auto'; svg.removeAttribute('width'); svg.removeAttribute('height'); }
    wrap.appendChild(box);
    var bar=document.createElement('div'); bar.style.cssText='display:flex;gap:8px;margin-top:8px;flex-wrap:wrap';
    var bpng=document.createElement('button'); bpng.type='button'; bpng.className='msg-action'; bpng.textContent='تحميل PNG';
    bpng.onclick=function(){ var img=new Image(); var url=URL.createObjectURL(new Blob([svgText],{type:'image/svg+xml;charset=utf-8'})); img.onload=function(){ var c=document.createElement('canvas'); c.width=1080; c.height=1080; var ctx=c.getContext('2d'); ctx.fillStyle='#fff'; ctx.fillRect(0,0,1080,1080); ctx.drawImage(img,0,0,1080,1080); c.toBlob(function(b){ dl(b,'poster.png'); },'image/png'); URL.revokeObjectURL(url); }; img.onerror=function(){ alert('تعذر تحويل البوستر، استخدم SVG'); }; img.src=url; };
    var bsvg=document.createElement('button'); bsvg.type='button'; bsvg.className='msg-action'; bsvg.textContent='تحميل SVG'; bsvg.onclick=function(){ dl(new Blob([svgText],{type:'image/svg+xml;charset=utf-8'}),'poster.svg'); };
    bar.appendChild(bpng); bar.appendChild(bsvg); wrap.appendChild(bar);
    var code=el.querySelector('pre'); if(code){ code.parentNode.insertBefore(wrap,code); code.style.display='none'; } else el.appendChild(wrap);
  }
  function renderPage(el,txt){
    if(el.dataset.cmHtml) return; var m=txt.match(/<!doctype html[\s\S]*?<\/html>/i)||txt.match(/<html[\s\S]*?<\/html>/i); if(!m) return; el.dataset.cmHtml='1';
    var html=m[0];
    var wrap=document.createElement('div'); wrap.className='cm-page'; wrap.style.cssText='margin:10px 0;padding:10px;border:1px solid #e5e0d5;border-radius:12px;background:#fff';
    var fr=document.createElement('iframe'); fr.style.cssText='width:100%;height:420px;border:0;border-radius:8px;background:#fff'; fr.setAttribute('sandbox','allow-scripts allow-same-origin'); fr.srcdoc=html; wrap.appendChild(fr);
    var bar=document.createElement('div'); bar.style.cssText='display:flex;gap:8px;margin-top:8px;flex-wrap:wrap';
    var bdl=document.createElement('button'); bdl.type='button'; bdl.className='msg-action'; bdl.textContent='تحميل الصفحة HTML'; bdl.onclick=function(){ dl(new Blob([html],{type:'text/html;charset=utf-8'}),'page.html'); };
    var bop=document.createElement('button'); bop.type='button'; bop.className='msg-action'; bop.textContent='فتح في تبويب';
    bop.onclick=function(){ var w=window.open('','_blank'); if(w){ w.document.write(html); w.document.close(); } };
    bar.appendChild(bdl); bar.appendChild(bop); wrap.appendChild(bar);
    var code=el.querySelector('pre'); if(code){ code.parentNode.insertBefore(wrap,code); code.style.display='none'; } else el.appendChild(wrap);
  }
  function clean(){
    if(document.body && !document.body.classList.contains('client-mode')) document.body.classList.add('client-mode');
    document.querySelectorAll('#input').forEach(function(el){ if(el.value && el.value.indexOf('مرحباً')===0) el.value=''; });
    document.querySelectorAll('button, .msg-action, .chip').forEach(function(b){ var t=(b.textContent||'').trim(); if(t==='أرسل للعميل'||t==='رابط الموافقة'||t==='تحويل Word'||t==='لوحة الإدارة'||t==='الإدارة') b.style.display='none'; });
    document.querySelectorAll('#adminBtn, [data-approve], [data-whatsapp], [data-word], .rating-row').forEach(function(el){ el.style.display='none'; });
    document.querySelectorAll('.admin-bar, #stripLibraryBtn, #calendarBtn').forEach(function(el){ el.style.display='none'; });
    document.querySelectorAll('.bubble, .msg-body, .msg-text').forEach(function(el){
      if(el.dataset && el.dataset.cmLast===el.textContent.length) return; el.dataset.cmLast=el.textContent.length;
      var h=el.innerHTML; if(!h) return;
      var d=document.createElement('div'); d.innerHTML=h;
      d.querySelectorAll('*').forEach(function(n){ if(n.children.length===0){ var tx=n.textContent||''; if(tx.indexOf('اقتراح ترقية')>-1||tx.indexOf('اقتراح لك')>-1||tx.indexOf('باقة الحملة المتكاملة')>-1||tx.indexOf('تبدأ من 80')>-1||tx.indexOf('تبدأ من 250')>-1||tx.indexOf('تبدأ من 120')>-1||tx.indexOf('مسودة للمراجعة')>-1||tx.indexOf('جالس يصمم')>-1){ n.style.display='none'; } } });
      h=d.innerHTML;
      h=h.replace(/من أسبوع إلى 10 أيام عمل/g,'10 أيام عمل').replace(/10 إلى 14 يوم عمل/g,'10 أيام عمل').replace(/10 أيام عمل أم 14/g,'10 أيام عمل');
      el.innerHTML=h;
      var txt=el.textContent||'';
      if(txt.indexOf('<svg')>-1) renderSvg(el,txt);
      if(/<!doctype html|<html/i.test(txt) && txt.indexOf('</html>')>-1) renderPage(el,txt);
    });
  }
  var t; function schedule(){ clearTimeout(t); t=setTimeout(clean,150); }
  document.addEventListener('DOMContentLoaded',function(){ clean(); new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true}); setTimeout(clean,600); setTimeout(clean,1600); setTimeout(clean,3000); });
})();
