(function(){
  var STAGES=['جديد','قيد المراجعة','عرض سعر','قيد التنفيذ','مراجعة','مكتمل'];
  var STAGE_LABELS={'جديد':'استلام الطلب','قيد المراجعة':'مراجعة الطلب','عرض سعر':'عرض السعر','قيد التنفيذ':'التنفيذ','مراجعة':'مراجعة العميل','مكتمل':'التسليم'};
  var STATUS_CLASS={'جديد':'status-new','قيد المراجعة':'status-review','عرض سعر':'status-quote','قيد التنفيذ':'status-progress','مراجعة':'status-revision','مكتمل':'status-done'};
  var STAGE_INFO={
    'جديد':{desc:'وصلنا طلبك وسجلناه عندنا.',next:'نراجع الطلب ونتواصل معك لتأكيد التفاصيل.'},
    'قيد المراجعة':{desc:'نراجع طلبك ونحدد احتياج المشروع بدقة.',next:'نجهز عرض سعر واضح ونرسله لك.'},
    'عرض سعر':{desc:'عرض السعر جاهز وبانتظار موافقتك.',next:'نبدأ التنفيذ مباشرة بعد موافقتك على العرض.'},
    'قيد التنفيذ':{desc:'فريقنا شغال على مشروعك حالياً.',next:'نجهز النسخة الأولى ونرسلها لمراجعتك.'},
    'مراجعة':{desc:'النسخة الأولى جاهزة لمراجعتك.',next:'ننفذ ملاحظاتك ثم نسلمك المشروع النهائي.'},
    'مكتمل':{desc:'تم تسليم مشروعك بنجاح.',next:'نتمنى لك التوفيق، ونحن جاهزون لأي دعم لاحق.'}
  };
  var TRACK_KEY='cm_track_v1';
  function el(tag,cls,text){ var e=document.createElement(tag); if(cls) e.className=cls; if(text!==undefined&&text!==null) e.textContent=text; return e; }
  function showMsg(node,text,type){ node.textContent=text; node.className='portal-msg '+(type||'error'); node.hidden=false; }
  function hideMsg(node){ node.hidden=true; node.textContent=''; }
  function formatDate(iso){
    if(!iso) return '';
    var d=new Date(iso); if(isNaN(d.getTime())) return '';
    try{ return d.toLocaleString('ar-YE',{year:'numeric',month:'long',day:'numeric',hour:'2-digit',minute:'2-digit'}); }catch(e){ return d.toLocaleString(); }
  }
  function stageLabel(status){ return STAGE_LABELS[status]||status||'استلام الطلب'; }
  function statusBadge(status){ return el('span','status-badge '+(STATUS_CLASS[status]||'status-new'),stageLabel(status)); }
  function safeLink(h){ if(!h||typeof h.link!=='string') return ''; var s=h.link.trim(); return /^https?:\/\//i.test(s)?s:''; }

  async function api(payload){
    var res;
    try{
      res=await fetch('/api/portal',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
    }catch(e){ throw new Error('تعذر الاتصال بالخدمة. تحقق من الإنترنت وحاول مرة أخرى.'); }
    var j=null;
    try{ j=await res.json(); }catch(e){}
    if(!res.ok||!j||!j.ok) throw new Error((j&&j.error)||'حدث خطأ غير متوقع، حاول مرة أخرى.');
    return j;
  }

  function saveTrack(code,phone){
    try{ localStorage.setItem(TRACK_KEY,JSON.stringify({code:code,phone:phone})); }catch(e){}
    try{ sessionStorage.setItem('cm_last_code',code); sessionStorage.setItem('cm_last_phone',phone); }catch(e){}
  }
  function loadTrack(){
    try{ var raw=localStorage.getItem(TRACK_KEY); if(raw){ var o=JSON.parse(raw); if(o&&o.code&&o.phone) return o; } }catch(e){}
    try{ var c=sessionStorage.getItem('cm_last_code'),p=sessionStorage.getItem('cm_last_phone'); if(c&&p) return {code:c,phone:p}; }catch(e){}
    return null;
  }

  var tabs=document.querySelectorAll('.portal-tab');
  var panels={new:document.getElementById('panel-new'),track:document.getElementById('panel-track')};
  function setTab(name,updateUrl){
    if(!panels[name]) name='new';
    tabs.forEach(function(t){ var on=t.getAttribute('data-tab')===name; t.classList.toggle('active',on); t.setAttribute('aria-selected',on?'true':'false'); });
    Object.keys(panels).forEach(function(k){ panels[k].classList.toggle('active',k===name); });
    if(updateUrl){ try{ history.replaceState(null,'',name==='track'?'#track':location.pathname+location.search); }catch(e){} }
  }
  tabs.forEach(function(t){ t.addEventListener('click',function(){ setTab(t.getAttribute('data-tab'),true); }); });
  if(location.hash==='#track'||/[?&]tab=track/.test(location.search)) setTab('track',false);

  // Create request
  var projectForm=document.getElementById('projectForm');
  var formMsg=document.getElementById('formMsg');
  var submitBtn=document.getElementById('submitBtn');
  var createSuccess=document.getElementById('createSuccess');
  var createdCode=document.getElementById('createdCode');
  var lastTrack=null;
  projectForm.addEventListener('submit',async function(e){
    e.preventDefault();
    hideMsg(formMsg);
    if(!projectForm.checkValidity()){ projectForm.reportValidity(); return; }
    var phone=document.getElementById('pPhone').value.replace(/\D/g,'');
    if(phone.length<7||phone.length>15){ showMsg(formMsg,'يرجى كتابة رقم جوال صحيح.'); return; }
    var payload={
      action:'create',
      name:document.getElementById('pName').value.trim(),
      phone:document.getElementById('pPhone').value.trim(),
      service:document.getElementById('pService').value,
      budget:document.getElementById('pBudget').value,
      details:document.getElementById('pDetails').value.trim()
    };
    var old=submitBtn.innerHTML;
    submitBtn.disabled=true; submitBtn.innerHTML='جاري الإرسال...';
    try{
      var j=await api(payload);
      saveTrack(j.code,payload.phone);
      lastTrack={code:j.code,phone:payload.phone};
      createdCode.textContent=j.code;
      projectForm.reset();
      projectForm.hidden=true;
      createSuccess.hidden=false;
      document.getElementById('tCode').value=j.code;
      document.getElementById('tPhone').value=payload.phone;
    }catch(err){ showMsg(formMsg,err.message||'تعذر إرسال الطلب.'); }
    finally{ submitBtn.disabled=false; submitBtn.innerHTML=old; }
  });

  document.getElementById('copyCode').addEventListener('click',async function(){
    var btn=this, code=createdCode.textContent;
    try{ await navigator.clipboard.writeText(code); btn.textContent='تم النسخ ✓'; }
    catch(e){
      var ta=document.createElement('textarea'); ta.value=code; ta.style.position='fixed'; ta.style.opacity='0'; document.body.appendChild(ta); ta.select();
      try{ document.execCommand('copy'); btn.textContent='تم النسخ ✓'; }catch(_){ btn.textContent='انسخ الكود يدوياً'; }
      ta.remove();
    }
    setTimeout(function(){ btn.textContent='نسخ الكود'; },2200);
  });
  document.getElementById('goTrackBtn').addEventListener('click',function(){
    var code=lastTrack&&lastTrack.code?lastTrack.code:createdCode.textContent;
    var phone=lastTrack&&lastTrack.phone?lastTrack.phone:'';
    document.getElementById('tCode').value=code;
    if(phone) document.getElementById('tPhone').value=phone;
    setTab('track',true);
    trackByCode(code,phone,false);
    document.getElementById('trackResult').scrollIntoView({behavior:'smooth',block:'center'});
  });
  document.getElementById('newAnotherBtn').addEventListener('click',function(){
    createSuccess.hidden=true; projectForm.hidden=false; hideMsg(formMsg); projectForm.reset();
  });

  // Track request
  var trackForm=document.getElementById('trackForm');
  var trackMsg=document.getElementById('trackMsg');
  var trackBtn=document.getElementById('trackBtn');
  var trackResult=document.getElementById('trackResult');

  function addSummary(grid,label,value,full){
    var item=el('div','summary-item'+(full?' full':''));
    item.appendChild(el('small','',label));
    if(full){ var p=el('p','',value||'—'); item.appendChild(p); }
    else item.appendChild(el('b','',value||'—'));
    grid.appendChild(item);
  }

  function renderRequest(r){
    trackResult.textContent='';
    trackResult.hidden=false;

    var head=el('div','portal-track-head');
    head.appendChild(el('h3','','طلبك '+r.code));
    var tools=el('div','portal-track-tools');
    tools.appendChild(statusBadge(r.status));
    var refresh=el('button','track-refresh','تحديث الحالة');
    refresh.type='button';
    refresh.addEventListener('click',function(){
      if(lastTrack) trackByCode(lastTrack.code,lastTrack.phone,false);
    });
    tools.appendChild(refresh);
    head.appendChild(tools);
    trackResult.appendChild(head);

    var current=STAGES.indexOf(r.status); if(current<0) current=0;
    var steps=el('div','portal-steps');
    STAGES.forEach(function(st,i){
      var step=el('div','portal-step'+(i<current?' done':'')+(i===current?' current':''));
      if(i===current) step.setAttribute('aria-current','step');
      var dot=el('span','dot',i<current?'✓':String(i+1));
      step.appendChild(dot);
      step.appendChild(el('span','step-label',stageLabel(st)));
      steps.appendChild(step);
    });
    trackResult.appendChild(steps);

    var hist=r.history||[];
    var latest=hist.length?hist[hist.length-1]:null;
    var info=STAGE_INFO[r.status]||STAGE_INFO['جديد'];
    var nowCard=el('div','journey-now');
    var nowTop=el('div','journey-now-top');
    nowTop.appendChild(el('span','journey-kicker','المرحلة الحالية'));
    nowTop.appendChild(el('span','journey-count','المرحلة '+(current+1)+' من '+STAGES.length));
    nowCard.appendChild(nowTop);
    nowCard.appendChild(el('h4','',stageLabel(r.status)));
    var bar=el('div','journey-progress');
    var fill=el('span',''); fill.style.width=Math.round(((current+1)/STAGES.length)*100)+'%';
    bar.appendChild(fill);
    nowCard.appendChild(bar);
    nowCard.appendChild(el('p','journey-desc',info.desc));
    var nextRow=el('div','journey-next');
    nextRow.appendChild(el('b','','الخطوة الجاية'));
    nextRow.appendChild(el('span','',info.next));
    nowCard.appendChild(nextRow);
    if(latest&&latest.note){
      var noteBox=el('div','journey-note');
      noteBox.appendChild(el('small','','آخر تحديث من الفريق'));
      noteBox.appendChild(el('span','',latest.note));
      if(latest.at) noteBox.appendChild(el('time','',formatDate(latest.at)));
      nowCard.appendChild(noteBox);
    }
    trackResult.appendChild(nowCard);

    var grid=el('div','portal-summary');
    addSummary(grid,'الاسم',r.name);
    addSummary(grid,'الخدمة',r.service);
    if(r.budget) addSummary(grid,'الميزانية التقريبية',r.budget);
    addSummary(grid,'تاريخ تقديم الطلب',formatDate(r.createdAt));
    addSummary(grid,'آخر تحديث',formatDate(r.updatedAt));
    addSummary(grid,'تفاصيل المشروع',r.details,true);
    trackResult.appendChild(grid);

    if(hist.length){
      trackResult.appendChild(el('h4','history-title','سجل التحديثات'));
      var list=el('ul','history-list');
      hist.slice().reverse().forEach(function(h){
        var li=el('li','history-item');
        li.appendChild(el('b','',stageLabel(h.status)));
        li.appendChild(el('time','',formatDate(h.at)));
        if(h.note) li.appendChild(el('p','',h.note));
        var url=safeLink(h);
        if(url){
          var a=el('a','history-link','فتح المعاينة ↗');
          a.href=url; a.target='_blank'; a.rel='noopener noreferrer';
          li.appendChild(a);
        }
        list.appendChild(li);
      });
      trackResult.appendChild(list);
    }
  }

  async function trackByCode(code,phone,isAuto){
    hideMsg(trackMsg);
    if(!code||!phone){ if(!isAuto) showMsg(trackMsg,'يرجى إدخال كود الطلب ورقم الجوال.','error'); return; }
    var old=trackBtn.innerHTML;
    if(!isAuto){ trackBtn.disabled=true; trackBtn.innerHTML='جاري البحث...'; }
    try{
      var j=await api({action:'get',code:code,phone:phone});
      lastTrack={code:j.request.code,phone:phone};
      saveTrack(j.request.code,phone);
      renderRequest(j.request);
    }catch(err){
      if(!isAuto){
        trackResult.hidden=true; trackResult.textContent='';
        showMsg(trackMsg,err.message||'لم نجد الطلب.','error');
      }
    }finally{ if(!isAuto){ trackBtn.disabled=false; trackBtn.innerHTML=old; } }
  }

  trackForm.addEventListener('submit',function(e){
    e.preventDefault();
    hideMsg(trackMsg);
    if(!trackForm.checkValidity()){ trackForm.reportValidity(); return; }
    var code=document.getElementById('tCode').value.trim().toUpperCase();
    var phone=document.getElementById('tPhone').value.trim();
    trackByCode(code,phone,false);
  });

  var saved=loadTrack();
  if(saved){
    document.getElementById('tCode').value=saved.code;
    document.getElementById('tPhone').value=saved.phone;
    setTab('track',false);
    trackByCode(saved.code,saved.phone,true);
  }
})();
