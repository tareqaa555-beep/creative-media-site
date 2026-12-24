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
    { id: "strategy", name: "سالم العزي", role: "المدير الإبداعي للاستراتيجية وخدمة العملاء", short: "الاستراتيجية وخدمة العملاء", color: "linear-gradient(135deg,#12243b,#2f527c)", photo: "avatars/salim.jpg" },
    { id: "content", name: "هدى الشامي", role: "كاتبة المحتوى والإعلانات", short: "كتابة المحتوى والإعلانات", color: "linear-gradient(135deg,#8b4a5c,#c07f8f)", photo: "avatars/huda.jpg" },
    { id: "design", name: "ياسر المقطري", role: "مصمم البوسترات والفيديو", short: "تصميم البوسترات والفيديو", color: "linear-gradient(135deg,#b98a2e,#d6a84a)", photo: "avatars/yasser.jpg" },
    { id: "publish", name: "منى الحكيمي", role: "مسؤولة النشر على المنصات", short: "نشر المحتوى على المنصات", color: "linear-gradient(135deg,#305c63,#57949d)", photo: "avatars/mona.jpg" },
    { id: "tech", name: "فؤاد الحداد", role: "مطوّر التطبيقات والأنظمة", short: "برمجة التطبيقات والأنظمة", color: "linear-gradient(135deg,#28457a,#5379bc)", photo: "avatars/fouad.jpg" },
    { id: "internal", name: "نجيب الشيباني", role: "المساعد الداخلي للفريق", short: "المساعد الداخلي للفريق", color: "linear-gradient(135deg,#46613f,#7c9c70)", photo: "avatars/najib.jpg" },
    { id: "hyv", name: "انتصار معياد", role: "السكرتير التنفيذي", short: "السكرتير التنفيذي", color: "linear-gradient(135deg,#b98a2e,#6b4f1d)", photo: "" },
    { id: "review", name: "طارق الجعدي", role: "المدير العام", short: "المدير العام", color: "linear-gradient(135deg,#3b2f2a,#7b6553)", photo: "avatars/tareq.jpg" },
    { id: "intake", name: "ريم الصبري", role: "موظفة الاستقبال والاستمارة", short: "الاستقبال والاستمارة", color: "linear-gradient(135deg,#4e6b86,#91acc2)", photo: "avatars/reem.jpg" },
    { id: "ship", name: "بشير العمراني", role: "تنفيذ الطلبات", short: "تنفيذ الطلبات", color: "linear-gradient(135deg,#12243b,#b98a2e)", photo: "../assets/logo-mark.png" }
  ];
  const DEFAULT_TEMPLATES = [
    { id: "welcome", name: "ترحيب بعميل جديد", text: "مرحباً {name} 👋\nنحن من فريق Creative Media للتصميم والإعلام والحلول الذكية.\nسعداء بتواصلكم معنا، جاهزين نسمع فكرتكم ونجهز لكم العرض المناسب." },
    { id: "quote", name: "عرض سعر", text: "مرحباً {name}،\nشكراً لثقتكم بـ Creative Media.\nنرفق لكم عرض السعر للخدمة المطلوبة، ويشمل:\n• \n• \nالمدة: \nالسعر: تبدأ من ... ريال\nالعرض ساري لمدة 7 أيام. جاهزين لأي استفسار." },
    { id: "follow", name: "متابعة عميل", text: "مرحباً {name}،\nحبيت أتابع معكم بخصوص طلبكم السابق. هل تحب نكمل الترتيبات أو نرسل لكم العرض من جديد؟\nنحن جاهزين لخدمتكم." },
    { id: "delay", name: "اعتذار عن تأخير", text: "مرحباً {name}،\nنعتذر عن التأخير في تسليم طلبكم، ونشكر تفهمكم. العمل حالياً في المرحلة الأخيرة وسيصلكم خلال أقرب وقت ممكن.\nشكراً لصبركم." }
  ];
  const DEFAULT_SUGGESTIONS = [
    "جهّز حملة إعلانية كاملة لمطعم صغير في صنعاء",
    "اكتب خطة محتوى شهرية و5 منشورات جاهزة لمتجر ملابس",
    "صمّم بوستر إعلان وسكربت فيديو 30 ثانية لمناسباتك",
    "جهّز جدول نشر أسبوعي لإنستغرام وفيسبوك بصياغات جاهزة",
    "أبي تطبيق جوال لمدرستنا: وش الشاشات والمميزات؟",
    "عندي شكوى من عميل متأخر الطلب، جهّز لي رد",
    "رتّب لي مهام اليوم ومتابعة عملاء كريتيف ميديا",
    "نفّذ عبر Ship: ولّد بوستر لحملة خصومات العيد"
  ];
  const ADMIN_CODE_KEY = "cm_team_admin_code";
  const ADMIN_OK_KEY = "cm_team_admin_ok";
  const SETTINGS_KEY = "cm_team_settings";

  function getSettings() { return read(SETTINGS_KEY, {}) || {}; }
  function saveSettings(s) { write(SETTINGS_KEY, s); }
  function getStaff() {
    const saved = read("cm_team_staff", null);
    if (!Array.isArray(saved) || !saved.length) return STAFF_DEFAULT.map(s => ({ ...s, direct: true, hidden: false }));
    return STAFF_DEFAULT.map(d => {
      const o = saved.find(x => x && x.id === d.id) || {};
      return { ...d, ...o, id: d.id, color: d.color, initial: String(o.name || d.name).trim().charAt(0) || d.name.charAt(0), direct: o.direct !== false, hidden: !!o.hidden };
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
      if (write("cm_team_staff", all)) { toast("حفظت بيانات " + (val("name") || "")); render("staff"); }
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
    const chats = (read("cm_team_chats", []) || []).slice().sort((a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0));
    const lib = (read("cm_team_library", []) || []).slice().reverse();
    const ratings = read("cm_team_ratings", []) || [];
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
          <button type="button" class="btn danger sm" data-del-chat="${esc(c.id)}">حذف</button>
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
    const chats = read("cm_team_chats", []) || [];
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
      write("cm_team_chats", chats.filter(c => c.id !== b.dataset.delChat));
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
        <small>${esc(t.date || "")}${t.time ? " · " + esc(t.time) : ""}</small>
        <span class="spacer" style="flex:1"></span>
        <button type="button" class="btn danger sm" data-task-del="${esc(t.id)}">حذف</button>
      </div>
      ${t.note ? `<div style="font-size:12px;color:var(--muted);margin-top:4px">${esc(t.note)}</div>` : ""}
    </div>`).join("") || '<div class="empty">ما فيه مهام بعد.</div>';
    const opts = staff.map(s => `<option value="${esc(s.id)}">${esc(s.name)} — ${esc(s.short)}</option>`).join("");
    return `<div class="section-title"><div><h2>المهام</h2><p>أنشئ مهمة ووزّعها على أي موظف وتابع حالتها. تظهر أيضاً في تقويم التطبيق.</p></div></div>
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
  function wireTasks() {
    const d = $("#tkDate"); if (d && !d.value) d.value = new Date().toISOString().slice(0, 10);
    const add = $("#addTaskBtn");
    if (add) add.addEventListener("click", () => {
      const title = $("#tkTitle").value.trim(); if (!title) { toast("اكتب عنوان المهمة"); return; }
      const tasks = read("cm_team_tasks", []) || [];
      tasks.unshift({ id: "t-" + Date.now(), title, assignee: $("#tkAssignee").value, date: $("#tkDate").value, time: $("#tkTime").value, note: $("#tkNote").value.trim(), done: false, notified: false, createdAt: Date.now() });
      write("cm_team_tasks", tasks);
      toast("أضفت المهمة"); render("tasks");
    });
    document.querySelectorAll("[data-task-done]").forEach(c => c.addEventListener("change", () => {
      const tasks = read("cm_team_tasks", []) || [];
      const t = tasks.find(x => x.id === c.dataset.taskDone); if (t) t.done = c.checked;
      write("cm_team_tasks", tasks); render("tasks");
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

  /* ---------- Router ---------- */
  const renderers = {
    staff: [renderStaff, wireStaff],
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
    bindTabs();
    $("#logoutBtn").addEventListener("click", () => { localStorage.removeItem(ADMIN_OK_KEY); location.reload(); });
    $("#modalClose").addEventListener("click", closeModal);
    $("#modal").addEventListener("click", (e) => { if (e.target === $("#modal")) closeModal(); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
