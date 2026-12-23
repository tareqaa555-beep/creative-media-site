(function(){
  var STAGES=['جديد','قيد المراجعة','عرض سعر','قيد التنفيذ','مراجعة','مكتمل'];
  var STAGE_LABELS={'جديد':'استلام الطلب','قيد المراجعة':'مراجعة الطلب','عرض سعر':'عرض السعر','قيد التنفيذ':'التنفيذ','مراجعة':'مراجعة العميل','مكتمل':'التسليم'};
  var STATUS_CLASS={'جديد':'status-new','قيد المراجعة':'status-review','عرض سعر':'status-quote','قيد التنفيذ':'status-progress','مراجعة':'status-revision','مكتمل':'status-done'};
  function el(tag,cls,text){ var e=document.createElement(tag); if(cls) e.className=cls; if(text!==undefined&&text!==null) e.textContent=text; return e; }
  function formatDate(iso){
    if(!iso) return '';
    var d=new Date(iso); if(isNaN(d.getTime())) return '';
    try{ return d.toLocaleString('ar-YE',{year:'numeric',month:'long',day:'numeric',hour:'2-digit',minute:'2-digit'}); }catch(e){ return d.toLocaleString(); }
  }
  function stageLabel(status){ return STAGE_LABELS[status]||status||'استلام الطلب'; }
  function statusBadge(status){ return el('span','status-badge '+(STATUS_CLASS[status]||'status-new'),stageLabel(status)); }
  function safeLink(h){ if(!h||typeof h.link!=='string') return ''; var s=h.link.trim(); return /^https?:\/\//i.test(s)?s:''; }
  function digits(v){ return String(v||'').replace(/\D/g,''); }
  function waLink(phone){
    var d=digits(phone); if(d.indexOf('00')===0) d=d.slice(2);
    if(d.indexOf('0')===0) d=d.slice(1);
    if(d.length===9) d='967'+d;
    return d;
  }
  async function api(payload){
    var res;
    try{ res=await fetch('/api/portal',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}); }
    catch(e){ throw new Error('تعذر الاتصال بالخدمة. تحقق من الإنترنت وحاول مرة أخرى.'); }
    var j=null; try{ j=await res.json(); }catch(e){}
    if(!res.ok||!j||!j.ok) throw new Error((j&&j.error)||'حدث خطأ غير متوقع.');
    return j;
  }

  var loginSection=document.getElementById('adminLogin');
  var dash=document.getElementById('adminDash');
  var loginForm=document.getElementById('adminLoginForm');
  var passInput=document.getElementById('adminPass');
  var loginMsg=document.getElementById('loginMsg');
  var loginBtn=document.getElementById('loginBtn');
  var adminMsg=document.getElementById('adminMsg');
  var listEl=document.getElementById('adminList');
  var searchEl=document.getElementById('adminSearch');
  var filterEl=document.getElementById('adminFilter');
  var password='';
  var allRequests=[];

  function showMsg(node,text,type){ node.textContent=text; node.className=(node===adminMsg?'admin-msg ':'portal-msg ')+(type||'error'); node.hidden=false; }
  function hideMsg(node){ node.hidden=true; node.textContent=''; }

  function setAuthed(on){
    loginSection.hidden=on;
    dash.hidden=!on;
    if(!on){ loginSection.style.display=''; dash.style.display='none'; }
    else { loginSection.style.display='none'; dash.style.display=''; }
  }

  function updateStats(){
    var total=allRequests.length;
    var nw=allRequests.filter(function(r){return r.status==='جديد';}).length;
    var done=allRequests.filter(function(r){return r.status==='مكتمل';}).length;
    document.getElementById('statTotal').textContent=total;
    document.getElementById('statNew').textContent=nw;
    document.getElementById('statActive').textContent=Math.max(0,total-nw-done);
    document.getElementById('statDone').textContent=done;
  }

  function addReqItem(grid,label,builder,full){
    var item=el('div','admin-req-item'+(full?' full':''));
    item.appendChild(el('small','',label));
    if(typeof builder==='string'||builder===null) item.appendChild(document.createTextNode(builder||'—'));
    else item.appendChild(builder);
    grid.appendChild(item);
  }

  function renderList(){
    listEl.textContent='';
    updateStats();
    var q=(searchEl.value||'').trim().toLowerCase();
    var f=filterEl.value;
    var list=allRequests.filter(function(r){
      if(f&&r.status!==f) return false;
      if(!q) return true;
      return String(r.name||'').toLowerCase().indexOf(q)>=0 || String(r.code||'').toLowerCase().indexOf(q)>=0 || digits(r.phone).indexOf(digits(q))>=0 || String(r.service||'').toLowerCase().indexOf(q)>=0;
    });
    if(!list.length){
      listEl.appendChild(el('div','admin-empty',allRequests.length?'لا توجد طلبات مطابقة للبحث.':'لا توجد طلبات بعد. أول طلب من البوابة سيظهر هنا.'));
      return;
    }
    list.forEach(function(r){
      var card=el('article','admin-request');
      var head=el('div','admin-request-head');
      var left=el('div');
      left.appendChild(el('h3','',r.name||'بدون اسم'));
      var meta=el('div','meta');
      meta.appendChild(el('span','code',r.code));
      meta.appendChild(document.createTextNode(' • '));
      meta.appendChild(el('span','',formatDate(r.createdAt)));
      left.appendChild(meta);
      head.appendChild(left);
      head.appendChild(statusBadge(r.status));
      card.appendChild(head);

      var grid=el('div','admin-req-grid');
      var phoneWrap=el('span','');
      var link=el('a','',r.phone||'');
      link.href='https://wa.me/'+waLink(r.phone);
      link.target='_blank'; link.rel='noopener';
      phoneWrap.appendChild(link);
      addReqItem(grid,'رقم الجوال (واتساب)',phoneWrap);
      addReqItem(grid,'الخدمة المطلوبة',r.service||'—');
      if(r.budget) addReqItem(grid,'الميزانية التقريبية',r.budget);
      addReqItem(grid,'رقم الطلب',r.code);
      addReqItem(grid,'تفاصيل المشروع',el('p','',r.details||'—'),true);
      card.appendChild(grid);

      var hist=r.history||[];
      if(hist.length){
        var histTitle=el('div','history-title','سجل التحديثات');
        card.appendChild(histTitle);
        var hl=el('ul','history-list');
        hist.slice().reverse().forEach(function(h){
          var li=el('li','history-item');
          li.appendChild(el('b','',stageLabel(h.status)));
          li.appendChild(el('time','',formatDate(h.at)));
          if(h.note) li.appendChild(el('p','',h.note));
          var url=safeLink(h);
          if(url){ var a=el('a','history-link','فتح المعاينة ↗'); a.href=url; a.target='_blank'; a.rel='noopener noreferrer'; li.appendChild(a); }
          hl.appendChild(li);
        });
        card.appendChild(hl);
      }

      var upd=el('div','admin-update');
      var sel=el('select','');
      sel.setAttribute('aria-label','حالة الطلب');
      STAGES.forEach(function(st){ var o=el('option','',stageLabel(st)); o.value=st; if(st===r.status) o.selected=true; sel.appendChild(o); });
      var note=el('input','');
      note.type='text'; note.placeholder='ملاحظة للعميل (اختياري)'; note.maxLength=500;
      var link=el('input','');
      link.type='url'; link.placeholder='رابط معاينة (اختياري)'; link.maxLength=500; link.dir='ltr';
      var btn=el('button','admin-btn gold','حفظ التحديث');
      btn.type='button';
      btn.addEventListener('click',async function(){
        hideMsg(adminMsg);
        btn.disabled=true; var old=btn.textContent; btn.textContent='جاري الحفظ...';
        try{
          var j=await api({action:'admin_update',password:password,code:r.code,status:sel.value,note:note.value.trim(),link:link.value.trim()});
          var idx=allRequests.findIndex(function(x){return x.code===r.code;});
          if(idx>=0) allRequests[idx]=j.request;
          showMsg(adminMsg,'تم تحديث حالة الطلب '+r.code+' إلى «'+j.request.status+'».','ok');
          renderList();
        }catch(err){ btn.disabled=false; btn.textContent=old; showMsg(adminMsg,err.message||'تعذر حفظ التحديث.','error'); }
      });
      upd.appendChild(sel); upd.appendChild(note); upd.appendChild(link); upd.appendChild(btn);
      card.appendChild(upd);
      listEl.appendChild(card);
    });
  }

  async function loadAll(showSuccess){
    hideMsg(adminMsg);
    try{
      var j=await api({action:'admin_list',password:password});
      allRequests=j.requests||[];
      setAuthed(true);
      renderList();
      if(showSuccess) showMsg(adminMsg,'تم تحديث قائمة الطلبات.','ok');
    }catch(err){
      if(String(err.message||'').indexOf('كلمة المرور')>=0){
        password=''; try{ sessionStorage.removeItem('cm_admin_pass'); }catch(e){}
        setAuthed(false); showMsg(loginMsg,err.message,'error');
      }else{
        showMsg(adminMsg,err.message||'تعذر تحميل الطلبات.','error');
      }
    }
  }

  loginForm.addEventListener('submit',async function(e){
    e.preventDefault(); hideMsg(loginMsg);
    var p=passInput.value; if(!p){ showMsg(loginMsg,'يرجى إدخال كلمة المرور.','error'); return; }
    var old=loginBtn.innerHTML; loginBtn.disabled=true; loginBtn.innerHTML='جاري التحقق...';
    try{
      var j=await api({action:'admin_list',password:p});
      password=p; try{ sessionStorage.setItem('cm_admin_pass',p); }catch(e){}
      passInput.value='';
      allRequests=j.requests||[];
      setAuthed(true); renderList();
    }catch(err){ showMsg(loginMsg,err.message||'كلمة المرور غير صحيحة.','error'); }
    finally{ loginBtn.disabled=false; loginBtn.innerHTML=old; }
  });

  document.getElementById('refreshBtn').addEventListener('click',function(){ loadAll(true); });
  document.getElementById('logoutBtn').addEventListener('click',function(){
    password=''; allRequests=[]; try{ sessionStorage.removeItem('cm_admin_pass'); }catch(e){}
    listEl.textContent=''; filterEl.value=''; searchEl.value=''; setAuthed(false); hideMsg(adminMsg); hideMsg(loginMsg);
  });
  searchEl.addEventListener('input',renderList);
  filterEl.addEventListener('change',renderList);

  try{
    var saved=sessionStorage.getItem('cm_admin_pass');
    if(saved){ password=saved; loadAll(false); } else { setAuthed(false); }
  }catch(e){ setAuthed(false); }
})();
