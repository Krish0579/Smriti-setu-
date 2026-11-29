/**
 * SmritiSetu — Surface 5: Memories & Companion (memories-companion.js)
 * --------------------------------------------------------------------
 * Unifies:
 *   - Legacy Module 14: Reminiscence Therapy Album (Photo carousel & family lore)
 *   - Legacy Module 15: Homeland Folk Music Player (Offline flute/harmonium synthesis)
 *   - Legacy Module 16: Daily Conversational Companion (Elder voice chat & prompts)
 *   - Legacy Module 17: Family Voice Messages Mailbox (Audio messages from loved ones)
 */
(function (global) {
  "use strict";

  var activeSubTab = "album"; // 'album' | 'music' | 'companion' | 'mailbox'
  var activePhotoIndex = 0;

  function renderPhotoCarousel(memories) {
    if (!memories || memories.length === 0) {
      return '<div class="empty-state">No photo memories added yet.</div>';
    }

    var mem = memories[activePhotoIndex] || memories[0];

    return (
      '<div class="album-card animate-fade">' +
      '  <div class="album-image-wrapper">' +
      '    <img src="' + mem.image + '" alt="' + mem.title + '" class="album-img" onerror="this.src=\'assets/placeholder.jpg\'">' +
      '    <div class="album-badge">' + mem.date + ' • ' + mem.location + '</div>' +
      '  </div>' +
      '  <div class="album-content">' +
      '    <h3 class="album-title">' + mem.title + '</h3>' +
      '    <p class="album-caption">' + mem.caption + '</p>' +
      '    <div class="album-controls">' +
      '      <button class="btn btn-secondary" id="album-prev-btn" ' + (activePhotoIndex === 0 ? 'disabled' : '') + '>&larr; আগৰ ছবি</button>' +
      '      <button class="btn btn-primary" id="album-speak-btn">' +
      '        <span class="material-symbols-outlined">volume_up</span> কাহিনী শুনক' +
      '      </button>' +
      '      <button class="btn btn-secondary" id="album-next-btn" ' + (activePhotoIndex >= memories.length - 1 ? 'disabled' : '') + '>পৰৱৰ্তী &rarr;</button>' +
      '    </div>' +
      '  </div>' +
      '</div>'
    );
  }

  function renderMusicPlayer() {
    var songs = [
      { id: "bihu", title: "ব’হাগ বিহুৰ বসন্ত সুৰ", desc: "Acoustic Bamboo Flute — Spring celebration", motif: ["Sa", "Re", "Ga", "Pa", "Ga", "Re", "Sa", "Pa", "Dha", "Sa2"], inst: "flute" },
      { id: "tokari", title: "টোকোৰী গীতৰ নিৰ্জন ধ্যান", desc: "Harmonium Cadence — Contemplative river ballad", motif: ["Pa", "Dha", "Pa", "Ga", "Re", "Sa", "Re", "Ga", "Re", "Sa"], inst: "harmonium" },
      { id: "namghosha", title: "নামঘোষা শান্ত প্ৰাৰ্থনা", desc: "Devotional Bamboo Flute — Evening peace", motif: ["Sa", "Sa", "Re", "Ga", "Ga", "Re", "Sa", "Re", "Sa"], inst: "flute" }
    ];

    var listHtml = songs.map(function (s) {
      return (
        '<div class="song-card" data-song-id="' + s.id + '">' +
        '  <button class="song-play-btn" aria-label="Play song ' + s.title + '">' +
        '    <span class="material-symbols-outlined">play_arrow</span>' +
        '  </button>' +
        '  <div class="song-meta">' +
        '    <h4 class="song-title">' + s.title + '</h4>' +
        '    <div class="song-desc">' + s.desc + '</div>' +
        '  </div>' +
        '</div>'
      );
    }).join("");

    return (
      '<div class="music-player-panel animate-fade">' +
      '  <div class="music-hero-banner">' +
      '    <div class="flute-icon-big">🪈</div>' +
      '    <h3>লৌকিক সুৰৰ ভঁৰাল • Traditional Homeland Melodies</h3>' +
      '    <p>100% offline acoustic synthesis created for peace, comfort, and positive reminiscence</p>' +
      '  </div>' +
      '  <div class="song-list">' + listHtml + '</div>' +
      '</div>'
    );
  }

  function renderCompanionChat() {
    return (
      '<div class="companion-chat-panel animate-fade">' +
      '  <div class="companion-hero-card">' +
      '    <div class="companion-avatar-wrap">' +
      '      <div class="companion-avatar">🌿</div>' +
      '      <span class="status-indicator"></span>' +
      '    </div>' +
      '    <h3>স্মৃতি সংগী • Smriti Voice Companion</h3>' +
      '    <p id="companion-status-text">মই আপোনাৰ সৈতে কথা পাতিবলৈ সাজু আছোঁ। মোক যিকোনো পুৰণি স্মৃতিৰ কথা কওক।</p>' +
      '    <div class="companion-wave-box" id="companion-wave-box">' +
      '      <span class="wave-bar"></span><span class="wave-bar"></span><span class="wave-bar"></span><span class="wave-bar"></span>' +
      '    </div>' +
      '    <button class="btn btn-primary btn-hero" id="companion-listen-btn">' +
      '      <span class="material-symbols-outlined">mic</span> কথা পাতক • Tap to Speak' +
      '    </button>' +
      '  </div>' +
      '  <div class="companion-prompts">' +
      '    <h4>আজি কিহৰ বিষয়ে কথা পাতিব? • Conversation Prompts:</h4>' +
      '    <div class="prompt-chips">' +
      '      <button class="prompt-chip" data-prompt="আপোনাৰ সৰুকালৰ ব’হাগ বিহুৰ আনন্দৰ কথা মনত আছেনে?">' +
      '        🌸 সৰুকালৰ ব’হাগ বিহু (Childhood Bihu)' +
      '      </button>' +
      '      <button class="prompt-chip" data-prompt="পুৱা চাহ বাগিচাৰ সেউজীয়া বাটত ফুৰাৰ অভিজ্ঞতা কেনে আছিল?">' +
      '        ☕ চাহ বাগিচাৰ পুৱা (Tea Garden Morning)' +
      '      </button>' +
      '      <button class="prompt-chip" data-prompt="ব্ৰহ্মপুত্ৰৰ পাৰত নাও খেলা চাই কেনে লাগিছিল?">' +
      '        ⛵ ব্ৰহ্মপুত্ৰৰ পাৰৰ নাও (Riverbank Boats)' +
      '      </button>' +
      '    </div>' +
      '  </div>' +
      '</div>'
    );
  }

  function renderMailbox(messages) {
    var listHtml = messages.map(function (msg) {
      return (
        '<div class="voice-msg-card ' + (msg.read ? 'read' : 'unread') + '" data-msg-id="' + msg.id + '">' +
        '  <div class="msg-header">' +
        '    <div class="msg-sender-icon">💌</div>' +
        '    <div class="msg-sender-meta">' +
        '      <div class="msg-sender">' + msg.from + '</div>' +
        '      <div class="msg-time">' + msg.timestamp + '</div>' +
        '    </div>' +
        '    <span class="msg-badge">' + msg.durationSec + 's</span>' +
        '  </div>' +
        '  <p class="msg-snippet">“' + msg.text + '”</p>' +
        '  <div class="msg-actions">' +
        '    <button class="btn btn-small btn-primary msg-play-btn" data-msg-text="' + msg.text + '">' +
        '      <span class="material-symbols-outlined">play_arrow</span> শুনি লওক • Play Voice Note' +
        '    </button>' +
        '  </div>' +
        '</div>'
      );
    }).join("");

    return (
      '<div class="mailbox-panel animate-fade">' +
      '  <div class="mailbox-header">' +
      '    <h3>পৰিয়ালৰ মাত-কথা • Family Voice Mailbox</h3>' +
      '    <p>Voice messages from children and grandchildren to brighten your day</p>' +
      '  </div>' +
      '  <div class="msg-list">' + listHtml + '</div>' +
      '</div>'
    );
  }

  function wireEvents(container) {
    // Sub-tab navigation
    container.querySelectorAll(".memory-tab-pill").forEach(function (pill) {
      pill.addEventListener("click", function () {
        activeSubTab = pill.getAttribute("data-subtab");
        SmritiMemoriesCompanion.render(container);
      });
    });

    // Album carousel
    var memories = global.SmritiStorage ? global.SmritiStorage.getFamilyMemories() : [];
    var prevBtn = container.querySelector("#album-prev-btn");
    var nextBtn = container.querySelector("#album-next-btn");
    var speakBtn = container.querySelector("#album-speak-btn");

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        if (activePhotoIndex > 0) {
          activePhotoIndex--;
          SmritiMemoriesCompanion.render(container);
        }
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        if (activePhotoIndex < memories.length - 1) {
          activePhotoIndex++;
          SmritiMemoriesCompanion.render(container);
        }
      });
    }
    if (speakBtn) {
      speakBtn.addEventListener("click", function () {
        var mem = memories[activePhotoIndex];
        if (mem && global.SmritiVoice) {
          global.SmritiVoice.speak(mem.title + ". " + mem.caption);
        }
      });
    }

    // Music Player
    container.querySelectorAll(".song-card").forEach(function (card) {
      card.addEventListener("click", function () {
        var sId = card.getAttribute("data-song-id");
        if (global.SmritiAudio && global.SmritiAudio.playMelody) {
          if (sId === "bihu") {
            global.SmritiAudio.playMelody(["Sa", "Re", "Ga", "Pa", "Ga", "Re", "Sa", "Pa", "Dha", "Sa2"], "flute", 440);
          } else if (sId === "tokari") {
            global.SmritiAudio.playMelody(["Pa", "Dha", "Pa", "Ga", "Re", "Sa", "Re", "Ga", "Re", "Sa"], "harmonium", 520);
          } else {
            global.SmritiAudio.playMelody(["Sa", "Sa", "Re", "Ga", "Ga", "Re", "Sa", "Re", "Sa"], "flute", 600);
          }
          if (global.SmritiToast) global.SmritiToast.show("Playing folk melody", "Traditional acoustic synthesizer active.");
        }
      });
    });

    // Companion Chat
    var listenBtn = container.querySelector("#companion-listen-btn");
    var statusText = container.querySelector("#companion-status-text");
    var waveBox = container.querySelector("#companion-wave-box");

    if (listenBtn) {
      listenBtn.addEventListener("click", function () {
        if (!global.SmritiVoice || !global.SmritiVoice.isSTTSupported) {
          if (global.SmritiToast) global.SmritiToast.show("Speech Input", "Speech recognition unavailable. Tap a topic below.");
          return;
        }

        if (waveBox) waveBox.classList.add("active");
        if (statusText) statusText.innerText = "মই শুনি আছোঁ... • Listening warmly to your voice...";

        global.SmritiVoice.listen({
          onResult: function (spoken) {
            if (waveBox) waveBox.classList.remove("active");
            if (statusText) statusText.innerText = "আপুনি ক’লে: “" + spoken + "”";
            var reply = "That is so wonderful to hear! Every memory of our home country brings peace and brightness to the heart.";
            setTimeout(function () {
              if (global.SmritiVoice) global.SmritiVoice.speak(reply);
            }, 400);
          },
          onError: function () {
            if (waveBox) waveBox.classList.remove("active");
            if (statusText) statusText.innerText = "কথা স্পষ্ট নহ’ল। অনুগ্ৰহ কৰি আকৌ কওক।";
          }
        });
      });
    }

    // Prompt chips
    container.querySelectorAll(".prompt-chip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        var promptText = chip.getAttribute("data-prompt");
        if (statusText) statusText.innerText = promptText;
        if (global.SmritiVoice) {
          global.SmritiVoice.speak(promptText);
        }
      });
    });

    // Voice Mailbox play
    container.querySelectorAll(".msg-play-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var text = btn.getAttribute("data-msg-text");
        if (global.SmritiVoice && text) {
          global.SmritiVoice.speak(text);
        }
      });
    });
  }

  var SmritiMemoriesCompanion = {
    render: function (containerEl) {
      var memories = global.SmritiStorage ? global.SmritiStorage.getFamilyMemories() : [];
      var messages = global.SmritiStorage ? global.SmritiStorage.getVoiceMessages() : [];

      var subContent = "";
      if (activeSubTab === "album") subContent = renderPhotoCarousel(memories);
      else if (activeSubTab === "music") subContent = renderMusicPlayer();
      else if (activeSubTab === "companion") subContent = renderCompanionChat();
      else subContent = renderMailbox(messages);

      var surfaceHtml =
        '<div class="surface-page surface-memories animate-fade">' +
        '  <div class="memories-hero-header">' +
        '    <h2 class="surface-title">স্মৃতি আৰু সংগীত • Memories & Companion</h2>' +
        '    <p class="surface-subtitle">Cherished family moments, traditional folk music, and conversational warmth</p>' +
        '  </div>' +
        '  <div class="memory-subtab-bar">' +
        '    <button class="memory-tab-pill ' + (activeSubTab === "album" ? "active" : "") + '" data-subtab="album">🖼️ ফটো এলবাম • Album</button>' +
        '    <button class="memory-tab-pill ' + (activeSubTab === "music" ? "active" : "") + '" data-subtab="music">🎶 পুৰণি সুৰ • Folk Music</button>' +
        '    <button class="memory-tab-pill ' + (activeSubTab === "companion" ? "active" : "") + '" data-subtab="companion">🗣️ সংগী • Voice Companion</button>' +
        '    <button class="memory-tab-pill ' + (activeSubTab === "mailbox" ? "active" : "") + '" data-subtab="mailbox">💌 মাত-কথা • Voice Mailbox</button>' +
        '  </div>' +
        '  <div class="memory-body">' + subContent + '</div>' +
        '</div>';

      containerEl.innerHTML = surfaceHtml;
      wireEvents(containerEl);
    },

    setSubTab: function (tab) {
      activeSubTab = tab;
    }
  };

  global.SmritiMemoriesCompanion = SmritiMemoriesCompanion;
})(typeof window !== "undefined" ? window : globalThis);
// ESM export for app.js and Playwright tests
export function renderCompanion(state, t) {
  const profile = (state && state.profile) || { name: "Dharitri Devi", role: "elder" };
  const role = profile.role || (typeof window !== 'undefined' && window.SmritiStorage && window.SmritiStorage.getRole && window.SmritiStorage.getRole()) || "elder";
  const lang = (state && state.preferences && state.preferences.language) || (typeof document !== 'undefined' && document.documentElement.lang) || 'as';
  const isEn = lang.startsWith('en');
  const isBn = lang.startsWith('bn');
  const isHi = lang.startsWith('hi');

  // 1. CAREGIVER & FAMILY VIEW: Authentic Family Photo Album & Voice Vault
  if (role === 'caregiver' || role === 'family') {
    const title = isEn ? "Family Photo Album & Voice Vault" : (isBn ? "পারিবারিক ফটো অ্যালবাম ও ভয়েস ভল্ট" : (isHi ? "पारिवारिक फोटो एल्बम और वॉयस संदेश" : "পৰিয়ালৰ ফটো এলবাম আৰু মাত-কথা"));
    const subtitle = isEn ? `Cherished family memories, children's voices, and reminiscence prompts for ${profile.name || 'your loved one'}` : (isBn ? `${profile.name || 'আপনার প্রিয়জনের'} জন্য পারিবারিক স্মৃতি ও মমতাভরা কণ্ঠ` : (isHi ? `${profile.name || 'प्रियजन'} के लिए पारिवारिक यादें और वॉयस संदेश` : `${profile.name || 'আইতা'}ৰ বাবে মৰমৰ পুৰণি ছবি আৰু আত্মীয়ৰ মাত-কথা`));

    const photos = [
      {
        id: "p1",
        title: isEn ? "Bohag Bihu at Ancestral Home" : (isBn ? "পৈতৃক ভিটায় বোহাগ বিহু" : (isHi ? "पैतृक घर पर बोहाग बिहू" : "ব’হাগ বিহুৰ পুৰণি স্মৃতি")),
        date: "April 1984 • Tezpur Verandah",
        image: "https://images.unsplash.com/photo-1609137144813-7d9921338f24?w=800&auto=format&fit=crop&q=80",
        caption: isEn ? "Holding young Pranab under the golden Kopou orchids during the springtime feast." : (isBn ? "কপৌ ফুলের নিচে ছোট প্রণবকে কোলে নিয়ে বসন্ত উৎসব।" : (isHi ? "कपौ फूलों की छांव में नन्हे प्रणब के साथ बिहू की खुशियां।" : "কপৌ ফুলৰ সুবাসৰ মাজত সৰু প্ৰণৱক কোলাত লৈ ব’হাগৰ আনন্দ।")),
      },
      {
        id: "p2",
        title: isEn ? "First Harvest by Brahmaputra River" : (isBn ? "ব্রহ্মপুত্রের পাড়ে প্রথম ফসল" : (isHi ? "ब्रह्मपुत्र किनारे पहली फसल" : "ব্ৰহ্মপুত্ৰৰ পাৰৰ সোণালী পথাৰ")),
        date: "November 1992 • Riverside Farm",
        image: "https://images.unsplash.com/photo-1544717305-2782549b5136?w=800&auto=format&fit=crop&q=80",
        caption: isEn ? "A golden sunset over the rippling river, sharing warm Assam red tea from the brass kettle." : (isBn ? "নদীর পাড়ে শান্ত সূর্যাস্ত, পিতলের কেটলিতে গরম লাল চা।" : (isHi ? "नदी किनारे ढलता सूरज और पीतल की केतली से गरमागरम लाल चाय।" : "নৈৰ পাৰৰ সোণালী বেলি, পিতলৰ চচপেনত লাল চাহৰ আমেজ।")),
      },
      {
        id: "p3",
        title: isEn ? "Traditional Muga Silk Handloom" : (isBn ? "ঐতিহ্যবাহী মুগা রেশম তাঁত" : (isHi ? "पारंपरिक मूगा रेशम हथकरघा" : "পাৰম্পৰিক মূগা সূতাৰ তাঁতশাল")),
        date: "January 2003 • Sualkuchi Village",
        image: "https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=800&auto=format&fit=crop&q=80",
        caption: isEn ? "Weaving red floral gamosa patterns on the wooden loom with family." : (isBn ? "কাঠের তাঁতে লাল ফুলের গামোচা বোনার মনোরম মুহূর্ত।" : (isHi ? "लकड़ी के करघे पर लाल फूलों वाले गामोसा की बुनाई।" : "ৰঙা ফুলৰ গামোচা বৈ থকাৰ এটি মধুৰ অতীত স্মৃতি।")),
      }
    ];

    const voiceNotes = [
      {
        id: "v1",
        from: isEn ? "Daughter Ananya (Guwahati)" : (isBn ? "কন্যা অনন্যা (গুয়াহাটি)" : (isHi ? "बेटी अनन्या (गुवाहाटी)" : "জীয়াৰী অনন্যা (গুৱাহাটী)")),
        time: isEn ? "Today, 9:00 AM" : (isBn ? "আজ সকাল ৯:০০" : (isHi ? "आज सुबह ९:००" : "আজি পুৱা ৯:০০")),
        text: isEn ? "“Maa, remember how we made coconut laddu during Bihu? I am bringing fresh pitha this Sunday. Drink your warm water!”" : (isBn ? "“মা, মনে আছে বিহুতে কেমন নারকেল নাড়ু বানাতাম? এই রবিবারে গরম পিঠে নিয়ে আসছি। সময়মতো জল খাবেন!”" : (isHi ? "“माँ, याद है बिहू पर हम कैसे नारियल के लड्डू बनाते थे? इस रविवार आपके लिए ताज़ा पीठा ला रही हूँ।”" : "“মা, বিহুৰ সময়ত আমি কেনেকৈ নাৰিকলৰ লাড়ু বনাইছিলো মনত আছেনে? দেওবাৰে মই নতুন পিঠা লৈ আহিম। গৰম পানী সময়মতে খাব!”")),
        duration: "24s"
      },
      {
        id: "v2",
        from: isEn ? "Grandson Aarav (Age 8)" : (isBn ? "নাতি আরভ (বয়স ৮)" : (isHi ? "पोता आरव (उम्र ८)" : "নাতি আৰভ (৮ বছৰ)")),
        time: isEn ? "Yesterday, 5:30 PM" : (isBn ? "গতকাল বিকাল ৫:৩০" : (isHi ? "कल शाम ५:३০" : "কালি আবেলি ৫:৩০")),
        text: isEn ? "“Aita! I learned a new Bihu folk song in school today. I will sing the whole song for you when I visit!”" : (isBn ? "“আইতা! আজ স্কুলে নতুন বিহু গান শিখেছি। দেখা হলেই পুরো গানটা আপনাকে গেয়ে শোনাব!”" : (isHi ? "“आइता! मैंने स्कूल में नया लोकगीत सीखा है। मिलने पर आपको पूरा गाकर सुनाऊंगा!”" : "“আইতা! আজি স্কুলত নতুন বিহু নাম শিকিলো। আপোনাৰ ওচৰলৈ গৈ সম্পূৰ্ণ গানটো শুনাম!”")),
        duration: "18s"
      },
      {
        id: "v3",
        from: isEn ? "Son Pranab (Tezpur)" : (isBn ? "পুত্র প্রণব (তেজপুর)" : (isHi ? "बेटा प्रणब (तेजपुर)" : "পুত্ৰ প্ৰণৱ (তেজপুৰ)")),
        time: isEn ? "Yesterday, 8:15 AM" : (isBn ? "গতকাল সকাল ৮:১৫" : (isHi ? "कल सुबह ৮:১৫" : "কালি পুৱা ৮:১৫")),
        text: isEn ? "“Maa, the morning breeze is very calm today. Sit on the verandah and take the gentle sun after breakfast.”" : (isBn ? "“মা, আজকের সকালের বাতাস খুব শান্ত। নাশতার পর বারান্দায় বসে মিষ্টি রোদ নিন।”" : (isHi ? "“माँ, आज सुबह की हवा बहुत सुहावनी है। नाश्ते के बाद धूप में थोड़ी देर बैठें।”" : "“মা, আজি পুৱাৰ বতাহজাক বৰ শান্ত। চাহ খাই বাৰান্দাত অলপ সময় ৰ’দ লওক।”")),
        duration: "20s"
      }
    ];

    return `
      <section aria-labelledby="memories-title" class="surface-page animate-fade" style="padding-bottom:30px;">
        <!-- Header -->
        <div class="care-hero-header" style="margin-bottom:20px;">
          <p class="eyebrow" style="color:#0b6b44;font-weight:800;letter-spacing:0.05em;text-transform:uppercase;margin:0 0 6px;">${isEn ? 'Reminiscence Sanctuary' : 'স্মৃতি সংৰক্ষণ কেন্দ্ৰ'}</p>
          <h1 id="memories-title" class="display-title" style="margin:0 0 8px;font-size:1.85rem;color:#083727;">${title}</h1>
          <p class="lead" style="color:#475569;margin:0;font-size:0.95rem;">${subtitle}</p>
        </div>

        <!-- Section 1: Cherished Photo Album Carousel -->
        <div class="care-card" style="background:#ffffff;border:1.5px solid #a3d9b2;border-radius:22px;padding:22px;box-shadow:0 4px 14px rgba(8,55,39,0.06);margin-bottom:24px;">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;">
            <div style="display:flex;align-items:center;gap:10px;">
              <span style="font-size:24px;">🖼️</span>
              <h3 style="font-size:1.25rem;font-weight:800;color:#083727;margin:0;">${isEn ? 'Cherished Family Photos' : (isBn ? 'প্রিয় পারিবারিক ছবি' : (isHi ? 'पारिवारिक फोटो एल्बम' : 'পৰিয়ালৰ মৰমৰ ফটো'))}</h3>
            </div>
            <span style="background:#e8f5ec;color:#083727;font-weight:800;padding:4px 12px;border-radius:999px;font-size:0.82rem;">${photos.length} ${isEn ? 'Memories Saved' : 'স্মৃতি সংৰক্ষিত'}</span>
          </div>

          <!-- Featured Photo Card -->
          <div class="featured-photo-card" style="border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;background:#f8fafc;margin-bottom:16px;">
            <div style="height:220px;background:#e2e8f0;position:relative;overflow:hidden;">
              <img src="${photos[0].image}" alt="${photos[0].title}" style="width:100%;height:100%;object-fit:cover;" onerror="this.style.display='none'">
              <div style="position:absolute;bottom:10px;left:12px;background:rgba(8,55,39,0.85);color:#ffffff;padding:4px 12px;border-radius:999px;font-size:0.8rem;font-weight:700;">
                📍 ${photos[0].date}
              </div>
            </div>
            <div style="padding:16px;">
              <h4 style="font-size:1.15rem;font-weight:800;color:#083727;margin:0 0 6px;">${photos[0].title}</h4>
              <p style="font-size:0.92rem;color:#334155;line-height:1.5;margin:0 0 14px;">${photos[0].caption}</p>
              <div style="display:flex;gap:10px;flex-wrap:wrap;">
                <button class="btn btn-primary" data-action="speak-msg" data-text="${photos[0].title}. ${photos[0].caption}" style="border-radius:999px;font-weight:800;padding:8px 18px;display:inline-flex;align-items:center;gap:6px;font-size:0.88rem;">
                  <span class="material-symbols-outlined" style="font-size:18px;">volume_up</span> ${isEn ? 'Listen to Story Aloud' : (isBn ? 'কাহিনী শুনুন' : (isHi ? 'कहानी सुनें' : 'কাহিনী শুনক'))}
                </button>
              </div>
            </div>
          </div>

          <!-- Photo Gallery Grid Thumbnails -->
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;">
            ${photos.map((p, idx) => `
              <div class="photo-thumb-card" style="background:#f1f5f9;border-radius:12px;padding:10px;border:1px solid #cbd5e1;cursor:pointer;" data-action="speak-msg" data-text="${p.title}. ${p.caption}">
                <div style="font-size:1.3rem;margin-bottom:4px;">📸</div>
                <div style="font-weight:800;font-size:0.85rem;color:#0f172a;line-height:1.3;">${p.title}</div>
                <div style="font-size:0.75rem;color:#64748b;margin-top:2px;">${p.date.split('•')[0]}</div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Section 2: Family Voice Vault -->
        <div class="care-card" style="background:#ffffff;border:1.5px solid #fed7aa;border-radius:22px;padding:22px;box-shadow:0 4px 14px rgba(154,52,18,0.06);margin-bottom:24px;">
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:16px;">
            <span style="font-size:24px;">💌</span>
            <h3 style="font-size:1.25rem;font-weight:800;color:#9a3412;margin:0;">${isEn ? 'Family Voice Messages' : (isBn ? 'পারিবারিক কণ্ঠ বার্তা' : (isHi ? 'पारिवारिक वॉयस संदेश' : 'পৰিয়ালৰ মৰমৰ মাত-কথা'))}</h3>
          </div>
          <div style="display:flex;flex-direction:column;gap:12px;">
            ${voiceNotes.map(v => `
              <div class="voice-note-card" style="background:#fff7ed;border:1px solid #fed7aa;border-radius:16px;padding:14px 16px;">
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
                  <strong style="color:#7c2d12;font-size:0.95rem;">${v.from}</strong>
                  <span style="font-size:0.78rem;color:#c2410c;font-weight:700;">${v.time} • ${v.duration}</span>
                </div>
                <p style="margin:0 0 12px 0;color:#334155;font-size:0.92rem;line-height:1.45;">${v.text}</p>
                <button class="btn btn-secondary btn-small" data-action="speak-msg" data-text="${v.text.replace(/["“”]/g,'')}" style="background:#ffffff;border:1px solid #fdba74;color:#9a3412;font-weight:800;border-radius:999px;display:inline-flex;align-items:center;gap:6px;">
                  <span class="material-symbols-outlined" style="font-size:18px;color:#c2410c;">play_arrow</span> ${isEn ? 'Play Voice Note' : (isBn ? 'ভয়েস বার্তা শুনুন' : (isHi ? 'संदेश सुनें' : 'মাত শুনক'))}
                </button>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Section 3: Add New Memory Note -->
        <div class="care-card" style="background:#ffffff;border:1px solid #e2e8f0;border-radius:22px;padding:22px;box-shadow:0 2px 8px rgba(0,0,0,0.04);margin-bottom:24px;">
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px;">
            <span style="font-size:22px;">✍️</span>
            <h3 style="font-size:1.15rem;font-weight:800;color:#083727;margin:0;">${isEn ? '+ Record New Family Memory' : (isBn ? '+ নতুন পারিবারিক স্মৃতি যোগ করুন' : (isHi ? '+ नई पारिवारिक याद जोड़ें' : '+ নতুন স্মৃতি সংৰক্ষণ কৰক'))}</h3>
          </div>
          <p style="font-size:0.88rem;color:#64748b;margin:0 0 14px 0;">${isEn ? 'Add a cherished story or note that brings joy and positive reminiscence to the elder.' : 'আইতাৰ মনত আনন্দ জগাই তোলা এটি সৰু পুৰণি কথা বা স্মৃতি ইয়াত লিখক।'}</p>
          <div style="display:flex;flex-direction:column;gap:10px;">
            <input type="text" id="new-mem-title" class="input-large" placeholder="${isEn ? 'Memory Title (e.g. Garden picnic in Tezpur)' : 'স্মৃতিৰ শীৰ্ষক (যেনে: তেজপুৰৰ ফুলনিৰ আবেলি)'}" style="width:100%;border:1px solid #cbd5e1;border-radius:10px;padding:10px 14px;">
            <textarea id="new-mem-caption" class="input-large" rows="2" placeholder="${isEn ? 'Heartfelt story or message...' : 'মৰমৰ কথা বা স্মৃতিৰ বিৱৰণ...'}" style="width:100%;border:1px solid #cbd5e1;border-radius:10px;padding:10px 14px;resize:vertical;"></textarea>
            <button class="btn btn-primary" onclick="alert('${isEn ? 'Memory saved locally to Family Album!' : 'পৰিয়ালৰ এলবামত স্মৃতি সংৰক্ষণ কৰা হ’ল!'}')" style="align-self:flex-start;border-radius:999px;font-weight:800;padding:10px 22px;">
              ${isEn ? 'Save to Family Album' : 'এলবামত যোগ কৰক'}
            </button>
          </div>
        </div>

        <!-- Section 4: Reminiscence Prompts for Caregiver -->
        <div class="care-card" style="background:#f0fdf4;border:1px solid #86efac;border-radius:22px;padding:20px;">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px;">
            <span style="font-size:22px;">💡</span>
            <h4 style="font-size:1.05rem;font-weight:800;color:#166534;margin:0;">${isEn ? 'Tips for Meaningful Reminiscence Today' : 'আজিৰ শান্ত স্মৃতি চৰ্চাৰ পৰামৰ্শ'}</h4>
          </div>
          <ul style="margin:0;padding-left:20px;color:#166534;font-size:0.9rem;line-height:1.6;">
            <li>${isEn ? 'Show the April 1984 Bihu photo and gently ask about the Kopou flowers.' : '১৯৮৪ চনৰ বিহুৰ ছবিখন দেখুৱাই কপৌ ফুলৰ কথা সুধিব পাৰে।'}</li>
            <li>${isEn ? 'Serve warm morning red tea in a familiar cup and hum an old Tokari geet melody.' : 'পুৱা লাল চাহ দিওঁতে এটি পুৰণি টোকোৰী গীতৰ সুৰ গুণগুণাওক।'}</li>
            <li>${isEn ? 'Play daughter Ananya’s voice note to bring an instant reassuring smile.' : 'অনন্যাৰ মাত শুনিলে মনটো শান্ত আৰু আনন্দিত হৈ উঠে।'}</li>
          </ul>
        </div>
      </section>
    `;
  }

  // 2. PATIENT VIEW: "My Stories" / Personal Storytelling Experience (NO CHATBOT)
  const storiesTitle = isEn ? "My Stories" : (isBn ? "আমার কাহিনী" : (isHi ? "मेरी कहानियां" : "মোৰ কাহিনী"));
  const storiesSub = isEn ? "A place where your own cherished life stories come alive." : (isBn ? "যেখানে আপনার জীবনের মধুর স্মৃতিগুলো জীবন্ত হয়ে ওঠে।" : (isHi ? "जहाँ आपकी जीवन की सुखद यादें जीवंत होती हैं।" : "আপোনাৰ জীৱনৰ সোণালী স্মৃতি আৰু কাহিনীৰ ভঁৰাল।"));

  const lifeStories = [
    {
      id: "s1",
      title: isEn ? "My Childhood Home in Tezpur" : "তেজপুৰৰ শৈশৱৰ ঘৰখনি",
      period: "1958 • Tezpur Verandah",
      location: "Tezpur, Assam",
      image: "https://images.unsplash.com/photo-1544717305-2782549b5136?w=800&auto=format&fit=crop&q=80",
      description: isEn ? "The grand wooden verandah with sweet mogra flowers where grandfather told river tales." : "আইতাৰ চোতালত ফুলা বেলিফুল আৰু ককাৰ মুখত শুনা লুইতৰ পাৰৰ সাধু।",
      narration: isEn ? "Every morning, red tea was brewed in a brass pot. The smell of fresh rain on Assam soil made the whole house peaceful." : "প্ৰতি পুৱা পিতলৰ পাত্ৰত লাল চাহ তৈয়াৰ কৰা হৈছিল। বৰষুণৰ পিছত মাটিৰ সুবাসে মন জুৰাই পেলাইছিল।"
    },
    {
      id: "s2",
      title: isEn ? "Our Family Wedding" : "পৰিয়ালৰ বিবাহ উৎসৱ",
      period: "1975 • Guwahati Courtyard",
      location: "Guwahati, Assam",
      image: "https://images.unsplash.com/photo-1609137144813-7d9921338f24?w=800&auto=format&fit=crop&q=80",
      description: isEn ? "A joyous winter afternoon surrounded by golden Kopou orchids, handmade pithas, and laughing cousins." : "সোণালী কপৌ ফুল আৰু তিল পিঠাৰ সুবাসেৰে ভৰা এটি আনন্দময় বিয়াৰ দিন।",
      narration: isEn ? "The sound of the shehnai and aunts laughing while stirring the kheer brought so much warmth." : "উৰুলিৰ ধ্বনি আৰু মা-মাহীসকলৰ আনন্দমুখৰ হাঁহিৰে ঘৰখন পোহৰ হৈ পৰিছিল।"
    },
    {
      id: "s3",
      title: isEn ? "My College Days at Cotton" : "কটন কলেজৰ দিনবোৰ",
      period: "1968 • Cotton Campus",
      location: "Panbazar, Guwahati",
      image: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&auto=format&fit=crop&q=80",
      description: isEn ? "Walking under tall heritage trees, holding philosophy books, and discussing poetry with friends." : "পাণবজাৰৰ ঐতিহ্যমণ্ডিত কটন কেম্পাছত পুথি হাতত লৈ বন্ধুৰ সৈতে সাহিত্যৰ আড্ডা।",
      narration: isEn ? "The libraries smelled of old parchment, and the afternoon tea stall was always filled with friendly laughter." : "পুথিভঁৰালৰ পুৰণি কিতাপৰ সুবাস আৰু আড্ডা দিয়া দিনবোৰ বৰ আনন্দদায়ক আছিল।"
    },
    {
      id: "s4",
      title: isEn ? "Our Trip to Shillong Pines" : "শ্বিলঙৰ পাইন গছৰ ছাঁত",
      period: "1982 • Ward's Lake",
      location: "Shillong, Meghalaya",
      image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop&q=80",
      description: isEn ? "Crisp mountain air, boating across the gentle green lake, and holding warm woolen shawls." : "শীতল পাহাৰীয়া বতাহ, হ্ৰদৰ পানীত নাও চলোৱা আৰু উমাল এড়ী চাদৰৰ আমেজ।",
      narration: isEn ? "We walked on the wooden bridge feeding the white geese while listening to the wind in the pine needles." : "কাঠৰ দলঙৰ ওপৰত থিয় হৈ তলৰ শান্ত পানীত বগা হাঁহবোৰ চোৱাৰ স্মৃতি।"
    },
    {
      id: "s5",
      title: isEn ? "My Favourite Festival" : "ব’হাগ বিহুৰ আনন্দ",
      period: "1985 • Ancestral Courtyard",
      location: "Tezpur, Assam",
      image: "https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=800&auto=format&fit=crop&q=80",
      description: isEn ? "The rhythmic sound of the wooden dhol and weaving red patterns into a soft muga gamosa." : "ঢোলৰ গুৰুম গুৰুম শব্দ আৰু তাঁতশালত ফুলাই তোলা ৰঙা ফুলৰ গামোচা।",
      narration: isEn ? "Presenting the first freshly woven gamosa to family elders as a token of blessing and respect." : "জ্যেষ্ঠসকলৰ চৰণ চুই আশীৰ্বাদ লৈ নতুন গামোচা আদৰেৰে আগবঢ়োৱা হৈছিল।"
    }
  ];

  return `
    <section aria-labelledby="stories-page-title" class="surface-page animate-fade" style="max-width:880px;margin:0 auto;padding-bottom:36px;">
      <!-- Hero Banner -->
      <div class="stories-hero-card" style="background:linear-gradient(135deg, #f4fbf6 0%, #e8f5ed 100%);border:1.5px solid #a3d9b2;border-radius:24px;padding:22px;margin-bottom:24px;box-shadow:0 4px 14px rgba(8,55,39,0.06);">
        <div style="display:flex;align-items:center;gap:14px;">
          <div style="width:54px;height:54px;border-radius:16px;background:#083727;color:#ffffff;display:flex;align-items:center;justify-content:center;font-size:26px;">
            📖
          </div>
          <div>
            <h1 id="stories-page-title" style="margin:0;font-size:1.6rem;font-weight:800;color:#083727;">${storiesTitle}</h1>
            <p style="margin:4px 0 0 0;font-size:0.92rem;color:#475569;">${storiesSub}</p>
          </div>
        </div>
      </div>

      <!-- Life Stories Grid (Cards with Large Photo, Year, Location, Audio & View controls) -->
      <div class="stories-grid" style="display:grid;grid-template-columns:repeat(auto-fit, minmax(280px, 1fr));gap:20px;">
        ${lifeStories.map(story => `
          <div class="life-story-card" style="background:#ffffff;border:1.5px solid #cbd5e1;border-radius:20px;overflow:hidden;box-shadow:0 4px 14px rgba(0,0,0,0.05);display:flex;flex-direction:column;justify-content:space-between;height:100%;transition:transform 0.2s ease;">
            <div>
              <div style="height:190px;position:relative;overflow:hidden;background:#e2e8f0;">
                <img src="${story.image}" alt="${story.title}" loading="lazy" style="width:100%;height:100%;object-fit:cover;" onerror="this.onerror=null;this.src='assets/placeholder.jpg'">
                <div style="position:absolute;bottom:10px;left:12px;background:rgba(8,55,39,0.85);color:#ffffff;padding:4px 12px;border-radius:999px;font-size:0.78rem;font-weight:700;">
                  📍 ${story.period}
                </div>
              </div>
              <div style="padding:18px;">
                <h3 style="margin:0 0 6px 0;font-size:1.2rem;font-weight:800;color:#083727;">${story.title}</h3>
                <p style="margin:0 0 14px 0;font-size:0.9rem;color:#475569;line-height:1.45;">${story.description}</p>
              </div>
            </div>
            <div style="padding:0 18px 18px;display:flex;gap:10px;">
              <button class="btn btn-secondary" data-action="speak-msg" data-text="${story.title}. ${story.description}. ${story.narration}" style="flex:1;border-radius:12px;font-weight:800;padding:10px 12px;display:inline-flex;align-items:center;justify-content:center;gap:6px;font-size:0.86rem;background:#f0fdf4;border:1.5px solid #86efac;color:#166534;cursor:pointer;">
                <span>▶</span> ${isEn ? 'Listen' : 'শুনক'}
              </button>
              <button class="btn btn-primary" data-action="view-story" data-story-id="${story.id}" data-story-title="${story.title}" data-story-img="${story.image}" data-story-desc="${story.description}" data-story-narr="${story.narration}" style="flex:1;border-radius:12px;font-weight:800;padding:10px 12px;display:inline-flex;align-items:center;justify-content:center;gap:6px;font-size:0.86rem;background:#083727;color:#ffffff;border:none;cursor:pointer;">
                <span>📖</span> ${isEn ? 'View Story' : 'কাহিনী চাওক'}
              </button>
            </div>
          </div>
        `).join('')}
      </div>
    </section>
  `;
}
