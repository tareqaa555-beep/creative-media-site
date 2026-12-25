(function(){
  var RULE='\n\n[قواعد إلزامية] لا تخترع أي معلومة: الاسم، العنوان، رقم الواتساب، الأسعار، آراء العملاء، العروض، الألوان، الصور، الأصناف. إذا نقص شيء اسأل سؤالًا قصيرًا أو ضع خانة [مثل هذا] ولا تخترع. ممنوع «مسودة للمراجعة» وممنوع «سيصلك لاحقًا» وممنوع «النسخة النهائية» لأي ملف لم يُنتج فعليًا. لو طلب العميل بوستر: سلّم كود SVG كامل في بلوك واحد فقط دون وعد لاحق. لو طلب فيديو أو أي ملف لا تستطيع إنتاجه: قل بصراحة «هذا سيناريو/تصور أولي، والفيديو نفسه يُنفَّذ بعد موافقتك» ولا تدّع أنه جاهز. لا تذكر «B أو C» إلا إذا عرضتها فعلًا. ممنوع أي عرض باقة أو سعر ترقية بعد الطلب.';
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
