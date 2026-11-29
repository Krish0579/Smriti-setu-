/**
 * Bulbuli Header Chat Widget - Cute, Interactive AI Companion in Top Header
 *
 * Features:
 * - Animated bird button in header (styled by header-enhancements.css)
 * - Elegant floating chat window (bulbuli-header-chat.css)
 * - Context-aware one-tap suggestions
 * - Voice input support
 * - Minimizable, always accessible
 * - Replies come from services/assistant-engine.js + optional /api/chat
 */

const escape = value => String(value ?? '').replace(/[&<>'"]/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[character]);

const UI = {
  en: {
    title: 'Bulbuli',
    subtitle: 'Your AI Companion',
    placeholder: 'Ask me anything…',
    promptTasks: 'Today’s tasks',
    promptMemories: 'Share a memory',
    promptGame: 'Suggest a game',
    promptHelp: 'How to use',
    listen: 'Listen',
    minimize: 'Minimize',
    close: 'Close',
    voiceLabel: 'Speak to Bulbuli',
    inputLabel: 'Message Bulbuli',
    sendLabel: 'Send',
    greeting: 'Namaskar! I’m Bulbuli, your friendly companion. Ask me anything — a memory, a game, the time, or just a chat.'
  },
  as: {
    title: 'বুলবুলি',
    subtitle: 'আপোনাৰ AI সংগী',
    placeholder: 'মোক যিকোনো কথা সুধক…',
    promptTasks: 'আজিৰ কাম',
    promptMemories: 'এখন স্মৃতি ভগাই লওক',
    promptGame: 'খেলৰ পৰামৰ্শ দিয়ক',
    promptHelp: 'কেনেকৈ ব্যৱহাৰ কৰিব',
    listen: 'শুনক',
    minimize: 'সৰু কৰক',
    close: 'বন্ধ কৰক',
    voiceLabel: 'কথা কওক',
    inputLabel: 'বুলবুলিলৈ বাৰ্তা',
    sendLabel: 'পঠাওক',
    greeting: 'নমস্কাৰ! মই বুলবুলি, আপোনাৰ মৰমৰ সংগী। মোক যিকোনো কথা সুধক — এখন স্মৃতি, এখন খেল, সময়, বা মাত্ৰ কথা-বতৰা।'
  },
  bn: {
    title: 'বুলবুলি',
    subtitle: 'আপনার AI সঙ্গী',
    placeholder: 'আমাকে যেকোনো কথা জিজ্ঞেস করুন…',
    promptTasks: 'আজকের কাজ',
    promptMemories: 'একটি স্মৃতি ভাগ করুন',
    promptGame: 'খেলার পরামর্শ দিন',
    promptHelp: 'কীভাবে ব্যবহার করবেন',
    listen: 'শুনুন',
    minimize: 'ছোট করুন',
    close: 'বন্ধ করুন',
    voiceLabel: 'ভয়েস ইনপুট',
    inputLabel: 'বুলবুলিকে বার্তা লিখুন',
    sendLabel: 'পাঠান',
    greeting: 'নমস্কার! আমি বুলবুলি, আপনার প্রিয় সঙ্গী। আমাকে যেকোনো কথা জিজ্ঞেস করুন — একটি স্মৃতি, একটি খেলা, সময়, বা শুধু গল্প।'
  },
  hi: {
    title: 'बुलबुली',
    subtitle: 'आपकी AI साथी',
    placeholder: 'मुझसे कुछ भी पूछें…',
    promptTasks: 'आज के काम',
    promptMemories: 'एक याद साझा करें',
    promptGame: 'खेल सुझाएँ',
    promptHelp: 'कैसे उपयोग करें',
    listen: 'सुनें',
    minimize: 'छोटा करें',
    close: 'बंद करें',
    voiceLabel: 'आवाज़ से पूछें',
    inputLabel: 'बुलबुली को संदेश लिखें',
    sendLabel: 'भेजें',
    greeting: 'नमस्ते! मैं बुलबुली हूँ, आपकी स्नेही साथी। मुझसे कुछ भी पूछिए — कोई याद, कोई खेल, समय, या बस एक बातचीत।'
  },
  pa: {
    title: 'ਬੁਲਬੁਲੀ',
    subtitle: 'ਤੁਹਾਡਾ AI ਸਾਥੀ',
    placeholder: 'ਮੈਨੂੰ ਕੁਝ ਵੀ ਪੁੱਛੋ…',
    promptTasks: 'ਅੱਜ ਦੇ ਕੰਮ',
    promptMemories: 'ਇੱਕ ਯਾਦ ਸਾਂਝੀ ਕਰੋ',
    promptGame: 'ਖੇਡ ਸੁਝਾਓ',
    promptHelp: 'ਕਿਵੇਂ ਵਰਤਣਾ ਹੈ',
    listen: 'ਸੁਣੋ',
    minimize: 'ਛੋਟਾ ਕਰੋ',
    close: 'ਬੰਦ ਕਰੋ',
    voiceLabel: 'ਆਵਾਜ਼ ਨਾਲ ਬੋਲੋ',
    inputLabel: 'ਬੁਲਬੁਲੀ ਨੂੰ ਸੁਨੇਹਾ',
    sendLabel: 'ਭੇਜੋ',
    greeting: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਬੁਲਬੁਲੀ ਹਾਂ, ਤੁਹਾਡਾ ਪਿਆਰਾ ਸਾਥੀ। ਮੈਨੂੰ ਕੁਝ ਵੀ ਪੁੱਛੋ — ਕੋਈ ਯਾਦ, ਕੋਈ ਖੇਡ, ਸਮਾਂ, ਜਾਂ ਬਸ ਗੱਲ-ਬਾਤ।'
  },
  ur: {
    title: 'بلبل',
    subtitle: 'آپ کی AI ساتھی',
    placeholder: 'مجھ سے کچھ بھی پوچھیں…',
    promptTasks: 'آج کے کام',
    promptMemories: 'ایک یاد شیئر کریں',
    promptGame: 'کھیل سجھائیں',
    promptHelp: 'استعمال کیسے کریں',
    listen: 'سنیں',
    minimize: 'مختصر کریں',
    close: 'بند کریں',
    voiceLabel: 'آواز سے بولیں',
    inputLabel: 'بلبل کو پیغام لکھیں',
    sendLabel: 'بھیجیں',
    greeting: 'سلام! میں بلبل ہوں، آپ کی پیاری ساتھی۔ مجھ سے کچھ بھی پوچھیں — کوئی یاد، کوئی کھیل، وقت، یا بس ایک بات چیت۔'
  },
  ne: {
    title: 'बुलबुली',
    subtitle: 'तपाईंको AI साथी',
    placeholder: 'मलाई जे पनि सोध्नुहोस्…',
    promptTasks: 'आजका काम',
    promptMemories: 'एउटा सम्झना साझा गर्नुहोस्',
    promptGame: 'खेल सुझाउनुहोस्',
    promptHelp: 'कसरी प्रयोग गर्ने',
    listen: 'सुन्नुहोस्',
    minimize: 'सानो बनाउनुहोस्',
    close: 'बन्द गर्नुहोस्',
    voiceLabel: 'बोलेर सोध्नुहोस्',
    inputLabel: 'बुलबुलीलाई सन्देश',
    sendLabel: 'पठाउनुहोस्',
    greeting: 'नमस्ते! म बुलबुली हुँ, तपाईंको मीठो साथी। मलाई जे पनि सोध्नुहोस् — कुनै सम्झना, कुनै खेल, समय, वा बस कुराकानी।'
  }
};

export function renderBulbuliHeaderChat(state) {
  const isOpen = state?.bulbuliChatOpen || false;
  const messages = state?.bulbuliMessages || [];
  const lang = String(state?.preferences?.language || 'en').toLowerCase();
  // Short codes ("as") and BCP-47 ("as-IN") both resolve; unknown -> English.
  const ui = UI[lang] || UI[lang.split('-')[0]] || UI.en;

  const quickPrompts = [
    { icon: '📋', text: ui.promptTasks, prompt: ui.promptTasks },
    { icon: '💭', text: ui.promptMemories, prompt: ui.promptMemories },
    { icon: '🎮', text: ui.promptGame, prompt: ui.promptGame },
    { icon: '❓', text: ui.promptHelp, prompt: ui.promptHelp }
  ];

  const greeting = messages.length === 0 ? ui.greeting : null;

  if (!isOpen) return '';

  return `
    <div class="bulbuli-header-chat" data-bulbuli-panel aria-label="${escape(ui.title)} chat">

      <div class="bulbuli-chat__header">
        <div class="bulbuli-chat__identity">
          <div class="bulbuli-chat__avatar"><img class="bulbuli-avatar-img" src="assets/bulbuli-icon.svg" alt="" width="34" height="34" aria-hidden="true"></div>
          <div>
            <h3>${escape(ui.title)}</h3>
            <p>${escape(ui.subtitle)}</p>
          </div>
        </div>
        <div class="bulbuli-chat__actions">
          <button class="bulbuli-icon-btn" data-action="minimize-bulbuli" aria-label="${escape(ui.minimize)}" title="${escape(ui.minimize)}">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/></svg>
          </button>
          <button class="bulbuli-icon-btn" data-action="close-bulbuli" aria-label="${escape(ui.close)}" title="${escape(ui.close)}">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
      </div>

      <div class="bulbuli-chat__prompts">
        ${quickPrompts.map(prompt => `
          <button class="bulbuli-prompt" data-action="send-bulbuli-prompt" data-prompt="${escape(prompt.prompt)}">
            <span class="bulbuli-prompt__icon">${prompt.icon}</span>
            <span class="bulbuli-prompt__text">${escape(prompt.text)}</span>
          </button>
        `).join('')}
      </div>

      <div class="bulbuli-chat__messages" id="bulbuli-messages">
        ${greeting ? `
          <div class="bulbuli-message bulbuli-message--ai">
            <div class="bulbuli-message__avatar"><img class="bulbuli-avatar-img bulbuli-avatar-img--sm" src="assets/bulbuli-icon.svg" alt="" width="24" height="24" aria-hidden="true"></div>
            <div class="bulbuli-message__bubble">
              <p>${escape(greeting)}</p>
              <button type="button" class="bulbuli-speak-chip" data-action="speak-msg" data-text="${escape(greeting)}" aria-label="${escape(ui.listen)}">🔊 ${escape(ui.listen)}</button>
            </div>
          </div>
        ` : ''}
        ${messages.map(msg => `
          <div class="bulbuli-message bulbuli-message--${escape(msg.from)}">
            ${msg.from === 'ai' ? '<div class="bulbuli-message__avatar"><img class="bulbuli-avatar-img bulbuli-avatar-img--sm" src="assets/bulbuli-icon.svg" alt="" width="24" height="24" aria-hidden="true"></div>' : ''}
            <div class="bulbuli-message__bubble">
              <p>${escape(msg.text)}</p>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:4px;">
                ${msg.from === 'ai' ? `<button type="button" class="bulbuli-speak-chip" data-action="speak-msg" data-text="${escape(msg.text)}" aria-label="${escape(ui.listen)}">🔊 ${escape(ui.listen)}</button>` : '<span></span>'}
                ${msg.timestamp ? `<time>${new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time>` : ''}
              </div>
            </div>
            ${msg.from === 'user' ? '<div class="bulbuli-message__avatar">👤</div>' : ''}
          </div>
        `).join('')}
      </div>

      <form class="bulbuli-chat__input" data-form="bulbuli-chat">
        <button type="button" class="bulbuli-voice-btn" data-action="bulbuli-voice" aria-label="${escape(ui.voiceLabel)}" title="${escape(ui.voiceLabel)}">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
            <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
            <line x1="12" y1="19" x2="12" y2="23"/>
            <line x1="8" y1="23" x2="16" y2="23"/>
          </svg>
        </button>
        <input type="text" name="message" class="bulbuli-chat__textinput" placeholder="${escape(ui.placeholder)}" autocomplete="off" aria-label="${escape(ui.inputLabel)}">
        <button type="submit" class="bulbuli-send-btn" aria-label="${escape(ui.sendLabel)}">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="22" y1="2" x2="11" y2="13"/>
            <polygon points="22 2 15 22 11 13 2 9 22 2"/>
          </svg>
        </button>
      </form>

    </div>
  `;
}

// Attach to window for global access
if (typeof window !== 'undefined') {
  window.SmritiBulbuliHeader = {
    render: renderBulbuliHeaderChat
  };
}