(() => {
  "use strict";

  const CFG = window.TEAM_CONFIG || {};
  const API_BASE = (CFG.apiBase || "https://api.dify.ai/v1").replace(/\/+$/, "");
  const SHIP_HOOK_URL = "https://tareq.ship.space/hooks/17fc2c47-82ae-4d55-9f8a-41006f9c762a/UEjHBWzVyDPhwsMPI9z1TRXokvP1yerz97tu56SwbjI";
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
    { id: "design", name: "ياسر المقطري", role: "مصمم البوسترات والفيديو", short: "تصميم البوسترات والفيديو", initial: "ي", color: "linear-gradient(135deg,#b98a2e,#d6a84a)", photo: "avatars/yasser.jpg", direct: true },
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
      const merged = { ...d, ...o, id: d.id, color: o.color || d.color, initial: o.initial || String(o.name || d.name).trim().charAt(0) || d.initial, direct: o.direct !== false, hidden: !!o.hidden };
      return merged;
    });
  })();

  const byId = Object.fromEntries(STAFF.map(s => [s.id, s]));
  const SUGGESTIONS = [
    "جهّز حملة إعلانية كاملة لمطعم صغير في صنعاء",
    "اكتب خطة محتوى شهرية و5 منشورات جاهزة لمتجر ملابس",
    "صمّم بوستر إعلان وسكربت فيديو 30 ثانية لمناسباتك",
    "جهّز جدول نشر أسبوعي لإنستغرام وفيسبوك بصياغات جاهزة",
    "أبي تطبيق جوال لمدرستنا: وش الشاشات والمميزات؟",
    "عندي شكوى من عميل متأخر الطلب، جهّز لي رد",
    "رتّب لي مهام اليوم ومتابعة عملاء كريتيف ميديا",
    "نفّذ عبر Ship: ولّد بوستر لحملة خصومات العيد"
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
  function sendWhatsApp(text) {
    const p = getClientProfile();
    const phone = String(p.phone || "").replace(/[^0-9]/g, "");
    const url = "https://wa.me/" + phone + "?text=" + encodeURIComponent(plainForWhatsApp(text));
    window.open(url, "_blank", "noopener");
  }

  function autoSaveLibrary(text, staff) {
    if (!text || !text.trim()) return;
    const lib = readJSON(LIB_STORE, []);
    const clean = String(text).replace(/[#*`>_]/g, "").trim();
    const title = (clean.split("\n").find(l => l.trim()) || "رد").trim().slice(0, 70);
    lib.unshift({ id: "l-" + Date.now(), title, text, staff: staff ? staff.name : "الفريق", staffId: staff ? staff.id : "", at: Date.now() });
    if (lib.length > 40) lib.length = 40;
    saveJSON(LIB_STORE, lib);
  }
  function renderLibrary() {
    const lib = readJSON(LIB_STORE, []);
    if (!lib.length) {
      els.libraryList.innerHTML = `<div class="library-empty">ما فيه ملفات محفوظة بعد. أول ما يرد الفريق على طلبك يُحفظ الرد هنا تلقائياً.</div>`;
      return;
    }
    els.libraryList.innerHTML = lib.map(item => {
      const d = new Date(item.at || Date.now());
      const date = d.toLocaleDateString("ar-YE", { day: "numeric", month: "short" });
      return `<div class="library-item" data-id="${escapeHtml(item.id)}">
        <div class="library-item-head">
          <span class="library-item-title">${escapeHtml(item.title || "رد")}</span>
          <span class="library-item-meta">${escapeHtml(item.staff || "الفريق")} · ${escapeHtml(date)}</span>
        </div>
        <div class="library-item-text">${escapeHtml(String(item.text || "").slice(0, 260))}</div>
        <div class="library-item-actions">
          <button type="button" data-lib-copy>نسخ</button>
          <button type="button" data-lib-wa>أرسل للعميل</button>
          <button type="button" data-lib-download>تحميل</button>
          <button type="button" class="danger" data-lib-delete>حذف</button>
        </div>
      </div>`;
    }).join("");
    els.libraryList.querySelectorAll(".library-item").forEach(card => {
      const item = lib.find(x => x.id === card.dataset.id);
      if (!item) return;
      card.querySelector("[data-lib-copy]").addEventListener("click", async () => { await copyText(item.text); toast("تم نسخ الرد"); });
      card.querySelector("[data-lib-wa]").addEventListener("click", () => { sendWhatsApp(item.text); toast("فتحت واتساب بالرد جاهز"); });
      card.querySelector("[data-lib-download]").addEventListener("click", () => { downloadText(item.text, `creative-media-${item.staffId || "reply"}-${new Date().toISOString().slice(0,10)}.md`); });
      card.querySelector("[data-lib-delete]").addEventListener("click", () => {
        saveJSON(LIB_STORE, lib.filter(x => x.id !== item.id));
        renderLibrary();
        toast("تم حذف الملف من المكتبة");
      });
    });
  }
  function openLibrary() { renderLibrary(); els.libraryModal.classList.remove("hidden"); }
  function closeLibrary() { els.libraryModal.classList.add("hidden"); }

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
      <div class="task-body"><div class="task-title">${escapeHtml(t.title)}</div><div class="task-meta"><span>📅 ${escapeHtml(t.date || "")}${t.time ? " · " + escapeHtml(t.time) : ""}</span>${t.assignee && byId[t.assignee] ? "<span>👤 " + escapeHtml(byId[t.assignee].name) + "</span>" : ""}${t.note ? "<span>" + escapeHtml(t.note) + "</span>" : ""}</div></div>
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

  function wireAssistantActions(actions, rawText, staff) {
    if (!actions) return;
    actions.style.display = "flex";
    actions.innerHTML = `
      <button type="button" class="msg-action" data-copy>نسخ الرد</button>
      <button type="button" class="msg-action" data-whatsapp>أرسل للعميل</button>
      <button type="button" class="msg-action" data-speak>استمع للرد</button>
      <button type="button" class="msg-action" data-download>تحميل ملف</button>
      <button type="button" class="msg-action" data-pdf>PDF</button>
      <button type="button" class="msg-action" data-word>تحويل Word</button>
      <button type="button" class="msg-action" data-copy-sel>نسخ المحدد</button>
      <button type="button" class="msg-action" data-approve>رابط الموافقة</button>`;
    actions.querySelector("[data-copy]").addEventListener("click", async () => {
      await copyText(rawText);
      toast("تم نسخ الرد");
    });
    actions.querySelector("[data-whatsapp]").addEventListener("click", () => {
      sendWhatsApp(rawText);
      toast("فتحت واتساب بالرد جاهز");
    });
    actions.querySelector("[data-speak]").addEventListener("click", () => speakText(rawText));
    actions.querySelector("[data-download]").addEventListener("click", () => {
      const date = new Date().toISOString().slice(0, 10);
      downloadText(rawText, `creative-media-${staff ? staff.id : "reply"}-${date}.md`);
      toast("تم تحميل الرد");
    });
    actions.querySelector("[data-pdf]").addEventListener("click", () => exportPDF(rawText, staff));
    actions.querySelector("[data-word]").addEventListener("click", () => downloadWord(rawText, staff));
    actions.querySelector("[data-copy-sel]").addEventListener("click", async () => {
      const sel = window.getSelection ? window.getSelection().toString().trim() : "";
      if (!sel) { toast("ظلّل جزءاً من النص أولاً ثم اضغط نسخ المحدد"); return; }
      await copyText(sel);
      toast("تم نسخ النص المحدد");
    });
    actions.querySelector("[data-approve]").addEventListener("click", () => {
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
    autoSaveLibrary(rawText, staff);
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
  function getGroqKey() { return (localStorage.getItem("cm_groq_key") || ((CFG.groqKey || "") + "")).trim(); }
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
        if (text.trim()) retu