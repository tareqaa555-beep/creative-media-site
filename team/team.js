(() => {
  "use strict";

  const CFG = window.TEAM_CONFIG || {};
  const API_BASE = (CFG.apiBase || "https://api.dify.ai/v1").replace(/\/+$/, "");
  const SHIP_HOOK_URL = "https://tareq.ship.space/hooks/17fc2c47-82ae-4d55-9f8a-41006f9c762a/UEjHBWzVyDPhwsMPI9z1TRXokvP1yerz97tu56SwbjI";
  const TEAM_RESULTS_URL = "https://raw.githubusercontent.com/tareqaa555-beep/creative-media-site/main/team-results.json";
  const PENDING_STORE = "cm_ship_pending";
  const shipWatching = {};
  function newRequestId() { return "r-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8); }
  function getPendingShip() { try { return JSON.parse(localStorage.getItem(PENDING_STORE) || "[]") || []; } catch (e) { return []; } }
  function rememberPendingShip(rid, staffId) { try { const a = getPendingShip().filter(x => x && x.rid !== rid); a.push({ rid, staff: staffId, at: Date.now() }); localStorage.setItem(PENDING_STORE, JSON.stringify(a.slice(-10))); } catch (e) {} }
  function clearPendingShip(rid) { try { localStorage.setItem(PENDING_STORE, JSON.stringify(getPendingShip().filter(x => x && x.rid !== rid))); } catch (e) {} }
  async function watchShipResult(rid, staff) {
    if (!rid || shipWatching[rid]) return;
    shipWatching[rid] = true;
    try {
      for (let i = 0; i < 240; i++) {
        await new Promise(r => setTimeout(r, 5000));
        if (!getPendingShip().some(x => x && x.rid === rid)) return;
        try {
          const res = await fetch(TEAM_RESULTS_URL + "?t=" + Date.now(), { cache: "no-store" });
          if (!res.ok) continue;
          const arr = await res.json();
          const hit = (Array.isArray(arr) ? arr : []).find(x => x && x.requestId === rid);
          if (hit) { showShipResult(hit, staff); return; }
        } catch (e) {}
      }
    } finally { delete shipWatching[rid]; }
  }
  function showShipResult(hit, staff) {
    clearPendingShip(hit.requestId);
    const st = byId[hit.staff] || staff || byId.design;
    const imgs = (hit.images || []).filter(x => x && x.url);
    let txt = hit.text || "وصل الناتج النهائي لطلبك.";
    if (imgs.length) txt += "\n\n" + imgs.map((x, i) => "![" + (x.name || ("الناتج " + (i + 1))) + "](" + x.url + ")").join("\n");
    if (hit.url) txt += "\n\n[" + (hit.linkName || "تحميل الملف") + "](" + hit.url + ")";
    const msg = { id: "a-res-" + Date.now(), role: "assistant", text: txt, staff: st.id, rating: 0, at: Date.now() };
    state.messages.push(msg);
    hideWelcome();
    appendStaticAssistant(msg);
    saveJSON(MSG_STORE, state.messages);
    try { persistCurrentChat(); } catch (e) {}
    scrollBottom();
    toast("وصل الناتج النهائي لطلبك ✅");
  }
  const ROLE_SCOPE = {
    design: /(صور|صورة|بوستر|بوسترات|شعار|لوجو|لوقو|تصميم|تصاميم|صمم|صمّم|جرافيك|فيديو|موشن|غلاف|بنر|بروشور|كارت|فلاير|بوست)/,
    content: /(اكتب|كتابة|منشور|منشورات|كابشن|نص|نصوص|سكربت|مقال|محتوى|عبارة|وصف)/,
    strategy: /(خطة|استراتيجية|حملة|تحليل|دراسة|تسعير|بريف|هوية|عرض تقديمي|جمهور|سوق)/,
    publish: /(انشر|نشر|جدول نشر|منصات|انستقرام|فيسبوك|تيك توك|حساب|ممول|إعلان ممول)/,
    tech: /(تطبيق|موقع|برمجة|نظام|متجر|apk|صفحة|لوحة تحكم|api|قاعدة بيانات|سيرفر|هوست)/,
    internal: /(تقرير|تنظيم|متابعة|مهمة|مهام|أرشفة|تنسيق|ملف)/,
    hyv: /(تذكير|ذكرني|موعد|اجتماع|تقويم|مواعيد|جدول أعمال|احجز)/,
    ship: /(.+)/
  };
  function roleAllows(roleId, text) {
    if (roleId === "ship") return true;
    if (roleId === "review" || roleId === "intake") return false;
    const re = ROLE_SCOPE[roleId];
    return re ? re.test(String(text || "")) : true;
  }
  function suggestRole(text) {
    const order = ["design", "content", "publish", "tech", "hyv", "internal", "strategy"];
    for (const id of order) { if (ROLE_SCOPE[id].test(String(text || ""))) return id; }
    return "strategy";
  }
  async function requestPallyPoster(queryText) {
    const prof = getClientProfile();
    const cleanReq = String(queryText || "").replace(/^\[ملف العميل:[^\n]*\]\n/, "").replace(/^\[طلب مباشر:[^\n]*\]\n/, "").replace(/^طلب العميل:\s*/, "");
    const rid = newRequestId();
    const res = await fetch(SHIP_HOOK_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ requestId: rid, title: "تصميم بوستر — بالي", role: "design", staff: "بالي", request: cleanReq, brief: "طلب تصميم من العميل عبر تطبيق الفريق.", plan: "", final: "", client: prof && prof.name ? prof.name : "" }) });
    if (!res.ok) throw new Error("HTTP " + res.status);
    rememberPendingShip(rid, "design");
    watchShipResult(rid, byId.design);
    return rid;
  }
  const POSTER_WORD_RE = /(بوستر|بوست|صورة|صور|شعار|تصميم|لوجو|لوقو|غلاف|بروشور|كارت|فلاير|بنر)/;
  function resumePendingShip() {
    getPendingShip().forEach(x => { if (x && x.rid) watchShipResult(x.rid, byId[x.staff]); });
  }
  async function checkClientResults() {
    try {
      const prof = getClientProfile();
      const nm = String(prof && prof.name || "").trim();
      if (!nm) return;
      let seen = [];
      try { seen = JSON.parse(localStorage.getItem("cm_ship_seen") || "[]") || []; } catch (e) { seen = []; }
      const res = await fetch(TEAM_RESULTS_URL + "?t=" + Date.now(), { cache: "no-store" });
      if (!res.ok) return;
      const arr = await res.json();
      if (!Array.isArray(arr)) return;
      let changed = false;
      arr.forEach(hit => {
        if (!hit || !hit.client || String(hit.client).trim() !== nm) return;
        if (seen.includes(hit.requestId)) return;
        seen.push(hit.requestId); changed = true;
        showShipResult(hit, byId[hit.staff]);
      });
      if (changed) localStorage.setItem("cm_ship_seen", JSON.stringify(seen.slice(-40)));
    } catch (e) {}
  }
  const KEY_STORE = "cm_dify_api_key";
  const CONV_STORE = "cm_team_conversation_id";
  const MSG_STORE = "cm_team_messages";
  const USER_STORE = "cm_team_user_id";
  const LIB_STORE = "cm_team_library";
  const STATUS_STORE = "cm_team_status";
  const CLIENT_STORE = "cm_team_client";
  const CHATS_STORE = "cm_team_chats";
  const RATINGS_STORE = "cm_team_ratings";
  const TASKS_STORE = "cm_team_tasks";
  const LEADS_STORE = "cm_team_leads";
  const REPORT_STORE = "cm_team_last_report";
  const UPSALE_STORE = "cm_team_upsells";

  function adminSettings() {
    try { return JSON.parse(localStorage.getItem("cm_team_settings") || "{}") || {}; } catch (e) { return {}; }
  }
  const STAFF_DEFAULT = [
    { id: "strategy", name: "سالم العزي", role: "المدير الإبداعي للاستراتيجية وخدمة العملاء", short: "الاستراتيجية وخدمة العملاء", initial: "س", color: "linear-gradient(135deg,#12243b,#2f527c)", photo: "avatars/salim.jpg", direct: true },
    { id: "content", name: "هدى الشامي", role: "كاتبة المحتوى والإعلانات", short: "كتابة المحتوى والإعلانات", initial: "ه", color: "linear-gradient(135deg,#8b4a5c,#c07f8f)", photo: "avatars/huda.jpg", direct: true },
    { id: "design", name: "بالي", role: "تصميم البوسترات", short: "تصميم البوسترات", initial: "ب", color: "linear-gradient(135deg,#b98a2e,#d6a84a)", photo: "", direct: true },
    { id: "publish", name: "منى الحكيمي", role: "مسؤولة النشر على المنصات", short: "نشر المحتوى على المنصات", initial: "م", color: "linear-gradient(135deg,#305c63,#57949d)", photo: "avatars/mona.jpg", direct: true },
    { id: "tech", name: "فؤاد الحداد", role: "مطوّر التطبيقات والأنظمة", short: "برمجة التطبيقات والأنظمة", initial: "ف", color: "linear-gradient(135deg,#28457a,#5379bc)", photo: "avatars/fouad.jpg", direct: true },
    { id: "internal", name: "نجيب الشيباني", role: "المساعد الداخلي للفريق", short: "المساعد الداخلي للفريق", initial: "ن", color: "linear-gradient(135deg,#46613f,#7c9c70)", photo: "avatars/najib.jpg", direct: true },
    { id: "hyv", name: "انتصار معياد", role: "السكرتير التنفيذي", short: "السكرتير التنفيذي", initial: "ا", color: "linear-gradient(135deg,#b98a2e,#6b4f1d)", photo: "", direct: true },
    { id: "review", name: "طارق الجعدي", role: "المدير العام", short: "المدير العام", initial: "ط", color: "linear-gradient(135deg,#3b2f2a,#7b6553)", photo: "avatars/tareq.jpg", direct: true },
    { id: "intake", name: "ريم الصبري", role: "موظفة الاستقبال والاستمارة", short: "الاستقبال والاستمارة", initial: "ر", color: "linear-gradient(135deg,#4e6b86,#91acc2)", photo: "avatars/reem.jpg", direct: true },
    { id: "ship", name: "بشير العمراني", role: "تنفيذ الطلبات", short: "تنفيذ الطلبات", initial: "S", color: "linear-gradient(135deg,#12243b,#b98a2e)", photo: "../assets/logo-mark.png", direct: true }
  ];
  const STAFF = (() => {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem("cm_team_staff") || "null"); } catch (e) {}
    if (!Array.isArray(saved) || !saved.length) return STAFF_DEFAULT.map(s => ({ ...s }));
    return STAFF_DEFAULT.map(d => {
      const o = saved.find(x => x && x.id === d.id) || {};
      return { ...d, ...o, id: d.id, name: (o.name || d.name).trim(), role: (o.role || d.role).trim(), color: o.color || d.color, initial: o.initial || String(o.name || d.name).trim().charAt(0) || d.initial, direct: o.direct !== false, hidden: !!o.hidden };
    });
  })();
  const byId = Object.fromEntries(STAFF.map(s => [s.id, s]));
  const SUGGESTIONS = [
    "أبي حملة إعلانية كاملة لمطعمي في صنعاء",
    "صمّم لي بوستر إعلان لمتجري",
    "اكتب لي 5 منشورات جاهزة لصفحتي",
    "أبي تطبيق جوال لمشروعي",
    "أحتاج هوية بصرية كاملة",
    "جهّز لي جدول نشر شهري",
    "أبي إعلاناً ممولاً يجيب عملاء",
    "وش تنصحني أسوي لإطلاق مشروعي؟"
  ];

  const $ = (sel) => document.querySelector(sel);
  const els = {
    staffList: $("#staffList"),
    messages: $("#messages"),
    welcome: $("#welcome"),
    directHead: $("#directHead"), directBack: $("#directBack"), directAvatar: $("#directAvatar"), directName: $("#directName"), directRole: $("#directRole"),
    suggestions: $("#suggestions"),
    composer: $("#composer"),
    input: $("#input"),
    sendBtn: $("#sendBtn"),
    attachBtn: $("#attachBtn"), pasteBtn: $("#pasteBtn"),
    fileInput: $("#fileInput"),
    attachments: $("#attachments"),
    newChatBtn: $("#newChatBtn"),
    settingsBtn: $("#settingsBtn"),
    settingsModal: $("#settingsModal"),
    apiKeyInput: $("#apiKeyInput"),
    settingsSave: $("#settingsSave"),
    settingsCancel: $("#settingsCancel"),
    micBtn: $("#micBtn"),
    libraryBtn: $("#libraryBtn"),
    profileBtn: $("#profileBtn"),
    libraryModal: $("#libraryModal"),
    libraryList: $("#libraryList"),
    libraryClose: $("#libraryClose"),
    staffModal: $("#staffModal"), staffSheetList: $("#staffSheetList"), staffClose: $("#staffClose"),
    clientModal: $("#clientModal"),
    clientName: $("#clientName"),
    clientPhone: $("#clientPhone"),
    clientColors: $("#clientColors"),
    clientAudience: $("#clientAudience"),
    clientNotes: $("#clientNotes"), clientDeal: $("#clientDeal"), clientPaid: $("#clientPaid"),
    clientCancel: $("#clientCancel"),
    clientSave: $("#clientSave"),
    statusChips: $("#statusChips"), netBar: $("#netBar"),
    chatsBtn: $("#chatsBtn"), calendarBtn: $("#calendarBtn"), adminBtn: $("#adminBtn"),
    stripLibraryBtn: $("#stripLibraryBtn"), stripProfileBtn: $("#stripProfileBtn"),
    chatsModal: $("#chatsModal"), chatSearch: $("#chatSearch"), chatList: $("#chatList"), chatsClose: $("#chatsClose"), chatsNew: $("#chatsNew"),
    calendarModal: $("#calendarModal"), taskTitle: $("#taskTitle"), taskDate: $("#taskDate"), taskTime: $("#taskTime"), taskNote: $("#taskNote"), addTaskBtn: $("#addTaskBtn"), taskList: $("#taskList"), calendarClose: $("#calendarClose"),
    adminModal: $("#adminModal"), adminContent: $("#adminContent"), adminClose: $("#adminClose"),
    imageBtn: $("#imageBtn"), imageModal: $("#imageModal"), posterTitle: $("#posterTitle"), posterSub: $("#posterSub"), posterPhone: $("#posterPhone"), posterScheme: $("#posterScheme"), posterPreview: $("#posterPreview"), posterGenerate: $("#posterGenerate"), posterDownloadPng: $("#posterDownloadPng"), posterDownloadSvg: $("#posterDownloadSvg"), imageClose: $("#imageClose"),
    quickBtn: $("#quickBtn"), quickModal: $("#quickModal"), quickName: $("#quickName"), quickPhone: $("#quickPhone"), quickService: $("#quickService"), quickDetails: $("#quickDetails"), quickSave: $("#quickSave"), quickClose: $("#quickClose"),
    widgetBtn: $("#widgetBtn"), widgetModal: $("#widgetModal"), widgetCode: $("#widgetCode"), widgetCopy: $("#widgetCopy"), widgetClose: $("#widgetClose"),
    templatesBtn: $("#templatesBtn"), templatesModal: $("#templatesModal"), templatesList: $("#templatesList"), templatesClose: $("#templatesClose"),
    docsBtn: $("#docsBtn"), docsModal: $("#docsModal"), docType: $("#docType"), docClient: $("#docClient"), docAmount: $("#docAmount"), docDetails: $("#docDetails"), docsClose: $("#docsClose"), docsPrint: $("#docsPrint"),
    accountsModal: $("#accountsModal"), accWebsite: $("#accWebsite"), accFacebook: $("#accFacebook"), accInstagram: $("#accInstagram"), accTiktok: $("#accTiktok"), accTelegram: $("#accTelegram"), accWhatsapp: $("#accWhatsapp"), accNotes: $("#accNotes"), accountsClose: $("#accountsClose"), accountsSave: $("#accountsSave"),
    installBtn: $("#installBtn"),
    installCta: $("#installCta"),
    toast: $("#toast")
  };

  const state = {
    conversationId: localStorage.getItem(CONV_STORE) || "",
    messages: readJSON(MSG_STORE, []),
    attachments: [],
    activeDirect: null,
    busy: false,
    typingStaff: null,
    status: localStorage.getItem(STATUS_STORE) || "working",
    voiceAsked: false,
    chats: readJSON(CHATS_STORE, []),
    chatId: localStorage.getItem("cm_team_active_chat") || ""
  };

  function readJSON(key, fallback) {
    try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; }
  }
  function saveJSON(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} }
  function getKey() { return (localStorage.getItem(KEY_STORE) || CFG.apiKey || "").trim(); }
  function getUserId() {
    let id = localStorage.getItem(USER_STORE);
    if (!id) { id = "web-" + Math.random().toString(36).slice(2, 12); localStorage.setItem(USER_STORE, id); }
    return id;
  }
  function toast(text) {
    els.toast.textContent = text;
    els.toast.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => els.toast.classList.remove("show"), 2200);
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  /* ---------- Avatars & staff ---------- */
  function avatarHTML(staff, extraClass = "") {
    const cls = "avatar " + extraClass;
    if (staff.photo) {
      return `<span class="${cls}" style="background:${staff.color}" data-initial="${escapeHtml(staff.initial)}">
        <img src="${escapeHtml(staff.photo)}?v=25" alt="${escapeHtml(staff.name)}" loading="lazy" onerror="this.remove()">
      </span>`;
    }
    return `<span class="${cls}" style="background:${staff.color}">${escapeHtml(staff.initial)}</span>`;
  }

  function renderStaff() {
    els.staffList.innerHTML = STAFF.filter(s => !s.hidden).map(s => {
      const active = state.activeDirect === s.id || state.typingStaff === s.id;
      const tag = s.direct ? "button" : "div";
      const attrs = s.direct ? `type="button" data-staff="${s.id}" title="تحدث مباشرة مع ${escapeHtml(s.name)}"` : "";
      return `<li>
        <${tag} class="staff-item ${active ? "active" : ""} ${s.direct ? "is-direct" : ""}" ${attrs}>
          ${avatarHTML(s)}
          <span class="staff-meta">
            <span class="staff-name">${escapeHtml(s.name)}</span>
            <span class="staff-role">${escapeHtml(s.role)}</span>
          </span>
          ${s.direct ? `<span class="staff-direct-mark">مباشر</span>` : ""}
        </${tag}>
      </li>`;
    }).join("");
    els.staffList.querySelectorAll("[data-staff]").forEach(btn => {
      btn.addEventListener("click", () => toggleDirect(btn.dataset.staff));
    });
    if (els.staffSheetList) {
      els.staffSheetList.innerHTML = STAFF.filter(s => !s.hidden).map(s => {
        const active = state.activeDirect === s.id || state.typingStaff === s.id;
        return `<button type="button" class="sstaff-item${active ? " active" : ""}" data-sheet-staff="${s.id}">
          ${avatarHTML(s)}
          <span class="staff-meta"><span class="staff-name">${escapeHtml(s.name)}</span><span class="staff-role">${escapeHtml(s.role)}</span></span>
          ${s.direct ? '<span class="staff-direct-mark">مباشر</span>' : ""}
        </button>`;
      }).join("");
      els.staffSheetList.querySelectorAll("[data-sheet-staff]").forEach(btn => {
        btn.addEventListener("click", () => {
          if (!byId[btn.dataset.sheetStaff]?.direct) return;
          toggleDirect(btn.dataset.sheetStaff);
          closeStaffSheet();
          const chatBn = document.getElementById("bnChat"); if (chatBn) chatBn.click();
        });
      });
    }
  }

  function toggleDirect(id) {
    const staff = byId[id];
    if (!staff || !staff.direct) return;
    if (state.activeDirect === id) {
      state.activeDirect = null;
      els.input.placeholder = "اكتب طلبك…";
      toast("رجعت المحادثة للفريق كامل");
    } else {
      state.activeDirect = id;
      els.input.placeholder = `اكتب ل${staff.name.split(" ")[0]}…`;
      toast(`المحادثة الآن مباشرة مع ${staff.name}`);
    }
    updateDirectUI();
    renderStaff();
    els.input.focus();
  }

  function updateDirectUI() {
    const s = state.activeDirect ? byId[state.activeDirect] : null;
    const chatEl = document.querySelector(".chat");
    if (chatEl) chatEl.classList.toggle("direct-chat", !!s);
    if (els.directHead) {
      els.directHead.classList.toggle("hidden", !s);
      if (s) {
        els.directAvatar.style.background = s.color;
        els.directAvatar.innerHTML = s.photo ? `<img src="${escapeHtml(s.photo)}?v=25" alt="${escapeHtml(s.name)}" onerror="this.remove()">` : escapeHtml(s.initial);
        els.directName.textContent = s.name;
        els.directRole.textContent = s.role;
      }
    }
    els.composer.classList.toggle("direct-mode", !!s);
    renderAttachments();
    if (s) {
      hideWelcome();
      requestAnimationFrame(() => scrollBottom(false));
    } else if (!state.messages.length && !els.messages.querySelector(".messages-inner .msg")) {
      showWelcome();
    }
  }

  function renderAttachments() {
    const chunks = [];
    state.attachments.forEach(a => {
      chunks.push(`<span class="attachment-chip">
        <span class="clip-dot"></span>
        <span>${escapeHtml(a.name)}</span>
        <button type="button" data-remove-file="${a.id}" title="إزالة">×</button>
      </span>`);
    });
    els.attachments.innerHTML = chunks.join("");
    els.attachments.querySelectorAll("[data-remove-file]").forEach(b => {
      b.addEventListener("click", () => {
        state.attachments = state.attachments.filter(x => x.id !== b.dataset.removeFile);
        renderAttachments();
      });
    });
  }

  /* ---------- Markdown ---------- */
  function renderMarkdown(text) {
    try {
      if (window.marked && window.DOMPurify) {
        const raw = window.marked.parse(text, { breaks: true, gfm: true });
        return window.DOMPurify.sanitize(raw, { ADD_ATTR: ["target"] });
      }
    } catch (e) { /* fall through */ }
    return `<p>${escapeHtml(text).replace(/\n/g, "<br>")}</p>`;
  }

  function enhanceMarkdown(container, rawText) {
    container.querySelectorAll("pre").forEach(pre => {
      if (pre.querySelector(".code-copy")) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "code-copy";
      btn.textContent = "نسخ";
      btn.addEventListener("click", async (e) => {
        e.stopPropagation();
        const code = pre.querySelector("code");
        await copyText(code ? code.textContent : pre.textContent);
        btn.textContent = "تم ✓";
        setTimeout(() => { btn.textContent = "نسخ"; }, 1400);
      });
      pre.appendChild(btn);
    });
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
    }
  }

  /* ---------- Client profile, status, library, WhatsApp, voice ---------- */
  function getClientProfile() { return readJSON(CLIENT_STORE, {}) || {}; }
  function clientPrefix() {
    const p = getClientProfile();
    const parts = [];
    if (p.name) parts.push("اسم النشاط/العميل: " + p.name);
    if (p.phone) parts.push("واتساب العميل: " + p.phone);
    if (p.colors) parts.push("الألوان المفضلة: " + p.colors);
    if (p.audience) parts.push("الجمهور المستهدف: " + p.audience);
    if (p.notes) parts.push("ملاحظات مهمة: " + p.notes);
    return parts.length ? "[ملف العميل: " + parts.join("؛ ") + "]\n" : "";
  }
  function openClient() {
    const p = getClientProfile();
    els.clientName.value = p.name || "";
    els.clientPhone.value = p.phone || "";
    els.clientColors.value = p.colors || "";
    els.clientAudience.value = p.audience || "";
    els.clientNotes.value = p.notes || "";
    if (els.clientDeal) els.clientDeal.value = p.deal || "";
    if (els.clientPaid) els.clientPaid.value = p.paid || "";
    els.clientModal.classList.remove("hidden");
    els.clientName.focus();
  }
  function closeClient() { els.clientModal.classList.add("hidden"); }
  function saveClient() {
    const p = {
      name: els.clientName.value.trim(),
      phone: els.clientPhone.value.trim(),
      colors: els.clientColors.value.trim(),
      audience: els.clientAudience.value.trim(),
      notes: els.clientNotes.value.trim(),
      deal: Number((els.clientDeal && els.clientDeal.value) || 0),
      paid: Number((els.clientPaid && els.clientPaid.value) || 0)
    };
    const prev = getClientProfile();
    localStorage.setItem(CLIENT_STORE, JSON.stringify(p));
    if ((p.name || p.phone) && (!prev.name || prev.name !== p.name) && els.input && !els.input.value.trim()) {
      els.input.value = "مرحباً " + (p.name || "") + " 👋 نحن من فريق Creative Media، سعداء بتواصلكم معنا. جاهزين نخدمكم بأفضل صورة، تحب نبدأ بمناقشة فكرتكم؟";
      autoResize();
    }
    saveClientProject();
    touchLead();
    closeClient();
    toast("تم حفظ ملف العميل، الفريق سيستخدمه تلقائياً");
  }

  const STATUS_LABELS = { working: "قيد التجهيز", review: "بانتظار موافقتك", ready: "جاهز" };
  function renderStatus() {
    if (!els.statusChips) return;
    els.statusChips.querySelectorAll("button").forEach(b => b.classList.toggle("active", b.dataset.status === state.status));
  }
  function setStatus(status, silent) {
    if (!STATUS_LABELS[status]) return;
    state.status = status;
    localStorage.setItem(STATUS_STORE, status);
    renderStatus();
    if (!silent) toast("حالة الطلب: " + STATUS_LABELS[status]);
  }

  function plainForWhatsApp(text) {
    return String(text)
      .replace(/```[a-zA-Z0-9-]*\n?/g, "")
      .replace(/```/g, "")
      .replace(/^#{1,6}\s*/gm, "")
      .replace(/\*\*(.*?)\*\*/gs, "*$1*")
      .replace(/^[*-]\s+/gm, "• ")
      .trim();
  }
  function sendWhatsApp(text, phoneOverride) {
    const p = getClientProfile();
    const phone = String(phoneOverride || p.phone || "").replace(/[^0-9]/g, "");
    const url = "https://wa.me/" + phone + "?text=" + encodeURIComponent(plainForWhatsApp(text));
    window.open(url, "_blank", "noopener");
  }

  function buildClientProject() {
    const p = getClientProfile();
    const name = String(p.name || "").trim();
    const phone = String(p.phone || "").trim();
    if (!name && !phone) return null;
    const key = phone || name;
    const allChats = loadChats();
    const chats = allChats.filter(c => (name && c.client === name) || allChats.length === 1);
    const outputs = [];
    chats.forEach(c => (c.messages || []).forEach(m => { if (m.role === "assistant" && m.text) outputs.push({ text: m.text, staff: m.staff || "", at: m.at || c.updatedAt || c.createdAt || 0 }); }));
    if (!outputs.length) state.messages.forEach(m => { if (m.role === "assistant" && m.text) outputs.push({ text: m.text, staff: m.staff || "", at: m.at || Date.now() }); });
    const invoices = (readJSON(INVOICE_STORE, []) || []).filter(inv => inv.client && (inv.client === name || inv.client === phone));
    const allAcc = getAllAccounts();
    const accounts = allAcc[key] || allAcc[phone] || allAcc[name] || {};
    const tasks = getTasks().filter(t => name && ((t.title || "").includes(name) || (t.note || "").includes(name)));
    const leads = getLeads().filter(l => (phone && l.phone === phone) || (name && l.name === name));
    return { id: "project:" + key, type: "project", name: name || phone, phone, profile: { ...p }, chats: chats.map(c => ({ id: c.id, title: c.title || "", client: c.client || "", updatedAt: c.updatedAt || 0, status: c.status || "" })), outputs, invoices, accounts, tasks, lead: leads[0] || null, status: state.status, at: Date.now(), updatedAt: Date.now() };
  }
  function saveClientProject() {
    const pr = buildClientProject();
    if (!pr) return;
    const lib = readJSON(LIB_STORE, []).filter(x => x && x.type === "project" && x.id !== pr.id);
    lib.unshift(pr);
    saveJSON(LIB_STORE, lib.slice(0, 30));
  }
  function projectSummaryText(pr) {
    const p = pr.profile || {};
    const lines = [];
    lines.push("مشروع العميل: " + (pr.name || ""));
    if (pr.phone) lines.push("واتساب: " + pr.phone);
    if (p.colors) lines.push("الألوان المفضلة: " + p.colors);
    if (p.audience) lines.push("الجمهور المستهدف: " + p.audience);
    if (p.notes) lines.push("ملاحظات: " + p.notes);
    if (Number(p.deal || 0) || Number(p.paid || 0)) lines.push("الاتفاق: " + Number(p.deal || 0).toLocaleString("ar-YE") + " ريال · المدفوع: " + Number(p.paid || 0).toLocaleString("ar-YE") + " ريال");
    const accLinks = [["موقع", pr.accounts && pr.accounts.website], ["فيسبوك", pr.accounts && pr.accounts.facebook], ["إنستغرام", pr.accounts && pr.accounts.instagram], ["تيك توك", pr.accounts && pr.accounts.tiktok], ["تلغرام", pr.accounts && pr.accounts.telegram], ["واتساب", pr.accounts && pr.accounts.whatsapp]].filter(x => x[1]);
    if (accLinks.length) lines.push("حسابات التواصل: " + accLinks.map(x => x[0] + " " + x[1]).join(" · "));
    if ((pr.invoices || []).length) lines.push("الفواتير: " + pr.invoices.map(i => (i.type === "contract" ? "اتفاقية " : "فاتورة ") + (i.id || "") + (i.amount ? " بمبلغ " + Number(i.amount).toLocaleString("ar-YE") + " ريال" : "")).join(" · "));
    if ((pr.tasks || []).length) lines.push("المهام: " + pr.tasks.map(t => (t.done ? "✓ " : "• ") + t.title).join(" · "));
    if ((pr.outputs || []).length) {
      lines.push("");
      lines.push("مخرجات العمل (" + pr.outputs.length + "):");
      pr.outputs.forEach((o, i) => { lines.push(""); lines.push("[" + (i + 1) + "] " + o.text); });
    }
    return lines.join("\n");
  }
  function projectHTML(pr) {
    const p = pr.profile || {};
    const esc = (v) => String(v || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const outs = (pr.outputs || []).map((o, i) => "<h3>مخرج " + (i + 1) + (o.staff ? " — " + esc((byId[o.staff] && byId[o.staff].name) || o.staff) : "") + "</h3><pre>" + esc(o.text) + "</pre>").join("");
    const inv = (pr.invoices || []).map(i => "<li>" + esc((i.type === "contract" ? "اتفاقية" : "فاتورة") + " " + (i.id || "") + (i.amount ? " — " + Number(i.amount).toLocaleString("ar-YE") + " ريال" : "")) + "</li>").join("");
    const tsk = (pr.tasks || []).map(t => "<li>" + (t.done ? "✓ " : "• ") + esc(t.title) + (t.date ? " (" + esc(t.date) + ")" : "") + "</li>").join("");
    const acc = [["موقع", pr.accounts && pr.accounts.website], ["فيسبوك", pr.accounts && pr.accounts.facebook], ["إنستغرام", pr.accounts && pr.accounts.instagram], ["تيك توك", pr.accounts && pr.accounts.tiktok], ["تلغرام", pr.accounts && pr.accounts.telegram], ["واتساب", pr.accounts && pr.accounts.whatsapp]].filter(x => x[1]).map(x => "<li>" + x[0] + ": " + esc(x[1]) + "</li>").join("");
    return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${esc(pr.name)} — مشروع Creative Media</title><style>body{font-family:'Tajawal','Segoe UI',Tahoma,sans-serif;color:#162335;line-height:1.9;direction:rtl;max-width:820px;margin:24px auto;padding:0 16px}h1,h2,h3{color:#12243b}pre{white-space:pre-wrap;background:#f7f3ea;padding:12px;border-radius:10px;font-family:inherit}footer{margin-top:24px;border-top:2px solid #b98a2e;padding-top:8px;font-size:11px;color:#68717f;text-align:center}</style></head><body><h1>مشروع العميل: ${esc(pr.name)}</h1>${pr.phone ? "<p>واتساب: " + esc(pr.phone) + "</p>" : ""}<h2>ملف العميل</h2><ul>${p.colors ? "<li>الألوان: " + esc(p.colors) + "</li>" : ""}${p.audience ? "<li>الجمهور: " + esc(p.audience) + "</li>" : ""}${p.notes ? "<li>ملاحظات: " + esc(p.notes) + "</li>" : ""}${Number(p.deal || 0) || Number(p.paid || 0) ? "<li>الاتفاق: " + Number(p.deal || 0).toLocaleString("ar-YE") + " ريال · المدفوع: " + Number(p.paid || 0).toLocaleString("ar-YE") + " ريال</li>" : ""}</ul>${acc ? "<h2>حسابات التواصل</h2><ul>" + acc + "</ul>" : ""}${inv ? "<h2>الفواتير</h2><ul>" + inv + "</ul>" : ""}${tsk ? "<h2>المهام</h2><ul>" + tsk + "</ul>" : ""}<h2>مخرجات العمل</h2>${outs || "<p>لا مخرجات بعد</p>"}<footer>Creative Media · كريتيف ميديا</footer></body></html>`;
  }
  function renderProjectDetail(pr) {
    els.libraryList.innerHTML = `<button type="button" class="chip" id="libBack" style="margin-bottom:10px">→ رجوع لمشاريع العملاء</button>
      <div class="library-item"><div class="library-item-head"><span class="library-item-title">${escapeHtml(pr.name || "")}</span><span class="library-item-meta">${escapeHtml(pr.phone || "")}</span></div><div class="library-item-text" style="white-space:pre-wrap">${escapeHtml(projectSummaryText(pr).slice(0, 2500))}</div></div>`;
    const back = document.getElementById("libBack"); if (back) back.addEventListener("click", renderLibrary);
  }
  function renderLibrary() {
    const lib = (readJSON(LIB_STORE, []) || []).filter(x => x && x.type === "project").sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    if (!lib.length) {
      els.libraryList.innerHTML = `<div class="library-empty">ما فيه مشاريع عملاء بعد. أول ما تحفظ ملف العميل أو يرد الفريق على طلبه يُحفظ مشروعه هنا كاملاً: بياناته ومحادثاته ومخرجاته ومهامه وفواتيره.</div>`;
      return;
    }
    els.libraryList.innerHTML = lib.map(item => {
      const d = new Date(item.updatedAt || item.at || Date.now());
      const date = d.toLocaleDateString("ar-YE", { day: "numeric", month: "short" });
      const nOut = (item.outputs || []).length;
      const deal = Number((item.profile || {}).deal || 0), paid = Number((item.profile || {}).paid || 0);
      const parts = [item.phone, nOut + " مخرج", (item.invoices || []).length ? (item.invoices || []).length + " فاتورة" : "", deal || paid ? "المتبقي " + Math.max(0, deal - paid).toLocaleString("ar-YE") + " ريال" : "", date].filter(Boolean);
      return `<div class="library-item" data-id="${escapeHtml(item.id)}">
        <div class="library-item-head">
          <span class="library-item-title">${escapeHtml(item.name || "عميل")}</span>
          <span class="library-item-meta">${escapeHtml(parts.join(" · "))}</span>
        </div>
        <div class="library-item-text">${escapeHtml(projectSummaryText(item).slice(0, 220))}</div>
        <div class="library-item-actions">
          <button type="button" data-lib-open>فتح المشروع</button>
          <button type="button" data-lib-download>تحميل</button>
          <button type="button" data-lib-copy>نسخ الملخص</button>
          <button type="button" data-lib-wa>إرسال واتساب</button>
          <button type="button" class="danger" data-lib-delete>حذف</button>
        </div>
      </div>`;
    }).join("");
    els.libraryList.querySelectorAll(".library-item").forEach(card => {
      const item = lib.find(x => x.id === card.dataset.id);
      if (!item) return;
      card.querySelector("[data-lib-open]").addEventListener("click", () => renderProjectDetail(item));
      card.querySelector("[data-lib-copy]").addEventListener("click", async () => { await copyText(projectSummaryText(item)); toast("تم نسخ ملخص المشروع"); });
      card.querySelector("[data-lib-wa]").addEventListener("click", () => { sendWhatsApp(projectSummaryText(item), item.phone); toast("فتحت واتساب بمشروع العميل"); });
      card.querySelector("[data-lib-download]").addEventListener("click", () => { downloadText(projectHTML(item), `creative-media-${(item.name || "client").replace(/\s+/g, "-")}.html`); });
      card.querySelector("[data-lib-delete]").addEventListener("click", () => {
        if (!confirm("حذف مشروع " + (item.name || "العميل") + " من المكتبة؟")) return;
        saveJSON(LIB_STORE, readJSON(LIB_STORE, []).filter(x => x.id !== item.id));
        renderLibrary();
        toast("تم حذف المشروع من المكتبة");
      });
    });
  }
  function openLibrary() { renderLibrary(); els.libraryModal.classList.remove("hidden"); }
  function closeLibrary() { els.libraryModal.classList.add("hidden"); }
  function openStaffSheet() {
    if (!els.staffModal) return;
    renderStaff();
    ["chatsModal","libraryModal","calendarModal","adminModal","clientModal","settingsModal","quickModal","imageModal","templatesModal","docsModal","widgetModal"].forEach(m => { const el = document.getElementById(m); if (el) el.classList.add("hidden"); });
    els.staffModal.classList.remove("hidden");
  }
  function closeStaffSheet() { if (els.staffModal) els.staffModal.classList.add("hidden"); }

  function downloadText(text, filename) {
    const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function speakText(text) {
    if (!("speechSynthesis" in window)) { toast("المتصفح لا يدعم قراءة الردود صوتياً"); return; }
    try {
      window.speechSynthesis.cancel();
      const plain = String(text).replace(/```[\s\S]*?```/g, " ").replace(/[#*`>_|]/g, " ").replace(/\s+/g, " ").trim().slice(0, 1200);
      const u = new SpeechSynthesisUtterance(plain || "الرد جاهز");
      u.lang = "ar-SA";
      u.rate = 1;
      const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      const arVoice = voices.find(v => /^ar/i.test(v.lang));
      if (arVoice) u.voice = arVoice;
      window.speechSynthesis.speak(u);
    } catch { toast("تعذر تشغيل الصوت"); }
  }

  let recognition = null, listening = false;
  function setupVoice() {
    if (!els.micBtn) return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      els.micBtn.addEventListener("click", () => toast("المتصفح لا يدعم الكتابة الصوتية"));
      return;
    }
    els.micBtn.addEventListener("click", () => {
      if (listening && recognition) { try { recognition.stop(); } catch {} return; }
      recognition = new SR();
      recognition.lang = "ar-YE";
      recognition.continuous = false;
      recognition.interimResults = true;
      const base = els.input.value ? els.input.value + " " : "";
      recognition.onstart = () => { listening = true; els.micBtn.classList.add("recording"); toast("تحدث الآن…"); };
      recognition.onresult = (e) => {
        let txt = "";
        for (let i = e.resultIndex; i < e.results.length; i++) txt += e.results[i][0].transcript;
        els.input.value = base + txt;
        state.voiceAsked = true;
        autoResize();
      };
      recognition.onerror = (e) => {
        listening = false; els.micBtn.classList.remove("recording");
        if (e.error !== "aborted" && e.error !== "no-speech") toast("تعذر التقاط الصوت، جرب مرة ثانية");
      };
      recognition.onend = () => { listening = false; els.micBtn.classList.remove("recording"); els.input.focus(); };
      try { recognition.start(); } catch { toast("المايك شغال حالياً"); }
    });
  }

  function requestNotify() {
    if ("Notification" in window && Notification.permission === "default") {
      try { Notification.requestPermission().catch(() => {}); } catch {}
    }
  }
  function notifyDone(staff) {
    if ("Notification" in window && Notification.permission === "granted" && document.hidden) {
      try {
        new Notification("فريق Creative Media", { body: (staff ? staff.name : "الفريق") + " جهّز الرد", icon: "icons/icon-192.png" });
      } catch {}
    }
  }

  /* ---------- Multi-conversations, ratings, tasks, admin, PDF ---------- */
  function loadChats() { return readJSON(CHATS_STORE, []); }
  function saveChats(chats) { saveJSON(CHATS_STORE, chats.slice(0, 60)); }
  function currentChatTitle() {
    const firstUser = state.messages.find(m => m.role === "user");
    const p = getClientProfile();
    return (firstUser ? firstUser.text.split("\n")[0] : (p.name || "محادثة")).trim().slice(0, 70) || "محادثة";
  }
  function persistCurrentChat() {
    if (!state.messages.length) return;
    const chats = loadChats();
    let chat = chats.find(c => c.id === state.chatId);
    if (!chat) {
      state.chatId = "c-" + Date.now();
      chat = { id: state.chatId, createdAt: Date.now() };
      chats.unshift(chat);
    }
    chat.title = currentChatTitle();
    chat.client = getClientProfile().name || "";
    chat.messages = state.messages.slice(-60);
    chat.conversationId = state.conversationId || "";
    chat.status = state.status;
    chat.updatedAt = Date.now();
    saveChats(chats);
    localStorage.setItem("cm_team_active_chat", state.chatId);
    saveClientProject();
  }
  function startNewChat() {
    if (state.busy) { toast("انتظر انتهاء الرد الحالي"); return; }
    if (state.messages.length) persistCurrentChat();
    state.chatId = ""; state.conversationId = ""; state.messages = []; state.attachments = []; state.activeDirect = null;
    localStorage.removeItem(CONV_STORE); localStorage.removeItem(MSG_STORE); localStorage.removeItem("cm_team_active_chat");
    els.input.placeholder = "اكتب طلبك…";
    const oldInner = els.messages.querySelector(".messages-inner"); if (oldInner) oldInner.innerHTML = "";
    showWelcome(); updateDirectUI(); renderStaff(); renderStatus(); autoResize(); els.input.focus();
    setStatus("working", true);
    toast("بدأت محادثة جديدة");
  }
  function openChat(id) {
    if (state.busy) { toast("انتظر انتهاء الرد الحالي"); return; }
    const chat = loadChats().find(c => c.id === id);
    if (!chat) return;
    state.chatId = chat.id; state.conversationId = chat.conversationId || "";
    state.messages = chat.messages || []; state.status = chat.status || "working"; state.activeDirect = null;
    localStorage.setItem("cm_team_active_chat", state.chatId);
    saveJSON(MSG_STORE, state.messages);
    if (state.conversationId) localStorage.setItem(CONV_STORE, state.conversationId); else localStorage.removeItem(CONV_STORE);
    closeChats();
    const oldInner = els.messages.querySelector(".messages-inner"); if (oldInner) oldInner.innerHTML = "";
    if (!state.messages.length) showWelcome(); else { els.welcome.style.display = "none"; restoreHistory(); }
    renderStatus(); updateDirectUI(); renderStaff(); els.input.focus();
    toast("فتحت المحادثة");
  }
  function deleteChat(id) {
    saveChats(loadChats().filter(c => c.id !== id));
    if (id === state.chatId) {
      state.chatId = ""; state.messages = []; state.conversationId = "";
      localStorage.removeItem(MSG_STORE); localStorage.removeItem(CONV_STORE); localStorage.removeItem("cm_team_active_chat");
      const oldInner = els.messages.querySelector(".messages-inner"); if (oldInner) oldInner.innerHTML = "";
      showWelcome(); renderStatus();
    }
    renderChatList(els.chatSearch ? els.chatSearch.value : "");
    toast("تم حذف المحادثة");
  }
  function renderChatList(filter = "") {
    const all = loadChats().sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    const q = filter.trim().toLowerCase();
    const list = all.filter(c => {
      if (!q) return true;
      const hay = ((c.title || "") + " " + (c.client || "") + " " + (c.messages || []).map(m => m.text || "").join(" ")).toLowerCase();
      return hay.includes(q);
    });
    if (!list.length) { els.chatList.innerHTML = `<div class="library-empty">${all.length ? "ما فيه نتيجة للبحث." : "ما فيه محادثات محفوظة بعد."}</div>`; return; }
    els.chatList.innerHTML = list.map(c => {
      const d = new Date(c.updatedAt || c.createdAt || Date.now()).toLocaleDateString("ar-YE", { day: "numeric", month: "short" });
      const count = (c.messages || []).filter(m => m.role === "assistant").length;
      return `<div class="library-item" data-chat-id="${escapeHtml(c.id)}">
        <div class="library-item-head"><span class="library-item-title">${escapeHtml(c.title || "محادثة")}</span><span class="library-item-meta">${escapeHtml(c.client || "بدون عميل")} · ${escapeHtml(d)}</span></div>
        <div class="library-item-text">${escapeHtml((c.messages || []).filter(m => m.role === "user").map(m => m.text).join(" · ").slice(0, 180))}</div>
        <div class="library-item-actions"><button type="button" data-open-chat>فتح</button><button type="button" class="danger" data-del-chat>حذف</button><span style="font-size:11px;color:var(--muted);align-self:center">${count} رد</span></div>
      </div>`;
    }).join("");
    els.chatList.querySelectorAll("[data-chat-id]").forEach(card => {
      const id = card.dataset.chatId;
      card.querySelector("[data-open-chat]").addEventListener("click", () => openChat(id));
      card.querySelector("[data-del-chat]").addEventListener("click", (e) => { e.stopPropagation(); deleteChat(id); });
    });
  }
  function openChats() { renderChatList(""); els.chatsModal.classList.remove("hidden"); els.chatSearch.focus(); }
  function closeChats() { els.chatsModal.classList.add("hidden"); }

  function getRatings() { return readJSON(RATINGS_STORE, []); }
  function getRating(msgId) { const r = getRatings().find(x => x.msgId === msgId); return r ? r.rating : 0; }
  function setRating(msgId, rating, staff) {
    const ratings = getRatings().filter(x => x.msgId !== msgId);
    ratings.unshift({ msgId, rating, staffId: staff ? staff.id : "", staff: staff ? staff.name : "", at: Date.now() });
    saveJSON(RATINGS_STORE, ratings.slice(0, 300));
    const m = state.messages.find(x => x.id === msgId); if (m) { m.rating = rating; saveJSON(MSG_STORE, state.messages); persistCurrentChat(); }
  }
  function wireRating(el, staff) {
    if (document.body.classList.contains("client-mode")) return;
    const msgId = el.dataset.msgId; if (!msgId) return;
    const old = el.querySelector(".rating-row"); if (old) old.remove();
    const row = document.createElement("div"); row.className = "rating-row";
    const label = document.createElement("span"); label.className = "rating-label"; label.textContent = "قيّم الرد:"; row.appendChild(label);
    for (let i = 1; i <= 5; i++) {
      const b = document.createElement("button"); b.type = "button"; b.className = "star" + (getRating(msgId) >= i ? " on" : ""); b.textContent = "★"; b.title = i + " من 5";
      b.addEventListener("click", () => { setRating(msgId, i, staff); row.querySelectorAll(".star").forEach((st, idx) => st.classList.toggle("on", idx < i)); toast("شكراً على تقييمك " + "★".repeat(i)); });
      row.appendChild(b);
    }
    el.querySelector(".msg-col").appendChild(row);
  }

  function exportPDF(rawText, staff) {
    const w = window.open("", "_blank");
    if (!w) { toast("المتصفح منع فتح نافذة التصدير، اسمح بالنوافذ المنبثقة"); return; }
    const content = renderMarkdown(rawText);
    w.document.write(`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>Creative Media - ${escapeHtml(staff ? staff.name : "رد")}</title><style>
      @page{size:A4;margin:18mm}body{font-family:'Tajawal','Segoe UI',Tahoma,sans-serif;color:#162335;line-height:1.8;direction:rtl}
      header{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #b98a2e;padding-bottom:12px;margin-bottom:18px}
      header b{color:#12243b;font-size:18px}header span{color:#68717f;font-size:12px}
      h1,h2,h3,h4{color:#12243b;line-height:1.5}pre{background:#12243b;color:#f3efe6;padding:12px;border-radius:10px;direction:ltr;text-align:left;white-space:pre-wrap;font-size:11px}
      code{background:#f1ede4;padding:2px 5px;border-radius:4px}table{border-collapse:collapse;width:100%;font-size:12px}th,td{border:1px solid #e8e1d5;padding:6px 8px;text-align:right}th{background:#f8f2e4}
      blockquote{border-inline-start:3px solid #b98a2e;padding:6px 12px;background:#fbf7ec;margin:8px 0}footer{margin-top:24px;border-top:1px solid #e8e1d5;padding-top:10px;font-size:11px;color:#68717f;text-align:center}
    </style></head><body><header><b>Creative Media | كريتيف ميديا</b><span>${escapeHtml(staff ? staff.name : "فريق العمل")}</span></header><div>${content}</div><footer>تصميم · إعلام · حلول إبداعية · واتساب 773201030</footer></body></html>`);
    w.document.close(); w.focus();
    setTimeout(() => { try { w.print(); } catch {} }, 450);
    toast("اختر «حفظ كـ PDF» من نافذة الطباعة");
  }

  function downloadWord(rawText, staff) {
    const html = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>Creative Media</title><style>body{font-family:'Tajawal','Segoe UI',Tahoma,sans-serif;color:#162335;line-height:1.8;direction:rtl}h1,h2,h3{color:#12243b}pre{background:#f1ede4;padding:10px;border-radius:8px;direction:ltr;text-align:left}footer{margin-top:24px;border-top:2px solid #b98a2e;padding-top:8px;font-size:11px;color:#68717f;text-align:center}</style></head><body>${renderMarkdown(rawText)}<footer>Creative Media | ${escapeHtml(staff ? staff.name : "فريق العمل")} · واتساب 773201030</footer></body></html>`;
    downloadBlob(new Blob([html], { type: "application/msword;charset=utf-8" }), `creative-media-${staff ? staff.id : "reply"}-${new Date().toISOString().slice(0, 10)}.doc`);
    toast("تم تحميل الملف بصيغة Word");
  }

  function getTasks() { return readJSON(TASKS_STORE, []); }
  function saveTasks(t) { saveJSON(TASKS_STORE, t.slice(0, 200)); }
  function renderTasks() {
    const tasks = getTasks().sort((a, b) => (a.date + " " + (a.time || "")).localeCompare(b.date + " " + (b.time || "")));
    if (!tasks.length) { els.taskList.innerHTML = `<div class="library-empty">ما فيه مهام بعد. أضف مهمة نشر أو متابعة عميل وحدد وقتها.</div>`; return; }
    els.taskList.innerHTML = tasks.map(t => `<div class="task-item ${t.done ? "done" : ""}" data-task-id="${escapeHtml(t.id)}">
      <input type="checkbox" class="task-check" ${t.done ? "checked" : ""}>
      <div class="task-body"><div class="task-title">${escapeHtml(t.title)}</div><div class="task-meta"><span>📅 ${escapeHtml(t.date || "")}${t.time ? " · " + escapeHtml(t.time) : ""}</span>${t.note ? "<span>" + escapeHtml(t.note) + "</span>" : ""}</div></div>
      <button type="button" class="task-del" data-task-del title="حذف">×</button>
    </div>`).join("");
    els.taskList.querySelectorAll(".task-item").forEach(row => {
      const id = row.dataset.taskId;
      row.querySelector(".task-check").addEventListener("change", (e) => {
        const tasks = getTasks(); const t = tasks.find(x => x.id === id); if (t) t.done = e.target.checked; saveTasks(tasks); renderTasks();
      });
      row.querySelector("[data-task-del]").addEventListener("click", () => { saveTasks(getTasks().filter(x => x.id !== id)); renderTasks(); toast("حذفت المهمة"); });
    });
  }
  function addTask() {
    const title = els.taskTitle.value.trim();
    const date = els.taskDate.value;
    if (!title) { toast("اكتب اسم المهمة أولاً"); return; }
    if (!date) { toast("حدد تاريخ المهمة"); return; }
    const tasks = getTasks();
    tasks.push({ id: "t-" + Date.now(), title, date, time: els.taskTime.value || "", note: els.taskNote.value.trim(), done: false, notified: false, createdAt: Date.now() });
    saveTasks(tasks);
    els.taskTitle.value = ""; els.taskNote.value = ""; els.taskTime.value = "";
    renderTasks(); toast("تمت إضافة المهمة");
  }
  function openCalendar() { renderTasks(); els.calendarModal.classList.remove("hidden"); }
  function closeCalendar() { els.calendarModal.classList.add("hidden"); }
  function showLocalNotification(title, body) {
    if ("Notification" in window && Notification.permission === "granted") { try { new Notification(title, { body, icon: "icons/icon-192.png" }); return; } catch {} }
    toast(title + ": " + body);
  }
  function checkTaskReminders() {
    const now = new Date(); const pad = n => String(n).padStart(2, "0");
    const stamp = now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate()) + " " + pad(now.getHours()) + ":" + pad(now.getMinutes());
    const tasks = getTasks(); let changed = false;
    tasks.forEach(t => {
      if (!t.done && !t.notified && t.date && t.time && (t.date + " " + t.time) <= stamp) {
        t.notified = true; changed = true;
        showLocalNotification("تذكير مهمة - Creative Media", t.title + (t.note ? " · " + t.note : ""));
      }
    });
    if (changed) saveTasks(tasks);
  }

  function openAdmin() { renderAdmin(); els.adminModal.classList.remove("hidden"); }
  function closeAdmin() { els.adminModal.classList.add("hidden"); }
  function renderAdmin() {
    const chats = loadChats(); const ratings = getRatings(); const tasks = getTasks(); const lib = readJSON(LIB_STORE, []);
    let replies = 0; const staffCount = {};
    chats.forEach(c => (c.messages || []).forEach(m => { if (m.role === "assistant") { replies++; const k = m.staff || "unknown"; staffCount[k] = (staffCount[k] || 0) + 1; } }));
    (state.messages || []).forEach(m => { if (m.role === "assistant" && !chats.some(c => c.id === state.chatId)) { replies++; } });
    const ratingsByStaff = {};
    ratings.forEach(r => { const k = r.staffId || "unknown"; if (!ratingsByStaff[k]) ratingsByStaff[k] = { sum: 0, n: 0 }; ratingsByStaff[k].sum += r.rating; ratingsByStaff[k].n++; });
    const avg = ratings.length ? (ratings.reduce((a, r) => a + r.rating, 0) / ratings.length).toFixed(1) : "—";
    const doneTasks = tasks.filter(t => t.done).length;
    const staffRows = STAFF.filter(st => st.id !== "intake" && st.id !== "review" && (staffCount[st.id] || ratingsByStaff[st.id])).map(st => {
      const rs = ratingsByStaff[st.id]; const avgS = rs && rs.n ? (rs.sum / rs.n).toFixed(1) : "—";
      return `<tr><td>${escapeHtml(st.name)}</td><td>${staffCount[st.id] || 0}</td><td>${rs ? rs.n : 0}</td><td>${avgS}</td></tr>`;
    }).join("");
    const recentChats = chats.slice().sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)).slice(0, 5).map(c => `<div class="admin-chat-item" data-admin-chat="${escapeHtml(c.id)}"><b>${escapeHtml(c.title || "محادثة")}</b><span>${escapeHtml(c.client || "")} · ${new Date(c.updatedAt || Date.now()).toLocaleDateString("ar-YE", { day: "numeric", month: "short" })}</span></div>`).join("");
    els.adminContent.innerHTML = `
      <div class="admin-grid">
        <div class="admin-stat"><b>${chats.length}</b><span>محادثة محفوظة</span></div>
        <div class="admin-stat"><b>${replies}</b><span>رد من الفريق</span></div>
        <div class="admin-stat"><b>${avg}</b><span>متوسط التقييم ★</span></div>
        <div class="admin-stat"><b>${lib.length}</b><span>ملف في المكتبة</span></div>
        <div class="admin-stat"><b>${tasks.length - doneTasks}</b><span>مهمة متبقية</span></div>
      </div>
      <div class="admin-section"><h4>أداء الموظفين</h4>
        <table class="admin-table"><thead><tr><th>الموظف</th><th>ردود</th><th>تقييمات</th><th>متوسط</th></tr></thead><tbody>${staffRows || '<tr><td colspan="4" style="color:var(--muted)">ما فيه بيانات كافية بعد</td></tr>'}</tbody></table>
      </div>
      <div class="admin-section"><h4>تقرير الأرباح حسب العميل</h4>${profitSection()}</div>
      <div class="admin-section"><h4>حسابات العملاء</h4>${accountsSection()}</div>
      <div class="admin-section"><h4>متابعة العملاء (مرّ 3 أيام)</h4>
        ${staleLeads().length ? staleLeads().map(l => `<div class="task-item" style="margin-bottom:6px"><div class="task-body"><div class="task-title">${escapeHtml(l.name)}</div><div class="task-meta"><span dir="ltr">${escapeHtml(l.phone || "بدون رقم")}</span><span>آخر تواصل: ${new Date(l.lastAt).toLocaleDateString("ar-YE", { day: "numeric", month: "short" })}</span></div></div><button type="button" class="msg-action" data-follow="${escapeHtml(l.key)}">واتساب متابعة</button></div>`).join("") : '<div class="library-empty">ولا عميل يحتاج متابعة حالياً.</div>'}
      </div>
      <div class="admin-section"><h4>التقارير والنسخ الاحتياطي</h4>
        <div class="library-item-actions">
          <button type="button" data-weekly-report>إرسال التقرير الأسبوعي واتساب</button>
          <button type="button" data-export-backup>تصدير نسخة احتياطية</button>
          <button type="button" data-import-backup>استعادة نسخة احتياطية</button>
          <input type="file" id="backupFileInput" accept="application/json,.json" hidden>
        </div>
      </div>
      <div class="admin-section"><h4>آخر المحادثات</h4>${recentChats || '<div class="library-empty">ما فيه محادثات بعد</div>'}</div>`;
    els.adminContent.querySelectorAll("[data-admin-chat]").forEach(el => el.addEventListener("click", () => { closeAdmin(); openChat(el.dataset.adminChat); }));
    els.adminContent.querySelectorAll("[data-follow]").forEach(b => b.addEventListener("click", () => { const l = getLeads().find(x => x.key === b.dataset.follow); if (l) followUpWhatsApp(l); }));
    const weeklyBtn = els.adminContent.querySelector("[data-weekly-report]");
    if (weeklyBtn) weeklyBtn.addEventListener("click", sendWeeklyReport);
    const exportBtn = els.adminContent.querySelector("[data-export-backup]");
    if (exportBtn) exportBtn.addEventListener("click", exportBackup);
    const importBtn = els.adminContent.querySelector("[data-import-backup]");
    const fileInput = els.adminContent.querySelector("#backupFileInput");
    if (importBtn && fileInput) {
      importBtn.addEventListener("click", () => fileInput.click());
      fileInput.addEventListener("change", () => { importBackupFile(fileInput.files && fileInput.files[0]); fileInput.value = ""; });
    }
  }

  /* ---------- Messages UI ---------- */
  function scrollBottom(smooth = true) {
    els.messages.scrollTo({ top: els.messages.scrollHeight + 400, behavior: smooth ? "smooth" : "auto" });
  }

  function hideWelcome() { if (els.welcome) els.welcome.style.display = "none"; }
  function showWelcome() {
    if (els.welcome) els.welcome.style.display = "";
    els.messages.querySelectorAll(".msg").forEach(m => m.remove());
  }

  function addUserMessage(text, files = []) {
    hideWelcome();
    let inner = getMessagesInner();
    const el = document.createElement("div");
    el.className = "msg user";
    const fileHtml = files.length ? `<div class="msg-files">${files.map(f => `<span class="msg-file-chip">${escapeHtml(f.name)}</span>`).join("")}</div>` : "";
    el.innerHTML = `
      <div class="msg-col">
        <div class="bubble">${fileHtml}${escapeHtml(text).replace(/\n/g, "<br>")}</div>
      </div>`;
    inner.appendChild(el);
    scrollBottom();
  }

  function getMessagesInner() {
    let inner = els.messages.querySelector(".messages-inner");
    if (!inner) {
      inner = document.createElement("div");
      inner.className = "messages-inner";
      els.messages.appendChild(inner);
    }
    return inner;
  }

  function createAssistantMessage(staff) {
    hideWelcome();
    const inner = getMessagesInner();
    const el = document.createElement("div");
    el.className = "msg assistant";
    const s = staff || byId.intake;
    el.dataset.staff = s.id;
    el.innerHTML = `
      ${avatarHTML(s, "assistant-avatar")}
      <div class="msg-col">
        <div class="msg-name"><b>${escapeHtml(s.name)}</b><span>${escapeHtml(s.role)}</span></div>
        <div class="bubble">
          <div class="typing-line"><span class="typing-dots"><i></i><i></i><i></i></span><span class="typing-text">${escapeHtml(s.name)} يكتب…</span></div>
        </div>
        <div class="msg-actions" style="display:none"></div>
      </div>`;
    inner.appendChild(el);
    scrollBottom();
    return el;
  }

  function setBubbleStaff(el, staff, typing = false) {
    if (!staff) return;
    el.dataset.staff = staff.id;
    const avatarWrap = el.querySelector(".assistant-avatar");
    if (avatarWrap) {
      avatarWrap.style.background = staff.color;
      avatarWrap.innerHTML = staff.photo ? `<img src="${escapeHtml(staff.photo)}" alt="${escapeHtml(staff.name)}" onerror="this.remove()">` : escapeHtml(staff.initial);
    }
    const nameEl = el.querySelector(".msg-name b");
    const roleEl = el.querySelector(".msg-name span");
    if (nameEl) nameEl.textContent = staff.name;
    if (roleEl) roleEl.textContent = staff.role;
    const typingText = el.querySelector(".typing-text");
    if (typingText) typingText.textContent = typing ? `${staff.name} يكتب…` : staff.name;
    if (typing) {
      const bubble = el.querySelector(".bubble");
      if (!bubble.dataset.hasContent) {
        bubble.innerHTML = `<div class="typing-line"><span class="typing-dots"><i></i><i></i><i></i></span><span class="typing-text">${escapeHtml(staff.name)} يكتب…</span></div>`;
      }
    }
  }

  function wireAssis--- */
  function scrollBottom(smooth = true) {
    els.messages.scrollTo({ top: els.messages.scrollHeight + 400, behavior: smooth ? "smooth" : "auto" });
  }

  function hideWelcome() { if (els.welcome) els.welcome.style.display = "none"; }
  function showWelcome() {
    if (els.welcome) els.welcome.style.display = "";
    els.messages.querySelectorAll(".msg").forEach(m => m.remove());
  }

  function addUserMessage(text, files = []) {
    hideWelcome();
    let inner = getMessagesInner();
    const el = document.createElement("div");
    el.className = "msg user";
    const fileHtml = files.length ? `<div class="msg-files">${files.map(f => `<span class="msg-file-chip">${escapeHtml(f.name)}</span>`).join("")}</div>` : "";
    el.innerHTML = `
      <div class="msg-col">
        <div class="bubble">${fileHtml}${escapeHtml(text).replace(/\n/g, "<br>")}</div>
      </div>`;
    inner.appendChild(el);
    scrollBottom();
  }

  function getMessagesInner() {
    let inner = els.messages.querySelector(".messages-inner");
    if (!inner) {
      inner = document.createElement("div");
      inner.className = "messages-inner";
      els.messages.appendChild(inner);
    }
    return inner;
  }

  function createAssistantMessage(staff) {
    hideWelcome();
    const inner = getMessagesInner();
    const el = document.createElement("div");
    el.className = "msg assistant";
    const s = staff || byId.intake;
    el.dataset.staff = s.id;
    el.innerHTML = `
      ${avatarHTML(s, "assistant-avatar")}
      <div class="msg-col">
        <div class="msg-name"><b>${escapeHtml(s.name)}</b><span>${escapeHtml(s.role)}</span></div>
        <div class="bubble">
          <div class="typing-line"><span class="typing-dots"><i></i><i></i><i></i></span><span class="typing-text">${escapeHtml(s.name)} يكتب…</span></div>
        </div>
        <div class="msg-actions" style="display:none"></div>
      </div>`;
    inner.appendChild(el);
    scrollBottom();
    return el;
  }

  function setBubbleStaff(el, staff, typing = false) {
    if (!staff) return;
    el.dataset.staff = staff.id;
    const avatarWrap = el.querySelector(".assistant-avatar");
    if (avatarWrap) {
      avatarWrap.style.background = staff.color;
      avatarWrap.innerHTML = staff.photo ? `<img src="${escapeHtml(staff.photo)}" alt="${escapeHtml(staff.name)}" onerror="this.remove()">` : escapeHtml(staff.initial);
    }
    const nameEl = el.querySelector(".msg-name b");
    const roleEl = el.querySelector(".msg-name span");
    if (nameEl) nameEl.textContent = staff.name;
    if (roleEl) roleEl.textContent = staff.role;
    const typingText = el.querySelector(".typing-text");
    if (typingText) typingText.textContent = typing ? `${staff.name} يكتب…` : staff.name;
    if (typing) {
      const bubble = el.querySelector(".bubble");
      if (!bubble.dataset.hasContent) {
        bubble.innerHTML = `<div class="typing-line"><span class="typing-dots"><i></i><i></i><i></i></span><span class="typing-text">${escapeHtml(staff.name)} يكتب…</span></div>`;
      }
    }
  }

  function wireAssistantActions(actions, rawText, staff) {
    if (!actions) return;
    actions.style.display = "flex";
    const isClient = document.body.classList.contains("client-mode");
    actions.innerHTML = `
      ${isClient ? "" : '<button type="button" class="msg-action" data-copy>نسخ الرد</button>'}
      ${isClient ? "" : '<button type="button" class="msg-action" data-whatsapp>أرسل للعميل</button>'}
      <button type="button" class="msg-action" data-speak>استمع للرد</button>
      <button type="button" class="msg-action" data-download>تحميل ملف</button>
      <button type="button" class="msg-action" data-pdf>PDF</button>
      ${isClient ? "" : '<button type="button" class="msg-action" data-word>تحويل Word</button>'}
      <button type="button" class="msg-action" data-copy-sel>نسخ المحدد</button>
      ${isClient ? "" : '<button type="button" class="msg-action" data-approve>رابط الموافقة</button>'}`;
    const onAct = (sel, fn) => { const b = actions.querySelector(sel); if (b) b.addEventListener("click", fn); };
    onAct("[data-copy]", async () => {
      await copyText(rawText);
      toast("تم نسخ الرد");
    });
    onAct("[data-whatsapp]", () => {
      sendWhatsApp(rawText);
      toast("فتحت واتساب بالرد جاهز");
    });
    onAct("[data-speak]", () => speakText(rawText));
    onAct("[data-download]", () => {
      const date = new Date().toISOString().slice(0, 10);
      downloadText(rawText, `creative-media-${staff ? staff.id : "reply"}-${date}.md`);
      toast("تم تحميل الرد");
    });
    onAct("[data-pdf]", () => exportPDF(rawText, staff));
    onAct("[data-word]", () => downloadWord(rawText, staff));
    onAct("[data-copy-sel]", async () => {
      const sel = window.getSelection ? window.getSelection().toString().trim() : "";
      if (!sel) { toast("ظلّل جزءاً من النص أولاً ثم اضغط نسخ المحدد"); return; }
      await copyText(sel);
      toast("تم نسخ النص المحدد");
    });
    onAct("[data-approve]", () => {
      const url = buildApprovalLink(rawText, staff);
      const cp = getClientProfile();
      const paidNow = Number(cp.deal || 0) > 0 && Number(cp.paid || 0) >= Number(cp.deal || 0);
      copyText(url).then(() => toast(paidNow ? "تم نسخ رابط الموافقة (مدفوع — نسخة نهائية)" : "تم نسخ رابط المعاينة (مسودة مائية — يُفتح نهائي بعد الدفع)")).catch(() => window.open(url, "_blank"));
    });
  }

  function finalizeAssistantMessage(el, rawText, staff) {
    const bubble = el.querySelector(".bubble");
    delete bubble.dataset.hasContent;
    bubble.innerHTML = `<div class="md">${renderMarkdown(rawText)}</div>`;
    enhanceMarkdown(bubble, rawText);
    wireAssistantActions(el.querySelector(".msg-actions"), rawText, staff);
    wireRating(el, staff);
    addUpsellSuggestion(el, rawText);
    saveClientProject();
    scrollBottom();
  }

  function appendStaticAssistant(msg) {
    const staff = byId[msg.staff] || byId.intake;
    hideWelcome();
    const inner = getMessagesInner();
    const el = document.createElement("div");
    el.className = "msg assistant";
    el.dataset.staff = staff.id;
    if (msg.id) el.dataset.msgId = msg.id;
    el.innerHTML = `
      ${avatarHTML(staff, "assistant-avatar")}
      <div class="msg-col">
        <div class="msg-name"><b>${escapeHtml(staff.name)}</b><span>${escapeHtml(staff.role)}</span></div>
        <div class="bubble"><div class="md">${renderMarkdown(msg.text)}</div></div>
        <div class="msg-actions" style="display:flex"></div>
      </div>`;
    enhanceMarkdown(el.querySelector(".bubble"), msg.text);
    wireAssistantActions(el.querySelector(".msg-actions"), msg.text, staff);
    wireRating(el, staff);
    addUpsellSuggestion(el, msg.text);
    inner.appendChild(el);
  }

  function restoreHistory() {
    if (!state.messages.length) return;
    hideWelcome();
    const inner = getMessagesInner();
    inner.innerHTML = "";
    state.messages.forEach((m, i) => {
      if (!m.id) m.id = (m.role === "user" ? "u-" : "a-") + (m.at || Date.now()) + "-" + i;
      if (m.role === "user") {
        const el = document.createElement("div");
        el.className = "msg user";
        el.innerHTML = `<div class="msg-col"><div class="bubble">${escapeHtml(m.text).replace(/\n/g, "<br>")}</div></div>`;
        inner.appendChild(el);
      } else {
        appendStaticAssistant(m);
      }
    });
    scrollBottom(false);
  }

  /* ---------- Dify API ---------- */
  function staffFromTitle(title) {
    if (!title) return null;
    if (title.startsWith("الرد النهائي - ")) {
      const name = title.slice("الرد النهائي - ".length).trim();
      const found = STAFF.find(s => s.name === name || (name === "Ship" && s.id === "ship"));
      if (found) return found;
    }
    const found = STAFF.find(s => title.includes(s.name));
    if (found) return found;
    if (title.includes("Ship") && (title.includes("تنفيذ الطلبات") || title.includes("إرسال الطلب"))) return byId.ship;
    return null;
  }

  function parseErrorText(raw) {
    try {
      const j = JSON.parse(raw);
      return j.message || j.error || raw;
    } catch { return raw || "خطأ غير معروف"; }
  }

  async function streamChat({ query, files, bubbleEl, directStaff }) {
    const key = getKey();
    const payload = {
      inputs: {},
      query,
      response_mode: "streaming",
      conversation_id: state.conversationId || "",
      user: getUserId()
    };
    if (files && files.length) {
      payload.files = files.map(f => ({
        type: f.type || "document",
        transfer_method: "local_file",
        upload_file_id: f.id
      }));
    }

    let res;
    const ctrl = new AbortController();
    const connTimer = setTimeout(() => { try { ctrl.abort(); } catch {} }, 30000);
    try {
      res = await fetch(`${API_BASE}/chat-messages`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${key}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload),
        signal: ctrl.signal
      });
      clearTimeout(connTimer);
    } catch (e) {
      clearTimeout(connTimer);
      if (e && (e.name === "AbortError" || /abort/i.test(String(e.message || "")))) throw new Error("الاتصال بطيء أو انقطع. تحقق من الشبكة ثم أعد المحاولة.");
      throw new Error("تعذر الاتصال بخدمة Dify. تحقق من الشبكة ثم أعد المحاولة.");
    }
    if (!res.ok) {
      const raw = await res.text().catch(() => "");
      const msg = parseErrorText(raw);
      if (res.status === 401) throw new Error("مفتاح Dify API غير صحيح أو منتهي. افتح إعداد الاتصال وألصق المفتاح الصحيح.");
      throw new Error(msg || `خطأ من Dify (${res.status})`);
    }
    if (!res.body) throw new Error("لا يوجد رد من الخدمة.");

    const reader = res.body.getReader();
    const decoder = new TextDecoder("utf-8");
    let buffer = "";
    let fullText = "";
    let bubbleStaff = directStaff || byId.intake;
    let hasChunks = false;
    let streamError = null;
    let pendingRender = false;

    function updateBubbleContent() {
      if (pendingRender) return;
      pendingRender = true;
      requestAnimationFrame(() => {
        pendingRender = false;
        const bubble = bubbleEl.querySelector(".bubble");
        if (!bubble || !fullText) return;
        hasChunks = true;
        bubble.dataset.hasContent = "1";
        bubble.innerHTML = `<div class="md">${renderMarkdown(fullText)}</div>`;
        enhanceMarkdown(bubble, fullText);
        scrollBottom(false);
      });
    }

    function handleEvent(evt) {
      if (!evt || !evt.event) return;
      if (evt.conversation_id && !state.conversationId) {
        state.conversationId = evt.conversation_id;
        localStorage.setItem(CONV_STORE, state.conversationId);
      }
      if (evt.data && evt.data.conversation_id && !state.conversationId) {
        state.conversationId = evt.data.conversation_id;
        localStorage.setItem(CONV_STORE, state.conversationId);
      }
      switch (evt.event) {
        case "node_started": {
          const title = evt.data && evt.data.title;
          const staff = staffFromTitle(title);
          if (staff) {
            state.typingStaff = staff.id;
            renderStaff();
            if (directStaff) {
              setBubbleStaff(bubbleEl, directStaff, true);
            } else {
              bubbleStaff = staff;
              setBubbleStaff(bubbleEl, staff, true);
            }
          }
          break;
        }
        case "message": {
          if (evt.data && typeof evt.data.answer === "string") {
            fullText += evt.data.answer;
            updateBubbleContent();
          }
          break;
        }
        case "message_replace": {
          if (evt.data && typeof evt.data.answer === "string") {
            fullText = evt.data.answer;
            updateBubbleContent();
          }
          break;
        }
        case "error": {
          const msg = (evt.data && (evt.data.message || evt.data.code)) || evt.message || "حدث خطأ أثناء التنفيذ";
          streamError = new Error(msg);
          break;
        }
        case "workflow_finished": {
          if (evt.data && evt.data.status === "failed") {
            streamError = new Error(evt.data.error || evt.data.message || "فشل تنفيذ الطلب");
          }
          break;
        }
        default: break;
      }
    }

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let sep;
      while ((sep = buffer.indexOf("\n\n")) !== -1) {
        const block = buffer.slice(0, sep);
        buffer = buffer.slice(sep + 2);
        const lines = block.split(/\r?\n/);
        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data:")) continue;
          const raw = trimmed.slice(5).trim();
          if (!raw || raw === "[DONE]") continue;
          try { handleEvent(JSON.parse(raw)); } catch {}
        }
      }
    }
    // flush trailing
    if (buffer.trim()) {
      for (const line of buffer.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data:")) continue;
        const raw = trimmed.slice(5).trim();
        try { handleEvent(JSON.parse(raw)); } catch {}
      }
    }

    if (streamError) throw streamError;
    if (!fullText.trim()) throw new Error("لم يصل رد من الفريق. حاول مرة أخرى.");

    finalizeAssistantMessage(bubbleEl, fullText, bubbleStaff);
    return { text: fullText, staff: bubbleStaff.id };
  }

  async function uploadFile(file) {
    const key = getKey();
    if (!key && hasDirectKey()) {
      const isImg = (file.type || "").startsWith("image/") || /\.(png|jpe?g|webp|gif)$/i.test(file.name);
      const lid = "local-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6);
      if (isImg) {
        if (file.size > 5 * 1024 * 1024) throw new Error("حجم الصورة أكبر من 5 ميجا. اختر صورة أصغر.");
        const dataUrl = await readFileDataURL(file);
        return { id: lid, name: file.name, type: "image", dataUrl };
      }
      return { id: lid, name: file.name, type: "document" };
    }
    if (!key) throw new Error("أضف مفتاح Dify API أولاً.");
    const form = new FormData();
    form.append("file", file);
    form.append("user", getUserId());
    const res = await fetch(`${API_BASE}/files/upload`, {
      method: "POST",
      headers: { "Authorization": `Bearer ${key}` },
      body: form
    });
    if (!res.ok) {
      const raw = await res.text().catch(() => "");
      throw new Error(parseErrorText(raw) || "فشل رفع الملف");
    }
    const data = await res.json();
    const isImage = (file.type || "").startsWith("image/") || /\.(png|jpe?g|webp|gif)$/i.test(file.name);
    return { id: data.id, name: file.name, type: isImage ? "image" : "document" };
  }

  /* ---------- Direct Gemini team (بدون Dify) ---------- */
  const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta/models";
  const PROMPTS_BASE = "https://raw.githubusercontent.com/tareqaa555-beep/creative-media-site/main/team-prompts/";
  const KB_URL = "https://raw.githubusercontent.com/tareqaa555-beep/creative-media-site/main/kb-team.txt";
  const GEMINI_MODELS = ["gemini-3.5-flash", "gemini-3.5-flash-lite", "gemini-3.8-flash"];
  const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
  const GROQ_MODELS = ["openai/gpt-oss-120b", "openai/gpt-oss-20b", "qwen/qwen3.8-27b"];
  function getGroqKey() { return (localStorage.getItem("cm_groq_key") || "").trim() || ((CFG.groqKey || "") + "").trim(); }
  function hasDirectKey() { return !!(getGeminiKey() || getGroqKey()); }
  async function groqCall({ system, history, userText, temperature = 0.7 }) {
    const gk = getGroqKey();
    if (!gk) throw new Error("أضف مفتاح Groq API أولاً.");
    const messages = [];
    if (system) messages.push({ role: "system", content: system });
    (history || []).forEach(m => { if (m && m.text) messages.push({ role: m.role === "assistant" ? "assistant" : "user", content: String(m.text) }); });
    messages.push({ role: "user", content: userText });
    let lastErr = null;
    for (const model of GROQ_MODELS) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => { try { ctrl.abort(); } catch {} }, 60000);
      try {
        const res = await fetch(GROQ_URL, { method: "POST", headers: { "Content-Type": "application/json", "Authorization": "Bearer " + gk }, body: JSON.stringify({ model, messages, temperature, max_tokens: 4096 }), signal: ctrl.signal });
        clearTimeout(timer);
        if (res.ok) { const j = await res.json(); const t = (j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || ""; if (t.trim()) return t.trim(); continue; }
        const raw = await res.text().catch(() => "");
        let msg = raw; try { const jj = JSON.parse(raw); msg = (jj.error && jj.error.message) || raw; } catch {}
        if (res.status === 429) { const e = new Error("quota429"); e.code = "quota429"; lastErr = e; continue; }
        if (res.status === 401 || res.status === 403) { const e = new Error("مفتاح Groq غير صحيح."); e.code = "badkey"; throw e; }
        lastErr = new Error(msg || ("خطأ من Groq (" + res.status + ")"));
        continue;
      } catch (e) {
        clearTimeout(timer);
        if (e && e.code) throw e;
        lastErr = new Error(/abort/i.test(String(e && e.name)) ? "الاتصال بطيء أو انقطع. تحقق من الشبكة ثم أعد المحاولة." : "تعذر الاتصال بخدمة Groq. تحقق من الشبكة ثم أعد المحاولة.");
      }
    }
    throw lastErr || new Error("تعذر الحصول على رد من Groq.");
  }
  async function geminiCall(args) {
    const forceGemini = localStorage.getItem("cm_force_provider") === "gemini";
    const gKey = getGeminiKey();
    const qKey = getGroqKey();
    if (qKey && !forceGemini && !(args.images && args.images.length)) {
      try { return await groqCall(args); }
      catch (e) {
        if (gKey) return await geminiOnly(args);
        throw e;
      }
    }
    if (gKey) {
      try { return await geminiOnly(args); }
      catch (e) {
        if (qKey) return await groqCall({ system: args.system, history: args.history, userText: args.userText, temperature: args.temperature });
        throw e;
      }
    }
    if (qKey) return await groqCall({ system: args.system, history: args.history, userText: args.userText, temperature: args.temperature });
    throw new Error("أضف مفتاح تشغيل للوكلاء.");
  }

  /* ---------- Streaming replies ---------- */
  function makeBubbleWriter(bubbleEl) {
    let full = "";
    let pending = false;
    function paint() {
      if (pending) return;
      pending = true;
      requestAnimationFrame(() => {
        pending = false;
        const bubble = bubbleEl.querySelector(".bubble");
        if (!bubble || !full) return;
        bubble.dataset.hasContent = "1";
        bubble.innerHTML = `<div class="md">${renderMarkdown(full)}</div>`;
        enhanceMarkdown(bubble, full);
        scrollBottom(false);
      });
    }
    return { push(t) { if (!t) return; full += t; paint(); }, get text() { return full; } };
  }

  async function groqStream(args, onChunk) {
    const gk = getGroqKey();
    if (!gk) throw new Error("no groq key");
    const messages = [];
    if (args.system) messages.push({ role: "system", content: args.system });
    (args.history || []).forEach(m => { if (m && m.text) messages.push({ role: m.role === "assistant" ? "assistant" : "user", content: String(m.text) }); });
    messages.push({ role: "user", content: args.userText });
    let lastErr = null;
    for (const model of GROQ_MODELS) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => { try { ctrl.abort(); } catch {} }, 60000);
      let text = "";
      try {
        const res = await fetch(GROQ_URL, { method: "POST", headers: { "Content-Type": "application/json", "Authorization": "Bearer " + gk }, body: JSON.stringify({ model, messages, temperature: args.temperature ?? 0.7, max_tokens: 4096, stream: true }), signal: ctrl.signal });
        if (!res.ok) {
          const raw = await res.text().catch(() => "");
          clearTimeout(timer);
          if (res.status === 429) { const e = new Error("quota429"); e.code = "quota429"; lastErr = e; continue; }
          if (res.status === 401 || res.status === 403) { const e = new Error("مفتاح Groq غير صحيح."); e.code = "badkey"; throw e; }
          let msg = raw; try { const jj = JSON.parse(raw); msg = (jj.error && jj.error.message) || raw; } catch {}
          lastErr = new Error(msg || ("خطأ من Groq (" + res.status + ")")); continue;
        }
        if (!res.body) throw new Error("لا يوجد رد من الخدمة.");
        const reader = res.body.getReader();
        const dec = new TextDecoder("utf-8");
        let buf = "";
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          let idx;
          while ((idx = buf.indexOf("\n")) !== -1) {
            const line = buf.slice(0, idx).trim();
            buf = buf.slice(idx + 1);
            if (!line.startsWith("data:")) continue;
            const data = line.slice(5).trim();
            if (!data || data === "[DONE]") continue;
            let j; try { j = JSON.parse(data); } catch { continue; }
            const piece = (j.choices && j.choices[0] && j.choices[0].delta && j.choices[0].delta.content) || "";
            if (piece) { text += piece; onChunk(piece); }
          }
        }
        clearTimeout(timer);
        if (text.trim()) return text.trim();
        lastErr = new Error("لم يصل رد من النموذج. حاول مرة أخرى."); continue;
      } catch (e) {
        clearTimeout(timer);
        if (e && e.code) throw e;
        if (text) throw e;
        lastErr = new Error(/abort/i.test(String(e && e.name)) ? "الاتصال بطيء أو انقطع. تحقق من الشبكة ثم أعد المحاولة." : "تعذر الاتصال بخدمة Groq. تحقق من الشبكة ثم أعد المحاولة.");
      }
    }
    throw lastErr || new Error("تعذر الحصول على رد من Groq.");
  }

  async function geminiStream(args, onChunk) {
    const key = getGeminiKey();
    if (!key) throw new Error("no gemini key");
    const contents = [];
    (args.history || []).forEach(m => { if (m && m.text) contents.push({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: String(m.text) }] }); });
    const parts = [{ text: args.userText }];
    (args.images || []).forEach(img => {
      if (img && img.dataUrl) { const mm = /^data:([^;]+);base64,(.*)$/.exec(img.dataUrl); if (mm) parts.push({ inline_data: { mime_type: mm[1], data: mm[2] } }); }
    });
    contents.push({ role: "user", parts });
    const body = { contents, generationConfig: { temperature: args.temperature ?? 0.7, maxOutputTokens: 4096 } };
    if (args.system) body.systemInstruction = { parts: [{ text: args.system }] };
    let lastErr = null;
    for (const model of GEMINI_MODELS) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => { try { ctrl.abort(); } catch {} }, 60000);
      let text = "";
      try {
        const res = await fetch(GEMINI_BASE + "/" + model + ":streamGenerateContent?alt=sse", { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, body: JSON.stringify(body), signal: ctrl.signal });
        if (!res.ok) {
          const raw = await res.text().catch(() => "");
          clearTimeout(timer);
          let msg = raw; try { const jj = JSON.parse(raw); msg = (jj.error && jj.error.message) || raw; } catch {}
          if (res.status === 400 || res.status === 401 || res.status === 403) { const e = new Error("مفتاح Gemini غير صحيح أو غير مفعّل."); e.code = "badkey"; throw e; }
          if (res.status === 429) { const e = new Error("quota429"); e.code = "quota429"; lastErr = e; continue; }
          lastErr = new Error(msg || ("خطأ من Gemini (" + res.status + ")")); continue;
        }
        const reader = res.body.getReader();
        const dec = new TextDecoder("utf-8");
        let buf = "";
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          let idx;
          while ((idx = buf.indexOf("\n")) !== -1) {
            const line = buf.slice(0, idx).trim();
            buf = buf.slice(idx + 1);
            if (!line.startsWith("data:")) continue;
            const data = line.slice(5).trim();
            if (!data || data === "[DONE]") continue;
            let j; try { j = JSON.parse(data); } catch { continue; }
            const cand = j.candidates && j.candidates[0];
            const piece = cand && cand.content && cand.content.parts ? cand.content.parts.map(p => p.text || "").join("") : "";
            if (piece) { text += piece; onChunk(piece); }
          }
        }
        clearTimeout(timer);
        if (text.trim()) return text.trim();
        lastErr = new Error("لم يصل رد من النموذج. حاول مرة أخرى."); continue;
      } catch (e) {
        clearTimeout(timer);
        if (e && e.code) throw e;
        if (text) throw e;
        lastErr = new Error(/abort/i.test(String(e && e.name)) ? "الاتصال بطيء أو انقطع. تحقق من الشبكة ثم أعد المحاولة." : "تعذر الاتصال بخدمة Gemini. تحقق من الشبكة ثم أعد المحاولة.");
      }
    }
    throw lastErr || new Error("تعذر الحصول على رد من Gemini.");
  }

  async function streamReply(args, bubbleEl) {
    const writer = makeBubbleWriter(bubbleEl);
    const onChunk = (t) => writer.push(t);
    const gKey = getGeminiKey();
    const qKey = getGroqKey();
    const wantGeminiFirst = !!(args.images && args.images.length) || localStorage.getItem("cm_force_provider") === "gemini";
    const tryGroq = async () => { if (!qKey) throw new Error("no groq key"); return await groqStream(args, onChunk); };
    const tryGemini = async () => { if (!gKey) throw new Error("no gemini key"); return await geminiStream(args, onChunk); };
    try {
      if (wantGeminiFirst) {
        try { return await tryGemini(); }
        catch (e) { if (writer.text) throw e; if (!qKey) throw e; return await tryGroq(); }
      }
      try { return await tryGroq(); }
      catch (e) { if (writer.text) throw e; if (!gKey) throw e; return await tryGemini(); }
    } catch (e) {
      if (writer.text) throw e;
      const text = await geminiCall(args);
      writer.push(text);
      return text;
    }
  }
    const ROUTER_PROMPT = "أنت موزّع طلبات فريق كريتيف ميديا. حوّل الطلب للموظف الأقدر على تنفيذه فعلياً حسب قدراته:\n- strategy (سالم العزي): الخطط، الحملات، العروض والأسعار، ردود العملاء، الاستشارات، التقارير. لا يبني ولا ينشر.\n- content (هدى الشامي): نصوص المنشورات والإعلانات والسكربتات والرسائل النصية. لا تصاميم ولا نشر.\n- design (بالي): البوسترات والصور والهوية البصرية والفيديو والموشن، توليد الصور وتعديلها.\n- publish (منى الحكيمي): جداول النشر، اختيار المنصات والتوقيت، إدارة صفحات التواصل.\n- tech (فؤاد الحداد): بناء المواقع والصفحات والتطبيقات والأنظمة والأكواد والأتمتة وأي طلب HTML/برمجة.\n- internal (نجيب الشيباني): المهام الداخلية، تنظيم الفريق، متابعة العملاء، التقارير الدورية.\n- hyv (انتصار معياد): المواعيد، التذكيرات، الحجوزات، الرسائل والمتابعات الشخصية.\n- ship (بشير العمراني): التنفيذ الفعلي عبر Ship عندما يطلب العميل تنفيذاً صريحاً يحتاج أدوات (بناء شيء ونشره، إرسال، توليد ملف/صورة جاهزة) ولا يحدد موظفاً.\nقاعدة: صفحة ويب أو موقع أو أداة أو كود = tech ولو ذُكر التصميم. صورة أو بوستر = design ولو ذُكرت الحملة. إذا طلب العميل موظفاً بالاسم استخدمه هو.\nأجب بكلمة واحدة فقط: معرف القسم بالإنجليزي دون أي شرح.";
  function getGeminiKey() { return (localStorage.getItem("cm_gemini_key") || "").trim() || ((CFG.geminiKey || "") + "").trim(); }
  function readFileDataURL(file) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result || ""));
      r.onerror = () => reject(new Error("تعذر قراءة الملف"));
      r.readAsDataURL(file);
    });
  }
  const promptCache = {};
  async function fetchPromptFile(name) {
    if (promptCache[name]) return promptCache[name];
    const lsKey = "cm_team_prompt_" + name;
    try {
      const res = await fetch(PROMPTS_BASE + name + ".txt", { cache: "no-store" });
      if (res.ok) {
        const txt = (await res.text()).trim();
        if (txt) { promptCache[name] = txt; try { localStorage.setItem(lsKey, txt); } catch {} return txt; }
      }
    } catch {}
    const cached = localStorage.getItem(lsKey);
    if (cached) { promptCache[name] = cached; return cached; }
    throw new Error("تعذر تحميل برومبت الفريق. تحقق من الإنترنت ثم أعد المحاولة.");
  }
  let kbCache = null;
  async function fetchKB() {
    if (kbCache !== null) return kbCache;
    try {
      const res = await fetch(KB_URL, { cache: "no-store" });
      if (res.ok) { const t = (await res.text()).trim(); if (t) { kbCache = t; try { localStorage.setItem("cm_team_kb", t); } catch {} return t; } }
    } catch {}
    const c = localStorage.getItem("cm_team_kb");
    kbCache = c || "";
    return kbCache;
  }
  async function geminiOnly({ system, history, userText, images, temperature = 0.7 }) {
    const key = getGeminiKey();
    if (!key) throw new Error("أضف مفتاح Gemini API أولاً.");
    const contents = [];
    (history || []).forEach(m => { if (m && m.text) contents.push({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: String(m.text) }] }); });
    const parts = [{ text: userText }];
    (images || []).forEach(img => {
      if (img && img.dataUrl) {
        const mm = /^data:([^;]+);base64,(.*)$/.exec(img.dataUrl);
        if (mm) parts.push({ inline_data: { mime_type: mm[1], data: mm[2] } });
      }
    });
    contents.push({ role: "user", parts });
    const body = { contents, generationConfig: { temperature, maxOutputTokens: 4096 } };
    if (system) body.systemInstruction = { parts: [{ text: system }] };
    let lastErr = null;
    for (const model of GEMINI_MODELS) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => { try { ctrl.abort(); } catch {} }, 60000);
      try {
        const res = await fetch(GEMINI_BASE + "/" + model + ":generateContent", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": key },
          body: JSON.stringify(body),
          signal: ctrl.signal
        });
        clearTimeout(timer);
        if (res.ok) {
          const j = await res.json();
          const cand = j.candidates && j.candidates[0];
          const text = cand && cand.content && cand.content.parts ? cand.content.parts.map(p => p.text || "").join("") : "";
          if (text && text.trim()) return text.trim();
          lastErr = new Error("لم يصل رد من النموذج. حاول مرة أخرى.");
          continue;
        }
        const raw = await res.text().catch(() => "");
        let msg = raw;
        try { const jj = JSON.parse(raw); msg = (jj.error && jj.error.message) || raw; } catch {}
        if (res.status === 400 || res.status === 401 || res.status === 403) { const e = new Error("مفتاح Gemini غير صحيح أو غير مفعّل."); e.code = "badkey"; throw e; }
        if (res.status === 429) { const e = new Error("quota429"); e.code = "quota429"; lastErr = e; continue; }
        lastErr = new Error(msg || ("خطأ من Gemini (" + res.status + ")"));
        continue;
      } catch (e) {
        clearTimeout(timer);
        if (e && e.code) throw e;
        lastErr = new Error(/abort/i.test(String(e && e.name)) ? "الاتصال بطيء أو انقطع. تحقق من الشبكة ثم أعد المحاولة." : "تعذر الاتصال بخدمة Gemini. تحقق من الشبكة ثم أعد المحاولة.");
      }
    }
    throw lastErr || new Error("تعذر الحصول على رد من النموذج.");
  }
  function getHistoricalContext(limit = 6) {
    return (state.messages || []).slice(-limit).map(m => ({ role: m.role, text: String(m.text || "").slice(0, 1500) })).filter(m => m.text);
  }
  function filesNote(files) {
    const docs = (files || []).filter(f => f && f.type !== "image").map(f => f.name).filter(Boolean);
    return docs.length ? "\n\nملفات مرفقة: " + docs.join("، ") : "";
  }
  async function routeBrief(brief) {
    try {
      const out = await geminiCall({ system: ROUTER_PROMPT, userText: brief, temperature: 0.1 });
      const m = /(strategy|content|design|publish|tech|internal|hyv|ship)/i.exec(out);
      const id = m ? m[1].toLowerCase() : "strategy";
      return ["strategy", "content", "design", "publish", "tech", "internal", "hyv", "ship"].includes(id) ? id : "strategy";
    } catch (e) { if (e && e.code) throw e; return "strategy"; }
  }
  const CLIENT_RULES = "\n\nقواعد إلزامية: لا تخترع خصومات أو عروضاً أو أسعاراً أو منتجات لم يذكرها العميل؛ أي عرض أو خصم تذكره يكون اقتراحاً واضحاً يحتاج موافقة العميل. إذا نوع النشاط غير واضح اسأل عنه قبل افتراض أصناف مثل القهوة أو الفطور. ردك موجّه للعميل مباشرة، فاقترح عليه ما يناسب طلبه بصيغة عرض واضح.";
  const EXEC_INTENT = /(^|\s)(سوي|سوّي|سو|نفّذ|نفذ|جهّز|جهز|اعمل|اعملي|اعمللي|صمّم|صمم|ولّد|ولد|اكتب|ابني|ابنِ|أنشئ|انشئ|انشر|أرسل|ارسل|ذكّرني|ذكرني|رتّب|رتب|خطّط|خطط|عدّل|عدل|حدّث|طوّر|طور|حضّر|حضر|أضف|اضف|احذف|انقل|ارفع|ابعت|ابعث|سجّل|سجل|فعّل|فعل|غيّر|غير)(\s|$)/;
  function wantsExecution(text) { return EXEC_INTENT.test(String(text || "")); }
  async function runDirectTeam({ query, directStaff, bubbleEl, files }) {
    const history = getHistoricalContext(6);
    const images = (files || []).filter(f => f && f.dataUrl);
    if (directStaff) {
      const specPrompt = (await fetchPromptFile("spec_" + directStaff.id)) + CLIENT_RULES;
      const kb2 = await fetchKB();
      const specUser = "قاعدة معرفة كريتيف ميديا:\n" + kb2 + "\n\n" + query + filesNote(files);
      const text = await streamReply({ system: specPrompt, history, userText: specUser, images, temperature: 0.7 }, bubbleEl);
      let dispatchNote = "";
      if (directStaff.id !== "intake" && directStaff.id !== "review") {
        const execStaff = roleAllows(directStaff.id, query) ? directStaff : byId[suggestRole(query)];
        if (execStaff && execStaff.id !== directStaff.id) {
          dispatchNote = "\n\n---\n↪️ هذا الطلب من اختصاص " + execStaff.name + " (" + execStaff.short + ")، حوّل طلبك له وينفذه لك مباشرة.";
        } else if (execStaff && execStaff.id === "design" && (wantsExecution(query) || POSTER_WORD_RE.test(query))) {
          try { await requestPallyPoster(query); dispatchNote = "\n\n---\n🎨 " + execStaff.name + " جالس يصمم لك الحين، بيوصلك التصميم هنا في المحادثة أول ما يجهز."; }
          catch (e) { dispatchNote = "\n\n---\n⚠️ تعذر الوصول لبالي الحين، حاول مرة ثانية بعد قليل."; }
        }
      }
      finalizeAssistantMessage(bubbleEl, text + dispatchNote, directStaff);
      return { text: text + dispatchNote, staff: directStaff.id };
    }
    let brief = query;
    if (!directStaff) {
      const intakePrompt = await fetchPromptFile("intake");
      const kb = await fetchKB();
      state.typingStaff = "intake"; renderStaff();
      setBubbleStaff(bubbleEl, byId.intake, true);
      const uText = "رسالة العميل: " + query + "\n\nقاعدة معرفة كريتيف ميديا:\n" + kb + filesNote(files);
      const reply = await geminiCall({ system: intakePrompt, history, userText: uText, images, temperature: 0.6 });
      const asks = reply.includes("أسئلة:") && !reply.trim().startsWith("البريف:");
      if (asks) {
        setBubbleStaff(bubbleEl, byId.intake, false);
        finalizeAssistantMessage(bubbleEl, reply, byId.intake);
        return { text: reply, staff: "intake" };
      }
      brief = reply;
    }
    const targetId = directStaff ? directStaff.id : await routeBrief(brief);
    const target = byId[targetId] || byId.strategy;
    state.typingStaff = target.id; renderStaff();
    setBubbleStaff(bubbleEl, target, true);
    const specPrompt = (await fetchPromptFile("spec_" + targetId)) + CLIENT_RULES;
    const kb2 = await fetchKB();
    const briefText = directStaff ? ("طلب مباشر من العميل إلى " + target.name + ".") : brief;
    const specUser = "قاعدة معرفة كريتيف ميديا:\n" + kb2 + "\n\nبريف الاستقبال:\n" + briefText + "\n\nطلب العميل:\n" + query + filesNote(files);
    const draft = await geminiCall({ system: specPrompt, history: directStaff ? history : [], userText: specUser, images, temperature: 0.7 });
    state.typingStaff = "review"; renderStaff();
    setBubbleStaff(bubbleEl, byId.review, true);
    const revName = targetId === "ship" ? "rev_ship" : (targetId === "internal" ? "rev_internal" : "rev_standard");
    const revPrompt = (await fetchPromptFile(revName)) + CLIENT_RULES;
    const revUser = "طلب العميل:\n" + query + "\n\nالبريف: " + briefText + "\n\nمخرج الموظف:\n" + draft + filesNote(files);
    const finalText = await geminiCall({ system: revPrompt, userText: revUser, temperature: 0.5 });
    setBubbleStaff(bubbleEl, byId.review, false);
    let dispatchNote = "";
    if (targetId !== "intake" && targetId !== "review") {
      const rightStaff = roleAllows(targetId, query) ? target : byId[suggestRole(query)];
      if (rightStaff && rightStaff.id !== targetId) {
        dispatchNote = "\n\n---\n↪️ هذا الطلب من اختصاص " + rightStaff.name + " (" + rightStaff.short + ")، حوّل طلبك له وينفذه لك مباشرة.";
      } else if (rightStaff && rightStaff.id === "design" && (wantsExecution(query) || POSTER_WORD_RE.test(query))) {
        try { await requestPallyPoster(query); dispatchNote = "\n\n---\n🎨 " + rightStaff.name + " جالس يصمم لك الحين، بيوصلك التصميم هنا في المحادثة أول ما يجهز."; }
        catch (e) { dispatchNote = "\n\n---\n⚠️ تعذر الوصول لبالي الحين، حاول مرة ثانية بعد قليل."; }
      }
    }
    finalizeAssistantMessage(bubbleEl, finalText + dispatchNote, byId.review);
    return { text: finalText + dispatchNote, staff: "review" };
  }

  /* ---------- Send flow ---------- */
  async function sendMessage(text) {
    text = (text || "").trim();
    if (!text || state.busy) return;
    /* التصميم صار على بالي عبر طلب التصميم، بدون توليد محلي */
    if (!navigator.onLine) {
      hideWelcome(); addUserMessage(text, []); els.input.value = ""; autoResize();
      queueMessage(text);
      const staff = state.activeDirect ? byId[state.activeDirect] : byId.intake;
      const el = createAssistantMessage(staff);
      const bubble = el.querySelector(".bubble");
      bubble.innerHTML = `<div class="md"><p><strong>أنت حالياً بدون إنترنت.</strong></p><p>سجّلت رسالتك في قائمة الانتظار، وترسل تلقائياً أول ما يرجع الاتصال.</p></div>`;
      el.querySelector(".msg-actions").style.display = "none";
      scrollBottom();
      updateNetBar();
      toast("بدون إنترنت: حفظت رسالتك وترسل تلقائياً");
      return;
    }
    const key = getKey();
    const gemKey = getGeminiKey() || getGroqKey();
    if (!key && !gemKey) {
      openSettings();
      toast("أضف مفتاح تشغيل للوكلاء");
      return;
    }

    const directStaff = state.activeDirect ? byId[state.activeDirect] : null;
    const files = state.attachments.slice();
    const displayText = text;
    const wasVoice = !!state.voiceAsked;
    state.voiceAsked = false;

    hideWelcome();
    addUserMessage(displayText, files);
    els.input.value = "";
    autoResize();
    state.attachments = [];
    renderAttachments();

    const profilePrefix = clientPrefix();
    let query = profilePrefix + displayText;
    if (directStaff) {
      query = `[طلب مباشر: العميل اختار التحدث مع ${directStaff.name} — ${directStaff.short}. رد أنت بصفتك ${directStaff.name} فقط، ولا تحوّل الطلب لأي موظف آخر، ولا تسأل أسئلة استقبال.]\n${profilePrefix}طلب العميل: ${displayText}`;
    }

    requestNotify();
    setStatus("working", true);
    state.busy = true;
    els.sendBtn.disabled = true;
    state.typingStaff = directStaff ? directStaff.id : "intake";
    renderStaff();

    const bubbleEl = createAssistantMessage(directStaff || byId.intake);
    const msgId = "a-" + Date.now();
    bubbleEl.dataset.msgId = msgId;
    scrollBottom();

    try {
      let result;
      if (gemKey) {
        try {
          result = await runDirectTeam({ query, directStaff, bubbleEl, files });
        } catch (e) {
          if (e && e.code === "quota429" && key) { result = await streamChat({ query, files, bubbleEl, directStaff }); }
          else throw e;
        }
      } else {
        result = await streamChat({ query, files, bubbleEl, directStaff });
      }
      state.messages.push({ id: "u-" + Date.now(), role: "user", text: displayText, at: Date.now() });
      state.messages.push({ id: msgId, role: "assistant", text: result.text, staff: result.staff, rating: 0, at: Date.now() });
      if (state.messages.length > 60) state.messages = state.messages.slice(-60);
      saveJSON(MSG_STORE, state.messages);
      persistCurrentChat();
      touchLead();
      setStatus("review", true);
      notifyDone(byId[result.staff] || directStaff || byId.intake);
      if (wasVoice) speakText(result.text);
    } catch (err) {
      const bubble = bubbleEl.querySelector(".bubble");
      delete bubble.dataset.hasContent;
      const msg = err && err.message ? err.message : "حدث خطأ غير متوقع";
      bubbleEl.classList.add("error");
      bubble.innerHTML = `<div class="md"><p><strong>تعذر إكمال الرد</strong></p><p>${escapeHtml(friendlyError(msg))}</p></div>`;
      const actions = bubbleEl.querySelector(".msg-actions");
      actions.style.display = "none";
      scrollBottom();
    } finally {
      state.busy = false;
      state.typingStaff = null;
      els.sendBtn.disabled = false;
      renderStaff();
      els.input.focus();
    }
  }

  function friendlyError(msg) {
    const s = String(msg || "");
    if (/quota429/i.test(s) || /RESOURCE_EXHAUSTED/i.test(s)) return "خلصت الحصة اليومية للذكاء الاصطناعي، حاول لاحقاً أو تواصل معنا.";
    if (/^مفتاح Gemini/i.test(s)) return s + " افتح إعداد الاتصال وتحقق من المفتاح.";
    if (/credit|quota|exceeded|insufficient/i.test(s)) return "انتهت حصة النموذج في Dify. راجع خطة Dify أو أضف مزوّد نموذج خاصاً ثم أعد المحاولة.";
    if (/invalid|unauthorized|401/i.test(s)) return "مفتاح Dify API غير صحيح. افتح إعداد الاتصال وألصق المفتاح من جديد.";
    if (/workflow|body type|node/i.test(s)) return "حدث خطأ في سير عمل Dify: " + s;
    return s;
  }

  function autoResize() {
    els.input.style.height = "auto";
    const h = Math.min(els.input.scrollHeight, 160);
    els.input.style.height = h + "px";
  }

  /* ---------- Settings ---------- */
  function openSettings() {
    els.apiKeyInput.value = getKey();
    els.settingsModal.classList.remove("hidden");
    els.apiKeyInput.focus();
  }
  function closeSettings() { els.settingsModal.classList.add("hidden"); }

  /* ---------- PWA install ---------- */
  let deferredInstallPrompt = null;
  function isStandalone() {
    return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  }
  function isIOS() {
    return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }
  function showInstallUI() {
    if (isStandalone()) return;
    if (els.installBtn) els.installBtn.classList.remove("hidden");
    if (els.installCta) els.installCta.classList.remove("hidden");
  }
  function hideInstallUI() {
    if (els.installBtn) els.installBtn.classList.add("hidden");
    if (els.installCta) els.installCta.classList.add("hidden");
  }
  async function handleInstallClick() {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      const choice = await deferredInstallPrompt.userChoice.catch(() => null);
      if (choice && choice.outcome === "accepted") toast("تمام، جاري تثبيت التطبيق");
      deferredInstallPrompt = null;
      hideInstallUI();
      return;
    }
    if (isIOS()) {
      toast("على الآيفون: اضغط زر المشاركة ثم «إضافة إلى الشاشة الرئيسية»");
    } else {
      toast("من قائمة المتصفح اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»");
    }
  }
  function setupPWA() {
    if ("serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js").catch(() => {});
      });
    }
    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      showInstallUI();
    });
    window.addEventListener("appinstalled", () => {
      deferredInstallPrompt = null;
      hideInstallUI();
      toast("تم تثبيت التطبيق على جهازك");
    });
    if (els.installBtn) els.installBtn.addEventListener("click", handleInstallClick);
    if (els.installCta) els.installCta.addEventListener("click", handleInstallClick);
    if (isIOS() && !isStandalone()) showInstallUI();
  }

  /* ---------- Approval links, upsell, leads, reports, backup, posters, quick requests ---------- */
  function buildApprovalLink(rawText, staff) {
    const p = getClientProfile();
    const isPaid = Number(p.deal || 0) > 0 && Number(p.paid || 0) >= Number(p.deal || 0);
    const payload = { t: String(rawText || "").slice(0, 3500), s: staff ? staff.name : "فريق Creative Media", c: p.name || "العميل", ph: p.phone || "", paid: isPaid };
    let encoded = "";
    try { encoded = btoa(unescape(encodeURIComponent(JSON.stringify(payload)))); } catch { encoded = ""; }
    const base = location.href.split("#")[0].split("?")[0].replace(/index\.html$/, "");
    return base + "approve.html#d=" + encoded;
  }

  const PACKAGES = [
    { re: /تطبيق|موبايل|اندرويد|أندرويد|ios|موقع إلكتروني|ويب|متجر إلكتروني|نظام|لوحة تحكم|برمج/, name: "باقة الحلول التقنية", desc: "تطبيق أو موقع + لوحة تحكم + تدريب ودعم فني", price: "تبدأ من 250 ألف ريال" },
    { re: /حملة|إعلان|اعلان|تسويق|مبيعات|ترويج|زباين|زبائن|عملاء جدد|كيف أجيب/, name: "باقة الحملة المتكاملة", desc: "خطة إعلانية + تصاميم + محتوى + متابعة نتائج", price: "تبدأ من 120 ألف ريال" },
    { re: /هوية|شعار|لوقو|بوستر|تصميم|بروفايل/, name: "باقة الهوية البصرية", desc: "شعار + ألوان وخطوط + تطبيقات جاهزة للسوشيال", price: "تبدأ من 80 ألف ريال" },
    { re: /محتوى|منشور|كتابة|سكربت|مقال|خطة محتوى/, name: "باقة المحتوى الشهري", desc: "خطة محتوى + منشورات وتصاميم جاهزة كل شهر", price: "تبدأ من 60 ألف ريال" },
    { re: /نشر|سوشيال|انستقرام|فيسبوك|تيك|منصات|إدارة صفحة/, name: "باقة إدارة المنصات", desc: "جدول نشر + إدارة الصفحات + تقرير شهري", price: "تبدأ من 70 ألف ريال" }
  ];
  function pickPackage(text) { return PACKAGES.find(p => p.re.test(String(text || ""))) || null; }
  function addUpsellSuggestion(el, replyText) {
    if (!el || el.querySelector(".upsell-chip")) return;
    if (document.body.classList.contains("client-mode")) {
      const userMsgC = [...state.messages].reverse().find(m => m.role === "user");
      const domUsersC = document.querySelectorAll("#messages .msg.user");
      const lastUserC = (userMsgC && userMsgC.text) || (domUsersC.length ? domUsersC[domUsersC.length - 1].innerText : "");
      const pkgC = pickPackage(lastUserC) || pickPackage(replyText);
      if (!pkgC) return;
      const divC = document.createElement("div");
      divC.className = "upsell-chip";
      divC.innerHTML = `<b>اقتراح لك:</b> ${escapeHtml(pkgC.name)} — ${escapeHtml(pkgC.desc)} <span>${escapeHtml(pkgC.price)}</span>`;
      const colC = el.querySelector(".msg-col");
      const actionsC = el.querySelector(".msg-actions");
      if (colC) colC.insertBefore(divC, actionsC || null);
      return;
    }
    const userMsg = [...state.messages].reverse().find(m => m.role === "user");
    const domUsers = document.querySelectorAll("#messages .msg.user");
    const lastUser = (userMsg && userMsg.text) || (domUsers.length ? domUsers[domUsers.length - 1].innerText : "");
    const pkg = pickPackage(lastUser) || pickPackage(replyText);
    if (!pkg) return;
    const div = document.createElement("div");
    div.className = "upsell-chip";
    div.innerHTML = `<b>اقتراح ترقية:</b> ${escapeHtml(pkg.name)} — ${escapeHtml(pkg.desc)} <span>${escapeHtml(pkg.price)}</span> <button type="button">أرسل للعميل</button>`;
    div.querySelector("button").addEventListener("click", () => {
      const p = getClientProfile();
      sendWhatsApp(`مرحباً ${p.name || "عميلنا العزيز"}\nمن فريق Creative Media، بناءً على طلبكم نقترح ${pkg.name}: ${pkg.desc} (${pkg.price}).\nنرسل لكم التفاصيل والباقة المناسبة؟`);
    });
    const col = el.querySelector(".msg-col");
    const actions = el.querySelector(".msg-actions");
    if (col) col.insertBefore(div, actions || null);
  }

  function getLeads() { return readJSON(LEADS_STORE, []) || []; }
  function saveLeads(l) { saveJSON(LEADS_STORE, l.slice(0, 200)); }
  function touchLead() {
    const p = getClientProfile();
    if (!p.name && !p.phone) return;
    const key = (p.phone || p.name || "").trim();
    if (!key) return;
    const leads = getLeads();
    let lead = leads.find(x => x.key === key);
    if (!lead) { lead = { key, name: p.name || "عميل", phone: p.phone || "", createdAt: Date.now() }; leads.unshift(lead); }
    lead.name = p.name || lead.name; lead.phone = p.phone || lead.phone;
    lead.lastAt = Date.now(); lead.followedUp = false;
    saveLeads(leads);
  }
  function staleLeads() {
    const cutoff = Date.now() - 3 * 86400000;
    return getLeads().filter(l => !l.followedUp && l.lastAt && l.lastAt <= cutoff);
  }
  function checkFollowUps() {
    const stale = staleLeads();
    if (!stale.length) return;
    const today = new Date().toISOString().slice(0, 10);
    if (localStorage.getItem("cm_team_followup_day") === today) return;
    localStorage.setItem("cm_team_followup_day", today);
    showLocalNotification("متابعة عملاء", "عندك " + stale.length + " عميل ما ردوا خلال 3 أيام، افتح لوحة الإدارة للمتابعة");
  }
  function markFollowed(key) {
    const leads = getLeads();
    const lead = leads.find(x => x.key === key);
    if (lead) { lead.followedUp = true; lead.followedAt = Date.now(); saveLeads(leads); }
    renderAdmin();
    toast("تم تسجيل المتابعة");
  }
  function followUpWhatsApp(lead) {
    const url = "https://wa.me/" + String(lead.phone || "").replace(/[^0-9]/g, "") + "?text=" + encodeURIComponent(`مرحباً ${lead.name || ""}\nنحن من فريق Creative Media، حبيت أتابع معكم بخصوص طلبكم السابق. هل تحب نكمل الترتيبات أو نرسل لكم العرض من جديد؟`);
    window.open(url, "_blank", "noopener");
    markFollowed(lead.key);
  }

  function weekStats() {
    const now = Date.now(), from = now - 7 * 86400000;
    const chats = loadChats().filter(c => (c.updatedAt || c.createdAt || 0) >= from);
    let requests = 0, replies = 0, sumDiff = 0, diffCount = 0;
    const services = {};
    chats.forEach(c => {
      const msgs = c.messages || [];
      let lastUserAt = 0;
      msgs.forEach(m => {
        if ((m.at || 0) > 0 && m.at < from) return;
        if (m.role === "user") { requests++; lastUserAt = m.at || lastUserAt; if (pickPackage(m.text)) services[pickPackage(m.text).name] = (services[pickPackage(m.text).name] || 0) + 1; }
        else { replies++; if (lastUserAt && m.at && m.at >= lastUserAt) { sumDiff += m.at - lastUserAt; diffCount++; lastUserAt = 0; } }
      });
    });
    const ratings = getRatings().filter(r => (r.at || 0) >= from);
    const avgRating = ratings.length ? (ratings.reduce((a, r) => a + r.rating, 0) / ratings.length).toFixed(1) : "—";
    const avgReplyMin = diffCount ? Math.max(0.1, (sumDiff / diffCount / 60000)).toFixed(1) : "—";
    const tasks = getTasks(); const done = tasks.filter(t => t.done && (t.createdAt || 0) >= from).length; const open = tasks.filter(t => !t.done).length;
    return { chats: chats.length, requests, replies, services, avgRating, avgReplyMin, done, open, stale: staleLeads().length };
  }
  function weeklyReportText() {
    const s = weekStats();
    const topServices = Object.entries(s.services).sort((a, b) => b[1] - a[1]).slice(0, 4);
    const lines = [
      "📊 تقرير فريق Creative Media الأسبوعي",
      "الفترة: آخر 7 أيام",
      "• المحادثات: " + s.chats,
      "• الطلبات الجديدة: " + s.requests,
      "• ردود الفريق: " + s.replies,
      "• متوسط وقت الرد: " + (s.avgReplyMin === "—" ? "غير متوفر بعد" : s.avgReplyMin + " دقيقة"),
      "• متوسط تقييم العملاء: " + s.avgRating + (s.avgRating === "—" ? "" : " من 5"),
      "• الخدمات الأكثر طلباً: " + (topServices.length ? topServices.map(x => x[0] + " (" + x[1] + ")").join("، ") : "لا يوجد بعد"),
      "• مهام منجزة: " + s.done + " | مهام مفتوحة: " + s.open,
      "• عملاء يحتاجون متابعة (3 أيام): " + s.stale
    ];
    return lines.join("\n");
  }
  function sendWeeklyReport() {
    const text = weeklyReportText();
    localStorage.setItem(REPORT_STORE, String(Date.now()));
    window.open("https://wa.me/967773201030?text=" + encodeURIComponent(text), "_blank", "noopener");
    toast("فتحت واتساب بالتقرير الأسبوعي");
  }
  function checkWeeklyReport() {
    const last = Number(localStorage.getItem(REPORT_STORE) || 0);
    if (!last) { localStorage.setItem(REPORT_STORE, String(Date.now())); return; }
    if (Date.now() - last >= 7 * 86400000) {
      const today = new Date().toISOString().slice(0, 10);
      if (localStorage.getItem("cm_team_report_day") !== today) {
        localStorage.setItem("cm_team_report_day", today);
        showLocalNotification("التقرير الأسبوعي جاهز", "افتح لوحة الإدارة واضغط إرسال التقرير الأسبوعي على واتساب");
      }
    }
  }

  const BACKUP_KEYS = [KEY_STORE, CONV_STORE, MSG_STORE, USER_STORE, LIB_STORE, STATUS_STORE, CLIENT_STORE, CHATS_STORE, RATINGS_STORE, TASKS_STORE, LEADS_STORE, REPORT_STORE, "cm_team_active_chat", "cm_team_upsells"];
  function exportBackup() {
    const data = { app: "creative-media-team", version: 1, exportedAt: new Date().toISOString(), data: {} };
    BACKUP_KEYS.forEach(k => { const v = localStorage.getItem(k); if (v !== null) data.data[k] = v; });
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json;charset=utf-8" });
    downloadBlob(blob, "creative-media-team-backup-" + new Date().toISOString().slice(0, 10) + ".json");
    toast("تم تصدير نسخة احتياطية بكل بياناتك");
  }
  function importBackupFile(file) {
    if (!file) return;
    file.text().then(raw => {
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.app !== "creative-media-team" || !parsed.data) throw new Error("ملف نسخة غير صالح");
      Object.keys(parsed.data).forEach(k => { if (BACKUP_KEYS.includes(k) || k.startsWith("cm_team_")) localStorage.setItem(k, parsed.data[k]); });
      toast("تمت الاستعادة، جاري إعادة التحميل…");
      setTimeout(() => location.reload(), 700);
    }).catch(() => toast("تعذر قراءة الملف، اختر ملف النسخة الاحتياطية الصحيح"));
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  const POSTER_SCHEMES = {
    navy: { a: "#0b1c33", b: "#1b3a66", accent: "#d6a84a", text: "#ffffff", sub: "#e8dfcc" },
    dark: { a: "#0a0a0f", b: "#1b1b29", accent: "#e0b651", text: "#f8f2e4", sub: "#c9bfa8" },
    green: { a: "#0d2b22", b: "#1d5541", accent: "#e0b651", text: "#ffffff", sub: "#d6eadf" },
    light: { a: "#f7f2e8", b: "#efe6d3", accent: "#b98a2e", text: "#12243b", sub: "#4f5965" },
    red: { a: "#3a0d12", b: "#6f1a23", accent: "#f0c05a", text: "#ffffff", sub: "#f3d9d0" }
  };
  function wrapAr(text, max) {
    const words = String(text || "").trim().split(/\s+/).filter(Boolean);
    const lines = []; let cur = "";
    words.forEach(w => {
      if (!cur) { cur = w; return; }
      if ((cur + " " + w).length <= max) cur += " " + w;
      else { lines.push(cur); cur = w; }
    });
    if (cur) lines.push(cur);
    return lines.slice(0, 4);
  }
  function posterSvg(title, sub, phone, schemeName) {
    const s = POSTER_SCHEMES[schemeName] || POSTER_SCHEMES.navy;
    const titleLines = wrapAr(title || "Creative Media", 15);
    const subLines = wrapAr(sub || "", 30);
    const titleSize = titleLines.length > 2 ? 68 : 84;
    const startY = 470 - (titleLines.length - 1) * 34;
    const titleSvg = titleLines.map((l, i) => `<text x="540" y="${startY + i * (titleSize + 14)}" text-anchor="middle" f"• ردود الفريق: " + s.replies,
      "• متوسط وقت الرد: " + (s.avgReplyMin === "—" ? "غير متوفر بعد" : s.avgReplyMin + " دقيقة"),
      "• متوسط تقييم العملاء: " + s.avgRating + (s.avgRating === "—" ? "" : " من 5"),
      "• الخدمات الأكثر طلباً: " + (topServices.length ? topServices.map(x => x[0] + " (" + x[1] + ")").join("، ") : "لا يوجد بعد"),
      "• مهام منجزة: " + s.done + " | مهام مفتوحة: " + s.open,
      "• عملاء يحتاجون متابعة (3 أيام): " + s.stale
    ];
    return lines.join("\n");
  }
  function sendWeeklyReport() {
    const text = weeklyReportText();
    localStorage.setItem(REPORT_STORE, String(Date.now()));
    window.open("https://wa.me/967773201030?text=" + encodeURIComponent(text), "_blank", "noopener");
    toast("فتحت واتساب بالتقرير الأسبوعي");
  }
  function checkWeeklyReport() {
    const last = Number(localStorage.getItem(REPORT_STORE) || 0);
    if (!last) { localStorage.setItem(REPORT_STORE, String(Date.now())); return; }
    if (Date.now() - last >= 7 * 86400000) {
      const today = new Date().toISOString().slice(0, 10);
      if (localStorage.getItem("cm_team_report_day") !== today) {
        localStorage.setItem("cm_team_report_day", today);
        showLocalNotification("التقرير الأسبوعي جاهز", "افتح لوحة الإدارة واضغط إرسال التقرير الأسبوعي على واتساب");
      }
    }
  }

  const BACKUP_KEYS = [KEY_STORE, CONV_STORE, MSG_STORE, USER_STORE, LIB_STORE, STATUS_STORE, CLIENT_STORE, CHATS_STORE, RATINGS_STORE, TASKS_STORE, LEADS_STORE, REPORT_STORE, "cm_team_active_chat", "cm_team_upsells"];
  function exportBackup() {
    const data = { app: "creative-media-team", version: 1, exportedAt: new Date().toISOString(), data: {} };
    BACKUP_KEYS.forEach(k => { const v = localStorage.getItem(k); if (v !== null) data.data[k] = v; });
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json;charset=utf-8" });
    downloadBlob(blob, "creative-media-team-backup-" + new Date().toISOString().slice(0, 10) + ".json");
    toast("تم تصدير نسخة احتياطية بكل بياناتك");
  }
  function importBackupFile(file) {
    if (!file) return;
    file.text().then(raw => {
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.app !== "creative-media-team" || !parsed.data) throw new Error("ملف نسخة غير صالح");
      Object.keys(parsed.data).forEach(k => { if (BACKUP_KEYS.includes(k) || k.startsWith("cm_team_")) localStorage.setItem(k, parsed.data[k]); });
      toast("تمت الاستعادة، جاري إعادة التحميل…");
      setTimeout(() => location.reload(), 700);
    }).catch(() => toast("تعذر قراءة الملف، اختر ملف النسخة الاحتياطية الصحيح"));
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  const POSTER_SCHEMES = {
    navy: { a: "#0b1c33", b: "#1b3a66", accent: "#d6a84a", text: "#ffffff", sub: "#e8dfcc" },
    dark: { a: "#0a0a0f", b: "#1b1b29", accent: "#e0b651", text: "#f8f2e4", sub: "#c9bfa8" },
    green: { a: "#0d2b22", b: "#1d5541", accent: "#e0b651", text: "#ffffff", sub: "#d6eadf" },
    light: { a: "#f7f2e8", b: "#efe6d3", accent: "#b98a2e", text: "#12243b", sub: "#4f5965" },
    red: { a: "#3a0d12", b: "#6f1a23", accent: "#f0c05a", text: "#ffffff", sub: "#f3d9d0" }
  };
  function wrapAr(text, max) {
    const words = String(text || "").trim().split(/\s+/).filter(Boolean);
    const lines = []; let cur = "";
    words.forEach(w => {
      if (!cur) { cur = w; return; }
      if ((cur + " " + w).length <= max) cur += " " + w;
      else { lines.push(cur); cur = w; }
    });
    if (cur) lines.push(cur);
    return lines.slice(0, 4);
  }
  function posterSvg(title, sub, phone, schemeName) {
    const s = POSTER_SCHEMES[schemeName] || POSTER_SCHEMES.navy;
    const titleLines = wrapAr(title || "Creative Media", 15);
    const subLines = wrapAr(sub || "", 30);
    const titleSize = titleLines.length > 2 ? 68 : 84;
    const startY = 470 - (titleLines.length - 1) * 34;
    const titleSvg = titleLines.map((l, i) => `<text x="540" y="${startY + i * (titleSize + 14)}" text-anchor="middle" font-family="'Noto Kufi Arabic','Tajawal',Tahoma,sans-serif" font-size="${titleSize}" font-weight="800" fill="${s.text}" direction="rtl">${escapeHtml(l)}</text>`).join("");
    const subSvg = subLines.map((l, i) => `<text x="540" y="${760 + i * 42}" text-anchor="middle" font-family="'Tajawal','Segoe UI',Tahoma,sans-serif" font-size="32" font-weight="500" fill="${s.sub}" direction="rtl">${escapeHtml(l)}</text>`).join("");
    const ph = String(phone || "773201030").trim();
    return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${s.a}"/><stop offset="1" stop-color="${s.b}"/></linearGradient>
        <radialGradient id="glow" cx="50%" cy="28%" r="55%"><stop offset="0" stop-color="${s.accent}" stop-opacity=".26"/><stop offset="1" stop-color="${s.accent}" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="1080" height="1080" fill="url(#bg)"/>
      <rect width="1080" height="1080" fill="url(#glow)"/>
      <circle cx="540" cy="250" r="190" fill="none" stroke="${s.accent}" stroke-width="2" opacity=".55"/>
      <circle cx="540" cy="250" r="230" fill="none" stroke="${s.accent}" stroke-width="1" opacity=".28"/>
      <path d="M540 60 L560 120 L620 100 L580 148 L635 180 L572 176 L560 238 L540 184 L500 222 L516 164 L460 150 L514 128 L504 68 Z" fill="${s.accent}" opacity=".9"/>
      <text x="540" y="300" text-anchor="middle" font-family="'Segoe UI',Tahoma,sans-serif" font-size="30" font-weight="700" letter-spacing="6" fill="${s.accent}">CREATIVE MEDIA</text>
      <text x="540" y="342" text-anchor="middle" font-family="'Tajawal',Tahoma,sans-serif" font-size="22" fill="${s.sub}" direction="rtl">تصميم · إعلام · حلول إبداعية</text>
      ${titleSvg}
      ${subSvg}
      <rect x="380" y="920" width="320" height="66" rx="33" fill="${s.accent}"/>
      <text x="540" y="963" text-anchor="middle" font-family="'Tajawal',Tahoma,sans-serif" font-size="30" font-weight="700" fill="${s.a}" direction="ltr">${escapeHtml(ph.startsWith("0") ? ph : ph)}</text>
      <text x="540" y="1035" text-anchor="middle" font-family="'Tajawal',Tahoma,sans-serif" font-size="23" fill="${s.sub}" direction="rtl">للطلب والاستفسار عبر واتساب</text>
    </svg>`;
  }
  function setPosterPreview() {
    if (!els.posterPreview) return;
    const svg = posterSvg(els.posterTitle.value, els.posterSub.value, els.posterPhone.value, els.posterScheme.value);
    state.posterSvg = svg;
    els.posterPreview.innerHTML = svg;
  }
  function openImage(promptTitle) {
    if (promptTitle) { els.posterTitle.value = String(promptTitle).replace(/^(ولّد|صمم|اعمل|سوي|جهز)\s+(لي\s+)?(صورة|بوستر|تصميم|بوست)\s*/i, "").slice(0, 90); }
    if (!els.posterTitle.value) els.posterTitle.value = getClientProfile().name ? "عرض خاص من " + getClientProfile().name : "Creative Media";
    if (!els.posterPhone.value) els.posterPhone.value = "773201030";
    setPosterPreview();
    els.imageModal.classList.remove("hidden");
  }
  function closeImage() { els.imageModal.classList.add("hidden"); }
  function downloadPosterSvg() {
    downloadBlob(new Blob([state.posterSvg || ""], { type: "image/svg+xml;charset=utf-8" }), "creative-poster-" + Date.now() + ".svg");
    toast("تم تحميل البوستر SVG");
  }
  function downloadPosterPng() {
    const svg = state.posterSvg || "";
    if (!svg) return;
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas"); c.width = 1080; c.height = 1080;
      const ctx = c.getContext("2d"); ctx.drawImage(img, 0, 0, 1080, 1080);
      URL.revokeObjectURL(url);
      c.toBlob(b => { if (b) { downloadBlob(b, "creative-poster-" + Date.now() + ".png"); toast("تم تحميل البوستر PNG"); } else toast("تعذر إنشاء الصورة"); }, "image/png");
    };
    img.onerror = () => { URL.revokeObjectURL(url); toast("تعذر تحويل الصورة، حمّلها SVG"); };
    img.src = url;
  }
  function isPosterRequest(text) { return /^(ولّد|صمم|اعمل|سوي|جهز)\s+(لي\s+)?(صورة|بوستر|تصميم|بوست)/i.test(String(text || "").trim()); }
  async function sendPosterInChat(text) {
    if (state.busy) return;
    state.busy = true; els.sendBtn.disabled = true;
    try {
      hideWelcome(); addUserMessage(text, []); els.input.value = ""; autoResize();
      const staff = byId.design;
      state.typingStaff = staff.id; renderStaff();
      const bubbleEl = createAssistantMessage(staff);
      const msgId = "a-" + Date.now(); bubbleEl.dataset.msgId = msgId;
      const title = text.replace(/^(ولّد|صمم|اعمل|سوي|جهز)\s+(لي\s+)?(صورة|بوستر|تصميم|بوست)\s*/i, "").trim() || "Creative Media";
      const p = getClientProfile();
      const svg = posterSvg(title, p.name || "", p.phone || "773201030", "navy");
      state.posterSvg = svg;
      const bubble = bubbleEl.querySelector(".bubble");
      delete bubble.dataset.hasContent;
      bubble.innerHTML = `<div class="md"><p>جاهز! صممت لك بوستر <b>${escapeHtml(title)}</b> بهوية Creative Media، تقدر تنزّله PNG جاهز للنشر أو تعدّله من «ولّد صورة».</p></div><div class="poster-inline">${svg}</div><div class="poster-inline-actions"><button type="button" class="primary-btn" data-chat-png>تحميل PNG</button><button type="button" class="ghost-btn" data-chat-svg>تحميل SVG</button><button type="button" class="ghost-btn" data-chat-edit>تعديل التصميم</button></div>`;
      bubble.querySelector("[data-chat-png]").addEventListener("click", () => { state.posterSvg = svg; downloadPosterPng(); });
      bubble.querySelector("[data-chat-svg]").addEventListener("click", () => { state.posterSvg = svg; downloadPosterSvg(); });
      bubble.querySelector("[data-chat-edit]").addEventListener("click", () => openImage(title));
      finalizeAssistantMessage(bubbleEl, "بوستر جاهز: " + title + "\nصممه بالي — Creative Media", staff);
      wireAssistantActions(bubbleEl.querySelector(".msg-actions"), "بوستر جاهز: " + title, staff);
      wireRating(bubbleEl, staff);
      state.messages.push({ id: "u-" + Date.now(), role: "user", text, at: Date.now() });
      state.messages.push({ id: msgId, role: "assistant", text: "بوستر جاهز: " + title, staff: staff.id, rating: 0, at: Date.now() });
      saveJSON(MSG_STORE, state.messages); persistCurrentChat();
      saveClientProject();
      setStatus("review", true);
    } finally { state.busy = false; state.typingStaff = null; els.sendBtn.disabled = false; renderStaff(); els.input.focus(); }
  }

  function openQuick() {
    const p = getClientProfile();
    els.quickName.value = p.name || ""; els.quickPhone.value = p.phone || "";
    els.quickDetails.value = ""; els.quickModal.classList.remove("hidden"); els.quickName.focus();
  }
  function closeQuick() { els.quickModal.classList.add("hidden"); }
  function saveQuick() {
    const name = els.quickName.value.trim(), phone = els.quickPhone.value.trim(), service = els.quickService.value, details = els.quickDetails.value.trim();
    if (!name) { toast("اكتب اسم العميل أولاً"); return; }
    const p = getClientProfile();
    p.name = name; if (phone) p.phone = phone; if (details) p.notes = details;
    localStorage.setItem(CLIENT_STORE, JSON.stringify(p));
    touchLead();
    const tasks = getTasks();
    const d = new Date(Date.now() + 3 * 86400000); const pad = n => String(n).padStart(2, "0");
    const date = d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
    tasks.push({ id: "t-" + Date.now(), title: "متابعة عرض: " + name + " (" + service + ")", date, time: "10:00", note: details, done: false, notified: false, createdAt: Date.now() });
    saveTasks(tasks); renderTasks();
    closeQuick();
    const msg = `طلب سريع جديد\nالعميل: ${name}\nواتساب: ${phone || "غير مذكور"}\nالخدمة: ${service}\nالتفاصيل: ${details || "يرجى تجهيز العرض المناسب"}`;
    if (!getKey() && !hasDirectKey()) { els.input.value = msg; autoResize(); openSettings(); toast("أضف مفتاح تشغيل للوكلاء، والبيانات انحفظت"); return; }
    sendMessage(msg);
  }

  function widgetSnippet() {
    const base = location.href.split("#")[0].split("?")[0].replace(/index\.html$/, "");
    return `<script src="${base}widget.js" data-team-url="${base}" async></script>`;
  }
  function openWidget() {
    const base = location.href.split("#")[0].split("?")[0].replace(/index\.html$/, "");
    const code = widgetSnippet();
    els.widgetCode.value = code;
    els.widgetModal.classList.remove("hidden");
  }
  function closeWidget() { els.widgetModal.classList.add("hidden"); }

  const INVOICE_STORE = "cm_team_invoices";
  const ACCOUNTS_STORE = "cm_team_accounts";
  const MESSAGE_TEMPLATES = [
    { id: "welcome", name: "ترحيب بعميل جديد", text: "مرحباً {name} 👋\nنحن من فريق Creative Media للتصميم والإعلام والحلول الذكية.\nسعداء بتواصلكم معنا، جاهزين نسمع فكرتكم ونجهز لكم العرض المناسب." },
    { id: "quote", name: "عرض سعر", text: "مرحباً {name}،\nشكراً لثقتكم بـ Creative Media.\nنرفق لكم عرض السعر للخدمة المطلوبة، ويشمل:\n• \n• \nالمدة: \nالسعر: تبدأ من ... ريال\nالعرض ساري لمدة 7 أيام. جاهزين لأي استفسار." },
    { id: "follow", name: "متابعة عميل", text: "مرحباً {name}،\nحبيت أتابع معكم بخصوص طلبكم السابق. هل تحب نكمل الترتيبات أو نرسل لكم العرض من جديد؟\nنحن جاهزين لخدمتكم." },
    { id: "delay", name: "اعتذار عن تأخير", text: "مرحباً {name}،\nنعتذر عن التأخير في تسليم طلبكم، ونشكر تفهمكم. العمل حالياً في المرحلة الأخيرة وسيصلكم خلال أقرب وقت ممكن.\nشكراً لصبركم." }
  ];
  function getMessageTemplates() {
    const set = adminSettings();
    return Array.isArray(set.templates) && set.templates.length ? set.templates : MESSAGE_TEMPLATES;
  }
  function templateText(t) {
    const p = getClientProfile();
    return t.text.replace(/\{name\}/g, p.name || "عميلنا العزيز");
  }
  function openTemplates() {
    const tpls = getMessageTemplates();
    els.templatesList.innerHTML = tpls.map(t => `<div class="library-item" data-tpl="${t.id}">
      <div class="library-item-head"><span class="library-item-title">${escapeHtml(t.name)}</span></div>
      <div class="library-item-text">${escapeHtml(templateText(t)).slice(0, 260)}</div>
      <div class="library-item-actions">
        <button type="button" data-tpl-insert>إدراج في المحادثة</button>
        <button type="button" data-tpl-wa>إرسال واتساب</button>
        <button type="button" data-tpl-copy>نسخ</button>
      </div>
    </div>`).join("");
    els.templatesList.querySelectorAll("[data-tpl]").forEach(card => {
      const t = tpls.find(x => x.id === card.dataset.tpl);
      if (!t) return;
      card.querySelector("[data-tpl-insert]").addEventListener("click", () => { els.input.value = templateText(t); closeTemplates(); autoResize(); els.input.focus(); });
      card.querySelector("[data-tpl-wa]").addEventListener("click", () => { sendWhatsApp(templateText(t)); toast("فتحت واتساب بالرسالة جاهزة"); });
      card.querySelector("[data-tpl-copy]").addEventListener("click", async () => { await copyText(templateText(t)); toast("تم نسخ الرسالة"); });
    });
    els.templatesModal.classList.remove("hidden");
  }
  function closeTemplates() { els.templatesModal.classList.add("hidden"); }

  function openDocs() {
    const p = getClientProfile();
    els.docClient.value = p.name || "";
    els.docAmount.value = p.deal || "";
    els.docDetails.value = "";
    els.docsModal.classList.remove("hidden");
    els.docClient.focus();
  }
  function closeDocs() { els.docsModal.classList.add("hidden"); }
  function printDoc() {
    const type = els.docType.value;
    const client = els.docClient.value.trim() || "العميل";
    const amount = Number(els.docAmount.value || 0);
    const details = els.docDetails.value.trim();
    if (!details) { toast("اكتب تفاصيل البنود أولاً"); return; }
    const now = new Date();
    const num = "CM-" + now.getFullYear() + String(now.getMonth() + 1).padStart(2, "0") + String(now.getDate()).padStart(2, "0") + "-" + String(now.getHours()).padStart(2, "0") + String(now.getMinutes()).padStart(2, "0");
    const title = type === "invoice" ? "فاتورة" : "عقد / اتفاقية";
    const rows = details.split(/\n/).filter(x => x.trim()).map((l, i) => type === "invoice" ? `<tr><td>${i + 1}</td><td>${escapeHtml(l)}</td></tr>` : `<li>${escapeHtml(l)}</li>`).join("");
    const body = type === "invoice"
      ? `<table><thead><tr><th>#</th><th>البند</th></tr></thead><tbody>${rows}</tbody></table><div class="total">الإجمالي: ${amount ? amount.toLocaleString("ar-YE") + " ريال" : "حسب الاتفاق"}</div>`
      : `<ol>${rows}</ol><div class="total">قيمة الاتفاق: ${amount ? amount.toLocaleString("ar-YE") + " ريال" : "حسب الاتفاق"}</div>`;
    const w = window.open("", "_blank");
    if (!w) { toast("اسمح بالنوافذ المنبثقة للطباعة"); return; }
    w.document.write(`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${title} - ${escapeHtml(client)}</title><style>
      @page{size:A4;margin:18mm}body{font-family:'Tajawal','Segoe UI',Tahoma,sans-serif;color:#162335;line-height:1.9}
      header{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #b98a2e;padding-bottom:12px;margin-bottom:18px}
      header b{color:#12243b;font-size:20px}header span{color:#68717f;font-size:12px}
      h1{color:#12243b;font-size:24px;margin:0 0 12px}.meta{display:flex;justify-content:space-between;background:#fbf7ec;border:1px solid #eadfc8;border-radius:12px;padding:10px 14px;margin-bottom:16px;font-size:13px}
      table{border-collapse:collapse;width:100%;font-size:13px}th,td{border:1px solid #e8e1d5;padding:9px 10px;text-align:right}th{background:#f8f2e4}
      ol{padding-inline-start:20px}li{margin-bottom:8px}.total{margin-top:16px;font-size:16px;font-weight:700;color:#12243b;background:#f8f2e4;border-radius:12px;padding:12px 14px}
      footer{margin-top:34px;border-top:1px solid #e8e1d5;padding-top:12px;font-size:11.5px;color:#68717f;text-align:center}
      .sign{display:flex;justify-content:space-between;margin-top:46px;font-size:13px}.sign div{width:44%;border-top:1px solid #12243b;padding-top:8px;text-align:center}
    </style></head><body><header><b>Creative Media | كريتيف ميديا</b><span>تصميم · إعلام · حلول إبداعية</span></header>
      <h1>${title}</h1>
      <div class="meta"><span>رقم: ${num}</span><span>التاريخ: ${now.toLocaleDateString("ar-YE")}</span><span>العميل: ${escapeHtml(client)}</span></div>
      ${body}
      ${type === "contract" ? '<div class="sign"><div>توقيع العميل</div><div>عن Creative Media</div></div>' : ''}
      <footer>Creative Media · صنعاء شارع هايل · واتساب 773201030</footer></body></html>`);
    w.document.close(); w.focus();
    setTimeout(() => { try { w.print(); } catch {} }, 400);
    const invoices = readJSON(INVOICE_STORE, []) || [];
    invoices.unshift({ id: num, type, client, amount, details, at: Date.now() });
    saveJSON(INVOICE_STORE, invoices.slice(0, 200));
    closeDocs();
    toast("جاهز للطباعة أو الحفظ PDF");
  }
  function profitSection() {
    const invoices = readJSON(INVOICE_STORE, []) || [];
    const p = getClientProfile();
    const byClient = {};
    invoices.forEach(inv => { const k = inv.client || "بدون عميل"; if (!byClient[k]) byClient[k] = { invoiced: 0, paid: 0, deal: 0, n: 0 }; byClient[k].invoiced += Number(inv.amount || 0); byClient[k].n++; });
    if (p.name) { if (!byClient[p.name]) byClient[p.name] = { invoiced: 0, paid: 0, deal: 0, n: 0 }; byClient[p.name].deal = Number(p.deal || 0); byClient[p.name].paid = Number(p.paid || 0); }
    const rows = Object.entries(byClient).map(([name, v]) => {
      const total = v.deal || v.invoiced;
      const remaining = Math.max(0, total - v.paid);
      return { name, total, paid: v.paid, remaining, n: v.n };
    }).filter(x => x.total || x.paid || x.n);
    const totals = rows.reduce((a, r) => ({ total: a.total + r.total, paid: a.paid + r.paid, remaining: a.remaining + r.remaining }), { total: 0, paid: 0, remaining: 0 });
    if (!rows.length) return '<div class="library-empty">ما فيه فواتير أو اتفاقيات بعد. أنشئ فاتورة أو سجّل قيمة الاتفاق في ملف العميل.</div>';
    return `<table class="admin-table"><thead><tr><th>العميل</th><th>الاتفاق/الفواتير</th><th>المدفوع</th><th>المتبقي</th></tr></thead><tbody>${rows.map(r => `<tr><td>${escapeHtml(r.name)}</td><td>${r.total.toLocaleString("ar-YE")}</td><td>${r.paid.toLocaleString("ar-YE")}</td><td>${r.remaining.toLocaleString("ar-YE")}</td></tr>`).join("")}<tr><td><b>الإجمالي</b></td><td><b>${totals.total.toLocaleString("ar-YE")}</b></td><td><b>${totals.paid.toLocaleString("ar-YE")}</b></td><td><b>${totals.remaining.toLocaleString("ar-YE")}</b></td></tr></tbody></table>`;
  }

  const QUEUE_STORE = "cm_team_queue";
  function getQueue() { return readJSON(QUEUE_STORE, []) || []; }
  function saveQueue(q) { saveJSON(QUEUE_STORE, q.slice(0, 50)); }
  function queueMessage(text) {
    const q = getQueue(); q.push({ text, at: Date.now() }); saveQueue(q);
  }
  function updateNetBar() {
    if (!els.netBar) return;
    const q = getQueue();
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    const slow = conn && /(^|-)2g$/.test(conn.effectiveType || "");
    if (!navigator.onLine) {
      els.netBar.className = "net-bar offline";
      els.netBar.textContent = "أنت بدون إنترنت — التطبيق شغال من الكاش" + (q.length ? "، وعندك " + q.length + " رسالة بانتظار الإرسال." : "، وأي رسالة تكتبها تنحفظ وترسل أول ما يرجع الاتصال.");
      return;
    }
    if (q.length) {
      els.netBar.className = "net-bar";
      els.netBar.textContent = "عندك " + q.length + " رسالة بانتظار الإرسال — اضغط هنا أو انتظر قليلاً…";
      return;
    }
    if (slow) {
      els.netBar.className = "net-bar";
      els.netBar.textContent = "الاتصال بطيء حالياً — الردود قد تتأخر شوي، لا تقفل الصفحة.";
      return;
    }
    els.netBar.className = "net-bar hidden";
    els.netBar.textContent = "";
  }
  let flushingQueue = false;
  async function flushQueue() {
    if (flushingQueue || !navigator.onLine || state.busy) return;
    const q = getQueue();
    if (!q.length) { updateNetBar(); return; }
    if (!getKey() && !hasDirectKey()) { updateNetBar(); toast("عندك رسائل بانتظار الإرسال، أضف مفتاح تشغيل للوكلاء"); openSettings(); return; }
    flushingQueue = true;
    try {
      while (navigator.onLine) {
        const current = getQueue();
        if (!current.length) break;
        const item = current.shift();
        saveQueue(current);
        updateNetBar();
        await sendMessage(item.text);
        if (!getKey() && !hasDirectKey()) break;
      }
    } finally {
      flushingQueue = false;
      updateNetBar();
    }
  }

  function accountsKey() { const p = getClientProfile(); return ((p.phone || p.name || "default").trim()); }
  function getAllAccounts() { return readJSON(ACCOUNTS_STORE, {}) || {}; }
  function openAccounts() {
    const all = getAllAccounts(); const a = all[accountsKey()] || {};
    els.accWebsite.value = a.website || ""; els.accFacebook.value = a.facebook || ""; els.accInstagram.value = a.instagram || "";
    els.accTiktok.value = a.tiktok || ""; els.accTelegram.value = a.telegram || ""; els.accWhatsapp.value = a.whatsapp || ""; els.accNotes.value = a.notes || "";
    els.accountsModal.classList.remove("hidden");
  }
  function closeAccounts() { els.accountsModal.classList.add("hidden"); }
  function saveAccounts() {
    const all = getAllAccounts();
    all[accountsKey()] = { website: els.accWebsite.value.trim(), facebook: els.accFacebook.value.trim(), instagram: els.accInstagram.value.trim(), tiktok: els.accTiktok.value.trim(), telegram: els.accTelegram.value.trim(), whatsapp: els.accWhatsapp.value.trim(), notes: els.accNotes.value.trim(), updatedAt: Date.now() };
    saveJSON(ACCOUNTS_STORE, all); closeAccounts(); toast("تم حفظ حسابات العميل");
  }
  function accountsSection() {
    const all = getAllAccounts(); const entries = Object.entries(all); if (!entries.length) return '<div class="library-empty">ما فيه حسابات عملاء محفوظة بعد.</div>';
    return entries.map(([k, a]) => {
      const links = [["موقع", a.website], ["فيسبوك", a.facebook], ["إنستغرام", a.instagram], ["تيك توك", a.tiktok], ["تلغرام", a.telegram], ["واتساب", a.whatsapp]].filter(x => x[1]);
      return '<div class="task-item" style="margin-bottom:6px"><div class="task-body"><div class="task-title">' + escapeHtml(a.name || k) + '</div><div class="task-meta">' + (links.length ? links.map(x => '<span>' + escapeHtml(x[0]) + ': ' + escapeHtml(x[1]) + '</span>').join("") : '<span>لا روابط</span>') + '</div></div></div>';
    }).join("");
  }

  /* ---------- Access gate ---------- */
  const GATE_STORE = "cm_team_gate_ok";
  function initGate() {
    const gate = document.getElementById("gate");
    const form = document.getElementById("gateForm");
    const code = String(adminSettings().accessCode || CFG.accessCode || "").trim();
    if (!gate || !form || !code) { if (gate) gate.remove(); return; }
    if (localStorage.getItem(GATE_STORE) === "1") { gate.remove(); return; }
    document.body.classList.add("gated");
    gate.classList.add("show");
    const input = document.getElementById("gateInput");
    const err = document.getElementById("gateErr");
    const card = gate.querySelector(".gate-card");
    setTimeout(() => { try { input.focus(); } catch (e) {} }, 250);
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      if (String(input.value || "").trim() === code) {
        localStorage.setItem(GATE_STORE, "1");
        err.textContent = "";
        gate.classList.remove("show");
        document.body.classList.remove("gated");
        setTimeout(() => gate.remove(), 260);
      } else {
        err.textContent = "الكود غير صحيح، جرب مرة ثانية";
        input.value = "";
        if (card) { card.classList.add("shake"); setTimeout(() => card.classList.remove("shake"), 420); }
        try { input.focus(); } catch (e) {}
      }
    });
  }

  /* ---------- Event wiring ---------- */
  function applyIdentity() {
    const idn = adminSettings().identity || {};
    const t = String(idn.title || "").trim();
    const st = String(idn.subtitle || "").trim();
    const h1 = document.querySelector(".topbar-title h1");
    const sub = document.querySelector(".topbar-title p");
    if (h1 && t) h1.textContent = t;
    if (sub && st) sub.textContent = st;
    if (t) document.title = t;
  }
  function init() {
    applyIdentity();
    initGate();
    setupPWA();
    renderStaff();
    renderSuggestions();
    restoreHistory();
    resumePendingShip();
    checkClientResults();
    setInterval(checkClientResults, 30000);
    renderAttachments();
    renderStatus();
    setupVoice();
    els.statusChips.querySelectorAll("button").forEach(b => b.addEventListener("click", () => setStatus(b.dataset.status)));
    els.libraryBtn.addEventListener("click", openLibrary);
    els.libraryClose.addEventListener("click", closeLibrary);
    els.libraryModal.addEventListener("click", (e) => { if (e.target === els.libraryModal) closeLibrary(); });
    els.profileBtn.addEventListener("click", openClient);
    els.clientCancel.addEventListener("click", closeClient);
    els.clientSave.addEventListener("click", saveClient);
    els.clientModal.addEventListener("click", (e) => { if (e.target === els.clientModal) closeClient(); });

    // Tools strip and new modals
    if (els.chatsBtn) els.chatsBtn.addEventListener("click", openChats);
    if (els.chatsClose) els.chatsClose.addEventListener("click", closeChats);
    if (els.chatsModal) els.chatsModal.addEventListener("click", (e) => { if (e.target === els.chatsModal) closeChats(); });
    if (els.chatSearch) els.chatSearch.addEventListener("input", () => renderChatList(els.chatSearch.value));
    if (els.chatsNew) els.chatsNew.addEventListener("click", () => { closeChats(); startNewChat(); });
    if (els.calendarBtn) els.calendarBtn.addEventListener("click", openCalendar);
    if (els.calendarClose) els.calendarClose.addEventListener("click", closeCalendar);
    if (els.calendarModal) els.calendarModal.addEventListener("click", (e) => { if (e.target === els.calendarModal) closeCalendar(); });
    if (els.addTaskBtn) els.addTaskBtn.addEventListener("click", addTask);
    if (els.adminBtn) els.adminBtn.addEventListener("click", openAdmin);
    if (els.adminClose) els.adminClose.addEventListener("click", closeAdmin);
    if (els.adminModal) els.adminModal.addEventListener("click", (e) => { if (e.target === els.adminModal) closeAdmin(); });
    if (els.stripLibraryBtn) els.stripLibraryBtn.addEventListener("click", openLibrary);
    if (els.stripProfileBtn) els.stripProfileBtn.addEventListener("click", openClient);
    if (els.quickBtn) els.quickBtn.addEventListener("click", openQuick);
    if (els.quickClose) els.quickClose.addEventListener("click", closeQuick);
    if (els.quickSave) els.quickSave.addEventListener("click", saveQuick);
    if (els.quickModal) els.quickModal.addEventListener("click", (e) => { if (e.target === els.quickModal) closeQuick(); });
    if (els.imageBtn) els.imageBtn.addEventListener("click", () => openImage(""));
    if (els.imageClose) els.imageClose.addEventListener("click", closeImage);
    if (els.imageModal) els.imageModal.addEventListener("click", (e) => { if (e.target === els.imageModal) closeImage(); });
    if (els.posterGenerate) els.posterGenerate.addEventListener("click", setPosterPreview);
    if (els.posterDownloadPng) els.posterDownloadPng.addEventListener("click", downloadPosterPng);
    if (els.posterDownloadSvg) els.posterDownloadSvg.addEventListener("click", downloadPosterSvg);
    if (els.posterTitle) els.posterTitle.addEventListener("input", setPosterPreview);
    if (els.posterSub) els.posterSub.addEventListener("input", setPosterPreview);
    if (els.posterPhone) els.posterPhone.addEventListener("input", setPosterPreview);
    if (els.posterScheme) els.posterScheme.addEventListener("change", setPosterPreview);
    if (els.widgetBtn) els.widgetBtn.addEventListener("click", openWidget);
    if (els.widgetClose) els.widgetClose.addEventListener("click", closeWidget);
    if (els.widgetModal) els.widgetModal.addEventListener("click", (e) => { if (e.target === els.widgetModal) closeWidget(); });
    if (els.widgetCopy) els.widgetCopy.addEventListener("click", async () => { await copyText(els.widgetCode.value); toast("تم نسخ كود الودجت"); });
    if (els.templatesBtn) els.templatesBtn.addEventListener("click", openTemplates);
    if (els.templatesClose) els.templatesClose.addEventListener("click", closeTemplates);
    if (els.templatesModal) els.templatesModal.addEventListener("click", (e) => { if (e.target === els.templatesModal) closeTemplates(); });
    if (els.docsBtn) els.docsBtn.addEventListener("click", openDocs);
    if (els.docsClose) els.docsClose.addEventListener("click", closeDocs);
    if (els.docsPrint) els.docsPrint.addEventListener("click", printDoc);
    if (els.docsModal) els.docsModal.addEventListener("click", (e) => { if (e.target === els.docsModal) closeDocs(); });
    if (els.accountsClose) els.accountsClose.addEventListener("click", closeAccounts);
    if (els.accountsSave) els.accountsSave.addEventListener("click", saveAccounts);
    if (els.accountsModal) els.accountsModal.addEventListener("click", (e) => { if (e.target === els.accountsModal) closeAccounts(); });

    // Bottom navigation
    const bnChat = $("#bnChat"), bnLibrary = $("#bnLibrary"), bnStaff = $("#bnStaff"), bnTasks = $("#bnTasks"), bnAdmin = $("#bnAdmin"), bnMore = $("#bnMore"), moreSheet = $("#moreSheet"), moreClose = $("#moreClose");
    const setBn = (id) => document.querySelectorAll(".bn-item").forEach(b => b.classList.toggle("active", b.id === id));
    if (bnChat) bnChat.addEventListener("click", () => { setBn("bnChat"); ["chatsModal","libraryModal","staffModal","calendarModal","adminModal","clientModal","settingsModal","quickModal","imageModal","templatesModal","docsModal","widgetModal"].forEach(m => { const el = document.getElementById(m); if (el) el.classList.add("hidden"); }); if (moreSheet) moreSheet.classList.add("hidden"); els.input.focus(); });
    if (bnStaff) bnStaff.addEventListener("click", () => { setBn("bnStaff"); openStaffSheet(); });
    if (els.staffClose) els.staffClose.addEventListener("click", () => { closeStaffSheet(); setBn("bnChat"); if (els.input) els.input.focus(); });
    if (els.staffModal) els.staffModal.addEventListener("click", (e) => { if (e.target === els.staffModal) { closeStaffSheet(); setBn("bnChat"); } });
    if (document.body.classList.contains("client-mode")) { setBn("bnChat"); ["chatsModal","libraryModal","staffModal","calendarModal","adminModal","clientModal","settingsModal","quickModal","imageModal","templatesModal","docsModal","widgetModal"].forEach(m => { const el = document.getElementById(m); if (el) el.classList.add("hidden"); }); }
    if (bnLibrary) bnLibrary.addEventListener("click", () => { setBn("bnLibrary"); if (els.staffModal) els.staffModal.classList.add("hidden"); openLibrary(); });
    if (bnTasks) bnTasks.addEventListener("click", () => { setBn("bnTasks"); openCalendar(); });
    if (bnAdmin) bnAdmin.addEventListener("click", () => { setBn("bnAdmin"); openAdmin(); });
    if (bnMore) bnMore.addEventListener("click", () => { setBn("bnMore"); if (moreSheet) moreSheet.classList.toggle("hidden"); });
    if (moreClose) moreClose.addEventListener("click", () => { moreSheet.classList.add("hidden"); setBn("bnChat"); });
    if (moreSheet) {
      moreSheet.addEventListener("click", (e) => { if (e.target === moreSheet) { moreSheet.classList.add("hidden"); setBn("bnChat"); } });
      moreSheet.querySelectorAll("[data-more]").forEach(b => b.addEventListener("click", () => {
        const act = b.dataset.more; moreSheet.classList.add("hidden"); setBn("bnChat");
        if (act === "chats") openChats();
        else if (act === "quick") openQuick();
        else if (act === "image") openImage("");
        else if (act === "templates") openTemplates();
        else if (act === "docs") openDocs();
        else if (act === "profile") openClient();
        else if (act === "widget") openWidget();
        else if (act === "accounts") openAccounts();
        else if (act === "settings") openSettings();
      }));
    }

    // Widget mode hides sidebar for embed
    if (/[?&]widget=1/.test(location.search)) document.body.classList.add("widget-mode");

    // Network status and offline queue
    window.addEventListener("online", () => { updateNetBar(); flushQueue(); });
    window.addEventListener("offline", updateNetBar);
    if (els.netBar) els.netBar.addEventListener("click", () => { if (navigator.onLine) flushQueue(); });
    updateNetBar();
    flushQueue();

    // Reminders and weekly report checks
    checkFollowUps(); checkWeeklyReport();
    setInterval(() => { checkTaskReminders(); checkFollowUps(); checkWeeklyReport(); }, 30000);
    if (els.taskDate) els.taskDate.value = new Date().toISOString().slice(0, 10);

    els.input.addEventListener("input", autoResize);
    els.input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey && window.innerWidth > 720) {
        e.preventDefault();
        sendMessage(els.input.value);
      }
    });
    els.composer.addEventListener("submit", (e) => {
      e.preventDefault();
      sendMessage(els.input.value);
    });

    els.newChatBtn.addEventListener("click", startNewChat);
    if (els.directBack) els.directBack.addEventListener("click", () => {
      state.activeDirect = null;
      els.input.placeholder = "اكتب طلبك…";
      updateDirectUI();
      renderStaff();
      els.input.focus();
    });

    els.settingsBtn.addEventListener("click", openSettings);
    els.settingsCancel.addEventListener("click", closeSettings);
    els.settingsModal.addEventListener("click", (e) => { if (e.target === els.settingsModal) closeSettings(); });
    els.settingsSave.addEventListener("click", () => {
      const val = els.apiKeyInput.value.trim();
      if (!val) { toast("ألصق مفتاح API أولاً"); return; }
      localStorage.setItem(KEY_STORE, val);
      closeSettings();
      toast("تم حفظ المفتاح");
    });

    els.attachBtn.addEventListener("click", () => {
      if (!getKey() && !hasDirectKey()) { openSettings(); toast("أضف مفتاح تشغيل للوكلاء"); return; }
      els.fileInput.click();
    });
    if (els.pasteBtn) els.pasteBtn.addEventListener("click", async () => {
      try {
        const txt = await navigator.clipboard.readText();
        if (!txt) { toast("الحافظة فارغة"); return; }
        const start = typeof els.input.selectionStart === "number" ? els.input.selectionStart : els.input.value.length;
        const end = typeof els.input.selectionEnd === "number" ? els.input.selectionEnd : start;
        els.input.value = els.input.value.slice(0, start) + txt + els.input.value.slice(end);
        autoResize(); els.input.focus();
        toast("تم اللصق");
      } catch { toast("المتصفح منع القراءة من الحافظة، اضغط مطولاً في الحقل واختر لصق"); }
    });
    els.fileInput.addEventListener("change", async () => {
      const files = Array.from(els.fileInput.files || []);
      els.fileInput.value = "";
      for (const f of files) {
        if (state.attachments.length >= 3) { toast("الحد الأقصى 3 ملفات"); break; }
        try {
          toast(`جاري رفع ${f.name}…`);
          const uploaded = await uploadFile(f);
          state.attachments.push(uploaded);
          renderAttachments();
          toast(`تم إرفاق ${f.name}`);
        } catch (err) {
          toast(friendlyError(err.message || "فشل رفع الملف"));
        }
      }
    });

    // Close direct mode with Escape in input
    els.input.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && state.activeDirect) {
        state.activeDirect = null;
        els.input.placeholder = "اكتب طلبك…";
        updateDirectUI();
        renderStaff();
      }
    });
  }

  function getSuggestions() {
    const set = adminSettings();
    return Array.isArray(set.suggestions) && set.suggestions.length ? set.suggestions : SUGGESTIONS;
  }
  function renderSuggestions() {
    const list = getSuggestions();
    els.suggestions.innerHTML = list.map(q =>
      `<button type="button" class="suggestion"><span>${escapeHtml(q)}</span></button>`
    ).join("");
    els.suggestions.querySelectorAll("button").forEach((btn, i) => {
      btn.addEventListener("click", () => {
        const text = list[i];
        if (!getKey() && !hasDirectKey()) { openSettings(); toast("أضف مفتاح تشغيل للوكلاء"); return; }
        els.input.value = text;
        autoResize();
        sendMessage(text);
      });
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
els.input.value.length;
        const end = typeof els.input.selectionEnd === "number" ? els.input.selectionEnd : start;
        els.input.value = els.input.value.slice(0, start) + txt + els.input.value.slice(end);
        autoResize(); els.input.focus();
        toast("تم اللصق");
      } catch { toast("المتصفح منع القراءة من الحافظة، اضغط مطولاً في الحقل واختر لصق"); }
    });
    els.fileInput.addEventListener("change", async () => {
      const files = Array.from(els.fileInput.files || []);
      els.fileInput.value = "";
      for (const f of files) {
        if (state.attachments.length >= 3) { toast("الحد الأقصى 3 ملفات"); break; }
        try {
          toast(`جاري رفع ${f.name}…`);
          const uploaded = await uploadFile(f);
          state.attachments.push(uploaded);
          renderAttachments();
          toast(`تم إرفاق ${f.name}`);
        } catch (err) {
          toast(friendlyError(err.message || "فشل رفع الملف"));
        }
      }
    });

    // Close direct mode with Escape in input
    els.input.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && state.activeDirect) {
        state.activeDirect = null;
        els.input.placeholder = "اكتب طلبك…";
        updateDirectUI();
        renderStaff();
      }
    });
  }

  function getSuggestions() {
    const set = adminSettings();
    return Array.isArray(set.suggestions) && set.suggestions.length ? set.suggestions : SUGGESTIONS;
  }
  function renderSuggestions() {
    const list = getSuggestions();
    els.suggestions.innerHTML = list.map(q =>
      `<button type="button" class="suggestion"><span>${escapeHtml(q)}</span></button>`
    ).join("");
    els.suggestions.querySelectorAll("button").forEach((btn, i) => {
      btn.addEventListener("click", () => {
        const text = list[i];
        if (!getKey() && !hasDirectKey()) { openSettings(); toast("أضف مفتاح تشغيل للوكلاء"); return; }
        els.input.value = text;
        autoResize();
        sendMessage(text);
      });
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
