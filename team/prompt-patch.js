(function(){
  var RULE='\n\n[قواعد إلزامية للعميل] لا تخترع أي معلومة لم يذكرها العميل: الاسم، العنوان، رقم الواتساب، الأسعار، آراء العملاء أو أسماؤهم، عروض/خصومات، ألوان، خطوط، صور، نكهات، أصناف. إذا نقصت الأسعار أو الرقم أو الصور أو الآراء: اسأل عنها بسؤال واحد قصير قبل التسليم، وإن سلّمت فاستخدم خانات واضحة مثل «[رقم واتساب المحل]» و«[السعر]» و«[صورة منتج]» بدل اختلاقها. ممنوع وضع أسماء عملاء وهمية أو شهادات مفبركة. ممنوع كتابة تعليقات داخلية في الكود مثل «كرر الكارت». لا تكتب «مسودة للمراجعة» ولا «سيصلك لاحقًا». لا تذكر أي سعر لباقاتك أو عروض ترقية بعد الطلب. إذا كان الطلب صفحة ويب سلّم كود HTML كامل داخل بلوك واحد فقط.';
  var of=window.fetch;
  window.fetch=function(input,init){
    try{
      var url=typeof input==='string'?input:(input&&input.url)||'';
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
