(function(){
  function dl(blob,name){ var a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){URL.revokeObjectURL(a.href);},1500); }
  function fixWa(root){
    root.querySelectorAll('a[href*="wa.me/"]').forEach(function(a){ a.href=a.href.replace(/wa\.me\/(\d+)/, function(m,d){ if(d.indexOf('967')===0) return 'wa.me/'+d; if(d.length===9) return 'wa.me/967'+d; return 'wa.me/967'+d.replace(/^0/,''); }); });
  }
  function showPages(el){
    if(el.dataset.cmPg2) return; var txt=el.textContent||''; if(txt.length<200) return;
    if(!/<(!doctype\s+html|html)/i.test(txt)) return; var end=txt.toLowerCase().lastIndexOf('</html>'); if(end<0) return;
    var start=txt.search(/<(!doctype\s+html|html)/i); var html=txt.slice(start,end+7); el.dataset.cmPg2='1';
    var wrap=document.createElement('div'); wrap.style.cssText='margin:10px 0;padding:10px;border:1px solid #e5e0d5;border-radius:12px;background:#fff';
    var fr=document.createElement('iframe'); fr.style.cssText='width:100%;height:440px;border:0;border-radius:8px;background:#fff'; fr.setAttribute('sandbox','allow-scripts allow-same-origin'); fr.srcdoc=html; wrap.appendChild(fr);
    var bar=document.createElement('div'); bar.style.cssText='display:flex;gap:8px;margin-top:8px;flex-wrap:wrap';
    var b1=document.createElement('button'); b1.type='button'; b1.className='msg-action'; b1.textContent='تحميل الصفحة HTML'; b1.onclick=function(){ dl(new Blob([html],{type:'text/html;charset=utf-8'}),'page.html'); };
    var b2=document.createElement('button'); b2.type='button'; b2.className='msg-action'; b2.textContent='فتح في تبويب'; b2.onclick=function(){ var w=window.open('','_blank'); if(w){ w.document.write(html); w.document.close(); } };
    bar.appendChild(b1); bar.appendChild(b2); wrap.appendChild(bar);
    var code=el.querySelector('pre'); if(code){ code.parentNode.insertBefore(wrap,code); code.style.display='none'; } else el.appendChild(wrap);
  }
  function clean(){
    document.querySelectorAll('.bubble, .msg-body, .msg-text').forEach(function(el){
      if(el.dataset.cmP3===el.textContent.length) return; el.dataset.cmP3=el.textContent.length;
      var h=el.innerHTML;
      // strip placeholder images
      if(h.indexOf('<img')>-1){
        var d=document.createElement('div'); d.innerHTML=h; d.querySelectorAll('img').forEach(function(im){ var s=im.getAttribute('src')||''; if(/placeholder|placehold|picsum|via\.placeholder|dummyimage|lorem/i.test(s)||!s){ im.style.display='none'; } }); h=d.innerHTML; el.innerHTML=h;
      }
      // strip leftover promise/upsell lines anywhere
      var walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,null); var n; var kill=[];
      while(n=walker.nextNode()){ var v=n.nodeValue||''; if(v.indexOf('جالس يصمم')>-1||v.indexOf('اقتراح ترقية')>-1||v.indexOf('اقتراح لك')>-1||v.indexOf('باقة الحملة المتكاملة')>-1||/تبدأ من \d+ ألف/.test(v)||v.indexOf('مسودة للمراجعة')>-1){ kill.push(n); } }
      kill.forEach(function(x){ var p=x.parentNode; if(p) p.style.display='none'; });
      var h2=el.textContent||'';
      if(h2.indexOf('<')>-1){ showPages(el); }
      fixWa(el);
      el.querySelectorAll('[srcdoc]').forEach(function(f){ try{ fixWa(f.contentDocument||f.contentWindow.document); }catch(e){} });
    });
  }
  var t; function s(){ clearTimeout(t); t=setTimeout(clean,200); }
  document.addEventListener('DOMContentLoaded',function(){ clean(); new MutationObserver(s).observe(document.body,{childList:true,subtree:true}); setTimeout(clean,900); setTimeout(clean,2200); setTimeout(clean,4000); });
})();
