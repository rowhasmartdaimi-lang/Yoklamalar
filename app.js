/* ============================================================================
   TALEBE YOKLAMA ONLINE SİSTEMİ — frontend/app.js (v=ty10 / v2.5 Hoca Foto + WA Kart + İzin Takibi Modern Cam & Canlı Atmosferik Mevsimler Bento Zen + Pano PDF + Detay Kartı + Dönem Sonu)
   GitHub Pages (Statik) + Google Apps Script (Google Sheets)
   ============================================================================ */

// 👇 KURULUM: Google Apps Script Web Uygulaması URL'nizi tırnak içine yapıştırın.
// Boş bırakırsanız uygulama otomatik olarak "Önizleme (Demo) Modu"nda açılır.
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbx4AZ7lUfCLthVxY3agdLHm3ACEH2H6m6KcPo56YsVt4foTgDBdbnEyAN0ZJRdlsIWI/exec";
function getActiveApiUrl() {
  return String((typeof window !== "undefined" && window.TY_BRANCH_API_URL) || APPS_SCRIPT_URL || "").trim();
}

// ============================================================================
// SABİTLER, VARSAYILAN LOGO & SVG İKON KÜTÜPHANESİ (%0 EMOJİ)
// ============================================================================
const STORAGE_KEYS = {
  theme: "ty_device_theme_v2",
  season: "ty_device_season_v1",
  seasonLevel: "ty_device_season_lvl_v2",
  demoState: "ty_demo_db_v4",
  sessionPin: "ty_session_pin_v1",
  sessionRole: "ty_session_role_v1",
  offlineDraftPrefix: "ty_draft_v2|",
  offlineQueue: "ty_offline_queue_v2"
};

const THEMES = ["istanbul", "zumrut", "gece", "seher", "bogaz"];
const THEME_META_COLORS = {
  istanbul: "#0F2942",
  zumrut: "#0D4B3C",
  gece: "#0C1018",
  seher: "#2A214A",
  bogaz: "#092C4A"
};

const TR_DAYS_SHORT = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
const TR_DAYS_FULL = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
const TR_MONTHS_SHORT = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
const TR_MONTHS_FULL = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const NOTE_PRESETS = ["Eve gitti", "Revirde", "Geç kaldı", "Veli izinli"];

const DEFAULT_LOGO_SVG = `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="dlBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0F2942"/><stop offset="100%" stop-color="#1A446E"/></linearGradient>
    <linearGradient id="dlGd" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#F6DF98"/><stop offset="50%" stop-color="#C99738"/><stop offset="100%" stop-color="#9A6D1C"/></linearGradient>
  </defs>
  <rect width="120" height="120" fill="url(#dlBg)"/>
  <g transform="translate(60,60)">
    <rect x="-29" y="-29" width="58" height="58" rx="4" fill="none" stroke="url(#dlGd)" stroke-width="3.2"/>
    <rect x="-29" y="-29" width="58" height="58" rx="4" transform="rotate(45)" fill="none" stroke="url(#dlGd)" stroke-width="3.2"/>
    <circle cx="0" cy="0" r="19" fill="#0F2942" stroke="url(#dlGd)" stroke-width="2.2"/>
    <path d="M5,-10 C-3,-9 -9,-4 -8,4 C-7,11 -1,15 6,13 C1,12 -3,8 -3,2 C-3,-4 0,-8 5,-10 Z" fill="url(#dlGd)"/>
    <circle cx="7" cy="-1.5" r="2.6" fill="#F6DF98"/>
  </g>
</svg>`;

const SVG_ICONS = {
  moon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
  book: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
  clock: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  home: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/></svg>`,
  users: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  user: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
  chart: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
  settings: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
  plus: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  checkSm: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`
};

function getTypeIconSvg(iconKey) {
  if (SVG_ICONS[iconKey]) return SVG_ICONS[iconKey];
  return SVG_ICONS.book;
}

const DEFAULT_YOKLAMA_TYPES = [
  {
    id: "namaz",
    name: "Namaz Yoklaması",
    icon: "moon",
    sessions: [
      { id: "sabah", name: "Sabah" },
      { id: "ogle", name: "Öğle" },
      { id: "ikindi", name: "İkindi" },
      { id: "aksam", name: "Akşam" },
      { id: "yatsi", name: "Yatsı" }
    ],
    activeDays: [1, 2, 3, 4, 5, 6, 0],
    targetMode: "all",
    targetValues: [],
    assignedHoca: "",
    requireHoca: true,
    allowLate: false,
    isDefault: true
  }
];

const $ = (id) => document.getElementById(id);

// ============================================================================
// UYGULAMA DURUMU (STATE)
// ============================================================================
const state = {
  isDemo: !getActiveApiUrl(),
  pin: "",
  role: "",
  activeTab: "home",          // "home" | "yoklama" | "raporlar" | "yonetim"
  activeAdminTab: "branding", // "branding" | "types" | "excel" | "students" | "hocas" | "settings"
  adminMobileInSub: false,

  settings: {
    schoolName: "Medrese Talebe Yoklama Sistemi",
    slogan: "İlim • Ahlak • İstikamet",
    timezone: "Asia/Dhaka",
    defaultTheme: "istanbul",
    bgPattern: "sade",
    logoData: "",
    bgData: "",
    bgDim: 42,
    bgBlur: 3,
    seasonMode: "auto",
    critConsec: 3,
    critWeekly: 5,
    quickNotes: "Eve gitti, Revirde, Geç kaldı, Veli izinli",
    excelFooter: "Hazırlayan / Onaylayan — Medrese İdaresi",
    yoklamaTypes: JSON.parse(JSON.stringify(DEFAULT_YOKLAMA_TYPES))
  },
  // Kurum & Görünüm düzenleme taslağı
  brandingDraft: {
    logoData: "",
    bgData: "",
    bgDim: 42,
    bgBlur: 3,
    seasonMode: "auto",
    defaultTheme: "istanbul"
  },

  students: [],
  hocas: [],
  leaves: [],
  logsByKey: {},
  auditLogs: [],
  isDraftDirty: false,
  autoLeaveAppliedIds: {},
  pendingUnsavedAction: null,
  waModalMode: "image",
  waShareScope: "session",
  waLastImageDataUrl: "",
  waLastImageFilename: "yoklama-ozeti.png",
  hocaPhotoDraft: { rawImg: null, dataUrl: "", zoom: 100, offsetY: -8 },
  loadedYears: {},
  detailStudentId: "",
  detailMonthYm: "",
  detailSelectedDate: "",
  auditSearch: "", 

  // Yoklama ekranı durumu
  selectedTypeId: "namaz",
  selectedDate: "",
  selectedSessionId: "sabah",
  selectedHocaByType: {},
  selectedGroupByType: {},
  draftRecords: {},
  draftNotes: {},
  hasLocalUnsavedDraft: false,
  attSearch: "",
  attNevi: "ALL",
  attGrup: "ALL",
  pendingLaunchAfterPick: null, // { typeId, sessionId, date }

  // Raporlar ekranı durumu
  repPeriod: "haftalik",
  repTypeId: "namaz",
  repWeekDate: "",
  repMonth: "",
  repYear: "",
  repNevi: "ALL",
  repGrup: "ALL",
  repTableSearch: "",
  lastReportModel: null,

  // Excel içe aktarma önizleme
  pendingExcelStudents: [],
  pendingExcelHocas: []
};

let pinBuffer = "";
let toastTimer = null;
let _suppressHistoryPush = false;

// ============================================================================
// TARİH & SAAT DİLİMİ YARDIMCILARI (BANGLADEŞ UTC+6 VARSAYILAN)
// ============================================================================
function getTz() { return (state.settings && state.settings.timezone) || "Asia/Dhaka"; }

function getTodayParts() {
  const tz = getTz();
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hour12: false
    }).formatToParts(new Date());
    const map = {};
    parts.forEach((p) => { map[p.type] = p.value; });
    return {
      ymd: `${map.year}-${map.month}-${map.day}`,
      year: Number(map.year), month: Number(map.month), day: Number(map.day),
      hour: Number(map.hour) % 24, minute: Number(map.minute)
    };
  } catch (_) {
    const d = new Date();
    const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, "0"), day = String(d.getDate()).padStart(2, "0");
    return { ymd: `${y}-${m}-${day}`, year: y, month: d.getMonth() + 1, day: d.getDate(), hour: d.getHours(), minute: d.getMinutes() };
  }
}

function parseYmd(ymd) {
  const [y, m, d] = String(ymd).split("-").map(Number);
  return new Date(Date.UTC(y, (m || 1) - 1, d || 1, 12, 0, 0));
}
function formatYmdUtc(dt) {
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
}
function addDaysYmd(ymd, delta) { const dt = parseYmd(ymd); dt.setUTCDate(dt.getUTCDate() + delta); return formatYmdUtc(dt); }
function getDayOfWeek(ymd) { return parseYmd(ymd).getUTCDay(); }
function getWeekMonday(ymd) { const dow = getDayOfWeek(ymd); return addDaysYmd(ymd, dow === 0 ? -6 : 1 - dow); }
function getWeekDates(ymd) { const mon = getWeekMonday(ymd); return Array.from({ length: 7 }, (_, i) => addDaysYmd(mon, i)); }
function formatDateTrLong(ymd) { const dt = parseYmd(ymd); return `${dt.getUTCDate()} ${TR_MONTHS_FULL[dt.getUTCMonth()]} ${dt.getUTCFullYear()}, ${TR_DAYS_FULL[dt.getUTCDay()]}`; }
function formatDateTrShort(ymd) { const dt = parseYmd(ymd); return `${dt.getUTCDate()} ${TR_MONTHS_SHORT[dt.getUTCMonth()]}`; }
function formatDateSlim(ymd) { const dt = parseYmd(ymd); return `${dt.getUTCDate()} ${TR_MONTHS_SHORT[dt.getUTCMonth()]}, ${TR_DAYS_SHORT[dt.getUTCDay()]}`; }
function getDaysInMonth(year, month1To12) { return new Date(Date.UTC(year, month1To12, 0)).getUTCDate(); }

function autoPickSessionId(typeObj) {
  if (!typeObj || !typeObj.sessions || !typeObj.sessions.length) return "";
  if (typeObj.id !== "namaz") return typeObj.sessions[0].id;
  const now = getTodayParts();
  const mins = now.hour * 60 + now.minute;
  let wanted = "sabah";
  if (mins >= 19 * 60 + 15) wanted = "yatsi";
  else if (mins >= 17 * 60 + 25) wanted = "aksam";
  else if (mins >= 15 * 60 + 10) wanted = "ikindi";
  else if (mins >= 11 * 60 + 30) wanted = "ogle";
  const exists = typeObj.sessions.find((s) => s.id === wanted);
  return exists ? exists.id : typeObj.sessions[0].id;
}

function slugifyId(text) {
  const map = { "ç": "c", "ğ": "g", "ı": "i", "İ": "i", "ö": "o", "ş": "s", "ü": "u" };
  return String(text || "").replace(/[çğıİöşü]/g, (ch) => map[ch] || ch).toLowerCase()
    .replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 28) || ("id_" + Date.now().toString(36));
}

function normalizeGroupsArray(val) {
  let arr = Array.isArray(val) ? val : (typeof val === "string" && val.trim() ? val.split(/[,;|]+/) : []);
  const seen = new Set(); const out = [];
  arr.forEach((raw) => {
    const g = String(raw || "").trim();
    if (!g) return;
    const k = g.toLowerCase();
    if (!seen.has(k)) { seen.add(k); out.push(g); }
  });
  return out;
}

function escHtml(str) {
  return String(str == null ? "" : str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function getInitials(name) {
  const parts = String(name || "H").trim().split(/\s+/).filter(Boolean);
  return parts.length >= 2 ? (parts[0][0] + parts[1][0]).toUpperCase() : String(name || "H").trim().slice(0, 2).toUpperCase();
}
function showToast(msg) {
  const el = $("toastEl"); if (!el) return;
  el.textContent = msg; el.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add("hidden"), 2800);
}
function setLoading(show, text = "Yükleniyor...") {
  const ov = $("loadingOverlay"); if (!ov) return;
  if ($("loadingText")) $("loadingText").textContent = text;
  ov.classList.toggle("hidden", !show);
}

// ============================================================================
// KURUMSAL GÖRÜNÜM, LOGO & ARKA PLAN SIKIŞTIRMA MOTORU
// ============================================================================
function renderLogoInto(el, logoData) {
  if (!el) return;
  if (logoData && logoData.startsWith("data:image/")) {
    el.innerHTML = `<img src="${logoData}" alt="Kurum Logosu" />`;
  } else {
    el.innerHTML = `<img src="icon-192.png" alt="Rowha Shahjalal Logosu" />`;
    const img = el.querySelector("img");
    if (img) img.onerror = () => { el.innerHTML = DEFAULT_LOGO_SVG; };
  }
}

function applyBrandingToDom() {
  const s = state.settings;
  const sName = s.schoolName || "Medrese Talebe Yoklama Sistemi";
  const slogan = s.slogan || "İlim • Ahlak • İstikamet";
  const dim = Math.max(0, Math.min(85, Number(s.bgDim != null ? s.bgDim : 42)));
  const blurPx = Math.max(0, Math.min(12, Number(s.bgBlur != null ? s.bgBlur : 3)));

  document.title = sName;
  document.body.setAttribute("data-pattern", s.bgPattern || "sade");
  document.documentElement.style.setProperty("--hero-blur", `${blurPx}px`);

  // Logo tüm alanlara (PIN, Üst Çubuk, Ana Sayfa, Raporlar Hero, Mobil Yönetim)
  ["pinLogoBox", "hdrLogoBox", "homeLogoBox", "repHeroLogoBox", "mobileAdminLogoBox"].forEach((id) => {
    renderLogoInto($(id), s.logoData);
  });

  if ($("pinSchoolName")) $("pinSchoolName").textContent = sName;
  if ($("pinSlogan")) $("pinSlogan").textContent = slogan;
  if ($("hdrSchoolName")) $("hdrSchoolName").textContent = sName;
  if ($("homeSchoolTitle")) $("homeSchoolTitle").textContent = sName.toUpperCase();
  if ($("homeSloganLine")) $("homeSloganLine").textContent = slogan;
  if ($("mobileAdminSchoolName")) $("mobileAdminSchoolName").textContent = sName;

  const tzLabel = getTz() === "Europe/Istanbul" ? "Türkiye Saati (UTC+3)" : "Bangladeş Saati (UTC+6)";
  const roleLbl = state.role === "admin" ? "Yönetici Yetkisi" : "Hoca Girişi";
  if ($("hdrSubMeta")) $("hdrSubMeta").textContent = `${tzLabel} • ${roleLbl}`;
  if ($("demoBanner")) $("demoBanner").classList.toggle("hidden", !state.isDemo);

  // v2.4 Modern Cam & Canlı Mevsim Çözümlemesi (Dioramasız • %0 Sunucu Yükü)
  const seasonKey = resolveActiveSeasonKey();
  const isSeasonActive = seasonKey !== "photo";
  const level = getSeasonEffectLevel();
  const seasonMeta = SEASONS_META[seasonKey] || null;

  document.body.setAttribute("data-season", seasonKey);
  document.body.setAttribute("data-season-level", isSeasonActive ? level : "sade");
  document.documentElement.style.setProperty("--hero-blur", `${blurPx}px`);

  // Kurum Fotoğrafı yalnızca 'photo' modunda aktif edilir; mevsim modunda saf modern mesh kullanılır
  const hasCustomPhoto = !isSeasonActive && Boolean(s.bgData && s.bgData.startsWith("data:image/"));
  const topOp = Math.max(0.24, (dim * 0.72) / 100).toFixed(2);
  const botOp = Math.min(0.94, (dim + 34) / 100).toFixed(2);
  const vignetteGrad = `linear-gradient(180deg, rgba(9,27,46,${topOp}) 0%, rgba(9,27,46,${botOp}) 100%)`;

  const pinBg = $("pinBgLayer"), pinOv = $("pinBgOverlay");
  if (pinBg) {
    pinBg.style.backgroundImage = hasCustomPhoto ? `url("${s.bgData}")` : "";
    pinBg.classList.toggle("has-photo", hasCustomPhoto);
  }
  if (pinOv) {
    pinOv.style.background = hasCustomPhoto
      ? vignetteGrad
      : "radial-gradient(circle at 50% 25%, rgba(255,255,255,0.06) 0%, rgba(7,18,34,0.42) 100%)";
  }

  const idCard = $("homeIdentityCard"), idBg = $("homeIdentityBg"), idOv = $("homeIdentityOverlay");
  if (idCard && idBg && idOv) {
    idCard.classList.toggle("has-bg-photo", hasCustomPhoto);
    idBg.style.backgroundImage = hasCustomPhoto ? `url("${s.bgData}")` : "";
    idOv.style.background = vignetteGrad;
  }

  // Ana Sayfa Mevsim Kapsülü + İnce SVG İkonu
  const sPillText = $("homeSeasonPillText");
  const sPillIco = $("homeSeasonIcon");
  if (sPillText) sPillText.textContent = isSeasonActive && seasonMeta ? `${seasonMeta.name} Modu` : "Kurumsal Mod";
  if (sPillIco) sPillIco.innerHTML = SEASON_SVGS[seasonKey] || SEASON_SVGS.photo;
  if ($("seasonQuickBtn")) $("seasonQuickBtn").classList.toggle("is-active", isSeasonActive);

  // Yoklama & Raporlar Başlıkları (Kurum fotoğrafı modunda fotoğrafı, mevsim modunda saf mesh'i kullanır)
  [["attHeroStrip", "attHeroBg", "attHeroOverlay"], ["repHeroStrip", "repHeroBg", "repHeroOverlay"]].forEach(([cId, bId, oId]) => {
    const cEl = $(cId), bEl = $(bId), oEl = $(oId);
    if (!cEl || !bEl || !oEl) return;
    cEl.classList.toggle("has-bg-photo", hasCustomPhoto);
    bEl.style.backgroundImage = hasCustomPhoto ? `url("${s.bgData}")` : "";
    oEl.style.background = hasCustomPhoto
      ? `linear-gradient(135deg, rgba(9,27,46,${Math.max(0.62, dim / 100).toFixed(2)}) 0%, rgba(15,41,66,${Math.min(0.92, (dim + 36) / 100).toFixed(2)}) 100%)`
      : "linear-gradient(135deg, rgba(9,27,46,0.16) 0%, rgba(9,27,46,0.34) 100%)";
  });

  syncSeasonCanvas(isSeasonActive ? seasonKey : "", level);
}

function compressImageFile(file, maxW, maxH, preferPng = false) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Görsel okunamadı."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Geçersiz görsel dosyası."));
      img.onload = () => {
        let w = img.naturalWidth || img.width;
        let h = img.naturalHeight || img.height;
        const ratio = Math.min(1, maxW / w, maxH / h);
        w = Math.max(1, Math.round(w * ratio));
        h = Math.max(1, Math.round(h * ratio));

        const canvas = document.createElement("canvas");
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);

        let out = "";
        if (preferPng) {
          out = canvas.toDataURL("image/png");
          if (out.length > 42000) {
            // Büyük PNG ise şeffaflıksız hafif JPEG'e düşür
            ctx.globalCompositeOperation = "destination-over";
            ctx.fillStyle = "#0F2942";
            ctx.fillRect(0, 0, w, h);
            out = canvas.toDataURL("image/jpeg", 0.78);
          }
        } else {
          for (const q of [0.72, 0.56, 0.42, 0.3]) {
            out = canvas.toDataURL("image/jpeg", q);
            if (out.length <= 44000) break;
          }
        }
        if (out.length > 46000) {
          reject(new Error("Görsel sıkıştırılsa bile çok büyük. Lütfen daha sade bir fotoğraf seçiniz."));
          return;
        }
        resolve(out);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

// ============================================================================
// TEMA MOTORU (%0 SUNUCU YÜKÜ — CİHAZA ÖZEL)
// ============================================================================
function getEffectiveDeviceTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    if (saved && THEMES.includes(saved)) return saved;
  } catch (_) {}
  return THEMES.includes(state.settings.defaultTheme) ? state.settings.defaultTheme : "istanbul";
}

function applyTheme(themeKey, persistDevice = false, silent = true) {
  const key = THEMES.includes(themeKey) ? themeKey : "istanbul";
  document.body.setAttribute("data-theme", key);
  if (persistDevice) {
    try { localStorage.setItem(STORAGE_KEYS.theme, key); } catch (_) {}
  }
  const meta = $("metaThemeColor");
  if (meta) meta.setAttribute("content", THEME_META_COLORS[key] || "#0F2942");
  document.querySelectorAll("[data-pick-theme]").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-pick-theme") === key);
  });
  if (!silent) {
    const names = {
      istanbul: "İstanbul Klasik teması aktif",
      zumrut: "Süleymaniye Zümrüt teması aktif",
      gece: "Gece / Kandil koyu modu aktif",
      seher: "Seher / Şafak teması aktif",
      bogaz: "Kış / Boğaz teması aktif"
    };
    showToast(names[key] || "Tema güncellendi");
  }
}

function cycleTheme() {
  const cur = document.body.getAttribute("data-theme") || "istanbul";
  const next = THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length];
  applyTheme(next, true, false);
}

// ============================================================================
// TARAYICI / TELEFON GERİ TUŞU GEÇMİŞ YÖNETİMİ
// ============================================================================
function pushNavState(tag) {
  if (_suppressHistoryPush) return;
  try { window.history.pushState({ tyNav: tag, ts: Date.now() }, ""); } catch (_) {}
}

function handleSmartBack() {
  // 1. Açık sheet/modal varsa kapat
  for (const mid of ["unsavedModal", "seasonPickerSheet", "studentDetailModal", "waConfirmModal", "hocaPickerSheet", "groupPickerSheet", "vakitModal", "yoklamaModal"]) {
    const el = $(mid);
    if (el && !el.classList.contains("hidden")) {
      el.classList.add("hidden");
      return true;
    }
  }
  // 2. Mobilde Yönetim alt ekranındaysa Yönetim menüsüne dön
  if (state.activeTab === "yonetim" && state.adminMobileInSub) {
    state.adminMobileInSub = false;
    $("adminWorkspace").classList.remove("mobile-in-sub");
    return true;
  }
  // 3. Yoklama ekranında çoklu gruptaysa Grup Seçim penceresine veya Ana Sayfaya dön
  if (state.activeTab === "yoklama") {
    const typeObj = getYoklamaType(state.selectedTypeId);
    if (typeObj && typeObj.targetMode === "grup" && getTargetGroupsForType(typeObj).length > 1 && state.selectedGroupByType[typeObj.id]) {
      delete state.selectedGroupByType[typeObj.id];
      openGroupPickerSheet(typeObj);
      return true;
    }
    switchMainTab("home", true);
    return true;
  }
  // 4. Raporlar veya Yönetim ana ekranındaysa Ana Sayfaya dön
  if (state.activeTab !== "home") {
    switchMainTab("home", true);
    return true;
  }
  return false;
}

window.addEventListener("popstate", () => {
  _suppressHistoryPush = true;
  handleSmartBack();
  _suppressHistoryPush = false;
});

// ============================================================================
// ÇEVRİMDIŞI TASLAK KORUMA & KUYRUK
// ============================================================================
function getDraftStorageKey(date, typeId, sessionId, groupScope) {
  return `${STORAGE_KEYS.offlineDraftPrefix}${date}|${typeId}|${sessionId}|${groupScope || "ALL"}`;
}
function saveLocalDraft() {
  const typeObj = getYoklamaType(state.selectedTypeId);
  const gScope = (typeObj && typeObj.targetMode === "grup") ? (state.selectedGroupByType[typeObj.id] || "") : "";
  const key = getDraftStorageKey(state.selectedDate, state.selectedTypeId, state.selectedSessionId, gScope);
  try {
    localStorage.setItem(key, JSON.stringify({ records: state.draftRecords, notes: state.draftNotes, savedAt: Date.now() }));
    state.hasLocalUnsavedDraft = true;
    if ($("localDraftNotice")) $("localDraftNotice").classList.remove("hidden");
  } catch (_) {}
}
function readLocalDraft(date, typeId, sessionId, groupScope) {
  try {
    const raw = localStorage.getItem(getDraftStorageKey(date, typeId, sessionId, groupScope));
    if (!raw) return null;
    const p = JSON.parse(raw);
    return p && p.records ? p : null;
  } catch (_) { return null; }
}
function clearLocalDraft(date, typeId, sessionId, groupScope) {
  try { localStorage.removeItem(getDraftStorageKey(date, typeId, sessionId, groupScope)); } catch (_) {}
  state.hasLocalUnsavedDraft = false;
  if ($("localDraftNotice")) $("localDraftNotice").classList.add("hidden");
}
function loadOfflineQueue() {
  try { const arr = JSON.parse(localStorage.getItem(STORAGE_KEYS.offlineQueue) || "[]"); return Array.isArray(arr) ? arr : []; }
  catch (_) { return []; }
}
function saveOfflineQueue(arr) {
  try { localStorage.setItem(STORAGE_KEYS.offlineQueue, JSON.stringify(arr)); } catch (_) {}
  updateOfflineQueueBanner();
}
function enqueueOfflineAttendance(payload) {
  const q = loadOfflineQueue();
  const sig = `${payload.date}|${payload.typeId}|${payload.sessionId}|${payload.groupScope || ""}`;
  const idx = q.findIndex((item) => item.sig === sig);
  const entry = { sig, payload, queuedAt: Date.now() };
  if (idx >= 0) q[idx] = entry; else q.push(entry);
  saveOfflineQueue(q);
}
function updateOfflineQueueBanner() {
  const q = loadOfflineQueue();
  const bar = $("offlineQueueBanner");
  if (!bar) return;
  if (!q.length) { bar.classList.add("hidden"); return; }
  $("offlineQueueText").textContent = `Bağlantı kesintisi nedeniyle ${q.length} yoklama kaydı cihazda bekliyor.`;
  bar.classList.remove("hidden");
}
async function flushOfflineQueue(silent = false) {
  const q = loadOfflineQueue();
  if (!q.length || !state.pin) return;
  if (!silent) setLoading(true, "Bekleyen çevrimdışı kayıtlar gönderiliyor...");
  const remaining = []; let sentCount = 0;
  for (const item of q) {
    try {
      const payload = { ...item.payload, pin: state.pin };
      const res = await apiPost(payload);
      if (res && res.record) state.logsByKey[res.record.rowKey] = { ...res.record, notes: res.record.notes || {} };
      clearLocalDraft(payload.date, payload.typeId, payload.sessionId, payload.groupScope || "");
      sentCount++;
    } catch (_) { remaining.push(item); }
  }
  saveOfflineQueue(remaining);
  if (!silent) setLoading(false);
  if (sentCount > 0) {
    loadDraftFromSaved();
    renderActiveTab();
    showToast(`${sentCount} bekleyen çevrimdışı kayıt gönderildi.`);
  } else if (!silent && remaining.length) {
    showToast("Bağlantı hâlâ zayıf, kayıtlar cihazda korunuyor.");
  }
}
window.addEventListener("online", () => { if (loadOfflineQueue().length && state.pin) flushOfflineQueue(true); });

// ============================================================================
// DEMO (ÖNİZLEME) VERİTABANI
// ============================================================================
function buildInitialDemoDb() {
  const today = getTodayParts().ymd;
  const students = [
    { id: "st_01", name: "Abdullah Yılmaz", nevi: "Hafızlık", grup: "1. Grup", active: true, parentPhone: "8801711000001", statusNote: "" },
    { id: "st_02", name: "Ömer Faruk Demir", nevi: "Hafızlık", grup: "1. Grup", active: true, parentPhone: "8801711000002", statusNote: "" },
    { id: "st_03", name: "Ahmet Hamza Kaya", nevi: "Hafızlık", grup: "2. Grup", active: true, parentPhone: "8801711000003", statusNote: "" },
    { id: "st_04", name: "Mustafa Yavuz", nevi: "Hazırlık", grup: "A Sınıfı", active: true, parentPhone: "8801711000004", statusNote: "" },
    { id: "st_05", name: "Yusuf Emir Çelik", nevi: "Hazırlık", grup: "A Sınıfı", active: true, parentPhone: "8801711000005", statusNote: "" },
    { id: "st_06", name: "Muhammed Enes Akın", nevi: "Hazırlık", grup: "B Sınıfı", active: true, parentPhone: "8801711000006", statusNote: "" },
    { id: "st_07", name: "Bilal Şahin", nevi: "Daimi", grup: "1. Grup", active: true, parentPhone: "8801711000007", statusNote: "" },
    { id: "st_08", name: "İbrahim Halil Aydın", nevi: "Daimi", grup: "2. Grup", active: true, parentPhone: "8801711000008", statusNote: "" },
    { id: "st_09", name: "Süleyman Karaca", nevi: "Hafızlık", grup: "1. Grup", active: false, parentPhone: "", statusNote: "2026 Mezun" }
  ];
  const hocas = [
    { id: "hc_01", name: "Ahmet Hoca", role: "Nöbetçi Hoca", active: true, groups: [] },
    { id: "hc_02", name: "Yusuf Hoca", role: "Hafızlık Hocası", active: true, groups: ["1. Grup"] },
    { id: "hc_03", name: "Mustafa Hoca", role: "Hazırlık Hocası", active: true, groups: ["A Sınıfı", "B Sınıfı"] },
    { id: "hc_04", name: "Bilal Hoca", role: "Daimi Hocası", active: true, groups: ["2. Grup"] }
  ];
  const logs = {};
  const sessions = ["sabah", "ogle", "ikindi", "aksam", "yatsi"];
  // Bugün Sabah & Öğle tamamlanmış olsun ki Bento Zen Ana Sayfa canlı görünsün
  ["sabah", "ogle"].forEach((sid, sIdx) => {
    const rec = {}; const notes = {};
    students.forEach((st, idx) => {
      if (st.active === false) return;
      const code = (idx === 2) ? "Y" : ((sIdx === 1 && idx === 3) ? "I" : "V");
      rec[st.id] = code;
      if (code === "Y") notes[st.id] = sIdx === 0 ? "Uyanamadı" : "Mazeretsiz";
      if (code === "I") notes[st.id] = "Veli izinli";
    });
    const key = `${today}|namaz|${sid}`;
    logs[key] = { rowKey: key, date: today, typeId: "namaz", sessionId: sid, hocaName: hocas[sIdx].name, updatedAt: `${today} ${sIdx === 0 ? "06:15" : "13:10"}:00`, records: rec, notes };
  });
  for (let dOff = 1; dOff <= 6; dOff++) {
    const dt = addDaysYmd(today, -dOff);
    sessions.forEach((sid, sIdx) => {
      const rec = {}; const notes = {};
      students.forEach((st, idx) => {
        if (st.active === false && dOff < 4) return;
        const seed = (dOff * 7 + sIdx * 3 + idx * 5) % 19;
        let stCode = seed === 0 ? "Y" : (seed === 1 ? "I" : (seed === 2 ? "H" : "V"));
        if (dOff === 1 && sIdx === 4 && idx === 2) stCode = "Y";
        if (idx === 0 || idx === 1 || idx === 6) stCode = "V";
        rec[st.id] = stCode;
        if (stCode === "Y") notes[st.id] = "Geç kaldı";
        else if (stCode === "I") notes[st.id] = "Veli izinli";
        else if (stCode === "H") notes[st.id] = "Revirde";
      });
      const key = `${dt}|namaz|${sid}`;
      logs[key] = { rowKey: key, date: dt, typeId: "namaz", sessionId: sid, hocaName: hocas[(dOff + sIdx) % hocas.length].name, updatedAt: `${dt} 21:00:00`, records: rec, notes };
    });
  }
  return {
    settings: {
      schoolName: "Medrese Talebe Yoklama Sistemi",
      slogan: "İlim • Ahlak • İstikamet",
      timezone: "Asia/Dhaka",
      hocaPin: "1453",
      adminPin: "2026",
      defaultTheme: "istanbul",
      bgPattern: "sade",
      logoData: "",
      bgData: "",
      bgDim: 42,
      bgBlur: 3,
      seasonMode: "auto",
      critConsec: 3,
      critWeekly: 5,
      quickNotes: "Eve gitti, Revirde, Geç kaldı, Veli izinli",
      excelFooter: "Hazırlayan / Onaylayan — Medrese İdaresi",
      yoklamaTypes: JSON.parse(JSON.stringify(DEFAULT_YOKLAMA_TYPES))
    },
    students, hocas, logs,
    auditLogs: [
      { timestamp: `${today} 13:10:00`, date: today, typeName: "Namaz Yoklaması", sessionName: "Öğle", hocaName: "Yusuf Hoca", actionType: "Yeni Kayıt", summary: "V:6 Y:1 İ:1 H:0" },
      { timestamp: `${today} 06:15:00`, date: today, typeName: "Namaz Yoklaması", sessionName: "Sabah", hocaName: "Ahmet Hoca", actionType: "Yeni Kayıt", summary: "V:7 Y:1 İ:0 H:0" },
      { timestamp: `${addDaysYmd(today, -1)} 21:05:00`, date: addDaysYmd(today, -1), typeName: "Namaz Yoklaması", sessionName: "Yatsı", hocaName: "Mustafa Hoca", actionType: "Güncelleme", summary: "V:7 Y:1 İ:0 H:0 (1 değişiklik)" }
    ]
  };
}

function loadDemoDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.demoState);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.settings && Array.isArray(parsed.students)) return parsed;
    }
  } catch (_) {}
  const fresh = buildInitialDemoDb();
  saveDemoDb(fresh);
  return fresh;
}
function saveDemoDb(db) {
  try { localStorage.setItem(STORAGE_KEYS.demoState, JSON.stringify(db)); } catch (_) {}
}

// ============================================================================
// API İLETİŞİM KATMANI
// ============================================================================
async function apiPost(payload) {
  if (state.isDemo) return handleDemoApiPost(payload);
  const res = await fetch(getActiveApiUrl(), {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload)
  });
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch (_) { throw new Error("Sunucu yanıtı okunamadı."); }
  if (!json.ok) throw new Error(json.error || "İşlem başarısız oldu.");
  return json;
}

async function apiGet(params) {
  if (state.isDemo) return handleDemoApiGet(params);
  const qs = new URLSearchParams(params).toString();
  const apiBase = getActiveApiUrl(); const url = `${apiBase}${apiBase.includes("?") ? "&" : "?"}${qs}`;
  const res = await fetch(url);
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch (_) { throw new Error("Sunucu yanıtı okunamadı."); }
  if (!json.ok) throw new Error(json.error || "Veri alınamadı.");
  return json;
}

function sanitizeDemoSettings(s, role) {
  return {
    schoolName: s.schoolName, slogan: s.slogan || "", timezone: s.timezone,
    defaultTheme: s.defaultTheme || "istanbul", bgPattern: s.bgPattern || "sade",
    logoData: s.logoData || "", bgData: s.bgData || "", bgDim: Number(s.bgDim != null ? s.bgDim : 42), bgBlur: Number(s.bgBlur != null ? s.bgBlur : 3), seasonMode: s.seasonMode || "auto",
    critConsec: Number(s.critConsec || 3),
    critWeekly: Number(s.critWeekly || 5),
    quickNotes: s.quickNotes || NOTE_PRESETS.join(", "),
    excelFooter: s.excelFooter || "", yoklamaTypes: s.yoklamaTypes, isAdmin: role === "admin"
  };
}

function handleDemoApiGet(params) {
  const db = loadDemoDb();
  if (params.action === "publicMeta") {
    return {
      ok: true, schoolName: db.settings.schoolName, slogan: db.settings.slogan || "",
      timezone: db.settings.timezone, defaultTheme: db.settings.defaultTheme || "istanbul",
      bgPattern: db.settings.bgPattern || "sade", logoData: db.settings.logoData || "",
      bgData: db.settings.bgData || "", bgDim: Number(db.settings.bgDim != null ? db.settings.bgDim : 42), bgBlur: Number(db.settings.bgBlur != null ? db.settings.bgBlur : 3), seasonMode: db.settings.seasonMode || "auto"
    };
  }
  const role = params.pin === db.settings.adminPin ? "admin" : (params.pin === db.settings.hocaPin ? "hoca" : null);
  if (!role) throw new Error("Geçersiz PIN kodu.");
  const reqYear = String(params.year || getTodayParts().year);
  if (params.action === "bootstrap") {
    return {
      ok: true, role, settings: sanitizeDemoSettings(db.settings, role),
      students: db.students, hocas: db.hocas, leaves: db.leaves || [], year: Number(reqYear),
      logs: Object.values(db.logs).filter((l) => String(l.date).startsWith(reqYear)),
      auditLogs: role === "admin" ? (db.auditLogs || []) : []
    };
  }
  if (params.action === "getLogs") {
    return { ok: true, logs: Object.values(db.logs).filter((l) => String(l.date).startsWith(reqYear)) };
  }
  if (params.action === "getAuditLog") {
    return { ok: true, auditLogs: db.auditLogs || [] };
  }
  throw new Error("Bilinmeyen işlem.");
}

function mergeHocaNamesLocal(existingHoca, incomingHoca, isGroupScoped) {
  const inc = String(incomingHoca || "").trim();
  const ext = String(existingHoca || "").trim();
  if (!inc) return ext;
  if (!isGroupScoped || !ext) return inc;
  const parts = ext.split(/\s*,\s*/).filter(Boolean);
  if (!parts.some((p) => p.toLowerCase() === inc.toLowerCase())) parts.push(inc);
  return parts.join(", ");
}

function handleDemoApiPost(payload) {
  const db = loadDemoDb();
  const role = payload.pin === db.settings.adminPin ? "admin" : (payload.pin === db.settings.hocaPin ? "hoca" : null);
  if (payload.action === "verifyPin") {
    if (!role) throw new Error("Hatalı PIN kodu. (Demo: Hoca 1453, Yönetici 2026)");
    const yr = String(payload.year || getTodayParts().year);
    return {
      ok: true, role, settings: sanitizeDemoSettings(db.settings, role),
      students: db.students, hocas: db.hocas, leaves: db.leaves || [], year: Number(yr),
      logs: Object.values(db.logs).filter((l) => String(l.date).startsWith(yr)),
      auditLogs: role === "admin" ? (db.auditLogs || []) : []
    };
  }
  if (!role) throw new Error("Yetkisiz erişim.");

  if (payload.action === "saveAttendance") {
    const rowKey = `${payload.date}|${payload.typeId}|${payload.sessionId}`;
    const prevLog = db.logs[rowKey] || {};
    const mergedRec = payload.merge === false ? {} : { ...(prevLog.records || {}) };
    const mergedNotes = payload.merge === false ? {} : { ...(prevLog.notes || {}) };
    Object.keys(payload.records || {}).forEach((sid) => {
      const v = payload.records[sid];
      if (v) { mergedRec[sid] = v; if (v === "V") delete mergedNotes[sid]; }
      else { delete mergedRec[sid]; delete mergedNotes[sid]; }
    });
    Object.keys(payload.notes || {}).forEach((sid) => {
      const txt = String(payload.notes[sid] || "").trim().slice(0, 120);
      if (txt && mergedRec[sid] && mergedRec[sid] !== "V") mergedNotes[sid] = txt;
      else delete mergedNotes[sid];
    });
    const now = getTodayParts();
    const record = {
      rowKey, date: payload.date, typeId: payload.typeId, sessionId: payload.sessionId,
      hocaName: mergeHocaNamesLocal(prevLog.hocaName, payload.hocaName, Boolean(payload.groupScope)),
      updatedAt: `${now.ymd} ${String(now.hour).padStart(2, "0")}:${String(now.minute).padStart(2, "0")}:00`,
      records: mergedRec, notes: mergedNotes
    };
    const isUpdate = Boolean(prevLog && prevLog.records && Object.keys(prevLog.records).length);
    const isPastEdit = isUpdate && payload.date < now.ymd;
    let cV = 0, cY = 0, cI = 0, cH = 0, cG = 0;
    Object.values(mergedRec).forEach((v) => { if (v==="V") cV++; else if (v==="Y") cY++; else if (v==="I") cI++; else if (v==="H") cH++; else if (v==="G") cG++; });
    const tObj = (db.settings.yoklamaTypes || []).find((t) => t.id === payload.typeId);
    const sObj = tObj && (tObj.sessions || []).find((s) => s.id === payload.sessionId);
    const auditEntry = {
      timestamp: record.updatedAt, date: payload.date,
      typeName: tObj ? tObj.name : payload.typeId, sessionName: sObj ? sObj.name : payload.sessionId,
      hocaName: payload.hocaName || record.hocaName || "Belirtilmedi",
      actionType: !isUpdate ? "Yeni Kayıt" : (isPastEdit ? "Geçmiş Düzenleme" : "Güncelleme"),
      summary: `V:${cV} Y:${cY} İ:${cI} H:${cH}${cG > 0 ? " G:" + cG : ""}`
    };
    db.auditLogs = [auditEntry, ...(db.auditLogs || [])].slice(0, 150);
    db.logs[rowKey] = record;
    saveDemoDb(db);
    return { ok: true, record, auditEntry };
  }

  if (role !== "admin") throw new Error("Bu işlem için Yönetici PIN yetkisi gerekir.");

  if (payload.action === "saveBranding") {
    if (payload.schoolName) db.settings.schoolName = payload.schoolName;
    if (payload.slogan !== undefined) db.settings.slogan = payload.slogan;
    if (payload.defaultTheme) db.settings.defaultTheme = payload.defaultTheme;
    if (payload.bgPattern) db.settings.bgPattern = payload.bgPattern;
    if (payload.bgDim !== undefined) db.settings.bgDim = Number(payload.bgDim) || 0;
    if (payload.bgBlur !== undefined) db.settings.bgBlur = Number(payload.bgBlur) || 0;
    if (payload.seasonMode) db.settings.seasonMode = payload.seasonMode;
    if (payload.excelFooter !== undefined) db.settings.excelFooter = payload.excelFooter;
    if (payload.logoData !== undefined) db.settings.logoData = payload.logoData;
    if (payload.bgData !== undefined) db.settings.bgData = payload.bgData;
    saveDemoDb(db);
    return { ok: true, settings: sanitizeDemoSettings(db.settings, "admin") };
  }

  if (payload.action === "saveStudentsBatch") {
    let list = payload.mode === "replace" ? [] : [...db.students];
    const idxMap = {};
    list.forEach((s, i) => { idxMap[`${s.name.toLowerCase()}|${s.nevi.toLowerCase()}`] = i; });
    (payload.students || []).forEach((s) => {
      const name = String(s.name || "").trim(); if (!name) return;
      const nevi = String(s.nevi || "Genel").trim() || "Genel";
      const grup = String(s.grup || "1. Grup").trim() || "1. Grup";
      const k = `${name.toLowerCase()}|${nevi.toLowerCase()}`;
      const phone = String(s.parentPhone || "").replace(/[^\d+]/g, "").slice(0, 22);
      if (idxMap[k] !== undefined) { list[idxMap[k]].grup = grup; list[idxMap[k]].active = true; if (phone) list[idxMap[k]].parentPhone = phone; }
      else { idxMap[k] = list.length; list.push({ id: "st_" + Math.random().toString(36).slice(2, 9), name, nevi, grup, active: true, parentPhone: phone, statusNote: "" }); }
    });
    db.students = list; saveDemoDb(db);
    return { ok: true, students: db.students };
  }
  if (payload.action === "saveStudent") {
    const s = payload.student || {};
    const id = s.id || ("st_" + Math.random().toString(36).slice(2, 9));
    const item = { id, name: String(s.name || "").trim(), nevi: String(s.nevi || "Genel").trim() || "Genel", grup: String(s.grup || "1. Grup").trim() || "1. Grup", active: s.active !== false, parentPhone: String(s.parentPhone || "").replace(/[^\d+]/g, "").slice(0, 22), statusNote: String(s.statusNote || "").trim() };
    const idx = db.students.findIndex((x) => x.id === id);
    if (idx >= 0) db.students[idx] = item; else db.students.push(item);
    saveDemoDb(db); return { ok: true, students: db.students };
  }
  if (payload.action === "deleteStudent") {
    db.students = db.students.filter((x) => x.id !== payload.id);
    saveDemoDb(db); return { ok: true, students: db.students };
  }
  if (payload.action === "promoteStudentsGroup") {
    const fg = String(payload.fromGrup || "").trim(), tg = String(payload.toGrup || "").trim();
    const fn = String(payload.fromNevi || "").trim(), tn = String(payload.toNevi || "").trim();
    let movedCount = 0;
    db.students.forEach((s) => {
      if (s.active === false) return;
      if ((!fg || s.grup.toLowerCase() === fg.toLowerCase()) && (!fn || s.nevi.toLowerCase() === fn.toLowerCase())) {
        if (tg) s.grup = tg;
        if (tn) s.nevi = tn;
        movedCount++;
      }
    });
    const now = getTodayParts();
    if (movedCount > 0) {
      db.auditLogs = [{ timestamp: `${now.ymd} ${String(now.hour).padStart(2,"0")}:${String(now.minute).padStart(2,"0")}:00`, date: now.ymd, typeName: "Dönem Sonu", sessionName: "Toplu Yükseltme", hocaName: "Yönetici", actionType: "Grup Değişikliği", summary: `${movedCount} talebe taşındı (${fg || fn} → ${tg || tn})` }, ...(db.auditLogs || [])];
    }
    saveDemoDb(db); return { ok: true, students: db.students, movedCount };
  }
  if (payload.action === "archiveStudentsBatch") {
    const idSet = new Set(payload.ids || []);
    const makeActive = payload.active === true;
    const note = String(payload.statusNote || (makeActive ? "" : "Mezun / Ayrılan")).trim();
    let changedCount = 0;
    db.students.forEach((s) => {
      if (idSet.has(s.id)) { s.active = makeActive; s.statusNote = makeActive ? "" : note; changedCount++; }
    });
    const now = getTodayParts();
    if (changedCount > 0) {
      db.auditLogs = [{ timestamp: `${now.ymd} ${String(now.hour).padStart(2,"0")}:${String(now.minute).padStart(2,"0")}:00`, date: now.ymd, typeName: "Dönem Sonu", sessionName: makeActive ? "Arşivden Çıkarma" : "Arşivleme", hocaName: "Yönetici", actionType: makeActive ? "Aktif Edildi" : "Arşivlendi", summary: `${changedCount} talebe ${makeActive ? "tekrar aktif edildi" : "arşivlendi (" + note + ")"}` }, ...(db.auditLogs || [])];
    }
    saveDemoDb(db); return { ok: true, students: db.students, changedCount };
  }
  if (payload.action === "saveHocasBatch") {
    let list = payload.mode === "replace" ? [] : [...db.hocas];
    const byName = {};
    list.forEach((h, i) => { byName[h.name.toLowerCase()] = i; });
    (payload.hocas || []).forEach((h) => {
      const name = String(h.name || "").trim(); if (!name) return;
      const roleTxt = String(h.role || "").trim();
      const inGroups = normalizeGroupsArray(h.groups || []);
      const k = name.toLowerCase();
      if (byName[k] !== undefined) {
        if (roleTxt) list[byName[k]].role = roleTxt;
        if (inGroups.length) list[byName[k]].groups = normalizeGroupsArray([...(list[byName[k]].groups || []), ...inGroups]);
        list[byName[k]].active = true;
      } else {
        byName[k] = list.length;
        list.push({ id: "hc_" + Math.random().toString(36).slice(2, 9), name, role: roleTxt, active: true, groups: inGroups });
      }
    });
    db.hocas = list; saveDemoDb(db); return { ok: true, hocas: db.hocas };
  }
  if (payload.action === "saveHoca") {
    const h = payload.hoca || {};
    const id = h.id || ("hc_" + Math.random().toString(36).slice(2, 9));
    const prev = db.hocas.find((x) => x.id === id);
    const photoData = h.photoData !== undefined ? String(h.photoData || "") : (prev ? prev.photoData || "" : "");
    const item = { id, name: String(h.name || "").trim(), role: String(h.role || "").trim(), active: h.active !== false, groups: normalizeGroupsArray(h.groups || []), photoData };
    const idx = db.hocas.findIndex((x) => x.id === id);
    if (idx >= 0) db.hocas[idx] = item; else db.hocas.push(item);
    saveDemoDb(db); return { ok: true, hocas: db.hocas };
  }
  if (payload.action === "deleteHoca") {
    db.hocas = db.hocas.filter((x) => x.id !== payload.id);
    saveDemoDb(db); return { ok: true, hocas: db.hocas };
  }
  if (payload.action === "saveLeave") {
    const lv = payload.leave || {};
    if (!db.leaves) db.leaves = [];
    const id = lv.id || ("lv_" + Math.random().toString(36).slice(2, 9));
    const item = { id, studentId: lv.studentId, studentName: lv.studentName || "", startDate: lv.startDate, endDate: lv.endDate, status: lv.status === "H" ? "H" : "I", note: lv.note || "", createdBy: lv.createdBy || "Yönetici", createdAt: getTodayParts().ymd };
    const idx = db.leaves.findIndex((x) => x.id === id);
    if (idx >= 0) db.leaves[idx] = item; else db.leaves.unshift(item);
    saveDemoDb(db); return { ok: true, leaves: db.leaves };
  }
  if (payload.action === "deleteLeave") {
    db.leaves = (db.leaves || []).filter((x) => x.id !== payload.id);
    saveDemoDb(db); return { ok: true, leaves: db.leaves };
  }
  if (payload.action === "saveYoklamaTypes") {
    db.settings.yoklamaTypes = payload.yoklamaTypes;
    saveDemoDb(db); return { ok: true, settings: sanitizeDemoSettings(db.settings, "admin") };
  }
  if (payload.action === "saveSettings") {
    if (payload.timezone) db.settings.timezone = payload.timezone;
    if (payload.newHocaPin) db.settings.hocaPin = payload.newHocaPin;
    if (payload.newAdminPin) db.settings.adminPin = payload.newAdminPin;
    if (payload.critConsec !== undefined) db.settings.critConsec = Math.max(1, Number(payload.critConsec) || 3);
    if (payload.critWeekly !== undefined) db.settings.critWeekly = Math.max(1, Number(payload.critWeekly) || 5);
    if (payload.quickNotes !== undefined) db.settings.quickNotes = String(payload.quickNotes || "").trim();
    saveDemoDb(db); return { ok: true, settings: sanitizeDemoSettings(db.settings, "admin") };
  }
  throw new Error("Bilinmeyen işlem.");
}

// ============================================================================
// PIN GİRİŞ & VERİ YÜKLEME
// ============================================================================
function renderPinDots() {
  $("pinDots").querySelectorAll(".pin-dot").forEach((d, i) => d.classList.toggle("filled", i < pinBuffer.length));
}
function showPinError(msg) {
  const el = $("pinErrorMsg"); if (!el) return;
  if (!msg) { el.classList.add("hidden"); return; }
  el.textContent = msg; el.classList.remove("hidden");
}

async function submitPin(pin) {
  showPinError("");
  setLoading(true, "Giriş doğrulanıyor...");
  try {
    const res = await apiPost({ action: "verifyPin", pin, year: getTodayParts().year });
    hydrateAppData(pin, res);
    try {
      sessionStorage.setItem(STORAGE_KEYS.sessionPin, pin);
      sessionStorage.setItem(STORAGE_KEYS.sessionRole, res.role);
    } catch (_) {}
    $("pinScreen").classList.add("hidden");
    $("appShell").classList.remove("hidden");
    updateOfflineQueueBanner();
    switchMainTab("home", true);
  } catch (err) {
    pinBuffer = ""; renderPinDots();
    showPinError(err.message || "Hatalı PIN kodu.");
  } finally { setLoading(false); }
}

function hydrateAppData(pin, res) {
  state.pin = pin;
  state.role = res.role || "hoca";
  state.settings = { ...state.settings, ...(res.settings || {}) };
  if (!Array.isArray(state.settings.yoklamaTypes) || !state.settings.yoklamaTypes.length) {
    state.settings.yoklamaTypes = JSON.parse(JSON.stringify(DEFAULT_YOKLAMA_TYPES));
  }
  state.students = Array.isArray(res.students) ? res.students : [];
  if (Array.isArray(res.auditLogs)) state.auditLogs = res.auditLogs;
  state.hocas = (Array.isArray(res.hocas) ? res.hocas : []).map((h) => ({ ...h, groups: normalizeGroupsArray(h.groups || []), photoData: h.photoData || "" }));
  state.leaves = Array.isArray(res.leaves) ? res.leaves : [];
  state.logsByKey = {};
  (res.logs || []).forEach((lg) => {
    const k = lg.rowKey || `${lg.date}|${lg.typeId}|${lg.sessionId}`;
    state.logsByKey[k] = { ...lg, notes: lg.notes || {} };
  });
  state.loadedYears = {};
  if (res.year) state.loadedYears[String(res.year)] = true;

  const now = getTodayParts();
  if (!state.selectedDate) state.selectedDate = now.ymd;
  if (!state.repWeekDate) state.repWeekDate = now.ymd;
  if (!state.repMonth) state.repMonth = `${now.year}-${String(now.month).padStart(2, "0")}`;
  if (!state.repYear) state.repYear = String(now.year);

  if (!getYoklamaType(state.selectedTypeId)) state.selectedTypeId = state.settings.yoklamaTypes[0].id;
  if (!getYoklamaType(state.repTypeId)) state.repTypeId = state.settings.yoklamaTypes[0].id;
  state.selectedSessionId = autoPickSessionId(getYoklamaType(state.selectedTypeId));

  applyTheme(getEffectiveDeviceTheme(), false, true);
  applyBrandingToDom();
  loadDraftFromSaved();
}

async function ensureYearLoaded(yearStr) {
  const y = String(yearStr);
  if (!/^\d{4}$/.test(y) || state.loadedYears[y]) return;
  setLoading(true, `${y} yılı kayıtları getiriliyor...`);
  try {
    const res = await apiGet({ action: "getLogs", pin: state.pin, year: y });
    (res.logs || []).forEach((lg) => {
      const k = lg.rowKey || `${lg.date}|${lg.typeId}|${lg.sessionId}`;
      state.logsByKey[k] = { ...lg, notes: lg.notes || {} };
    });
    state.loadedYears[y] = true;
  } catch (err) { showToast("Yıl kayıtları alınamadı: " + err.message); }
  finally { setLoading(false); }
}

async function refreshFromServer() {
  setLoading(true, "Google Sheets ile senkronize ediliyor...");
  try {
    const yr = state.selectedDate ? state.selectedDate.slice(0, 4) : String(getTodayParts().year);
    const res = await apiGet({ action: "bootstrap", pin: state.pin, year: yr });
    hydrateAppData(state.pin, res);
    renderActiveTab();
    showToast("Veriler güncellendi.");
  } catch (err) { showToast("Yenileme hatası: " + err.message); }
  finally { setLoading(false); }
}

// ============================================================================
// YARDIMCI VERİ & HOCA EŞLEŞTİRME
// ============================================================================
function getYoklamaType(typeId) {
  return (state.settings.yoklamaTypes || []).find((t) => t.id === typeId) || state.settings.yoklamaTypes[0];
}
function getActiveStudents() { return state.students.filter((s) => s.active !== false); }
function getEligibleStudentsForType(typeObj) {
  const active = getActiveStudents();
  if (!typeObj || typeObj.targetMode === "all" || !Array.isArray(typeObj.targetValues) || !typeObj.targetValues.length) return active;
  const allowed = new Set(typeObj.targetValues.map((v) => String(v).toLowerCase()));
  if (typeObj.targetMode === "nevi") return active.filter((s) => allowed.has(String(s.nevi || "").toLowerCase()));
  if (typeObj.targetMode === "grup") return active.filter((s) => allowed.has(String(s.grup || "").toLowerCase()));
  return active;
}
function getTargetGroupsForType(typeObj) {
  if (!typeObj || typeObj.targetMode !== "grup") return [];
  return (Array.isArray(typeObj.targetValues) && typeObj.targetValues.length) ? typeObj.targetValues : getDistinctValues(getActiveStudents(), "grup");
}
function findHocaForGroup(groupName) {
  if (!groupName) return null;
  const target = String(groupName).trim().toLowerCase();
  return state.hocas.find((h) => h.active !== false && Array.isArray(h.groups) && h.groups.some((g) => g.toLowerCase() === target)) || null;
}
function shouldUseHocaGate(typeObj) {
  if (!typeObj) return false;
  if (typeObj.targetMode === "grup") return false;
  if (typeObj.targetMode === "nevi" && String(typeObj.assignedHoca || "").trim()) return false;
  return Boolean(typeObj.requireHoca);
}
function resolveEffectiveHoca(typeObj) {
  if (!typeObj) return { name: "", label: "Yoklamayı Alan", autoAssigned: false };
  const manual = state.selectedHocaByType[typeObj.id];
  if (manual) return { name: manual, label: "Yoklamayı Alan", autoAssigned: false };
  if (typeObj.targetMode === "nevi" && String(typeObj.assignedHoca || "").trim()) {
    return { name: String(typeObj.assignedHoca).trim(), label: "Nevi Sorumlusu", autoAssigned: true };
  }
  if (typeObj.targetMode === "grup") {
    const grp = state.selectedGroupByType[typeObj.id] || "";
    const hc = findHocaForGroup(grp);
    return hc ? { name: hc.name, label: `${grp} Hocası`, autoAssigned: true } : { name: "", label: "Hoca Seç", autoAssigned: false };
  }
  return { name: "", label: "Hoca Seç", autoAssigned: false };
}
function getDistinctValues(list, key) {
  const set = new Set();
  list.forEach((item) => { const v = String(item[key] || "").trim(); if (v) set.add(v); });
  return Array.from(set).sort((a, b) => a.localeCompare(b, "tr"));
}
function populateFilterSelect(selEl, values, allLabel, currentVal) {
  if (!selEl) return "ALL";
  selEl.innerHTML = [`<option value="ALL">${escHtml(allLabel)}</option>`, ...values.map((v) => `<option value="${escHtml(v)}">${escHtml(v)}</option>`)].join("");
  const valid = currentVal === "ALL" || values.includes(currentVal);
  selEl.value = valid ? currentVal : "ALL";
  return selEl.value;
}

// ============================================================================
// ANA SEKME GEÇİŞİ & AKILLI YOKLAMA BAŞLATMA (BOTTOM SHEET AKIŞI)
// ============================================================================
function switchMainTab(tabName, skipHistory = false) {
  const changed = state.activeTab !== tabName;
  state.activeTab = tabName;
  ["home", "yoklama", "raporlar", "yonetim"].forEach((t) => {
    const sec = $("tab" + t.charAt(0).toUpperCase() + t.slice(1));
    if (sec) sec.classList.toggle("hidden", t !== tabName);
  });
  document.querySelectorAll("[data-tab]").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-tab") === tabName);
  });
  document.body.classList.toggle("on-work-panel", tabName === "yoklama" || tabName === "raporlar");
  if (changed && !skipHistory && tabName !== "home") pushNavState("tab:" + tabName);
  renderActiveTab();
}

function renderActiveTab() {
  if (state.activeTab === "home") renderHomePage();
  else if (state.activeTab === "yoklama") renderYoklamaPage();
  else if (state.activeTab === "raporlar") renderReportsPage();
  else if (state.activeTab === "yonetim") renderYonetimPage();
}

function launchYoklamaFlow(typeId, sessionId = "", dateYmd = "") {
  const typeObj = getYoklamaType(typeId);
  if (!typeObj) return;
  const targetDate = dateYmd || getTodayParts().ymd;
  const targetSession = sessionId || autoPickSessionId(typeObj);

  // 1. Grup bazlı ve çoklu grupsa -> Grup Seçim Bottom Sheet aç
  if (typeObj.targetMode === "grup") {
    const groups = getTargetGroupsForType(typeObj);
    if (groups.length === 1) {
      state.selectedGroupByType[typeObj.id] = groups[0];
    } else if (groups.length > 1) {
      state.pendingLaunchAfterPick = { typeId: typeObj.id, sessionId: targetSession, date: targetDate };
      openGroupPickerSheet(typeObj);
      return;
    }
  }
  // 2. Hoca Seçim Kartı aktifse ve henüz hoca seçilmediyse -> Hoca Seçim Bottom Sheet aç
  if (shouldUseHocaGate(typeObj) && !state.selectedHocaByType[typeObj.id]) {
    state.pendingLaunchAfterPick = { typeId: typeObj.id, sessionId: targetSession, date: targetDate };
    openHocaPickerSheet(typeObj, false);
    return;
  }
  // 3. Doğrudan Yoklama ekranını aç
  enterAttendanceScreen(typeObj.id, targetSession, targetDate);
}

async function enterAttendanceScreen(typeId, sessionId, dateYmd) {
  if (dateYmd) await ensureYearLoaded(dateYmd.slice(0, 4));
  state.selectedTypeId = typeId;
  if (dateYmd) state.selectedDate = dateYmd;
  state.selectedSessionId = sessionId || autoPickSessionId(getYoklamaType(typeId));
  state.attNevi = "ALL";
  state.attGrup = "ALL";
  loadDraftFromSaved();
  switchMainTab("yoklama");
}

// ============================================================================
// PANEL 0: BENTO ZEN ANA SAYFA
// ============================================================================
function renderHomePage() {
  const today = getTodayParts().ymd;
  const primaryType = state.settings.yoklamaTypes[0];

  // 1. Camsı Hero Kartı (Ayrı Slogan + 2 Cam Kapsül)
  if ($("homeDatePill")) $("homeDatePill").textContent = formatDateTrLong(today);
  if ($("homeLiveStatusText")) $("homeLiveStatusText").textContent = state.isDemo ? "Önizleme • Yerel" : "Çevrimiçi • Canlı";
  applyBrandingToDom();

  // 2. Dinamik Vakit Akışı (v2.2 İnteraktif Kapsüller)
  const sessions = primaryType.sessions || [];
  let doneCount = 0;
  let nextPendingSession = null;
  sessions.forEach((sess) => {
    const lg = state.logsByKey[`${today}|${primaryType.id}|${sess.id}`];
    if (lg && Object.keys(lg.records || {}).length) doneCount++;
    else if (!nextPendingSession) nextPendingSession = sess;
  });

  const totalSess = sessions.length || 1;
  const pct = Math.round((doneCount / totalSess) * 100);
  const circ = 201.06;
  $("homeRingArc").setAttribute("stroke-dashoffset", String(circ - (circ * pct / 100)));
  $("homeRingFraction").textContent = `${doneCount}/${totalSess}`;
  $("homeRingPct").textContent = `%${pct}`;

  const autoSessId = autoPickSessionId(primaryType);
  const focusSess = nextPendingSession || sessions.find((x) => x.id === autoSessId) || sessions[0];
  const allDone = doneCount >= totalSess;

  $("homeNextVakitTitle").textContent = allDone ? "Bugünkü Vakitler Tamamlandı" : `${focusSess ? focusSess.name : ""} Vakti Yoklaması`;
  $("homeNextVakitBadge").textContent = allDone ? "Tamamlandı" : "Sıradaki Vakit";

  $("homeTimelineRail").innerHTML = sessions.map((sess) => {
    const lg = state.logsByKey[`${today}|${primaryType.id}|${sess.id}`];
    const isDone = Boolean(lg && Object.keys(lg.records || {}).length);
    const isCur = !allDone && focusSess && sess.id === focusSess.id;
    const cls = isDone ? "is-done" : (isCur ? "is-current" : "");
    return `<button type="button" class="vp-pill ${cls}" data-home-vakit="${escHtml(sess.id)}">
      <span>${escHtml(sess.name)}</span>${isDone ? SVG_ICONS.checkSm : ""}
    </button>`;
  }).join("");

  const effHoca = resolveEffectiveHoca(primaryType);
  $("homeStartCtaTitle").textContent = allDone ? "Yoklamaları İncele" : `${focusSess ? focusSess.name : ""} Yoklamasını Başlat`;
  $("homeStartCtaSub").textContent = effHoca.name ? `Sorumlu Hoca: ${effHoca.name}` : "Hoca seçilerek başlanır";
  $("homeStartAttendanceBtn").setAttribute("data-target-sess", focusSess ? focusSess.id : "");

  // 3. Zenginleştirilmiş 4 Bento Kartı (Katmanlı Gradyan + ↗ + Mini Barlar)
  const extraTypes = state.settings.yoklamaTypes.slice(1);
  const tiles = [];

  if (extraTypes.length) {
    extraTypes.forEach((et) => {
      let eDone = 0;
      et.sessions.forEach((ss) => {
        const lg = state.logsByKey[`${today}|${et.id}|${ss.id}`];
        if (lg && Object.keys(lg.records || {}).length) eDone++;
      });
      const subTxt = et.targetMode === "all" ? `${et.sessions.length} Oturum` : (et.targetValues.join(", ") || `${et.sessions.length} Oturum`);
      tiles.push(`<button type="button" class="bento-tile tile-mint" data-home-open-type="${escHtml(et.id)}">
        <div class="tile-top">
          <div>
            <div class="tile-title">${escHtml(et.name)}</div>
            <div class="tile-sub">${escHtml(subTxt)}</div>
          </div>
          <span class="tile-arrow">↗</span>
        </div>
        <span class="tile-pill">${eDone} / ${et.sessions.length} Bugün</span>
      </button>`);
    });
  } else {
    tiles.push(`<button type="button" class="bento-tile tile-mint" id="homeTileAddYoklama">
      <div class="tile-top">
        <div>
          <div class="tile-title">Ders / Ek Yoklama</div>
          <div class="tile-sub">Yeni yoklama türü tanımlayın</div>
        </div>
        <span class="tile-arrow">↗</span>
      </div>
      <span class="tile-pill is-dashed">+ Yoklama Ekle</span>
    </button>`);
  }

  const hocaDisplay = effHoca.name || (state.hocas.length ? state.hocas[0].name : "Hoca Seçilmedi");
  tiles.push(`<button type="button" class="bento-tile tile-sand" id="homeTileHoca">
    <div class="tile-top" style="margin-bottom:4px;">
      <div class="tile-title">Yoklama Sorumlusu</div>
      <span class="tile-arrow">↗</span>
    </div>
    <div class="tile-hoca-row">
      ${renderHocaAvatarSpan(hocaDisplay, "tile-hoca-av")}
      <div style="min-width:0;">
        <div class="tile-title" style="font-size:0.82rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(hocaDisplay)}</div>
        <div class="tile-sub" style="margin-top:1px;">${effHoca.name ? "Değiştir" : "Hoca Seç"}</div>
      </div>
    </div>
  </button>`);

  const wkDates = getWeekDates(today);
  const wkPcts = wkDates.map((d) => {
    let v = 0, tot = 0;
    primaryType.sessions.forEach((ss) => {
      const lg = state.logsByKey[`${d}|${primaryType.id}|${ss.id}`];
      if (!lg || !lg.records) return;
      Object.values(lg.records).forEach((code) => { tot++; if (code === "V" || code === "G") v++; });
    });
    return tot ? Math.round((v / tot) * 100) : null;
  });
  let wkSum = 0, wkCnt = 0;
  wkPcts.forEach((p) => { if (p !== null) { wkSum += p; wkCnt++; } });
  const wkAvg = wkCnt ? (wkSum / wkCnt).toFixed(1).replace(".", ",") : "0,0";
  const miniBarsSvg = buildHomeMiniBarsSvg(wkPcts, wkCnt > 0);

  tiles.push(`<button type="button" class="bento-tile tile-white" data-home-go="raporlar">
    <div class="tile-top" style="margin-bottom:4px;">
      <div>
        <div class="tile-title">Raporlar &amp; Excel</div>
        <div class="tile-sub">Haftalık %${wkAvg} Katılım</div>
      </div>
      <span class="tile-arrow">↗</span>
    </div>
    <div class="tile-rep-bottom">
      <span class="tile-pill" style="margin-top:0;">Raporu İncele →</span>
      ${miniBarsSvg}
    </div>
  </button>`);

  const activeHocaCnt = state.hocas.filter((h) => h.active !== false).length;
  tiles.push(`<button type="button" class="bento-tile tile-slate" data-home-go="yonetim">
    <div class="tile-top" style="margin-bottom:4px;">
      <div>
        <div class="tile-title">Kurum &amp; Yönetim</div>
        <div class="tile-sub">Logo, Tema, Excel &amp; Ayarlar</div>
      </div>
      <span class="tile-arrow">↗</span>
    </div>
    <div class="tile-pills-pair">
      <span class="tile-pill">${getActiveStudents().length} Talebe</span>
      <span class="tile-pill">${activeHocaCnt} Hoca</span>
    </div>
  </button>`);

  $("homeBentoGrid").innerHTML = tiles.join("");
  renderCriticalAlertCard($("homeCriticalCard"), $("homeCriticalBadge"), $("homeCriticalList"), primaryType.id);
}

function buildHomeMiniBarsSvg(vals, hasData) {
  const ghostHeights = [10, 16, 13, 21, 18, 25, 19];
  const bars = vals.slice(0, 7).map((v, i) => {
    const x = i * 10;
    const h = hasData ? (v === null ? 6 : Math.max(6, Math.round((v / 100) * 28))) : ghostHeights[i];
    const y = 30 - h;
    const fill = !hasData
      ? "rgba(15,41,66,0.14)"
      : (v === null ? "rgba(15,41,66,0.12)" : (i === 6 || v >= 90 ? "#C99738" : "#0F2942"));
    return `<rect x="${x}" y="${y}" width="6.5" height="${h}" rx="3" fill="${fill}"/>`;
  }).join("");
  return `<svg viewBox="0 0 68 32" class="mini-bars-svg" aria-hidden="true">${bars}</svg>`;
}

// ============================================================================
// BOTTOM SHEETS: HOCA SEÇİMİ & GRUP SEÇİMİ
// ============================================================================
function openHocaPickerSheet(typeObj, isChangingExisting = false) {
  const tObj = typeObj || getYoklamaType(state.selectedTypeId);
  $("hocaSheetTitle").textContent = isChangingExisting ? "Yoklamayı Alan Hocayı Değiştir" : "Yoklamayı Kim Alıyor?";
  $("hocaSheetSub").textContent = `${tObj.name} için sorumlu hocayı seçiniz`;

  const activeHocas = state.hocas.filter((h) => h.active !== false);
  const grid = $("hocaCardsGrid");
  if (!activeHocas.length) {
    grid.innerHTML = `<div class="card-sub" style="grid-column:1/-1;text-align:center;padding:8px 0;">Henüz kayıtlı hoca yok. Aşağıdan adınızı yazarak devam edebilirsiniz.</div>`;
    $("customHocaInputRow").classList.remove("hidden");
  } else {
    grid.innerHTML = activeHocas.map((h) => `
      <button type="button" class="sheet-pick-card" data-pick-hoca="${escHtml(h.name)}">
        ${renderHocaAvatarSpan(h, "sheet-avatar")}
        <div class="sheet-pick-name">${escHtml(h.name)}</div>
        <div class="sheet-pick-sub">${escHtml(h.role || (h.groups.length ? h.groups.join(", ") : "Görevli Hoca"))}</div>
      </button>
    `).join("");
    $("customHocaInputRow").classList.add("hidden");
  }
  $("quickHocaNameInput").value = "";
  $("hocaPickerSheet").classList.remove("hidden");
  pushNavState("sheet:hoca");
}

function openGroupPickerSheet(typeObj) {
  const tObj = typeObj || getYoklamaType(state.selectedTypeId);
  $("groupSheetTitle").textContent = `${tObj.name} — Grup Seçiniz`;
  const groups = getTargetGroupsForType(tObj);
  const activeStu = getActiveStudents();
  const targetDate = (state.pendingLaunchAfterPick && state.pendingLaunchAfterPick.date) || state.selectedDate || getTodayParts().ymd;
  const targetSess = (state.pendingLaunchAfterPick && state.pendingLaunchAfterPick.sessionId) || state.selectedSessionId;
  const curLog = state.logsByKey[`${targetDate}|${tObj.id}|${targetSess}`];
  const curRec = (curLog && curLog.records) || {};

  $("groupCardsGrid").innerHTML = groups.map((gName) => {
    const gStudents = activeStu.filter((s) => s.grup.toLowerCase() === gName.toLowerCase());
    const gHoca = findHocaForGroup(gName);
    const marked = gStudents.filter((s) => Boolean(curRec[s.id])).length;
    const isDone = gStudents.length > 0 && marked >= gStudents.length;
    return `<button type="button" class="sheet-pick-card" data-pick-group="${escHtml(gName)}">
      <span class="sheet-avatar">${escHtml(getInitials(gName))}</span>
      <div class="sheet-pick-name">${escHtml(gName)}</div>
      <div class="sheet-pick-sub">${escHtml(gHoca ? gHoca.name : "Hoca atanmadı")} • ${gStudents.length} talebe</div>
      <span class="sheet-done-pill ${isDone ? "" : "wait"}">${isDone ? "Tamamlandı" : `${marked}/${gStudents.length}`}</span>
    </button>`;
  }).join("");

  $("groupPickerSheet").classList.remove("hidden");
  pushNavState("sheet:group");
}

// ============================================================================
// PANEL 1: TEMİZ YOKLAMA EKRANI
// ============================================================================
function loadDraftFromSaved() {
  const typeObj = getYoklamaType(state.selectedTypeId);
  const gScope = (typeObj && typeObj.targetMode === "grup") ? (state.selectedGroupByType[typeObj.id] || "") : "";
  const key = `${state.selectedDate}|${state.selectedTypeId}|${state.selectedSessionId}`;
  const saved = state.logsByKey[key];
  const localDraft = readLocalDraft(state.selectedDate, state.selectedTypeId, state.selectedSessionId, gScope);
  if (localDraft) {
    state.draftRecords = { ...(saved && saved.records ? saved.records : {}), ...localDraft.records };
    state.draftNotes = { ...(saved && saved.notes ? saved.notes : {}), ...(localDraft.notes || {}) };
    state.hasLocalUnsavedDraft = true;
  } else {
    state.draftRecords = saved && saved.records ? { ...saved.records } : {};
    state.draftNotes = saved && saved.notes ? { ...saved.notes } : {};
    state.hasLocalUnsavedDraft = false;
  }
  state.isDraftDirty = false;
  state.autoLeaveAppliedIds = {};

  // v2.5 Otomatik İzin / Revir Doldurma (Kayıtlı durumu olmayan talebeler için)
  const activeStudents = getActiveStudents();
  activeStudents.forEach((st) => {
    const lv = getActiveLeaveForStudent(st.id, state.selectedDate);
    if (lv && !state.draftRecords[st.id]) {
      state.draftRecords[st.id] = lv.status === "H" ? "H" : "I";
      state.draftNotes[st.id] = formatLeaveRangeNote(lv);
      state.autoLeaveAppliedIds[st.id] = true;
    }
  });
}

function renderYoklamaPage() {
  const typeObj = getYoklamaType(state.selectedTypeId);
  if (!typeObj) return;
  if (!typeObj.sessions.some((s) => s.id === state.selectedSessionId)) {
    state.selectedSessionId = autoPickSessionId(typeObj);
    loadDraftFromSaved();
  }

  // 1. Camsı Başlık, Tarih & Hoca Şeridi
  if ($("attHeroTypeName")) $("attHeroTypeName").textContent = typeObj.name;
  $("slimDateLabel").textContent = formatDateSlim(state.selectedDate);
  renderWeekStrip(typeObj);

  const hocaInfo = resolveEffectiveHoca(typeObj);
  $("activeHocaName").textContent = hocaInfo.name || "Hoca Seç";
  applyHocaAvatarToEl($("activeHocaInitials"), hocaInfo.name || "H");
  $("activeHocaActionLbl").textContent = hocaInfo.autoAssigned ? "Vekil / Değiştir" : "Değiştir";

  const activeGrp = typeObj.targetMode === "grup" ? (state.selectedGroupByType[typeObj.id] || "") : "";
  const scopeBadge = $("activeGroupScopeBadge");
  if (activeGrp) { scopeBadge.textContent = activeGrp; scopeBadge.classList.remove("hidden"); }
  else { scopeBadge.classList.add("hidden"); }

  // 2. Kategori Sekmeleri
  $("yoklamaTypeTabs").innerHTML = state.settings.yoklamaTypes.map((t) => {
    const act = t.id === typeObj.id ? "active" : "";
    return `<button type="button" class="type-pill ${act}" data-select-type="${escHtml(t.id)}">${getTypeIconSvg(t.icon)}<span>${escHtml(t.name)}</span></button>`;
  }).join("");

  // 3. Segmented Vakit Sekmeleri
  $("sessionTabs").innerHTML = typeObj.sessions.map((s) => {
    const k = `${state.selectedDate}|${typeObj.id}|${s.id}`;
    const hasLog = Boolean(state.logsByKey[k] && Object.keys(state.logsByKey[k].records || {}).length);
    const act = s.id === state.selectedSessionId ? "active" : "";
    const doneCls = hasLog && !act ? "is-done" : "";
    return `<button type="button" class="session-tab ${act} ${doneCls}" data-select-session="${escHtml(s.id)}">
      <span>${escHtml(s.name)}</span>${hasLog ? SVG_ICONS.checkSm : ""}
    </button>`;
  }).join("");

  const curLog = state.logsByKey[`${state.selectedDate}|${typeObj.id}|${state.selectedSessionId}`];
  const hasSavedData = Boolean(curLog && Object.keys(curLog.records || {}).length);
  const metaEl = $("sessionSavedMeta");
  if (hasSavedData) {
    metaEl.classList.add("is-saved");
    const who = curLog.hocaName ? ` • ${escHtml(curLog.hocaName)}` : "";
    const tm = curLog.updatedAt ? ` (${escHtml(curLog.updatedAt.slice(11, 16))})` : "";
    metaEl.innerHTML = `<span class="saved-dot"></span> Kaydedildi${who}${tm}`;
    $("waInlineActions").classList.remove("hidden");
  } else {
    metaEl.classList.remove("is-saved");
    metaEl.innerHTML = `<span class="saved-dot"></span> Henüz bu vakit için kayıt girilmedi.`;
    $("waInlineActions").classList.add("hidden");
  }
  $("localDraftNotice").classList.toggle("hidden", !state.hasLocalUnsavedDraft);

  // Pasif gün uyarısı
  const dow = getDayOfWeek(state.selectedDate);
  const activeDays = Array.isArray(typeObj.activeDays) ? typeObj.activeDays : [1, 2, 3, 4, 5, 6, 0];
  const offNotice = $("inactiveDayNotice");
  if (!activeDays.includes(dow)) {
    offNotice.textContent = `${TR_DAYS_FULL[dow]} günü "${typeObj.name}" için tatil günü olarak ayarlıdır. İsterseniz yine de kayıt girebilirsiniz.`;
    offNotice.classList.remove("hidden");
  } else { offNotice.classList.add("hidden"); }

  // 4. Talebe Filtreleri & Birleşik Liste
  let eligible = getEligibleStudentsForType(typeObj);
  if (activeGrp) eligible = eligible.filter((s) => s.grup.toLowerCase() === activeGrp.toLowerCase());

  state.attNevi = populateFilterSelect($("attNeviFilter"), getDistinctValues(eligible, "nevi"), "Tüm Neviler", state.attNevi);
  const byNevi = state.attNevi === "ALL" ? eligible : eligible.filter((s) => s.nevi === state.attNevi);

  const grpEl = $("attGrupFilter");
  if (activeGrp) { grpEl.classList.add("hidden"); state.attGrup = "ALL"; }
  else { grpEl.classList.remove("hidden"); state.attGrup = populateFilterSelect(grpEl, getDistinctValues(byNevi, "grup"), "Tüm Gruplar", state.attGrup); }

  const q = state.attSearch.trim().toLowerCase();
  const visible = byNevi.filter((s) => {
    if (state.attGrup !== "ALL" && s.grup !== state.attGrup) return false;
    if (q && !(`${s.name} ${s.nevi} ${s.grup}`.toLowerCase().includes(q))) return false;
    return true;
  });

  renderUnifiedStudentList(visible, eligible, typeObj);
}

function renderWeekStrip(typeObj) {
  const todayYmd = getTodayParts().ymd;
  const weekDates = getWeekDates(state.selectedDate);
  const activeDays = Array.isArray(typeObj.activeDays) ? typeObj.activeDays : [1, 2, 3, 4, 5, 6, 0];
  const totalSess = (typeObj.sessions || []).length || 1;

  $("activeDateLabel").textContent = formatDateTrLong(state.selectedDate);
  $("activeWeekRange").textContent = `Hafta: ${formatDateTrShort(weekDates[0])} – ${formatDateTrShort(weekDates[6])}`;
  $("yoklamaDateInput").value = state.selectedDate;

  $("weekStrip").innerHTML = weekDates.map((dStr) => {
    const dt = parseYmd(dStr);
    const dow = dt.getUTCDay();
    let doneCount = 0;
    typeObj.sessions.forEach((s) => {
      const lg = state.logsByKey[`${dStr}|${typeObj.id}|${s.id}`];
      if (lg && Object.keys(lg.records || {}).length) doneCount++;
    });
    const stCls = doneCount >= totalSess ? "status-done" : (doneCount > 0 ? "status-part" : "");
    return `<button type="button" class="day-pill ${stCls} ${dStr === state.selectedDate ? "active" : ""} ${dStr === todayYmd ? "is-today" : ""} ${activeDays.includes(dow) ? "" : "is-off"}" data-pick-date="${dStr}">
      <span class="dp-wd">${TR_DAYS_SHORT[dow]}</span>
      <span class="dp-num">${dt.getUTCDate()}</span>
      <span class="dp-dot"></span>
    </button>`;
  }).join("");
}

function buildStudentNoteHtml(stId, val, noteText) {
  if (!val || val === "V") return "";
  return `<div class="stu-note-row" data-note-box="${escHtml(stId)}">
    <div class="stu-note-presets">
      ${getQuickNotePresets().map((p) => `<button type="button" class="note-preset-btn ${noteText === p ? "active" : ""}" data-note-preset="${escHtml(stId)}" data-preset-txt="${escHtml(p)}">${escHtml(p)}</button>`).join("")}
    </div>
    <input type="text" class="stu-note-input" data-note-input="${escHtml(stId)}" value="${escHtml(noteText || "")}" maxlength="120" placeholder="Kısa açıklama ekle (isteğe bağlı)..." />
  </div>`;
}

function renderUnifiedStudentList(visible, allEligible, typeObj) {
  const cardEl = $("studentAttendanceCard");
  const listEl = $("studentAttendanceList");
  const emptyEl = $("emptyStudentsNotice");
  const saveBar = $("stickySaveBar");

  if (!allEligible.length) {
    cardEl.classList.add("hidden");
    emptyEl.classList.remove("hidden");
    saveBar.classList.add("hidden");
    updateLiveCounters(visible, typeObj);
    return;
  }
  cardEl.classList.remove("hidden");
  emptyEl.classList.add("hidden");
  saveBar.classList.remove("hidden");

  if (!visible.length) {
    listEl.innerHTML = `<div class="card-sub" style="text-align:center;padding:24px;">Arama veya filtreye uygun talebe bulunamadı.</div>`;
    updateLiveCounters(visible, typeObj);
    return;
  }

  listEl.innerHTML = visible.map((st, idx) => {
    const val = state.draftRecords[st.id] || "";
    const noteTxt = state.draftNotes[st.id] || "";
    return `<div class="stu-row" data-stu-row="${escHtml(st.id)}">
      <div class="stu-row-main">
        <div class="stu-id-part">
          <span class="stu-avatar av-${idx % 5}">${escHtml(getInitials(st.name))}</span>
          <div class="stu-text-wrap">
            <div class="stu-name-txt">${escHtml(st.name)}${getActiveLeaveForStudent(st.id, state.selectedDate) ? `<span class="auto-leave-tag">Otomatik İzin</span>` : ""}</div>
            <div class="stu-meta-txt">${escHtml(st.nevi)} • ${escHtml(st.grup)}</div>
          </div>
        </div>
        <div class="seg-status-group ${typeObj.allowLate ? "has-late" : ""}">
          <button type="button" class="seg-st-btn ${val === "V" ? "active-V" : ""}" data-st-id="${escHtml(st.id)}" data-st-val="V">Var</button>
          <button type="button" class="seg-st-btn ${val === "Y" ? "active-Y" : ""}" data-st-id="${escHtml(st.id)}" data-st-val="Y">Yok</button>
          <button type="button" class="seg-st-btn ${val === "I" ? "active-I" : ""}" data-st-id="${escHtml(st.id)}" data-st-val="I">İzinli</button>
          <button type="button" class="seg-st-btn ${val === "H" ? "active-H" : ""}" data-st-id="${escHtml(st.id)}" data-st-val="H">Hasta</button>
          ${typeObj.allowLate ? `<button type="button" class="seg-st-btn ${val === "G" ? "active-G" : ""}" data-st-id="${escHtml(st.id)}" data-st-val="G">Geç</button>` : ""}
        </div>
      </div>
      ${buildStudentNoteHtml(st.id, val, noteTxt)}
    </div>`;
  }).join("");

  updateLiveCounters(visible, typeObj);
}

function updateLiveCounters(visibleList, typeObj) {
  let cV = 0, cY = 0, cI = 0, cH = 0, cG = 0, cE = 0;
  (visibleList || []).forEach((st) => {
    const v = state.draftRecords[st.id] || "";
    if (v === "V") cV++; else if (v === "Y") cY++; else if (v === "I") cI++; else if (v === "H") cH++; else if (v === "G") cG++; else cE++;
  });
  const tObj = typeObj || getYoklamaType(state.selectedTypeId);
  $("cntVar").textContent = cV;
  $("cntYok").textContent = cY;
  $("cntIzin").textContent = cI;
  $("cntHasta").textContent = cH;
  $("cntGec").textContent = cG;
  $("cntGecChip").classList.toggle("hidden", !(tObj && tObj.allowLate) && cG === 0);
  $("cntEmpty").textContent = cE;

  const total = (visibleList || []).length;
  const marked = cV + cY + cI + cH + cG;
  const pct = total ? Math.round((marked / total) * 100) : 0;
  $("attProgressFill").style.width = `${pct}%`;

  const sObj = tObj && tObj.sessions.find((s) => s.id === state.selectedSessionId);
  $("saveBarTitle").textContent = `${marked} / ${total} İşaretlendi`;
  $("saveBarSub").textContent = `${sObj ? sObj.name : ""} • ${formatDateSlim(state.selectedDate)}`;
}

function getCurrentlyVisibleStudents() {
  const typeObj = getYoklamaType(state.selectedTypeId);
  let eligible = getEligibleStudentsForType(typeObj);
  if (typeObj.targetMode === "grup" && state.selectedGroupByType[typeObj.id]) {
    const g = state.selectedGroupByType[typeObj.id].toLowerCase();
    eligible = eligible.filter((s) => s.grup.toLowerCase() === g);
  }
  const q = state.attSearch.trim().toLowerCase();
  return eligible.filter((s) => {
    if (state.attNevi !== "ALL" && s.nevi !== state.attNevi) return false;
    if (state.attGrup !== "ALL" && s.grup !== state.attGrup) return false;
    if (q && !(`${s.name} ${s.nevi} ${s.grup}`.toLowerCase().includes(q))) return false;
    return true;
  });
}

async function saveCurrentAttendance(opts = {}) {
  const typeObj = getYoklamaType(state.selectedTypeId);
  const visible = getCurrentlyVisibleStudents();
  if (!visible.length) { showToast("Kaydedilecek talebe bulunamadı."); return false; }

  const payloadRecords = {}; const payloadNotes = {}; let markedCount = 0;
  visible.forEach((st) => {
    const v = state.draftRecords[st.id];
    if (v) {
      payloadRecords[st.id] = v; markedCount++;
      payloadNotes[st.id] = (v !== "V" && state.draftNotes[st.id]) ? String(state.draftNotes[st.id]).trim() : "";
    }
  });
  if (!markedCount) { showToast("En az bir talebeyi işaretleyin veya 'Tümünü Var Yap' butonunu kullanın."); return false; }

  const hocaInfo = resolveEffectiveHoca(typeObj);
  const gScope = typeObj.targetMode === "grup" ? (state.selectedGroupByType[typeObj.id] || "") : "";
  const reqPayload = {
    action: "saveAttendance", pin: state.pin, date: state.selectedDate,
    typeId: typeObj.id, sessionId: state.selectedSessionId,
    hocaName: hocaInfo.name || "", groupScope: gScope, merge: true,
    records: payloadRecords, notes: payloadNotes
  };

  setLoading(true, "Yoklama kaydediliyor...");
  try {
    const res = await apiPost(reqPayload);
    if (res.record) {
      state.logsByKey[res.record.rowKey] = { ...res.record, notes: res.record.notes || {} };
      state.draftRecords = { ...res.record.records };
      state.draftNotes = { ...(res.record.notes || {}) };
    }
    if (res.auditEntry) {
      state.auditLogs = [res.auditEntry, ...(state.auditLogs || [])].slice(0, 150);
    }
    clearLocalDraft(state.selectedDate, typeObj.id, state.selectedSessionId, gScope);
    state.isDraftDirty = false;
    renderYoklamaPage();
    if (!opts || !opts.silentAfter) openWaConfirmModal("session");
    return true;
  } catch (_) {
    saveLocalDraft();
    enqueueOfflineAttendance(reqPayload);
    showToast("Bağlantı kesildi — Yoklama cihazda güvenle korundu.");
  } finally { setLoading(false); }
}

// ============================================================================
// KAYIT ONAYI & WHATSAPP ÖZET PENCERESİ
// ============================================================================
function buildWhatsAppSummaryText() {
  const typeObj = getYoklamaType(state.selectedTypeId);
  const sObj = typeObj.sessions.find((s) => s.id === state.selectedSessionId);
  const visible = getCurrentlyVisibleStudents();
  const hocaInfo = resolveEffectiveHoca(typeObj);
  const curLog = state.logsByKey[`${state.selectedDate}|${typeObj.id}|${state.selectedSessionId}`];
  const activeGrp = typeObj.targetMode === "grup" ? (state.selectedGroupByType[typeObj.id] || "") : "";

  const rec = (curLog && curLog.records) ? curLog.records : state.draftRecords;
  const notes = (curLog && curLog.notes) ? curLog.notes : state.draftNotes;

  let cV = 0, cY = 0, cI = 0, cH = 0, cG = 0;
  const yokList = []; const ihList = []; const gecList = [];
  visible.forEach((st) => {
    const v = rec[st.id];
    const n = notes[st.id] ? ` — ${notes[st.id]}` : "";
    if (v === "V") cV++;
    else if (v === "Y") { cY++; yokList.push(`• ${st.name} (${st.grup})${n}`); }
    else if (v === "I") { cI++; ihList.push(`• ${st.name} (İzinli)${n}`); }
    else if (v === "H") { cH++; ihList.push(`• ${st.name} (Hasta)${n}`); }
    else if (v === "G") { cG++; gecList.push(`• ${st.name} (${st.grup})${n}`); }
  });

  const lines = [
    `*${state.settings.schoolName}*`,
    `${typeObj.name} — ${sObj ? sObj.name : ""}`,
    `Tarih: ${formatDateTrLong(state.selectedDate)}`
  ];
  if (activeGrp) lines.push(`Grup: ${activeGrp}`);
  const alanHoca = hocaInfo.name || (curLog && curLog.hocaName) || "";
  if (alanHoca) lines.push(`Yoklamayı Alan: ${alanHoca}`);

  lines.push("");
  lines.push(`Var: ${cV}  |  Yok: ${cY}  |  İzinli: ${cI}  |  Hasta: ${cH}${cG > 0 ? "  |  Geç: " + cG : ""}`);
  if (yokList.length) {
    lines.push("", `*Yok Olan Talebeler (${yokList.length}):*`, ...yokList);
  } else {
    lines.push("", "Elhamdülillah, devamsız (Yok) talebe bulunmamaktadır.");
  }
  if (gecList.length) lines.push("", `*Geç Kalanlar (${gecList.length}):*`, ...gecList);
  if (ihList.length) lines.push("", `*İzinli / Hasta (${ihList.length}):*`, ...ihList);
  return lines.join("\n");
}

async function openWaConfirmModal(scope = "session") {
  state.waShareScope = scope === "daily" ? "daily" : "session";
  const todayYmd = getTodayParts().ymd;
  if (state.waShareScope === "daily") {
    const tObj = getYoklamaType(state.activeTab === "raporlar" ? state.repTypeId : state.settings.yoklamaTypes[0].id);
    const dYmd = state.activeTab === "yoklama" ? state.selectedDate : todayYmd;
    $("waConfirmTitle").textContent = "Günlük Genel Özet";
    $("waConfirmMeta").textContent = `${tObj.name} • ${formatDateTrLong(dYmd)}`;
    $("waPreviewBox").textContent = buildDailyGeneralSummaryText(tObj.id, dYmd);
  } else {
    const typeObj = getYoklamaType(state.selectedTypeId);
    const sObj = typeObj.sessions.find((s) => s.id === state.selectedSessionId);
    const hocaInfo = resolveEffectiveHoca(typeObj);
    $("waConfirmTitle").textContent = `${sObj ? sObj.name : ""} Yoklama Özeti`;
    $("waConfirmMeta").textContent = `${formatDateTrShort(state.selectedDate)}${hocaInfo.name ? " • " + hocaInfo.name : ""}`;
    $("waPreviewBox").textContent = buildWhatsAppSummaryText();
  }
  syncWaModalModeUi();
  $("waConfirmModal").classList.remove("hidden");
  pushNavState("modal:wa");
  await refreshWaCardImagePreview();
}

// ============================================================================
// PANEL 2: EXECUTIVE RAPORLAR DASHBOARD & İNTERAKTİF SVG GRAFİKLER
// ============================================================================
function computeMissingSessionsToday(typeObj) {
  const today = getTodayParts().ymd;
  const dow = getDayOfWeek(today);
  const activeDays = Array.isArray(typeObj.activeDays) ? typeObj.activeDays : [1, 2, 3, 4, 5, 6, 0];
  if (!activeDays.includes(dow)) return { isOffDay: true, missing: [], today };
  const missing = [];
  (typeObj.sessions || []).forEach((s) => {
    const lg = state.logsByKey[`${today}|${typeObj.id}|${s.id}`];
    if (!lg || !Object.keys(lg.records || {}).length) missing.push(s);
  });
  return { isOffDay: false, missing, today };
}

async function renderReportsPage() {
  const typeSel = $("repTypeSelect");
  typeSel.innerHTML = state.settings.yoklamaTypes.map((t) => `<option value="${escHtml(t.id)}">${escHtml(t.name)}</option>`).join("");
  if (!getYoklamaType(state.repTypeId)) state.repTypeId = state.settings.yoklamaTypes[0].id;
  typeSel.value = state.repTypeId;

  document.querySelectorAll(".pseg-btn").forEach((b) => b.classList.toggle("active", b.getAttribute("data-period") === state.repPeriod));
  $("repWeekDateInput").classList.toggle("hidden", state.repPeriod !== "haftalik");
  $("repMonthInput").classList.toggle("hidden", state.repPeriod !== "aylik");
  $("repYearSelect").classList.toggle("hidden", state.repPeriod !== "yillik");

  const curYear = getTodayParts().year;
  const yearOpts = [];
  for (let y = curYear + 1; y >= curYear - 4; y--) yearOpts.push(`<option value="${y}">${y} Yılı</option>`);
  $("repYearSelect").innerHTML = yearOpts.join("");
  $("repWeekDateInput").value = state.repWeekDate;
  $("repMonthInput").value = state.repMonth;
  $("repYearSelect").value = state.repYear;

  const neededYears = new Set();
  if (state.repPeriod === "haftalik") {
    const wd = getWeekDates(state.repWeekDate);
    neededYears.add(wd[0].slice(0, 4)); neededYears.add(wd[6].slice(0, 4));
    neededYears.add(addDaysYmd(wd[0], -7).slice(0, 4));
  } else if (state.repPeriod === "aylik") {
    neededYears.add(state.repMonth.slice(0, 4));
  } else {
    neededYears.add(state.repYear);
  }
  for (const yr of neededYears) await ensureYearLoaded(yr);

  const typeObj = getYoklamaType(state.repTypeId);
  const eligible = getReportStudentsForType(typeObj);
  state.repNevi = populateFilterSelect($("repNeviSelect"), getDistinctValues(eligible, "nevi"), "Tüm Neviler", state.repNevi);
  const byNevi = state.repNevi === "ALL" ? eligible : eligible.filter((s) => s.nevi === state.repNevi);
  state.repGrup = populateFilterSelect($("repGrupSelect"), getDistinctValues(byNevi, "grup"), "Tüm Gruplar", state.repGrup);
  const students = byNevi.filter((s) => state.repGrup === "ALL" || s.grup === state.repGrup);

  const model = computeReportModel(typeObj, students);
  state.lastReportModel = model;
  renderReportDashboardUi(model);
}

function getReportStudentsForType(typeObj) {
  // Aktif talebeler + geçmişte kaydı olan arşivlenmiş talebeler (Yıllık rapor bütünlüğü korunur)
  const recordedIds = new Set();
  Object.values(state.logsByKey).forEach((lg) => {
    if (lg.typeId !== typeObj.id || !lg.records) return;
    Object.keys(lg.records).forEach((sid) => recordedIds.add(sid));
  });
  const pool = state.students.filter((s) => s.active !== false || recordedIds.has(s.id));
  if (!typeObj || typeObj.targetMode === "all" || !Array.isArray(typeObj.targetValues) || !typeObj.targetValues.length) return pool;
  const allowed = new Set(typeObj.targetValues.map((v) => String(v).toLowerCase()));
  if (typeObj.targetMode === "nevi") return pool.filter((s) => allowed.has(String(s.nevi || "").toLowerCase()));
  if (typeObj.targetMode === "grup") return pool.filter((s) => allowed.has(String(s.grup || "").toLowerCase()));
  return pool;
}

function computePeriodRate(typeId, startDate, endDate, studentIds) {
  let present = 0, tot = 0;
  Object.values(state.logsByKey).forEach((lg) => {
    if (lg.typeId !== typeId || lg.date < startDate || lg.date > endDate) return;
    const rec = lg.records || {};
    studentIds.forEach((sid) => { if (rec[sid]) { tot++; if (rec[sid] === "V" || rec[sid] === "G") present++; } });
  });
  return tot ? (present / tot) * 100 : null;
}

function computeReportModel(typeObj, students) {
  let startDate = "", endDate = "", prevStart = "", prevEnd = "", prevLabel = "", periodLabel = "", dateList = [];
  if (state.repPeriod === "haftalik") {
    dateList = getWeekDates(state.repWeekDate);
    startDate = dateList[0]; endDate = dateList[6];
    prevStart = addDaysYmd(startDate, -7); prevEnd = addDaysYmd(endDate, -7); prevLabel = "geçen haftaya göre";
    periodLabel = `Haftalık Rapor (${formatDateTrShort(startDate)} – ${formatDateTrShort(endDate)} ${endDate.slice(0, 4)})`;
  } else if (state.repPeriod === "aylik") {
    const [y, m] = state.repMonth.split("-").map(Number);
    const dim = getDaysInMonth(y, m);
    for (let d = 1; d <= dim; d++) dateList.push(`${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`);
    startDate = dateList[0]; endDate = dateList[dateList.length - 1];
    const pDt = new Date(Date.UTC(y, m - 2, 1));
    const py = pDt.getUTCFullYear(), pm = pDt.getUTCMonth() + 1;
    prevStart = `${py}-${String(pm).padStart(2, "0")}-01`;
    prevEnd = `${py}-${String(pm).padStart(2, "0")}-${String(getDaysInMonth(py, pm)).padStart(2, "0")}`;
    prevLabel = "geçen aya göre";
    periodLabel = `Aylık Rapor (${TR_MONTHS_FULL[m - 1]} ${y})`;
  } else {
    const y = Number(state.repYear);
    startDate = `${y}-01-01`; endDate = `${y}-12-31`;
    prevStart = `${y - 1}-01-01`; prevEnd = `${y - 1}-12-31`; prevLabel = "geçen yıla göre";
    periodLabel = `Yıllık Rapor (${y})`;
  }

  const matchedLogs = Object.values(state.logsByKey).filter((lg) =>
    lg.typeId === typeObj.id && lg.date >= startDate && lg.date <= endDate
  ).sort((a, b) => (a.date + a.sessionId).localeCompare(b.date + b.sessionId));

  const sessNameById = {};
  typeObj.sessions.forEach((s) => { sessNameById[s.id] = s.name; });

  const stuStats = {};
  students.forEach((s) => {
    stuStats[s.id] = { student: s, V: 0, Y: 0, I: 0, H: 0, G: 0, total: 0, pct: 0, byDateSession: {}, byDate: {}, byMonth: {}, notesList: [] };
  });
  const sessStats = {};
  typeObj.sessions.forEach((s) => { sessStats[s.id] = { id: s.id, label: s.name, V: 0, Y: 0, I: 0, H: 0, G: 0, total: 0 }; });

  const grpStats = {}; const hocaStats = {}; const trendBuckets = {}; const absenceNotesLog = [];
  if (state.repPeriod === "haftalik") {
    dateList.forEach((d) => {
      const dt = parseYmd(d);
      trendBuckets[d] = { label: `${TR_DAYS_SHORT[dt.getUTCDay()]} ${dt.getUTCDate()}`, V: 0, Y: 0, I: 0, H: 0, G: 0, total: 0 };
    });
  } else if (state.repPeriod === "aylik") {
    for (let w = 1; w <= 5; w++) trendBuckets[String(w)] = { label: `${w}. Hafta`, V: 0, Y: 0, I: 0, H: 0, G: 0, total: 0 };
  } else {
    for (let m = 1; m <= 12; m++) trendBuckets[String(m).padStart(2, "0")] = { label: TR_MONTHS_SHORT[m - 1], V: 0, Y: 0, I: 0, H: 0, G: 0, total: 0 };
  }

  let totV = 0, totY = 0, totI = 0, totH = 0, totG = 0;
  matchedLogs.forEach((lg) => {
    const rec = lg.records || {}; const lgNotes = lg.notes || {};
    const hName = lg.hocaName || "Belirtilmedi";
    hName.split(/\s*,\s*/).filter(Boolean).forEach((sh) => {
      if (!hocaStats[sh]) hocaStats[sh] = { name: sh, count: 0 };
      hocaStats[sh].count++;
    });

    const mKey = lg.date.slice(5, 7);
    const weekNum = String(Math.min(5, Math.ceil(Number(lg.date.slice(8, 10)) / 7)));
    const tKey = state.repPeriod === "haftalik" ? lg.date : (state.repPeriod === "aylik" ? weekNum : mKey);
    const sLabel = sessNameById[lg.sessionId] || lg.sessionId;

    students.forEach((st) => {
      const val = rec[st.id]; if (!val) return;
      const ss = stuStats[st.id];
      ss[val]++; ss.total++;
      ss.byDateSession[`${lg.date}|${lg.sessionId}`] = val;

      if (val !== "V") {
        const noteStr = String(lgNotes[st.id] || "").trim();
        if (noteStr) ss.notesList.push(`${formatDateTrShort(lg.date)} ${sLabel}: ${noteStr}`);
        absenceNotesLog.push({ date: lg.date, session: sLabel, studentName: st.name, nevi: st.nevi, grup: st.grup, status: val, note: noteStr, hocaName: hName });
      }
      if (!ss.byDate[lg.date]) ss.byDate[lg.date] = { V: 0, Y: 0, I: 0, H: 0, G: 0, total: 0 };
      ss.byDate[lg.date][val]++; ss.byDate[lg.date].total++;
      if (!ss.byMonth[mKey]) ss.byMonth[mKey] = { V: 0, Y: 0, I: 0, H: 0, G: 0, total: 0 };
      ss.byMonth[mKey][val]++; ss.byMonth[mKey].total++;

      if (!sessStats[lg.sessionId]) sessStats[lg.sessionId] = { id: lg.sessionId, label: sLabel, V: 0, Y: 0, I: 0, H: 0, G: 0, total: 0 };
      sessStats[lg.sessionId][val]++; sessStats[lg.sessionId].total++;

      const gKey = `${st.nevi} • ${st.grup}`;
      if (!grpStats[gKey]) grpStats[gKey] = { label: gKey, V: 0, Y: 0, I: 0, H: 0, G: 0, total: 0 };
      grpStats[gKey][val]++; grpStats[gKey].total++;

      if (trendBuckets[tKey]) { trendBuckets[tKey][val]++; trendBuckets[tKey].total++; }
      if (val === "V") totV++; else if (val === "Y") totY++; else if (val === "I") totI++; else if (val === "H") totH++; else if (val === "G") totG++;
    });
  });

  const grandTotal = totV + totY + totI + totH + totG;
  const overallPct = grandTotal ? ((totV + totG) / grandTotal) * 100 : 0;
  const prevRate = computePeriodRate(typeObj.id, prevStart, prevEnd, students.map((s) => s.id));
  const studentRows = Object.values(stuStats).filter((x) => x.student.active !== false || x.total > 0).map((x) => { x.pct = x.total ? ((x.V + x.G) / x.total) * 100 : 0; return x; });

  return {
    typeObj, period: state.repPeriod, periodLabel, startDate, endDate, dateList,
    neviFilter: state.repNevi, grupFilter: state.repGrup, students, matchedLogs,
    totals: { V: totV, Y: totY, I: totI, H: totH, G: totG, grandTotal, overallPct, prevRate, prevLabel },
    sessionList: Object.values(sessStats),
    trendList: Object.values(trendBuckets),
    groupList: Object.values(grpStats).sort((a, b) => (b.total ? (b.V + b.G) / b.total : 0) - (a.total ? (a.V + a.G) / a.total : 0)),
    hocaList: Object.values(hocaStats).sort((a, b) => b.count - a.count),
    studentRows, absenceNotesLog
  };
}

function renderSvgBarChart(containerEl, items) {
  if (!containerEl) return;
  if (!items.length) { containerEl.innerHTML = `<div class="card-sub">Veri bulunmuyor</div>`; return; }

  const W = Math.max(320, items.length * 54 + 48);
  const H = 196;
  const padL = 34, padR = 14, padT = 18, padB = 30;
  const chartW = W - padL - padR;
  const chartH = H - padT - padB;

  const gridLines = [0, 25, 50, 75, 100].map((v) => {
    const y = padT + chartH - (v / 100) * chartH;
    return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="currentColor" stroke-opacity="0.09" stroke-width="1"/>
            <text x="${padL - 6}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" font-size="9.5" fill="currentColor" fill-opacity="0.55">%${v}</text>`;
  }).join("");

  const slotW = chartW / items.length;
  const barW = Math.min(28, Math.max(12, slotW * 0.46));

  const bars = items.map((it, idx) => {
    const pct = it.total ? Math.round(((it.V + (it.G || 0)) / it.total) * 100) : 0;
    const bh = Math.max(it.total ? 4 : 0, (pct / 100) * chartH);
    const cx = padL + idx * slotW + slotW / 2;
    const x = cx - barW / 2;
    const y = padT + chartH - bh;
    const gradKey = `svgBarG_${containerEl.id}`;
    const fill = pct >= 90 ? `url(#${gradKey}_hi)` : (pct >= 75 ? `url(#${gradKey}_mid)` : "#DC2626");
    const tipData = escHtml(`${it.label}|%${pct}|Var: ${it.V} • Yok: ${it.Y} • İzinli: ${it.I} • Hasta: ${it.H}${it.G ? " • Geç: " + it.G : ""}`);
    const shortLbl = it.label.length > 8 ? it.label.slice(0, 7) + "…" : it.label;

    return `<g class="chart-bar-hit" data-tip="${tipData}">
      <rect x="${x.toFixed(1)}" y="${padT}" width="${barW.toFixed(1)}" height="${chartH}" rx="6" fill="currentColor" fill-opacity="0.045"/>
      <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="6" fill="${fill}"/>
      <text x="${cx.toFixed(1)}" y="${(H - 10).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="600" fill="currentColor" fill-opacity="0.7">${escHtml(shortLbl)}</text>
    </g>`;
  }).join("");

  const gk = `svgBarG_${containerEl.id}`;
  const isDarkTheme = document.body.getAttribute("data-theme") === "gece";
  const defs = `<defs>
    <linearGradient id="${gk}_hi" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${isDarkTheme ? "#F6DF98" : "#D5A243"}"/>
      <stop offset="100%" stop-color="${isDarkTheme ? "#C99738" : "#0F2942"}"/>
    </linearGradient>
    <linearGradient id="${gk}_mid" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#E5B74D"/>
      <stop offset="100%" stop-color="#9A6D1C"/>
    </linearGradient>
  </defs>`;
  containerEl.innerHTML = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${defs}${gridLines}${bars}</svg>`;
}

function renderReportDashboardUi(m) {
  const filterInfo = [m.neviFilter === "ALL" ? "Tüm Neviler" : m.neviFilter, m.grupFilter === "ALL" ? "Tüm Gruplar" : m.grupFilter].join(" • ");
  $("repPeriodSummaryLine").textContent = `${m.typeObj.name} • ${m.periodLabel} • ${filterInfo}`;

  // Bugün eksik çipleri
  const missInfo = computeMissingSessionsToday(m.typeObj);
  const missEl = $("repMissingTodayStrip");
  if (!missInfo.isOffDay && missInfo.missing.length) {
    missEl.classList.remove("hidden");
    missEl.innerHTML = `<span class="card-sub" style="margin:0;font-weight:700;">Bugün Eksik:</span>` +
      missInfo.missing.map((s) => `<button type="button" class="miss-chip-btn" data-jump-type-sess="${escHtml(m.typeObj.id)}|${escHtml(s.id)}">${escHtml(s.name)}</button>`).join("");
  } else { missEl.classList.add("hidden"); }

  // 4 KPI Kartı
  const pctStr = m.totals.overallPct.toFixed(1).replace(".", ",");
  $("kpiRateVal").textContent = `%${pctStr}`;
  $("kpiRateShort").textContent = `%${Math.round(m.totals.overallPct)}`;
  const circ = 175.93;
  $("kpiRingArc").setAttribute("stroke-dashoffset", String(circ - (circ * Math.min(100, m.totals.overallPct) / 100)));

  const deltaEl = $("kpiTrendDelta");
  if (m.totals.prevRate !== null && m.totals.grandTotal > 0) {
    const diff = m.totals.overallPct - m.totals.prevRate;
    const sign = diff >= 0 ? "+" : "";
    deltaEl.textContent = `${sign}%${diff.toFixed(1).replace(".", ",")} ${m.totals.prevLabel}`;
    deltaEl.classList.toggle("is-down", diff < 0);
  } else {
    deltaEl.textContent = `${m.students.length} talebe • ${m.matchedLogs.length} oturum`;
    deltaEl.classList.remove("is-down");
  }

  $("kpiVarVal").textContent = m.totals.V.toLocaleString("tr-TR");
  $("kpiVarSub").textContent = `${m.matchedLogs.length} kayıtlı oturum`;
  $("kpiYokVal").textContent = m.totals.Y.toLocaleString("tr-TR");
  const yokPct = m.totals.grandTotal ? ((m.totals.Y / m.totals.grandTotal) * 100).toFixed(1).replace(".", ",") : "0,0";
  $("kpiYokPct").textContent = `Devamsızlık Oranı: %${yokPct}`;
  $("kpiIzinHastaVal").textContent = (m.totals.I + m.totals.H).toLocaleString("tr-TR");
  $("kpiIzinHastaSub").textContent = `${m.totals.I} İzinli • ${m.totals.H} Hasta${m.totals.G ? " • " + m.totals.G + " Geç" : ""}`;
  renderCriticalAlertCard($("repCriticalCard"), $("repCriticalBadge"), $("repCriticalList"), m.typeObj.id);

  // İnteraktif SVG Grafikler
  renderSvgBarChart($("sessionBarChart"), m.sessionList);
  $("trendChartTitle").textContent = m.period === "haftalik" ? "7 Günlük Katılım Eğilimi" : (m.period === "aylik" ? "Haftalara Göre Aylık Eğilim" : "Aylık Katılım Eğilimi (Oca – Ara)");
  renderSvgBarChart($("trendBarChart"), m.trendList);

  // Grup Karşılaştırması
  $("groupCompareList").innerHTML = m.groupList.length ? m.groupList.map((g) => {
    const pct = g.total ? (((g.V + (g.G || 0)) / g.total) * 100).toFixed(1).replace(".", ",") : "0,0";
    const w = g.total ? Math.round(((g.V + (g.G || 0)) / g.total) * 100) : 0;
    return `<div class="chbar-row">
      <div class="chbar-top"><span>${escHtml(g.label)}</span><span>%${pct}</span></div>
      <div class="chbar-track"><div class="chbar-fill" style="width:${w}%"></div></div>
    </div>`;
  }).join("") : `<div class="card-sub">Bu dönem için grup verisi oluşmadı.</div>`;

  // Dikkat Gerektirenler (Avatar Liste)
  const topAbs = [...m.studentRows].filter((r) => r.Y > 0).sort((a, b) => b.Y - a.Y || a.pct - b.pct).slice(0, 5);
  $("topAbsentList").innerHTML = topAbs.length ? topAbs.map((r, i) => `
    <div class="arank-row clickable" data-open-student="${escHtml(r.student.id)}">
      <span class="stu-avatar av-${i % 5}">${escHtml(getInitials(r.student.name))}</span>
      <div class="arank-info">
        <div class="arank-name">${escHtml(r.student.name)}</div>
        <div class="arank-sub">${escHtml(r.student.nevi)} • ${escHtml(r.student.grup)} • %${Math.round(r.pct)}</div>
      </div>
      <span class="arank-pill bad">${r.Y} Yok</span><span class="tile-arrow" style="margin-left:4px;">↗</span>
    </div>
  `).join("") : `<div class="card-sub">Elhamdülillah, bu dönemde devamsız kaydı yok.</div>`;

  // En Düzenli Talebeler + Hoca Özeti
  const topReg = [...m.studentRows].filter((r) => r.total > 0).sort((a, b) => b.pct - a.pct || b.V - a.V).slice(0, 4);
  $("topRegularList").innerHTML = topReg.length ? topReg.map((r, i) => `
    <div class="arank-row clickable" data-open-student="${escHtml(r.student.id)}">
      <span class="stu-avatar av-${(i + 1) % 5}">${escHtml(getInitials(r.student.name))}</span>
      <div class="arank-info">
        <div class="arank-name">${escHtml(r.student.name)}</div>
        <div class="arank-sub">${r.V}/${r.total} Var • ${escHtml(r.student.grup)}</div>
      </div>
      <span class="arank-pill good">%${Math.round(r.pct)}</span>
    </div>
  `).join("") : `<div class="card-sub">Henüz kayıt yok.</div>`;

  $("hocaLogSummaryList").innerHTML = m.hocaList.length ? m.hocaList.slice(0, 8).map((h) =>
    `<span class="hoca-stat-pill" style="display:inline-flex;align-items:center;">${renderHocaAvatarSpan(h.name, "rep-hoca-av")}<span>${escHtml(h.name)} • ${h.count}</span></span>`
  ).join("") : `<span class="card-sub">Kayıt yok</span>`;

  renderReportStudentTable();
}

function renderReportStudentTable() {
  const m = state.lastReportModel;
  const tbody = $("repStudentTableBody");
  if (!m || !tbody) return;
  const showGec = Boolean(m.typeObj.allowLate || m.totals.G > 0);
  if ($("repColGecHead")) $("repColGecHead").classList.toggle("hidden", !showGec);
  const q = state.repTableSearch.trim().toLowerCase();
  const rows = m.studentRows.filter((r) => !q || `${r.student.name} ${r.student.nevi} ${r.student.grup} ${r.notesList.join(" ")}`.toLowerCase().includes(q));
  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="${showGec ? 11 : 10}" style="text-align:center;color:var(--muted);padding:18px;">Gösterilecek kayıt bulunamadı.</td></tr>`;
    return;
  }
  tbody.innerHTML = rows.map((r, idx) => {
    const pCls = r.pct >= 90 ? "pct-hi" : (r.pct >= 75 ? "pct-mid" : "pct-lo");
    const archTag = r.student.active === false ? ' <span class="soft-tag" style="font-size:0.62rem;">Arşiv</span>' : "";
    return `<tr>
      <td>${idx + 1}</td>
      <td><button type="button" class="stu-link-btn" data-open-student="${escHtml(r.student.id)}">${escHtml(r.student.name)}</button>${archTag}</td>
      <td>${escHtml(r.student.nevi)}</td>
      <td>${escHtml(r.student.grup)}</td>
      <td class="num">${r.V}</td><td class="num">${r.Y}</td><td class="num">${r.I}</td><td class="num">${r.H}</td>
      ${showGec ? `<td class="num">${r.G || 0}</td>` : ""}
      <td class="num"><span class="pct-pill ${pCls}">${r.total ? `%${r.pct.toFixed(1).replace(".", ",")}` : "—"}</span></td>
      <td class="note-cell-txt">${escHtml(r.notesList.slice(-2).join(" | ") || "—")}</td>
    </tr>`;
  }).join("");
}

// ============================================================================
// KURUMSAL EXCEL RAPORU (.XLSX — LOGOLU + 4 SEKMELİ + İMZA ALT BİLGİSİ)
// ============================================================================
function loadExternalScript(src, globalCheck) {
  return new Promise((resolve, reject) => {
    if (window[globalCheck]) { resolve(window[globalCheck]); return; }
    const sc = document.createElement("script");
    sc.src = src;
    sc.onload = () => window[globalCheck] ? resolve(window[globalCheck]) : reject(new Error(globalCheck + " yüklenemedi."));
    sc.onerror = () => reject(new Error("Kütüphane indirilemedi. İnternet bağlantınızı kontrol ediniz."));
    document.head.appendChild(sc);
  });
}

async function exportExecutiveExcel() {
  const m = state.lastReportModel;
  if (!m) { showToast("Önce rapor verilerinin yüklenmesini bekleyin."); return; }

  setLoading(true, "Kurumsal Excel raporu (.xlsx) hazırlanıyor...");
  try {
    const ExcelJS = await loadExternalScript("https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js", "ExcelJS");
    const wb = new ExcelJS.Workbook();
    wb.creator = state.settings.schoolName || "Talebe Yoklama Sistemi";
    wb.created = new Date();

    let embeddedLogoId = null;
    if (state.settings.logoData && /^data:image\/(png|jpeg|jpg);base64,/.test(state.settings.logoData)) {
      const ext = state.settings.logoData.includes("image/png") ? "png" : "jpeg";
      try { embeddedLogoId = wb.addImage({ base64: state.settings.logoData, extension: ext }); } catch (_) {}
    }

    const NAVY = "FF0F2942", NAVY_MID = "FF1A4066", GOLD = "FFC99738", CREAM = "FFFAF7F0", ZEBRA = "FFF5F7FA", BORDER_CLR = "FFD3DAE4";
    const thinBorder = {
      top: { style: "thin", color: { argb: BORDER_CLR } }, left: { style: "thin", color: { argb: BORDER_CLR } },
      bottom: { style: "thin", color: { argb: BORDER_CLR } }, right: { style: "thin", color: { argb: BORDER_CLR } }
    };
    const STATUS_STYLES = {
      V: { fill: "FFDCFCE7", font: "FF14532D", label: "V", full: "Var" },
      Y: { fill: "FFFEE2E2", font: "FF991B1B", label: "Y", full: "Yok" },
      I: { fill: "FFFEF3C7", font: "FF92400E", label: "İ", full: "İzinli" },
      H: { fill: "FFE0F2FE", font: "FF075985", label: "H", full: "Hasta" },
      G: { fill: "FFF3E8FF", font: "FF6B21A8", label: "G", full: "Geç Kaldı" }
    };
    const now = getTodayParts();
    const printStamp = `${now.ymd} ${String(now.hour).padStart(2, "0")}:${String(now.minute).padStart(2, "0")}`;

    function addExecutiveBanner(ws, colCount, subTitle) {
      ws.mergeCells(1, 1, 1, colCount);
      ws.mergeCells(2, 1, 2, colCount);
      ws.mergeCells(3, 1, 3, colCount);

      const c1 = ws.getCell(1, 1);
      c1.value = `${(state.settings.schoolName || "MEDRESE TALEBE YOKLAMA SİSTEMİ").toUpperCase()} — ${m.typeObj.name.toUpperCase()}`;
      c1.font = { name: "Calibri", size: 14, bold: true, color: { argb: "FFFFFFFF" } };
      c1.fill = { type: "pattern", pattern: "solid", fgColor: { argb: NAVY } };
      c1.alignment = { horizontal: "center", vertical: "middle" };
      ws.getRow(1).height = 32;

      const c2 = ws.getCell(2, 1);
      const slg = state.settings.slogan ? `${state.settings.slogan}  •  ` : "";
      c2.value = `${slg}${m.periodLabel}  •  ${subTitle}`;
      c2.font = { name: "Calibri", size: 10, bold: true, color: { argb: "FFF6DF98" } };
      c2.fill = { type: "pattern", pattern: "solid", fgColor: { argb: NAVY_MID } };
      c2.alignment = { horizontal: "center", vertical: "middle" };
      ws.getRow(2).height = 22;

      const c3 = ws.getCell(3, 1);
      const fNevi = m.neviFilter === "ALL" ? "Tüm Neviler" : m.neviFilter;
      const fGrup = m.grupFilter === "ALL" ? "Tüm Gruplar" : m.grupFilter;
      c3.value = `Filtre: ${fNevi} / ${fGrup}   |   Toplam Talebe: ${m.students.length}   |   Oluşturma: ${printStamp}`;
      c3.font = { name: "Calibri", size: 9.5, italic: true, color: { argb: "FF334155" } };
      c3.fill = { type: "pattern", pattern: "solid", fgColor: { argb: CREAM } };
      c3.alignment = { horizontal: "center", vertical: "middle" };
      c3.border = { bottom: { style: "medium", color: { argb: GOLD } } };
      ws.getRow(3).height = 20;

      if (embeddedLogoId !== null) {
        try { ws.addImage(embeddedLogoId, { tl: { col: 0.15, row: 0.12 }, ext: { width: 46, height: 46 } }); } catch (_) {}
      }
    }

    function addFooterSignature(ws, rowIdx, colCount) {
      const fTxt = String(state.settings.excelFooter || "").trim();
      if (!fTxt) return;
      ws.mergeCells(rowIdx, 1, rowIdx, colCount);
      const fc = ws.getCell(rowIdx, 1);
      fc.value = fTxt;
      fc.font = { name: "Calibri", size: 9.5, italic: true, color: { argb: "FF475569" } };
      fc.alignment = { horizontal: "right", vertical: "middle" };
      ws.getRow(rowIdx).height = 24;
    }

    // SHEET 1: ÖZET RAPOR
    const ws1 = wb.addWorksheet("Özet Rapor", { pageSetup: { paperSize: 9, orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0 } });
    addExecutiveBanner(ws1, 7, "Yönetici Özet & İstatistik Raporu");
    ws1.getRow(5).values = ["GENEL KATILIM ÖZETİ", "Var", "Yok", "İzinli", "Hasta", "Toplam", "Katılım %"];
    ws1.getRow(5).height = 24;
    for (let c = 1; c <= 7; c++) {
      const cell = ws1.getCell(5, c);
      cell.font = { name: "Calibri", size: 10.5, bold: true, color: { argb: "FFFFFFFF" } };
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: NAVY } };
      cell.alignment = { horizontal: c === 1 ? "left" : "center", vertical: "middle" };
      cell.border = thinBorder;
    }
    ws1.getRow(6).values = [m.typeObj.name, m.totals.V, m.totals.Y, m.totals.I, m.totals.H, m.totals.grandTotal, m.totals.grandTotal ? m.totals.overallPct / 100 : 0];
    ws1.getRow(6).height = 24;
    for (let c = 1; c <= 7; c++) {
      const cell = ws1.getCell(6, c);
      cell.font = { name: "Calibri", size: 11, bold: true, color: { argb: NAVY } };
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: CREAM } };
      cell.alignment = { horizontal: c === 1 ? "left" : "center", vertical: "middle" };
      cell.border = thinBorder; if (c === 7) cell.numFmt = "0.0%";
    }
    let curRow = 8;
    const writeSummaryTable = (title, rows) => {
      ws1.getRow(curRow).values = [title, "Var", "Yok", "İzinli", "Hasta", "Toplam", "Katılım %"];
      ws1.getRow(curRow).height = 23;
      for (let c = 1; c <= 7; c++) {
        const cell = ws1.getCell(curRow, c);
        cell.font = { name: "Calibri", size: 10, bold: true, color: { argb: "FFFFFFFF" } };
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: NAVY_MID } };
        cell.alignment = { horizontal: c === 1 ? "left" : "center", vertical: "middle" };
        cell.border = thinBorder;
      }
      curRow++;
      rows.forEach((it, i) => {
        ws1.getRow(curRow).values = [it.label, it.V, it.Y, it.I, it.H, it.total, it.total ? it.V / it.total : 0];
        ws1.getRow(curRow).height = 20;
        for (let c = 1; c <= 7; c++) {
          const cell = ws1.getCell(curRow, c);
          cell.font = { name: "Calibri", size: 10, bold: c === 1 || c === 7 };
          if (i % 2 === 1) cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: ZEBRA } };
          cell.alignment = { horizontal: c === 1 ? "left" : "center", vertical: "middle" };
          cell.border = thinBorder; if (c === 7) cell.numFmt = "0.0%";
        }
        curRow++;
      });
      curRow++;
    };
    writeSummaryTable("VAKİT / OTURUM DAĞILIMI", m.sessionList);
    writeSummaryTable("NEVİ & GRUP KARŞILAŞTIRMASI", m.groupList);
    addFooterSignature(ws1, curRow, 7);
    ws1.columns = [{ width: 32 }, { width: 12 }, { width: 12 }, { width: 12 }, { width: 12 }, { width: 14 }, { width: 15 }];

    // SHEET 2: TALEBE DETAY & MATRİS
    const ws2 = wb.addWorksheet("Talebe Detay & Matris", { pageSetup: { paperSize: 9, orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0 } });
    const baseHeaders = ["Sıra", "Talebe Ad Soyad", "Nevi", "Grup"];
    const tailHeaders = ["Var", "Yok", "İzinli", "Hasta", "Geç", "Katılım %"];

    if (m.period === "haftalik") {
      const sess = m.typeObj.sessions;
      const totalCols = 4 + (m.dateList.length * sess.length) + 6;
      addExecutiveBanner(ws2, totalCols, "7 Günlük Vakit Bazlı Matris  •  V: Var | Y: Yok | İ: İzinli | H: Hasta");
      ws2.getRow(5).height = 22; ws2.getRow(6).height = 20;
      for (let c = 1; c <= 4; c++) {
        ws2.mergeCells(5, c, 6, c);
        const cell = ws2.getCell(5, c); cell.value = baseHeaders[c - 1];
        cell.font = { name: "Calibri", size: 10, bold: true, color: { argb: "FFFFFFFF" } };
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: NAVY } };
        cell.alignment = { horizontal: "center", vertical: "middle" }; cell.border = thinBorder; ws2.getCell(6, c).border = thinBorder;
      }
      let colPtr = 5;
      m.dateList.forEach((dStr, dIdx) => {
        const dt = parseYmd(dStr);
        const startC = colPtr, endC = colPtr + sess.length - 1;
        if (endC > startC) ws2.mergeCells(5, startC, 5, endC);
        const topCell = ws2.getCell(5, startC);
        topCell.value = `${TR_DAYS_SHORT[dt.getUTCDay()]} ${dt.getUTCDate()} ${TR_MONTHS_SHORT[dt.getUTCMonth()]}`;
        topCell.font = { name: "Calibri", size: 9.5, bold: true, color: { argb: "FFFFFFFF" } };
        topCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: dIdx % 2 === 0 ? NAVY_MID : NAVY } };
        topCell.alignment = { horizontal: "center", vertical: "middle" }; topCell.border = thinBorder;
        sess.forEach((s) => {
          const sc = ws2.getCell(6, colPtr); sc.value = s.name.slice(0, 2);
          sc.font = { name: "Calibri", size: 8.5, bold: true, color: { argb: NAVY } };
          sc.fill = { type: "pattern", pattern: "solid", fgColor: { argb: CREAM } };
          sc.alignment = { horizontal: "center", vertical: "middle" }; sc.border = thinBorder;
          ws2.getColumn(colPtr).width = 4.3; colPtr++;
        });
      });
      tailHeaders.forEach((th, idx) => {
        const c = colPtr + idx; ws2.mergeCells(5, c, 6, c);
        const cell = ws2.getCell(5, c); cell.value = th;
        cell.font = { name: "Calibri", size: 9.5, bold: true, color: { argb: "FFFFFFFF" } };
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: NAVY } };
        cell.alignment = { horizontal: "center", vertical: "middle" }; cell.border = thinBorder; ws2.getCell(6, c).border = thinBorder;
        ws2.getColumn(c).width = idx === 5 ? 11 : 6.8;
      });
      ws2.views = [{ state: "frozen", xSplit: 2, ySplit: 6 }];
      let rIdx = 7;
      m.studentRows.forEach((sr, i) => {
        ws2.getRow(rIdx).height = 20;
        [i + 1, sr.student.name, sr.student.nevi, sr.student.grup].forEach((v, ci) => {
          const cell = ws2.getCell(rIdx, ci + 1); cell.value = v;
          cell.font = { name: "Calibri", size: 9.5, bold: ci === 1 };
          cell.alignment = { horizontal: ci === 0 ? "center" : "left", vertical: "middle" };
          if (i % 2 === 1) cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: ZEBRA } };
          cell.border = thinBorder;
        });
        let cPtr = 5;
        m.dateList.forEach((dStr) => {
          sess.forEach((s) => {
            const st = STATUS_STYLES[sr.byDateSession[`${dStr}|${s.id}`] || ""];
            const cell = ws2.getCell(rIdx, cPtr); cell.value = st ? st.label : "·";
            cell.font = { name: "Calibri", size: 9, bold: Boolean(st), color: { argb: st ? st.font : "FF94A3B8" } };
            if (st) cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: st.fill } };
            else if (i % 2 === 1) cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: ZEBRA } };
            cell.alignment = { horizontal: "center", vertical: "middle" }; cell.border = thinBorder; cPtr++;
          });
        });
        [sr.V, sr.Y, sr.I, sr.H, sr.G || 0, sr.total ? sr.pct / 100 : 0].forEach((v, ti) => {
          const cell = ws2.getCell(rIdx, cPtr + ti); cell.value = v;
          cell.font = { name: "Calibri", size: 9.5, bold: ti === 5 || (ti === 1 && v > 0), color: { argb: ti === 1 && v > 0 ? "FF991B1B" : NAVY } };
          cell.alignment = { horizontal: "center", vertical: "middle" };
          if (ti === 5) {
            cell.numFmt = "0.0%";
            cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: sr.total ? (sr.pct >= 90 ? "FFDCFCE7" : (sr.pct >= 75 ? "FFFEF3C7" : "FFFEE2E2")) : ZEBRA } };
          } else if (i % 2 === 1) cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: ZEBRA } };
          cell.border = thinBorder;
        });
        rIdx++;
      });
      addFooterSignature(ws2, rIdx + 1, totalCols);
      ws2.getColumn(1).width = 6; ws2.getColumn(2).width = 24; ws2.getColumn(3).width = 13; ws2.getColumn(4).width = 12;

    } else if (m.period === "aylik") {
      const totalCols = 4 + m.dateList.length + 6;
      addExecutiveBanner(ws2, totalCols, "Aylık Gün Bazlı Katılım Matrisi (Günlük Var / Toplam Vakit)");
      ws2.getRow(5).values = [...baseHeaders, ...m.dateList.map((d) => String(Number(d.slice(8, 10)))), ...tailHeaders];
      ws2.getRow(5).height = 24;
      for (let c = 1; c <= totalCols; c++) {
        const cell = ws2.getCell(5, c);
        cell.font = { name: "Calibri", size: 9.5, bold: true, color: { argb: "FFFFFFFF" } };
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: NAVY } };
        cell.alignment = { horizontal: "center", vertical: "middle" }; cell.border = thinBorder;
      }
      ws2.views = [{ state: "frozen", xSplit: 2, ySplit: 5 }];
      let rIdx = 6;
      m.studentRows.forEach((sr, i) => {
        ws2.getRow(rIdx).height = 20;
        [i + 1, sr.student.name, sr.student.nevi, sr.student.grup].forEach((v, ci) => {
          const cell = ws2.getCell(rIdx, ci + 1); cell.value = v;
          cell.font = { name: "Calibri", size: 9.5, bold: ci === 1 };
          cell.alignment = { horizontal: ci === 0 ? "center" : "left", vertical: "middle" };
          if (i % 2 === 1) cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: ZEBRA } };
          cell.border = thinBorder;
        });
        let cPtr = 5;
        m.dateList.forEach((dStr) => {
          const dStat = sr.byDate[dStr]; const cell = ws2.getCell(rIdx, cPtr);
          if (dStat && dStat.total > 0) {
            const ratio = (dStat.V + (dStat.G || 0)) / dStat.total;
            cell.value = `${dStat.V}/${dStat.total}`;
            cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: ratio === 1 ? "FFDCFCE7" : (ratio >= 0.6 ? "FFFEF3C7" : "FFFEE2E2") } };
            cell.font = { name: "Calibri", size: 8.5, bold: true, color: { argb: ratio === 1 ? "FF14532D" : (ratio >= 0.6 ? "FF92400E" : "FF991B1B") } };
          } else {
            cell.value = "·"; cell.font = { name: "Calibri", size: 8.5, color: { argb: "FF94A3B8" } };
            if (i % 2 === 1) cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: ZEBRA } };
          }
          cell.alignment = { horizontal: "center", vertical: "middle" }; cell.border = thinBorder; ws2.getColumn(cPtr).width = 4.6; cPtr++;
        });
        [sr.V, sr.Y, sr.I, sr.H, sr.G || 0, sr.total ? sr.pct / 100 : 0].forEach((v, ti) => {
          const cell = ws2.getCell(rIdx, cPtr + ti); cell.value = v;
          cell.font = { name: "Calibri", size: 9.5, bold: ti === 5 || (ti === 1 && v > 0) };
          cell.alignment = { horizontal: "center", vertical: "middle" };
          if (ti === 5) {
            cell.numFmt = "0.0%";
            cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: sr.total ? (sr.pct >= 90 ? "FFDCFCE7" : (sr.pct >= 75 ? "FFFEF3C7" : "FFFEE2E2")) : ZEBRA } };
          }
          cell.border = thinBorder; ws2.getColumn(cPtr + ti).width = ti === 5 ? 11 : 6.8;
        });
        rIdx++;
      });
      addFooterSignature(ws2, rIdx + 1, totalCols);
      ws2.getColumn(1).width = 6; ws2.getColumn(2).width = 24; ws2.getColumn(3).width = 13; ws2.getColumn(4).width = 12;

    } else {
      const totalCols = 4 + 12 + 6;
      addExecutiveBanner(ws2, totalCols, "Yıllık Aylar Bazında Katılım Matrisi (Oca – Ara %)");
      ws2.getRow(5).values = [...baseHeaders, ...TR_MONTHS_SHORT, ...tailHeaders];
      ws2.getRow(5).height = 24;
      for (let c = 1; c <= totalCols; c++) {
        const cell = ws2.getCell(5, c);
        cell.font = { name: "Calibri", size: 10, bold: true, color: { argb: "FFFFFFFF" } };
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: NAVY } };
        cell.alignment = { horizontal: "center", vertical: "middle" }; cell.border = thinBorder;
      }
      ws2.views = [{ state: "frozen", xSplit: 2, ySplit: 5 }];
      let rIdx = 6;
      m.studentRows.forEach((sr, i) => {
        ws2.getRow(rIdx).height = 21;
        [i + 1, sr.student.name, sr.student.nevi, sr.student.grup].forEach((v, ci) => {
          const cell = ws2.getCell(rIdx, ci + 1); cell.value = v;
          cell.font = { name: "Calibri", size: 10, bold: ci === 1 };
          cell.alignment = { horizontal: ci === 0 ? "center" : "left", vertical: "middle" };
          if (i % 2 === 1) cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: ZEBRA } };
          cell.border = thinBorder;
        });
        for (let mo = 1; mo <= 12; mo++) {
          const ms = sr.byMonth[String(mo).padStart(2, "0")];
          const c = 4 + mo; const cell = ws2.getCell(rIdx, c);
          if (ms && ms.total > 0) {
            const ratio = (ms.V + (ms.G || 0)) / ms.total; cell.value = ratio; cell.numFmt = "0%";
            cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: ratio >= 0.9 ? "FFDCFCE7" : (ratio >= 0.75 ? "FFFEF3C7" : "FFFEE2E2") } };
            cell.font = { name: "Calibri", size: 9.5, bold: true, color: { argb: ratio >= 0.9 ? "FF14532D" : (ratio >= 0.75 ? "FF92400E" : "FF991B1B") } };
          } else {
            cell.value = "—"; cell.font = { name: "Calibri", size: 9.5, color: { argb: "FF94A3B8" } };
            if (i % 2 === 1) cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: ZEBRA } };
          }
          cell.alignment = { horizontal: "center", vertical: "middle" }; cell.border = thinBorder; ws2.getColumn(c).width = 6.8;
        }
        [sr.V, sr.Y, sr.I, sr.H, sr.G || 0, sr.total ? sr.pct / 100 : 0].forEach((v, ti) => {
          const c = 17 + ti; const cell = ws2.getCell(rIdx, c); cell.value = v;
          cell.font = { name: "Calibri", size: 10, bold: ti === 5 || (ti === 1 && v > 0) };
          cell.alignment = { horizontal: "center", vertical: "middle" };
          if (ti === 5) {
            cell.numFmt = "0.0%";
            cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: sr.total ? (sr.pct >= 90 ? "FFDCFCE7" : (sr.pct >= 75 ? "FFFEF3C7" : "FFFEE2E2")) : ZEBRA } };
          }
          cell.border = thinBorder; ws2.getColumn(c).width = ti === 5 ? 11.5 : 7.2;
        });
        rIdx++;
      });
      addFooterSignature(ws2, rIdx + 1, totalCols);
      ws2.getColumn(1).width = 6; ws2.getColumn(2).width = 25; ws2.getColumn(3).width = 13; ws2.getColumn(4).width = 12;
    }

    // SHEET 3: VAKİT & HOCA KAYITLARI
    const ws3 = wb.addWorksheet("Vakit & Hoca Kayıtları", { pageSetup: { paperSize: 9, orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0 } });
    addExecutiveBanner(ws3, 9, "Oturum Bazlı Kayıt Geçmişi ve Yoklamayı Alan Hocalar");
    ws3.getRow(5).values = ["Tarih", "Gün", "Vakit / Oturum", "Yoklamayı Alan Hoca", "Var", "Yok", "İzinli", "Hasta", "Katılım %"];
    ws3.getRow(5).height = 24;
    for (let c = 1; c <= 9; c++) {
      const cell = ws3.getCell(5, c);
      cell.font = { name: "Calibri", size: 10, bold: true, color: { argb: "FFFFFFFF" } };
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: NAVY } };
      cell.alignment = { horizontal: "center", vertical: "middle" }; cell.border = thinBorder;
    }
    ws3.views = [{ state: "frozen", ySplit: 5 }];
    const sessNameById = {}; m.typeObj.sessions.forEach((s) => { sessNameById[s.id] = s.name; });
    let r3 = 6;
    m.matchedLogs.forEach((lg, idx) => {
      let cV = 0, cY = 0, cI = 0, cH = 0;
      m.students.forEach((st) => { const val = (lg.records || {})[st.id]; if (val === "V") cV++; else if (val === "Y") cY++; else if (val === "I") cI++; else if (val === "H") cH++; });
      const tot = cV + cY + cI + cH;
      ws3.getRow(r3).values = [lg.date, TR_DAYS_FULL[getDayOfWeek(lg.date)], sessNameById[lg.sessionId] || lg.sessionId, lg.hocaName || "—", cV, cY, cI, cH, tot ? cV / tot : 0];
      ws3.getRow(r3).height = 20;
      for (let c = 1; c <= 9; c++) {
        const cell = ws3.getCell(r3, c);
        cell.font = { name: "Calibri", size: 9.5, bold: c === 4 || c === 9 };
        if (idx % 2 === 1) cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: ZEBRA } };
        cell.alignment = { horizontal: (c === 3 || c === 4) ? "left" : "center", vertical: "middle" };
        cell.border = thinBorder; if (c === 9) cell.numFmt = "0.0%";
      }
      r3++;
    });
    addFooterSignature(ws3, r3 + 1, 9);
    ws3.columns = [{ width: 13 }, { width: 13 }, { width: 18 }, { width: 24 }, { width: 9 }, { width: 9 }, { width: 9 }, { width: 9 }, { width: 12 }];

    // SHEET 4: DEVAMSIZLIK & AÇIKLAMALAR
    const ws4 = wb.addWorksheet("Devamsızlık & Açıklamalar", { pageSetup: { paperSize: 9, orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0 } });
    addExecutiveBanner(ws4, 8, "Yok / İzinli / Hasta Kayıtları ve Açıklama Notları");
    ws4.getRow(5).values = ["Tarih", "Vakit / Oturum", "Talebe Ad Soyad", "Nevi", "Grup", "Durum", "Açıklama / Not", "Yoklamayı Alan Hoca"];
    ws4.getRow(5).height = 24;
    for (let c = 1; c <= 8; c++) {
      const cell = ws4.getCell(5, c);
      cell.font = { name: "Calibri", size: 10, bold: true, color: { argb: "FFFFFFFF" } };
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: NAVY } };
      cell.alignment = { horizontal: "center", vertical: "middle" }; cell.border = thinBorder;
    }
    ws4.views = [{ state: "frozen", ySplit: 5 }];
    let r4 = 6;
    m.absenceNotesLog.forEach((item, idx) => {
      const stInfo = STATUS_STYLES[item.status] || { fill: ZEBRA, font: NAVY, full: item.status };
      ws4.getRow(r4).values = [item.date, item.session, item.studentName, item.nevi, item.grup, stInfo.full, item.note || "—", item.hocaName || "—"];
      ws4.getRow(r4).height = 20;
      for (let c = 1; c <= 8; c++) {
        const cell = ws4.getCell(r4, c);
        cell.font = { name: "Calibri", size: 9.5, bold: c === 3 || c === 6, color: { argb: c === 6 ? stInfo.font : NAVY } };
        if (c === 6) cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: stInfo.fill } };
        else if (idx % 2 === 1) cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: ZEBRA } };
        cell.alignment = { horizontal: (c === 3 || c === 7 || c === 8) ? "left" : "center", vertical: "middle" }; cell.border = thinBorder;
      }
      r4++;
    });
    addFooterSignature(ws4, r4 + 1, 8);
    ws4.columns = [{ width: 13 }, { width: 15 }, { width: 24 }, { width: 13 }, { width: 12 }, { width: 11 }, { width: 28 }, { width: 20 }];

    const buf = await wb.xlsx.writeBuffer();
    const blob = new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    const a = document.createElement("a");
    const periodSlug = m.period === "haftalik" ? `haftalik_${m.startDate}` : (m.period === "aylik" ? `aylik_${state.repMonth}` : `yillik_${state.repYear}`);
    a.href = URL.createObjectURL(blob);
    a.download = `Yoklama_Raporu_${slugifyId(m.typeObj.name)}_${periodSlug}.xlsx`;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    showToast("4 sekmeli kurumsal Excel raporu indirildi.");
  } catch (err) { showToast("Excel oluşturma hatası: " + err.message); }
  finally { setLoading(false); }
}

// ============================================================================
// PANEL 3: YÖNETİCİ PANELİ & KURUM KİMLİĞİ CANLI ÖNİZLEME
// ============================================================================
function renderYonetimPage() {
  const isAdmin = state.role === "admin";
  $("adminLockCard").classList.toggle("hidden", isAdmin);
  $("adminWorkspace").classList.toggle("hidden", !isAdmin);
  if (!isAdmin) return;

  $("mobStuBadge").textContent = String(getActiveStudents().length);
  $("mobHocaBadge").textContent = String(state.hocas.length);
  if ($("mobLeaveBadge")) $("mobLeaveBadge").textContent = String((state.leaves || []).length);
  $("adminWorkspace").classList.toggle("mobile-in-sub", state.adminMobileInSub);
  renderAdminSubpanel(state.activeAdminTab);
}

function openAdminSubtab(subName, enterMobileSub = true) {
  state.activeAdminTab = subName;
  if (enterMobileSub && window.innerWidth < 768) {
    state.adminMobileInSub = true;
    $("adminWorkspace").classList.add("mobile-in-sub");
    pushNavState("admin:" + subName);
  }
  renderAdminSubpanel(subName);
}

function renderAdminSubpanel(subName) {
  document.querySelectorAll(".side-nav-btn").forEach((b) => b.classList.toggle("active", b.getAttribute("data-atab") === subName));
  ["branding", "types", "excel", "students", "hocas", "leaves", "term", "audit", "settings"].forEach((k) => {
    const el = $("atab" + k.charAt(0).toUpperCase() + k.slice(1));
    if (el) el.classList.toggle("hidden", k !== subName);
  });

  if (subName === "branding") loadBrandingEditor();
  else if (subName === "types") renderAdminTypesList();
  else if (subName === "students") renderAdminStudentsList();
  else if (subName === "hocas") renderAdminHocasList();
  else if (subName === "leaves") renderAdminLeavesPanel();
  else if (subName === "term") renderAdminTermPanel();
  else if (subName === "audit") renderAdminAuditPanel();
  else if (subName === "settings") {
    $("setTimezoneSelect").value = getTz();
    $("setHocaPinInput").value = "";
    $("setAdminPinInput").value = "";
    if ($("setCritConsecInput")) $("setCritConsecInput").value = String(state.settings.critConsec || 3);
    if ($("setCritWeeklyInput")) $("setCritWeeklyInput").value = String(state.settings.critWeekly || 5);
    if ($("setQuickNotesInput")) $("setQuickNotesInput").value = state.settings.quickNotes || NOTE_PRESETS.join(", ");
  }
}

function loadBrandingEditor() {
  const s = state.settings;
  state.brandingDraft = {
    logoData: s.logoData || "",
    bgData: s.bgData || "",
    bgDim: Number(s.bgDim != null ? s.bgDim : 42),
    bgBlur: Number(s.bgBlur != null ? s.bgBlur : 3),
    seasonMode: s.seasonMode || "auto",
    defaultTheme: s.defaultTheme || "istanbul"
  };
  $("brandSchoolNameInput").value = s.schoolName || "";
  $("brandSloganInput").value = s.slogan || "";
  $("brandBgDimInput").value = String(state.brandingDraft.bgDim);
  $("brandBgBlurInput").value = String(state.brandingDraft.bgBlur);
  $("brandSeasonModeSelect").value = state.brandingDraft.seasonMode;
  $("brandPatternSelect").value = s.bgPattern || "sade";
  $("brandExcelFooterInput").value = s.excelFooter || "";
  syncBrandingLivePreview();
}

function syncBrandingLivePreview() {
  const d = state.brandingDraft;
  renderLogoInto($("brandLogoThumb"), d.logoData);
  renderLogoInto($("previewLogoBox"), d.logoData);

  const bgThumb = $("brandBgThumb");
  const bgPh = $("brandBgPlaceholder");
  const prevBg = $("previewBgPhoto");
  if (d.bgData) {
    bgThumb.style.backgroundImage = `url("${d.bgData}")`;
    bgPh.classList.add("hidden");
  } else {
    bgThumb.style.backgroundImage = "";
    bgPh.classList.remove("hidden");
  }
  const prevSeason = resolveActiveSeasonKey(d.seasonMode || "auto");
  const isPrevPhoto = prevSeason === "photo" && Boolean(d.bgData);
  prevBg.style.backgroundImage = isPrevPhoto ? `url("${d.bgData}")` : "";
  $("brandBgDimVal").textContent = `%${d.bgDim}`;
  $("brandBgBlurVal").textContent = `${d.bgBlur}px`;
  prevBg.style.filter = isPrevPhoto ? `blur(${d.bgBlur}px)` : "none";
  $("previewBgOverlay").style.opacity = String(Math.max(0.22, (d.bgDim + 16) / 100));
  $("previewSchoolName").textContent = ($("brandSchoolNameInput").value.trim() || "ROWHA SHAHJALAL").toUpperCase();
  $("previewSlogan").textContent = $("brandSloganInput").value.trim() || "İlim • Ahlak • İstikamet";

  const miniHero = $("livePhonePreview").querySelector(".mini-hero-preview");
  const themeColor = THEME_META_COLORS[d.defaultTheme] || "#0F2942";
  const previewMeshes = {
    kis: "radial-gradient(circle at 86% 24%, rgba(125,211,252,0.5), transparent 52%), linear-gradient(135deg, #091b2e, #1d5580)",
    ilkbahar: "radial-gradient(circle at 86% 72%, rgba(244,114,182,0.48), transparent 52%), linear-gradient(135deg, #0a3c32, #2b7b6e)",
    yaz: "radial-gradient(circle at 88% 20%, rgba(253,224,128,0.62), transparent 52%), linear-gradient(135deg, #0b223a, #9a6d1c)",
    sonbahar: "radial-gradient(circle at 86% 68%, rgba(234,88,12,0.55), transparent 52%), linear-gradient(135deg, #101c2e, #9c4616)"
  };
  if (miniHero) {
    miniHero.style.background = (!isPrevPhoto && previewMeshes[prevSeason])
      ? previewMeshes[prevSeason]
      : `linear-gradient(155deg, ${themeColor}, #1e476e)`;
  }
  document.querySelectorAll("[data-brand-theme]").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-brand-theme") === d.defaultTheme);
  });
}

function renderAdminTypesList() {
  $("adminTypesList").innerHTML = state.settings.yoklamaTypes.map((t) => {
    const targetTxt = t.targetMode === "all" ? "Tüm Talebeler" : `${t.targetMode === "nevi" ? "Nevi" : "Grup"}: ${(t.targetValues || []).join(", ") || "Tümü"}`;
    const daysTxt = (t.activeDays || []).length === 7 ? "7 Gün Aktif" : (t.activeDays || []).map((d) => TR_DAYS_SHORT[d]).join(", ");

    let hocaCtrl = "";
    if (t.targetMode === "grup") hocaCtrl = `<span class="gold-soft-badge">Otomatik Grup Hocası</span>`;
    else if (t.targetMode === "nevi" && t.assignedHoca) hocaCtrl = `<span class="gold-soft-badge">Sorumlu: ${escHtml(t.assignedHoca)}</span>`;
    else hocaCtrl = `<button type="button" class="btn-outline-sm" data-toggle-req-hoca="${escHtml(t.id)}">Hoca Seçimi: ${t.requireHoca ? "Açık" : "Kapalı"}</button>`;

    return `<div class="type-admin-card">
      <div class="type-admin-top">
        <div class="type-admin-title">${getTypeIconSvg(t.icon)}<span>${escHtml(t.name)}</span></div>
        ${hocaCtrl}
      </div>
      <div class="type-admin-tags">
        <span class="mini-tag">Oturumlar (${t.sessions.length}): ${escHtml(t.sessions.map((s) => s.name).join(" • "))}</span>
        <span class="mini-tag">${escHtml(targetTxt)}</span>
        <span class="mini-tag">${escHtml(daysTxt)}</span>
      </div>
      <div class="type-admin-actions">
        <button type="button" class="btn-outline-sm" data-toggle-late="${escHtml(t.id)}">Geç Kaldı: ${t.allowLate ? "Açık" : "Kapalı"}</button>
        <button type="button" class="btn-outline-sm" data-add-vakit-for="${escHtml(t.id)}">+ Vakit Ekle</button>
        <button type="button" class="btn-outline-sm" data-edit-type="${escHtml(t.id)}">Düzenle</button>
        ${t.isDefault ? "" : `<button type="button" class="btn-danger-xs" data-del-type="${escHtml(t.id)}">Sil</button>`}
      </div>
    </div>`;
  }).join("");
}

function resetStudentForm() {
  $("editStuId").value = ""; $("newStuName").value = ""; $("newStuNevi").value = ""; $("newStuGrup").value = ""; $("newStuPhone").value = "";
  $("stuFormTitle").textContent = "Tekli veya Toplu Talebe Ekle";
  $("saveStuSubmitBtn").textContent = "Kaydet";
  $("cancelEditStuBtn").classList.add("hidden");
}

function renderAdminStudentsList() {
  const activeList = getActiveStudents();
  $("neviDatalist").innerHTML = getDistinctValues(state.students, "nevi").map((v) => `<option value="${escHtml(v)}"></option>`).join("");
  $("grupDatalist").innerHTML = getDistinctValues(state.students, "grup").map((v) => `<option value="${escHtml(v)}"></option>`).join("");
  const q = ($("adminStuSearch") ? $("adminStuSearch").value : "").trim().toLowerCase();
  const filtered = activeList.filter((s) => !q || `${s.name} ${s.nevi} ${s.grup} ${s.parentPhone || ""}`.toLowerCase().includes(q));
  $("adminStuCount").textContent = String(activeList.length);

  $("adminStudentsList").innerHTML = filtered.length ? filtered.map((s, idx) => `
    <div class="manage-row">
      <div>
        <div class="manage-row-name">${idx + 1}. ${escHtml(s.name)}</div>
        <div class="manage-row-sub">${escHtml(s.nevi)} • ${escHtml(s.grup)}${s.parentPhone ? " • Veli: " + escHtml(s.parentPhone) : ""}</div>
      </div>
      <div class="manage-row-btns">
        <button type="button" class="btn-outline-sm" data-edit-stu="${escHtml(s.id)}">Düzenle</button>
        <button type="button" class="btn-ghost-xs" data-archive-stu="${escHtml(s.id)}" title="Mezun / Ayrılan Arşivine Taşı">Arşivle</button>
        <button type="button" class="btn-danger-xs" data-del-stu="${escHtml(s.id)}">Sil</button>
      </div>
    </div>
  `).join("") : `<div class="card-sub">Kayıtlı aktif talebe bulunamadı.</div>`;
}

function renderHocaGroupQuickChecks(selectedGroups = []) {
  const grups = getDistinctValues(state.students, "grup");
  const wrap = $("hocaGroupQuickChecks");
  if (!grups.length) { wrap.innerHTML = `<span class="card-sub">Henüz talebe grubu yok. Yukarıya grup adı yazabilir veya Excel yükleyebilirsiniz.</span>`; return; }
  const selSet = new Set(selectedGroups.map((g) => g.toLowerCase()));
  wrap.innerHTML = `<span class="card-sub" style="width:100%;">Sorumlu Olduğu Gruplar:</span>` +
    grups.map((g) => `<label class="chk-pill"><input type="checkbox" class="hoca-grp-cb" value="${escHtml(g)}" ${selSet.has(g.toLowerCase()) ? "checked" : ""} /><span>${escHtml(g)}</span></label>`).join("");
}

function resetHocaForm() {
  $("editHocaId").value = ""; $("newHocaName").value = ""; $("newHocaRole").value = ""; $("newHocaGroupsInput").value = "";
  $("hocaFormTitle").textContent = "Hoca Ekle ve Sorumlu Gruplarını Eşleştir";
  $("saveHocaSubmitBtn").textContent = "Hoca Kaydet";
  $("cancelEditHocaBtn").classList.add("hidden");
  resetHocaPhotoEditor("");
  renderHocaGroupQuickChecks([]);
}

function renderAdminHocasList() {
  $("adminHocaCount").textContent = String(state.hocas.length);
  renderHocaGroupQuickChecks(normalizeGroupsArray($("newHocaGroupsInput").value));
  $("adminHocasList").innerHTML = state.hocas.length ? state.hocas.map((h) => `
    <div class="manage-row">
      <div class="manage-hoca-row-left">
        ${renderHocaAvatarSpan(h, "manage-hoca-av")}
        <div style="min-width:0;">
          <div class="manage-row-name">${escHtml(h.name)}</div>
          <div class="manage-row-sub">${escHtml(h.role || "Görevli Hoca")}${h.groups.length ? ` • Gruplar: ${escHtml(h.groups.join(", "))}` : ""}</div>
        </div>
      </div>
      <div class="manage-row-btns">
        <button type="button" class="btn-outline-sm" data-edit-hoca="${escHtml(h.id)}">Düzenle</button>
        <button type="button" class="btn-danger-xs" data-del-hoca="${escHtml(h.id)}">Sil</button>
      </div>
    </div>
  `).join("") : `<div class="card-sub">Henüz hoca eklenmedi.</div>`;
}

// ============================================================================
// EXCEL YEREL YÜKLEME (SHEETJS — GRUP HOCASI DAHİL)
// ============================================================================
async function downloadSampleExcelTemplate() {
  setLoading(true, "Örnek Excel şablonu hazırlanıyor...");
  try {
    const XLSX = await loadExternalScript("https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js", "XLSX");
    const wb = XLSX.utils.book_new();
    const ws1 = XLSX.utils.aoa_to_sheet([
      ["Ad Soyad", "Nevi", "Grup", "Grup Hocası", "Veli Telefon"],
      ["Abdullah Yılmaz", "Hafızlık", "1. Grup", "Yusuf Hoca", "8801711000001"],
      ["Ömer Faruk Demir", "Hafızlık", "1. Grup", "Yusuf Hoca", "8801711000002"],
      ["Ahmet Hamza Kaya", "Hafızlık", "2. Grup", "Bilal Hoca", "8801711000003"],
      ["Mustafa Yavuz", "Hazırlık", "A Sınıfı", "Mustafa Hoca", "8801711000004"]
    ]);
    ws1["!cols"] = [{ wch: 24 }, { wch: 15 }, { wch: 15 }, { wch: 18 }, { wch: 18 }];
    XLSX.utils.book_append_sheet(wb, ws1, "Talebeler");

    const ws2 = XLSX.utils.aoa_to_sheet([
      ["Hoca Adı", "Görev", "Sorumlu Gruplar"],
      ["Ahmet Hoca", "Nöbetçi Hoca", ""],
      ["Yusuf Hoca", "Hafızlık Hocası", "1. Grup"],
      ["Bilal Hoca", "Hafızlık Hocası", "2. Grup"],
      ["Mustafa Hoca", "Hazırlık Hocası", "A Sınıfı, B Sınıfı"]
    ]);
    ws2["!cols"] = [{ wch: 20 }, { wch: 20 }, { wch: 24 }];
    XLSX.utils.book_append_sheet(wb, ws2, "Hocalar");
    XLSX.writeFile(wb, "Ornek_Talebe_Hoca_Listesi.xlsx");
    showToast("Örnek Excel şablonu indirildi.");
  } catch (err) { showToast("Şablon hatası: " + err.message); }
  finally { setLoading(false); }
}

async function handleExcelFileUpload(file) {
  if (!file) return;
  setLoading(true, "Excel dosyası tarayıcınızda okunuyor...");
  try {
    const XLSX = await loadExternalScript("https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js", "XLSX");
    const wb = XLSX.read(await file.arrayBuffer(), { type: "array" });
    const parsedStudents = []; const hocaMap = {};

    function registerHocaGroup(hName, roleTxt, groupList) {
      const nm = String(hName || "").trim(); if (!nm) return;
      const k = nm.toLowerCase();
      if (!hocaMap[k]) hocaMap[k] = { name: nm, role: roleTxt || "", groups: new Set() };
      if (roleTxt && !hocaMap[k].role) hocaMap[k].role = roleTxt;
      normalizeGroupsArray(groupList).forEach((g) => hocaMap[k].groups.add(g));
    }

    wb.SheetNames.forEach((shName, sIdx) => {
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[shName], { header: 1, defval: "" });
      if (!rows.length) return;
      const isHocaSheet = /hoca|öğretmen|ogretmen|ustad/i.test(shName);
      let hdrIdx = 0, colName = -1, colNevi = -1, colGrup = -1, colGrupHoca = -1, colPhone = -1, colRole = -1;

      for (let r = 0; r < Math.min(5, rows.length); r++) {
        const line = rows[r].map((c) => String(c || "").trim().toLowerCase());
        const nIdx = line.findIndex((c) => /ad|isim|talebe|öğrenci|ogrenci|name|hoca|nama/.test(c));
        if (nIdx !== -1) {
          hdrIdx = r; colName = nIdx;
          colNevi = line.findIndex((c, ci) => ci !== nIdx && /nevi|bölüm|bolum|program|alan|tür|tur|kısım|kisim/.test(c));
          colGrupHoca = line.findIndex((c, ci) => ci !== nIdx && /(grup\s*hoca|sınıf\s*hoca|sinif\s*hoca|sorumlu\s*hoca|hoca|ustad|guru)/.test(c));
          colGrup = line.findIndex((c, ci) => ci !== nIdx && ci !== colGrupHoca && /grup|sınıf|sinif|koğuş|kogus|şube|sube|class|kelas|sorumlu/.test(c));
          colPhone = line.findIndex((c, ci) => ci !== nIdx && /tel|telefon|veli|whatsapp|phone|gsm|no/.test(c));
          colRole = line.findIndex((c, ci) => ci !== nIdx && /görev|gorev|rol|unvan|not|brans|branş/.test(c));
          break;
        }
      }
      if (colName === -1) { colName = 0; colNevi = 1; colGrup = 2; colGrupHoca = 3; hdrIdx = -1; }

      for (let r = hdrIdx + 1; r < rows.length; r++) {
        const row = rows[r]; const nm = String(row[colName] || "").trim();
        if (!nm || /^(ad soyad|isim|talebe|hoca adı|sıra|no)$/i.test(nm)) continue;
        if (isHocaSheet) {
          registerHocaGroup(nm, colRole >= 0 ? String(row[colRole] || "").trim() : "", colGrup >= 0 ? String(row[colGrup] || "").trim() : "");
        } else if (sIdx === 0 || !isHocaSheet) {
          const nevi = colNevi >= 0 ? String(row[colNevi] || "").trim() : "";
          const grup = colGrup >= 0 ? String(row[colGrup] || "").trim() : "";
          const gHoca = colGrupHoca >= 0 ? String(row[colGrupHoca] || "").trim() : "";
          const pTel = colPhone >= 0 ? String(row[colPhone] || "").replace(/[^\d+]/g, "").slice(0, 22) : "";
          const finalGrup = grup || "1. Grup";
          parsedStudents.push({ name: nm, nevi: nevi || "Genel", grup: finalGrup, grupHoca: gHoca, parentPhone: pTel });
          if (gHoca) registerHocaGroup(gHoca, `${finalGrup} Hocası`, [finalGrup]);
        }
      }
    });

    state.pendingExcelStudents = parsedStudents;
    state.pendingExcelHocas = Object.values(hocaMap).map((h) => ({ name: h.name, role: h.role, groups: Array.from(h.groups) }));

    if (!parsedStudents.length && !state.pendingExcelHocas.length) {
      showToast("Okunabilir talebe veya hoca satırı bulunamadı."); $("excelPreviewArea").classList.add("hidden"); return;
    }
    const hNote = state.pendingExcelHocas.length ? ` • ${state.pendingExcelHocas.length} Hoca (Grup eşleştirmeli)` : "";
    $("excelPreviewSummary").textContent = `${parsedStudents.length} Talebe (${getDistinctValues(parsedStudents, "nevi").length} Nevi, ${getDistinctValues(parsedStudents, "grup").length} Grup)${hNote} algılandı.`;
    $("excelPreviewTbody").innerHTML = parsedStudents.slice(0, 60).map((s, i) => `
      <tr><td>${i + 1}</td><td><strong>${escHtml(s.name)}</strong></td><td>${escHtml(s.nevi)}</td><td>${escHtml(s.grup)}</td><td>${escHtml(s.grupHoca || "—")}</td><td>${escHtml(s.parentPhone || "—")}</td></tr>
    `).join("") + (parsedStudents.length > 60 ? `<tr><td colspan="6" style="text-align:center;">... ve ${parsedStudents.length - 60} talebe daha</td></tr>` : "");
    $("excelPreviewArea").classList.remove("hidden");
  } catch (err) { showToast("Excel okuma hatası: " + err.message); }
  finally { setLoading(false); $("excelUploadInput").value = ""; }
}

async function confirmExcelImport() {
  if (!state.pendingExcelStudents.length && !state.pendingExcelHocas.length) return;
  const mode = $("excelImportMode").value;
  setLoading(true, "Liste Google Sheets'e kaydediliyor...");
  try {
    if (state.pendingExcelStudents.length) {
      const r1 = await apiPost({ action: "saveStudentsBatch", pin: state.pin, mode, students: state.pendingExcelStudents });
      state.students = r1.students || [];
    }
    if (state.pendingExcelHocas.length) {
      const r2 = await apiPost({ action: "saveHocasBatch", pin: state.pin, mode: "merge", hocas: state.pendingExcelHocas });
      state.hocas = (r2.hocas || []).map((h) => ({ ...h, groups: normalizeGroupsArray(h.groups || []) }));
    }
    state.pendingExcelStudents = []; state.pendingExcelHocas = [];
    $("excelPreviewArea").classList.add("hidden");
    showToast("Talebeler ve Grup Hocaları kaydedildi.");
    renderAdminStudentsList();
  } catch (err) { showToast("Yükleme hatası: " + err.message); }
  finally { setLoading(false); }
}

// ============================================================================
// MODALLAR: YOKLAMA EKLE & VAKİT EKLE
// ============================================================================
let vakitTargetTypeId = "";

function openYoklamaModal(editTypeId = "") {
  if (state.role !== "admin") {
    showToast("Yeni yoklama eklemek için Yönetim ekranından Yönetici PIN ile kilidi açın.");
    switchMainTab("yonetim");
    return;
  }
  const existing = editTypeId ? state.settings.yoklamaTypes.find((t) => t.id === editTypeId) : null;
  $("ytEditId").value = existing ? existing.id : "";
  $("yoklamaModalTitle").textContent = existing ? "Yoklama Türünü Düzenle" : "Yeni Yoklama Türü Ekle";
  $("ytIconSelect").value = (existing && SVG_ICONS[existing.icon]) ? existing.icon : "book";
  $("ytNameInput").value = existing ? existing.name : "";
  $("ytSessionsInput").value = existing ? existing.sessions.map((s) => s.name).join(", ") : "1. Ders, 2. Ders, 3. Ders";
  $("ytTargetModeSelect").value = existing ? (existing.targetMode || "all") : "all";
  $("ytRequireHocaCheck").checked = existing ? Boolean(existing.requireHoca) : true;
  $("ytAllowLateCheck").checked = existing ? Boolean(existing.allowLate) : false;

  const activeDays = existing && Array.isArray(existing.activeDays) ? existing.activeDays : [1, 2, 3, 4, 5, 6, 0];
  $("ytActiveDaysChecks").querySelectorAll("input[type='checkbox']").forEach((cb) => { cb.checked = activeDays.includes(Number(cb.value)); });
  renderTargetControlsInModal(existing ? (existing.targetValues || []) : [], existing ? (existing.assignedHoca || "") : "");
  $("yoklamaModal").classList.remove("hidden");
  pushNavState("modal:yoklama");
}

function renderTargetControlsInModal(selectedVals = [], assignedHocaName = "") {
  const mode = $("ytTargetModeSelect").value;
  const box = $("ytTargetChecksBox");
  if (mode === "all") { box.classList.add("hidden"); box.innerHTML = ""; }
  else {
    const values = getDistinctValues(state.students, mode);
    box.classList.remove("hidden");
    const selSet = new Set(selectedVals.map((v) => String(v).toLowerCase()));
    box.innerHTML = values.length ? values.map((v) => `<label class="chk-pill"><input type="checkbox" value="${escHtml(v)}" ${selSet.has(v.toLowerCase()) ? "checked" : ""} /><span>${escHtml(v)}</span></label>`).join("") : `<span class="card-sub">Henüz kayıtlı ${mode === "nevi" ? "Nevi" : "Grup"} yok.</span>`;
  }

  $("ytNeviHocaBox").classList.toggle("hidden", mode !== "nevi");
  if (mode === "nevi") {
    const activeHocas = state.hocas.filter((h) => h.active !== false);
    const items = [`<label class="radio-pill"><input type="radio" name="ytAssignedHocaRadio" value="" ${!assignedHocaName ? "checked" : ""} /><span>Sabit Hoca Yok (Kart Sorulsun)</span></label>`];
    activeHocas.forEach((h) => {
      const chk = assignedHocaName && assignedHocaName.toLowerCase() === h.name.toLowerCase() ? "checked" : "";
      items.push(`<label class="radio-pill"><input type="radio" name="ytAssignedHocaRadio" value="${escHtml(h.name)}" ${chk} /><span>${escHtml(h.name)}</span></label>`);
    });
    $("ytNeviHocaRadios").innerHTML = items.join("");
  }
  $("ytGrupAutoHocaInfo").classList.toggle("hidden", mode !== "grup");
  $("ytRequireHocaWrap").classList.toggle("hidden", mode === "grup");
}

function openVakitModal(typeId) {
  if (state.role !== "admin") { showToast("Yeni vakit eklemek için Yönetici PIN yetkisi gereklidir."); switchMainTab("yonetim"); return; }
  const tObj = getYoklamaType(typeId);
  vakitTargetTypeId = tObj.id;
  $("vakitModalDesc").textContent = `"${tObj.name}" içine yeni bir vakit veya ek oturum ekleyin.`;
  $("newVakitNameInput").value = "";
  $("vakitModal").classList.remove("hidden");
  pushNavState("modal:vakit");
  setTimeout(() => $("newVakitNameInput").focus(), 50);
}

async function persistYoklamaTypes(nextTypes, toastMsg) {
  setLoading(true, "Yoklama ayarları kaydediliyor...");
  try {
    const res = await apiPost({ action: "saveYoklamaTypes", pin: state.pin, yoklamaTypes: nextTypes });
    if (res.settings) state.settings = { ...state.settings, ...res.settings };
    showToast(toastMsg || "Güncellendi.");
    renderActiveTab();
  } catch (err) { showToast("Hata: " + err.message); }
  finally { setLoading(false); }
}

// ============================================================================
// OLAY DİNLEYİCİLERİ (EVENT LISTENERS)
// ============================================================================
function bindEvents() {
  // 1. PIN Keypad
  document.querySelectorAll(".pin-key[data-digit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (pinBuffer.length >= 6) return;
      pinBuffer += btn.getAttribute("data-digit"); renderPinDots();
      if (pinBuffer.length === 4) submitPin(pinBuffer);
    });
  });
  $("pinClearBtn").addEventListener("click", () => { pinBuffer = ""; renderPinDots(); showPinError(""); });
  $("pinBackBtn").addEventListener("click", () => { pinBuffer = pinBuffer.slice(0, -1); renderPinDots(); });
  document.addEventListener("keydown", (e) => {
    if ($("pinScreen").classList.contains("hidden")) return;
    if (/^[0-9]$/.test(e.key) && pinBuffer.length < 6) {
      pinBuffer += e.key; renderPinDots();
      if (pinBuffer.length === 4) submitPin(pinBuffer);
    } else if (e.key === "Backspace") { pinBuffer = pinBuffer.slice(0, -1); renderPinDots(); }
    else if (e.key === "Enter" && pinBuffer.length >= 4) submitPin(pinBuffer);
  });

  // 2. Üst & Alt Navigasyon
  $("hdrBrandBtn").addEventListener("click", () => switchMainTab("home"));
  document.querySelectorAll("[data-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-tab");
      if (target === state.activeTab) return;
      guardUnsavedChanges(() => {
        if (target === "yoklama") { launchYoklamaFlow(state.selectedTypeId); }
        else { switchMainTab(target); }
      });
    });
  });
  $("themeCycleBtn").addEventListener("click", cycleTheme);
  $("syncBtn").addEventListener("click", refreshFromServer);
  $("retryOfflineQueueBtn").addEventListener("click", () => flushOfflineQueue(false));
  $("logoutBtn").addEventListener("click", () => {
    try { sessionStorage.removeItem(STORAGE_KEYS.sessionPin); sessionStorage.removeItem(STORAGE_KEYS.sessionRole); } catch (_) {}
    pinBuffer = ""; renderPinDots();
    document.body.classList.remove("on-work-panel"); $("appShell").classList.add("hidden"); $("pinScreen").classList.remove("hidden");
  });

  // 3. Bento Zen Ana Sayfa Etkileşimleri
  $("homeTimelineRail").addEventListener("click", (e) => {
    const node = e.target.closest("[data-home-vakit]");
    if (!node) return;
    launchYoklamaFlow(state.settings.yoklamaTypes[0].id, node.getAttribute("data-home-vakit"), getTodayParts().ymd);
  });
  $("homeStartAttendanceBtn").addEventListener("click", () => {
    const sid = $("homeStartAttendanceBtn").getAttribute("data-target-sess") || "";
    launchYoklamaFlow(state.settings.yoklamaTypes[0].id, sid, getTodayParts().ymd);
  });
  $("homeBentoGrid").addEventListener("click", (e) => {
    const openType = e.target.closest("[data-home-open-type]");
    if (openType) { launchYoklamaFlow(openType.getAttribute("data-home-open-type"), "", getTodayParts().ymd); return; }
    if (e.target.closest("#homeTileAddYoklama")) { openYoklamaModal(""); return; }
    if (e.target.closest("#homeTileHoca")) {
      state.pendingLaunchAfterPick = null;
      openHocaPickerSheet(state.settings.yoklamaTypes[0], true);
      return;
    }
    const goTab = e.target.closest("[data-home-go]");
    if (goTab) { switchMainTab(goTab.getAttribute("data-home-go")); }
  });

  // 4. Bottom Sheet: Hoca Seçimi & Grup Seçimi
  $("closeHocaSheetBtn").addEventListener("click", () => { $("hocaPickerSheet").classList.add("hidden"); state.pendingLaunchAfterPick = null; });
  $("toggleCustomHocaBtn").addEventListener("click", () => {
    $("customHocaInputRow").classList.toggle("hidden");
    if (!$("customHocaInputRow").classList.contains("hidden")) $("quickHocaNameInput").focus();
  });
  const applyPickedHoca = (name) => {
    const pending = state.pendingLaunchAfterPick;
    const tid = pending ? pending.typeId : state.selectedTypeId;
    state.selectedHocaByType[tid] = name;
    $("hocaPickerSheet").classList.add("hidden");
    if (pending) {
      state.pendingLaunchAfterPick = null;
      enterAttendanceScreen(pending.typeId, pending.sessionId, pending.date);
    } else {
      renderActiveTab();
    }
    showToast(`Sorumlu Hoca: ${name}`);
  };
  $("hocaCardsGrid").addEventListener("click", (e) => {
    const card = e.target.closest("[data-pick-hoca]");
    if (card) applyPickedHoca(card.getAttribute("data-pick-hoca"));
  });
  $("quickHocaProceedBtn").addEventListener("click", () => {
    const nm = $("quickHocaNameInput").value.trim();
    if (!nm) { showToast("Lütfen hoca adını yazınız."); return; }
    applyPickedHoca(nm);
  });

  $("closeGroupSheetBtn").addEventListener("click", () => { $("groupPickerSheet").classList.add("hidden"); state.pendingLaunchAfterPick = null; });
  $("groupCardsGrid").addEventListener("click", (e) => {
    const card = e.target.closest("[data-pick-group]");
    if (!card) return;
    const gName = card.getAttribute("data-pick-group");
    const pending = state.pendingLaunchAfterPick;
    const tid = pending ? pending.typeId : state.selectedTypeId;
    state.selectedGroupByType[tid] = gName;
    delete state.selectedHocaByType[tid]; // Otomatik grup hocası devreye girsin
    $("groupPickerSheet").classList.add("hidden");
    const gHoca = findHocaForGroup(gName);
    if (gHoca) showToast(`${gName} • ${gHoca.name} otomatik atandı`);
    if (pending) {
      state.pendingLaunchAfterPick = null;
      enterAttendanceScreen(pending.typeId, pending.sessionId, pending.date);
    } else {
      loadDraftFromSaved();
      renderYoklamaPage();
    }
  });

  // 5. Yoklama Ekranı Kontrolleri
  $("attendanceBackBtn").addEventListener("click", () => guardUnsavedChanges(() => handleSmartBack()));
  $("toggleWeekDrawerBtn").addEventListener("click", () => $("collapsibleWeekDrawer").classList.toggle("hidden"));
  $("prevDayBtn").addEventListener("click", () => guardUnsavedChanges(async () => {
    const d = addDaysYmd(state.selectedDate, -1); await ensureYearLoaded(d.slice(0, 4));
    state.selectedDate = d; loadDraftFromSaved(); renderYoklamaPage();
  }));
  $("nextDayBtn").addEventListener("click", () => guardUnsavedChanges(async () => {
    const d = addDaysYmd(state.selectedDate, 1); await ensureYearLoaded(d.slice(0, 4));
    state.selectedDate = d; loadDraftFromSaved(); renderYoklamaPage();
  }));
  $("prevWeekBtn").addEventListener("click", () => guardUnsavedChanges(async () => {
    const d = addDaysYmd(state.selectedDate, -7); await ensureYearLoaded(d.slice(0, 4));
    state.selectedDate = d; loadDraftFromSaved(); renderYoklamaPage();
  }));
  $("nextWeekBtn").addEventListener("click", () => guardUnsavedChanges(async () => {
    const d = addDaysYmd(state.selectedDate, 7); await ensureYearLoaded(d.slice(0, 4));
    state.selectedDate = d; loadDraftFromSaved(); renderYoklamaPage();
  }));
  $("todayBtn").addEventListener("click", async () => {
    const tYmd = getTodayParts().ymd; await ensureYearLoaded(tYmd.slice(0, 4));
    state.selectedDate = tYmd; state.selectedSessionId = autoPickSessionId(getYoklamaType(state.selectedTypeId));
    loadDraftFromSaved(); renderYoklamaPage();
  });
  $("yoklamaDateInput").addEventListener("change", async (e) => {
    if (!e.target.value) return;
    await ensureYearLoaded(e.target.value.slice(0, 4));
    state.selectedDate = e.target.value; loadDraftFromSaved(); renderYoklamaPage();
  });
  $("weekStrip").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-pick-date]"); if (!btn) return;
    const dStr = btn.getAttribute("data-pick-date");
    if (dStr === state.selectedDate) return;
    guardUnsavedChanges(async () => {
      await ensureYearLoaded(dStr.slice(0, 4));
      state.selectedDate = dStr; loadDraftFromSaved(); renderYoklamaPage();
    });
  });

  $("activeHocaChipBtn").addEventListener("click", () => {
    state.pendingLaunchAfterPick = null;
    openHocaPickerSheet(getYoklamaType(state.selectedTypeId), true);
  });

  $("yoklamaTypeTabs").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-select-type]"); if (!btn) return;
    const tid = btn.getAttribute("data-select-type");
    if (tid === state.selectedTypeId) return;
    guardUnsavedChanges(() => launchYoklamaFlow(tid, "", state.selectedDate));
  });
  $("quickAddYoklamaBtn").addEventListener("click", () => openYoklamaModal(""));

  $("sessionTabs").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-select-session]"); if (!btn) return;
    const sid = btn.getAttribute("data-select-session");
    if (sid === state.selectedSessionId) return;
    guardUnsavedChanges(() => {
      state.selectedSessionId = sid;
      loadDraftFromSaved(); renderYoklamaPage();
    });
  });
  $("quickAddSessionBtn").addEventListener("click", () => openVakitModal(state.selectedTypeId));

  $("openWaSummaryBtn").addEventListener("click", () => openWaConfirmModal("session"));
  $("shareWaBtn").addEventListener("click", handleWhatsAppPrimaryShare);
  $("copyWaBtn").addEventListener("click", handleWhatsAppCopy);
  $("waStayBtn").addEventListener("click", () => $("waConfirmModal").classList.add("hidden"));
  $("waGoHomeBtn").addEventListener("click", () => { $("waConfirmModal").classList.add("hidden"); switchMainTab("home", true); });

  $("markAllVarBtn").addEventListener("click", () => {
    const visible = getCurrentlyVisibleStudents();
    visible.forEach((s) => { state.draftRecords[s.id] = "V"; delete state.draftNotes[s.id]; });
    state.isDraftDirty = true;
    saveLocalDraft(); renderYoklamaPage();
    showToast(`${visible.length} talebe 'Var' olarak işaretlendi.`);
  });
  $("attSearchInput").addEventListener("input", (e) => { state.attSearch = e.target.value; renderYoklamaPage(); });
  $("attNeviFilter").addEventListener("change", (e) => { state.attNevi = e.target.value; state.attGrup = "ALL"; renderYoklamaPage(); });
  $("attGrupFilter").addEventListener("change", (e) => { state.attGrup = e.target.value; renderYoklamaPage(); });

  $("studentAttendanceList").addEventListener("click", (e) => {
    const presetBtn = e.target.closest("[data-note-preset]");
    if (presetBtn) {
      const sid = presetBtn.getAttribute("data-note-preset"), txt = presetBtn.getAttribute("data-preset-txt");
      state.draftNotes[sid] = state.draftNotes[sid] === txt ? "" : txt;
      state.isDraftDirty = true;
      const box = presetBtn.closest(".stu-note-row");
      if (box) {
        const inp = box.querySelector(".stu-note-input"); if (inp) inp.value = state.draftNotes[sid];
        box.querySelectorAll(".note-preset-btn").forEach((b) => b.classList.toggle("active", b.getAttribute("data-preset-txt") === state.draftNotes[sid]));
      }
      saveLocalDraft(); return;
    }
    const btn = e.target.closest("[data-st-id]"); if (!btn) return;
    const sid = btn.getAttribute("data-st-id"), val = btn.getAttribute("data-st-val");
    state.draftRecords[sid] = val;
    state.isDraftDirty = true;
    if (val === "V") delete state.draftNotes[sid];
    const row = btn.closest(".stu-row");
    if (row) {
      row.querySelectorAll(".seg-st-btn").forEach((b) => {
        const bv = b.getAttribute("data-st-val");
        b.classList.toggle("active-" + bv, bv === val);
      });
      const existingNoteBox = row.querySelector(".stu-note-row");
      if (val === "V") { if (existingNoteBox) existingNoteBox.remove(); }
      else if (!existingNoteBox) { row.insertAdjacentHTML("beforeend", buildStudentNoteHtml(sid, val, state.draftNotes[sid] || "")); }
    }
    saveLocalDraft();
    updateLiveCounters(getCurrentlyVisibleStudents());
  });

  $("studentAttendanceList").addEventListener("input", (e) => {
    const inp = e.target.closest("[data-note-input]"); if (!inp) return;
    state.draftNotes[inp.getAttribute("data-note-input")] = inp.value;
    state.isDraftDirty = true;
    saveLocalDraft();
  });

  $("saveAttendanceBtn").addEventListener("click", saveCurrentAttendance);
  $("goManageStudentsBtn").addEventListener("click", () => {
    state.activeAdminTab = "excel"; state.adminMobileInSub = true; switchMainTab("yonetim");
  });

  // 6. Raporlar & İnteraktif SVG Tooltip
  document.querySelectorAll(".pseg-btn").forEach((btn) => {
    btn.addEventListener("click", () => { state.repPeriod = btn.getAttribute("data-period"); renderReportsPage(); });
  });
  $("repTypeSelect").addEventListener("change", (e) => { state.repTypeId = e.target.value; state.repNevi = "ALL"; state.repGrup = "ALL"; renderReportsPage(); });
  $("repNeviSelect").addEventListener("change", (e) => { state.repNevi = e.target.value; state.repGrup = "ALL"; renderReportsPage(); });
  $("repGrupSelect").addEventListener("change", (e) => { state.repGrup = e.target.value; renderReportsPage(); });
  $("repWeekDateInput").addEventListener("change", (e) => { if (e.target.value) { state.repWeekDate = e.target.value; renderReportsPage(); } });
  $("repMonthInput").addEventListener("change", (e) => { if (e.target.value) { state.repMonth = e.target.value; renderReportsPage(); } });
  $("repYearSelect").addEventListener("change", (e) => { state.repYear = e.target.value; renderReportsPage(); });
  $("repPrevPeriodBtn").addEventListener("click", () => shiftReportPeriod(-1));
  $("repNextPeriodBtn").addEventListener("click", () => shiftReportPeriod(1));
  $("repTableSearch").addEventListener("input", (e) => { state.repTableSearch = e.target.value; renderReportStudentTable(); });
  $("exportExcelBtn").addEventListener("click", exportExecutiveExcel);

  $("repMissingTodayStrip").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-jump-type-sess]"); if (!btn) return;
    const [tid, sid] = btn.getAttribute("data-jump-type-sess").split("|");
    launchYoklamaFlow(tid, sid, getTodayParts().ymd);
  });

  const tipEl = $("chartTooltip");
  const showTip = (target, clientX, clientY) => {
    const raw = target.getAttribute("data-tip"); if (!raw) return;
    const [title, pct, detail] = raw.split("|");
    tipEl.innerHTML = `<strong>${escHtml(title)} • ${escHtml(pct)}</strong><span>${escHtml(detail)}</span>`;
    tipEl.classList.remove("hidden");
    const left = Math.min(window.innerWidth - 210, Math.max(12, clientX - 80));
    const top = Math.max(12, clientY - 64);
    tipEl.style.left = left + "px"; tipEl.style.top = top + "px";
  };
  ["sessionBarChart", "trendBarChart"].forEach((id) => {
    const host = $(id);
    host.addEventListener("mousemove", (e) => {
      const hit = e.target.closest(".chart-bar-hit");
      if (hit) showTip(hit, e.clientX, e.clientY); else tipEl.classList.add("hidden");
    });
    host.addEventListener("mouseleave", () => tipEl.classList.add("hidden"));
    host.addEventListener("click", (e) => {
      const hit = e.target.closest(".chart-bar-hit");
      if (hit) { showTip(hit, e.clientX, e.clientY); setTimeout(() => tipEl.classList.add("hidden"), 2500); }
    });
  });

  // 7. Yönetim Paneli, Kişisel Tema & Kurum Kimliği Özelleştirme
  document.querySelectorAll("[data-pick-theme]").forEach((btn) => {
    btn.addEventListener("click", () => applyTheme(btn.getAttribute("data-pick-theme"), true, false));
  });

  $("adminUnlockBtn").addEventListener("click", async () => {
    const p = $("adminUnlockPinInput").value.trim(); if (!p) return;
    $("adminUnlockErr").classList.add("hidden");
    setLoading(true, "Yönetici PIN doğrulanıyor...");
    try {
      const res = await apiPost({ action: "verifyPin", pin: p, year: getTodayParts().year });
      if (res.role !== "admin") throw new Error("Girdiğiniz kod Yönetici PIN değildir.");
      hydrateAppData(p, res);
      try { sessionStorage.setItem(STORAGE_KEYS.sessionPin, p); sessionStorage.setItem(STORAGE_KEYS.sessionRole, "admin"); } catch (_) {}
      $("adminUnlockPinInput").value = "";
      renderYonetimPage();
      showToast("Yönetici paneli açıldı.");
    } catch (err) {
      $("adminUnlockErr").textContent = err.message; $("adminUnlockErr").classList.remove("hidden");
    } finally { setLoading(false); }
  });

  document.querySelectorAll("[data-atab]").forEach((btn) => {
    btn.addEventListener("click", () => openAdminSubtab(btn.getAttribute("data-atab"), true));
  });
  $("adminSubBackBtn").addEventListener("click", () => {
    state.adminMobileInSub = false;
    $("adminWorkspace").classList.remove("mobile-in-sub");
  });
  $("mobileQuickAddYoklamaBtn").addEventListener("click", () => openYoklamaModal(""));

  // Kurum & Görünüm (Logo, Arka Plan, Karartma, Canlı Önizleme)
  $("logoUploadInput").addEventListener("change", async (e) => {
    const file = e.target.files[0]; if (!file) return;
    setLoading(true, "Logo optimize ediliyor...");
    try {
      state.brandingDraft.logoData = await compressImageFile(file, 220, 220, true);
      syncBrandingLivePreview();
      showToast("Logo yüklendi — kaydetmeyi unutmayın.");
    } catch (err) { showToast(err.message); }
    finally { setLoading(false); e.target.value = ""; }
  });
  $("resetLogoBtn").addEventListener("click", () => { state.brandingDraft.logoData = ""; syncBrandingLivePreview(); });

  $("bgUploadInput").addEventListener("change", async (e) => {
    const file = e.target.files[0]; if (!file) return;
    setLoading(true, "Arka plan fotoğrafı optimize ediliyor...");
    try {
      state.brandingDraft.bgData = await compressImageFile(file, 720, 900, false);
      syncBrandingLivePreview();
      showToast("Arka plan seçildi — kaydetmeyi unutmayın.");
    } catch (err) { showToast(err.message); }
    finally { setLoading(false); e.target.value = ""; }
  });
  $("resetBgBtn").addEventListener("click", () => { state.brandingDraft.bgData = ""; syncBrandingLivePreview(); });

  $("brandBgDimInput").addEventListener("input", (e) => { state.brandingDraft.bgDim = Number(e.target.value) || 0; syncBrandingLivePreview(); });
  $("brandBgBlurInput").addEventListener("input", (e) => { state.brandingDraft.bgBlur = Number(e.target.value) || 0; syncBrandingLivePreview(); });
  $("brandSeasonModeSelect").addEventListener("change", (e) => { state.brandingDraft.seasonMode = e.target.value || "auto"; syncBrandingLivePreview(); });
  $("brandSchoolNameInput").addEventListener("input", syncBrandingLivePreview);
  $("brandSloganInput").addEventListener("input", syncBrandingLivePreview);
  document.querySelectorAll("[data-brand-theme]").forEach((btn) => {
    btn.addEventListener("click", () => { state.brandingDraft.defaultTheme = btn.getAttribute("data-brand-theme"); syncBrandingLivePreview(); });
  });

  $("brandingForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const schoolName = $("brandSchoolNameInput").value.trim();
    if (!schoolName) return;
    setLoading(true, "Kurum görünümü kaydediliyor...");
    try {
      const res = await apiPost({
        action: "saveBranding", pin: state.pin, schoolName,
        slogan: $("brandSloganInput").value.trim(),
        defaultTheme: state.brandingDraft.defaultTheme,
        bgPattern: $("brandPatternSelect").value,
        bgDim: state.brandingDraft.bgDim,
        bgBlur: state.brandingDraft.bgBlur,
        seasonMode: state.brandingDraft.seasonMode,
        excelFooter: $("brandExcelFooterInput").value.trim(),
        logoData: state.brandingDraft.logoData,
        bgData: state.brandingDraft.bgData
      });
      if (res.settings) state.settings = { ...state.settings, ...res.settings };
      applyTheme(state.settings.defaultTheme, true, true);
      applyBrandingToDom();
      showToast("Kurum kimliği ve görünüm güncellendi.");
    } catch (err) { showToast("Hata: " + err.message); }
    finally { setLoading(false); }
  });

  // Yoklama Türleri, Excel, Talebeler, Hocalar, Güvenlik
  $("openNewYoklamaModalBtn").addEventListener("click", () => openYoklamaModal(""));
  $("adminTypesList").addEventListener("click", async (e) => {
    const tgl = e.target.closest("[data-toggle-req-hoca]");
    if (tgl) {
      const tid = tgl.getAttribute("data-toggle-req-hoca");
      await persistYoklamaTypes(state.settings.yoklamaTypes.map((t) => t.id === tid ? { ...t, requireHoca: !t.requireHoca } : t), "Hoca seçim kartı ayarı güncellendi.");
      return;
    }
    const tglLate = e.target.closest("[data-toggle-late]");
    if (tglLate) {
      const tid = tglLate.getAttribute("data-toggle-late");
      await persistYoklamaTypes(state.settings.yoklamaTypes.map((t) => t.id === tid ? { ...t, allowLate: !t.allowLate } : t), '"Geç Kaldı" ayarı güncellendi.');
      return;
    }
    const addV = e.target.closest("[data-add-vakit-for]"); if (addV) { openVakitModal(addV.getAttribute("data-add-vakit-for")); return; }
    const ed = e.target.closest("[data-edit-type]"); if (ed) { openYoklamaModal(ed.getAttribute("data-edit-type")); return; }
    const del = e.target.closest("[data-del-type]");
    if (del) {
      const tid = del.getAttribute("data-del-type");
      if (!confirm("Bu yoklama türünü silmek istediğinize emin misiniz?")) return;
      const next = state.settings.yoklamaTypes.filter((t) => t.id !== tid);
      if (state.selectedTypeId === tid) state.selectedTypeId = next[0].id;
      await persistYoklamaTypes(next, "Yoklama türü silindi.");
    }
  });

  $("closeYoklamaModalBtn").addEventListener("click", () => $("yoklamaModal").classList.add("hidden"));
  $("cancelYoklamaModalBtn").addEventListener("click", () => $("yoklamaModal").classList.add("hidden"));
  $("ytTargetModeSelect").addEventListener("change", () => renderTargetControlsInModal([], ""));
  $("yoklamaTypeForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const editId = $("ytEditId").value.trim();
    const icon = $("ytIconSelect").value || "book";
    const name = $("ytNameInput").value.trim();
    const rawSessions = $("ytSessionsInput").value.split(",").map((s) => s.trim()).filter(Boolean);
    if (!name || !rawSessions.length) { showToast("Yoklama adı ve en az 1 oturum gereklidir."); return; }

    const sessions = rawSessions.map((sn, i) => ({ id: slugifyId(sn) || ("oturum_" + (i + 1)), name: sn }));
    const targetMode = $("ytTargetModeSelect").value;
    const targetValues = [];
    $("ytTargetChecksBox").querySelectorAll("input[type='checkbox']:checked").forEach((cb) => targetValues.push(cb.value));
    let assignedHoca = "";
    if (targetMode === "nevi") {
      const r = $("ytNeviHocaRadios").querySelector("input[name='ytAssignedHocaRadio']:checked");
      assignedHoca = r ? r.value : "";
    }
    const activeDays = [];
    $("ytActiveDaysChecks").querySelectorAll("input[type='checkbox']:checked").forEach((cb) => activeDays.push(Number(cb.value)));
    const requireHoca = targetMode === "grup" ? true : $("ytRequireHocaCheck").checked;
    const allowLate = Boolean($("ytAllowLateCheck").checked);

    const next = [...state.settings.yoklamaTypes];
    if (editId) {
      const idx = next.findIndex((t) => t.id === editId);
      if (idx >= 0) next[idx] = { ...next[idx], icon, name, sessions, targetMode, targetValues, assignedHoca, activeDays: activeDays.length ? activeDays : [1,2,3,4,5,6,0], requireHoca, allowLate };
    } else {
      let newId = slugifyId(name);
      if (next.some((t) => t.id === newId)) newId += "_" + Date.now().toString(36).slice(-3);
      next.push({ id: newId, icon, name, sessions, targetMode, targetValues, assignedHoca, activeDays: activeDays.length ? activeDays : [1,2,3,4,5,6,0], requireHoca, allowLate, isDefault: false });
      state.selectedTypeId = newId;
    }
    $("yoklamaModal").classList.add("hidden");
    await persistYoklamaTypes(next, editId ? "Yoklama türü güncellendi." : "Yeni yoklama türü eklendi.");
  });

  $("closeVakitModalBtn").addEventListener("click", () => $("vakitModal").classList.add("hidden"));
  $("cancelVakitModalBtn").addEventListener("click", () => $("vakitModal").classList.add("hidden"));
  document.querySelectorAll(".preset-chip").forEach((ch) => ch.addEventListener("click", () => { $("newVakitNameInput").value = ch.getAttribute("data-preset"); }));
  $("addVakitForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const vName = $("newVakitNameInput").value.trim(); if (!vName) return;
    const next = state.settings.yoklamaTypes.map((t) => {
      if (t.id !== vakitTargetTypeId) return t;
      let sid = slugifyId(vName);
      if (t.sessions.some((s) => s.id === sid)) sid += "_" + (t.sessions.length + 1);
      return { ...t, sessions: [...t.sessions, { id: sid, name: vName }] };
    });
    $("vakitModal").classList.add("hidden");
    await persistYoklamaTypes(next, `"${vName}" vakti/oturumu eklendi.`);
  });

  $("downloadSampleExcelBtn").addEventListener("click", downloadSampleExcelTemplate);
  $("excelUploadInput").addEventListener("change", (e) => handleExcelFileUpload(e.target.files[0]));
  $("confirmExcelImportBtn").addEventListener("click", confirmExcelImport);

  $("cancelEditStuBtn").addEventListener("click", resetStudentForm);
  $("addStudentForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = $("newStuName").value.trim(); if (!name) return;
    const id = $("editStuId").value.trim();
    const parentPhone = $("newStuPhone").value.replace(/[^\d+]/g, "").slice(0, 22);
    setLoading(true, "Talebe kaydediliyor...");
    try {
      const res = await apiPost({ action: "saveStudent", pin: state.pin, student: { id: id || undefined, name, nevi: $("newStuNevi").value.trim() || "Genel", grup: $("newStuGrup").value.trim() || "1. Grup", parentPhone, active: true } });
      state.students = res.students || []; resetStudentForm();
      renderAdminStudentsList(); showToast(id ? "Talebe güncellendi." : "Talebe eklendi.");
    } catch (err) { showToast("Hata: " + err.message); }
    finally { setLoading(false); }
  });

  $("bulkAddStudentsBtn").addEventListener("click", async () => {
    const lines = $("bulkStuTextarea").value.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (!lines.length) { showToast("En az bir talebe adı yapıştırın."); return; }
    const nevi = $("bulkStuNevi").value.trim() || "Genel", grup = $("bulkStuGrup").value.trim() || "1. Grup";
    setLoading(true, `${lines.length} talebe kaydediliyor...`);
    try {
      const res = await apiPost({ action: "saveStudentsBatch", pin: state.pin, mode: "merge", students: lines.map((name) => ({ name, nevi, grup })) });
      state.students = res.students || []; $("bulkStuTextarea").value = "";
      renderAdminStudentsList(); showToast(`${lines.length} talebe eklendi.`);
    } catch (err) { showToast("Hata: " + err.message); }
    finally { setLoading(false); }
  });

  $("adminStuSearch").addEventListener("input", renderAdminStudentsList);
  $("adminStudentsList").addEventListener("click", async (e) => {
    const ed = e.target.closest("[data-edit-stu]");
    if (ed) {
      const st = state.students.find((s) => s.id === ed.getAttribute("data-edit-stu")); if (!st) return;
      $("editStuId").value = st.id; $("newStuName").value = st.name; $("newStuNevi").value = st.nevi || "";
      $("newStuGrup").value = st.grup || ""; $("newStuPhone").value = st.parentPhone || "";
      $("stuFormTitle").textContent = `Talebe Düzenle: ${st.name}`;
      $("saveStuSubmitBtn").textContent = "Güncelle";
      $("cancelEditStuBtn").classList.remove("hidden");
      $("newStuName").focus(); return;
    }
    const arc = e.target.closest("[data-archive-stu]");
    if (arc) {
      const st = state.students.find((s) => s.id === arc.getAttribute("data-archive-stu")); if (!st) return;
      const reason = prompt(`"${st.name}" mezun / ayrılan arşivine taşınsın mı?\n(Geçmiş rapor kayıtları korunur)\n\nDurum notu:`, `${getTodayParts().year} Mezun`);
      if (reason === null) return;
      setLoading(true, "Arşivleniyor...");
      try {
        const res = await apiPost({ action: "archiveStudentsBatch", pin: state.pin, ids: [st.id], active: false, statusNote: reason.trim() || "Mezun / Ayrılan" });
        state.students = res.students || []; renderAdminStudentsList(); showToast(`${st.name} arşive taşındı.`);
      } catch (err) { showToast("Hata: " + err.message); }
      finally { setLoading(false); }
      return;
    }
    const del = e.target.closest("[data-del-stu]"); if (!del) return;
    if (!confirm("Bu talebeyi silmek istediğinize emin misiniz?")) return;
    setLoading(true, "Siliniyor...");
    try {
      const res = await apiPost({ action: "deleteStudent", pin: state.pin, id: del.getAttribute("data-del-stu") });
      state.students = res.students || []; renderAdminStudentsList(); showToast("Talebe silindi.");
    } catch (err) { showToast("Hata: " + err.message); }
    finally { setLoading(false); }
  });

  $("hocaGroupQuickChecks").addEventListener("change", () => {
    const checked = []; $("hocaGroupQuickChecks").querySelectorAll(".hoca-grp-cb:checked").forEach((cb) => checked.push(cb.value));
    $("newHocaGroupsInput").value = checked.join(", ");
  });
  $("cancelEditHocaBtn").addEventListener("click", resetHocaForm);
  $("addHocaForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = $("newHocaName").value.trim(); if (!name) return;
    const id = $("editHocaId").value.trim();
    setLoading(true, "Hoca kaydediliyor...");
    try {
      const res = await apiPost({ action: "saveHoca", pin: state.pin, hoca: { id: id || undefined, name, role: $("newHocaRole").value.trim(), active: true, groups: normalizeGroupsArray($("newHocaGroupsInput").value), photoData: state.hocaPhotoDraft.dataUrl || "" } });
      state.hocas = (res.hocas || []).map((h) => ({ ...h, groups: normalizeGroupsArray(h.groups || []), photoData: h.photoData || "" }));
      resetHocaForm(); renderAdminHocasList(); showToast(id ? "Hoca güncellendi." : "Hoca eklendi.");
    } catch (err) { showToast("Hata: " + err.message); }
    finally { setLoading(false); }
  });

  $("adminHocasList").addEventListener("click", async (e) => {
    const ed = e.target.closest("[data-edit-hoca]");
    if (ed) {
      const hc = state.hocas.find((h) => h.id === ed.getAttribute("data-edit-hoca")); if (!hc) return;
      $("editHocaId").value = hc.id; $("newHocaName").value = hc.name; $("newHocaRole").value = hc.role || "";
      $("newHocaGroupsInput").value = (hc.groups || []).join(", ");
      $("hocaFormTitle").textContent = `Hocayı Düzenle: ${hc.name}`;
      $("saveHocaSubmitBtn").textContent = "Değişiklikleri Kaydet";
      $("cancelEditHocaBtn").classList.remove("hidden");
      resetHocaPhotoEditor(hc.photoData || "", hc.name); renderHocaGroupQuickChecks(hc.groups || []); $("newHocaName").focus(); return;
    }
    const del = e.target.closest("[data-del-hoca]"); if (!del) return;
    if (!confirm("Bu hocayı silmek istediğinize emin misiniz?")) return;
    setLoading(true, "Siliniyor...");
    try {
      const res = await apiPost({ action: "deleteHoca", pin: state.pin, id: del.getAttribute("data-del-hoca") });
      state.hocas = (res.hocas || []).map((h) => ({ ...h, groups: normalizeGroupsArray(h.groups || []), photoData: h.photoData || "" }));
      renderAdminHocasList(); showToast("Hoca silindi.");
    } catch (err) { showToast("Hata: " + err.message); }
    finally { setLoading(false); }
  });

  $("settingsForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const timezone = $("setTimezoneSelect").value;
    const newHocaPin = $("setHocaPinInput").value.trim(), newAdminPin = $("setAdminPinInput").value.trim();
    if ((newHocaPin && newHocaPin.length < 4) || (newAdminPin && newAdminPin.length < 4)) { showToast("PIN kodları en az 4 haneli olmalıdır."); return; }
    setLoading(true, "Ayarlar kaydediliyor...");
    try {
      const critConsec = Math.max(1, Math.min(20, Number($("setCritConsecInput") ? $("setCritConsecInput").value : 3) || 3));
      const critWeekly = Math.max(1, Math.min(35, Number($("setCritWeeklyInput") ? $("setCritWeeklyInput").value : 5) || 5));
      const quickNotes = ($("setQuickNotesInput") ? $("setQuickNotesInput").value.trim() : "") || NOTE_PRESETS.join(", ");
      const res = await apiPost({ action: "saveSettings", pin: state.pin, timezone, newHocaPin, newAdminPin, critConsec, critWeekly, quickNotes });
      if (res.settings) state.settings = { ...state.settings, ...res.settings };
      if (newAdminPin) { state.pin = newAdminPin; try { sessionStorage.setItem(STORAGE_KEYS.sessionPin, newAdminPin); } catch (_) {} }
      applyBrandingToDom();
      $("setHocaPinInput").value = ""; $("setAdminPinInput").value = "";
      showToast("Güvenlik ve saat dilimi ayarları güncellendi.");
    } catch (err) { showToast("Hata: " + err.message); }
    finally { setLoading(false); }
  });
}

function shiftReportPeriod(dir) {
  if (state.repPeriod === "haftalik") state.repWeekDate = addDaysYmd(state.repWeekDate, dir * 7);
  else if (state.repPeriod === "aylik") {
    const [y, m] = state.repMonth.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1 + dir, 1));
    state.repMonth = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}`;
  } else state.repYear = String(Number(state.repYear) + dir);
  renderReportsPage();
}

// ============================================================================
// BAŞLATMA (BOOT)
// ============================================================================
async function boot() {
  applyBrandingToDom();
  applyTheme(getEffectiveDeviceTheme(), false, true);
  bindEvents();
  bindV21Events();
  bindV24SeasonEvents();
  bindV25Events();
  updateOfflineQueueBanner();

  try {
    const meta = await apiGet({ action: "publicMeta" });
    if (meta && meta.ok) {
      state.settings = { ...state.settings, ...meta };
      applyTheme(getEffectiveDeviceTheme(), false, true);
      applyBrandingToDom();
    }
  } catch (_) {}

  if (!state.isDemo && $("pinModeHint")) {
    $("pinModeHint").textContent = "Google Sheets Bulut Bağlantısı Aktif";
  }

  let savedPin = "";
  try { savedPin = sessionStorage.getItem(STORAGE_KEYS.sessionPin) || ""; } catch (_) {}
  if (savedPin) await submitPin(savedPin);
}


// ============================================================================
// v2.1 MOTORLARI: KRİTİK TAKİP, TALEBE DETAY KARTI & TAKVİM, PANO PDF,
// DÖNEM SONU YÖNETİMİ & DÜZENLEME GEÇMİŞİ
// ============================================================================

function computeCriticalStudents(typeId) {
  const tObj = getYoklamaType(typeId);
  if (!tObj) return [];
  const activeStu = getEligibleStudentsForType(tObj);
  const sessOrder = {};
  (tObj.sessions || []).forEach((s, i) => { sessOrder[s.id] = i; });
  const sessNames = {};
  (tObj.sessions || []).forEach((s) => { sessNames[s.id] = s.name; });

  const today = getTodayParts().ymd;
  const weekAgo = addDaysYmd(today, -6);

  const chronoLogs = Object.values(state.logsByKey)
    .filter((lg) => lg.typeId === tObj.id && lg.records)
    .sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return (sessOrder[a.sessionId] ?? 99) - (sessOrder[b.sessionId] ?? 99);
    });

  const flagged = [];
  activeStu.forEach((st) => {
    let streak = 0;
    let streakLabels = [];
    let weekYok = 0;
    for (let i = chronoLogs.length - 1; i >= 0; i--) {
      const lg = chronoLogs[i];
      const v = lg.records[st.id];
      if (!v) continue;
      if (v === "Y") {
        streak++;
        streakLabels.unshift(sessNames[lg.sessionId] || lg.sessionId);
      } else {
        break;
      }
    }
    chronoLogs.forEach((lg) => {
      if (lg.date >= weekAgo && lg.date <= today && lg.records[st.id] === "Y") weekYok++;
    });

    const cConsec = Math.max(1, Number(state.settings.critConsec || 3));
    const cWeekly = Math.max(1, Number(state.settings.critWeekly || 5));
    if (streak >= cConsec || weekYok >= cWeekly) {
      const reason = streak >= cConsec
        ? `${streak} Vakit Peş Peşe Yok (${streakLabels.slice(-cConsec).join(", ")})`
        : `Son 7 Günde ${weekYok} Yok`;
      flagged.push({ student: st, streak, weekYok, reason });
    }
  });
  return flagged.sort((a, b) => b.streak - a.streak || b.weekYok - a.weekYok);
}

function buildParentWhatsAppText(student, typeObj) {
  const tObj = typeObj || getYoklamaType(state.repTypeId || state.selectedTypeId);
  const today = getTodayParts().ymd;
  const weekAgo = addDaysYmd(today, -6);
  let cV = 0, cY = 0, cI = 0, cH = 0, cG = 0;
  const recentYok = [];
  const sessNames = {};
  (tObj.sessions || []).forEach((s) => { sessNames[s.id] = s.name; });

  Object.values(state.logsByKey)
    .filter((lg) => lg.typeId === tObj.id && lg.date >= weekAgo && lg.date <= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .forEach((lg) => {
      const v = (lg.records || {})[student.id];
      if (!v) return;
      if (v === "V") cV++;
      else if (v === "Y") {
        cY++;
        const nt = (lg.notes || {})[student.id];
        recentYok.push(`• ${formatDateTrShort(lg.date)} ${sessNames[lg.sessionId] || lg.sessionId}${nt ? " (" + nt + ")" : ""}`);
      } else if (v === "I") cI++;
      else if (v === "H") cH++;
      else if (v === "G") cG++;
    });

  const tot = cV + cY + cI + cH + cG;
  const pct = tot ? Math.round(((cV + cG) / tot) * 100) : 0;
  const lines = [
    `Selamün Aleyküm Sayın Veli,`,
    `*${state.settings.schoolName}* — ${tObj.name} Bilgilendirmesi`,
    ``,
    `Talebe: *${student.name}* (${student.nevi} • ${student.grup})`,
    `Son 7 Gün Özeti: Katılım *%${pct}* (Var: ${cV}, Yok: ${cY}, İzinli: ${cI}, Hasta: ${cH}${cG ? ", Geç: " + cG : ""})`
  ];
  if (recentYok.length) {
    lines.push(``, `Son Devamsızlıklar:`, ...recentYok.slice(-5));
  }
  lines.push(``, `Bilgilerinize sunar, hayırlı günler dileriz.`);
  return lines.join("\n");
}

function sendParentWhatsApp(studentId) {
  const st = state.students.find((s) => s.id === studentId);
  if (!st) return;
  const msg = buildParentWhatsAppText(st, getYoklamaType(state.repTypeId || state.selectedTypeId));
  const cleanPhone = String(st.parentPhone || "").replace(/[^\d]/g, "");
  const url = cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`
    : `https://wa.me/?text=${encodeURIComponent(msg)}`;
  if (!cleanPhone) showToast("Veli numarası kayıtlı değil — WhatsApp kişi seçimi açılıyor.");
  window.open(url, "_blank", "noopener");
}

function renderCriticalAlertCard(cardEl, badgeEl, listEl, typeId) {
  if (!cardEl || !listEl) return;
  const flagged = computeCriticalStudents(typeId);
  if (!flagged.length) {
    cardEl.classList.add("hidden");
    return;
  }
  cardEl.classList.remove("hidden");
  const subEl = cardEl.querySelector(".crit-sub");
  if (subEl) subEl.textContent = `Peş peşe ${state.settings.critConsec || 3}+ vakit veya haftada ${state.settings.critWeekly || 5}+ Yok olan talebeler`;
  if (badgeEl) badgeEl.textContent = `${flagged.length} Talebe`;
  listEl.innerHTML = flagged.slice(0, 6).map((item, i) => `
    <div class="crit-row">
      <button type="button" class="crit-row-left" data-open-student="${escHtml(item.student.id)}">
        <span class="stu-avatar av-${i % 5}">${escHtml(getInitials(item.student.name))}</span>
        <div class="arank-info">
          <div class="arank-name">${escHtml(item.student.name)}</div>
          <div class="arank-sub">${escHtml(item.reason)} • ${escHtml(item.student.grup)}</div>
        </div>
      </button>
      <button type="button" class="crit-wa-btn" data-wa-parent="${escHtml(item.student.id)}" title="Veliye WhatsApp Mesajı Gönder">
        <span>Veli WA</span>
      </button>
    </div>
  `).join("");
}

// ---------- TALEBE DETAY KARTI & AYLIK TAKVİM ----------
async function openStudentDetailModal(studentId) {
  const st = state.students.find((s) => s.id === studentId);
  if (!st) return;
  state.detailStudentId = st.id;
  const now = getTodayParts();
  state.detailMonthYm = state.repPeriod === "aylik" && state.repMonth
    ? state.repMonth
    : `${now.year}-${String(now.month).padStart(2, "0")}`;
  state.detailSelectedDate = "";
  await ensureYearLoaded(state.detailMonthYm.slice(0, 4));
  renderStudentDetailModal();
  $("studentDetailModal").classList.remove("hidden");
  pushNavState("modal:studentDetail");
}

function renderStudentDetailModal() {
  const st = state.students.find((s) => s.id === state.detailStudentId);
  if (!st) return;
  const tObj = getYoklamaType(state.repTypeId || state.selectedTypeId);
  const [yr, mo] = state.detailMonthYm.split("-").map(Number);
  const prefix = `${yr}-${String(mo).padStart(2, "0")}`;

  $("sdAvatar").textContent = getInitials(st.name);
  $("sdName").textContent = st.name;
  $("sdMeta").textContent = `${st.nevi} • ${st.grup}${st.active === false ? " • Arşiv (" + (st.statusNote || "Mezun") + ")" : ""}`;
  $("sdMonthTitle").textContent = `${TR_MONTHS_FULL[mo - 1]} ${yr}`;

  const sessNames = {};
  (tObj.sessions || []).forEach((s) => { sessNames[s.id] = s.name; });

  let cV = 0, cY = 0, cI = 0, cH = 0, cG = 0;
  const dayRecords = {};
  const notesLog = [];

  Object.values(state.logsByKey)
    .filter((lg) => lg.typeId === tObj.id && String(lg.date).startsWith(prefix))
    .sort((a, b) => a.date.localeCompare(b.date))
    .forEach((lg) => {
      const val = (lg.records || {})[st.id];
      if (!val) return;
      if (val === "V") cV++; else if (val === "Y") cY++; else if (val === "I") cI++; else if (val === "H") cH++; else if (val === "G") cG++;
      if (!dayRecords[lg.date]) dayRecords[lg.date] = [];
      const note = (lg.notes || {})[st.id] || "";
      dayRecords[lg.date].push({ session: sessNames[lg.sessionId] || lg.sessionId, status: val, note });
      if (val !== "V") {
        notesLog.unshift({ date: lg.date, session: sessNames[lg.sessionId] || lg.sessionId, status: val, note });
      }
    });

  const tot = cV + cY + cI + cH + cG;
  const pct = tot ? Math.round(((cV + cG) / tot) * 100) : 0;
  const showG = Boolean(tObj.allowLate || cG > 0);
  const grid = $("sdStatsGrid");
  grid.classList.toggle("has-5", showG);
  grid.innerHTML = `
    <div class="sd-stat-pill is-v"><strong>%${pct}</strong><span>Katılım</span></div>
    <div class="sd-stat-pill"><strong>${cV}</strong><span>Var</span></div>
    <div class="sd-stat-pill is-y"><strong>${cY}</strong><span>Yok</span></div>
    <div class="sd-stat-pill"><strong>${cI + cH}</strong><span>İzin / Hasta</span></div>
    ${showG ? `<div class="sd-stat-pill is-g"><strong>${cG}</strong><span>Geç</span></div>` : ""}
  `;

  // Monthly calendar grid (Pzt=0 .. Paz=6)
  const dim = getDaysInMonth(yr, mo);
  const firstDow = getDayOfWeek(`${prefix}-01`);
  const leadBlanks = firstDow === 0 ? 6 : firstDow - 1;
  const cells = [];
  for (let b = 0; b < leadBlanks; b++) cells.push(`<div class="sd-day-cell empty"></div>`);
  for (let d = 1; d <= dim; d++) {
    const dStr = `${prefix}-${String(d).padStart(2, "0")}`;
    const entries = dayRecords[dStr] || [];
    const hasY = entries.some((e) => e.status === "Y");
    const hasIH = entries.some((e) => e.status === "I" || e.status === "H");
    const hasG = entries.some((e) => e.status === "G");
    const hasV = entries.some((e) => e.status === "V");
    const dots = [];
    if (hasY) dots.push('<i class="lg-dot is-y"></i>');
    if (hasIH) dots.push('<i class="lg-dot is-i"></i>');
    if (hasG) dots.push('<i class="lg-dot is-g"></i>');
    if (!hasY && !hasIH && !hasG && hasV) dots.push('<i class="lg-dot is-v"></i>');
    cells.push(`<button type="button" class="sd-day-cell ${state.detailSelectedDate === dStr ? "selected" : ""}" data-sd-day="${dStr}">
      <span class="sd-day-num">${d}</span>
      <span class="sd-day-dots">${dots.join("")}</span>
    </button>`);
  }
  $("sdCalendarGrid").innerHTML = cells.join("");

  // Selected day breakdown
  const bdEl = $("sdDayBreakdown");
  if (state.detailSelectedDate && dayRecords[state.detailSelectedDate]) {
    const mapLbl = { V: "Var", Y: "Yok", I: "İzinli", H: "Hasta", G: "Geç" };
    bdEl.classList.remove("hidden");
    bdEl.innerHTML = `<strong>${formatDateTrLong(state.detailSelectedDate)}</strong>
      <div class="sd-day-chips">${dayRecords[state.detailSelectedDate].map((e) =>
        `<span class="sd-day-chip st-${e.status}">${escHtml(e.session)}: ${mapLbl[e.status] || e.status}${e.note ? " (" + escHtml(e.note) + ")" : ""}</span>`
      ).join("")}</div>`;
  } else {
    bdEl.classList.add("hidden");
  }

  // Notes history
  const mapLbl = { Y: "Yok", I: "İzinli", H: "Hasta", G: "Geç Kaldı" };
  $("sdNotesList").innerHTML = notesLog.length ? notesLog.slice(0, 14).map((n) => `
    <div class="sd-note-item">
      <span><strong>${formatDateTrShort(n.date)} ${escHtml(n.session)}</strong>${n.note ? " — " + escHtml(n.note) : ""}</span>
      <span class="sd-day-chip st-${n.status}">${mapLbl[n.status] || n.status}</span>
    </div>
  `).join("") : `<div class="card-sub">Bu ayda devamsızlık veya açıklama kaydı bulunmuyor.</div>`;

  $("sdVeliPhoneMeta").textContent = st.parentPhone
    ? `Kayıtlı Veli Telefonu: ${st.parentPhone}`
    : "Veli telefonu kayıtlı değil (Yönetim → Talebeler'den ekleyebilirsiniz)";
}

// ---------- MADING / PANO İÇİN KURUMSAL A4 PDF RAPOR TASARIMI ----------
function exportMadingPdf() {
  const m = state.lastReportModel;
  if (!m) { showToast("Önce rapor verilerinin yüklenmesini bekleyin."); return; }

  const win = window.open("", "_blank");
  if (!win) { showToast("Lütfen tarayıcıda açılır pencere (pop-up) izni verin."); return; }

  const s = state.settings;
  const schoolTitle = escHtml((s.schoolName || "MEDRESE TALEBE YOKLAMA SİSTEMİ").toUpperCase());
  const sloganTxt = escHtml(s.slogan || "İlim • Ahlak • İstikamet");
  const footerSig = escHtml(s.excelFooter || "Medrese İdaresi • Onay & İmza");
  let defaultIconHref = "";
  try { defaultIconHref = new URL("icon-192.png", window.location.href).href; } catch (_) {}
  const logoHtml = (s.logoData && s.logoData.startsWith("data:image/"))
    ? `<img src="${s.logoData}" alt="Logo" />`
    : (defaultIconHref ? `<img src="${defaultIconHref}" alt="Logo" />` : DEFAULT_LOGO_SVG);

  const periodBadge = m.period === "haftalik" ? "HAFTALIK PANO İLANI"
    : (m.period === "aylik" ? "AYLIK PANO İLANI" : "YILLIK PANO İLANI");
  const honorTitle = m.period === "haftalik" ? "HAFTANIN ÖRNEK TALEBELERİ"
    : (m.period === "aylik" ? "AYIN ÖRNEK TALEBELERİ" : "YILIN ÖRNEK TALEBELERİ");

  const now = getTodayParts();
  const printDate = `${String(now.day).padStart(2, "0")}.${String(now.month).padStart(2, "0")}.${now.year}`;
  const pctStr = m.totals.overallPct.toFixed(1).replace(".", ",");
  const showGec = Boolean(m.typeObj.allowLate || m.totals.G > 0);

  // Honor Roll (%100 attendance with at least 1 record, fallback to top >=95%)
  let honorStudents = m.studentRows.filter((r) => r.total > 0 && r.Y === 0 && r.I === 0 && r.H === 0 && (r.G || 0) === 0);
  let honorSub = "(%100 EKSİKSİZ KATILIM)";
  if (!honorStudents.length) {
    honorStudents = [...m.studentRows].filter((r) => r.total > 0).sort((a, b) => b.pct - a.pct || b.V - a.V).slice(0, 8);
    honorSub = "(EN YÜKSEK KATILIM GÖSTERENLER)";
  }

  const laurelLeft = `<svg width="24" height="32" viewBox="0 0 24 32" fill="none"><path d="M18,28 C9,24 5,15 8,4" stroke="#C99738" stroke-width="1.8" stroke-linecap="round"/><ellipse cx="7" cy="9" rx="3" ry="1.6" transform="rotate(-35 7 9)" fill="#C99738"/><ellipse cx="6" cy="15" rx="3.2" ry="1.6" transform="rotate(-20 6 15)" fill="#C99738"/><ellipse cx="8" cy="21" rx="3.2" ry="1.6" transform="rotate(5 8 21)" fill="#C99738"/><ellipse cx="13" cy="26" rx="3" ry="1.5" transform="rotate(28 13 26)" fill="#C99738"/></svg>`;
  const laurelRight = `<svg width="24" height="32" viewBox="0 0 24 32" fill="none" style="transform:scaleX(-1)"><path d="M18,28 C9,24 5,15 8,4" stroke="#C99738" stroke-width="1.8" stroke-linecap="round"/><ellipse cx="7" cy="9" rx="3" ry="1.6" transform="rotate(-35 7 9)" fill="#C99738"/><ellipse cx="6" cy="15" rx="3.2" ry="1.6" transform="rotate(-20 6 15)" fill="#C99738"/><ellipse cx="8" cy="21" rx="3.2" ry="1.6" transform="rotate(5 8 21)" fill="#C99738"/><ellipse cx="13" cy="26" rx="3" ry="1.5" transform="rotate(28 13 26)" fill="#C99738"/></svg>`;

  const honorItemsHtml = honorStudents.length
    ? honorStudents.slice(0, 14).map((r) => `
        <div class="honor-item">
          <span class="honor-star">★</span>
          <strong>${escHtml(r.student.name)}</strong>
          <small>(${escHtml(r.student.nevi)} • ${escHtml(r.student.grup)})</small>
        </div>`).join("")
    : `<div class="muted-center">Bu dönem için yeterli kayıt bulunmuyor.</div>`;

  const groupBarsHtml = m.groupList.length
    ? m.groupList.slice(0, 8).map((g, i) => {
        const gp = g.total ? (((g.V + (g.G || 0)) / g.total) * 100).toFixed(1).replace(".", ",") : "0,0";
        const gw = g.total ? Math.round(((g.V + (g.G || 0)) / g.total) * 100) : 0;
        return `<div class="grp-row">
          <div class="grp-top"><span>${i + 1}. ${escHtml(g.label)}</span><strong>%${gp} Katılım</strong></div>
          <div class="grp-track"><div class="grp-fill ${i === 0 ? "is-gold" : ""}" style="width:${gw}%"></div></div>
        </div>`;
      }).join("")
    : `<div class="muted-center">Grup verisi yok.</div>`;

  const tableRowsHtml = m.studentRows.map((r, idx) => {
    const pStr = r.total ? `%${r.pct.toFixed(1).replace(".", ",")}` : "—";
    const pCls = r.pct >= 95 ? "pct-hi" : (r.pct >= 80 ? "pct-mid" : "pct-lo");
    const cellPill = (val, cls) => val > 0 ? `<span class="cell-badge ${cls}">${val}</span>` : `<span class="zero">0</span>`;
    return `<tr>
      <td class="c">${idx + 1}</td>
      <td class="name-col">${escHtml(r.student.name)}${r.student.active === false ? ' <span class="arch-mini">Arşiv</span>' : ""}</td>
      <td>${escHtml(r.student.nevi)} • ${escHtml(r.student.grup)}</td>
      <td class="c bold">${r.V}</td>
      <td class="c">${cellPill(r.Y, "b-y")}</td>
      <td class="c">${cellPill(r.I, "b-i")}</td>
      <td class="c">${cellPill(r.H, "b-h")}</td>
      ${showGec ? `<td class="c">${cellPill(r.G || 0, "b-g")}</td>` : ""}
      <td class="c"><span class="pct-pill ${pCls}">${pStr}</span></td>
    </tr>`;
  }).join("");

  const htmlDoc = `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="UTF-8" />
<title>${schoolTitle} — Pano PDF Raporu</title>
<style>
  @page { size: A4 portrait; margin: 11mm; }
  * { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body { font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Arial, sans-serif; background: #e9e6de; color: #162436; padding: 20px 14px 40px; }

  .toolbar {
    max-width: 794px; margin: 0 auto 16px; background: #0f2942; color: #fff;
    padding: 12px 16px; border-radius: 14px; display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
    box-shadow: 0 8px 24px rgba(15,41,66,0.22);
  }
  .tb-left { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; font-size: 13px; font-weight: 600; }
  .tb-left label { display: inline-flex; align-items: center; gap: 5px; cursor: pointer; }
  .tb-btn {
    background: linear-gradient(135deg, #d8a745, #b88424); color: #091b2e;
    border: none; border-radius: 10px; padding: 9px 18px; font-size: 13.5px; font-weight: 800; cursor: pointer;
  }

  .sheet {
    max-width: 794px; min-height: 1080px; margin: 0 auto 22px; background: #ffffff;
    border-radius: 12px; padding: 26px 28px 24px; position: relative;
    box-shadow: 0 12px 32px rgba(15,41,66,0.12); display: flex; flex-direction: column;
  }
  .sheet-page2 { page-break-before: always; break-before: page; min-height: auto; }

  .banner {
    background: linear-gradient(135deg, #0f2942 0%, #163a5c 100%);
    border-top: 5px solid #c99738; border-bottom: 3px solid #c99738;
    border-radius: 12px; padding: 18px 22px; color: #ffffff;
    display: flex; align-items: center; gap: 18px; margin-bottom: 18px;
  }
  .banner-logo {
    width: 68px; height: 68px; border-radius: 16px; overflow: hidden; flex-shrink: 0;
    border: 2px solid #e7d2a2; background: #091b2e;
  }
  .banner-logo img, .banner-logo svg { width: 100%; height: 100%; object-fit: cover; display: block; }
  .banner-text { flex: 1; }
  .banner-kicker { display: inline-block; font-size: 10.5px; font-weight: 800; letter-spacing: 1.5px; color: #f6df98; background: rgba(255,255,255,0.1); padding: 3px 10px; border-radius: 99px; margin-bottom: 5px; }
  .banner-text h1 { font-size: 21px; font-weight: 800; letter-spacing: 0.3px; line-height: 1.2; }
  .banner-meta { font-size: 12.5px; color: #e2e8f0; margin-top: 4px; font-weight: 600; }

  .kpi-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 18px; }
  .kpi-box {
    background: #faf9f5; border: 1.5px solid #e2ddd0; border-radius: 12px;
    padding: 14px 10px; text-align: center;
  }
  .kpi-box.primary { background: #0f2942; border-color: #c99738; color: #ffffff; }
  .kpi-box strong { display: block; font-size: 26px; font-weight: 800; line-height: 1.1; }
  .kpi-box.primary strong { color: #f6df98; }
  .kpi-box.danger strong { color: #b91c1c; }
  .kpi-box span { display: block; font-size: 11.5px; font-weight: 700; color: #64748b; margin-top: 4px; }
  .kpi-box.primary span { color: #cbd5e1; }

  .honor-card {
    background: linear-gradient(180deg, #fffdf7 0%, #fbf6e8 100%);
    border: 2px solid #c99738; border-radius: 14px; padding: 18px 20px; margin-bottom: 18px;
    box-shadow: inset 0 0 0 3px #ffffff, inset 0 0 0 4.5px #e8d39f;
  }
  .honor-head { display: flex; align-items: center; justify-content: center; gap: 12px; text-align: center; margin-bottom: 14px; }
  .honor-head h2 { font-size: 16px; font-weight: 800; color: #0f2942; letter-spacing: 0.5px; }
  .honor-head div { font-size: 11px; font-weight: 800; color: #9a6d1c; margin-top: 2px; }
  .honor-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 18px; }
  .honor-item { display: flex; align-items: baseline; gap: 6px; font-size: 13px; border-bottom: 1px dashed #e7d2a2; padding-bottom: 5px; }
  .honor-star { color: #c99738; font-size: 13px; }
  .honor-item strong { color: #0f2942; }
  .honor-item small { color: #64748b; font-size: 11px; }
  .honor-foot { text-align: center; font-size: 11.5px; font-style: italic; color: #64748b; margin-top: 12px; }

  .grp-card { border: 1.5px solid #e2e8f0; border-radius: 14px; padding: 16px 18px; margin-bottom: 18px; }
  .grp-card h3 { font-size: 14px; font-weight: 800; color: #0f2942; text-align: center; letter-spacing: 0.6px; margin-bottom: 12px; }
  .grp-row { margin-bottom: 10px; }
  .grp-row:last-child { margin-bottom: 0; }
  .grp-top { display: flex; justify-content: space-between; font-size: 12.5px; font-weight: 700; color: #1e293b; margin-bottom: 4px; }
  .grp-track { height: 10px; border-radius: 99px; background: #eef2f6; overflow: hidden; }
  .grp-fill { height: 100%; border-radius: 99px; background: #0f2942; }
  .grp-fill.is-gold { background: linear-gradient(90deg, #c99738, #e0b354); }

  .sheet-footer {
    margin-top: auto; padding-top: 16px; border-top: 1.5px solid #e2e8f0;
    display: flex; align-items: flex-end; justify-content: space-between; font-size: 11.5px; color: #64748b;
  }
  .sig-box { text-align: right; }
  .sig-box strong { display: block; color: #0f2942; font-size: 12.5px; margin-bottom: 16px; }
  .sig-line { display: inline-block; width: 150px; border-top: 1px solid #94a3b8; padding-top: 4px; font-size: 10.5px; }

  /* Sayfa 2: Pano Devam Çizelgesi */
  .slim-banner {
    background: #0f2942; border-bottom: 3px solid #c99738; border-radius: 10px;
    padding: 12px 16px; color: #fff; text-align: center; margin-bottom: 14px;
  }
  .slim-banner h2 { font-size: 16px; font-weight: 800; letter-spacing: 0.4px; }
  .slim-banner div { font-size: 11.5px; color: #f6df98; margin-top: 2px; font-weight: 600; }

  table { width: 100%; border-collapse: collapse; font-size: 12px; }
  thead { display: table-header-group; }
  tr { break-inside: avoid; page-break-inside: avoid; }
  th {
    background: #0f2942; color: #ffffff; padding: 9px 7px; font-weight: 700;
    border: 1px solid #0f2942; text-align: left; font-size: 11.5px;
  }
  th.c, td.c { text-align: center; }
  td { padding: 7.5px 7px; border: 1px solid #dce2ea; }
  tbody tr:nth-child(even) { background: #f8fafc; }
  .name-col { font-weight: 700; color: #0f2942; }
  .bold { font-weight: 700; }
  .zero { color: #94a3b8; }
  .cell-badge { display: inline-block; min-width: 24px; padding: 1px 6px; border-radius: 6px; font-weight: 800; font-size: 11.5px; }
  .b-y { background: #fee2e2; color: #991b1b; }
  .b-i { background: #fef3c7; color: #92400e; }
  .b-h { background: #e0f2fe; color: #075985; }
  .b-g { background: #f3e8ff; color: #6b21a8; }
  .pct-pill { font-weight: 800; padding: 2px 7px; border-radius: 99px; font-size: 11px; }
  .pct-hi { background: #dcfce7; color: #166534; }
  .pct-mid { background: #fef3c7; color: #92400e; }
  .pct-lo { background: #fee2e2; color: #991b1b; }
  .arch-mini { font-size: 9.5px; background: #e2e8f0; color: #475569; padding: 1px 5px; border-radius: 4px; font-weight: 700; }
  tfoot td { background: #faf5e8; font-weight: 800; color: #0f2942; border-top: 2px solid #c99738; padding: 9px 7px; }
  .muted-center { text-align: center; color: #64748b; font-size: 12px; padding: 8px; }
  .hide-sec { display: none !important; }

  @media print {
    body { background: #ffffff; padding: 0; }
    .toolbar { display: none !important; }
    .sheet { box-shadow: none; margin: 0; padding: 0; border-radius: 0; max-width: none; min-height: 270mm; }
    .sheet-page2 { min-height: auto; }
  }
</style>
</head>
<body>
  <div class="toolbar">
    <div class="tb-left">
      <label><input type="checkbox" id="chkHonor" checked /> Şeref Tablosu</label>
      <label><input type="checkbox" id="chkGroups" checked /> Grup Sıralaması</label>
      <label><input type="checkbox" id="chkPage2" checked /> 2. Sayfa (Talebe Çizelgesi)</label>
    </div>
    <button type="button" class="tb-btn" onclick="window.print()">PDF Olarak Kaydet / Yazdır (A4)</button>
  </div>

  <!-- SAYFA 1: PANO ÖZETİ & ŞEREF TABLOSU -->
  <section class="sheet">
    <div class="banner">
      <div class="banner-logo">${logoHtml}</div>
      <div class="banner-text">
        <span class="banner-kicker">${periodBadge}</span>
        <h1>${schoolTitle}</h1>
        <div class="banner-meta">${escHtml(m.typeObj.name)} • ${escHtml(m.periodLabel)} • ${sloganTxt}</div>
      </div>
    </div>

    <div class="kpi-row">
      <div class="kpi-box primary"><strong>%${pctStr}</strong><span>Genel Katılım Oranı</span></div>
      <div class="kpi-box"><strong>${m.totals.V.toLocaleString("tr-TR")}</strong><span>Toplam Var</span></div>
      <div class="kpi-box danger"><strong>${m.totals.Y.toLocaleString("tr-TR")}</strong><span>Toplam Yok</span></div>
      <div class="kpi-box"><strong>${(m.totals.I + m.totals.H).toLocaleString("tr-TR")}</strong><span>İzinli / Hasta${showGec ? ` • ${m.totals.G} Geç` : ""}</span></div>
    </div>

    <div id="secHonor" class="honor-card">
      <div class="honor-head">
        ${laurelLeft}
        <div>
          <h2>${honorTitle}</h2>
          <div>${honorSub}</div>
        </div>
        ${laurelRight}
      </div>
      <div class="honor-grid">${honorItemsHtml}</div>
      <div class="honor-foot">Her vakitte eksiksiz devam sağlayan kıymetli talebelerimizi tebrik ederiz.</div>
    </div>

    <div id="secGroups" class="grp-card">
      <h3>GRUP BAŞARI SIRALAMASI</h3>
      ${groupBarsHtml}
    </div>

    <div class="sheet-footer">
      <div>Duyuru Panosu İlanıdır • İlan Tarihi: ${printDate}</div>
      <div class="sig-box">
        <strong>${footerSig}</strong>
        <span class="sig-line">Mühür / İmza</span>
      </div>
    </div>
  </section>

  <!-- SAYFA 2: TALEBE DEVAM ÇİZELGESİ -->
  <section id="secPage2" class="sheet sheet-page2">
    <div class="slim-banner">
      <h2>${schoolTitle} — TALEBE DEVAM ÇİZELGESİ</h2>
      <div>${escHtml(m.typeObj.name)} • ${escHtml(m.periodLabel)} • İlan Tarihi: ${printDate}</div>
    </div>

    <table>
      <thead>
        <tr>
          <th class="c" style="width:36px;">Sıra</th>
          <th>Talebe Ad Soyad</th>
          <th>Nevi / Grup</th>
          <th class="c" style="width:46px;">Var</th>
          <th class="c" style="width:46px;">Yok</th>
          <th class="c" style="width:48px;">İzinli</th>
          <th class="c" style="width:48px;">Hasta</th>
          ${showGec ? '<th class="c" style="width:46px;">Geç</th>' : ""}
          <th class="c" style="width:68px;">Katılım %</th>
        </tr>
      </thead>
      <tbody>${tableRowsHtml}</tbody>
      <tfoot>
        <tr>
          <td colspan="2">GENEL TOPLAM / ORTALAMA</td>
          <td>${m.studentRows.length} Talebe</td>
          <td class="c">${m.totals.V}</td>
          <td class="c">${m.totals.Y}</td>
          <td class="c">${m.totals.I}</td>
          <td class="c">${m.totals.H}</td>
          ${showGec ? `<td class="c">${m.totals.G}</td>` : ""}
          <td class="c">%${pctStr}</td>
        </tr>
      </tfoot>
    </table>
  </section>

  <script>
    document.getElementById("chkHonor").addEventListener("change", function(e){ document.getElementById("secHonor").classList.toggle("hide-sec", !e.target.checked); });
    document.getElementById("chkGroups").addEventListener("change", function(e){ document.getElementById("secGroups").classList.toggle("hide-sec", !e.target.checked); });
    document.getElementById("chkPage2").addEventListener("change", function(e){ document.getElementById("secPage2").classList.toggle("hide-sec", !e.target.checked); });
  <\/script>
</body>
</html>`;

  win.document.open();
  win.document.write(htmlDoc);
  win.document.close();
}

// ---------- DÖNEM SONU & ARŞİV PANELİ ----------
function renderAdminTermPanel() {
  const active = getActiveStudents();
  const grups = getDistinctValues(active, "grup");
  const nevis = getDistinctValues(active, "nevi");
  $("promFromGrup").innerHTML = [`<option value="">Tüm Gruplar</option>`, ...grups.map((g) => `<option value="${escHtml(g)}">${escHtml(g)}</option>`)].join("");
  $("promFromNevi").innerHTML = [`<option value="">Tüm Neviler</option>`, ...nevis.map((n) => `<option value="${escHtml(n)}">${escHtml(n)}</option>`)].join("");
  updatePromotePreviewCount();

  const archived = state.students.filter((s) => s.active === false);
  $("archivedCountBadge").textContent = String(archived.length);
  $("archivedStudentsList").innerHTML = archived.length ? archived.map((s) => `
    <div class="manage-row">
      <div>
        <div class="manage-row-name">${escHtml(s.name)}</div>
        <div class="manage-row-sub">${escHtml(s.nevi)} • ${escHtml(s.grup)} • ${escHtml(s.statusNote || "Mezun / Ayrılan")}</div>
      </div>
      <div class="manage-row-btns">
        <button type="button" class="btn-outline-sm" data-restore-stu="${escHtml(s.id)}">Tekrar Aktif Et</button>
      </div>
    </div>
  `).join("") : `<div class="card-sub">Henüz arşivlenmiş talebe bulunmuyor. Talebeler Listesi'nden herhangi bir talebeyi "Arşivle" butonuyla buraya taşıyabilirsiniz.</div>`;
}

function updatePromotePreviewCount() {
  const fg = $("promFromGrup").value;
  const fn = $("promFromNevi").value;
  if (!fg && !fn) {
    $("promPreviewCount").textContent = "Taşımak için en az bir kaynak Grup veya Nevi seçiniz.";
    return;
  }
  const cnt = getActiveStudents().filter((s) =>
    (!fg || s.grup.toLowerCase() === fg.toLowerCase()) &&
    (!fn || s.nevi.toLowerCase() === fn.toLowerCase())
  ).length;
  $("promPreviewCount").textContent = `Seçime uyan ${cnt} aktif talebe taşınacak.`;
}

// ---------- DÜZENLEME GEÇMİŞİ (DENETİM KAYDI) ----------
function renderAdminAuditPanel() {
  const q = ($("auditSearchInput") ? $("auditSearchInput").value : "").trim().toLowerCase();
  const list = (state.auditLogs || []).filter((a) => !q || `${a.timestamp} ${a.date} ${a.typeName} ${a.sessionName} ${a.hocaName} ${a.actionType} ${a.summary}`.toLowerCase().includes(q));
  $("auditLogList").innerHTML = list.length ? list.map((a) => {
    const bCls = /Geçmiş/i.test(a.actionType) ? "is-past" : (/Yeni/i.test(a.actionType) ? "is-new" : (/Sil/i.test(a.actionType) ? "is-del" : ""));
    return `<div class="audit-row">
      <div class="audit-main">
        <strong>${escHtml(a.hocaName)} • ${escHtml(a.typeName)} (${escHtml(a.sessionName)})</strong>
        <span>Kayıt Tarihi: ${escHtml(a.date)} • ${escHtml(a.summary)}</span>
        <span>İşlem Zamanı: ${escHtml(a.timestamp)}</span>
      </div>
      <span class="audit-badge ${bCls}">${escHtml(a.actionType)}</span>
    </div>`;
  }).join("") : `<div class="card-sub">Henüz düzenleme geçmişi kaydı bulunmuyor.</div>`;
}

function bindV21Events() {
  // Mading PDF
  $("exportPdfBtn").addEventListener("click", exportMadingPdf);

  // Tıklanabilir Talebe Detay Kartı & Veli WhatsApp (Ana Sayfa + Raporlar)
  document.addEventListener("click", (e) => {
    const waBtn = e.target.closest("[data-wa-parent]");
    if (waBtn) { e.stopPropagation(); sendParentWhatsApp(waBtn.getAttribute("data-wa-parent")); return; }
    const stuBtn = e.target.closest("[data-open-student]");
    if (stuBtn) { openStudentDetailModal(stuBtn.getAttribute("data-open-student")); return; }
  });

  // Talebe Detay Modal Kontrolleri
  $("closeStudentDetailBtn").addEventListener("click", () => $("studentDetailModal").classList.add("hidden"));
  $("sdPrevMonthBtn").addEventListener("click", async () => {
    const [y, m] = state.detailMonthYm.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 2, 1));
    state.detailMonthYm = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}`;
    state.detailSelectedDate = "";
    await ensureYearLoaded(state.detailMonthYm.slice(0, 4));
    renderStudentDetailModal();
  });
  $("sdNextMonthBtn").addEventListener("click", async () => {
    const [y, m] = state.detailMonthYm.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m, 1));
    state.detailMonthYm = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}`;
    state.detailSelectedDate = "";
    await ensureYearLoaded(state.detailMonthYm.slice(0, 4));
    renderStudentDetailModal();
  });
  $("sdCalendarGrid").addEventListener("click", (e) => {
    const cell = e.target.closest("[data-sd-day]"); if (!cell) return;
    state.detailSelectedDate = cell.getAttribute("data-sd-day");
    renderStudentDetailModal();
  });
  $("sdWhatsappParentBtn").addEventListener("click", () => sendParentWhatsApp(state.detailStudentId));
  $("sdCopyParentMsgBtn").addEventListener("click", async () => {
    const st = state.students.find((s) => s.id === state.detailStudentId); if (!st) return;
    const msg = buildParentWhatsAppText(st, getYoklamaType(state.repTypeId || state.selectedTypeId));
    try { await navigator.clipboard.writeText(msg); }
    catch (_) { const ta = document.createElement("textarea"); ta.value = msg; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); }
    showToast("Veli mesajı kopyalandı.");
  });

  // Dönem Sonu: Toplu Grup Yükseltme & Arşivden Çıkarma
  $("promFromGrup").addEventListener("change", updatePromotePreviewCount);
  $("promFromNevi").addEventListener("change", updatePromotePreviewCount);
  $("promoteGroupForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fromGrup = $("promFromGrup").value, toGrup = $("promToGrup").value.trim();
    const fromNevi = $("promFromNevi").value, toNevi = $("promToNevi").value.trim();
    if (!fromGrup && !fromNevi) { showToast("Lütfen kaynak grup veya nevi seçin."); return; }
    if (!toGrup && !toNevi) { showToast("Lütfen yeni hedef grup veya nevi adını yazın."); return; }
    if (!confirm(`Seçili aktif talebeleri toplu olarak taşımak istediğinize emin misiniz?`)) return;
    setLoading(true, "Talebeler toplu taşınıyor...");
    try {
      const res = await apiPost({ action: "promoteStudentsGroup", pin: state.pin, fromGrup, toGrup, fromNevi, toNevi });
      state.students = res.students || [];
      $("promToGrup").value = ""; $("promToNevi").value = "";
      renderAdminTermPanel();
      showToast(`${res.movedCount || 0} talebe başarıyla taşındı.`);
    } catch (err) { showToast("Hata: " + err.message); }
    finally { setLoading(false); }
  });

  $("archivedStudentsList").addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-restore-stu]"); if (!btn) return;
    setLoading(true, "Talebe tekrar aktif ediliyor...");
    try {
      const res = await apiPost({ action: "archiveStudentsBatch", pin: state.pin, ids: [btn.getAttribute("data-restore-stu")], active: true, statusNote: "" });
      state.students = res.students || [];
      renderAdminTermPanel();
      showToast("Talebe tekrar aktif listeye alındı.");
    } catch (err) { showToast("Hata: " + err.message); }
    finally { setLoading(false); }
  });

  // Düzenleme Geçmişi
  $("auditSearchInput").addEventListener("input", renderAdminAuditPanel);
  $("auditRefreshBtn").addEventListener("click", async () => {
    setLoading(true, "Düzenleme geçmişi yenileniyor...");
    try {
      const res = await apiGet({ action: "getAuditLog", pin: state.pin });
      state.auditLogs = res.auditLogs || [];
      renderAdminAuditPanel();
      showToast("Düzenleme geçmişi güncellendi.");
    } catch (err) { showToast("Hata: " + err.message); }
    finally { setLoading(false); }
  });
}


// ============================================================================
// v2.4 MOTORU: MODERN CAM MEVSİMLER, TEK CANVAS 60FPS YAĞIŞ & 3 SEVİYE KONTROL
// ============================================================================
const SEASONS_META = {
  ilkbahar: { name: "İlkbahar", desc: "Zümrüt & Bahar Yaprakları" },
  yaz:      { name: "Yaz",      desc: "Altın Güneş & Işık Huzmesi" },
  sonbahar: { name: "Sonbahar", desc: "Kehribar & Hazan Yaprakları" },
  kis:      { name: "Kış",      desc: "Kar Örtüsü & Buz Kristalleri" }
};

const SEASON_LEVEL_HINTS = {
  canli: "Kart süslemeleri + tüm sayfalarda hafif atmosferik yağış",
  hafif: "Sadece kart üstü mevsim süslemeleri (ekstra pil tasarrufu)",
  sade:  "Sadece mevsim renk paleti (süsleme ve yağış kapalı)"
};

const SEASON_SVGS = {
  kis: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><line x1="12" y1="2" x2="12" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/><line x1="19.07" y1="4.93" x2="4.93" y2="19.07"/></svg>`,
  ilkbahar: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2a4 4 0 0 1 0 7 4 4 0 0 1 0-7z"/><path d="M12 15a4 4 0 0 1 0 7 4 4 0 0 1 0-7z"/><path d="M2 12a4 4 0 0 1 7 0 4 4 0 0 1-7 0z"/><path d="M15 12a4 4 0 0 1 7 0 4 4 0 0 1-7 0z"/></svg>`,
  yaz: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="7.05" y2="7.05"/><line x1="16.95" y1="16.95" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="22" y2="12"/><line x1="4.93" y1="19.07" x2="7.05" y2="16.95"/><line x1="16.95" y1="7.05" x2="19.07" y2="4.93"/></svg>`,
  sonbahar: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`,
  photo: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`
};

function getAutoSeasonKey() {
  const m = getTodayParts().month;
  if (m >= 3 && m <= 5) return "ilkbahar";
  if (m >= 6 && m <= 8) return "yaz";
  if (m >= 9 && m <= 11) return "sonbahar";
  return "kis";
}

function getEffectiveSeasonMode() {
  try {
    const dev = localStorage.getItem(STORAGE_KEYS.season);
    if (dev && ["auto", "ilkbahar", "yaz", "sonbahar", "kis", "photo"].includes(dev)) return dev;
  } catch (_) {}
  const inst = state.settings && state.settings.seasonMode;
  if (inst && ["auto", "ilkbahar", "yaz", "sonbahar", "kis", "photo"].includes(inst)) return inst;
  return "auto";
}

function resolveActiveSeasonKey(modeOverride = "") {
  const mode = modeOverride || getEffectiveSeasonMode();
  if (mode === "photo") return "photo";
  if (SEASONS_META[mode]) return mode;
  return getAutoSeasonKey();
}

function getSeasonEffectLevel() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.seasonLevel);
    if (raw && ["canli", "hafif", "sade"].includes(raw)) return raw;
  } catch (_) {}
  return "canli";
}

// ---------- TEK CANVAS 60FPS HAFİF ATMOSFERİK YAĞIŞ MOTORU ----------
const seasonEngine = {
  rafId: 0,
  season: "",
  particles: [],
  w: 0,
  h: 0,
  lastTs: 0
};

function resizeSeasonCanvas() {
  const cvs = $("seasonCanvas");
  if (!cvs) return;
  const dpr = Math.min(1.5, window.devicePixelRatio || 1);
  seasonEngine.w = window.innerWidth;
  seasonEngine.h = window.innerHeight;
  cvs.width = Math.floor(seasonEngine.w * dpr);
  cvs.height = Math.floor(seasonEngine.h * dpr);
  const ctx = cvs.getContext("2d");
  if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function makeSeasonParticle(seasonKey, randomY = true) {
  const w = seasonEngine.w || window.innerWidth || 400;
  const h = seasonEngine.h || window.innerHeight || 700;
  const isYaz = seasonKey === "yaz";
  const base = {
    x: Math.random() * w,
    y: randomY ? Math.random() * h : (isYaz ? h + 14 : -16),
    phase: Math.random() * Math.PI * 2,
    swayAmp: 0.35 + Math.random() * 0.65,
    rot: Math.random() * Math.PI * 2,
    rotSpd: (Math.random() - 0.5) * 0.032
  };
  if (seasonKey === "kis") {
    return { ...base, r: 1.8 + Math.random() * 3.4, vy: 0.55 + Math.random() * 1.1, vx: (Math.random() - 0.5) * 0.35, alpha: 0.5 + Math.random() * 0.45, star: Math.random() < 0.25 };
  }
  if (seasonKey === "ilkbahar") {
    const palette = ["#fbcfe8", "#f9a8d4", "#fce7f3", "#f472b6"];
    return { ...base, r: 4.5 + Math.random() * 4.5, vy: 0.48 + Math.random() * 0.85, vx: 0.25 + Math.random() * 0.45, alpha: 0.52 + Math.random() * 0.36, color: palette[Math.floor(Math.random() * palette.length)] };
  }
  if (seasonKey === "sonbahar") {
    const palette = ["#d97706", "#ea580c", "#f59e0b", "#b45309", "#c2410c"];
    return { ...base, r: 5.5 + Math.random() * 5, vy: 0.62 + Math.random() * 1.0, vx: 0.35 + Math.random() * 0.55, alpha: 0.55 + Math.random() * 0.35, color: palette[Math.floor(Math.random() * palette.length)] };
  }
  // Yaz: Altın ışık zerrecikleri
  return { ...base, r: 1.8 + Math.random() * 3.2, vy: -(0.22 + Math.random() * 0.45), vx: (Math.random() - 0.5) * 0.28, alpha: 0.32 + Math.random() * 0.42 };
}

function drawSeasonFrame(ts) {
  seasonEngine.rafId = 0;
  if (document.hidden || !seasonEngine.season) return;
  const cvs = $("seasonCanvas");
  if (!cvs) return;
  const ctx = cvs.getContext("2d");
  if (!ctx) return;

  const dt = seasonEngine.lastTs ? Math.min(2.2, (ts - seasonEngine.lastTs) / 16.67) : 1;
  seasonEngine.lastTs = ts;
  const { w, h, season, particles } = seasonEngine;

  ctx.clearRect(0, 0, w, h);

  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    p.phase += 0.018 * dt;
    p.x += (p.vx + Math.sin(p.phase) * p.swayAmp) * dt;
    p.y += p.vy * dt;
    p.rot += p.rotSpd * dt;

    if (season === "yaz") {
      if (p.y < -18) { p.y = h + 14; p.x = Math.random() * w; }
    } else if (p.y > h + 20) {
      p.y = -16; p.x = Math.random() * w;
    }
    if (p.x > w + 20) p.x = -16;
    if (p.x < -20) p.x = w + 16;

    ctx.save();
    ctx.translate(p.x, p.y);
    if (season === "kis") {
      ctx.globalAlpha = p.alpha;
      if (p.star) {
        ctx.rotate(p.rot);
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.15;
        ctx.lineCap = "round";
        const sr = p.r * 1.45;
        for (let k = 0; k < 6; k++) {
          ctx.beginPath();
          ctx.moveTo(0, 0); ctx.lineTo(0, -sr);
          ctx.moveTo(0, -sr * 0.58); ctx.lineTo(sr * 0.28, -sr * 0.82);
          ctx.moveTo(0, -sr * 0.58); ctx.lineTo(-sr * 0.28, -sr * 0.82);
          ctx.stroke();
          ctx.rotate(Math.PI / 3);
        }
      } else {
        const g = ctx.createRadialGradient(0, 0, 0.2, 0, 0, p.r * 1.3);
        g.addColorStop(0, "rgba(255,255,255,0.98)");
        g.addColorStop(0.6, "rgba(224,242,254,0.65)");
        g.addColorStop(1, "rgba(186,230,253,0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, 0, p.r * 1.3, 0, Math.PI * 2); ctx.fill();
      }
    } else if (season === "ilkbahar") {
      // Gerçekçi 3D süzülen çentikli kiraz çiçeği yaprağı
      ctx.rotate(p.rot);
      ctx.scale(1, 0.52 + 0.48 * Math.abs(Math.cos(p.phase * 1.3)));
      ctx.globalAlpha = p.alpha;
      const pr = p.r * 1.1;
      const g = ctx.createLinearGradient(-pr, -pr, pr, pr);
      g.addColorStop(0, "#fff1f5");
      g.addColorStop(0.55, p.color);
      g.addColorStop(1, "#f472b6");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, pr);
      ctx.bezierCurveTo(pr * 0.95, pr * 0.45, pr * 0.95, -pr * 0.65, pr * 0.22, -pr);
      ctx.lineTo(0, -pr * 0.62);
      ctx.lineTo(-pr * 0.22, -pr);
      ctx.bezierCurveTo(-pr * 0.95, -pr * 0.65, -pr * 0.95, pr * 0.45, 0, pr);
      ctx.closePath();
      ctx.fill();
    } else if (season === "sonbahar") {
      // Gerçekçi 5 uçlu çınar/akçaağaç hazan yaprağı + 3D dönme
      ctx.rotate(p.rot);
      ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.cos(p.phase * 1.1)));
      ctx.globalAlpha = p.alpha;
      const lr = p.r * 1.05;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(0, -lr);
      ctx.lineTo(lr * 0.24, -lr * 0.42);
      ctx.lineTo(lr * 0.88, -lr * 0.52);
      ctx.lineTo(lr * 0.48, -lr * 0.06);
      ctx.lineTo(lr * 0.92, lr * 0.28);
      ctx.lineTo(lr * 0.3, lr * 0.38);
      ctx.lineTo(lr * 0.36, lr * 0.78);
      ctx.lineTo(0, lr * 0.52);
      ctx.lineTo(-lr * 0.36, lr * 0.78);
      ctx.lineTo(-lr * 0.3, lr * 0.38);
      ctx.lineTo(-lr * 0.92, lr * 0.28);
      ctx.lineTo(-lr * 0.48, -lr * 0.06);
      ctx.lineTo(-lr * 0.88, -lr * 0.52);
      ctx.lineTo(-lr * 0.24, -lr * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(254, 243, 199, 0.55)";
      ctx.lineWidth = 0.7;
      ctx.beginPath(); ctx.moveTo(0, -lr * 0.75); ctx.lineTo(0, lr * 0.95); ctx.stroke();
    } else if (season === "yaz") {
      const pulse = 0.65 + 0.35 * Math.sin(p.phase * 1.6);
      ctx.globalAlpha = p.alpha * pulse;
      const g = ctx.createRadialGradient(0, 0, 0.2, 0, 0, p.r * 2.1);
      g.addColorStop(0, "rgba(254, 243, 199, 0.95)");
      g.addColorStop(0.5, "rgba(245, 158, 11, 0.45)");
      g.addColorStop(1, "rgba(245, 158, 11, 0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, p.r * 2.1, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  seasonEngine.rafId = requestAnimationFrame(drawSeasonFrame);
}

function stopSeasonCanvas() {
  if (seasonEngine.rafId) { cancelAnimationFrame(seasonEngine.rafId); seasonEngine.rafId = 0; }
  seasonEngine.season = "";
  seasonEngine.particles = [];
  const cvs = $("seasonCanvas");
  if (cvs) {
    const ctx = cvs.getContext("2d");
    if (ctx) ctx.clearRect(0, 0, cvs.width, cvs.height);
  }
}

function syncSeasonCanvas(seasonKey, level) {
  const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!seasonKey || !SEASONS_META[seasonKey] || level !== "canli" || prefersReduced) {
    stopSeasonCanvas();
    return;
  }
  resizeSeasonCanvas();
  const count = window.innerWidth < 768 ? 24 : 38;
  if (seasonEngine.season !== seasonKey || seasonEngine.particles.length !== count) {
    seasonEngine.season = seasonKey;
    seasonEngine.particles = Array.from({ length: count }, () => makeSeasonParticle(seasonKey, true));
  }
  if (!seasonEngine.rafId && !document.hidden) {
    seasonEngine.lastTs = 0;
    seasonEngine.rafId = requestAnimationFrame(drawSeasonFrame);
  }
}

function openSeasonPickerSheet() {
  const mode = getEffectiveSeasonMode();
  const level = getSeasonEffectLevel();
  const autoKey = getAutoSeasonKey();
  const autoName = SEASONS_META[autoKey] ? SEASONS_META[autoKey].name : "Kış";
  if ($("spAutoDesc")) $("spAutoDesc").textContent = `Şu an otomatik: ${autoName}`;
  $("seasonPickerGrid").querySelectorAll("[data-pick-season]").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-pick-season") === mode);
  });
  if ($("seasonLevelSeg")) {
    $("seasonLevelSeg").querySelectorAll("[data-season-level]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-season-level") === level);
    });
  }
  if ($("seasonLevelHint")) $("seasonLevelHint").textContent = SEASON_LEVEL_HINTS[level] || "";
  $("seasonPickerSheet").classList.remove("hidden");
  pushNavState("sheet:season");
}

function bindV24SeasonEvents() {
  if ($("seasonQuickBtn")) $("seasonQuickBtn").addEventListener("click", openSeasonPickerSheet);
  if ($("homeSeasonPill")) $("homeSeasonPill").addEventListener("click", openSeasonPickerSheet);
  if ($("closeSeasonSheetBtn")) $("closeSeasonSheetBtn").addEventListener("click", () => $("seasonPickerSheet").classList.add("hidden"));

  if ($("seasonPickerGrid")) {
    $("seasonPickerGrid").addEventListener("click", (e) => {
      const card = e.target.closest("[data-pick-season]");
      if (!card) return;
      const picked = card.getAttribute("data-pick-season");
      try { localStorage.setItem(STORAGE_KEYS.season, picked); } catch (_) {}
      $("seasonPickerGrid").querySelectorAll("[data-pick-season]").forEach((b) => b.classList.toggle("active", b === card));
      applyBrandingToDom();
      const resolved = resolveActiveSeasonKey();
      const lbl = picked === "auto"
        ? `Otomatik Mevsim (${SEASONS_META[resolved].name}) aktif`
        : (picked === "photo" ? "Kurum Fotoğrafı modu aktif" : `${SEASONS_META[resolved].name} teması aktif`);
      showToast(lbl);
      $("seasonPickerSheet").classList.add("hidden");
    });
  }

  if ($("seasonLevelSeg")) {
    $("seasonLevelSeg").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-season-level]");
      if (!btn) return;
      const lvl = btn.getAttribute("data-season-level");
      try { localStorage.setItem(STORAGE_KEYS.seasonLevel, lvl); } catch (_) {}
      $("seasonLevelSeg").querySelectorAll("[data-season-level]").forEach((b) => b.classList.toggle("active", b === btn));
      if ($("seasonLevelHint")) $("seasonLevelHint").textContent = SEASON_LEVEL_HINTS[lvl] || "";
      applyBrandingToDom();
      const names = { canli: "Canlı mod: Kart süslemeleri + hafif yağış aktif", hafif: "Hafif mod: Sadece kart süslemeleri aktif", sade: "Sade mod: Süsleme ve yağış kapatıldı" };
      showToast(names[lvl] || "Efekt seviyesi güncellendi.");
    });
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (seasonEngine.rafId) { cancelAnimationFrame(seasonEngine.rafId); seasonEngine.rafId = 0; }
    } else if (seasonEngine.season && getSeasonEffectLevel() === "canli") {
      seasonEngine.lastTs = 0;
      seasonEngine.rafId = requestAnimationFrame(drawSeasonFrame);
    }
  });

  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (seasonEngine.season) syncSeasonCanvas(seasonEngine.season, getSeasonEffectLevel());
    }, 180);
  });
}


// ============================================================================
// v2.5 MOTORU: HOCA FOTOĞRAFI, WHATSAPP PNG KART, TOPLU İZİN, YEDEK & UYARI
// ============================================================================

function getQuickNotePresets() {
  const raw = state.settings && state.settings.quickNotes ? String(state.settings.quickNotes) : "";
  const list = raw.split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean);
  return list.length ? list.slice(0, 10) : NOTE_PRESETS;
}

// ---------- 1. HOCA AVATAR & KADRAJLI FOTOĞRAF YÜKLEME ----------
function findHocaObj(nameOrObj) {
  if (!nameOrObj) return null;
  if (typeof nameOrObj === "object") return nameOrObj;
  const key = String(nameOrObj).trim().toLowerCase();
  if (!key) return null;
  return state.hocas.find((h) => h.name && h.name.trim().toLowerCase() === key) || null;
}

function renderHocaAvatarSpan(nameOrObj, cls = "sheet-avatar") {
  const obj = findHocaObj(nameOrObj);
  const name = typeof nameOrObj === "object" ? (nameOrObj.name || "H") : String(nameOrObj || "H");
  const photo = obj && obj.photoData && obj.photoData.startsWith("data:image/") ? obj.photoData : "";
  if (photo) {
    return `<span class="${cls} has-photo"><img src="${photo}" alt="${escHtml(name)}" class="hoca-av-img" /></span>`;
  }
  return `<span class="${cls}">${escHtml(getInitials(name))}</span>`;
}

function applyHocaAvatarToEl(el, nameOrObj) {
  if (!el) return;
  const obj = findHocaObj(nameOrObj);
  const name = typeof nameOrObj === "object" ? (nameOrObj.name || "H") : String(nameOrObj || "H");
  const photo = obj && obj.photoData && obj.photoData.startsWith("data:image/") ? obj.photoData : "";
  if (photo) {
    el.classList.add("has-photo");
    el.innerHTML = `<img src="${photo}" alt="${escHtml(name)}" class="hoca-av-img" />`;
  } else {
    el.classList.remove("has-photo");
    el.textContent = getInitials(name);
  }
}

function resetHocaPhotoEditor(existingDataUrl = "", hocaName = "") {
  state.hocaPhotoDraft = { rawImg: null, dataUrl: existingDataUrl || "", zoom: 100, offsetY: -8 };
  if ($("hocaPhotoInput")) $("hocaPhotoInput").value = "";
  if ($("hocaCropZoom")) $("hocaCropZoom").value = "100";
  if ($("hocaCropY")) $("hocaCropY").value = "-8";
  if ($("hocaCropSliders")) $("hocaCropSliders").classList.add("hidden");
  syncHocaPhotoPreviewUi(hocaName);
}

function syncHocaPhotoPreviewUi(nameOverride = "") {
  const box = $("hocaPhotoPreview");
  const remBtn = $("hocaPhotoRemoveBtn");
  const url = state.hocaPhotoDraft.dataUrl;
  const nm = nameOverride || ($("newHocaName") ? $("newHocaName").value.trim() : "") || "H";
  if (box) {
    if (url && url.startsWith("data:image/")) {
      box.innerHTML = `<img src="${url}" alt="Hoca Fotoğrafı" />`;
    } else {
      box.innerHTML = `<span id="hocaPhotoFallback">${escHtml(getInitials(nm))}</span>`;
    }
  }
  if (remBtn) remBtn.classList.toggle("hidden", !url);
}

function renderCroppedHocaPhoto() {
  const img = state.hocaPhotoDraft.rawImg;
  if (!img) return;
  const size = 160;
  const cvs = document.createElement("canvas");
  cvs.width = size; cvs.height = size;
  const ctx = cvs.getContext("2d");
  const zoom = Math.max(1, (Number(state.hocaPhotoDraft.zoom) || 100) / 100);
  const offY = Number(state.hocaPhotoDraft.offsetY) || 0;
  const minSide = Math.min(img.width, img.height);
  const cropSide = minSide / zoom;
  const sx = (img.width - cropSide) / 2;
  const baseSy = (img.height - cropSide) / 2;
  const maxShift = Math.max(0, (img.height - cropSide) / 2 + cropSide * 0.25);
  const sy = Math.max(0, Math.min(img.height - cropSide, baseSy + (offY / 50) * maxShift));
  ctx.fillStyle = "#0F2942";
  ctx.fillRect(0, 0, size, size);
  ctx.drawImage(img, sx, sy, cropSide, cropSide, 0, 0, size, size);
  let out = cvs.toDataURL("image/jpeg", 0.78);
  if (out.length > 26000) out = cvs.toDataURL("image/jpeg", 0.62);
  state.hocaPhotoDraft.dataUrl = out;
  syncHocaPhotoPreviewUi();
}

// ---------- 2. TOPLU İZİN / EVCİ & REVİR TAKİBİ ----------
function getActiveLeaveForStudent(studentId, ymd) {
  if (!studentId || !ymd || !Array.isArray(state.leaves)) return null;
  for (let i = 0; i < state.leaves.length; i++) {
    const lv = state.leaves[i];
    if (lv.studentId === studentId && lv.startDate <= ymd && ymd <= lv.endDate) return lv;
  }
  return null;
}

function formatLeaveRangeNote(lv) {
  const sShort = formatDateTrShort(lv.startDate);
  const eShort = formatDateTrShort(lv.endDate);
  const rng = lv.startDate === lv.endDate ? sShort : `${sShort}–${eShort}`;
  const base = lv.note ? lv.note : (lv.status === "H" ? "Revirde" : "Evci İzni");
  return `${base} (${rng})`;
}

function renderAdminLeavesPanel(preselectStudentId = "") {
  const sel = $("leaveStudentSelect");
  if (sel) {
    const activeStu = getActiveStudents().sort((a, b) => a.name.localeCompare(b.name, "tr"));
    sel.innerHTML = activeStu.length
      ? activeStu.map((s) => `<option value="${escHtml(s.id)}">${escHtml(s.name)} (${escHtml(s.grup)})</option>`).join("")
      : `<option value="">Aktif talebe yok</option>`;
    if (preselectStudentId) sel.value = preselectStudentId;
  }
  const today = getTodayParts().ymd;
  if ($("leaveStartInput") && !$("leaveStartInput").value) $("leaveStartInput").value = today;
  if ($("leaveEndInput") && !$("leaveEndInput").value) $("leaveEndInput").value = addDaysYmd(today, 2);

  const list = state.leaves || [];
  if ($("adminLeaveCount")) $("adminLeaveCount").textContent = String(list.length);
  if ($("mobLeaveBadge")) $("mobLeaveBadge").textContent = String(list.length);
  const box = $("adminLeavesList");
  if (!box) return;
  box.innerHTML = list.length ? list.map((lv) => {
    const st = state.students.find((x) => x.id === lv.studentId);
    const sName = st ? st.name : (lv.studentName || "Talebe");
    const isNow = lv.startDate <= today && today <= lv.endDate;
    return `<div class="manage-row">
      <div>
        <div class="manage-row-name">
          ${escHtml(sName)}
          <span class="leave-badge ${lv.status === "H" ? "is-h" : "is-i"}">${lv.status === "H" ? "Hasta / Revir" : "İzinli / Evci"}</span>
          ${isNow ? `<span class="auto-leave-tag">Aktif</span>` : ""}
        </div>
        <div class="manage-row-sub">${escHtml(formatDateTrShort(lv.startDate))} – ${escHtml(formatDateTrShort(lv.endDate))}${lv.note ? ` • ${escHtml(lv.note)}` : ""}</div>
      </div>
      <div class="manage-row-btns">
        <button type="button" class="btn-danger-xs" data-del-leave="${escHtml(lv.id)}">Sil</button>
      </div>
    </div>`;
  }).join("") : `<div class="card-sub">Henüz çok günlük izin veya revir kaydı eklenmedi.</div>`;
}

// ---------- 3. KAYDEDİLMEMİŞ DEĞİŞİKLİK KORUMASI ----------
function guardUnsavedChanges(proceedFn) {
  if (state.activeTab === "yoklama" && state.isDraftDirty) {
    state.pendingUnsavedAction = proceedFn;
    $("unsavedModal").classList.remove("hidden");
    return;
  }
  proceedFn();
}

// ---------- 4. GÜNLÜK GENEL ÖZET & WHATSAPP GÖRSEL KART (PNG CANVAS) ----------
function collectDailySummaryData(typeId, dateYmd) {
  const tObj = getYoklamaType(typeId) || state.settings.yoklamaTypes[0];
  const eligible = getEligibleStudentsForType(tObj);
  const sessList = tObj.sessions || [];
  let doneCount = 0;
  let totV = 0, totY = 0, totI = 0, totH = 0, totG = 0, totAll = 0;
  const absentMap = {};

  const rows = sessList.map((s) => {
    const lg = state.logsByKey[`${dateYmd}|${tObj.id}|${s.id}`];
    const rec = (lg && lg.records) ? lg.records : {};
    const notes = (lg && lg.notes) ? lg.notes : {};
    const keys = Object.keys(rec);
    const hasData = keys.length > 0;
    if (hasData) doneCount++;
    let cV = 0, cY = 0, cI = 0, cH = 0, cG = 0;
    eligible.forEach((st) => {
      const v = rec[st.id];
      if (!v) return;
      if (v === "V") cV++;
      else if (v === "Y") {
        cY++;
        if (!absentMap[st.id]) absentMap[st.id] = { student: st, status: "Y", sessions: [], note: "" };
        absentMap[st.id].sessions.push(s.name);
        if (notes[st.id]) absentMap[st.id].note = notes[st.id];
      } else if (v === "I") { cI++; }
      else if (v === "H") { cH++; }
      else if (v === "G") { cG++; }
    });
    const t = cV + cY + cI + cH + cG;
    totV += cV; totY += cY; totI += cI; totH += cH; totG += cG; totAll += t;
    const pct = t ? Math.round(((cV + cG) / t) * 100) : 0;
    return {
      sessionName: s.name,
      hasData,
      hocaName: (lg && lg.hocaName) ? lg.hocaName : "Alınmadı",
      pct, cV, cY, cI, cH, cG, total: t
    };
  });

  const overallPct = totAll ? (((totV + totG) / totAll) * 100).toFixed(1).replace(".", ",") : "0,0";
  const absentees = Object.values(absentMap).sort((a, b) => b.sessions.length - a.sessions.length);
  return {
    typeObj: tObj, dateYmd, totalStudents: eligible.length,
    doneCount, totalSessions: sessList.length,
    overallPct, overallPctNum: totAll ? Math.round(((totV + totG) / totAll) * 100) : 0,
    totV, totY, totI, totH, totG, rows, absentees
  };
}

function buildDailyGeneralSummaryText(typeId, dateYmd) {
  const d = collectDailySummaryData(typeId, dateYmd);
  const sName = (state.settings.schoolName || "ROWHA SHAHJALAL").toUpperCase();
  const lines = [
    `*${sName}*`,
    `GÜNLÜK GENEL YOKLAMA ÖZETİ (${d.typeObj.name})`,
    `Tarih: ${formatDateTrLong(d.dateYmd)}`,
    `Tamamlanan: ${d.doneCount}/${d.totalSessions} Vakit • Genel Katılım: %${d.overallPct}`,
    `────────────────────────`
  ];
  d.rows.forEach((r) => {
    lines.push(r.hasData
      ? `• ${r.sessionName}: %${r.pct} (${r.cV} Var, ${r.cY} Yok) — ${r.hocaName}`
      : `• ${r.sessionName}: Henüz alınmadı`);
  });
  if (d.absentees.length) {
    lines.push(``, `*GÜN İÇİ YOK OLAN TALEBELER (${d.absentees.length}):*`);
    d.absentees.forEach((a) => {
      const nt = a.note ? ` — ${a.note}` : "";
      lines.push(`• ${a.student.name} (${a.student.grup}): ${a.sessions.join(", ")}${nt}`);
    });
  } else if (d.doneCount > 0) {
    lines.push(``, `Maşallah — Bugün devamsız talebe bulunmamaktadır.`);
  }
  return lines.join("\n");
}

function loadCanvasImage(src) {
  return new Promise((resolve) => {
    if (!src) { resolve(null); return; }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

async function generateWhatsAppCardPng(scope) {
  const s = state.settings;
  const sName = (s.schoolName || "ROWHA SHAHJALAL").toUpperCase();
  const logoSrc = (s.logoData && s.logoData.startsWith("data:image/")) ? s.logoData : "icon-192.png";
  const logoImg = await loadCanvasImage(logoSrc);

  const W = 760;
  const pad = 34;

  if (scope === "daily") {
    const tId = state.activeTab === "raporlar" ? state.repTypeId : state.settings.yoklamaTypes[0].id;
    const dYmd = state.activeTab === "yoklama" ? state.selectedDate : getTodayParts().ymd;
    const d = collectDailySummaryData(tId, dYmd);
    const absShow = d.absentees.slice(0, 12);
    const H = 415 + d.rows.length * 46 + (absShow.length ? 64 + absShow.length * 34 : 52) + 54;

    const cvs = document.createElement("canvas");
    cvs.width = W * 2; cvs.height = H * 2;
    const ctx = cvs.getContext("2d");
    ctx.scale(2, 2);

    // Card Canvas Background
    ctx.fillStyle = "#F9F7F2";
    ctx.fillRect(0, 0, W, H);

    // Header Banner
    const hdrH = 196;
    const hg = ctx.createLinearGradient(0, 0, W, hdrH);
    hg.addColorStop(0, "#091B2E");
    hg.addColorStop(0.6, "#0F2942");
    hg.addColorStop(1, "#1A446E");
    ctx.fillStyle = hg;
    ctx.fillRect(0, 0, W, hdrH);
    ctx.fillStyle = "#C99738";
    ctx.fillRect(0, hdrH - 4, W, 4);

    // Logo
    if (logoImg) {
      ctx.save();
      ctx.beginPath(); ctx.arc(W / 2, 52, 30, 0, Math.PI * 2); ctx.clip();
      ctx.drawImage(logoImg, W / 2 - 30, 22, 60, 60);
      ctx.restore();
      ctx.strokeStyle = "#E7D2A2"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(W / 2, 52, 31, 0, Math.PI * 2); ctx.stroke();
    }

    ctx.textAlign = "center";
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 24px 'Plus Jakarta Sans', Arial, sans-serif";
    ctx.fillText(sName.slice(0, 34), W / 2, 114);
    ctx.fillStyle = "#F6DF98";
    ctx.font = "700 15px 'Plus Jakarta Sans', Arial, sans-serif";
    ctx.fillText(`GÜNLÜK GENEL ÖZET • ${d.typeObj.name.toUpperCase()}`, W / 2, 139);

    // Pill
    drawRoundedRect(ctx, W / 2 - 175, 152, 350, 28, 14);
    ctx.fillStyle = "rgba(255,255,255,0.14)"; ctx.fill();
    ctx.fillStyle = "#F8FAFC"; ctx.font = "700 13px 'Plus Jakarta Sans', Arial, sans-serif";
    ctx.fillText(`${d.doneCount}/${d.totalSessions} VAKİT TAMAMLANDI • ${formatDateTrLong(d.dateYmd)}`, W / 2, 171);

    // Overall Ring
    const rCx = W / 2, rCy = hdrH + 74, rRad = 48;
    ctx.beginPath(); ctx.arc(rCx, rCy, rRad, 0, Math.PI * 2);
    ctx.strokeStyle = "#E5E0D5"; ctx.lineWidth = 9; ctx.stroke();
    ctx.beginPath();
    ctx.arc(rCx, rCy, rRad, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * d.overallPctNum / 100));
    ctx.strokeStyle = "#C99738"; ctx.lineWidth = 9; ctx.lineCap = "round"; ctx.stroke();

    ctx.fillStyle = "#0F2942"; ctx.font = "800 22px 'Plus Jakarta Sans', Arial, sans-serif";
    ctx.fillText(`%${d.overallPct}`, rCx, rCy + 4);
    ctx.fillStyle = "#64748B"; ctx.font = "700 11px 'Plus Jakarta Sans', Arial, sans-serif";
    ctx.fillText("Günlük Katılım", rCx, rCy + 22);
    ctx.fillText(`Toplam ${d.totalStudents} Aktif Talebe • ${d.totV} Var • ${d.totY} Yok • ${d.totI + d.totH} İzinli/Hasta`, rCx, rCy + 68);

    // Session Bars
    let y = hdrH + 164;
    ctx.textAlign = "left";
    d.rows.forEach((r) => {
      drawRoundedRect(ctx, pad, y, W - pad * 2, 38, 10);
      ctx.fillStyle = "#FFFFFF"; ctx.fill();
      ctx.strokeStyle = "#E7E2D8"; ctx.lineWidth = 1; ctx.stroke();

      ctx.fillStyle = "#0F2942"; ctx.font = "800 14px 'Plus Jakarta Sans', Arial, sans-serif";
      ctx.fillText(r.sessionName, pad + 14, y + 24);
      ctx.fillStyle = "#64748B"; ctx.font = "600 12.5px 'Plus Jakarta Sans', Arial, sans-serif";
      ctx.fillText(r.hasData ? r.hocaName.slice(0, 22) : "Alınmadı", pad + 112, y + 24);

      const barX = pad + 290, barW = 290, barH = 10;
      drawRoundedRect(ctx, barX, y + 14, barW, barH, 5);
      ctx.fillStyle = "#EAE6DC"; ctx.fill();
      if (r.hasData && r.pct > 0) {
        drawRoundedRect(ctx, barX, y + 14, Math.max(12, (barW * r.pct) / 100), barH, 5);
        ctx.fillStyle = r.pct >= 90 ? "#C99738" : (r.pct >= 75 ? "#0F2942" : "#DC2626");
        ctx.fill();
      }
      ctx.textAlign = "right";
      ctx.fillStyle = r.hasData ? "#0F2942" : "#94A3B8";
      ctx.font = "800 13.5px 'Plus Jakarta Sans', Arial, sans-serif";
      ctx.fillText(r.hasData ? `%${r.pct}` : "—", W - pad - 14, y + 24);
      ctx.textAlign = "left";
      y += 46;
    });

    // Daily Absentees
    y += 14;
    if (absShow.length) {
      ctx.fillStyle = "#0F2942"; ctx.font = "800 13px 'Plus Jakarta Sans', Arial, sans-serif";
      ctx.fillText(`GÜN İÇİ YOK OLAN TALEBELER (${d.absentees.length})`, pad, y + 14);
      y += 26;
      absShow.forEach((a) => {
        drawRoundedRect(ctx, pad, y, W - pad * 2, 28, 8);
        ctx.fillStyle = "#FFFFFF"; ctx.fill();
        ctx.strokeStyle = "#F1D4D4"; ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = "#1E293B"; ctx.font = "700 12.5px 'Plus Jakarta Sans', Arial, sans-serif";
        ctx.fillText(`• ${a.student.name} (${a.student.grup})`, pad + 10, y + 18);
        ctx.textAlign = "right";
        ctx.fillStyle = "#B91C1C"; ctx.font = "700 12px 'Plus Jakarta Sans', Arial, sans-serif";
        ctx.fillText(a.sessions.join(", "), W - pad - 10, y + 18);
        ctx.textAlign = "left";
        y += 34;
      });
    } else {
      ctx.textAlign = "center";
      ctx.fillStyle = "#059669"; ctx.font = "700 14px 'Plus Jakarta Sans', Arial, sans-serif";
      ctx.fillText(d.doneCount ? "Maşallah — Bugün devamsız talebe bulunmamaktadır." : "Bugün henüz yoklama kaydı girilmedi.", W / 2, y + 22);
    }

    // Footer
    ctx.textAlign = "center";
    ctx.fillStyle = "#94A3B8"; ctx.font = "600 11.5px 'Plus Jakarta Sans', Arial, sans-serif";
    ctx.fillText(`${s.schoolName || "Rowha Shahjalal"} • Talebe Yoklama Online Sistemi`, W / 2, H - 18);

    return { dataUrl: cvs.toDataURL("image/png"), filename: `Gunluk_Ozet_${d.dateYmd}.png` };
  }

  // ---- SINGLE SESSION CARD (VAKİT YOKLAMA KARTI PNG) ----
  const typeObj = getYoklamaType(state.selectedTypeId);
  const sObj = typeObj.sessions.find((x) => x.id === state.selectedSessionId);
  const visible = getCurrentlyVisibleStudents();
  const hocaInfo = resolveEffectiveHoca(typeObj);
  const hocaObj = findHocaObj(hocaInfo.name);
  const hocaImg = hocaObj && hocaObj.photoData ? await loadCanvasImage(hocaObj.photoData) : null;
  const curLog = state.logsByKey[`${state.selectedDate}|${typeObj.id}|${state.selectedSessionId}`];
  const rec = (curLog && curLog.records) ? curLog.records : state.draftRecords;
  const notes = (curLog && curLog.notes) ? curLog.notes : state.draftNotes;

  let cV = 0, cY = 0, cI = 0, cH = 0, cG = 0;
  const issueRows = [];
  visible.forEach((st) => {
    const v = rec[st.id];
    const nt = notes[st.id] ? ` • ${notes[st.id]}` : "";
    if (v === "V") cV++;
    else if (v === "Y") { cY++; issueRows.push({ name: st.name, grup: st.grup, tag: "Yok", note: nt, kind: "Y" }); }
    else if (v === "I") { cI++; issueRows.push({ name: st.name, grup: st.grup, tag: "İzinli", note: nt, kind: "I" }); }
    else if (v === "H") { cH++; issueRows.push({ name: st.name, grup: st.grup, tag: "Hasta", note: nt, kind: "H" }); }
    else if (v === "G") { cG++; issueRows.push({ name: st.name, grup: st.grup, tag: "Geç", note: nt, kind: "G" }); }
  });
  const total = cV + cY + cI + cH + cG;
  const pctStr = total ? (((cV + cG) / total) * 100).toFixed(1).replace(".", ",") : "0,0";
  const showIssues = issueRows.slice(0, 14);
  const H = 370 + (showIssues.length ? 44 + showIssues.length * 38 : 60) + (issueRows.length > 14 ? 26 : 0) + 46;

  const cvs = document.createElement("canvas");
  cvs.width = W * 2; cvs.height = H * 2;
  const ctx = cvs.getContext("2d");
  ctx.scale(2, 2);

  ctx.fillStyle = "#F9F7F2";
  ctx.fillRect(0, 0, W, H);

  // Header
  const hdrH = 220;
  const hg = ctx.createLinearGradient(0, 0, W, hdrH);
  hg.addColorStop(0, "#091B2E");
  hg.addColorStop(0.58, "#0F2942");
  hg.addColorStop(1, "#1B4874");
  ctx.fillStyle = hg;
  ctx.fillRect(0, 0, W, hdrH);
  ctx.fillStyle = "#C99738";
  ctx.fillRect(0, hdrH - 4, W, 4);

  if (logoImg) {
    ctx.save();
    ctx.beginPath(); ctx.arc(W / 2, 48, 28, 0, Math.PI * 2); ctx.clip();
    ctx.drawImage(logoImg, W / 2 - 28, 20, 56, 56);
    ctx.restore();
    ctx.strokeStyle = "#E7D2A2"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(W / 2, 48, 29, 0, Math.PI * 2); ctx.stroke();
  }

  ctx.textAlign = "center";
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 23px 'Plus Jakarta Sans', Arial, sans-serif";
  ctx.fillText(sName.slice(0, 34), W / 2, 108);
  ctx.fillStyle = "#F6DF98";
  ctx.font = "700 15px 'Plus Jakarta Sans', Arial, sans-serif";
  ctx.fillText(`${(sObj ? sObj.name : "").toUpperCase()} VAKTİ YOKLAMA RAPORU`, W / 2, 132);
  ctx.fillStyle = "rgba(255,255,255,0.82)";
  ctx.font = "600 13px 'Plus Jakarta Sans', Arial, sans-serif";
  ctx.fillText(formatDateTrLong(state.selectedDate), W / 2, 152);

  // Hoca badge bar with circular photo
  drawRoundedRect(ctx, pad, 166, W - pad * 2, 40, 20);
  ctx.fillStyle = "rgba(255,255,255,0.12)"; ctx.fill();
  ctx.strokeStyle = "rgba(246,223,152,0.42)"; ctx.lineWidth = 1; ctx.stroke();

  const avX = pad + 26, avY = 186;
  ctx.save();
  ctx.beginPath(); ctx.arc(avX, avY, 16, 0, Math.PI * 2); ctx.clip();
  if (hocaImg) {
    ctx.drawImage(hocaImg, avX - 16, avY - 16, 32, 32);
  } else {
    ctx.fillStyle = "#C99738"; ctx.fillRect(avX - 16, avY - 16, 32, 32);
    ctx.fillStyle = "#0F2942"; ctx.font = "800 12px 'Plus Jakarta Sans', Arial, sans-serif";
    ctx.fillText(getInitials(hocaInfo.name || "H"), avX, avY + 4);
  }
  ctx.restore();
  ctx.strokeStyle = "#F6DF98"; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(avX, avY, 16.5, 0, Math.PI * 2); ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#FFFFFF"; ctx.font = "700 14px 'Plus Jakarta Sans', Arial, sans-serif";
  const grpTxt = (typeObj.targetMode === "grup" && state.selectedGroupByType[typeObj.id]) ? ` • ${state.selectedGroupByType[typeObj.id]}` : "";
  ctx.fillText(`Sorumlu: ${hocaInfo.name || "Belirtilmedi"}${grpTxt}`, pad + 52, 191);

  // KPI Pills Row (5 boxes)
  const kpis = [
    { val: String(cV), lbl: "Var", bg: "#E7F6EC", bd: "#A7E2BC", tx: "#0F6E3D" },
    { val: String(cY), lbl: "Yok", bg: "#FDECEC", bd: "#F5BABA", tx: "#B91C1C" },
    { val: String(cI), lbl: "İzinli", bg: "#FEF5E4", bd: "#F3D396", tx: "#A16207" },
    { val: String(cH + cG), lbl: cG > 0 ? "Hasta/Geç" : "Hasta", bg: "#ECF3FB", bd: "#BFD6F2", tx: "#1D4ED8" },
    { val: `%${pctStr}`, lbl: "Katılım", bg: "#F9F1DC", bd: "#DFBE74", tx: "#85580D" }
  ];
  const gap = 10;
  const kw = (W - pad * 2 - gap * 4) / 5;
  let ky = hdrH + 22;
  kpis.forEach((k, idx) => {
    const kx = pad + idx * (kw + gap);
    drawRoundedRect(ctx, kx, ky, kw, 72, 13);
    ctx.fillStyle = k.bg; ctx.fill();
    ctx.strokeStyle = k.bd; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.textAlign = "center";
    ctx.fillStyle = k.tx; ctx.font = "800 22px 'Plus Jakarta Sans', Arial, sans-serif";
    ctx.fillText(k.val, kx + kw / 2, ky + 36);
    ctx.font = "700 12px 'Plus Jakarta Sans', Arial, sans-serif";
    ctx.fillText(k.lbl, kx + kw / 2, ky + 56);
  });

  // Absentees / Notes Section
  let y = ky + 96;
  ctx.textAlign = "left";
  if (showIssues.length) {
    ctx.fillStyle = "#0F2942"; ctx.font = "800 13.5px 'Plus Jakarta Sans', Arial, sans-serif";
    ctx.fillText(`DEVAMSIZ & İZİNLİ TALEBELER (${issueRows.length})`, pad, y + 12);
    y += 26;
    const tagColors = {
      Y: { bg: "#FDECEC", tx: "#B91C1C" },
      I: { bg: "#FEF5E4", tx: "#A16207" },
      H: { bg: "#ECF3FB", tx: "#1D4ED8" },
      G: { bg: "#F3E8FF", tx: "#7E22CE" }
    };
    showIssues.forEach((it) => {
      drawRoundedRect(ctx, pad, y, W - pad * 2, 32, 9);
      ctx.fillStyle = "#FFFFFF"; ctx.fill();
      ctx.strokeStyle = "#E7E2D8"; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = "#1E293B"; ctx.font = "700 13px 'Plus Jakarta Sans', Arial, sans-serif";
      const fullTxt = `${it.name} (${it.grup})${it.note}`.slice(0, 56);
      ctx.fillText(`• ${fullTxt}`, pad + 12, y + 20);
      const tc = tagColors[it.kind] || tagColors.Y;
      drawRoundedRect(ctx, W - pad - 76, y + 6, 66, 20, 10);
      ctx.fillStyle = tc.bg; ctx.fill();
      ctx.textAlign = "center";
      ctx.fillStyle = tc.tx; ctx.font = "800 11px 'Plus Jakarta Sans', Arial, sans-serif";
      ctx.fillText(it.tag, W - pad - 43, y + 20);
      ctx.textAlign = "left";
      y += 38;
    });
    if (issueRows.length > 14) {
      ctx.fillStyle = "#64748B"; ctx.font = "600 12px 'Plus Jakarta Sans', Arial, sans-serif";
      ctx.fillText(`+ ${issueRows.length - 14} talebe daha (tüm liste için metin özetini kullanabilirsiniz).`, pad, y + 12);
    }
  } else {
    drawRoundedRect(ctx, pad, y, W - pad * 2, 46, 12);
    ctx.fillStyle = "#E7F6EC"; ctx.fill();
    ctx.textAlign = "center";
    ctx.fillStyle = "#0F6E3D"; ctx.font = "800 14.5px 'Plus Jakarta Sans', Arial, sans-serif";
    ctx.fillText("Maşallah — Tüm talebeler bu vakitte eksiksiz katıldı.", W / 2, y + 28);
  }

  ctx.textAlign = "center";
  ctx.fillStyle = "#94A3B8"; ctx.font = "600 11.5px 'Plus Jakarta Sans', Arial, sans-serif";
  ctx.fillText(`${s.schoolName || "Rowha Shahjalal"} • Talebe Yoklama Online Sistemi`, W / 2, H - 18);

  const safeSess = (sObj ? sObj.name : "Vakit").replace(/[^a-zA-Z0-9ığüşöçİĞÜŞÖÇ]+/g, "_");
  return { dataUrl: cvs.toDataURL("image/png"), filename: `Yoklama_${state.selectedDate}_${safeSess}.png` };
}

function syncWaModalModeUi() {
  const isImg = state.waModalMode === "image";
  if ($("waModeToggle")) {
    $("waModeToggle").querySelectorAll("[data-wa-mode]").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-wa-mode") === state.waModalMode);
    });
  }
  if ($("waImagePreviewWrap")) $("waImagePreviewWrap").classList.toggle("hidden", !isImg);
  if ($("waTextPreviewWrap")) $("waTextPreviewWrap").classList.toggle("hidden", isImg);
  if ($("downloadWaImgBtn")) $("downloadWaImgBtn").classList.toggle("hidden", !isImg);
  if ($("shareWaBtn")) $("shareWaBtn").textContent = isImg ? "WhatsApp ile Görsel Paylaş" : "WhatsApp ile Metin Paylaş";
}

async function refreshWaCardImagePreview() {
  const res = await generateWhatsAppCardPng(state.waShareScope);
  state.waLastImageDataUrl = res.dataUrl;
  state.waLastImageFilename = res.filename;
  if ($("waCardPreviewImg")) $("waCardPreviewImg").src = res.dataUrl;
}

async function dataUrlToPngBlob(dataUrl) {
  const res = await fetch(dataUrl);
  return await res.blob();
}

async function handleWhatsAppPrimaryShare() {
  const txt = $("waPreviewBox") ? $("waPreviewBox").textContent : buildWhatsAppSummaryText();
  if (state.waModalMode === "text") {
    window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, "_blank", "noopener");
    return;
  }
  if (!state.waLastImageDataUrl) await refreshWaCardImagePreview();
  try {
    const blob = await dataUrlToPngBlob(state.waLastImageDataUrl);
    const file = new File([blob], state.waLastImageFilename || "yoklama-ozeti.png", { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: $("waConfirmTitle").textContent || "Yoklama Özeti" });
      return;
    }
  } catch (err) {
    if (err && err.name === "AbortError") return;
  }
  // Masaüstü tarayıcı fallback: Panoya kopyalamayı dene + indir
  downloadWaCardPng();
  showToast("Görsel indirildi! WhatsApp Web'e sürükleyip bırakabilir veya 'Panoya Kopyala' ile yapıştırabilirsiniz.");
}

function downloadWaCardPng() {
  if (!state.waLastImageDataUrl) return;
  const a = document.createElement("a");
  a.href = state.waLastImageDataUrl;
  a.download = state.waLastImageFilename || "yoklama-ozeti.png";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

async function handleWhatsAppCopy() {
  if (state.waModalMode === "image" && state.waLastImageDataUrl && window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {
    try {
      const blob = await dataUrlToPngBlob(state.waLastImageDataUrl);
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      showToast("Görsel kart panoya kopyalandı — WhatsApp'ta Ctrl+V ile yapıştırabilirsiniz.");
      return;
    } catch (_) {}
  }
  const txt = $("waPreviewBox") ? $("waPreviewBox").textContent : buildWhatsAppSummaryText();
  try { await navigator.clipboard.writeText(txt); }
  catch (_) { const ta = document.createElement("textarea"); ta.value = txt; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); }
  showToast("Özet metin panoya kopyalandı.");
}

// ---------- 5. MASTER YEDEK (.xlsx — TALEBE, HOCA, İZİN & AYARLAR) ----------
async function exportMasterBackupExcel() {
  setLoading(true, "Master yedek Excel hazırlanıyor...");
  try {
    const ExcelJS = await loadExternalScript("https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js", "ExcelJS");
    const wb = new ExcelJS.Workbook();
    wb.creator = state.settings.schoolName || "Rowha Shahjalal";
    wb.created = new Date();

    const styleHeader = (ws, cols) => {
      ws.columns = cols;
      const r1 = ws.getRow(1);
      r1.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 11 };
      r1.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0F2942" } };
      r1.alignment = { vertical: "middle", horizontal: "center" };
      r1.height = 24;
      ws.views = [{ state: "frozen", ySplit: 1 }];
    };

    const ws1 = wb.addWorksheet("Talebeler");
    styleHeader(ws1, [
      { header: "ID", key: "id", width: 14 },
      { header: "Ad Soyad", key: "name", width: 26 },
      { header: "Nevi", key: "nevi", width: 16 },
      { header: "Grup", key: "grup", width: 16 },
      { header: "Aktif", key: "active", width: 10 },
      { header: "Veli Telefon", key: "parentPhone", width: 18 },
      { header: "Durum Notu", key: "statusNote", width: 22 }
    ]);
    state.students.forEach((s) => ws1.addRow({
      id: s.id, name: s.name, nevi: s.nevi || "", grup: s.grup || "",
      active: s.active !== false ? "Aktif" : "Arşiv",
      parentPhone: s.parentPhone || "", statusNote: s.statusNote || ""
    }));

    const ws2 = wb.addWorksheet("Hocalar");
    styleHeader(ws2, [
      { header: "ID", key: "id", width: 14 },
      { header: "Hoca Adı", key: "name", width: 24 },
      { header: "Görev / Not", key: "role", width: 22 },
      { header: "Sorumlu Gruplar", key: "groups", width: 24 },
      { header: "Fotoğraf Durumu", key: "photo", width: 16 }
    ]);
    state.hocas.forEach((h) => ws2.addRow({
      id: h.id, name: h.name, role: h.role || "",
      groups: (h.groups || []).join(", "),
      photo: h.photoData ? "Yüklü" : "Yok"
    }));

    const ws3 = wb.addWorksheet("Izinler");
    styleHeader(ws3, [
      { header: "Talebe", key: "name", width: 24 },
      { header: "Başlangıç", key: "start", width: 14 },
      { header: "Bitiş", key: "end", width: 14 },
      { header: "Durum", key: "status", width: 14 },
      { header: "Açıklama", key: "note", width: 28 }
    ]);
    (state.leaves || []).forEach((lv) => {
      const st = state.students.find((x) => x.id === lv.studentId);
      ws3.addRow({
        name: st ? st.name : lv.studentName,
        start: lv.startDate, end: lv.endDate,
        status: lv.status === "H" ? "Hasta/Revir" : "İzinli/Evci",
        note: lv.note || ""
      });
    });

    const ws4 = wb.addWorksheet("Ayarlar");
    styleHeader(ws4, [{ header: "Parametre", key: "k", width: 24 }, { header: "Değer", key: "v", width: 42 }]);
    [
      ["Kurum Adı", state.settings.schoolName],
      ["Slogan", state.settings.slogan],
      ["Saat Dilimi", getTz()],
      ["Varsayılan Mevsim", state.settings.seasonMode || "auto"],
      ["Kritik Peş Peşe Eşik", String(state.settings.critConsec || 3)],
      ["Kritik Haftalık Eşik", String(state.settings.critWeekly || 5)],
      ["Hızlı Açıklamalar", state.settings.quickNotes || NOTE_PRESETS.join(", ")],
      ["Yedek Tarihi", getTodayParts().ymd]
    ].forEach(([k, v]) => ws4.addRow({ k, v: v || "" }));

    const buf = await wb.xlsx.writeBuffer();
    const blob = new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Rowha_Shahjalal_Master_Yedek_${getTodayParts().ymd}.xlsx`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast("Master yedek Excel indirildi.");
  } catch (err) {
    showToast("Yedek alınamadı: " + err.message);
  } finally { setLoading(false); }
}

function bindV25Events() {
  // Hoca Fotoğraf Yükleme & Kadraj Sliders
  if ($("hocaPhotoInput")) {
    $("hocaPhotoInput").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          state.hocaPhotoDraft.rawImg = img;
          state.hocaPhotoDraft.zoom = 100;
          state.hocaPhotoDraft.offsetY = -8;
          if ($("hocaCropZoom")) $("hocaCropZoom").value = "100";
          if ($("hocaCropY")) $("hocaCropY").value = "-8";
          if ($("hocaCropSliders")) $("hocaCropSliders").classList.remove("hidden");
          renderCroppedHocaPhoto();
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }
  if ($("hocaCropZoom")) {
    $("hocaCropZoom").addEventListener("input", (e) => {
      state.hocaPhotoDraft.zoom = Number(e.target.value) || 100;
      renderCroppedHocaPhoto();
    });
  }
  if ($("hocaCropY")) {
    $("hocaCropY").addEventListener("input", (e) => {
      state.hocaPhotoDraft.offsetY = Number(e.target.value) || 0;
      renderCroppedHocaPhoto();
    });
  }
  if ($("hocaPhotoRemoveBtn")) {
    $("hocaPhotoRemoveBtn").addEventListener("click", () => resetHocaPhotoEditor(""));
  }
  if ($("newHocaName")) {
    $("newHocaName").addEventListener("input", () => {
      if (!state.hocaPhotoDraft.dataUrl) syncHocaPhotoPreviewUi();
    });
  }

  // WhatsApp Mode Toggle & Download PNG & Günlük Genel Özet Triggers
  if ($("waModeToggle")) {
    $("waModeToggle").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-wa-mode]");
      if (!btn) return;
      state.waModalMode = btn.getAttribute("data-wa-mode");
      syncWaModalModeUi();
    });
  }
  if ($("downloadWaImgBtn")) $("downloadWaImgBtn").addEventListener("click", downloadWaCardPng);
  if ($("homeDailyWaBtn")) $("homeDailyWaBtn").addEventListener("click", () => openWaConfirmModal("daily"));
  if ($("repDailyWaBtn")) $("repDailyWaBtn").addEventListener("click", () => openWaConfirmModal("daily"));

  // Toplu İzin / Revir Form & Delete & Shortcut from Student Detail
  if ($("leaveForm")) {
    $("leaveForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const studentId = $("leaveStudentSelect").value;
      const startDate = $("leaveStartInput").value;
      const endDate = $("leaveEndInput").value;
      const status = $("leaveStatusSelect").value || "I";
      const note = $("leaveNoteInput").value.trim();
      if (!studentId || !startDate || !endDate) return;
      if (endDate < startDate) { showToast("Bitiş tarihi başlangıç tarihinden önce olamaz."); return; }
      const st = state.students.find((x) => x.id === studentId);
      setLoading(true, "İzin kaydı ekleniyor...");
      try {
        const res = await apiPost({
          action: "saveLeave", pin: state.pin,
          leave: { studentId, studentName: st ? st.name : "", startDate, endDate, status, note, createdBy: state.role === "admin" ? "Yönetici" : "Hoca" }
        });
        state.leaves = res.leaves || [];
        $("leaveNoteInput").value = "";
        renderAdminLeavesPanel();
        showToast("Çok günlük izin/revir kaydı eklendi.");
      } catch (err) { showToast("Hata: " + err.message); }
      finally { setLoading(false); }
    });
  }
  if ($("adminLeavesList")) {
    $("adminLeavesList").addEventListener("click", async (e) => {
      const del = e.target.closest("[data-del-leave]");
      if (!del) return;
      if (!confirm("Bu izin kaydını silmek istediğinize emin misiniz?")) return;
      setLoading(true, "Siliniyor...");
      try {
        const res = await apiPost({ action: "deleteLeave", pin: state.pin, id: del.getAttribute("data-del-leave") });
        state.leaves = res.leaves || [];
        renderAdminLeavesPanel();
        showToast("İzin kaydı silindi.");
      } catch (err) { showToast("Hata: " + err.message); }
      finally { setLoading(false); }
    });
  }
  if ($("sdAddLeaveBtn")) {
    $("sdAddLeaveBtn").addEventListener("click", () => {
      const sid = state.detailStudentId;
      $("studentDetailModal").classList.add("hidden");
      if (state.role !== "admin") {
        showToast("Çok günlük izin kaydı için Yönetici PIN ile giriş yapınız.");
        return;
      }
      state.activeAdminTab = "leaves";
      state.adminMobileInSub = true;
      switchMainTab("yonetim");
      renderAdminLeavesPanel(sid);
    });
  }

  // Kaydedilmemiş Değişiklik Uyarı Penceresi
  const closeUnsaved = () => { $("unsavedModal").classList.add("hidden"); state.pendingUnsavedAction = null; };
  if ($("unsavedCancelBtn")) $("unsavedCancelBtn").addEventListener("click", closeUnsaved);
  if ($("unsavedCancelXBtn")) $("unsavedCancelXBtn").addEventListener("click", closeUnsaved);
  if ($("unsavedDiscardBtn")) {
    $("unsavedDiscardBtn").addEventListener("click", () => {
      const fn = state.pendingUnsavedAction;
      state.isDraftDirty = false;
      closeUnsaved();
      if (fn) fn();
    });
  }
  if ($("unsavedSaveAndGoBtn")) {
    $("unsavedSaveAndGoBtn").addEventListener("click", async () => {
      const fn = state.pendingUnsavedAction;
      closeUnsaved();
      const ok = await saveCurrentAttendance({ silentAfter: true });
      if (ok && fn) fn();
    });
  }

  // Master Yedek (.xlsx) Butonları
  if ($("exportMasterBackupBtn1")) $("exportMasterBackupBtn1").addEventListener("click", exportMasterBackupExcel);
  if ($("exportMasterBackupBtn2")) $("exportMasterBackupBtn2").addEventListener("click", exportMasterBackupExcel);
}

boot();
