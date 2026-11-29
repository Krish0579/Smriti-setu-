/**
 * SmritiSetu — Navigation & Shell Component (navigation.js)
 * -------------------------------------------------------------
 * Strict Role Partitioning (No in-mode role-switching clutter):
 *   - Elder Mode: Completely clean header (brand, language, text size, avatar).
 *     Bottom nav: 5 peaceful tabs (Today, Games, Memories, Progress, Care). No Settings tab!
 *   - Caregiver Mode: Calm non-interactive caregiver badge.
 *     Bottom nav: 4 care tabs (Today, Care, Memories, Progress). No Games tab, no Settings tab!
 *   - ASHA Mode: ASHA badge.
 *     Bottom nav: 4 clinical tabs (Today, Care, Progress, Settings). Settings is exclusive to ASHA!
 *   - Account Switching: Cleanly accessible via Profile Avatar -> Login Portal (#login-portal on showcase.html).
 */

import { normLang, pick } from '../services/language.js';

// ESM exports for app.js and Playwright tests
export function renderTopbar(state, t) {
  const p = (state && state.preferences) || {};
  const profile = (state && state.profile) || { name: "Arunun", role: "elder" };
  const currentRole = profile.role || "elder";
  const lang = normLang(p.language || "en");

  const roleLabels = {
    elder: pick(lang, { en: "Elder", as: "জ্যেষ্ঠ", bn: "প্রবীণ", hi: "बुज़ुर्ग", pa: "ਬਜ਼ੁਰਗ", ur: "بزرگ", ne: "ज्येष्ठ" }),
    family: pick(lang, { en: "Caregiver", as: "যত্নকৰ্তা", bn: "সেবাদানকারী", hi: "देखभालकर्ता", pa: "ਦੇਖਭਾਲਕਰਤਾ", ur: "نگہداشت کار", ne: "हेरचाहकर्ता" }),
    caregiver: pick(lang, { en: "Caregiver", as: "যত্নকৰ্তা", bn: "সেবাদানকারী", hi: "देखभालकर्ता", pa: "ਦੇਖਭਾਲਕਰਤਾ", ur: "نگہداشت کار", ne: "हेरचाहकर्ता" }),
    asha: "ASHA"
  };
  const roleLabel = roleLabels[currentRole] || "Elder";
  const displayName = profile.name || (currentRole === 'elder' ? 'Arunun' : (currentRole === 'asha' ? 'Mina Saikia' : 'Pranab Barua'));
  const firstName = displayName.split(' ')[0];
  const avatarLetter = (displayName && displayName.trim() ? displayName.trim().charAt(0).toUpperCase() : "A");

  return `
    <header class="smriti-header" role="banner">
      <div class="smriti-brand" data-route="home" role="button" tabindex="0" aria-label="Go to Home" style="cursor:pointer;">
        <div class="brand-icon">🌿</div>
        <div class="brand-text">
          <div class="brand-title">SmritiSetu</div>
          <div class="brand-sub">Cognitive Care</div>
        </div>
      </div>
      <div class="header-actions" style="display:flex;align-items:center;gap:8px;">
        <button class="header-pill companion-pill" id="bulbuli-companion-header-btn" data-action="toggle-bulbuli" title="Bulbuli AI" aria-label="Open Bulbuli AI Chatbot" style="background:#ecfdf5;color:#065f46;border:1.5px solid #a7f3d0;display:inline-flex;align-items:center;gap:6px;font-weight:800;padding:6px 14px;border-radius:999px;cursor:pointer;min-height:38px;box-shadow:0 1px 4px rgba(16,185,129,0.18);transition:all 0.2s ease;">
          <span style="font-size:16px;">🐦</span>
          <span>Bulbuli AI</span>
        </button>
        <button class="header-pill role-pill" id="role-switcher-btn" data-action="open-accounts" aria-label="${displayName} (${roleLabel})" style="display:inline-flex;align-items:center;gap:8px;padding:4px 14px 4px 6px;border-radius:999px;font-size:0.85rem;font-weight:700;background:#083727;color:#ffffff;border:1px solid #064e3b;cursor:pointer;min-height:38px;box-shadow:0 1px 4px rgba(8,55,39,0.15);transition:all 0.2s ease;">
          <span class="avatar-chip" style="width:28px;height:28px;border-radius:50%;background:#10b981;color:#ffffff;display:inline-flex;align-items:center;justify-content:center;font-weight:900;font-size:0.85rem;">${avatarLetter}</span>
          <span>${roleLabel}: ${firstName}</span>
        </button>
        <button class="header-icon-btn" id="lang-switcher-btn" data-action="open-languages" aria-label="Select Language & Dialect" title="Select Language" style="width:38px;height:38px;min-height:38px;border-radius:50%;background:#ffffff;border:1.5px solid #cad9d0;display:flex;align-items:center;justify-content:center;cursor:pointer;color:#083727;font-weight:700;">
          <span style="font-size:15px;font-weight:800;">文A</span>
        </button>
        <button class="header-icon-btn" id="quick-access-btn" data-action="cycle-text-size" aria-label="Text Size" title="Text Size" style="width:38px;height:38px;min-height:38px;border-radius:50%;background:#ffffff;border:1.5px solid #cad9d0;display:flex;align-items:center;justify-content:center;cursor:pointer;color:#083727;">
          <span style="font-size:15px;font-weight:900;">Tᴛ</span>
        </button>
        <button class="header-icon-btn" id="sundown-toggle-btn" data-action="toggle-twilight" title="Twilight Mode" aria-label="Toggle Sundown Twilight Mode" style="width:38px;height:38px;min-height:38px;border-radius:50%;background:#ffffff;border:1.5px solid #cad9d0;display:flex;align-items:center;justify-content:center;cursor:pointer;color:#083727;">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/><circle cx="12" cy="12" r="4"/></svg>
        </button>
        <button class="header-icon-btn" id="header-settings-btn" data-action="open-settings" aria-label="Settings & Governance" title="Settings" style="width:38px;height:38px;min-height:38px;border-radius:50%;background:#ffffff;border:1.5px solid #cad9d0;display:flex;align-items:center;justify-content:center;cursor:pointer;color:#083727;">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
        </button>
      </div>
    </header>
  `;
}

export function renderBottomNav(activeRoute, t, role = 'elder') {
  const lang = normLang(typeof document !== 'undefined' && document.documentElement.lang ? document.documentElement.lang : 'as');

  // Strict role navigation per Requirement 38 — every tab in all 7 languages.
  let tabs = [];
  if (role === 'elder') {
    // Patient: Today, Games, My Stories
    tabs = [
      {
        id: "home",
        label: pick(lang, { en: "Today", as: "আজি", bn: "আজ", hi: "आज", pa: "ਅੱਜ", ur: "آج", ne: "आज" }),
        svg: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`
      },
      {
        id: "games",
        label: pick(lang, { en: "Games", as: "স্মৃতি খেল", bn: "স্মৃতি খেলা", hi: "स्मृति खेल", pa: "ਯਾਦ ਖੇਡਾਂ", ur: "یاد کھیل", ne: "स्मृति खेल" }),
        svg: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="6"/><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="15" y1="11" x2="15.01" y2="11"/><line x1="18" y1="13" x2="18.01" y2="13"/></svg>`
      },
      {
        id: "companion",
        label: pick(lang, { en: "My Stories", as: "মোৰ কাহিনী", bn: "আমার কাহিনী", hi: "मेरी कहानियां", pa: "ਮੇਰੀਆਂ ਕਹਾਣੀਆਂ", ur: "میری کہانیاں", ne: "मेरा कथाहरू" }),
        svg: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`
      }
    ];
  } else if (role === 'caregiver' || role === 'family') {
    // Caretaker: Overview, Memory Studio, Activities, Progress
    tabs = [
      {
        id: "home",
        label: pick(lang, { en: "Overview", as: "সামগ্ৰিক", bn: "সারসংক্ষেপ", hi: "अवलोकन", pa: "ਸੰਖੇਪ", ur: "جائزہ", ne: "समग्र" }),
        svg: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`
      },
      {
        id: "companion",
        label: pick(lang, { en: "Memory Studio", as: "স্মৃতি ষ্টুডিঅ'", bn: "স্মৃতি স্টুডিও", hi: "मेमोरी स्टूडियो", pa: "ਯਾਦ ਸਟੂਡੀਓ", ur: "یاد اسٹوڈیو", ne: "स्मृति स्टुडियो" }),
        svg: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`
      },
      {
        id: "care",
        label: pick(lang, { en: "Activities", as: "কাৰ্যকলাপ", bn: "কার্যক্রম", hi: "गतिविधियां", pa: "ਗਤੀਵਿਧੀਆਂ", ur: "سرگرمیاں", ne: "क्रियाकलाप" }),
        svg: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`
      },
      {
        id: "progress",
        label: pick(lang, { en: "Progress", as: "অগ্ৰগতি", bn: "অগ্রগতি", hi: "प्रगति", pa: "ਤਰੱਕੀ", ur: "ترقی", ne: "प्रगति" }),
        svg: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>`
      }
    ];
  } else {
    // ASHA: Dashboard, Patients Roster, Activities, Analytics
    tabs = [
      {
        id: "care",
        label: pick(lang, { en: "Dashboard", as: "ডেশ্বব'ৰ্ড", bn: "ড্যাশবোর্ড", hi: "डैशबोर्ड", pa: "ਡੈਸ਼ਬੋਰਡ", ur: "ڈیش بورڈ", ne: "ड्यासबोर्ड" }),
        svg: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`
      },
      {
        id: "home",
        label: pick(lang, { en: "Activities", as: "কাৰ্যকলাপ", bn: "কার্যক্রম", hi: "गतिविधियां", pa: "ਗਤੀਵਿਧੀਆਂ", ur: "سرگرمیاں", ne: "क्रियाकलाप" }),
        svg: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`
      },
      {
        id: "progress",
        label: pick(lang, { en: "Analytics", as: "বিশ্লেষণ", bn: "বিশ্লেষণ", hi: "एनालिटिक्स", pa: "ਵਿਸ਼ਲੇਸ਼ਣ", ur: "تجزیات", ne: "विश्लेषण" }),
        svg: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>`
      },
      {
        id: "settings",
        label: pick(lang, { en: "Settings", as: "নীতি", bn: "সেটিংস", hi: "सेटिंग्स", pa: "ਸੈਟਿੰਗਾਂ", ur: "ترتیبات", ne: "सेटिङहरू" }),
        svg: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>`
      }
    ];
  }

  return `
    <nav class="smriti-bottom-nav role-nav-${role}" role="tablist" aria-label="Primary Navigation">
      ${tabs.map(tab => {
        const isActive = activeRoute === tab.id;
        return `
          <button class="nav-tab ${isActive ? 'active' : ''}" data-route="${tab.id}" ${tab.id === 'settings' ? 'data-action="open-settings"' : ''} aria-label="${tab.label}" role="tab" aria-selected="${isActive}">
            <span class="nav-icon">${tab.svg}</span>
            <span class="nav-label">${tab.label}</span>
          </button>
        `;
      }).join('')}
    </nav>
  `;
}

// Global SPA Implementation
(function (global) {
  "use strict";

  var activeRoute = "home";

  function getActiveRole() {
    if (global.SmritiStorage && global.SmritiStorage.getRole) {
      return global.SmritiStorage.getRole();
    }
    return "elder";
  }

  function renderHeader() {
    var profile = global.SmritiStorage ? global.SmritiStorage.getProfile() : {};
    var role = getActiveRole();

    var roleTagHtml = "";
    if (role === "family" || role === "caregiver") {
      roleTagHtml = '<span class="header-role-badge" style="background:#fff2e8;color:#a44618;font-size:0.8rem;font-weight:800;padding:4px 12px;border-radius:999px;border:1px solid #fed7aa;">👨‍💼 Family Caregiver</span>';
    } else if (role === "asha") {
      roleTagHtml = '<span class="header-role-badge" style="background:#e8effc;color:#1e40af;font-size:0.8rem;font-weight:800;padding:4px 12px;border-radius:999px;border:1px solid #bfdbfe;">🩺 ASHA Worker</span>';
    }

    var headerHtml =
      '<header class="smriti-header" role="banner">' +
      '  <div class="smriti-brand" id="header-brand-btn" role="button" tabindex="0" aria-label="Go to Home">' +
      '    <div class="brand-icon">🌿</div>' +
      '    <div class="brand-text">' +
      '      <div class="brand-title">স্মৃতিসেতু</div>' +
      '      <div class="brand-sub">SmritiSetu NER</div>' +
      '    </div>' +
      '  </div>' +
      '  <div class="header-actions" style="display:flex;align-items:center;gap:10px;">' +
      roleTagHtml +
      '    <button class="header-icon-btn" id="lang-switcher-btn" aria-label="Select Language & Dialect">' +
      '      <span class="material-symbols-outlined">translate</span>' +
      '    </button>' +
      '    <button class="header-icon-btn" id="quick-access-btn" aria-label="Quick Accessibility Toggle">' +
      '      <span class="material-symbols-outlined">text_fields</span>' +
      '    </button>' +
      '    <div class="header-avatar" id="profile-avatar-btn" role="button" tabindex="0" aria-label="View Profile / Account" title="Account / Profile">' +
      '      <span>' + (profile.displayName ? profile.displayName.charAt(0) : "D") + '</span>' +
      '    </div>' +
      '  </div>' +
      '</header>';

    return headerHtml;
  }

  function renderBottomNavHtml() {
    var role = getActiveRole();
    var tabs = [];

    if (role === "family" || role === "caregiver") {
      tabs = [
        { id: "home", label: "আজি • Today", icon: "home", route: "#home" },
        { id: "care", label: "যত্ন • Care Circle", icon: "diversity_1", route: "#care" },
        { id: "memories", label: "স্মৃতি • Memories", icon: "photo_library", route: "#memories" },
        { id: "progress", label: "অগ্ৰগতি • Progress", icon: "insights", route: "#progress" }
      ];
    } else if (role === "asha") {
      tabs = [
        { id: "home", label: "আজি • Clinic Today", icon: "home", route: "#home" },
        { id: "care", label: "যত্ন • Assessments", icon: "diversity_1", route: "#care" },
        { id: "progress", label: "অগ্ৰগতি • Clinical Analytics", icon: "insights", route: "#progress" },
        { id: "settings", label: "নীতি • Settings", icon: "tune", route: "#settings" }
      ];
    } else {
      // Elder Mode
      tabs = [
        { id: "home", label: "আজি • Today", icon: "home", route: "#home" },
        { id: "games", label: "স্মৃতি খেল • Games", icon: "sports_esports", route: "#games" },
        { id: "memories", label: "স্মৃতি • Memories", icon: "photo_library", route: "#memories" },
        { id: "progress", label: "অগ্ৰগতি • Progress", icon: "insights", route: "#progress" },
        { id: "care", label: "যত্ন • Care Circle", icon: "diversity_1", route: "#care" }
      ];
    }

    var tabsHtml = tabs.map(function (tab) {
      var isActive = tab.id === activeRoute;
      return (
        '<button class="nav-tab ' + (isActive ? 'active' : '') + '" data-route="' + tab.id + '" aria-label="' + tab.label + '" role="tab" aria-selected="' + isActive + '">' +
        '  <span class="material-symbols-outlined nav-icon">' + tab.icon + '</span>' +
        '  <span class="nav-label">' + tab.label + '</span>' +
        '</button>'
      );
    }).join("");

    return (
      '<nav class="smriti-bottom-nav" role="tablist">' +
      tabsHtml +
      '</nav>'
    );
  }

  function renderVoiceFab() {
    return (
      '<div class="smriti-fab-wrapper">' +
      '  <button class="smriti-voice-fab" id="universal-voice-fab" aria-label="Tap to talk with Smriti voice companion">' +
      '    <span class="material-symbols-outlined fab-icon">mic</span>' +
      '    <span class="fab-wave"></span>' +
      '  </button>' +
      '</div>'
    );
  }

  function renderAccountDrawerModal() {
    var profile = global.SmritiStorage ? global.SmritiStorage.getProfile() : {};
    var role = getActiveRole();
    var roleLabel = role === "asha" ? "আশা স্বাস্থ্যকৰ্মী • ASHA Worker" : (role === "family" || role === "caregiver" ? "পৰিয়ালৰ যত্নকৰ্তা • Family Caregiver" : "জ্যেষ্ঠ সদস্য • Elder (72 yrs)");

    return (
      '<div class="smriti-modal-backdrop hidden" id="account-drawer-modal">' +
      '  <div class="smriti-modal-sheet" role="dialog" aria-modal="true" aria-labelledby="account-modal-title" style="max-width:460px;margin:auto;">' +
      '    <div class="modal-header" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">' +
      '      <h3 id="account-modal-title" style="margin:0;font-size:1.25rem;font-weight:800;color:#083727;">সদস্য আৰু প্ৰ’ফাইল • Profile</h3>' +
      '      <button class="modal-close" id="account-drawer-close" aria-label="Close" style="background:none;border:none;font-size:24px;cursor:pointer;">&times;</button>' +
      '    </div>' +
      '    <div style="display:flex;align-items:center;gap:14px;background:#f8fafc;padding:16px;border-radius:16px;border:1px solid #e2e8f0;margin-bottom:20px;">' +
      '      <div style="width:52px;height:52px;border-radius:50%;background:#083727;color:#ffffff;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:800;">' +
      '        ' + (profile.displayName ? profile.displayName.charAt(0) : "D") +
      '      </div>' +
      '      <div>' +
      '        <div style="font-size:1.1rem;font-weight:800;color:#0f172a;">' + (profile.displayName || "Dharitri Devi") + '</div>' +
      '        <div style="font-size:0.85rem;color:#0b6b44;font-weight:700;">' + roleLabel + '</div>' +
      '        <div style="font-size:0.8rem;color:#64748b;">' + (profile.location || "Tezpur, Sonitpur, Assam") + '</div>' +
      '      </div>' +
      '    </div>' +
      '    <div style="display:flex;flex-direction:column;gap:12px;">' +
      (role === "asha" ? '      <button class="btn btn-secondary btn-full" onclick="window.SmritiRouter.navigate(\'settings\')" style="display:flex;align-items:center;justify-content:center;gap:8px;font-weight:800;padding:12px 18px;border-radius:14px;"><span class="material-symbols-outlined">tune</span> ক্লিনিক নীতি • Clinical Settings</button>' : '') +
      '    </div>' +
      '  </div>' +
      '</div>'
    );
  }

  function renderLanguageModal() {
    var languages = [
      { id: "as-IN", name: "অসমীয়া (Assamese)", sub: "মৃদু সুৰ • Eastern Indo-Aryan" },
      { id: "bn-IN", name: "বাংলা (Bengali)", sub: "মিষ্টি সুর • Barak & Bengal" },
      { id: "en-IN", name: "English (Indian)", sub: "Clear acoustic pacing" },
      { id: "brx-IN", name: "बड़ो (Bodo)", sub: "बोडो राव • Bodoland" },
      { id: "lus-IN", name: "Mizo ṭawng (Mizo)", sub: "Lushai hill acoustic" },
      { id: "kha-IN", name: "Ka Ktien Khasi (Khasi)", sub: "Meghalaya hill acoustic" },
      { id: "hi-IN", name: "हिन्दी (Hindi)", sub: "सरल व स्पष्ट उच्चारण" },
      { id: "mni-IN", name: "মৈতৈলোন্ (Manipuri)", sub: "Meitei dialect acoustic" },
      { id: "ne-IN", name: "नेपाली (Nepali)", sub: "पूर्वोत्तर पहाडी भाषी" },
      { id: "grt-IN", name: "A·chik (Garo)", sub: "Garo Hills acoustic" }
    ];

    var currentLang = (global.SmritiStorage && global.SmritiStorage.getLanguage) ? global.SmritiStorage.getLanguage() : "as-IN";

    var listHtml = languages.map(function (lang) {
      var isSel = lang.id === currentLang;
      return (
        '<div class="lang-option-card ' + (isSel ? 'selected' : '') + '" data-set-lang="' + lang.id + '" style="padding:12px 16px;border-radius:12px;border:1.5px solid ' + (isSel ? '#0b6b44' : '#e2e8f0') + ';background:' + (isSel ? '#f0fdf4' : '#ffffff') + ';margin-bottom:8px;cursor:pointer;display:flex;justify-content:space-between;align-items:center;">' +
        '  <div>' +
        '    <div style="font-weight:800;font-size:1rem;color:#083727;">' + lang.name + '</div>' +
        '    <div style="font-size:0.82rem;color:#64748b;">' + lang.sub + '</div>' +
        '  </div>' +
        (isSel ? '  <span class="material-symbols-outlined" style="color:#0b6b44;font-size:22px;">check_circle</span>' : '') +
        '</div>'
      );
    }).join("");

    return (
      '<div class="smriti-modal-backdrop hidden" id="lang-modal">' +
      '  <div class="smriti-modal-sheet" role="dialog" aria-modal="true" aria-labelledby="lang-modal-title" style="max-width:480px;margin:auto;">' +
      '    <div class="modal-header" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">' +
      '      <h3 id="lang-modal-title" style="margin:0;font-size:1.25rem;font-weight:800;color:#083727;">ভাষা আৰু অঞ্চল • Language & Region</h3>' +
      '      <button class="modal-close" id="lang-modal-close" aria-label="Close" style="background:none;border:none;font-size:24px;cursor:pointer;">&times;</button>' +
      '    </div>' +
      '    <p style="font-size:0.88rem;color:#64748b;margin-bottom:14px;">Choose authentic regional content packs and voice synthesis:</p>' +
      '    <div class="lang-list-wrap" style="max-height:360px;overflow-y:auto;">' + listHtml + '</div>' +
      '  </div>' +
      '</div>'
    );
  }

  function wireNavigationEvents() {
    // Nav Tabs
    document.querySelectorAll(".nav-tab").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var route = btn.getAttribute("data-route");
        if (route && global.SmritiRouter) {
          global.SmritiRouter.navigate(route);
        }
      });
    });

    // Brand logo returns to home
    var brandBtn = document.getElementById("header-brand-btn");
    if (brandBtn) {
      brandBtn.addEventListener("click", function () {
        if (global.SmritiRouter) global.SmritiRouter.navigate("home");
      });
    }

    // Profile Avatar opens Account Drawer
    var profileAvatarBtn = document.getElementById("profile-avatar-btn");
    var accountModal = document.getElementById("account-drawer-modal");
    var accountClose = document.getElementById("account-drawer-close");

    if (profileAvatarBtn && accountModal) {
      profileAvatarBtn.addEventListener("click", function () {
        accountModal.classList.remove("hidden");
      });
    }
    if (accountClose && accountModal) {
      accountClose.addEventListener("click", function () {
        accountModal.classList.add("hidden");
      });
    }
    if (accountModal) {
      accountModal.addEventListener("click", function (e) {
        if (e.target === accountModal) accountModal.classList.add("hidden");
      });
    }

    // Language modal
    var langBtn = document.getElementById("lang-switcher-btn");
    var langModal = document.getElementById("lang-modal");
    var langClose = document.getElementById("lang-modal-close");

    if (langBtn && langModal) {
      langBtn.addEventListener("click", function () { langModal.classList.remove("hidden"); });
    }
    if (langClose && langModal) {
      langClose.addEventListener("click", function () { langModal.classList.add("hidden"); });
    }
    if (langModal) {
      langModal.addEventListener("click", function (e) {
        if (e.target === langModal) langModal.classList.add("hidden");
      });
      document.querySelectorAll("[data-set-lang]").forEach(function (item) {
        item.addEventListener("click", function () {
          var chosenLang = item.getAttribute("data-set-lang");
          if (global.SmritiStorage) global.SmritiStorage.setLanguage(chosenLang);
          langModal.classList.add("hidden");
          if (global.SmritiToast) global.SmritiToast.show("Language Selected", "Dialect updated to " + chosenLang);
          if (global.SmritiRouter) global.SmritiRouter.refreshCurrentSurface();
        });
      });
    }

    // Quick text size toggle
    var quickAccessBtn = document.getElementById("quick-access-btn");
    if (quickAccessBtn) {
      quickAccessBtn.addEventListener("click", function () {
        var settings = global.SmritiStorage ? global.SmritiStorage.getSettings() : { textSize: "normal" };
        var nextSize = settings.textSize === "normal" ? "large" : (settings.textSize === "large" ? "xlarge" : "normal");
        settings.textSize = nextSize;
        if (global.SmritiStorage) global.SmritiStorage.saveSettings(settings);
        applyTextSize(nextSize);
        if (global.SmritiToast) global.SmritiToast.show("Text Size Adjusted", "Current size: " + nextSize.toUpperCase());
      });
    }

    // Universal Voice FAB
    var fab = document.getElementById("universal-voice-fab");
    if (fab) {
      fab.addEventListener("click", function () {
        handleVoiceFabClick(fab);
      });
    }
  }

  function applyTextSize(size) {
    document.documentElement.classList.remove("text-size-normal", "text-size-large", "text-size-xlarge");
    document.documentElement.classList.add("text-size-" + size);
  }

  function handleVoiceFabClick(fabBtn) {
    if (window.BulbuliMascot && window.BulbuliMascot.openChatModal) {
      window.BulbuliMascot.openChatModal();
    } else if (global.SmritiRouter) {
      global.SmritiRouter.navigate("memories");
    }
  }

  var SmritiNavigation = {
    renderShell: function (rootEl) {
      rootEl.innerHTML =
        renderHeader() +
        '<main id="smriti-surface-container" role="main" class="smriti-surface-container"></main>' +
        renderBottomNavHtml() +
        renderVoiceFab() +
        renderLanguageModal() +
        renderAccountDrawerModal();

      wireNavigationEvents();
    },

    setActiveRoute: function (routeId) {
      activeRoute = routeId;
      document.querySelectorAll(".nav-tab").forEach(function (tab) {
        var r = tab.getAttribute("data-route");
        if (r === routeId) {
          tab.classList.add("active");
          tab.setAttribute("aria-selected", "true");
        } else {
          tab.classList.remove("active");
          tab.setAttribute("aria-selected", "false");
        }
      });
    }
  };

  global.SmritiNavigation = SmritiNavigation;
})(typeof window !== "undefined" ? window : globalThis);
