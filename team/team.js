(() => {
  "use strict";

  const CFG = window.TEAM_CONFIG || {};
  const API_BASE = (CFG.apiBase || "https://api.dify.ai/v1").replace(/\/+$/, "");
  const KEY_STORE = "cm_dify_api_key";
  const CONV_STORE = "cm_team_conversation_id";
  const MSG_STORE = "cm_team_messages";
  const USER_STORE = "cm_team_user_id";
  const LIB_STORE = "cm_team_library";
  const STATUS_STORE = "cm_team_status";
  const CLIENT_STORE = "cm_team_client";

  const STAFF = [
    { id: "strategy", name: "سالم العزي", role: "المدير الإبداعي للاستراتيجية وخدمة العملاء", short: "الاستراتيجية وخدمة العملاء", initial: "س", color: "linear-gradient(135deg,#12243b,#2f527c)", photo: "avatars/salim.jpg", direct: true },
    { id: "content", name: "هدى الشامي", role: "كاتبة المحتوى والإعلانات", short: "كتابة المحتوى والإعلانات", initial: "ه", color: "linear-gradient(135deg,#8b4a5c,#c07f8f)", photo: "avatars/huda.jpg", direct: true },
    { id: "design", name: "ياسر المقطري", role: "مصمم البوسترات والفيديو", short: "تصميم البوسترات والفيديو", initial: "ي", color: "linear-gradient(135deg,#b98a2e,#d6a84a)", photo: "avatars/yasser.jpg", direct: true },
    { id: "publish", name: "منى الحكيمي", role: "مسؤولة النشر على المنصات", short: "نشر المحتوى على المنصات", initial: "م", color: "linear-gradient(135deg,#305c63,#57949d)", photo: "avatars/mona.jpg", direct: true },
    { id: "tech", name: "فؤاد الحداد", role: "مطوّر التطبيقات والأنظمة", short: "برمجة التطبيقات والأنظمة", initial: "ف", color: "linear-gradient(135deg,#28457a,#5379bc)", photo: "avatars/fouad.jpg", direct: true },
    { id: "internal", name: "نجيب الشيباني", role: "المساعد الداخلي للفريق", short: "المساعد الداخلي للفريق", initial: "ن", color: "linear-gradient(135deg,#46613f,#7c9c70)", photo: "avatars/najib.jpg", direct: true },
    { id: "review", name: "طارق الجعدي", role: "المدير العام", short: "المدير العام", initial: "ط", color: "linear-gradient(135deg,#3b2f2a,#7b6553)", photo: "avatars/tareq.jpg", direct: false },
    { id: "intake", name: "ريم الصبري", role: "موظفة الاستقبال والاستمارة", short: "الاستقبال والاستمارة", initial: "ر", color: "linear-gradient(135deg,#4e6b86,#91acc2)", photo: "avatars/reem.jpg", direct: false },
    { id: "ship", name: "Ship", role: "تنفيذ الطلبات", short: "تنفيذ الطلبات عبر Ship", initial: "S", color: "linear-gradient(135deg,#12243b,#b98a2e)", photo: "../assets/logo-mark.png", direct: true }
  ];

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
    suggestions: $("#suggestions"),
    composer: $("#composer"),
    input: $("#input"),
    sendBtn: $("#sendBtn"),
    attachBtn: $("#attachBtn"),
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
    clientNotes: $("#clientNotes"),
    clientCancel: $("#clientCancel"),
    clientSave: $("#clientSave"),
    statusChips: $("#statusChips"),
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
    voiceAsked: false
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
        <img src="${escapeHtml(staff.photo)}" alt="${escapeHtml(staff.name)}" loading="lazy" onerror="this.remove()">
      </span>`;
    }
    return `<span class="${cls}" style="background:${staff.color}">${escapeHtml(staff.initial)}</span>`;
  }

  function renderStaff() {
    els.staffList.innerHTML = STAFF.map(s => {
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
      els.input.placeholder = "تحدث إلى فريق عمل Creative Media";
      toast("رجعت المحادثة للفريق كامل");
    } else {
      state.activeDirect = id;
      els.input.placeholder = `تحدث مع ${staff.name}`;
      toast(`المحادثة الآن مباشرة مع ${staff.name}`);
    }
    updateDirectUI();
    renderStaff();
    els.input.focus();
  }

  function updateDirectUI() {
    const s = state.activeDirect ? byId[state.activeDirect] : null;
    els.composer.classList.toggle("direct-mode", !!s);
    renderAttachments();
  }

  function renderAttachments() {
    const chunks = [];
    if (state.activeDirect && byId[state.activeDirect]) {
      const s = byId[state.activeDirect];
      chunks.push(`<span class="attachment-chip direct-chip" style="border-color:${s.id === "design" ? "#d6a84a" : "var(--line)"}">
        <span class="tiny-avatar" style="background:${s.color}">${escapeHtml(s.initial)}</span>
        <span>محادثة مباشرة مع <b>${escapeHtml(s.name)}</b></span>
        <button type="button" id="clearDirect" title="العودة للفريق">×</button>
      </span>`);
    }
    state.attachments.forEach(a => {
      chunks.push(`<span class="attachment-chip">
        <span class="clip-dot"></span>
        <span>${escapeHtml(a.name)}</span>
        <button type="button" data-remove-file="${a.id}" title="إزالة">×</button>
      </span>`);
    });
    els.attachments.innerHTML = chunks.join("");
    const clear = $("#clearDirect");
    if (clear) clear.addEventListener("click", () => {
      state.activeDirect = null;
      els.input.placeholder = "تحدث إلى فريق عمل Creative Media";
      updateDirectUI();
      renderStaff();
    });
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
      notes: els.clientNotes.value.trim()
    };
    localStorage.setItem(CLIENT_STORE, JSON.stringify(p));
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
      <button type="button" class="msg-action" data-download>تحميل ملف</button>`;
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
  }

  function finalizeAssistantMessage(el, rawText, staff) {
    const bubble = el.querySelector(".bubble");
    delete bubble.dataset.hasContent;
    bubble.innerHTML = `<div class="md">${renderMarkdown(rawText)}</div>`;
    enhanceMarkdown(bubble, rawText);
    wireAssistantActions(el.querySelector(".msg-actions"), rawText, staff);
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
    el.innerHTML = `
      ${avatarHTML(staff, "assistant-avatar")}
      <div class="msg-col">
        <div class="msg-name"><b>${escapeHtml(staff.name)}</b><span>${escapeHtml(staff.role)}</span></div>
        <div class="bubble"><div class="md">${renderMarkdown(msg.text)}</div></div>
        <div class="msg-actions" style="display:flex"></div>
      </div>`;
    enhanceMarkdown(el.querySelector(".bubble"), msg.text);
    wireAssistantActions(el.querySelector(".msg-actions"), msg.text, staff);
    inner.appendChild(el);
  }

  function restoreHistory() {
    if (!state.messages.length) return;
    hideWelcome();
    const inner = getMessagesInner();
    inner.innerHTML = "";
    state.messages.forEach(m => {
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
    try {
      res = await fetch(`${API_BASE}/chat-messages`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${key}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });
    } catch (e) {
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

  /* ---------- Send flow ---------- */
  async function sendMessage(text) {
    text = (text || "").trim();
    if (!text || state.busy) return;
    const key = getKey();
    if (!key) {
      openSettings();
      toast("أضف مفتاح Dify API لتشغيل المحادثة");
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
    scrollBottom();

    try {
      const result = await streamChat({ query, files, bubbleEl, directStaff });
      state.messages.push({ role: "user", text: displayText });
      state.messages.push({ role: "assistant", text: result.text, staff: result.staff });
      if (state.messages.length > 60) state.messages = state.messages.slice(-60);
      saveJSON(MSG_STORE, state.messages);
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

  /* ---------- Event wiring ---------- */
  function init() {
    setupPWA();
    renderStaff();
    renderSuggestions();
    restoreHistory();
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

    els.newChatBtn.addEventListener("click", () => {
      if (state.busy) { toast("انتظر انتهاء الرد الحالي"); return; }
      state.conversationId = "";
      state.messages = [];
      state.attachments = [];
      state.activeDirect = null;
      localStorage.removeItem(CONV_STORE);
      localStorage.removeItem(MSG_STORE);
      els.input.placeholder = "تحدث إلى فريق عمل Creative Media";
      const oldInner = els.messages.querySelector(".messages-inner");
      if (oldInner) oldInner.innerHTML = "";
      showWelcome();
      updateDirectUI();
      renderStaff();
      autoResize();
      els.input.focus();
      setStatus("working", true);
      toast("بدأت محادثة جديدة");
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
      if (!getKey()) { openSettings(); toast("أضف مفتاح Dify API أولاً"); return; }
      els.fileInput.click();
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
        els.input.placeholder = "تحدث إلى فريق عمل Creative Media";
        updateDirectUI();
        renderStaff();
      }
    });
  }

  function renderSuggestions() {
    els.suggestions.innerHTML = SUGGESTIONS.map(q =>
      `<button type="button" class="suggestion"><span>${escapeHtml(q)}</span></button>`
    ).join("");
    els.suggestions.querySelectorAll("button").forEach((btn, i) => {
      btn.addEventListener("click", () => {
        const text = SUGGESTIONS[i];
        if (!getKey()) { openSettings(); toast("أضف مفتاح Dify API لتشغيل المحادثة"); return; }
        els.input.value = text;
        autoResize();
        sendMessage(text);
      });
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
