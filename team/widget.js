(function(){
  if (window.__cmTeamWidgetLoaded) return;
  window.__cmTeamWidgetLoaded = true;
  var script = document.currentScript || document.querySelector('script[src*="widget.js"]');
  var base = (script && script.getAttribute("data-team-url")) || (script && script.src ? script.src.replace(/widget\.js.*$/, "") : "./");
  if (base.slice(-1) !== "/") base += "/";
  var btn = document.createElement("button");
  btn.type = "button";
  btn.setAttribute("aria-label", "تواصل مع فريق Creative Media");
  btn.innerHTML = '<span style="font-size:20px;line-height:1">💬</span><span>فريق Creative Media</span>';
  btn.style.cssText = "position:fixed;bottom:18px;inset-inline-start:18px;z-index:2147483000;display:flex;align-items:center;gap:8px;border:none;border-radius:999px;padding:12px 17px;background:linear-gradient(135deg,#0b1c33,#1b3a66);color:#fff;font-family:'Tajawal','Segoe UI',Tahoma,sans-serif;font-size:13px;font-weight:700;cursor:pointer;box-shadow:0 10px 28px rgba(11,28,51,.35);direction:rtl";
  btn.onmouseenter = function(){ btn.style.transform = "translateY(-2px)"; };
  btn.onmouseleave = function(){ btn.style.transform = "none"; };
  document.body.appendChild(btn);

  var overlay = null;
  function open(){
    if (overlay) return;
    overlay = document.createElement("div");
    overlay.style.cssText = "position:fixed;inset:0;z-index:2147483001;background:rgba(8,16,28,.55);backdrop-filter:blur(3px);display:flex;align-items:flex-end;justify-content:center;direction:rtl";
    var box = document.createElement("div");
    box.style.cssText = "width:min(520px,100%);height:min(760px,92vh);background:#fff;border-radius:22px 22px 0 0;overflow:hidden;position:relative;box-shadow:0 -12px 40px rgba(0,0,0,.25)";
    var close = document.createElement("button");
    close.type = "button"; close.textContent = "×"; close.setAttribute("aria-label", "إغلاق");
    close.style.cssText = "position:absolute;top:10px;inset-inline-start:10px;z-index:2;width:34px;height:34px;border-radius:50%;border:1px solid #e8e1d5;background:#fff;color:#12243b;font-size:20px;line-height:1;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.1)";
    close.onclick = closeWidget;
    var ifr = document.createElement("iframe");
    ifr.src = base + "?widget=1";
    ifr.title = "فريق Creative Media";
    ifr.style.cssText = "width:100%;height:100%;border:none;display:block";
    box.appendChild(close); box.appendChild(ifr); overlay.appendChild(box);
    overlay.addEventListener("click", function(e){ if (e.target === overlay) closeWidget(); });
    document.body.appendChild(overlay);
    btn.style.display = "none";
  }
  function closeWidget(){
    if (!overlay) return;
    overlay.remove(); overlay = null; btn.style.display = "flex";
  }
  btn.addEventListener("click", open);
  window.addEventListener("message", function(e){
    if (e.data && e.data.type === "cm-team-close") closeWidget();
  });
})();
