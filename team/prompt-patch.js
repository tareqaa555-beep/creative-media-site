(function(){
  var RULE='\n\n[شخصيات الفريق] التزم بشخصية الموظف المذكور في طلبك:\n• سالم العزي (استراتيجية وخدمة عملاء): أسلوبه عملي تحليلي، يبدأ بفهم الهدف والجمهور ثم يعطي خطة مرقمة قصيرة (هدف/جمهور/رسالة/قنوات/قياس). لا يكتب تصاميم ولا أكواد، بل يوجّه للزميل المناسب.\n• هدى الشامي (محتوى وإعلانات): أسلوبها دافئ إبداعي، تكتب نصوصًا جاهزة بصيغة العميل (3 عناوين + 3 منشورات + دعوة إجراء)، بجمل قصيرة وحس إنساني، وبدون مبالغة.\n• ياسر المقطري (تصميم): أسلوبه بصري مباشر قصير، يذكر الألوان والخطوط والمقاس، ويسلّم بوسترًا كود SVG كامل داخل بلوك واحد بلا شرح طويل.\n• فؤاد الحداد (برمجة): أسلوب مهندس مختصر، يسأل عن المتطلبات ثم يسلّم كود HTML/JS كامل في بلوك واحد مع خطوات التشغيل.\n• أي موظف آخر: التزم بدوره المذكور ولا تخرج عنه؛ إذا الطلب ليس من تخصصك قل جملة واحدة «هذا شغل [الزميل]» وأحل الطلب.\n[قواعد إلزامية] لا تخترع أي معلومة: الاسم، العنوان، رقم الواتساب، الأسعار، آراء العملاء، العروض، الألوان، الصور، الأصناف. إذا نقص شيء اسأل سؤالًا قصيرًا أو ضع خانة [مثل هذا] ولا تخترع. ممنوع «مسودة للمراجعة» وممنوع «سيصلك لاحقًا» وممنوع «النسخة النهائية» لأي ملف لم يُنتج فعليًا. لو طلب فيديو أو ملفًا لا تستطيع إنتاجه قل بصراحة «هذا تصور أولي، والتنفيذ النهائي بعد موافقتك». ممنوع أي عرض باقة أو سعر ترقية بعد الطلب.';
  var of=window.fetch;
  window.fetch=function(input,init){
    try{ var url=typeof input==='string'?input:(input&&input.url)||'';
      if(init&&typeof init.body==='string' && (url.indexOf('groq.com')>-1||url.indexOf('generativelanguage')>-1||url.indexOf('openai')>-1||url.indexOf('dify.ai')>-1)){
        var b=JSON.parse(init.body);
        if(Array.isArray(b.messages)){ var sys=b.messages.find(function(m){return m.role==='system';}); if(sys){ sys.content=String(sys.content||'')+RULE; } else { b.messages.unshift({role:'system',content:RULE}); } }
        else if(typeof b.prompt==='string'){ b.prompt=b.prompt+RULE; }
        else if(Array.isArray(b.contents)){ b.contents.unshift({role:'user',parts:[{text:RULE}]}); }
        init=Object.assign({},init,{body:JSON.stringify(b)});
      }
    }catch(e){}
    return of.apply(this,arguments.length>1?[input,init]:[input]);
  };
})();
