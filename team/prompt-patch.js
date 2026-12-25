(function(){
  var RULE='\n\n[قواعد إلزامية للعميل] لا تخترع تفاصيل لم يذكرها العميل: لا اسم المحل ولا العنوان ولا أرقام هواتف ولا حسابات ولا نسب خصم ولا ألوان ولا خطوط ولا نكهات أو أصناف ولا مقاسات. إذا نقص شيء اسأل عنه بسؤال واحد قصير قبل التصميم. لا تكتب «مسودة للمراجعة» ولا «سيصلك لاحقًا». لا تذكر أي سعر أو باقة ترقية مع طلب تصميم. سلّم التصميم ككود SVG كامل داخل الرسالة مباشرة.';
  var of=window.fetch;
  window.fetch=function(input,init){
    try{
      var url=typeof input==='string'?input:(input&&input.url)||'';
      if(init&&typeof init.body==='string' && (url.indexOf('groq.com')>-1||url.indexOf('generativelanguage')>-1||url.indexOf('openai')>-1||url.indexOf('dify.ai')>-1)){
        var b=JSON.parse(init.body);
        if(Array.isArray(b.messages)){
          var sys=b.messages.find(function(m){return m.role==='system';});
          if(sys){ sys.content=String(sys.content||'')+RULE; } else { b.messages.unshift({role:'system',content:RULE}); }
        } else if(typeof b.prompt==='string'){ b.prompt=b.prompt+RULE; }
        else if(Array.isArray(b.contents)){ b.contents.unshift({role:'user',parts:[{text:RULE}]}); }
        init=Object.assign({},init,{body:JSON.stringify(b)});
      }
    }catch(e){}
    return of.apply(this,arguments.length>1?[input,init]:[input]);
  };
})();
