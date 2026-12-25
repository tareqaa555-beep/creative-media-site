(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const read = (k, f) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : f; } catch (e) { return f; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { toast("تعذر الحفظ: المساحة ممتلئة"); return false; } };
  const fmtDate = (t) => { if (!t) return ""; try { return new Date(t).toLocaleDateString("ar-YE", { day: "numeric", month: "short", year: "numeric" }); } catch (e) { return ""; } };
  const num = (v) => Number(v || 0).toLocaleString("ar-YE");
  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2200); }

  const STAFF_DEFAULT = [
    { id: "design", name: "ياسر المقطري", role: "تصميم البوسترات والفيديو", short: "تصميم البوسترات والفيديو", color: "linear-gradient(135deg,#b98a2e,#d6a84a)", photo: "avatars/yasser.jpg" },
    { id: "content", name: "هدى الشامي", role: "البرمجة وتنفيذ المهام التقنية والمحتوى", short: "البرمجة والمحتوى", color: "linear-gradient(135deg,#8b4a5c,#c07f8f)", photo: "avatars/huda.jpg" },
    { id: "hyv", name: "انتصار معياد", role: "السكرتارية والمواعيد", short: "السكرتارية والمواعيد", color: "linear-gradient(135deg,#b98a2e,#6b4f1d)", photo: "" },
    { id: "tech", name: "فؤاد الحداد", role: "الرفع والنشر والتدقيق وتجربة العمل", short: "تنفيذ وتدقيق", color: "linear-gradient(135deg,#28457a,#5379bc)", photo: "avatars/fouad.jpg" },
    { id: "review", name: "طارق الجعدي", role: "المدير العام", short: "المدير العام", color: "linear-gradient(135deg,#3b2f2a,#7b6553)", photo: "avatars/tareq.jpg", direct: false, wa: "https://wa.me/967773201030" },
    { id: "strategy", name: "سالم العزي", role: "المدير الإبداعي للاستراتيجية وخدمة العملاء", short: "الاستراتيجية وخدمة العملاء", color: "linear-gradient(135deg,#12243b,#2f527c)", photo: "avatars/salim.jpg", hidden: true },
    { id: "publish", name: "منى الحكيمي", role: "مسؤولة النشر على المنصات", short: "نشر المحتوى على المنصات", color: "linear-gradient(135deg,#305c63,#57949d)", photo: "avatars/mona.jpg", hidden: true },
    { id: "internal", name: "نجيب الشيباني", role: "المساعد الداخلي للفريق", short: "المساعد الداخلي للفريق", color: "linear-gradient(135deg,#46613f,#7c9c70)", photo: "avatars/najib.jpg", hidden: true },
    { id: "intake", name: "ريم الصبري", role: "موظفة الاستقبال والاستمارة", short: "الاستقبال والاستمارة", color: "linear-gradient(135deg,#4e6b86,#91acc2)", photo: "avatars/reem.jpg", hidden: true },
    { id: "ship", name: "بشير العمراني", role: "تنفيذ الطلبات", short: "تنفيذ الطلبات", color: "linear-gradient(135deg,#12243b,#b98a2e)", photo: "../assets/logo-mark.png", hidden: true }
  ];
  const DEFAULT_TEMPLATES = [
    { id: "welcome", name: "ترحيب بعميل جديد", text: "مرحباً {name} 👋\nنحن من فريق Creative Media للتصميم والإعلام والحلول الذكية.\nسعداء بتواصلكم معنا، جاهزين نسمع فكرتكم ونجهز لكم العرض المناسب." },
    { id: "quote", name: "عرض سعر", text: "مرحباً {name}،\nشكراً لثقتكم بـ Creative Media.\nنرفق لكم عرض السعر للخدمة المطلوبة، ويشمل:\n• \n• \nالمدة: \nالسعر: تبدأ من ... ريال\nالعرض ساري لمدة 7 أيام. جاهزين لأي استفسار." },
    { id: "follow", name: "متابعة عميل", text: "مرحباً {name}،\nحبيت أتابع معكم بخصوص طلبكم السابق. هل تحب نكمل الترتيبات أو نرسل لكم العرض من جديد؟\nنحن جاهزين لخدمتكم." },
    { id: "delay", name: "اعتذار عن تأخير", text: "مرحباً {name}،\nنعتذر عن التأخير في تسليم طلبكم، ونشكر تفهمكم. العمل حالياً في المرحلة الأخيرة وسيصلكم خلال أقرب وقت ممكن.\nشكراً لصبركم." }
  ];
  const DEFAULT_SUGGESTIONS = [
    "أبي حملة إعلانية كاملة لمطعمي في صنعاء",
    "صمّم لي بوستر إعلان لمتجري",
    "اكتب لي 5 منشورات جاهزة لصفحتي",
    "أبي تطبيق جوال لمشروعي",
    "أحتاج هوية بصرية كاملة",
    "جهّز لي جدول نشر شهري",
    "أبي إعلاناً ممولاً يجيب عملاء",
    "وش تنصحني أسوي لإطلاق مشروعي؟"
  ];
  const SHIP_HOOK_URL = "https://tareq.ship.space/hooks/17fc2c47-82ae-4d55-9f8a-41006f9c762a/UEjHBWzVyDPhwsMPI9z1TRXokvP1yerz97tu56SwbjI";
  const ADMIN_CODE_KEY = "cm_team_admin_code";
  const ADMIN_OK_KEY = "cm_team_admin_ok";
  const SETTINGS_KEY = "cm_team_settings";

  /* ---------- Cloud sync (Telegraph JSON doc) ---------- */
  const SYNC = (window.TEAM_CONFIG || {}).sync || {};
  const SYNC_API = "https://api.telegra.ph/";
  const SYNC_LIMIT = 28000;
  let cloudDoc = null, cloudPulledAt = 0;
  async function cloudFetch() {
    if (!SYNC.path) return null;
    try {
      const r = await fetch(SYNC_API + "getPage/" + encodeURIComponent(SYNC.path) + "?return_content=true&t=" + Date.now(), { cache: "no-store" });
      const j = await r.json();
      if (!j || !j.ok) return null;
      const node = j.result && j.result.content && j.result.content[0];
      const kid = node && node.children && node.children[0];
      const txt = typeof kid === "string" ? kid : (kid && kid.value) || "";
      return JSON.parse(txt || "{}") || {};
    } catch (e) { return null; }
  }
  function cloudPrune(doc) {
    doc.clients = doc.clients || {};
    let s = JSON.stringify(doc), guard = 0;
    while (s.length > SYNC_LIMIT && guard++ < 40) {
      const keys = Object.keys(doc.clients);
      for (const k of keys) { const c = doc.clients[k]; (c.chats || []).forEach(ch => { if (ch.messages && ch.messages.length > 8) ch.messages = ch.messages.slice(-8); }); }
      s = JSON.stringify(doc); if (s.length <= SYNC_LIMIT) break;
      for (const k of keys) { const c = doc.clients[k]; (c.chats || []).forEach(ch => (ch.messages || []).forEach(m => { if (m.text && m.text.length > 300) m.text = m.text.slice(0, 300) + "…"; })); }
      s = JSON.stringify(doc); if (s.length <= SYNC_LIMIT) break;
      const arr = keys.map(k => doc.clients[k]).sort((a, b) => (a.updatedAt || 0) - (b.updatedAt || 0));
      if (arr.length > 1) delete doc.clients[arr[0].k]; else break;
      s = JSON.stringify(doc);
    }
    return doc;
  }
  async function cloudSave(doc) {
    if (!SYNC.path || !SYNC.token) return false;
    try {
      cloudPrune(doc);
      const content = JSON.stringify([{ tag: "pre", children: [JSON.stringify(doc)] }]);
      const form = new URLSearchParams({ access_token: SYNC.token, title: "CM Team Sync", content }).toString();
      const r = await fetch(SYNC_API + "editPage/" + encodeURIComponent(SYNC.path), { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: form });
      const j = await r.json();
      return !!(j && j.ok);
    } catch (e) { return false; }
  }
  function cloudRooms() {
    return Object.values((cloudDoc && cloudDoc.clients) || {}).filter(Boolean).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  }
  function cloudChats() {
    const out = [];
    cloudRooms().forEach(room => (room.chats || []).forEach(ch => out.push(Object.assign({}, ch, { id: "cloud:" + room.k + ":" + ch.id, client: ch.client || room.name || "", cloud: true }))));
    return out;
  }
  function cloudRatings() {
    const out = [];
    cloudRooms().forEach(room => (room.ratings || []).forEach(r => out.push(r)));
    return out;
  }
  async function refreshCloud(redraw) {
    if (!SYNC.path) return;
    const doc = await cloudFetch();
    if (!doc) return;
    cloudDoc = doc; cloudPulledAt = Date.now();
    if (!doc.cfg) setTimeout(pushCfg, 400);
    if (redraw) {
      const tab = document.querySelector("#tabs button.active") && document.querySelector("#tabs button.active").dataset.tab;
      if (tab === "content" || tab === "clients" || tab === "payments" || tab === "reports" || tab === "tasks") render(tab);
    }
  }
  async function pushCfg() {
    if (!SYNC.path || !SYNC.token) return;
    try {
      const doc = (await cloudFetch()) || { v: 1, clients: {} };
      doc.v = 1; doc.clients = doc.clients || {};
      doc.cfg = { staff: getStaff(), settings: getSettings(), at: Date.now() };
      doc.at = Date.now();
      await cloudSave(doc);
    } catch (e) {}
  }

  function getSettings() { return read(SETTINGS_KEY, {}) || {}; }
  function saveSettings(s) { write(SETTINGS_KEY, s); }
  function getStaff() {
    const saved = read("cm_team_staff", null);
    if (!Array.isArray(saved) || !saved.length) return STAFF_DEFAULT.map(s => ({ ...s, direct: s.direct !== false, hidden: !!s.hidden }));
    return STAFF_DEFAULT.map(d => {
      const o = saved.find(x => x && x.id === d.id) || {};
      const hid = o.hidden !== undefined ? !!o.hidden : !!d.hidden;
      const dir = o.direct !== undefined ? o.direct !== false : d.direct !== false;
      return { ...d, ...o, id: d.id, color: d.color, initial: String(o.name || d.name).trim().charAt(0) || d.name.charAt(0), direct: dir, hidden: hid };
    });
  }
  const staffById = () => Object.fromEntries(getStaff().map(s => [s.id, s]));
  function adminCode() { return (localStorage.getItem(ADMIN_CODE_KEY) || "1357").trim(); }

  function download(name, text, type) {
    const blob = new Blob([text], { type: type || "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  function openModal(title, html) { $("#modalTitle").textContent = title; $("#modalBody").innerHTML = html; $("#modal").classList.remove("hidden"); }
  function closeModal() { $("#modal").classList.add("hidden"); }

  function bindTabs() {
    document.querySelectorAll("#tabs button").forEach(b => b.addEventListener("click", () => render(b.dataset.tab)));
  }
  /* ---------- Gate ---------- */
  function initGate() {
    const gate = $("#gate");
    if (localStorage.getItem(ADMIN_OK_KEY) === "1") { gate.classList.remove("show"); $("#admin").classList.remove("hidden"); return true; }
    gate.classList.add("show");
    $("#gateForm").addEventListener("submit", (e) => {
      e.preventDefault();
      if ($("#gateInput").value.trim() === adminCode()) {
        localStorage.setItem(ADMIN_OK_KEY, "1");
        gate.classList.remove("show"); $("#admin").classList.remove("hidden");
        render("staff"); bindTabs();
      } else {
        $("#gateErr").textContent = "الكود غير صحيح";
        $("#gateInput").value = "";
      }
    });
    return false;
  }

  /* ---------- Staff ---------- */
  function renderStaff() {
    const staff = getStaff();
    const ratings = read("cm_team_ratings", []) || [];
    const chats = read("cm_team_chats", []) || [];
    const replyCount = {};
    chats.forEach(c => (c.messages || []).forEach(m => { if (m.role === "assistant" && m.staff) replyCount[m.staff] = (replyCount[m.staff] || 0) + 1; }));
    const ratingAgg = {};
    ratings.forEach(r => { const id = r.staffId; if (!id) return; if (!ratingAgg[id]) ratingAgg[id] = { n: 0, sum: 0 }; ratingAgg[id].n++; ratingAgg[id].sum += Number(r.rating || 0); });

    const cards = staff.map((s, i) => {
      const avg = ratingAgg[s.id] && ratingAgg[s.id].n ? (ratingAgg[s.id].sum / ratingAgg[s.id].n).toFixed(1) : "—";
      const avatar = s.photo ? `<img src="${esc(s.photo)}" alt="" onerror="this.remove()">` : esc(s.initial || s.name.charAt(0));
      return `<div class="card" data-staff-card="${esc(s.id)}">
        <div class="card-head">
          <span class="avatar-preview" style="background:${esc(s.color)}">${avatar}</span>
          <div><b>${esc(s.name)}</b><div><span>${esc(s.role)}</span></div></div>
          <span class="spacer"></span>
          <span class="badge ${s.hidden ? "off" : "on"}">${s.hidden ? "مخفي" : "ظاهر"}</span>
          <span class="badge">${replyCount[s.id] || 0} رد</span>
          <span class="badge">★ ${avg}</span>
        </div>
        <div class="grid">
          <label class="field">الاسم<input data-f="name" value="${esc(s.name)}"></label>
          <label class="field">الصفة<input data-f="role" value="${esc(s.role)}"></label>
          <label class="field">القدرات المختصرة<input data-f="short" value="${esc(s.short)}"></label>
          <label class="field">رابط الصورة<input data-f="photo" value="${esc(s.photo || "")}" placeholder="avatars/name.jpg أو رابط"></label>
        </div>
        <div class="row" style="margin-top:10px;align-items:center">
          <div class="checks">
            <label><input type="checkbox" data-f="direct" ${s.direct ? "checked" : ""}> تفعيل المحادثة المباشرة</label>
            <label><input type="checkbox" data-f="hidden" ${s.hidden ? "checked" : ""}> إخفاء الموظف من قائمة الفريق</label>
          </div>
          <div style="flex:0 0 auto"><button type="button" class="btn gold sm" data-save-staff="${esc(s.id)}">حفظ الموظف</button></div>
        </div>
      </div>`;
    }).join("");
    return `<div class="section-title"><div><h2>الموظفون</h2><p>عدّل الاسم والصفة والصورة والقدرات، وأوقف أي موظف أو المحادثة المباشرة. التغييرات تظهر في التطبيق فوراً.</p></div></div>${cards}`;
  }
  function wireStaff() {
    document.querySelectorAll("[data-save-staff]").forEach(btn => btn.addEventListener("click", () => {
      const id = btn.dataset.saveStaff;
      const card = document.querySelector(`[data-staff-card="${id}"]`);
      if (!card) return;
      const val = f => { const el = card.querySelector(`[data-f="${f}"]`); return el ? (el.type === "checkbox" ? el.checked : el.value.trim()) : ""; };
      const all = getStaff().map(s => s.id === id ? { ...s, name: val("name") || s.name, role: val("role"), short: val("short") || s.role, photo: val("photo"), direct: val("direct"), hidden: val("hidden") } : s);
      if (write("cm_team_staff", all)) { toast("حفظت بيانات " + (val("name") || "")); render("staff"); pushCfg(); }
    }));
  }

  /* ---------- Chats & outputs ---------- */
  function chatTranscript(c) {
    const by = staffById();
    return (c.messages || []).map(m => {
      if (m.role === "user") return `<div class="msg-line user"><b>العميل</b>${esc(m.text || "")}</div>`;
      const st = by[m.staff] || { name: m.staff || "الفريق" };
      return `<div class="msg-line assistant"><b>${esc(st.name)}</b>${esc(m.text || "")}</div>`;
    }).join("") || '<div class="empty">ما فيه رسائل</div>';
  }
  function renderContent() {
    const chats = (read("cm_team_chats", []) || []).concat(cloudChats()).slice().sort((a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0));
    const lib = (read("cm_team_library", []) || []).slice().reverse();
    const ratings = (read("cm_team_ratings", []) || []).concat(cloudRatings());
    const staff = getStaff();
    const avgAll = ratings.length ? (ratings.reduce((a, r) => a + Number(r.rating || 0), 0) / ratings.length).toFixed(1) : "—";
    const chatsHtml = chats.length ? chats.map(c => {
      const count = (c.messages || []).filter(m => m.role === "assistant").length;
      const userPreview = (c.messages || []).filter(m => m.role === "user").map(m => m.text).join(" · ").slice(0, 140);
      return `<div class="list-item" data-chat="${esc(c.id)}">
        <div class="list-item-head"><b>${esc(c.title || "محادثة")}</b><small>${esc(c.client || "بدون عميل")} · ${fmtDate(c.updatedAt || c.createdAt)} · ${count} رد</small><span class="spacer" style="flex:1"></span><span class="badge">${esc({ working: "قيد التجهيز", review: "بانتظار الموافقة", ready: "جاهز" }[c.status] || "قيد التجهيز")}</span></div>
        <div style="font-size:12px;color:var(--muted);margin-top:4px">${esc(userPreview)}</div>
        <div class="list-actions">
          <button type="button" class="btn ghost sm" data-open-chat="${esc(c.id)}">عرض المحادثة</button>
          <button type="button" class="btn ghost sm" data-export-chat="${esc(c.id)}">تصدير</button>
          ${c.cloud ? '<span class="badge">من تطبيق العميل</span>' : '<button type="button" class="btn danger sm" data-del-chat="' + esc(c.id) + '">حذف</button>'}
        </div>
      </div>`;
    }).join("") : '<div class="empty">ما فيه محادثات محفوظة بعد.</div>';

    const libHtml = lib.length ? lib.map((it, idx) => {
      const by = staffById();
      const stName = by[it.staff] ? by[it.staff].name : (it.staff || "الفريق");
      return `<div class="list-item" data-lib="${idx}">
        <div class="list-item-head"><b>${esc(it.title || "مخرج")}</b><small>${esc(stName)} · ${fmtDate(it.at || it.createdAt || it.date)}</small></div>
        <div style="font-size:12px;color:var(--muted);margin-top:4px;max-height:54px;overflow:hidden">${esc(String(it.text || "").slice(0, 220))}</div>
        <div class="list-actions">
          <button type="button" class="btn ghost sm" data-open-lib="${idx}">عرض كامل</button>
          <button type="button" class="btn ghost sm" data-export-lib="${idx}">تصدير</button>
          <button type="button" class="btn danger sm" data-del-lib="${idx}">حذف</button>
        </div>
      </div>`;
    }).join("") : '<div class="empty">ما فيه مخرجات محفوظة بعد.</div>';

    const ratingRows = staff.map(s => {
      const rs = ratings.filter(r => r.staffId === s.id);
      if (!rs.length) return "";
      const avg = (rs.reduce((a, r) => a + Number(r.rating || 0), 0) / rs.length).toFixed(1);
      return `<tr><td>${esc(s.name)}</td><td>${rs.length}</td><td>★ ${avg}</td></tr>`;
    }).join("") || '<tr><td colspan="3" style="color:var(--muted)">ما فيه تقييمات بعد</td></tr>';

    return `<div class="section-title"><div><h2>المحادثات والمخرجات</h2><p>راجع كل المحادثات والمكتبة والتقييمات، وصدّر أو احذف أي مخرج.</p></div></div>
      <div class="stats"><div class="stat"><b>${chats.length}</b><span>محادثة</span></div><div class="stat"><b>${lib.length}</b><span>مخرج في المكتبة</span></div><div class="stat"><b>${ratings.length}</b><span>تقييم</span></div><div class="stat"><b>${avgAll}</b><span>متوسط التقييم</span></div></div>
      <div class="card"><div class="card-head"><b>المحادثات</b><span class="spacer"></span><button type="button" class="btn ghost sm" id="exportAllChats">تصدير كل المحادثات</button></div>${chatsHtml}</div>
      <div class="card"><div class="card-head"><b>المكتبة والمخرجات</b><span class="spacer"></span><button type="button" class="btn ghost sm" id="exportAllLib">تصدير كل المخرجات</button></div>${libHtml}</div>
      <div class="card"><div class="card-head"><b>التقييمات حسب الموظف</b></div><div class="table-wrap"><table><thead><tr><th>الموظف</th><th>عدد التقييمات</th><th>المتوسط</th></tr></thead><tbody>${ratingRows}</tbody></table></div></div>`;
  }
  function wireContent() {
    const chats = (read("cm_team_chats", []) || []).concat(cloudChats());
    const lib = read("cm_team_library", []) || [];
    const findChat = id => chats.find(c => c.id === id);
    document.querySelectorAll("[data-open-chat]").forEach(b => b.addEventListener("click", () => {
      const c = findChat(b.dataset.openChat); if (!c) return;
      openModal(c.title || "محادثة", chatTranscript(c));
    }));
    document.querySelectorAll("[data-export-chat]").forEach(b => b.addEventListener("click", () => {
      const c = findChat(b.dataset.exportChat); if (!c) return;
      download((c.title || "chat").replace(/[^\w\u0600-\u06FF -]/g, "") + ".txt", chatTranscript(c).replace(/<[^>]+>/g, "\n").replace(/\n{2,}/g, "\n").trim());
    }));
    document.querySelectorAll("[data-del-chat]").forEach(b => b.addEventListener("click", () => {
      if (!confirm("حذف هذه المحادثة نهائياً؟")) return;
      write("cm_team_chats", (read("cm_team_chats", []) || []).filter(c => c.id !== b.dataset.delChat));
      toast("حذفت المحادثة"); render("content");
    }));
    document.querySelectorAll("[data-open-lib]").forEach(b => b.addEventListener("click", () => {
      const it = lib.slice().reverse()[Number(b.dataset.openLib)]; if (!it) return;
      openModal(it.title || "مخرج", `<div class="msg-line" style="white-space:pre-wrap">${esc(it.text || "")}</div><div class="list-actions"><button type="button" class="btn ghost sm" onclick="navigator.clipboard.writeText(document.querySelector('#modalBody .msg-line').textContent)">نسخ</button></div>`);
    }));
    document.querySelectorAll("[data-export-lib]").forEach(b => b.addEventListener("click", () => {
      const it = lib.slice().reverse()[Number(b.dataset.exportLib)]; if (!it) return;
      download((it.title || "output").replace(/[^\w\u0600-\u06FF -]/g, "") + ".txt", String(it.text || ""));
    }));
    document.querySelectorAll("[data-del-lib]").forEach(b => b.addEventListener("click", () => {
      if (!confirm("حذف هذا المخرج من المكتبة؟")) return;
      const idx = lib.length - 1 - Number(b.dataset.delLib);
      lib.splice(idx, 1); write("cm_team_library", lib);
      toast("حذفت المخرج"); render("content");
    }));
    const exAll = $("#exportAllChats"); if (exAll) exAll.addEventListener("click", () => {
      const text = chats.map(c => `# ${c.title || "محادثة"}\n${c.client ? "العميل: " + c.client + "\n" : ""}${chatTranscript(c).replace(/<[^>]+>/g, "\n").replace(/\n{2,}/g, "\n").trim()}`).join("\n\n====================\n\n");
      download("creative-media-chats.txt", text);
    });
    const exLib = $("#exportAllLib"); if (exLib) exLib.addEventListener("click", () => {
      const text = lib.map(it => `# ${it.title || "مخرج"}\n${it.text || ""}`).join("\n\n====================\n\n");
      download("creative-media-library.txt", text);
    });
  }

  /* ---------- Clients & requests ---------- */
  function renderClients() {
    const p = read("cm_team_client", {}) || {};
    const leads = read("cm_team_leads", []) || [];
    const accounts = read("cm_team_accounts", {}) || {};
    const invoices = read("cm_team_invoices", []) || [];
    const invTotal = invoices.reduce((a, i) => a + Number(i.amount || 0), 0);
    const leadsHtml = leads.length ? leads.map(l => `<tr data-lead="${esc(l.key)}">
      <td>${esc(l.name || "بدون اسم")}</td><td dir="ltr">${esc(l.phone || "—")}</td><td>${fmtDate(l.lastAt || l.createdAt)}</td>
      <td>${l.followedUp ? '<span class="badge on">تمت المتابعة</span>' : '<span class="badge">تحتاج متابعة</span>'}</td>
      <td><button type="button" class="btn ghost sm" data-lead-followed="${esc(l.key)}">تغيير</button> <button type="button" class="btn danger sm" data-lead-del="${esc(l.key)}">حذف</button></td>
    </tr>`).join("") : '<tr><td colspan="5" style="color:var(--muted)">ما فيه عملاء مسجلين بعد</td></tr>';
    const accRows = Object.entries(accounts).map(([k, a]) => `<tr><td>${esc(k)}</td><td dir="ltr" style="font-size:11px">${esc([a.website, a.facebook, a.instagram, a.tiktok, a.telegram, a.whatsapp].filter(Boolean).join(" · "))}</td><td>${fmtDate(a.updatedAt)}</td></tr>`).join("") || '<tr><td colspan="3" style="color:var(--muted)">ما فيه حسابات عملاء</td></tr>';
    const invRows = invoices.map(inv => `<tr><td>${esc(inv.id || "")}</td><td>${esc(inv.client || "—")}</td><td>${esc(inv.type === "contract" ? "عقد" : "فاتورة")}</td><td>${esc(num(inv.amount))}</td><td>${fmtDate(inv.at)}</td></tr>`).join("") || '<tr><td colspan="5" style="color:var(--muted)">ما فيه فواتير أو عقود</td></tr>';
    const rooms = cloudRooms();
    const roomsHtml = rooms.length ? rooms.slice(0, 50).map(r => {
      const msgs = (r.chats || []).reduce((a, c) => a + ((c.messages || []).length), 0);
      return `<tr><td>${esc(r.name || "بدون اسم")}</td><td dir="ltr">${esc(r.phone || "—")}</td><td>${fmtDate(r.updatedAt)}</td><td>${msgs}</td><td><button type="button" class="btn ghost sm" data-cloud-room="${esc(r.k)}">عرض المحادثة</button></td></tr>`;
    }).join("") : '<tr><td colspan="5" style="color:var(--muted)">ما فيه عملاء وصلوا من أجهزة العميل بعد</td></tr>';
    return `<div class="section-title"><div><h2>العملاء والطلبات</h2><p>بيانات العميل الحالي والاتفاق والمدفوع، وسجل العملاء والفواتير وحسابات التواصل.</p></div></div>
      <div class="card"><div class="card-head"><b>ملف العميل الحالي</b></div>
        <div class="grid">
          <label class="field">اسم النشاط / العميل<input id="clName" value="${esc(p.name || "")}"></label>
          <label class="field">واتساب العميل<input id="clPhone" value="${esc(p.phone || "")}" dir="ltr"></label>
          <label class="field">الألوان المفضلة<input id="clColors" value="${esc(p.colors || "")}"></label>
          <label class="field">الجمهور المستهدف<input id="clAudience" value="${esc(p.audience || "")}"></label>
          <label class="field">قيمة الاتفاق (ريال)<input id="clDeal" type="number" value="${esc(p.deal || "")}"></label>
          <label class="field">المدفوع (ريال)<input id="clPaid" type="number" value="${esc(p.paid || "")}"></label>
        </div>
        <label class="field" style="margin-top:10px">ملاحظات<input id="clNotes" value="${esc(p.notes || "")}"></label>
        <div class="list-actions"><button type="button" class="btn gold sm" id="saveClientBtn">حفظ بيانات العميل</button></div>
      </div>
      <div class="card"><div class="card-head"><b>عملاء من تطبيق العميل (سحابي)</b><span class="spacer"></span><span class="badge">${esc(rooms.length)} عميل</span></div>
        <div class="table-wrap"><table><thead><tr><th>العميل</th><th>الواتساب</th><th>آخر تحديث</th><th>رسائل</th><th></th></tr></thead><tbody>${roomsHtml}</tbody></table></div>
      </div>
      <div class="card"><div class="card-head"><b>سجل العملاء والمتابعة</b><span class="spacer"></span><button type="button" class="btn ghost sm" id="exportClients">تصدير CSV</button></div>
        <div class="table-wrap"><table><thead><tr><th>العميل</th><th>الواتساب</th><th>آخر تواصل</th><th>المتابعة</th><th></th></tr></thead><tbody>${leadsHtml}</tbody></table></div>
      </div>
      <div class="card"><div class="card-head"><b>الفواتير والعقود</b><span class="spacer"></span><span class="badge">الإجمالي: ${esc(num(invTotal))} ريال</span></div>
        <div class="table-wrap"><table><thead><tr><th>الرقم</th><th>العميل</th><th>النوع</th><th>المبلغ</th><th>التاريخ</th></tr></thead><tbody>${invRows}</tbody></table></div>
      </div>
      <div class="card"><div class="card-head"><b>حسابات التواصل للعملاء</b></div>
        <div class="table-wrap"><table><thead><tr><th>العميل</th><th>الحسابات</th><th>آخر تحديث</th></tr></thead><tbody>${accRows}</tbody></table></div>
      </div>`;
  }
  function wireClients() {
    document.querySelectorAll("[data-cloud-room]").forEach(b => b.addEventListener("click", () => {
      const room = cloudRooms().find(r => r.k === b.dataset.cloudRoom); if (!room) return;
      const p = room.profile || {};
      const info = `<div class="msg-line" style="margin-bottom:8px"><b>بيانات العميل</b>الاسم: ${esc(room.name || "—")} · الواتساب: ${esc(room.phone || "—")}${p.notes ? " · ملاحظات: " + esc(p.notes) : ""}</div>`;
      const body = (room.chats || []).map(c => `<div style="margin-top:10px"><b style="color:var(--gold)">${esc(c.title || "محادثة")}</b></div>` + chatTranscript(c)).join("");
      openModal(room.name || "محادثة العميل", info + (body || '<div class="empty">ما فيه رسائل</div>'));
    }));
    const save = $("#saveClientBtn");
    if (save) save.addEventListener("click", () => {
      const p = {
        name: $("#clName").value.trim(), phone: $("#clPhone").value.trim(), colors: $("#clColors").value.trim(), audience: $("#clAudience").value.trim(),
        notes: $("#clNotes").value.trim(), deal: $("#clDeal").value.trim(), paid: $("#clPaid").value.trim()
      };
      write("cm_team_client", p); toast("حفظت بيانات العميل");
    });
    const exp = $("#exportClients");
    if (exp) exp.addEventListener("click", () => {
      const leads = read("cm_team_leads", []) || [];
      const csv = "\uFEFF" + "العميل,الهاتف,آخر تواصل,تمت المتابعة\n" + leads.map(l => [l.name || "", l.phone || "", fmtDate(l.lastAt || l.createdAt), l.followedUp ? "نعم" : "لا"].map(v => '"' + String(v).replace(/"/g, '""') + '"').join(",")).join("\n");
      download("creative-media-clients.csv", csv, "text/csv;charset=utf-8");
    });
    document.querySelectorAll("[data-lead-del]").forEach(b => b.addEventListener("click", () => {
      if (!confirm("حذف هذا العميل من السجل؟")) return;
      write("cm_team_leads", (read("cm_team_leads", []) || []).filter(l => l.key !== b.dataset.leadDel));
      toast("حذفت العميل"); render("clients");
    }));
    document.querySelectorAll("[data-lead-followed]").forEach(b => b.addEventListener("click", () => {
      const leads = read("cm_team_leads", []) || [];
      const l = leads.find(x => x.key === b.dataset.leadFollowed); if (!l) return;
      l.followedUp = !l.followedUp; if (l.followedUp) l.followedAt = Date.now();
      write("cm_team_leads", leads); render("clients");
    }));
  }

  /* ---------- Tasks ---------- */
  function renderTasks() {
    const tasks = read("cm_team_tasks", []) || [];
    const staff = getStaff();
    const by = Object.fromEntries(staff.map(s => [s.id, s]));
    const open = tasks.filter(t => !t.done).length;
    const rows = tasks.slice().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).map(t => `<div class="list-item" data-task="${esc(t.id)}">
      <div class="list-item-head">
        <input type="checkbox" data-task-done="${esc(t.id)}" ${t.done ? "checked" : ""}>
        <b style="${t.done ? "text-decoration:line-through;opacity:.6" : ""}">${esc(t.title)}</b>
        <span class="badge">${esc(by[t.assignee] ? by[t.assignee].name : "غير مسندة")}</span>
        ${t.assignee && t.assignee !== "review" ? (t.sent === "ok" ? '<span class="badge on">أُرسل للتنفيذ</span>' : t.sent === "err" ? '<span class="badge off">تعذر الإرسال</span>' : '<span class="badge">جاري الإرسال…</span>') : ""}
        <small>${esc(t.date || "")}${t.time ? " · " + esc(t.time) : ""}</small>
        <span class="spacer" style="flex:1"></span>
        ${t.sent === "err" ? `<button type="button" class="btn gold sm" data-task-resend="${esc(t.id)}">إعادة الإرسال</button>` : ""}
        <button type="button" class="btn danger sm" data-task-del="${esc(t.id)}">حذف</button>
      </div>
      ${t.note ? `<div style="font-size:12px;color:var(--muted);margin-top:4px">${esc(t.note)}</div>` : ""}
    </div>`).join("") || '<div class="empty">ما فيه مهام بعد.</div>';
    const opts = staff.map(s => `<option value="${esc(s.id)}">${esc(s.name)} — ${esc(s.short)}</option>`).join("");
    return `<div class="section-title"><div><h2>المهام</h2><p>اكتب التكليف واختر الموظف: أي تكليف يروح فوراً للتنفيذ الفعلي عبر Ship ويوصلك الناتج على تيليجرام، ويظهر كذلك في تقويم التطبيق.</p></div></div>
      <div class="stats"><div class="stat"><b>${open}</b><span>مهمة مفتوحة</span></div><div class="stat"><b>${tasks.length - open}</b><span>مكتملة</span></div><div class="stat"><b>${tasks.length}</b><span>الإجمالي</span></div></div>
      <div class="card"><div class="card-head"><b>إضافة مهمة</b></div>
        <div class="grid">
          <label class="field">عنوان المهمة<input id="tkTitle" placeholder="مثال: تجهيز بوستر حملة العيد"></label>
          <label class="field">الموظف المسؤول<select id="tkAssignee">${opts}</select></label>
          <label class="field">التاريخ<input id="tkDate" type="date"></label>
          <label class="field">الوقت<input id="tkTime" type="time"></label>
          <label class="field">ملاحظة<input id="tkNote" placeholder="تفاصيل إضافية"></label>
        </div>
        <div class="list-actions"><button type="button" class="btn gold sm" id="addTaskBtn">إضافة المهمة</button></div>
      </div>
      <div class="card"><div class="card-head"><b>كل المهام</b></div>${rows}</div>`;
  }
  function updateTask(id, patch) {
    const tasks = read("cm_team_tasks", []) || [];
    const t = tasks.find(x => x.id === id);
    if (!t) return;
    Object.assign(t, patch);
    write("cm_team_tasks", tasks);
    if (document.querySelector('#tabs button.active')?.dataset.tab === "tasks") render("tasks");
  }
  async function dispatchTask(t) {
    const staff = getStaff().find(s => s.id === t.assignee) || {};
    try {
      const res = await fetch(SHIP_HOOK_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "assignment", source: "admin", title: t.title, note: t.note || "", date: t.date || "", time: t.time || "", role: t.assignee, staff: staff.name || "", staffRole: staff.short || "" }) });
      if (!res.ok) throw new Error("HTTP " + res.status);
      updateTask(t.id, { sent: "ok", sentAt: Date.now() });
    } catch (e) {
      updateTask(t.id, { sent: "err" });
      toast("تعذر إرسال التكليف، جرّب إعادة الإرسال");
    }
  }
  function wireTasks() {
    const d = $("#tkDate"); if (d && !d.value) d.value = new Date().toISOString().slice(0, 10);
    const add = $("#addTaskBtn");
    if (add) add.addEventListener("click", () => {
      const title = $("#tkTitle").value.trim(); if (!title) { toast("اكتب عنوان المهمة"); return; }
      const tasks = read("cm_team_tasks", []) || [];
      const assignee = $("#tkAssignee").value;
      const task = { id: "t-" + Date.now(), title, assignee, date: $("#tkDate").value, time: $("#tkTime").value, note: $("#tkNote").value.trim(), done: false, notified: false, createdAt: Date.now() };
      if (assignee !== "review") { task.sent = "sending"; }
      tasks.unshift(task);
      write("cm_team_tasks", tasks);
      if (assignee !== "review") { dispatchTask(task); toast("أرسلت التكليف للتنفيذ"); } else { toast("أضفت المهمة"); }
      render("tasks");
    });
    document.querySelectorAll("[data-task-done]").forEach(c => c.addEventListener("change", () => {
      const tasks = read("cm_team_tasks", []) || [];
      const t = tasks.find(x => x.id === c.dataset.taskDone); if (t) t.done = c.checked;
      write("cm_team_tasks", tasks); render("tasks");
    }));
    document.querySelectorAll("[data-task-resend]").forEach(b => b.addEventListener("click", () => {
      const t = (read("cm_team_tasks", []) || []).find(x => x.id === b.dataset.taskResend); if (!t) return;
      updateTask(t.id, { sent: "sending" }); dispatchTask(t);
    }));
    document.querySelectorAll("[data-task-del]").forEach(b => b.addEventListener("click", () => {
      if (!confirm("حذف هذه المهمة؟")) return;
      write("cm_team_tasks", (read("cm_team_tasks", []) || []).filter(x => x.id !== b.dataset.taskDel));
      render("tasks");
    }));
  }

  /* ---------- Settings ---------- */
  function renderSettings() {
    const s = getSettings();
    const tpls = Array.isArray(s.templates) && s.templates.length ? s.templates : DEFAULT_TEMPLATES;
    const sugg = Array.isArray(s.suggestions) && s.suggestions.length ? s.suggestions : DEFAULT_SUGGESTIONS;
    const idn = s.identity || {};
    const tplHtml = tpls.map((t, i) => `<div class="list-item" data-tpl="${i}">
      <label class="field">اسم القالب<input data-tpl-name value="${esc(t.name)}"></label>
      <label class="field" style="margin-top:6px">نص القالب<textarea data-tpl-text rows="3">${esc(t.text)}</textarea></label>
    </div>`).join("");
    return `<div class="section-title"><div><h2>الإعدادات</h2><p>كود فتح التطبيق، مفاتيح النماذج، الاقتراحات الجاهزة، قوالب الرسائل، وهوية التطبيق.</p></div></div>
      <div class="card"><div class="card-head"><b>الأكواد والدخول</b></div>
        <div class="grid">
          <label class="field">كود دخول تطبيق العملاء<input id="stAccess" value="${esc(s.accessCode || "2026")}"></label>
          <label class="field">كود لوحة المدير العام<input id="stAdmin" value="${esc(adminCode())}"></label>
        </div>
      </div>
      <div class="card"><div class="card-head"><b>مفاتيح النماذج</b></div>
        <div class="grid">
          <label class="field">مفتاح Groq<input id="stGroq" dir="ltr" value="${esc(localStorage.getItem("cm_groq_key") || "")}" placeholder="اتركه فارغاً لاستخدام المفتاح الافتراضي"></label>
          <label class="field">مفتاح Gemini<input id="stGemini" dir="ltr" value="${esc(localStorage.getItem("cm_gemini_key") || "")}" placeholder="اتركه فارغاً لاستخدام المفتاح الافتراضي"></label>
          <label class="field">مفتاح Dify API<input id="stDify" dir="ltr" value="${esc(localStorage.getItem("cm_dify_api_key") || "")}"></label>
        </div>
      </div>
      <div class="card"><div class="card-head"><b>هوية التطبيق</b></div>
        <div class="grid">
          <label class="field">عنوان التطبيق<input id="stTitle" value="${esc(idn.title || "فريق عمل Creative Media")}"></label>
          <label class="field">العنوان الفرعي<input id="stSubtitle" value="${esc(idn.subtitle || "كريتيف ميديا للتصميم والحلول الذكية")}"></label>
          <label class="field">رقم الواتساب<input id="stPhone" dir="ltr" value="${esc(idn.phone || "773201030")}"></label>
        </div>
      </div>
      <div class="card"><div class="card-head"><b>الاقتراحات الجاهزة</b></div>
        <label class="field">اقتراح في كل سطر<textarea id="stSuggestions" rows="8">${esc(sugg.join("\n"))}</textarea></label>
      </div>
      <div class="card"><div class="card-head"><b>قوالب الرسائل</b></div>${tplHtml}</div>
      <div class="list-actions"><button type="button" class="btn gold" id="saveSettingsBtn">حفظ كل الإعدادات</button></div>`;
  }
  function wireSettings() {
    const btn = $("#saveSettingsBtn"); if (!btn) return;
    btn.addEventListener("click", () => {
      const s = getSettings();
      s.accessCode = $("#stAccess").value.trim() || "2026";
      s.identity = { title: $("#stTitle").value.trim(), subtitle: $("#stSubtitle").value.trim(), phone: $("#stPhone").value.trim() };
      s.suggestions = $("#stSuggestions").value.split("\n").map(x => x.trim()).filter(Boolean);
      s.templates = Array.from(document.querySelectorAll("[data-tpl]")).map((card, i) => ({
        id: (DEFAULT_TEMPLATES[i] && DEFAULT_TEMPLATES[i].id) || ("tpl-" + (i + 1)),
        name: card.querySelector("[data-tpl-name]").value.trim() || "قالب",
        text: card.querySelector("[data-tpl-text]").value
      }));
      const admin = $("#stAdmin").value.trim();
      if (admin.length < 4) { toast("كود المدير أربعة أرقام على الأقل"); return; }
      saveSettings(s);
      localStorage.setItem(ADMIN_CODE_KEY, admin);
      const g = $("#stGroq").value.trim(), gm = $("#stGemini").value.trim(), df = $("#stDify").value.trim();
      if (g) localStorage.setItem("cm_groq_key", g); else localStorage.removeItem("cm_groq_key");
      if (gm) localStorage.setItem("cm_gemini_key", gm); else localStorage.removeItem("cm_gemini_key");
      if (df) localStorage.setItem("cm_dify_api_key", df); else localStorage.removeItem("cm_dify_api_key");
      pushCfg();
      toast("حفظت الإعدادات، تظهر في التطبيق فوراً");
    });
  }

  /* ---------- Reports & backup ---------- */
  function renderReports() {
    const chats = read("cm_team_chats", []) || [];
    const lib = read("cm_team_library", []) || [];
    const tasks = read("cm_team_tasks", []) || [];
    const leads = read("cm_team_leads", []) || [];
    const ratings = read("cm_team_ratings", []) || [];
    const invoices = read("cm_team_invoices", []) || [];
    const staff = getStaff();
    const from = Date.now() - 7 * 86400000;
    let requests = 0, replies = 0;
    const staffReplies = {}, staffRating = {};
    chats.forEach(c => (c.messages || []).forEach(m => {
      if ((m.at || 0) >= from) { if (m.role === "user") requests++; else if (m.role === "assistant") replies++; }
      if (m.role === "assistant" && m.staff) staffReplies[m.staff] = (staffReplies[m.staff] || 0) + 1;
    }));
    ratings.forEach(r => { if (!r.staffId) return; if (!staffRating[r.staffId]) staffRating[r.staffId] = { n: 0, sum: 0 }; staffRating[r.staffId].n++; staffRating[r.staffId].sum += Number(r.rating || 0); });
    const rows = staff.map(s => {
      const rs = staffRating[s.id];
      return `<tr><td>${esc(s.name)}</td><td>${esc(s.role)}</td><td>${staffReplies[s.id] || 0}</td><td>${rs ? rs.n : 0}</td><td>${rs && rs.n ? (rs.sum / rs.n).toFixed(1) : "—"}</td></tr>`;
    }).join("");
    const invTotal = invoices.reduce((a, i) => a + Number(i.amount || 0), 0);
    const reportText = () => {
      const lines = ["تقرير فريق Creative Media — " + new Date().toLocaleDateString("ar-YE"), "", `المحادثات: ${chats.length}`, `المخرجات: ${lib.length}`, `المهام المفتوحة: ${tasks.filter(t => !t.done).length}`, `العملاء: ${leads.length}`, `طلبات آخر 7 أيام: ${requests}`, `ردود آخر 7 أيام: ${replies}`, `إجمالي الفواتير: ${num(invTotal)} ريال`, "", "أداء الموظفين:"];
      staff.forEach(s => { const rs = staffRating[s.id]; lines.push(`- ${s.name}: ${staffReplies[s.id] || 0} رد، تقييم ${rs && rs.n ? (rs.sum / rs.n).toFixed(1) : "—"}`); });
      return lines.join("\n");
    };
    return `<div class="section-title"><div><h2>التقارير والنسخ الاحتياطي</h2><p>أداء كل موظف والتقييمات والأرقام الأسبوعية، مع تصدير واستعادة كل بيانات التطبيق.</p></div></div>
      <div class="stats">
        <div class="stat"><b>${chats.length}</b><span>محادثة</span></div><div class="stat"><b>${requests}</b><span>طلب آخر 7 أيام</span></div><div class="stat"><b>${replies}</b><span>رد آخر 7 أيام</span></div>
        <div class="stat"><b>${tasks.filter(t => !t.done).length}</b><span>مهمة مفتوحة</span></div><div class="stat"><b>${leads.length}</b><span>عميل</span></div><div class="stat"><b>${num(invTotal)}</b><span>إجمالي الفواتير</span></div>
      </div>
      <div class="card"><div class="card-head"><b>أداء الموظفين</b><span class="spacer"></span><button type="button" class="btn ghost sm" id="copyReport">نسخ التقرير</button><button type="button" class="btn ghost sm" id="downloadReport">تنزيل التقرير</button></div>
        <div class="table-wrap"><table><thead><tr><th>الموظف</th><th>الصفة</th><th>الردود</th><th>التقييمات</th><th>المتوسط</th></tr></thead><tbody>${rows}</tbody></table></div>
      </div>
      <div class="card"><div class="card-head"><b>النسخ الاحتياطي</b></div>
        <p style="font-size:12.5px;color:var(--muted);margin:0 0 10px">النسخة تشمل المحادثات والمكتبة والعملاء والمهام والإعدادات. احفظها في مكان آمن، وعند تغيير الجهاز استعدها من هنا.</p>
        <div class="list-actions">
          <button type="button" class="btn gold sm" id="exportBackup">تصدير نسخة احتياطية كاملة</button>
          <button type="button" class="btn ghost sm" id="importBackup">استعادة نسخة</button>
          <input type="file" id="backupFile" accept="application/json,.json" hidden>
        </div>
      </div>`;
  }
  function wireReports() {
    const reportText = () => {
      const chats = read("cm_team_chats", []) || [], lib = read("cm_team_library", []) || [], tasks = read("cm_team_tasks", []) || [], leads = read("cm_team_leads", []) || [], ratings = read("cm_team_ratings", []) || [], invoices = read("cm_team_invoices", []) || [];
      const staff = getStaff(), from = Date.now() - 7 * 86400000, sr = {}, rr = {};
      let requests = 0, replies = 0;
      chats.forEach(c => (c.messages || []).forEach(m => { if ((m.at || 0) >= from) { if (m.role === "user") requests++; else if (m.role === "assistant") replies++; } if (m.role === "assistant" && m.staff) sr[m.staff] = (sr[m.staff] || 0) + 1; }));
      ratings.forEach(r => { if (!r.staffId) return; if (!rr[r.staffId]) rr[r.staffId] = { n: 0, sum: 0 }; rr[r.staffId].n++; rr[r.staffId].sum += Number(r.rating || 0); });
      const invTotal = invoices.reduce((a, i) => a + Number(i.amount || 0), 0);
      const lines = ["تقرير فريق Creative Media — " + new Date().toLocaleDateString("ar-YE"), "", `المحادثات: ${chats.length}`, `المخرجات: ${lib.length}`, `المهام المفتوحة: ${tasks.filter(t => !t.done).length}`, `العملاء: ${leads.length}`, `طلبات آخر 7 أيام: ${requests}`, `ردود آخر 7 أيام: ${replies}`, `إجمالي الفواتير: ${num(invTotal)} ريال`, "", "أداء الموظفين:"];
      staff.forEach(s => { const rs = rr[s.id]; lines.push(`- ${s.name}: ${sr[s.id] || 0} رد، تقييم ${rs && rs.n ? (rs.sum / rs.n).toFixed(1) : "—"}`); });
      return lines.join("\n");
    };
    const cp = $("#copyReport"); if (cp) cp.addEventListener("click", async () => { try { await navigator.clipboard.writeText(reportText()); toast("نسخت التقرير"); } catch (e) { openModal("التقرير", `<div class="msg-line" style="white-space:pre-wrap">${esc(reportText())}</div>`); } });
    const dl = $("#downloadReport"); if (dl) dl.addEventListener("click", () => download("creative-media-report-" + new Date().toISOString().slice(0, 10) + ".txt", reportText()));
    const ex = $("#exportBackup"); if (ex) ex.addEventListener("click", () => {
      const data = {};
      Object.keys(localStorage).forEach(k => { if (k.startsWith("cm_") && k !== ADMIN_OK_KEY) data[k] = localStorage.getItem(k); });
      download("creative-media-backup-" + new Date().toISOString().slice(0, 10) + ".json", JSON.stringify({ app: "creative-media-team", version: 2, exportedAt: new Date().toISOString(), data }, null, 2), "application/json;charset=utf-8");
      toast("صدّرت النسخة الاحتياطية");
    });
    const im = $("#importBackup"), fi = $("#backupFile");
    if (im && fi) {
      im.addEventListener("click", () => fi.click());
      fi.addEventListener("change", () => {
        const f = fi.files && fi.files[0]; fi.value = "";
        if (!f) return;
        f.text().then(raw => {
          const parsed = JSON.parse(raw);
          const data = parsed && parsed.data ? parsed.data : parsed;
          if (!data || typeof data !== "object") throw new Error("bad");
          let n = 0;
          Object.keys(data).forEach(k => { if (k.startsWith("cm_") && k !== ADMIN_OK_KEY && typeof data[k] === "string") { localStorage.setItem(k, data[k]); n++; } });
          toast("استعدت " + n + " عنصر، جاري إعادة التحميل");
          setTimeout(() => location.reload(), 800);
        }).catch(() => toast("ملف النسخة غير صالح"));
      });
    }
  }

  /* ---------- Payments & approvals ---------- */
  function renderPayments() {
    const pays = read("cm_team_payments", []) || [];
    const chats = read("cm_team_chats", []) || [];
    const lib = (read("cm_team_library", []) || []).filter(x => x && x.type === "project");
    const statusLabel = { working: "قيد التجهيز", review: "بانتظار الموافقة", ready: "جاهز" };
    const rows = [];
    chats.forEach(c => { if (c.status === "review" || c.status === "ready") rows.push({ kind: "chat", id: c.id, client: c.client || c.title || "عميل", title: c.title || "طلب", status: c.status, at: c.updatedAt || c.createdAt || 0 }); });
    lib.forEach(p => { if (p.status === "review" || p.status === "ready") rows.push({ kind: "project", id: p.id, client: p.name || "عميل", title: "مشروع " + (p.name || ""), status: p.status, at: p.updatedAt || p.at || 0 }); });
    const seen = {}; const approvals = rows.filter(r => { const k = r.client + "|" + r.kind; if (seen[k]) return false; seen[k] = 1; return true; });
    const apprHtml = approvals.length ? approvals.map(r => `<tr><td>${esc(r.client)}</td><td>${esc(r.title)}</td><td><span class="badge ${r.status === "ready" ? "on" : ""}">${esc(statusLabel[r.status] || r.status)}</span></td><td>${fmtDate(r.at)}</td><td><button type="button" class="btn gold sm" data-appr-ok="${esc(r.client)}">اعتماد العمل</button> <button type="button" class="btn ghost sm" data-appr-edit="${esc(r.client)}">إرجاع للتعديل</button></td></tr>`).join("") : '<tr><td colspan="5" style="color:var(--muted)">ما فيه أعمال بانتظار الموافقة</td></tr>';
    const payRows = pays.length ? pays.map(p => `<tr><td>${esc(p.client || "—")}</td><td>${esc(num(p.amount))} ريال</td><td>${esc(p.method || "—")}</td><td>${esc(p.note || "")}</td><td><span class="badge ${p.status === "approved" ? "on" : ""}">${p.status === "approved" ? "معتمد" : p.status === "rejected" ? "مرفوض" : "بانتظار الاعتماد"}</span></td><td>${fmtDate(p.at)}</td><td>${p.status === "approved" ? "" : `<button type="button" class="btn gold sm" data-pay-ok="${esc(p.id)}">اعتماد</button> <button type="button" class="btn ghost sm" data-pay-no="${esc(p.id)}">رفض</button>`} <button type="button" class="btn danger sm" data-pay-del="${esc(p.id)}">حذف</button></td></tr>`).join("") : '<tr><td colspan="7" style="color:var(--muted)">ما فيه دفعات مسجلة</td></tr>';
    const totalApproved = pays.filter(p => p.status === "approved").reduce((a, p) => a + Number(p.amount || 0), 0);
    const totalPending = pays.filter(p => p.status !== "approved" && p.status !== "rejected").reduce((a, p) => a + Number(p.amount || 0), 0);
    return `<div class="section-title"><div><h2>الدفعات والموافقات</h2><p>راجع أعمال الوكلاء واعتمدها، وسجّل دفعات العملاء واعتمدها.</p></div></div>
      <div class="stats-row"><div class="stat"><b>${esc(num(totalApproved))}</b><span>مدفوعات معتمدة (ريال)</span></div><div class="stat"><b>${esc(num(totalPending))}</b><span>بانتظار الاعتماد (ريال)</span></div><div class="stat"><b>${esc(approvals.filter(a => a.status === "review").length)}</b><span>عمل بانتظار موافقتك</span></div></div>
      <div class="card"><div class="card-head"><b>الموافقة على الأعمال</b></div>
        <div class="table-wrap"><table><thead><tr><th>العميل</th><th>الطلب</th><th>الحالة</th><th>التاريخ</th><th>القرار</th></tr></thead><tbody>${apprHtml}</tbody></table></div>
      </div>
      <div class="card"><div class="card-head"><b>تسجيل دفعة جديدة</b></div>
        <div class="grid">
          <label class="field">العميل<input id="payClient" placeholder="اسم العميل"></label>
          <label class="field">المبلغ (ريال)<input id="payAmount" type="number" inputmode="numeric" placeholder="0"></label>
          <label class="field">طريقة الدفع<select id="payMethod"><option>كاش</option><option>تحويل</option><option>جوالي</option><option>ون كاش</option><option>أخرى</option></select></label>
          <label class="field">ملاحظة<input id="payNote" placeholder="رقم الحوالة أو ملاحظة"></label>
        </div>
        <div class="list-actions"><button type="button" class="btn gold" id="addPayBtn">تسجيل الدفعة</button></div>
      </div>
      <div class="card"><div class="card-head"><b>سجل الدفعات</b></div>
        <div class="table-wrap"><table><thead><tr><th>العميل</th><th>المبلغ</th><th>الطريقة</th><th>ملاحظة</th><th>الحالة</th><th>التاريخ</th><th></th></tr></thead><tbody>${payRows}</tbody></table></div>
      </div>`;
  }
  function setApproval(client, status) {
    const chats = (read("cm_team_chats", []) || []).map(c => { if ((c.client || c.title || "عميل") === client) c.status = status; return c; });
    write("cm_team_chats", chats);
    const lib = (read("cm_team_library", []) || []).map(p => { if (p && p.type === "project" && (p.name || "عميل") === client) p.status = status; return p; });
    write("cm_team_library", lib);
    const cur = read("cm_team_client", {}) || {};
    if ((cur.name || "") === client) write("cm_team_status", status);
    toast(status === "ready" ? "تم اعتماد العمل: " + client : "رجع العمل للتعديل: " + client);
    render("payments");
  }
  function wirePayments() {
    const add = $("#addPayBtn");
    if (add) add.addEventListener("click", () => {
      const client = $("#payClient").value.trim(); const amount = Number($("#payAmount").value || 0);
      if (!client || amount <= 0) { toast("اكتب اسم العميل والمبلغ"); return; }
      const pays = read("cm_team_payments", []) || [];
      pays.unshift({ id: "pay-" + Date.now(), client, amount, method: $("#payMethod").value, note: $("#payNote").value.trim(), status: "pending", at: Date.now() });
      write("cm_team_payments", pays.slice(0, 300)); toast("تم تسجيل الدفعة"); render("payments");
    });
    document.querySelectorAll("[data-appr-ok]").forEach(b => b.addEventListener("click", () => setApproval(b.dataset.apprOk, "ready")));
    document.querySelectorAll("[data-appr-edit]").forEach(b => b.addEventListener("click", () => setApproval(b.dataset.apprEdit, "working")));
    document.querySelectorAll("[data-pay-ok]").forEach(b => b.addEventListener("click", () => {
      const pays = read("cm_team_payments", []) || []; const p = pays.find(x => x.id === b.dataset.payOk); if (!p) return;
      p.status = "approved"; p.approvedAt = Date.now(); write("cm_team_payments", pays);
      const cur = read("cm_team_client", {}) || {};
      if (cur.name === p.client) { cur.paid = Number(cur.paid || 0) + Number(p.amount || 0); write("cm_team_client", cur); }
      toast("تم اعتماد الدفعة"); render("payments");
    }));
    document.querySelectorAll("[data-pay-no]").forEach(b => b.addEventListener("click", () => { const pays = read("cm_team_payments", []) || []; const p = pays.find(x => x.id === b.dataset.payNo); if (p) { p.status = "rejected"; write("cm_team_payments", pays); } render("payments"); }));
    document.querySelectorAll("[data-pay-del]").forEach(b => b.addEventListener("click", () => { if (!confirm("حذف هذه الدفعة؟")) return; write("cm_team_payments", (read("cm_team_payments", []) || []).filter(x => x.id !== b.dataset.payDel)); render("payments"); }));
  }


  /* ---------- Team group: talk to all staff, assign, reports, 1:1 ---------- */
  const GROUP_STORE = "cm_admin_group";
  const ROOM_STORE = "cm_admin_room";
  const SUGG_STORE = "cm_admin_suggestions";
  const PROMPTS_BASE = "https://raw.githubusercontent.com/tareqaa555-beep/creative-media-site/main/team-prompts/";
  const KB_URL = "https://raw.githubusercontent.com/tareqaa555-beep/creative-media-site/main/kb-team.txt";
  const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta/models";
  const GEMINI_MODELS = ["gemini-3.5-flash", "gemini-3.5-flash-lite", "gemini-3.8-flash"];
  const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
  const GROQ_MODELS = ["openai/gpt-oss-120b", "openai/gpt-oss-20b"];
  const GROUP_RULES = "\n\nأنت الآن في قروب فريق Creative Media داخل لوحة المدير، مع المدير العام طارق الجعدي وباقي الموظفين. ترد باسمك ودورك فقط. ردودك قصيرة ومركّزة (٣ أسطر كحد أقصى) إلا إذا طلب المدير تفصيلاً. أي سعر أو خصم أو عرض تقترحه يكون اقتراحاً يحتاج موافقة المدير. لا تخترع بيانات عن عمل زملائك.";
  const ADMIN_ROOM_RULES = "\n\nأنت الآن تتحدث مع مديرك طارق الجعدي (المدير العام) في لوحة الإدارة، لست مع عميل. ردودك قصيرة وعملية، واقترح تحسينات أو عروضاً حين يناسب. أي سعر أو خصم يكون اقتراحاً يحتاج موافقة المدير.";
  let roomStaff = null;
  let groupBusy = false;
  let chatOpen = true;
  function cfgKey(name) {
    const own = localStorage.getItem(name === "geminiKey" ? "cm_gemini_key" : "cm_groq_key");
    return (own || ((window.TEAM_CONFIG || {})[name] || "")).trim();
  }
  async function loadTeamText(name) {
    const lsKey = "cm_team_prompt_" + name;
    try { const r = await fetch(PROMPTS_BASE + name + ".txt", { cache: "no-store" }); if (r.ok) { const t = (await r.text()).trim(); if (t) { try { localStorage.setItem(lsKey, t); } catch (e) {} return t; } } } catch (e) {}
    return localStorage.getItem(lsKey) || "";
  }
  async function loadTeamKB() {
    try { const r = await fetch(KB_URL, { cache: "no-store" }); if (r.ok) { const t = (await r.text()).trim(); if (t) { try { localStorage.setItem("cm_team_kb", t); } catch (e) {} return t; } } } catch (e) {}
    return localStorage.getItem("cm_team_kb") || "";
  }
  async function roomModel(system, history, userText, maxTokens) {
    const mt = maxTokens || 1200;
    const contents = [];
    (history || []).forEach(m => { if (m && m.text) contents.push({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: (m.who ? m.who + ": " : "") + String(m.text).slice(0, 2000) }] }); });
    contents.push({ role: "user", parts: [{ text: userText }] });
    let lastErr = null;
    const gk = cfgKey("geminiKey");
    if (gk) {
      for (const model of GEMINI_MODELS) {
        try {
          const res = await fetch(GEMINI_BASE + "/" + model + ":generateContent", { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": gk }, body: JSON.stringify({ contents, systemInstruction: { parts: [{ text: system }] }, generationConfig: { temperature: 0.7, maxOutputTokens: mt } }) });
          if (res.ok) {
            const j = await res.json(); const cand = j.candidates && j.candidates[0];
            const text = cand && cand.content && cand.content.parts ? cand.content.parts.map(x => x.text || "").join("").trim() : "";
            if (text) return text;
          } else { lastErr = new Error("Gemini " + res.status); if ([400, 401, 403].includes(res.status)) break; }
        } catch (e) { lastErr = e; }
      }
    }
    const qk = cfgKey("groqKey");
    if (qk) {
      const messages = [{ role: "system", content: system }].concat((history || []).map(m => ({ role: m.role === "assistant" ? "assistant" : "user", content: (m.who ? m.who + ": " : "") + String(m.text).slice(0, 2000) })), [{ role: "user", content: userText }]);
      for (const model of GROQ_MODELS) {
        try {
          const res = await fetch(GROQ_URL, { method: "POST", headers: { "Content-Type": "application/json", "Authorization": "Bearer " + qk }, body: JSON.stringify({ model, messages, temperature: 0.7, max_tokens: mt }) });
          if (res.ok) { const j = await res.json(); const text = (((j.choices || [])[0] || {}).message || {}).content || ""; if (text.trim()) return text.trim(); }
        } catch (e) { lastErr = e; }
      }
    }
    throw lastErr || new Error("تعذر الاتصال بالنموذج");
  }
  function activeStaff() { return getStaff().filter(s => !s.hidden && s.id !== "review"); }
  function staffSystem(s, rules, kb) {
    return ("أنت " + s.name + " — " + s.role + " في فريق Creative Media." + rules) + (kb ? "\n\nقاعدة معرفة كريتيف ميديا:\n" + kb : "");
  }
  async function withSpec(systemBase, s) {
    const spec = await loadTeamText("spec_" + s.id);
    return (spec ? spec + "\n" : "") + systemBase;
  }
  function pushGroup(entry) { const g = read(GROUP_STORE, []) || []; g.push(entry); write(GROUP_STORE, g.slice(-300)); }
  function groupHistory() {
    const g = read(GROUP_STORE, []) || [];
    return g.filter(x => x.kind === "msg").slice(-8).map(x => ({ role: x.role === "user" ? "user" : "assistant", who: x.role === "user" ? "المدير طارق" : x.staffName, text: x.text }));
  }
  function refreshTeam() { if (document.querySelector("#tabs button.active")?.dataset.tab === "team") render("team"); }
  async function askOneInGroup(s, text) {
    const kb = await loadTeamKB();
    const sys = await withSpec(staffSystem(s, GROUP_RULES, ""), s) + (kb ? "\n\nقاعدة معرفة كريتيف ميديا:\n" + kb : "");
    const hist = groupHistory();
    try { return await roomModel(sys, hist, text, 700); } catch (e) { return "⚠️ تعذر رد " + s.name + " الآن (" + (e && e.message ? e.message : "خطأ") + ")."; }
  }
  function looksExec(t) { return /(^|\s)(سوي|سوّي|سو|نفّذ|نفذ|جهّز|جهز|جهزوا|اعمل|اعملي|اعمللي|صمّم|صمم|صمموا|ولّد|ولد|اكتب|اكتبوا|ابني|ابنِ|أنشئ|انشئ|انشر|انشروا|أرسل|ارسل|ارسلو|رتّب|رتب|خطّط|خطط|عدّل|عدل|عدلوا|حدّث|حدث|طوّر|طور|حضّر|حضر|أضف|اضف|احذف|انقل|ارفع|ابعت|ابعث|سجّل|سجل|فعّل|فعل|غيّر|غير)(\s|$)/; }
  async function dispatchExec(text, targetId, prevCtx, silent) {
    const isAll = !targetId || targetId === "all";
    const s = isAll ? null : activeStaff().find(x => x.id === targetId);
    let ok = false;
    try {
      const payload = isAll
        ? { kind: "assignment", source: "admin-group", title: text, note: "أمر تنفيذ من المدير في قروب الفريق", context: prevCtx || "", date: new Date().toISOString().slice(0, 10), role: "team", staff: "الفريق كله", staffRole: "كل الأقسام" }
        : { kind: "assignment", source: "admin-group", title: text, note: "أمر تنفيذ من المدير في قروب الفريق", context: prevCtx || "", date: new Date().toISOString().slice(0, 10), role: s.id, staff: s.name, staffRole: s.short || s.role };
      const res = await fetch(SHIP_HOOK_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!res.ok) throw new Error("HTTP " + res.status);
      ok = true;
      const tasks = read("cm_team_tasks", []) || [];
      const who = isAll ? activeStaff() : [s];
      who.forEach(x => tasks.unshift({ id: "t-" + Date.now() + "-" + x.id, title: text, assignee: x.id, date: new Date().toISOString().slice(0, 10), time: "", note: "أمر من قروب الفريق", done: false, notified: false, createdAt: Date.now(), sent: "ok", sentAt: Date.now() }));
      write("cm_team_tasks", tasks);
    } catch (e) { ok = false; }
    if (!silent) pushGroup({ id: "g-" + Date.now() + "-exec", role: "staff", staff: "ship", staffName: "بشير العمراني", text: ok ? "⚡ استلمنا الأمر ورفعناه للتنفيذ الفعلي عبر Ship. الناتج يوصلك على تيليجرام." : "⚠️ تعذر رفع الأمر للتنفيذ الآن.", at: Date.now(), kind: "msg" });
    refreshTeam();
  }
  async function sendGroupMessage(text, targetId) {
    const targets = targetId && targetId !== "all" ? activeStaff().filter(s => s.id === targetId) : activeStaff();
    groupBusy = true; refreshTeam();
    const prevCtx = (read(GROUP_STORE, []) || []).filter(x => x.role === "user").slice(-6).map(x => String(x.text || "").replace(/^📌 تكليف: /, "")).join("\n---\n");
    pushGroup({ id: "g-" + Date.now(), role: "user", text, at: Date.now(), kind: "msg", to: targetId || "all" });
    if (looksImage(text) && (!targetId || targetId === "all" || targetId === "design")) {
      pushGroup({ id: "g-" + Date.now() + "-design", role: "staff", staff: "design", staffName: "بالي", text: "🎨 جهزت لك الصورة:", img: imgUrl(text), at: Date.now(), kind: "image" });
      if (looksExec(text)) await dispatchExec(text, targetId, prevCtx, true);
      groupBusy = false; refreshTeam(); return;
    }
    if (looksExec(text)) await dispatchExec(text, targetId, prevCtx, false);
    text = "رسالة من المدير العام طارق إلى " + (targetId && targetId !== "all" ? "الموظف المذكور" : "كل الفريق") + ":\n" + text;
    await Promise.all(targets.map(async (s) => {
      const reply = await askOneInGroup(s, text);
      pushGroup({ id: "g-" + Date.now() + "-" + s.id, role: "staff", staff: s.id, staffName: s.name, text: reply, at: Date.now(), kind: "msg" });
      refreshTeam();
    }));
    groupBusy = false; refreshTeam();
  }
  function staffReportText(s) {
    const tasks = (read("cm_team_tasks", []) || []).filter(t => t.assignee === s.id);
    const openT = tasks.filter(t => !t.done), doneT = tasks.filter(t => t.done);
    const lib = (read("cm_team_library", []) || []).filter(it => it && it.staff === s.id);
    const chats = read("cm_team_chats", []) || [];
    let replies = 0; chats.forEach(c => (c.messages || []).forEach(m => { if (m.role === "assistant" && m.staff === s.id) replies++; }));
    const sugg = (read(SUGG_STORE, []) || []).filter(x => x.staff === s.id);
    const lines = ["📋 تقرير عمل — " + s.name + " (" + s.role + ")", "• المهام المفتوحة: " + openT.length];
    openT.slice(0, 5).forEach(t => lines.push("   - " + t.title + (t.date ? " (" + t.date + ")" : "") + (t.sent === "ok" ? " — أُرسل للتنفيذ" : "")));
    lines.push("• المهام المنجزة: " + doneT.length);
    lines.push("• ردود على العملاء: " + replies);
    lines.push("• مخرجات في المكتبة: " + lib.length);
    lib.slice(-3).forEach(it => lines.push("   - " + (it.title || "مخرج")));
    if (sugg.length) { lines.push("• اقتراحات مسجلة: " + sugg.length); lines.push("   - " + String(sugg[sugg.length - 1].text || "").slice(0, 160)); }
    if (!tasks.length && !lib.length && !replies) lines.push("ما فيه مهام أو مخرجات مسجلة لهذا الموظف بعد.");
    return lines.join("\n");
  }
  async function sendGroupReport(targetId) {
    const targets = targetId && targetId !== "all" ? activeStaff().filter(s => s.id === targetId) : activeStaff();
    pushGroup({ id: "g-" + Date.now(), role: "user", text: "اطلب تقرير عمل من " + (targetId && targetId !== "all" ? "الموظف المختار" : "كل الفريق") + ".", at: Date.now(), kind: "askreport" });
    targets.forEach(s => pushGroup({ id: "g-" + Date.now() + "-" + s.id, role: "staff", staff: s.id, staffName: s.name, text: staffReportText(s), at: Date.now(), kind: "report" }));
    refreshTeam();
  }
  async function assignFromGroup(text, targetId) {
    const isAll = !targetId || targetId === "all";
    const targets = isAll ? activeStaff() : activeStaff().filter(s => s.id === targetId);
    if (!targets.length) return;
    pushGroup({ id: "g-" + Date.now(), role: "user", text: "📌 تكليف: " + text, at: Date.now(), kind: "assign" });
    const tasks = read("cm_team_tasks", []) || [];
    groupBusy = true; refreshTeam();
    const today = new Date().toISOString().slice(0, 10);
    let ok = false;
    try {
      const prev = (read(GROUP_STORE, []) || []).filter(x => x.role === "user").slice(-8).map(x => String(x.text || "").replace(/^📌 تكليف: /, "")).filter(t => t && t !== text).join("\n---\n");
      const payload = isAll
        ? { kind: "assignment", source: "admin-group", title: text, note: "تكليف من قروب الفريق لكل الموظفين", context: prev, date: today, role: "team", staff: "الفريق كله", staffRole: "كل الأقسام" }
        : { kind: "assignment", source: "admin-group", title: text, note: "تكليف من قروب الفريق", context: prev, date: today, role: targets[0].id, staff: targets[0].name, staffRole: targets[0].short || targets[0].role };
      const res = await fetch(SHIP_HOOK_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!res.ok) throw new Error("HTTP " + res.status);
      ok = true;
    } catch (e) { ok = false; }
    targets.forEach(s => {
      tasks.unshift({ id: "t-" + Date.now() + "-" + s.id, title: text, assignee: s.id, date: today, time: "", note: isAll ? "تكليف من قروب الفريق لكل الموظفين" : "تكليف من قروب الفريق", done: false, notified: false, createdAt: Date.now(), sent: ok ? "ok" : "err", sentAt: ok ? Date.now() : undefined });
    });
    write("cm_team_tasks", tasks);
    if (isAll) {
      pushGroup({ id: "g-" + Date.now() + "-team", role: "staff", staff: "ship", staffName: "بشير العمراني", text: ok ? "✅ استلمنا التكليف كفريق ورفعناه للتنفيذ الفعلي عبر Ship. الناتج يوصلك على تيليجرام." : "⚠️ ما قدرنا نرفع التكليف للتنفيذ الآن. أعد المحاولة من تبويب المهام.", at: Date.now(), kind: "msg" });
    } else {
      const s = targets[0];
      pushGroup({ id: "g-" + Date.now() + "-" + s.id, role: "staff", staff: s.id, staffName: s.name, text: ok ? "✅ استلمت التكليف ورفعته للتنفيذ الفعلي عبر Ship. الناتج يوصلك على تيليجرام." : "⚠️ ما قدرت أرفع التكليف للتنفيذ الآن. أعد الإرسال من تبويب المهام.", at: Date.now(), kind: "msg" });
    }
    groupBusy = false; refreshTeam();
  }
  async function sendRoomMessage(s, text) {
    const rooms = read(ROOM_STORE, {}) || {};
    const history = rooms[s.id] || [];
    if (s.id === "design" && looksImage(text)) {
      rooms[s.id] = history.concat([{ role: "user", text, at: Date.now() }, { role: "assistant", text: "🎨 جهزت لك الصورة:", img: imgUrl(text), at: Date.now() }]);
      write(ROOM_STORE, rooms); refreshTeam(); return;
    }
    rooms[s.id] = history.concat([{ role: "user", text, at: Date.now() }]);
    write(ROOM_STORE, rooms); refreshTeam();
    if (looksExec(text)) { await dispatchExec(text, s.id, "", true); rooms[s.id].push({ role: "assistant", text: "⚡ رفعت الأمر للتنفيذ الفعلي عبر Ship، الناتج يوصلك على تيليجرام.", at: Date.now() }); write(ROOM_STORE, rooms); refreshTeam(); }
    const kb = await loadTeamKB();
    const sys = await withSpec(staffSystem(s, ADMIN_ROOM_RULES, kb), s);
    let reply;
    try { reply = await roomModel(sys, history.slice(-10), text, 1200); } catch (e) { reply = "⚠️ تعذر الرد الآن (" + (e && e.message ? e.message : "خطأ") + ")."; }
    rooms[s.id] = (read(ROOM_STORE, {}) || {})[s.id] || rooms[s.id];
    rooms[s.id].push({ role: "assistant", text: reply, at: Date.now() });
    write(ROOM_STORE, rooms); refreshTeam();
  }
  async function askSuggestion(s) {
    const kb = await loadTeamKB();
    const sys = await withSpec(staffSystem(s, ADMIN_ROOM_RULES, kb), s);
    let text;
    try { text = await roomModel(sys, [], "المدير يطلب اقتراحاتك: أعطني ٣ اقتراحات عملية ومختصرة لتطوير عمل قسمك أو عروض نقدمها للعملاء.", 700); } catch (e) { toast("تعذر طلب الاقتراح الآن"); return; }
    const sg = read(SUGG_STORE, []) || [];
    sg.unshift({ id: "s-" + Date.now(), staff: s.id, staffName: s.name, text, at: Date.now() });
    write(SUGG_STORE, sg.slice(0, 100));
    toast("وصل اقتراح من " + s.name); refreshTeam();
  }

  function looksImage(t) { return /(صمم|صمّم|صممي|ولّد|ولد|ارسم|رسمة|صورة|صوره|بوستر|تصميم|بوست|شعار|لوقو|poster|image|logo|design)/i.test(String(t || "")); }
  function imgUrl(prompt) { return "https://image.pollinations.ai/prompt/" + encodeURIComponent(String(prompt) + " — تصميم إعلاني احترافي مربع بهوية Creative Media، ألوان كحلي وذهبي، خلفية نظيفة فخمة، جودة عالية") + "?width=1080&height=1080&nologo=true&seed=" + (Date.now() % 100000); }
  function tcBubbles(msgs, by) {
    if (!msgs.length) return "";
    return msgs.map(m => {
      if (m.role === "user") return `<div class="tc-b me">${esc(m.text)}</div>`;
      const st = by[m.staff] || {};
      const initial = st.initial || String(m.staffName || "?").charAt(0);
      if (m.img) return `<div class="tc-b them img"><div class="tc-who">${esc(initial)} · ${esc(m.staffName || "")} · تصميم</div>${m.text ? esc(m.text) + "<br>" : ""}<img src="${esc(m.img)}" alt="تصميم" loading="lazy"><div class="tc-img-acts"><a href="${esc(m.img)}" target="_blank" rel="noopener">فتح الصورة</a></div></div>`;
      return `<div class="tc-b them${m.kind === "report" ? " rep" : ""}"><div class="tc-who">${esc(initial)} · ${esc(m.staffName || "")}${m.kind === "report" ? " · تقرير عمل" : ""}</div>${esc(m.text)}</div>`;
    }).join("");
  }
  function renderTeam() {
    const staff = getStaff();
    const by = Object.fromEntries(staff.map(s => [s.id, s]));
    if (roomStaff) {
      const s = by[roomStaff] || staff.find(x => x.id === roomStaff);
      if (!s) { roomStaff = null; return renderTeam(); }
      const msgs = ((read(ROOM_STORE, {}) || {})[s.id]) || [];
      const bodies = msgs.map(m => m.role === "user" ? `<div class="tc-b me">${esc(m.text)}</div>` : (m.img ? `<div class="tc-b them img">${m.text ? esc(m.text) + "<br>" : ""}<img src="${esc(m.img)}" alt="تصميم" loading="lazy"><div class="tc-img-acts"><a href="${esc(m.img)}" target="_blank" rel="noopener">فتح الصورة</a></div></div>` : `<div class="tc-b them">${esc(m.text)}</div>`)).join("") || `<div class="tc-empty">ابدأ الحديث مع ${esc(s.name)}</div>`;
      return `<div class="tc" style="position:fixed;top:0;right:0;left:0;bottom:0;z-index:80;background:#f7f6f2;display:flex;flex-direction:column;direction:rtl;height:100vh;height:100dvh"><div class="tc-head"><span class="tc-ava">${esc(s.initial || s.name.charAt(0))}</span><div><b>${esc(s.name)}</b><small>${esc(s.role)} · حديث خاص</small></div><button type="button" class="tc-x" id="roomBack">رجوع</button></div>
        <div class="tc-msgs" id="roomMsgs">${bodies}</div>
        <div class="tc-quick"><button type="button" data-room-sugg="${esc(s.id)}">💡 اطلب اقتراحاً</button><button type="button" id="roomClear">🗑 مسح الحديث</button></div>
        <div class="tc-compose"><div class="tc-row"><textarea id="roomInput" rows="1" placeholder="اكتب رسالتك إلى ${esc(s.name)}…"></textarea><button type="button" class="tc-send" id="roomSend" ${groupBusy ? "disabled" : ""}>${groupBusy ? "…" : "➤"}</button></div></div></div>`;
    }
    const g = (read(GROUP_STORE, []) || []).slice(-80);
    const bodies = tcBubbles(g, by);
    const sg = read(SUGG_STORE, []) || [];
    const suggHtml = sg.length ? sg.map(x => `<div class="list-item"><div class="list-item-head"><b>${esc(x.staffName || "")}</b><small>${fmtDate(x.at)}</small></div><div style="white-space:pre-wrap;font-size:13px;line-height:1.8;margin-top:4px">${esc(x.text)}</div></div>`).join("") : '<div class="empty">ما فيه اقتراحات محفوظة بعد. اضغط «اطلب اقتراحاً» على أي موظف.</div>';
    const cards = staff.map(s => `<div class="list-item"><div class="list-item-head"><b>${esc(s.name)}</b><small>${esc(s.role)}</small><span class="spacer" style="flex:1"></span><button type="button" class="btn ghost sm" data-room-open="${esc(s.id)}">تكلم معه</button><button type="button" class="btn ghost sm" data-sugg-ask="${esc(s.id)}">اطلب اقتراحاً</button></div></div>`).join("");
    const opts = activeStaff().map(s => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join("");
    const chat = chatOpen ? `<div class="tc" style="position:fixed;top:0;right:0;left:0;bottom:0;z-index:80;background:#f7f6f2;display:flex;flex-direction:column;direction:rtl;height:100vh;height:100dvh"><div class="tc-head"><span class="tc-ava">ف</span><div><b>قروب فريق Creative Media</b><small>${activeStaff().length} موظف · المدير طارق</small></div><button type="button" class="tc-x" id="groupClose">إغلاق</button></div>
        <div class="tc-msgs" id="groupMsgs">${bodies || '<div class="tc-empty">اكتب رسالة للفريق، أو أرسلها كتكليف، أو اطلب منهم تقرير عمل.</div>'}</div>
        <div class="tc-quick"><button type="button" id="groupReport" ${groupBusy ? "disabled" : ""}>📋 طلب تقرير عمل</button><button type="button" id="groupSuggBtn" ${groupBusy ? "disabled" : ""}>💡 اقتراح من الكل</button></div>
        <div class="tc-compose">
          <div class="tc-tools"><select id="groupTo"><option value="all">👥 كل الفريق</option>${opts}</select><label class="tc-chk"><input type="checkbox" id="groupAssign"> 📌 إرسال كتكليف</label></div>
          <div class="tc-row"><textarea id="groupInput" rows="1" placeholder="اكتب رسالتك…"></textarea><button type="button" class="tc-send" id="groupSend" ${groupBusy ? "disabled" : ""}>${groupBusy ? "…" : "➤"}</button></div>
        </div></div>` : "";
    return `${chat}<div class="section-title"><div><h2>قروب الفريق</h2><p>محادثة جماعية مع كل الموظفين: رسائل، تكليفات للتنفيذ، وتقارير عمل.</p></div><span class="spacer"></span>${chatOpen ? "" : '<button type="button" class="btn gold sm" id="groupOpen">فتح القروب</button>'}</div>
      <div class="card"><div class="card-head"><b>اقتراحات الموظفين</b></div>${suggHtml}</div>
      <div class="card"><div class="card-head"><b>الحديث مع الموظفين (خاص)</b></div>${cards}</div>`;
  }
  function wireTeam() {
    const on = (id, ev, fn) => { const el = $(id); if (el) el.addEventListener(ev, fn); };
    const curTo = () => ($("#groupTo") ? $("#groupTo").value : "all");
    const toBottom = () => { ["#groupMsgs", "#roomMsgs"].forEach(s => { const m = $(s); if (m) m.scrollTop = m.scrollHeight; }); };
    toBottom();
    on("#groupOpen", "click", () => { chatOpen = true; render("team"); });
    on("#groupClose", "click", () => { chatOpen = false; render("team"); });
    on("#groupSend", "click", () => {
      const inp = $("#groupInput"); const text = inp ? inp.value.trim() : ""; if (!text) { toast("اكتب الرسالة أولاً"); return; }
      const isAssign = $("#groupAssign") && $("#groupAssign").checked; const to = curTo();
      if (groupBusy) return;
      inp.value = ""; groupBusy = true;
      if (isAssign) assignFromGroup(text, to); else sendGroupMessage(text, to);
    });
    on("#groupInput", "keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); const b = $("#groupSend"); if (b) b.click(); } });
    on("#groupReport", "click", () => { if (groupBusy) return; sendGroupReport(curTo()); });
    on("#groupSuggBtn", "click", async () => {
      if (groupBusy) return;
      await sendGroupMessage("كل واحد فيكم يعطينا اقتراحاً واحداً عملياً ومختصراً يطوّر شغلنا أو يزيد رضا العملاء.", "all");
      activeStaff().forEach(s => {
        const gg = read(GROUP_STORE, []) || [];
        const last = gg.slice().reverse().find(x => x.role === "staff" && x.staff === s.id && x.kind === "msg");
        if (!last) return;
        const sg = read(SUGG_STORE, []) || [];
        if (sg.some(x => x.ref === last.id)) return;
        sg.unshift({ id: "s-" + Date.now() + "-" + s.id, staff: s.id, staffName: s.name, text: last.text, at: last.at, ref: last.id });
        write(SUGG_STORE, sg.slice(0, 100));
      });
      refreshTeam();
    });
    document.querySelectorAll("[data-room-open]").forEach(b => b.addEventListener("click", () => { roomStaff = b.dataset.roomOpen; render("team"); }));
    document.querySelectorAll("[data-sugg-ask]").forEach(b => b.addEventListener("click", () => { const s = getStaff().find(x => x.id === b.dataset.suggAsk); if (s) askSuggestion(s); toast("جاري طلب اقتراح من " + s.name + "…"); }));
    on("#roomBack", "click", () => { roomStaff = null; render("team"); });
    on("#roomClear", "click", () => { if (!confirm("مسح هذا الحديث؟")) return; const rooms = read(ROOM_STORE, {}) || {}; delete rooms[roomStaff]; write(ROOM_STORE, rooms); render("team"); });
    const rs = document.querySelector("[data-room-sugg]"); if (rs) rs.addEventListener("click", () => { const s = getStaff().find(x => x.id === rs.dataset.roomSugg); if (s) { askSuggestion(s); toast("جاري طلب اقتراح…"); } });
    on("#roomSend", "click", () => {
      const inp = $("#roomInput"); const text = inp ? inp.value.trim() : ""; if (!text || groupBusy) return;
      const s = getStaff().find(x => x.id === roomStaff); if (!s) return;
      inp.value = ""; groupBusy = true; refreshTeam(); sendRoomMessage(s, text).finally(() => { groupBusy = false; refreshTeam(); });
    });
    on("#roomInput", "keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); const b = $("#roomSend"); if (b) b.click(); } });
  }

  /* ---------- Router ---------- */
  const renderers = {
    staff: [renderStaff, wireStaff],
    team: [renderTeam, wireTeam],
    content: [renderContent, wireContent],
    clients: [renderClients, wireClients],
    payments: [renderPayments, wirePayments],
    tasks: [renderTasks, wireTasks],
    settings: [renderSettings, wireSettings],
    reports: [renderReports, wireReports]
  };
  function render(tab) {
    const r = renderers[tab] || renderers.staff;
    $("#content").innerHTML = r[0]();
    r[1]();
    document.querySelectorAll("#tabs button").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
  }

  function init() {
    if (!initGate()) return;
    render("staff");
    refreshCloud(false);
    setInterval(() => refreshCloud(true), 20000);
    bindTabs();
    $("#logoutBtn").addEventListener("click", () => { localStorage.removeItem(ADMIN_OK_KEY); location.reload(); });
    $("#modalClose").addEventListener("click", closeModal);
    $("#modal").addEventListener("click", (e) => { if (e.target === $("#modal")) closeModal(); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
