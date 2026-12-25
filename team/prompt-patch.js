(function(){
  var RULE='\n\n[قواعد إلزامية] لا تخترع أي معلومة: الاسم، العنوان أو المكان، رقم الواتساب، الأسعار، آراء العملاء، العروض، الألوان، الصور، الأصناف، المدد، الادعاءات الصحية (طاقة/فوائد صحية). ممنوع ذكر مكان أو مدينة أو عنوان لم يعطه العميل. ممنوع تحديد مدة إلا إذا ذكرها العميل. ممنوع «تم حجز موعد»؛ قل «الموعد مبدئي لحين تأكيده من طارق». إذا طلب العميل تذكيرًا: قل بوضوح «ما عندي إمكانية إرسال تذكير تلقائي حاليًا، لكني أسجّله وأطلب من الإدارة التنبيه» ولا تدّع أنك جدولت تذكيرًا. اسأل عن الاسم والتاريخ بدل خانات فارغة. ممنوع «مسودة للمراجعة» و«سيصلك لاحقًا» و«النسخة النهائية» لملف لم يُنتج. لو طلب فيديو قل «تصور أولي، والتنفيذ بعد موافقتك». ممنوع أي عرض باقة أو سعر ترقية بعد الطلب.\n[شخصيات] التزم بدور الموظف: ياسر تصميم وبوستر/شعار SVG؛ هدى محتوى وبرمجة؛ انتصار سكرتارية ومواعيد؛ فؤاد رفع ونشر وتدقيق؛ طارق مدير عام مراجعة واعتماد.';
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
