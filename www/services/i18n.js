/**
 * SmritiSetu — Universal Full-App Localization Service (i18n.js)
 * -------------------------------------------------------------
 * Provides complete start-to-finish translations across all 6 supported dialects:
 *   - as-IN: অসমীয়া (Assamese)
 *   - bn-IN: বাংলা (Bengali)
 *   - en-IN: English
 *   - brx-IN: बर' (Bodo)
 *   - lus-IN: Mizo
 *   - kha-IN: Khasi
 *
 * Includes dynamic DOM tree translator (SmritiI18n.translateDom) to ensure
 * universal, seamless, single-language presentation across every surface.
 */
(function (global) {
  "use strict";

  var TRANSLATIONS = {
    // English
    "en-IN": {
      brand_title: "SmritiSetu",
      brand_sub: "Cognitive Wellness & Care",
      role_switcher: "Account & Profile",
      nav_frontpage: "Portal",
      nav_home: "Today",
      nav_games: "Games",
      nav_memories: "Memories",
      nav_care_elder: "Family Care",
      nav_care_family: "Care Circle",
      nav_care_asha: "Clinical Vitals",
      nav_progress_elder: "Progress",
      nav_progress_family: "Caregiver Digest",
      nav_progress_asha: "Clinical Report",
      nav_settings: "Settings",

      // Common UI & Navigation keys
      peacefulChoices: "Peaceful choices",
      memoryGame: "Memory game",
      talkCompanion: "Talk with Bulbuli",
      reminders: "Gentle check-ins",
      listenToday: "Listen to today",
      greetingMorning: "Good morning",
      greetingAfternoon: "Good afternoon",
      greetingEvening: "Good evening",
      cognitiveRhythm: "Cognitive rhythm",
      privateOffline: "Private & Offline",
      home: "Today",
      games: "Games",
      progress: "Progress",
      companion: "Companion",
      care: "Care",
      settings: "Settings",
      twilight: "Twilight",
      sound: "Sound",
      haptics: "Haptics",
      textSize: "Text size",
      language: "Language",
      deleteData: "Delete data",

      // Role-specific bottom navigation
      nav_home_elder: "Today",
      nav_games_elder: "Gentle Games",
      nav_memories_elder: "Memories",
      nav_care_overview: "Care Overview",
      nav_daily_checklist: "Daily Checklist",
      nav_family_memories: "Family Memories",
      nav_caregiver_insights: "Insights",
      nav_patient_roster: "Patient Roster",
      nav_clinical_assessment: "Clinical Assessment",
      nav_qr_scanner: "QR Scanner",
      nav_clinical_reports: "Reports",

      // Roles
      role_elder: "Elder",
      role_family: "Caregiver",
      role_asha: "ASHA Worker",

      // Header actions & status
      status_safe: "100% Offline Safe",
      sunset_soothe: "Sunset Soothe",
      listen_screen: "Listen to Screen Aloud",
      change_language: "Change Language",

      // Greetings & Hero
      greeting_morning: "Good Morning",
      greeting_afternoon: "Good Afternoon",
      greeting_evening: "Good Evening",
      badge_morning: "Morning",
      badge_afternoon: "Afternoon",
      badge_evening: "Evening",
      breeze_morning: "Pleasant morning with a gentle breeze across the Brahmaputra",
      breeze_afternoon: "Gentle afternoon warmth under the shade of Assam tea trees",
      breeze_evening: "Calming flute melodies as the twilight sets in",
      today_is: "Today is",
      listen_calm_summary: "Listen to Calm Summary",
      summary_sub: "Peaceful voice guidance for the day",
      talk_bulbuli: "Talk with Bulbuli",
      talk_bulbuli_sub: "Speak naturally in your mother tongue anytime",
      elder_companion_quote: "“Good morning! Wishing you a peaceful day. Would you like to play a gentle game or listen to loved ones?”",
      elder_name_default: "Grandmother",

      // Peaceful Choices (Elder UX)
      peaceful_choices_title: "Peaceful Choices",
      peaceful_choices_sub: "4 simple options",
      choice_game_title: "Play Gentle Game",
      choice_game_sub: "Calm and joyful memory exercise",
      choice_game_desc: "Enjoy regional cultural items, bird songs, and relaxing flute melodies.",
      choice_game_btn: "Start Gentle Game Now",
      choice_voices_title: "Family Voices & Album",
      choice_voices_sub: "Warm recordings from your loved ones",
      voice_note_ananya: "Voice Note from Ananya",
      voice_note_time: "Sent this morning • 42s",
      open_album_btn: "Open Family Album & Voices",
      choice_routine_title: "Daily Care Routine",
      choice_routine_sub: "Care Checklist",
      routine_tea: "Morning red tea taken",
      routine_water: "Drink a glass of clean water",
      routine_water_due: "Due soon at 11:30 AM",
      completed_check: "Completed ✓",
      done_btn: "Done",
      choice_companion_title: "Talk with Bulbuli",
      choice_companion_sub: "Friendly Companion",
      choice_companion_desc: "Share your thoughts, listen to village tales, or ask for a calming song.",
      start_conversation_btn: "Start Friendly Conversation",
      peace_banner_title: "Peace of Mind",
      peace_banner_text: "🌿 Everything is calm and safe. All health data is securely kept on your device. ASHA worker Mina Saikia is scheduled to visit tomorrow morning.",

      // Caregiver Dashboard
      cg_dashboard_title: "Family Caregiver Dashboard",
      cg_summary: "Care Summary",
      cg_household: "Household • Primary Caregiver: Pranab Barua (Son)",
      cg_sunset_btn: "Sunset Soothe",
      cg_checklist_title: "Daily Care & Medication Checklist",
      cg_sleep_title: "Sleep & Sundowning Tracker",
      cg_last_night_sleep: "Last Night Sleep",
      cg_sleep_stat: "7.5 hrs (Peaceful)",
      cg_sleep_sub: "✓ 1 brief awakening, restful deep sleep",
      cg_sundowning_risk: "Sundowning Risk",
      cg_sundowning_stat: "Low / Steady",
      cg_sundowning_sub: "🌅 Calmed with bansuri flute melodies",
      cg_whatsapp_title: "1-Click WhatsApp Family Digest",
      cg_whatsapp_sub: "Send instant updates to children & relatives about today's routine and wellness.",
      cg_whatsapp_btn: "Share on WhatsApp",
      cg_stability_title: "Cognitive Stability Trends",
      cg_stability_badge: "88% Steady",
      cg_stability_desc: "Decision-making speed in memory games is calm and steady (mean RT: 2.3s). Tea routine and cultural flower sorting completed successfully.",
      cg_view_insights_btn: "View Detailed Insights",
      cg_doctor_notes_title: "Doctor Consultation Notes & Care Journal",
      cg_doctor_quote_title: "Dr. B. K. Sharma (Neurologist, Tezpur):",
      cg_doctor_quote_text: "“Morning routine compliance is excellent. Continue relaxing bansuri melodies during twilight. Next review on Tuesday.”",
      cg_note_placeholder: "Write caregiver note for today...",
      cg_save_note_btn: "Save Note",

      // Nurse / ASHA Worker Clinical Dashboard
      asha_dashboard_title: "Clinical Field Tools",
      asha_phc_name: "Bihaguri PHC Sub-Centre",
      asha_worker_info: "ASHA Worker: Mina Saikia • Sonitpur District, Assam",
      asha_roster_title: "Patient Roster",
      asha_active_patients: "3 active patients",
      asha_patient_dharitri: "Dharitri Devi (72 yrs, Female • Tezpur)",
      asha_dharitri_status: "Status: 88% Steady • Last Visit: Yesterday • ABHA ID: 91-2024-8842-1092",
      asha_clinical_exam_btn: "Clinical Exam",
      asha_passport_btn: "Passport",
      asha_vitals_title: "Vital Signs Recording",
      asha_vital_bp: "Blood Pressure (BP)",
      asha_vital_spo2: "Oxygen (SpO2)",
      asha_vital_pulse: "Pulse Rate",
      asha_vital_glucose: "Blood Glucose",
      asha_record_vitals_btn: "Record Vitals",
      asha_moca_title: "Clinical Observation (MoCA/MMSE Aligned)",
      asha_moca_sub: "9-point supportive non-diagnostic cognitive screening.",
      asha_start_assessment_btn: "Start Assessment",
      asha_qr_title: "Zero-Net QR Health Passport",
      asha_qr_sub: "Offline mobile scanner for syncing records without internet.",
      asha_open_qr_btn: "Open QR Scanner",
      asha_abdm_title: "National Health Authority • ABDM / NDHM",
      asha_abdm_verified: "✓ Verified Citizen",
      asha_abdm_export_btn: "ABDM FHIR Clinical Export",

      // Modals
      account_modal_title: "Switch Account & Profile",
      active_profile_badge: "Active Profile",
      choose_account_title: "Choose User Account:",
      add_account_btn: "+ Add New Account",
      edit_profile_btn: "Edit Profile",
      logout_portal_btn: "Logout to Front Page",
      add_account_modal_title: "Add New Account",
      select_role_label: "Select Role *",
      full_name_label: "Full Name *",
      age_label: "Age",
      gender_label: "Gender",
      location_label: "Village / Town",
      language_label: "Regional Language",
      cancel_btn: "Cancel",
      create_account_btn: "Create Account",
      profile_edit_modal_title: "Edit Profile & Care Circle",
      save_changes_btn: "Save Changes",

      // Companion Chat & FAB
      companion_title: "Bulbuli AI",
      companion_greeting_morning: "Good morning! Wishing you a peaceful day. Have you had your morning tea?",
      companion_greeting_afternoon: "Good afternoon! Relax comfortably in the breeze while we chat.",
      companion_greeting_evening: "Good evening! Let us listen to some calming melodies as twilight arrives.",
      companion_chat_title: "Bulbuli AI Companion",
      companion_chat_sub: "Always here to talk, listen, and share memories",
      companion_send: "Send",
      companion_mic: "Speak",
      companion_placeholder: "Talk or write to Bulbuli...",
      companion_chip_story: "Tell me a folk story",
      companion_chip_weather: "How is today's weather?",
      companion_chip_tea: "Remind me about tea",
      companion_chip_song: "Sing a gentle song",

      // Games General
      game_next_level: "Play Next Level",
      game_next_stage: "Play Next Stage",
      game_replay: "Replay",
      game_journey: "Journey Path",
      game_home: "Home",
      game_level_complete: "Level Complete!",
      game_xp_earned: "XP Earned!",
      game_all_games: "All Games",
      game_journey_mode: "Journey Map",
      game_bird_call_btn: "Listen to Bird Call 🎵",
      feeding_tray_label: "Feeding Tray",
      feeding_tray_fed: "Fed the Bird! 🌾",
      shopping_task_title: "Shopping Task",
      game_basket_count: "in basket",
      game_proverb_prompt: "Complete the folk proverb:",
      game_exit_library: "Library",
      game_exit_home: "Home",

      // 9 Games Metadata
      game_1_title: "Memory Match",
      game_1_cat: "Visual Working Memory & Spatial Attention",
      game_1_desc: "Match authentic pairs of regional cultural items (Gamosa, Japi, Xorai, Dhol).",
      game_2_title: "Sequence Recall",
      game_2_cat: "Auditory Working Memory & Sequential Processing",
      game_2_desc: "Recall and reproduce melodic bansuri flute notes (Sa, Re, Ga, Ma, Pa, Dha, Ni).",
      game_3_title: "Object Naming",
      game_3_cat: "Visual-Verbal Semantic Naming & Language Access",
      game_3_desc: "Identify beloved regional cultural artifacts and everyday household items.",
      game_4_title: "Routine Recall",
      game_4_cat: "Executive Functioning & Daily Routine Sequencing",
      game_4_desc: "Arrange the calming steps of daily rituals like brewing traditional red tea.",
      game_5_title: "Music Memory",
      game_5_cat: "Long-Term Cultural Memory & Mood Elevation",
      game_5_desc: "Listen to famous folk phrases (Bihu, Tokari, Baul) and match the festive song.",
      game_6_title: "Weaver's Loom",
      game_6_cat: "Visuo-Motor Coordination & Pattern Synthesis",
      game_6_desc: "Weave authentic Assamese textile patterns on the traditional handloom (Taat Xaal).",
      game_7_title: "Bird Whisperer",
      game_7_cat: "Nature Attention & Auditory Recognition",
      game_7_desc: "Listen to regional North-Eastern bird calls (Bulbuli, Maina, Dauk, Hornbill) and feed them in the peaceful courtyard.",
      game_8_title: "Market Basket",
      game_8_cat: "Everyday Semantic Categorization & Calculation",
      game_8_desc: "Sort authentic vegetables like Lau, Bilahi, Bengena into the traditional cane basket.",
      game_9_title: "Folk Proverbs & Rhymes",
      game_9_cat: "Long-Term Reminiscence & Semantic Completion",
      game_9_desc: "Recall and complete beloved North-Eastern folk proverbs and traditional sayings."
    },

    // Assamese
    "as-IN": {
      brand_title: "স্মৃতিসেতু",
      brand_sub: "স্মৃতিসেতু • সংজ্ঞানীয় যত্ন",
      role_switcher: "একাউন্ট আৰু প্ৰফাইল",
      nav_frontpage: "প্ৰথম পৃষ্ঠা",
      nav_home: "আজিৰ কৰ্তব্য",
      nav_games: "মস্তিষ্কৰ খেল",
      nav_memories: "স্মৃতি ভঁৰাল",
      nav_care_elder: "পৰিয়ালৰ যোগাযোগ",
      nav_care_family: "যত্ন চক্ৰ",
      nav_care_asha: "স্বাস্থ্য নিৰীক্ষণ",
      nav_progress_elder: "স্মৃতি অগ্ৰগতি",
      nav_progress_family: "যত্ন সাৰাংশ",
      nav_progress_asha: "ক্লিনিক অগ্ৰগতি",
      nav_settings: "ব্যৱস্থাপনা",

      // Role-specific bottom navigation
      nav_home_elder: "আজিৰ দিন",
      nav_games_elder: "শান্ত খেল",
      nav_memories_elder: "স্মৃতি ভঁৰাল",
      nav_care_overview: "যত্ন সাৰাংশ",
      nav_daily_checklist: "দৈনিক তালিকা",
      nav_family_memories: "পৰিয়ালৰ স্মৃতি",
      nav_caregiver_insights: "জ্ঞান আৰু ধাৰা",
      nav_patient_roster: "ৰোগী তালিকা",
      nav_clinical_assessment: "ক্লিনিক নিৰীক্ষণ",
      nav_qr_scanner: "QR স্কেনাৰ",
      nav_clinical_reports: "প্ৰতিবেদন",

      // Roles
      role_elder: "জ্যেষ্ঠ",
      role_family: "যত্নকৰ্তা",
      role_asha: "আশা স্বাস্থ্যকৰ্মী",

      // Header actions & status
      status_safe: "১০০% অফলাইন সুৰক্ষিত",
      sunset_soothe: "গধূলি আৰাম",
      listen_screen: "পৃষ্ঠা শুনক",
      change_language: "ভাষা নিৰ্বাচন",

      // Greetings & Hero
      greeting_morning: "সুপ্ৰভাত",
      greeting_afternoon: "নমস্কাৰ",
      greeting_evening: "শুভ গধূলি",
      badge_morning: "ৰাতিপুৱা",
      badge_afternoon: "দুপৰীয়া",
      badge_evening: "গধূলি আৰাম",
      breeze_morning: "ব্ৰহ্মপুত্ৰৰ শীতল বতাহৰ সৈতে সুন্দৰ ৰাতিপুৱা",
      breeze_afternoon: "অসমৰ চাহ গছৰ ছাঁত শান্ত দুপৰীয়া",
      breeze_evening: "গধূলিৰ শান্তিময় বাঁহীৰ সুৰ আৰু শীতল পৰিৱেশ",
      today_is: "আজি",
      listen_calm_summary: "আজিৰ বাৰ্তা শুনক • Listen to Calm Summary",
      summary_sub: "মৰমৰ কণ্ঠত দিনটোৰ পৰিকল্পনা",
      talk_bulbuli: "কথা পাতক • Talk with Bulbuli",
      talk_bulbuli_sub: "নিজৰ ভাষাত যিকোনো সময়ত মাত দিয়ক",
      elder_companion_quote: "“সুপ্ৰভাত! বেলি ওলাইছে। আজি মনটো শান্ত কৰিবলৈ এটা সৰু স্মৃতি খেল খেলিব নে পৰিয়ালৰ মাত-কথা শুনিব?”",
      elder_name_default: "আইতা",

      // Peaceful Choices (Elder UX)
      peaceful_choices_title: "শান্তিপূৰ্ণ পছন্দসমূহ • Peaceful Choices",
      peaceful_choices_sub: "৪টা সৰল উপায়",
      choice_game_title: "মস্তিষ্কৰ শান্ত খেল • Play Gentle Game",
      choice_game_sub: "প্ৰশান্ত আৰু আনন্দদায়ক অভ্যাস",
      choice_game_desc: "চিনাকি অসমীয়া ঐতিহ্য সামগ্ৰী, চৰাইৰ মাত আৰু বাঁহীৰ সুৰৰ সৈতে আনন্দ লওক।",
      choice_game_btn: "আজিৰ খেল আৰম্ভ কৰক • Start Gentle Game Now",
      choice_voices_title: "পৰিয়াল আৰু স্মৃতি • Family Voices & Album",
      choice_voices_sub: "চেনেহৰ সন্তান আৰু আত্মীয়ৰ মাত",
      voice_note_ananya: "অনন্যাৰ কণ্ঠ বাৰ্তা • Voice note",
      voice_note_time: "পুৱা প্ৰেৰণ কৰা • ৪২ চেকেণ্ড",
      open_album_btn: "ফটো এলবাম চাওক • Open Family Album & Voices",
      choice_routine_title: "দৈনিক নিয়ম • Daily Care Routine",
      choice_routine_sub: "দৈনিক যত্ন তালিকা • Care Checklist",
      routine_tea: "ৰাতিপুৱাৰ লাল চাহ খাইছে (Morning Tea)",
      routine_water: "এক গিলাচ বিশুদ্ধ পানী খাওক (Drink Water)",
      routine_water_due: "দুপৰীয়া ১১:৩০ বজাত কৰণীয়",
      completed_check: "Completed ✓",
      done_btn: "Done",
      choice_companion_title: "বুলবুলিৰ সৈতে কথা পাতক • Talk with Bulbuli",
      choice_companion_sub: "দৈনিক মৰমৰ সংগী • Friendly Companion",
      choice_companion_desc: "মনৰ অনুভূতি জনাওক, পুৰণি গাঁৱৰ কাহিনী বা পৰম্পৰাগত ৰন্ধন প্ৰণালী আলোচনা কৰক।",
      start_conversation_btn: "কথা আৰম্ভ কৰক • Start Friendly Conversation",
      peace_banner_title: "মনৰ শান্তি • Peace of Mind",
      peace_banner_text: "🌿 সকলো শান্তিপূৰ্ণ। সকলো তথ্য ডিভাইচত সুৰক্ষিত সংৰক্ষিত আছে। আশা বাইদেউ মীনা শইকীয়া কালি পুৱা দেখা কৰিবলৈ আহিব।",

      // Caregiver Dashboard
      cg_dashboard_title: "পৰিয়ালৰ যত্নকৰ্তা • Family Caregiver Dashboard",
      cg_summary: "যত্ন সাৰাংশ",
      cg_household: "তেজপুৰ পৰিয়াল • প্ৰাথমিক যত্নকৰ্তা: প্ৰণৱ বৰুৱা (ল’ৰা)",
      cg_sunset_btn: "গধূলি আৰাম • Sunset Soothe",
      cg_checklist_title: "দৈনিক যত্ন আৰু ঔষধৰ নিয়ম • Checklist Adherence",
      cg_sleep_title: "নিদ্ৰা আৰু গধূলি স্থিতি • Sleep & Sundowning Tracker",
      cg_last_night_sleep: "ৰাতিৰ নিদ্ৰা • Last Night Sleep",
      cg_sleep_stat: "৭.৫ ঘণ্টা (শান্ত)",
      cg_sleep_sub: "✓ ১ বাৰ সাৰ পাইছিল, গভীৰ নিদ্ৰা",
      cg_sundowning_risk: "সান্ধ্যকালীন চঞ্চলতা • Sundowning Risk",
      cg_sundowning_stat: "নিম্ন / সুস্থিৰ",
      cg_sundowning_sub: "🌅 গধূলি বাঁহীৰ সুৰত শান্ত অৱস্থা",
      cg_whatsapp_title: "পৰিয়াললৈ ৱাটছএপ আপডেট • 1-Click WhatsApp Family Digest",
      cg_whatsapp_sub: "পৰিয়ালৰ সদস্যসকললৈ আজিৰ খেলা, স্বাস্থ্য আৰু ৰুটিনৰ খবৰ তৎক্ষণাৎ প্ৰেৰণ কৰক।",
      cg_whatsapp_btn: "ৱাটছএপত শ্বেয়াৰ কৰক",
      cg_stability_title: "মস্তিষ্কৰ স্থিৰতা আৰু প্ৰগতি • Cognitive Stability Trends",
      cg_stability_badge: "৮৮% সুস্থিৰ (Steady)",
      cg_stability_desc: "দৈনিক স্মৃতি খেলসমূহত সিদ্ধান্ত গ্ৰহণৰ গতি শান্ত আৰু সন্তোষজনক (গড় সময়: ২.৩ চেকেণ্ড)। চাহৰ ৰুটিন আৰু পৰম্পৰাগত ফুল বাছনি সুচাৰুৰূপে সম্পন্ন হৈছে।",
      cg_view_insights_btn: "সম্পূৰ্ণ জ্ঞান আৰু পৰিসংখ্যা চাওক • View Insights",
      cg_doctor_notes_title: "চিকিৎসক পৰামৰ্শ আৰু টোকা • Doctor Notes & Journal",
      cg_doctor_quote_title: "ডাঃ বি. কে. শৰ্মা (স্নায়ুৰোগ বিশেষজ্ঞ, তেজপুৰ):",
      cg_doctor_quote_text: "“ৰাতিপুৱাৰ নিয়মানুবৰ্তিতা বৰ ভাল। গধূলিৰ সময়ত বাঁহীৰ সুৰ বজোৱাটো অব্যাহত ৰাখক। পৰৱৰ্তী পৰীক্ষা অহা মঙলবাৰে।”",
      cg_note_placeholder: "যত্নকৰ্তাৰ আজিৰ টোকা লিখক...",
      cg_save_note_btn: "সংৰক্ষণ",

      // Nurse / ASHA Worker Clinical Dashboard
      asha_dashboard_title: "আশা আৰু স্বাস্থ্য সহায়িকা ক্লিনিক কাৰ্যসূচী • Clinical Field Tools",
      asha_phc_name: "বিহগুৰী প্ৰাথমিক স্বাস্থ্য উপ-কেন্দ্ৰ (Bihaguri PHC Sub-Centre)",
      asha_worker_info: "আশা স্বাস্থ্যকৰ্মী: মীনা শইকীয়া • সোণিতপুৰ জিলা, অসম",
      asha_roster_title: "পঞ্জীভুক্ত জ্যেষ্ঠ ৰোগী তালিকা • Patient Roster",
      asha_active_patients: "৩ গৰাকী সদস্য সক্ৰিয়",
      asha_patient_dharitri: "ধৰিত্ৰী দেৱী (Dharitri Devi) (৭২ বছৰ, মহিলা • তেজপুৰ)",
      asha_dharitri_status: "স্থিতি: ৮৮% সুস্থিৰ • শেষ পৰিদৰ্শন: কালি • ABHA ID: 91-2024-8842-1092",
      asha_clinical_exam_btn: "ক্লিনিক পৰীক্ষা",
      asha_passport_btn: "পাছপ’ৰ্ট",
      asha_vitals_title: "শারীৰিক মাপ সংৰক্ষণ • Vital Signs Recording",
      asha_vital_bp: "ৰক্তচাপ (BP)",
      asha_vital_spo2: "অক্সিজেন (SpO2)",
      asha_vital_pulse: "নাড়ীৰ স্পন্দন (Pulse)",
      asha_vital_glucose: "গ্লুক’জ (Glucose)",
      asha_record_vitals_btn: "ভাইটেল সংৰক্ষণ কৰক • Record Vitals",
      asha_moca_title: "ক্লিনিক নিৰীক্ষণ (MoCA/MMSE Aligned)",
      asha_moca_sub: "৯-পয়েন্ট অ-ৰোগনিৰ্ণয়কাৰী সহায়ক মানসিক আৰু স্থিতি পৰীক্ষা।",
      asha_start_assessment_btn: "মূল্যায়ন আৰম্ভ কৰক",
      asha_qr_title: "Zero-Net QR স্বাস্থ্য পাছপ’ৰ্ট",
      asha_qr_sub: "ইণ্টাৰনেট নোহোৱাকৈ মোবাইল স্কেন কৰি ৩০ দিনৰ তথ্য সংগ্ৰহ কৰক।",
      asha_open_qr_btn: "QR স্কেনাৰ খোলক",
      asha_abdm_title: "National Health Authority • ABDM / NDHM",
      asha_abdm_verified: "✓ Verified Citizen",
      asha_abdm_export_btn: "ABDM FHIR Clinical Export",

      // Modals
      account_modal_title: "একাউন্ট আৰু প্ৰফাইল সলনি • Switch Account",
      active_profile_badge: "বৰ্তমান সক্ৰিয় • Active Profile",
      choose_account_title: "একাউন্ট বাছক • Choose User Account:",
      add_account_btn: "+ নতুন একাউন্ট • Add New Account",
      edit_profile_btn: "প্ৰফাইল সম্পাদনা • Edit Profile",
      logout_portal_btn: "প্ৰস্থান আৰু প্ৰথম পৃষ্ঠা • Logout to Front Page",
      add_account_modal_title: "নতুন একাউন্ট যোগ কৰক • Add New Account",
      select_role_label: "ভূমিকা নিৰ্বাচন কৰক • Select Role *",
      full_name_label: "পূৰ্ণ নাম • Full Name *",
      age_label: "বয়স • Age",
      gender_label: "লিংগ • Gender",
      location_label: "বাসস্থান / গাঁও • Village / Town",
      language_label: "আঞ্চলিক ভাষা • Regional Language",
      cancel_btn: "বাতিল • Cancel",
      create_account_btn: "একাউন্ট সৃষ্টি কৰক • Create Account",
      profile_edit_modal_title: "প্ৰফাইল আৰু যত্ন চক্ৰ সম্পাদনা • Edit Profile",
      save_changes_btn: "সংৰক্ষণ কৰক • Save Changes",

      // Companion Chat & FAB
      companion_title: "বুলবুলি সংগী",
      companion_greeting_morning: "সুপ্ৰভাত! ৰাতিপুৱাৰ এঢোক গৰম লাল চাহ খাই লওকচোন। আজিৰ দিনটো অতি শান্ত হওক।",
      companion_greeting_afternoon: "নমস্কাৰ! দুপৰীয়া অলপ জিৰণি লৈ মৰমৰ পুৰণি স্মৃতিবোৰ স্মৰণ কৰোঁ আহক।",
      companion_greeting_evening: "শুভ গধূলি! লুইতৰ শীতল বতাহ আৰু মন জুৰোৱা বাঁহীৰ সুৰ শুনো আহক।",
      companion_chat_title: "বুলবুলি AI সহচৰী",
      companion_chat_sub: "আপোনাৰ মনৰ কথা শুনিবলৈ আৰু পুৰণি স্মৃতি স্মৰণ কৰিবলৈ সদায় সাজু",
      companion_send: "প্ৰেৰণ কৰক",
      companion_mic: "কওক",
      companion_placeholder: "বুলবুলিক কিবা কওক বা লিখক...",
      companion_chip_story: "মোক এটা সাধু কওক",
      companion_chip_weather: "আজিৰ বতৰ কেনেকুৱা?",
      companion_chip_tea: "গৰম লাল চাহ একাপ খাওঁ",
      companion_chip_song: "মন জুৰোৱা গীত এটা শুনো",

      // Games General
      game_next_level: "পৰৱৰ্তী স্তৰ খেলক",
      game_next_stage: "পৰৱৰ্তী স্তৰলৈ যাওক",
      game_replay: "পুনৰ খেলক",
      game_journey: "স্তৰৰ বাট",
      game_home: "ঘৰলৈ",
      game_level_complete: "স্তৰ সম্পূৰ্ণ!",
      game_xp_earned: "XP লাভ কৰিলে!",
      game_all_games: "সকলো খেল",
      game_journey_mode: "স্তৰৰ বাট",
      game_bird_call_btn: "চৰাইৰ মাত শুনক • Listen to Bird Call 🎵",
      feeding_tray_label: "দানাৰ পাত্ৰ • Tray",
      feeding_tray_fed: "দানা খুৱালে! 🌾",
      shopping_task_title: "বজাৰৰ ফৰ্দ • Shopping Task",
      game_basket_count: "জোলোঙাত",
      game_proverb_prompt: "ফকৰা যোজনা সম্পূৰ্ণ কৰক:",
      game_exit_library: "তালিকা",
      game_exit_home: "ঘৰলৈ",

      // 9 Games Metadata
      game_1_title: "চিত্ৰ জোৰা মিলন • Memory Match",
      game_1_cat: "Visual Working Memory & Spatial Attention",
      game_1_desc: "অসমীয়া চিনাকি ঐতিহ্য সামগ্ৰীৰ সঠিক জোৰা মিলাওক (গামোচা, জাপি, শৰাই, ঢোল)।",
      game_2_title: "সুৰৰ ক্ৰম ধাৰণ • Sequence Recall",
      game_2_cat: "Auditory Working Memory & Sequential Processing",
      game_2_desc: "বাঁহীৰ সুৰৰ সপ্ত স্বৰ (সা, ৰে, গা, মা, পা, ধা, নি) ক্ৰমানুসাৰে মনত ৰাখি বজাওক।",
      game_3_title: "সামগ্ৰী চিনাকি • Object Naming",
      game_3_cat: "Visual-Verbal Semantic Naming & Language Access",
      game_3_desc: "দৈনন্দিন আৰু পৰম্পৰাগত চিনাকি সামগ্ৰীসমূহ চাই নাম বাছক।",
      game_4_title: "দৈনিক নিয়ম সজোৱা • Routine Recall",
      game_4_cat: "Executive Functioning & Daily Routine Sequencing",
      game_4_desc: "ৰাতিপুৱাৰ লাল চাহ তৈয়াৰ কৰাৰ শান্ত পৰ্যায়সমূহ শুদ্ধ ক্ৰমত সজাওক।",
      game_5_title: "গীত আৰু সুৰ • Music Memory",
      game_5_cat: "Long-Term Cultural Memory & Mood Elevation",
      game_5_desc: "বিহু, টোকাৰী আৰু লোকগীতৰ চিনাকি কলি শুনি সঠিক গীতটো চিনাক্ত কৰক।",
      game_6_title: "তাঁত শালৰ নক্সা • Weaver's Loom",
      game_6_cat: "Visuo-Motor Coordination & Pattern Synthesis",
      game_6_desc: "অসমীয়া তাঁত শালত মৰমৰ পৰম্পৰাগত ফুলৰ নক্সা সাজি মন শান্ত কৰক।",
      game_7_title: "বুলবুলিৰ চৰাই • Bird Whisperer",
      game_7_cat: "Nature Attention & Auditory Recognition",
      game_7_desc: "অসমৰ মৰমৰ চৰাই চিনাক্ত কৰক আৰু চোতালত দানা খুৱাওক (বুলবুলি, মইনা, ডাউক, ধনেশ)।",
      game_8_title: "বজাৰৰ জোলোঙা • Market Basket",
      game_8_cat: "Everyday Semantic Categorization & Calculation",
      game_8_desc: "দৈনন্দিন শাক-পাচলি বাছক আৰু জোলোঙাত ভৰাওক (লাউ, বিলাহী, বেঙেনা, কোলপচলা)।",
      game_9_title: "ফকৰা যোজনা • Folk Rhymes & Proverbs",
      game_9_cat: "Long-Term Reminiscence & Semantic Completion",
      game_9_desc: "ডাকৰ বচন আৰু অসমীয়া ফকৰা যোজনাৰ সঠিক সমাপ্তি বাছক আৰু স্মৃতি সতেজ কৰক।"
    },

    // Bengali
    "bn-IN": {
      brand_title: "স্মৃতিসেতু",
      brand_sub: "স্মৃতিসেতু • মানসিক সুস্থতা",
      role_switcher: "অ্যাকাউন্ট ও প্রোফাইল",
      nav_frontpage: "প্রথম পাতা",
      nav_home: "আজকের যত্ন",
      nav_games: "মস্তিষ্কের খেলা",
      nav_memories: "স্মৃতি ভাণ্ডার",
      nav_care_elder: "পরিবারের সঙ্গ",
      nav_care_family: "সেবা বলয়",
      nav_care_asha: "স্বাস্থ্য পর্যবেক্ষণ",
      nav_progress_elder: "অগ্রগতি ও ছন্দ",
      nav_progress_family: "সাপ্তাহিক তথ্য",
      nav_progress_asha: "ক্লিনিক্যাল রিপোর্ট",
      nav_settings: "সেটিংস",

      // Role-specific bottom navigation
      nav_home_elder: "আজকের দিন",
      nav_games_elder: "শান্ত খেলা",
      nav_memories_elder: "স্মৃতি ভাণ্ডার",
      nav_care_overview: "যত্ন সারাংশ",
      nav_daily_checklist: "দৈনিক তালিকা",
      nav_family_memories: "পারিবারিক স্মৃতি",
      nav_caregiver_insights: "অন্তর্দৃষ্টি",
      nav_patient_roster: "রোগী তালিকা",
      nav_clinical_assessment: "ক্লিনিক্যাল মূল্যায়ন",
      nav_qr_scanner: "QR স্ক্যানার",
      nav_clinical_reports: "প্রতিবেদন",

      // Roles
      role_elder: "প্রবীণ",
      role_family: "সেবাদানকারী",
      role_asha: "আশা কর্মী",

      // Header actions & status
      status_safe: "১০০% অফলাইন সুরক্ষিত",
      sunset_soothe: "সন্ধ্যার আরাম",
      listen_screen: "পাতা শুনুন",
      change_language: "ভাষা নির্বাচন",

      // Greetings & Hero
      greeting_morning: "সুপ্রভাত",
      greeting_afternoon: "নমস্কার",
      greeting_evening: "শুভ সন্ধ্যা",
      badge_morning: "সকাল",
      badge_afternoon: "দুপুর",
      badge_evening: "সন্ধ্যার আরাম",
      breeze_morning: "ব্রহ্মপুত্রের মৃদু শীতল বাতাসে মনোরম সকাল",
      breeze_afternoon: "চা গাছের ছায়ায় শান্ত দুপুর",
      breeze_evening: "সন্ধ্যার শান্ত বাঁশির সুরে মনোরম পরিবেশ",
      today_is: "আজ",
      listen_calm_summary: "আজকের বার্তা শুনুন",
      summary_sub: "স্নেহমাখা কণ্ঠে সারাদিনের পরিকল্পনা",
      talk_bulbuli: "বুলবুলির সাথে কথা বলুন",
      talk_bulbuli_sub: "নিজের ভাষায় যেকোনো সময় কথা বলুন",
      elder_companion_quote: "“সুপ্রভাত! আজকের দিনটি শান্তিময় হোক। মন ভালো করতে একটি ছোট্ট খেলা খেলবেন নাকি পরিবারের মিষ্টি কথা শুনবেন?”",
      elder_name_default: "দিদিমা",

      // Peaceful Choices (Elder UX)
      peaceful_choices_title: "শান্তিপূর্ণ পছন্দসমূহ",
      peaceful_choices_sub: "৪টি সহজ পথ",
      choice_game_title: "শান্ত মস্তিষ্কের খেলা",
      choice_game_sub: "শান্ত ও আনন্দদায়ক অভ্যাস",
      choice_game_desc: "পরিচিত আঞ্চলিক ঐতিহ্য, পাখির ডাক ও বাঁশির সুরে আনন্দ উপভোগ করুন।",
      choice_game_btn: "আজকের খেলা শুরু করুন",
      choice_voices_title: "পরিবার ও স্মৃতি",
      choice_voices_sub: "স্নেহের সন্তান ও আত্মীয়দের কণ্ঠস্বর",
      voice_note_ananya: "অনন্যার কণ্ঠ বার্তা",
      voice_note_time: "সকালে পাঠানো • ৪২ সেকেন্ড",
      open_album_btn: "ফটো অ্যালবাম দেখুন",
      choice_routine_title: "দৈনিক নিয়ম",
      choice_routine_sub: "দৈনিক যত্ন তালিকা",
      routine_tea: "সকালের লাল চা খাওয়া হয়েছে (Morning Tea)",
      routine_water: "এক গ্লাস বিশুদ্ধ জল খান (Drink Water)",
      routine_water_due: "বেলা ১১:৩০ টায় করণীয়",
      completed_check: "সম্পন্ন ✓",
      done_btn: "সম্পন্ন",
      choice_companion_title: "বুলবুলির সাথে কথা বলুন",
      choice_companion_sub: "দৈনিক ভালোবাসার সঙ্গী",
      choice_companion_desc: "মনের কথা বলুন, পুরনো স্মৃতি স্মরণ করুন বা মিষ্টি গান শুনুন।",
      start_conversation_btn: "কথা শুরু করুন",
      peace_banner_title: "মনের শান্তি",
      peace_banner_text: "🌿 সবকিছু শান্ত ও সুরক্ষিত। সমস্ত স্বাস্থ্য তথ্য ডিভাইসে সংরক্ষিত। আশা কর্মী মীনা সাইকীয়া আগামীকাল সকালে দেখা করতে আসবেন।",

      // Caregiver Dashboard
      cg_dashboard_title: "পারিবারিক সেবাদানকারী ড্যাশবোর্ড",
      cg_summary: "যত্ন সারাংশ",
      cg_household: "পরিবার • প্রধান সেবাদানকারী: প্রণব বরুয়া (ছেলে)",
      cg_sunset_btn: "সন্ধ্যার আরাম",
      cg_checklist_title: "দৈনিক যত্ন ও ওষুধের নিয়ম",
      cg_sleep_title: "ঘুম ও সন্ধ্যার ট্র্যাকার",
      cg_last_night_sleep: "গত রাতের ঘুম",
      cg_sleep_stat: "৭.৫ ঘণ্টা (শান্তিময়)",
      cg_sleep_sub: "✓ ১ বার জেগেছিলেন, গভীর ঘুম",
      cg_sundowning_risk: "সন্ধ্যার চঞ্চলতার ঝুঁকি",
      cg_sundowning_stat: "কম / স্থিতিশীল",
      cg_sundowning_sub: "🌅 সন্ধ্যায় বাঁশির সুরে শান্ত অবস্থা",
      cg_whatsapp_title: "পরিবারে হোয়াটসঅ্যাপ আপডেট",
      cg_whatsapp_sub: "পরিবারের সকলকে আজকের খেলা ও স্বাস্থ্যের খবর সাথে সাথে পাঠান।",
      cg_whatsapp_btn: "হোয়াটসঅ্যাপে শেয়ার করুন",
      cg_stability_title: "মানসিক স্থিতিশীলতা ও অগ্রগতি",
      cg_stability_badge: "৮৮% স্থিতিশীল",
      cg_stability_desc: "দৈনিক স্মৃতি খেলায় সিদ্ধান্ত নেওয়ার গতি শান্ত ও সন্তোষজনক (গড় সময়: ২.৩ সেকেন্ড)। চায়ের রুটিন সুন্দরভাবে সম্পন্ন হয়েছে।",
      cg_view_insights_btn: "সম্পূর্ণ তথ্য ও অন্তর্দৃষ্টি দেখুন",
      cg_doctor_notes_title: "চিকিৎসকের পরামর্শ ও নোট",
      cg_doctor_quote_title: "ডাঃ বি. কে. শর্মা (স্নায়ুরোগ বিশেষজ্ঞ, তেজপুর):",
      cg_doctor_quote_text: "“সকালের নিয়মানুবর্তিতা খুব ভালো। সন্ধ্যায় বাঁশির সুর শোনানো অব্যাহত রাখুন। পরবর্তী পরীক্ষা আগামী মঙ্গলবার।”",
      cg_note_placeholder: "সেবাদানকারীর আজকের নোট লিখুন...",
      cg_save_note_btn: "সংরক্ষণ",

      // Nurse / ASHA Worker Clinical Dashboard
      asha_dashboard_title: "ক্লিনিক্যাল ফিল্ড টুলস",
      asha_phc_name: "বিহগুড়ী প্রাথমিক স্বাস্থ্য উপ-কেন্দ্র",
      asha_worker_info: "আশা কর্মী: মীনা সাইকীয়া • সোনিতপুর জেলা, আসাম",
      asha_roster_title: "নিবন্ধিত প্রবীণ রোগী তালিকা",
      asha_active_patients: "৩ জন সদস্য সক্রিয়",
      asha_patient_dharitri: "ধরিত্রী দেবী (৭২ বছর, মহিলা • তেজপুর)",
      asha_dharitri_status: "স্থিতি: ৮৮% স্থিতিশীল • শেষ পরিদর্শন: গতকাল • ABHA ID: 91-2024-8842-1092",
      asha_clinical_exam_btn: "ক্লিনিক্যাল পরীক্ষা",
      asha_passport_btn: "পাসপোর্ট",
      asha_vitals_title: "শারীরিক মাপ সংরক্ষণ",
      asha_vital_bp: "রক্তচাপ (BP)",
      asha_vital_spo2: "অক্সিজেন (SpO2)",
      asha_vital_pulse: "নাড়ীর স্পন্দন",
      asha_vital_glucose: "গ্লুকোজ",
      asha_record_vitals_btn: "ভাইটাল সংরক্ষণ করুন",
      asha_moca_title: "ক্লিনিক্যাল মূল্যায়ন (MoCA/MMSE Aligned)",
      asha_moca_sub: "৯-পয়েন্ট সহায়ক অ-রোগনির্ণয়কারী মানসিক স্ক্রিনিং।",
      asha_start_assessment_btn: "মূল্যায়ন শুরু করুন",
      asha_qr_title: "জিরো-নেট QR স্বাস্থ্য পাসপোর্ট",
      asha_qr_sub: "ইন্টারনেট ছাড়াই মোবাইল স্ক্যান করে ৩০ দিনের তথ্য সংগ্রহ করুন।",
      asha_open_qr_btn: "QR স্ক্যানার খুলুন",
      asha_abdm_title: "ন্যাশনাল হেলথ অথরিটি • ABDM / NDHM",
      asha_abdm_verified: "✓ যাচাইকৃত নাগরিক",
      asha_abdm_export_btn: "ABDM FHIR Clinical Export",

      // Modals
      account_modal_title: "অ্যাকাউন্ট ও প্রোফাইল পরিবর্তন",
      active_profile_badge: "বর্তমান সক্রিয় প্রোফাইল",
      choose_account_title: "অ্যাকাউন্ট বেছে নিন:",
      add_account_btn: "+ নতুন অ্যাকাউন্ট যোগ করুন",
      edit_profile_btn: "প্রোফাইল সম্পাদনা",
      logout_portal_btn: "প্রস্থান ও প্রথম পাতা",
      add_account_modal_title: "নতুন অ্যাকাউন্ট যোগ করুন",
      select_role_label: "ভূমিকা নির্বাচন করুন *",
      full_name_label: "পূর্ণ নাম *",
      age_label: "বয়স",
      gender_label: "লিঙ্গ",
      location_label: "বাসস্থান / গ্রাম",
      language_label: "আঞ্চলিক ভাষা",
      cancel_btn: "বাতিল",
      create_account_btn: "অ্যাকাউন্ট তৈরি করুন",
      profile_edit_modal_title: "প্রোফাইল ও সেবা বলয় সম্পাদনা",
      save_changes_btn: "সংরক্ষণ করুন",

      // Companion Chat & FAB
      companion_title: "বুলবুলি সঙ্গী",
      companion_greeting_morning: "সুপ্রভাত! সকালের এক কাপ গরম চা খেয়েছেন তো? আজকের দিনটি শান্তিময় হোক।",
      companion_greeting_afternoon: "নমস্কার! দুপুরে একটু বিশ্রাম নিয়ে আসুন পুরনো স্মৃতির গল্প করি।",
      companion_greeting_evening: "শুভ সন্ধ্যা! শান্ত বাঁশির সুর শুনতে শুনতে সন্ধ্যার বাতাস উপভোগ করুন।",
      companion_chat_title: "বুলবুলি AI সঙ্গী",
      companion_chat_sub: "আপনার মনের কথা শুনতে ও স্মৃতি শেয়ার করতে প্রস্তুত",
      companion_send: "পাঠান",
      companion_mic: "বলুন",
      companion_placeholder: "বুলবুলির সাথে কথা বলুন...",
      companion_chip_story: "একটি সুন্দর গল্প বলুন",
      companion_chip_weather: "আজকের আবহাওয়া কেমন?",
      companion_chip_tea: "গরম এক কাপ চা খাই",
      companion_chip_song: "একটি মিষ্টি গান শুনব",

      // Games General
      game_next_level: "পরবর্তী স্তর খেলুন",
      game_next_stage: "পরবর্তী স্তরে যান",
      game_replay: "আবার খেলুন",
      game_journey: "অভিযাত্রা পথ",
      game_home: "হোম",
      game_level_complete: "স্তর সম্পন্ন!",
      game_xp_earned: "XP অর্জিত!",
      game_all_games: "সব খেলা",
      game_journey_mode: "অভিযাত্রা পথ",
      game_bird_call_btn: "পাখির ডাক শুনুন 🎵",
      feeding_tray_label: "দানার পাত্র",
      feeding_tray_fed: "দানা খাওয়ানো হলো! 🌾",
      shopping_task_title: "বাজারের তালিকা",
      game_basket_count: "ঝুড়িতে",
      game_proverb_prompt: "প্রবাদ সম্পন্ন করুন:",
      game_exit_library: "তালিকা",
      game_exit_home: "হোম",

      // 9 Games Metadata
      game_1_title: "ছবি মেলানো • Memory Match",
      game_1_cat: "Visual Working Memory & Spatial Attention",
      game_1_desc: "পরিচিত আঞ্চলিক ঐতিহ্যবাহী সামগ্রী মেলান (গামছা, জাপি, সরাই, ঢোল)।",
      game_2_title: "সুরের ক্রম মনে রাখা • Sequence Recall",
      game_2_cat: "Auditory Working Memory & Sequential Processing",
      game_2_desc: "বাঁশির সপ্ত সুরের ক্রম (সা, রে, গা, মা, পা, ধা, নি) মনে রেখে বাজান।",
      game_3_title: "জিনিস চেনা • Object Naming",
      game_3_cat: "Visual-Verbal Semantic Naming & Language Access",
      game_3_desc: "নিত্যদিনের পরিচিত গৃহস্থালী সামগ্রী দেখে সঠিক নাম নির্বাচন করুন।",
      game_4_title: "দৈনিক নিয়ম সাজানো • Routine Recall",
      game_4_cat: "Executive Functioning & Daily Routine Sequencing",
      game_4_desc: "সকালের লাল চা তৈরির শান্ত ধাপগুলো ক্রমানুসারে সাজান।",
      game_5_title: "গান ও সুর • Music Memory",
      game_5_cat: "Long-Term Cultural Memory & Mood Elevation",
      game_5_desc: "বিহু ও লোকগীতি শুনে সঠিক গানটি চিনুন।",
      game_6_title: "তাঁতের নকশা • Weaver's Loom",
      game_6_cat: "Visuo-Motor Coordination & Pattern Synthesis",
      game_6_desc: "ঐতিহ্যবাহী তাঁতে সুন্দর নকশা বুনে মন শান্ত করুন।",
      game_7_title: "বুলবুলির পাখি • Bird Whisperer",
      game_7_cat: "Nature Attention & Auditory Recognition",
      game_7_desc: "আঞ্চলিক মিষ্টি পাখির ডাক শুনুন এবং উঠোনে দানা খাওয়ান (বুলবুলি, ময়না, ডাহুক, ধনেশ)।",
      game_8_title: "বাজারের থলে • Market Basket",
      game_8_cat: "Everyday Semantic Categorization & Calculation",
      game_8_desc: "দৈনন্দিন শাকসবজি বেছে ঐতিহ্যবাহী বেতের ঝুড়িতে ভরুন (লাউ, টমেটো, বেগুন)।",
      game_9_title: "প্রবাদ ও ছড়া • Folk Proverbs",
      game_9_cat: "Long-Term Reminiscence & Semantic Completion",
      game_9_desc: "ঐতিহ্যবাহী প্রবাদ ও ডাকের বচন সম্পূর্ণ করে মনের স্মৃতি সতেজ রাখুন।"
    },

    // Bodo
    "brx-IN": {
      brand_title: "गोसोखांसेतु",
      brand_sub: "गोसोखांसेतु • मेमोरि जथोन",
      role_switcher: "एकाउन्ट आरो प्रफाइल",
      nav_frontpage: "सिगांनि बिलाइ",
      nav_home: "दिनैनि हाबा",
      nav_games: "मेमोरी गेलेनाय",
      nav_memories: "गोसोखांथि",
      nav_care_elder: "नखरनि अननाय",
      nav_care_family: "जथोन हान्जा",
      nav_care_asha: "साहाइनाय",
      nav_progress_elder: "थाखो साबसिन",
      nav_progress_family: "दाननि खौरां",
      nav_progress_asha: "साहाइ रिपर्ट",
      nav_settings: "सेटिंफोर",

      // Role-specific bottom navigation
      nav_home_elder: "दिनैनि साना",
      nav_games_elder: "गोजोन गेलेनाय",
      nav_memories_elder: "गोसोखांथि",
      nav_care_overview: "जथोन खौरां",
      nav_daily_checklist: "दिनैनि फारिलाइ",
      nav_family_memories: "नखरनि गोसोखांथि",
      nav_caregiver_insights: "थाखो ज्ञान",
      nav_patient_roster: "साहाइग्रा फारिलाइ",
      nav_clinical_assessment: "नायबिजिरनाय",
      nav_qr_scanner: "QR स्क्यानार",
      nav_clinical_reports: "रिपर्ट",

      // Roles
      role_elder: "गोजौ मानसि",
      role_family: "जथोनगिरि",
      role_asha: "आशा मानसि",

      // Header actions & status
      status_safe: "१००% अफलाइन रैखाथि",
      sunset_soothe: "बेलासिनि गोजोनथि",
      listen_screen: "बिलाइ खोनासं",
      change_language: "राव सायख'",

      // Greetings & Hero
      greeting_morning: "मोजां फुंफिन",
      greeting_afternoon: "मोजां बेलासिन",
      greeting_evening: "मोजां सानाव",
      badge_morning: "फुं",
      badge_afternoon: "बेलासिन",
      badge_evening: "सान",
      breeze_morning: "मोजां फुंनि बारहावा",
      breeze_afternoon: "साहा बारिनि सिङाव गोजोन बेलासिन",
      breeze_evening: "सिफुंनि रिंखांनायजों गोजोन सान",
      today_is: "दिनै",
      listen_calm_summary: "दिनैनि खौरां खोनासं",
      summary_sub: "दिनैनि थांखि",
      talk_bulbuli: "बुलबुलिजों रायज्लाय",
      talk_bulbuli_sub: "गावनि रावावनो बुं",
      elder_companion_quote: "“मोजां फुंफिन! दिनैनि साना गोजोनथों। मेमोरी गेलेनाय गेलेगोन ना नखरनि खोथा खोनासंगोन?”",
      elder_name_default: "आबै",

      // Peaceful Choices (Elder UX)
      peaceful_choices_title: "गोजोन सायख'नाय",
      peaceful_choices_sub: "४ था लामा",
      choice_game_title: "गोजोन गेलेनाय",
      choice_game_sub: "गोजोन आरो रंजानाय सोलोंथाय",
      choice_game_desc: "दाउनि गाबनाय आरो सिफुंनि रिंखांनायजों रंजा।",
      choice_game_btn: "दिनैनि गेलेनाय जागाय",
      choice_voices_title: "नखर आरो गोसोखांथि",
      choice_voices_sub: "अनजालु नखरनि राव",
      voice_note_ananya: "अनन्यानि राव",
      voice_note_time: "फुंआव हरनाय • ४२ सेकेन्ड",
      open_album_btn: "फोटो एलबाम नाय",
      choice_routine_title: "दिनैनि नेम",
      choice_routine_sub: "दिनैनि जथोन फारिलाइ",
      routine_tea: "फुंनि साहा लोंबाय",
      routine_water: "गांसे दै लों",
      routine_water_due: "बेलासिन ११:३० आव",
      completed_check: "जोबबाय ✓",
      done_btn: "जोबबाय",
      choice_companion_title: "बुलबुलिजों रायज्लाय",
      choice_companion_sub: "दिनैनि अनजालु लोगो",
      choice_companion_desc: "गोसोनि खोथा बुं, गामिनि खाहानि रायज्लाय।",
      start_conversation_btn: "रायज्लायनो जागाय",
      peace_banner_title: "गोसोनि गोजोनथि",
      peace_banner_text: "🌿 गासैबो गोजोन आरो रैखाथि गोनां। आशा मानसि मिना सायकिया गाबोन फुंआव फैगोन।",

      // Caregiver Dashboard
      cg_dashboard_title: "जथोनगिरि फारिलाइ",
      cg_summary: "जथोन खौरां",
      cg_household: "नखर • जथोनगिरि: प्रणब बरुवा",
      cg_sunset_btn: "बेलासिनि गोजोनथि",
      cg_checklist_title: "दिनैनि जथोन फारिलाइ",
      cg_sleep_title: "सिमसिम आरो बेलासिनि खौरां",
      cg_last_night_sleep: "हरनि सिमसिम",
      cg_sleep_stat: "७.५ घन्टा (गोजोन)",
      cg_sleep_sub: "✓ १ खेब गोसोखां, गोजोन सिमसिम",
      cg_sundowning_risk: "बेलासिनि खौरां",
      cg_sundowning_stat: "खम / गोजोन",
      cg_sundowning_sub: "🌅 सिफुंनि रिंखांनायजों गोजोन",
      cg_whatsapp_title: "नखरनो हवातसएप खौरां",
      cg_whatsapp_sub: "नखरनि मानसिफोरनो दिनैनि खौरां हर।",
      cg_whatsapp_btn: "हवातसएपाव हर",
      cg_stability_title: "मेमोरिनि गोजोनथि आरो थाखो",
      cg_stability_badge: "८८% गोजोन",
      cg_stability_desc: "मेमोरी गेलेनायाव साननायनि गोख्रैथि गोजोन (२.३ सेकेन्ड)। साहा लोंनाय जोबबाय।",
      cg_view_insights_btn: "गासै खौरां नाय",
      cg_doctor_notes_title: "डाकथोरनि बुंनाय आरो नोट",
      cg_doctor_quote_title: "डा. बि. के. शर्मा (तेजपुर):",
      cg_doctor_quote_text: "“फुंनि नेमखान्थिया मोजां। बेलासिनि सिफुंनि रिंखांनाय जारी लाखि।”",
      cg_note_placeholder: "दिनैनि नोट लिर...",
      cg_save_note_btn: "दोनथुम",

      // Nurse / ASHA Worker Clinical Dashboard
      asha_dashboard_title: "आशा साहाइ बिथांखि",
      asha_phc_name: "बिहगुरी साहाइ थावनि",
      asha_worker_info: "आशा मानसि: मिना सायकिया • असम",
      asha_roster_title: "साहाइग्रा फारिलाइ",
      asha_active_patients: "३ मानसि दं",
      asha_patient_dharitri: "धरित्री देवि (७२ बोसोर, हिनजाव)",
      asha_dharitri_status: "थाखो: ८८% मोजां • मियाँ नायदों",
      asha_clinical_exam_btn: "नायबिजिरनाय",
      asha_passport_btn: "पासपर्ट",
      asha_vitals_title: "बेहाब नायाइ दोनथुम",
      asha_vital_bp: "थिथार (BP)",
      asha_vital_spo2: "अक्सिजेन (SpO2)",
      asha_vital_pulse: "खन्थाइ (Pulse)",
      asha_vital_glucose: "ग्लुकोज",
      asha_record_vitals_btn: "दोनथुम",
      asha_moca_title: "नायबिजिरनाय (MoCA/MMSE)",
      asha_moca_sub: "९-पइन्ट नायबिजिरनाय।",
      asha_start_assessment_btn: "जागाय",
      asha_qr_title: "QR पासपर्ट",
      asha_qr_sub: "इन्तारनेत गैयाब्लबो नायनो हायो।",
      asha_open_qr_btn: "QR स्क्यानार खेव",
      asha_abdm_title: "National Health Authority • ABDM",
      asha_abdm_verified: "✓ मोजां मानसि",
      asha_abdm_export_btn: "ABDM FHIR Clinical Export",

      // Modals
      account_modal_title: "एकाउन्ट आरो प्रफाइल सोलाय",
      active_profile_badge: "थाखो प्रफाइल",
      choose_account_title: "एकाउन्ट सायख':",
      add_account_btn: "+ गोदान एकाउन्ट",
      edit_profile_btn: "प्रफाइल सोलाय",
      logout_portal_btn: "सिगांनि बिलाइयाव थां",
      add_account_modal_title: "गोदान एकाउन्ट सोदेर",
      select_role_label: "बिबान सायख' *",
      full_name_label: "गासै मुं *",
      age_label: "बैसो",
      gender_label: "लिंग",
      location_label: "गामी / सहर",
      language_label: "आঞ্চলিক राव",
      cancel_btn: "दानगार",
      create_account_btn: "एकाउन्ट बानाय",
      profile_edit_modal_title: "प्रफाइल सोलाय",
      save_changes_btn: "दोनथुम",

      // Companion Chat & FAB
      companion_title: "बुलबुलि लोगो",
      companion_greeting_morning: "मोजां फुंफिन! नोंथाङा साहा लोंबायना? दिनैनि साना गोजोनथों।",
      companion_greeting_afternoon: "मोजां बेलासिन! अखाफोर नुनानै गोजोन मोनदो।",
      companion_greeting_evening: "मोजां सानाव! सिफुंनि रिंखांनाय खोनासं दिनै।",
      companion_chat_title: "बुलबुलि AI लोगो",
      companion_chat_sub: "सोंनो आरो रायज्लायनो थाखाय जेब्लाबो थियारि",
      companion_send: "थाय",
      companion_mic: "बुं",
      companion_placeholder: "बुलबुलिनो बुं...",
      companion_chip_story: "खन्थाइ बा खाहानि बुं",
      companion_chip_weather: "दिनै बारहावा माबोरै?",
      companion_chip_tea: "गुदुं साहा लोंनो",
      companion_chip_song: "सिफुंनि मेथाय खोनासं",

      // Games General
      game_next_level: "गांसे थाखो गेले",
      game_next_stage: "गांसे थाखोयाव थां",
      game_replay: "फिन गेले",
      game_journey: "लामा",
      game_home: "न'",
      game_level_complete: "थाखो जोबबाय!",
      game_xp_earned: "XP मोनबाय!",
      game_all_games: "गासै गेलेनाय",
      game_journey_mode: "लामा",
      game_bird_call_btn: "दाउनि गाबनाय खोनासं 🎵",
      feeding_tray_label: "जाग्रा थाला",
      feeding_tray_fed: "जाग्रा होबाय! 🌾",
      shopping_task_title: "हाथाइनि सिला",
      game_basket_count: "सिलायाव",
      game_proverb_prompt: "बाथ्रा फोजोब:",
      game_exit_library: "फारिलाइ",
      game_exit_home: "न'",

      // 9 Games Metadata
      game_1_title: "फाव मिलायनाय • Memory Match",
      game_1_cat: "Visual Working Memory & Spatial Attention",
      game_1_desc: "गावनि गामिनि जिराद मिलाय।",
      game_2_title: "सिफुंनि फारिलाइ • Sequence Recall",
      game_2_cat: "Auditory Working Memory & Sequential Processing",
      game_2_desc: "सिफुंनि सुफिं गोसोआव लाखिना दाम।",
      game_3_title: "मुं सायख'नाय • Object Naming",
      game_3_cat: "Visual-Verbal Semantic Naming & Language Access",
      game_3_desc: "जिराद नुनानै मुं सायख'।",
      game_4_title: "दिनैनि नेम • Routine Recall",
      game_4_cat: "Executive Functioning & Daily Routine Sequencing",
      game_4_desc: "साहा लोंनायनि नेमखौ फारि फारि दोन।",
      game_5_title: "मेथाय आरो सुफिं • Music Memory",
      game_5_cat: "Long-Term Cultural Memory & Mood Elevation",
      game_5_desc: "मेथाय खोनासं आरो सायख'।",
      game_6_title: "दामनाय महर • Weaver's Loom",
      game_6_cat: "Visuo-Motor Coordination & Pattern Synthesis",
      game_6_desc: "गावनि सालियाव बिबार दाम।",
      game_7_title: "दाउस्रि दाउ • Bird Whisperer",
      game_7_cat: "Nature Attention & Auditory Recognition",
      game_7_desc: "दाउनि गाबनाय खोनासं आरो जाग्रा हो (बुलबुलि, मयना, दाउक, धनेश)।",
      game_8_title: "हाथाइनि सिला • Market Basket",
      game_8_cat: "Everyday Semantic Categorization & Calculation",
      game_8_desc: "हाथाइनि बेगर सिलायाव दोन (लाव, बिलाहि, फामगन)।",
      game_9_title: "फाथा बाथ्रा • Folk Proverbs",
      game_9_cat: "Long-Term Reminiscence & Semantic Completion",
      game_9_desc: "गोजाम बाथ्रा फोजोब आरो गोसोखां।"
    },

    // Mizo
    "lus-IN": {
      brand_title: "HriatnaLeihlawn",
      brand_sub: "HriatnaLeihlawn • Rilru Hriselna",
      role_switcher: "Account leh Profile",
      nav_frontpage: "Hma Hruaitu",
      nav_home: "Vawiin",
      nav_games: "Infiamna",
      nav_memories: "Hriatrengna",
      nav_care_elder: "Chhungkua",
      nav_care_family: "Enkawltu",
      nav_care_asha: "Hriselna",
      nav_progress_elder: "Hmasawnna",
      nav_progress_family: "Enkawltu Chanchin",
      nav_progress_asha: "Damdawi Report",
      nav_settings: "Siamthatna",

      // Role-specific bottom navigation
      nav_home_elder: "Vawiin Ni",
      nav_games_elder: "Infiamna Dam",
      nav_memories_elder: "Hriatrengna",
      nav_care_overview: "Enkawl Dan",
      nav_daily_checklist: "Tih Turte",
      nav_family_memories: "Chhungkaw Hriatrengna",
      nav_caregiver_insights: "Hriatzauna",
      nav_patient_roster: "Daminte Hming",
      nav_clinical_assessment: "Endikna",
      nav_qr_scanner: "QR Scanner",
      nav_clinical_reports: "Report-te",

      // Roles
      role_elder: "Pitar/Pute",
      role_family: "Enkawltu",
      role_asha: "ASHA Thawktu",

      // Header actions & status
      status_safe: "100% Offline Him",
      sunset_soothe: "Tlai Hahdamna",
      listen_screen: "Chhiar ri ngaithla rawh",
      change_language: "Tawng thlak rawh",

      // Greetings & Hero
      greeting_morning: "Tukchibai",
      greeting_afternoon: "Chhunchibai",
      greeting_evening: "Tlaichibai",
      badge_morning: "Zing",
      badge_afternoon: "Chhun",
      badge_evening: "Tlai",
      breeze_morning: "Brahmaputra thlifim nena zing nuam tak",
      breeze_afternoon: "Thingpui huan hlim hnuaia chhun nuam tak",
      breeze_evening: "Tlai lam boruak thlifim leh besli ri mawi",
      today_is: "Vawiin chu",
      listen_calm_summary: "Chanchin ngaihthlakna",
      summary_sub: "Ni tana kaihhruaina dam tak",
      talk_bulbuli: "Bulbuli be rawh",
      talk_bulbuli_sub: "Mahni tawng ngeiin engtikah pawh be rawh",
      elder_companion_quote: "“Tukchibai! Vawiin chu hahdam takin hmang la, infiamna nge chhungte aw ngaihthlak i duh?”",
      elder_name_default: "Pi/Pu",

      // Peaceful Choices (Elder UX)
      peaceful_choices_title: "Thlan tur hahdam thlak",
      peaceful_choices_sub: "Kawng awlsam 4",
      choice_game_title: "Infiamna Dam",
      choice_game_sub: "Hahdam thlak leh hlimawm",
      choice_game_desc: "Sava hram leh besli ri mawi nena intihhlimna.",
      choice_game_btn: "Khel tan nghal rawh",
      choice_voices_title: "Chhungkua leh Hriatrengna",
      choice_voices_sub: "Chhungkhat duhtakte aw",
      voice_note_ananya: "Ananya aw",
      voice_note_time: "Zing a mi • 42s",
      open_album_btn: "Album en rawh",
      choice_routine_title: "Ni Tin Dan",
      choice_routine_sub: "Tih turte",
      routine_tea: "Zing thingpui in zo",
      routine_water: "Tui thianghlim no khat in rawh",
      routine_water_due: "11:30 AM a tih tur",
      completed_check: "Zo tawh ✓",
      done_btn: "Zo tawh",
      choice_companion_title: "Bulbuli be rawh",
      choice_companion_sub: "Thian duh tak",
      choice_companion_desc: "I rilru sawi la, hmanlai chanchinte sawipui rawh.",
      start_conversation_btn: "Titi tan rawh",
      peace_banner_title: "Rilru Hahdamna",
      peace_banner_text: "🌿 Engkim a him e. ASHA thawktu Mina Saikia chu naktuk zingah a lo kal ang.",

      // Caregiver Dashboard
      cg_dashboard_title: "Enkawltu Dashboard",
      cg_summary: "Enkawl Dan",
      cg_household: "Chhungkua • Enkawltu: Pranab Barua (Fapa)",
      cg_sunset_btn: "Tlai Hahdamna",
      cg_checklist_title: "Damdawi leh Enkawlna",
      cg_sleep_title: "Mut leh Tlai Boruak",
      cg_last_night_sleep: "Nizan mut dan",
      cg_sleep_stat: "Darkar 7.5 (Hahdam)",
      cg_sleep_sub: "✓ Vawikhat harh, mutui tak",
      cg_sundowning_risk: "Tlai lam buai theihna",
      cg_sundowning_stat: "Tlem / Hahdam",
      cg_sundowning_sub: "🌅 Besli ri mawia hahdam",
      cg_whatsapp_title: "WhatsApp Chanchin Thawnna",
      cg_whatsapp_sub: "Chhungte hnenah vawiin chanchin thawn nghal rawh.",
      cg_whatsapp_btn: "WhatsApp-ah thawn rawh",
      cg_stability_title: "Hriatna Hmasawnna",
      cg_stability_badge: "88% Hahdam",
      cg_stability_desc: "Infiamnaa thil tih zung zung theihna a tha (2.3s). Thingpui in dan a tha e.",
      cg_view_insights_btn: "Hriatzauna kimchang en rawh",
      cg_doctor_notes_title: "Doctor Thurawn leh Diary",
      cg_doctor_quote_title: "Dr. B. K. Sharma (Tezpur):",
      cg_doctor_quote_text: "“Zing lam dan zawm a tha e. Tlai lamah besli ri ngaihthlak chhunzawm rawh se.”",
      cg_note_placeholder: "Vawiin tana enkawltu note ziak rawh...",
      cg_save_note_btn: "Vawng tha rawh",

      // Nurse / ASHA Worker Clinical Dashboard
      asha_dashboard_title: "PHC Sub-Centre Hmanrawte",
      asha_phc_name: "Bihaguri PHC Sub-Centre",
      asha_worker_info: "ASHA Thawktu: Mina Saikia • Assam",
      asha_roster_title: "Daminte Hming List",
      asha_active_patients: "Damlo 3 an awm",
      asha_patient_dharitri: "Dharitri Devi (Kum 72, Hmeichhia)",
      asha_dharitri_status: "Dinan: 88% Tha • Niminah tlawh",
      asha_clinical_exam_btn: "Endikna",
      asha_passport_btn: "Passport",
      asha_vitals_title: "Taksa Dinhmun Ziahna",
      asha_vital_bp: "Thisang (BP)",
      asha_vital_spo2: "Thawkna (SpO2)",
      asha_vital_pulse: "Phu ri (Pulse)",
      asha_vital_glucose: "Zun thlum (Glucose)",
      asha_record_vitals_btn: "Vitals Ziak Rawh",
      asha_moca_title: "Endikna (MoCA/MMSE)",
      asha_moca_sub: "Hriatna endikna point 9.",
      asha_start_assessment_btn: "Tan rawh",
      asha_qr_title: "Zero-Net QR Passport",
      asha_qr_sub: "Internet tel lovin data a en theih.",
      asha_open_qr_btn: "QR Scanner hawng rawh",
      asha_abdm_title: "National Health Authority • ABDM",
      asha_abdm_verified: "✓ Hriatpuina nei",
      asha_abdm_export_btn: "ABDM FHIR Clinical Export",

      // Modals
      account_modal_title: "Account leh Profile Thlakna",
      active_profile_badge: "Profile Hman Lai",
      choose_account_title: "Account Thlang Rawh:",
      add_account_btn: "+ Account Thar",
      edit_profile_btn: "Profile Siamtha rawh",
      logout_portal_btn: "Hma Hruaituah Kir Rawh",
      add_account_modal_title: "Account Thar Siamna",
      select_role_label: "Hna Thlang Rawh *",
      full_name_label: "Hming Pum *",
      age_label: "Kum",
      gender_label: "Mipa/Hmeichhia",
      location_label: "Khua / Veng",
      language_label: "Tawng",
      cancel_btn: "Thulh",
      create_account_btn: "Account Siam Rawh",
      profile_edit_modal_title: "Profile Siamthatna",
      save_changes_btn: "Vawng tha rawh",

      // Companion Chat & FAB
      companion_title: "Bulbuli Thian",
      companion_greeting_morning: "Tukchibai! Thingpui i in tawh em? Vawiin chu hahdam takin hmang ang che.",
      companion_greeting_afternoon: "Chhunchibai! Hahdam takin thawnthu i sawi dun ang hmiang.",
      companion_greeting_evening: "Tlaichibai! Hla mawi tak ngaithla in hahdam ang che.",
      companion_chat_title: "Bulbuli AI Thian",
      companion_chat_sub: "I thuruk sawipui tur leh titi pui turin ka inpeih reng e",
      companion_send: "Thawn",
      companion_mic: "Sawi",
      companion_placeholder: "Bulbuli bia la...",
      companion_chip_story: "Thawnthu min hrilh teh",
      companion_chip_weather: "Vawiin khua a tha em?",
      companion_chip_tea: "Thingpui lum in ang",
      companion_chip_song: "Hla mawi tak ngaithla ang",

      // Games General
      game_next_level: "Level thar kal rawh",
      game_next_stage: "Hmasawnna thar",
      game_replay: "Khel nawn rawh",
      game_journey: "Kawng",
      game_home: "In",
      game_level_complete: "Level I zo e!",
      game_xp_earned: "XP I hmu e!",
      game_all_games: "Infiamna Zawng",
      game_journey_mode: "Kawngpuia Khelhna",
      game_bird_call_btn: "Sava hram ngaithla rawh 🎵",
      feeding_tray_label: "Chaw thleng",
      feeding_tray_fed: "Chaw pe zo e! 🌾",
      shopping_task_title: "Bazar Tih Tur",
      game_basket_count: "Bawmah",
      game_proverb_prompt: "Thufing chhunzawm rawh:",
      game_exit_library: "List",
      game_exit_home: "In",

      // 9 Games Metadata
      game_1_title: "Thlalak Inmilh • Memory Match",
      game_1_cat: "Visual Working Memory & Spatial Attention",
      game_1_desc: "Thil inang pahnih zawng chhuak rawh.",
      game_2_title: "Sur Rawn Zui • Sequence Recall",
      game_2_cat: "Auditory Working Memory & Sequential Processing",
      game_2_desc: "Besli ri zuiin hmeh chhuak rawh.",
      game_3_title: "Thil Hming Sawina • Object Naming",
      game_3_cat: "Visual-Verbal Semantic Naming & Language Access",
      game_3_desc: "Thil hming dik thlang rawh.",
      game_4_title: "Ni Tin Dan • Routine Recall",
      game_4_cat: "Executive Functioning & Daily Routine Sequencing",
      game_4_desc: "Thingpui lum dan indawt zui rawh.",
      game_5_title: "Hla leh Sur • Music Memory",
      game_5_cat: "Long-Term Cultural Memory & Mood Elevation",
      game_5_desc: "Hla mawi tak ngaithla la a dik zawng rawh.",
      game_6_title: "Puan Tahna • Weaver's Loom",
      game_6_cat: "Visuo-Motor Coordination & Pattern Synthesis",
      game_6_desc: "Puan tah mawi tak siam rawh.",
      game_7_title: "Sava Duat • Bird Whisperer",
      game_7_cat: "Nature Attention & Auditory Recognition",
      game_7_desc: "Sava hram ngaithla la chaw pe rawh (Bulbuli, Maina, Dauk, Hornbill).",
      game_8_title: "Bazar Bawm • Market Basket",
      game_8_cat: "Everyday Semantic Categorization & Calculation",
      game_8_desc: "Thlai hnah leh thei bawmah dah khawm rawh.",
      game_9_title: "Thufingte • Folk Proverbs",
      game_9_cat: "Long-Term Reminiscence & Semantic Completion",
      game_9_desc: "Mizo thufing leh hmanlai thu dik zawm rawh."
    },

    // Khasi
    "kha-IN": {
      brand_title: "KynmawJingkieng",
      brand_sub: "KynmawJingkieng • Koit-Khiah",
      role_switcher: "Account bad Profile",
      nav_frontpage: "Ka Sla Khmat",
      nav_home: "Mynta",
      nav_games: "Ki Jingialehkai",
      nav_memories: "Ki Jingkynmaw",
      nav_care_elder: "Kha-man",
      nav_care_family: "Kynhun Sumar",
      nav_care_asha: "Koit-Khiah",
      nav_progress_elder: "Ka Jingroi",
      nav_progress_family: "Khabar Sumar",
      nav_progress_asha: "Kaiphod PHC",
      nav_settings: "Ki Jingpynbeit",

      // Role-specific bottom navigation
      nav_home_elder: "Ka Sngi Mynta",
      nav_games_elder: "Ki Jingialehkai Jai-Jai",
      nav_memories_elder: "Ki Jingkynmaw",
      nav_care_overview: "Ka Jingiit Sumar",
      nav_daily_checklist: "Ki Kam Ba Man Ka Sngi",
      nav_family_memories: "Jingkynmaw Kur",
      nav_caregiver_insights: "Buit Sumar",
      nav_patient_roster: "Kyrteng Ki Nongpang",
      nav_clinical_assessment: "Jingbisan Koit-Khiah",
      nav_qr_scanner: "QR Scanner",
      nav_clinical_reports: "Kaiphod",

      // Roles
      role_elder: "Rangbah/Tymmen",
      role_family: "Nongsmar",
      role_asha: "Nongtrei ASHA",

      // Header actions & status
      status_safe: "100% Offline Shngain",
      sunset_soothe: "Jingsuk Janmiet",
      listen_screen: "Sngap Ia Ka Sla",
      change_language: "Jied Ktien",

      // Greetings & Hero
      greeting_morning: "Khublei mynstep",
      greeting_afternoon: "Khublei janmiet",
      greeting_evening: "Khublei miet",
      badge_morning: "Mynstep",
      badge_afternoon: "Janmiet",
      badge_evening: "Miet",
      breeze_morning: "Ka step ba thiah pyngngad",
      breeze_afternoon: "Ka shong thait ha jingthang sha",
      breeze_evening: "Sur besli ba jai jai ha janmiet",
      today_is: "Ka sngi mynta ka long",
      listen_calm_summary: "Sngap Kaiphod Ba Jai Jai",
      summary_sub: "Jingbatai ba jai jai",
      talk_bulbuli: "Kren bad Bulbuli",
      talk_bulbuli_sub: "Kren ha la ka ktien",
      elder_companion_quote: "“Khublei mynstep! Suk kynjai mynta ka sngi. Kwah ban ialehkai jai jai ne ban sngap ktien kur?”",
      elder_name_default: "Mei-rad",

      // Peaceful Choices (Elder UX)
      peaceful_choices_title: "Ki Jingjied Ba Jai Jai",
      peaceful_choices_sub: "4 Tylli Ki Lad Ba Suk",
      choice_game_title: "Ki Jingialehkai Jai-Jai",
      choice_game_sub: "Jingpynmlien ba suk",
      choice_game_desc: "Lehkai lang sur sim bad besli ba jai jai.",
      choice_game_btn: "Sdang Jingialehkai Mynta",
      choice_voices_title: "Kur bad Ki Jingkynmaw",
      choice_voices_sub: "Sur ktien ki baieid",
      voice_note_ananya: "Ktien Ananya",
      voice_note_time: "Ba phah mynstep • 42s",
      open_album_btn: "Peit Ia Ka Album",
      choice_routine_title: "Ki Riti Ba Man Ka Sngi",
      choice_routine_sub: "Ki Kam Ba Man Ka Sngi",
      routine_tea: "Lah dih sha mynstep",
      routine_water: "Dih shiklas ka um khuid",
      routine_water_due: "Hap leh ha 11:30 AM",
      completed_check: "Dep ✓",
      done_btn: "Dep",
      choice_companion_title: "Iakren bad Bulbuli",
      choice_companion_sub: "Lok Baieid",
      choice_companion_desc: "Iathuh parom kur, kylli shaphang ka er-pyngngad.",
      start_conversation_btn: "Sdang Ban Iakren",
      peace_banner_title: "Jingsuk Mynsiem",
      peace_banner_text: "🌿 Baroh ka long ba suk bad shngain. Nongtrei ASHA Mina Saikia kan wan jngoh lashai mynstep.",

      // Caregiver Dashboard
      cg_dashboard_title: "Dashboard Nongsmar",
      cg_summary: "Ka Jingiit Sumar",
      cg_household: "Iing • Nongsmar: Pranab Barua (Khun)",
      cg_sunset_btn: "Jingsuk Janmiet",
      cg_checklist_title: "Ki Kam Sumar Ba Man Ka Sngi",
      cg_sleep_title: "Ka Thiah bad Jingkylla Janmiet",
      cg_last_night_sleep: "Ka thiah mynmiet",
      cg_sleep_stat: "7.5 kynta (Ba jai jai)",
      cg_sleep_sub: "✓ Khyndiat ba thieid, iohthiah bha",
      cg_sundowning_risk: "Jingsyier Janmiet",
      cg_sundowning_stat: "Khyndiat / Ba thikna",
      cg_sundowning_sub: "🌅 Pynjem sur besli",
      cg_whatsapp_title: "Phah Khubor WhatsApp",
      cg_whatsapp_sub: "Phah khubor koit-khiah sha ki kur ki kha.",
      cg_whatsapp_btn: "Phah ha WhatsApp",
      cg_stability_title: "Jingroi Jingmut",
      cg_stability_badge: "88% Ba thikna",
      cg_stability_desc: "Jingtiew jingkhein ha ki jingialehkai ka long kaba thikna (2.3s).",
      cg_view_insights_btn: "Peit Ia Ki Buit Baroh",
      cg_doctor_notes_title: "Ktien Syiem Doctor bad Journal",
      cg_doctor_quote_title: "Dr. B. K. Sharma (Tezpur):",
      cg_doctor_quote_text: "“Ki riti mynstep ki long kiba bha. Sngap sur besli ha janmiet.”",
      cg_note_placeholder: "Thoh jingthoh sumar mynta...",
      cg_save_note_btn: "Kynshew",

      // Nurse / ASHA Worker Clinical Dashboard
      asha_dashboard_title: "Ki Atiar Koit-Khiah PHC",
      asha_phc_name: "Bihaguri PHC Sub-Centre",
      asha_worker_info: "Nongtrei ASHA: Mina Saikia • Assam",
      asha_roster_title: "Kyrteng Ki Nongpang",
      asha_active_patients: "3 ngut ki nongpang",
      asha_patient_dharitri: "Dharitri Devi (72 snem, Kynthei)",
      asha_dharitri_status: "Ka jinglong: 88% Bha • Jngoh mynhynnin",
      asha_clinical_exam_btn: "Jingbisan",
      asha_passport_btn: "Passport",
      asha_vitals_title: "Khein Jinglong Ka Met",
      asha_vital_bp: "Jingkhien Snam (BP)",
      asha_vital_spo2: "Lyer (SpO2)",
      asha_vital_pulse: "Jingkhih Klongsnam",
      asha_vital_glucose: "Shini ha Snam",
      asha_record_vitals_btn: "Kynshew Vitals",
      asha_moca_title: "Jingbisan Koit-Khiah (MoCA/MMSE)",
      asha_moca_sub: "Jingbisan point 9.",
      asha_start_assessment_btn: "Sdang Jingbisan",
      asha_qr_title: "Zero-Net QR Passport",
      asha_qr_sub: "Peit data khlem internet.",
      asha_open_qr_btn: "Plie QR Scanner",
      asha_abdm_title: "National Health Authority • ABDM",
      asha_abdm_verified: "✓ Ba la pynskhem",
      asha_abdm_export_btn: "ABDM FHIR Clinical Export",

      // Modals
      account_modal_title: "Pynkylla Account bad Profile",
      active_profile_badge: "Profile Ba Trei Kam",
      choose_account_title: "Jied Ia Ka Account:",
      add_account_btn: "+ Account Bathymmai",
      edit_profile_btn: "Pynbeit Profile",
      logout_portal_btn: "Mih Sha Ka Sla Khmat",
      add_account_modal_title: "Buh Account Bathymmai",
      select_role_label: "Jied Hna *",
      full_name_label: "Kyrteng Pynban *",
      age_label: "Rta",
      gender_label: "Shynrang/Kynthei",
      location_label: "Shnong",
      language_label: "Ktien",
      cancel_btn: "Pynsangeh",
      create_account_btn: "Pynlong Account",
      profile_edit_modal_title: "Pynbeit Profile",
      save_changes_btn: "Kynshew",

      // Companion Chat & FAB
      companion_title: "Bulbuli Lok",
      companion_greeting_morning: "Khublei mynstep! Lah dih sha mo? Suk kynjai mynta ka sngi.",
      companion_greeting_afternoon: "Khublei janmiet! Shong pyngngad bad iakren parom.",
      companion_greeting_evening: "Khublei miet! Sngap sur besli ba jai jai.",
      companion_chat_title: "Bulbuli AI Lok",
      companion_chat_sub: "Khluit mynsiem ban sngap bad pynkynmaw buit",
      companion_send: "Phah",
      companion_mic: "Kren",
      companion_placeholder: "Kren ha u Bulbuli...",
      companion_chip_story: "Iathuh parom ia nga",
      companion_chip_weather: "Kumno ka suiñbneng mynta?",
      companion_chip_tea: "Dih sha syaid",
      companion_chip_song: "Sngap jingrwai besli",

      // Games General
      game_next_level: "Ialehkai Level Bud",
      game_next_stage: "Jam Sha Khmat",
      game_replay: "Ialehkai Biang",
      game_journey: "Lynti",
      game_home: "Iing",
      game_level_complete: "Dep ka Level!",
      game_xp_earned: "Ioh XP!",
      game_all_games: "Jingialehkai Baroh",
      game_journey_mode: "Lynti Jingialehkai",
      game_bird_call_btn: "Sngap Sur Sim 🎵",
      feeding_tray_label: "Ka pliang bam",
      feeding_tray_fed: "Ai bam ia ka sim! 🌾",
      shopping_task_title: "Thup Iew",
      game_basket_count: "Ha ka shang",
      game_proverb_prompt: "Pynkut ia ka ktien tymmen:",
      game_exit_library: "Thup",
      game_exit_home: "Iing",

      // 9 Games Metadata
      game_1_title: "Pyniasoh Dur • Memory Match",
      game_1_cat: "Visual Working Memory & Spatial Attention",
      game_1_desc: "Pyniasoh ar tylli ki dur ba ia syriem.",
      game_2_title: "Bud Ia Ka Sur • Sequence Recall",
      game_2_cat: "Auditory Working Memory & Sequential Processing",
      game_2_desc: "Kynmaw sur besli bad tem biang.",
      game_3_title: "Batai Kyrteng Ki Kiei Kiei • Object Naming",
      game_3_cat: "Visual-Verbal Semantic Naming & Language Access",
      game_3_desc: "Jied kyrteng kiba dei na ki dur.",
      game_4_title: "Ki Riti Ba Man Ka Sngi • Routine Recall",
      game_4_cat: "Executive Functioning & Daily Routine Sequencing",
      game_4_desc: "Buh beit ia ka rukom shet sha.",
      game_5_title: "Sur bad Jingrwai • Music Memory",
      game_5_cat: "Long-Term Cultural Memory & Mood Elevation",
      game_5_desc: "Sngap jingrwai bad jied kaba dei.",
      game_6_title: "Ka Jingthain Jain • Weaver's Loom",
      game_6_cat: "Visuo-Motor Coordination & Pattern Synthesis",
      game_6_desc: "Thain jain tynrai ba itynnad.",
      game_7_title: "Ki Sim Ba Jai Jai • Bird Whisperer",
      game_7_cat: "Nature Attention & Auditory Recognition",
      game_7_desc: "Sngap sur sim bad ai bam ia ki (Bulbuli, Maina, Dauk, Hornbill).",
      game_8_title: "Ka Shang Iew • Market Basket",
      game_8_cat: "Everyday Semantic Categorization & Calculation",
      game_8_desc: "Jied jhur bad buh ha ka shang (Pathaw, Sohsaw, Sohpdok).",
      game_9_title: "Ki Ktien Tymmen • Folk Proverbs",
      game_9_cat: "Long-Term Reminiscence & Semantic Completion",
      game_9_desc: "Pynkut ia ki ktien tymmen kiba shongkun."
    },
    // Hindi
    "hi-IN": {
      brand_title: "स्मृतिसेतु",
      brand_sub: "स्मृतिसेतु • मानसिक कल्याण",
      role_switcher: "खाता और प्रोफ़ाइल",
      nav_frontpage: "पोर्टल",
      nav_home: "आज",
      nav_games: "स्मृति खेल",
      nav_memories: "स्मृतियाँ",
      nav_care_elder: "परिवार का साथ",
      nav_care_family: "देखभाल मंडल",
      nav_care_asha: "स्वास्थ्य निगरानी",
      nav_progress_elder: "प्रगति और लय",
      nav_progress_family: "देखभाल सार",
      nav_progress_asha: "नैदानिक रिपोर्ट",
      nav_settings: "सेटिंग्स",
      peacefulChoices: "शांत विकल्प",
      memoryGame: "स्मृति खेल",
      talkCompanion: "बुलबुली से बात करें",
      reminders: "दैनिक यादें",
      listenToday: "आज की बात सुनें",
      greetingMorning: "शुभ प्रभात",
      greetingAfternoon: "नमस्ते",
      greetingEvening: "शुभ संध्या",
      cognitiveRhythm: "मानसिक लय",
      privateOffline: "निजी और ऑफ़लाइन",
      home: "आज",
      games: "खेल",
      progress: "प्रगति",
      companion: "साथी",
      care: "देखभाल",
      settings: "सेटिंग्स",
      twilight: "गोधूलि",
      sound: "ध्वनि",
      haptics: "स्पर्श",
      textSize: "अक्षर आकार",
      language: "भाषा",
      deleteData: "डेटा हटाएं",
      nav_home_elder: "आज",
      nav_games_elder: "शांत खेल",
      nav_memories_elder: "स्मृतियाँ",
      role_elder: "वरिष्ठ",
      role_family: "देखभालकर्ता",
      role_asha: "आशा कार्यकर्ता"
    }
  };

  // Aliases
  TRANSLATIONS["en-US"] = TRANSLATIONS["en-IN"];
  TRANSLATIONS["en"] = TRANSLATIONS["en-IN"];
  TRANSLATIONS["as"] = TRANSLATIONS["as-IN"];
  TRANSLATIONS["bn"] = TRANSLATIONS["bn-IN"];
  TRANSLATIONS["hi"] = TRANSLATIONS["hi-IN"];

  // Universal Phrase Dictionary for Bilingual & Cross-Dialect Resolution
  var PHRASE_MAP = {
    // Navigation & Roles
    "আজিৰ কৰ্তব্য": { "en-IN": "Today", "bn-IN": "আজকের যত্ন", "as-IN": "আজিৰ কৰ্তব্য", "brx-IN": "दिनैनि हाबा", "lus-IN": "Vawiin", "kha-IN": "Mynta" },
    "আজিৰ দিন": { "en-IN": "Today", "bn-IN": "আজকের দিন", "as-IN": "আজিৰ দিন", "brx-IN": "दिनैनि साना", "lus-IN": "Vawiin Ni", "kha-IN": "Ka Sngi Mynta" },
    "আজকের দিন": { "en-IN": "Today", "bn-IN": "আজকের দিন", "as-IN": "আজিৰ দিন", "brx-IN": "दिनैनि साना", "lus-IN": "Vawiin Ni", "kha-IN": "Ka Sngi Mynta" },
    "Today": { "en-IN": "Today", "bn-IN": "আজকের দিন", "as-IN": "আজিৰ দিন", "brx-IN": "दिनैनि साना", "lus-IN": "Vawiin Ni", "kha-IN": "Ka Sngi Mynta" },
    "মস্তিষ্কৰ খেল": { "en-IN": "Games", "bn-IN": "মস্তিষ্কের খেলা", "as-IN": "মস্তিষ্কৰ খেল", "brx-IN": "मेमोरी गेलेनाय", "lus-IN": "Infiamna", "kha-IN": "Ki Jingialehkai" },
    "শান্ত খেল": { "en-IN": "Gentle Games", "bn-IN": "শান্ত খেলা", "as-IN": "শান্ত খেল", "brx-IN": "गोजोन गेलेनाय", "lus-IN": "Infiamna Dam", "kha-IN": "Ki Jingialehkai Jai-Jai" },
    "Gentle Games": { "en-IN": "Gentle Games", "bn-IN": "শান্ত খেলা", "as-IN": "শান্ত খেল", "brx-IN": "गोजोन गेलेनाय", "lus-IN": "Infiamna Dam", "kha-IN": "Ki Jingialehkai Jai-Jai" },
    "স্মৃতি ভঁৰাল": { "en-IN": "Memories", "bn-IN": "স্মৃতি ভাণ্ডার", "as-IN": "স্মৃতি ভঁৰাল", "brx-IN": "गोसोखांथि", "lus-IN": "Hriatrengna", "kha-IN": "Ki Jingkynmaw" },
    "Memories": { "en-IN": "Memories", "bn-IN": "স্মৃতি ভাণ্ডার", "as-IN": "স্মৃতি ভঁৰাল", "brx-IN": "गोसोखांथि", "lus-IN": "Hriatrengna", "kha-IN": "Ki Jingkynmaw" },
    "পৰিয়ালৰ যোগাযোগ": { "en-IN": "Family Care", "bn-IN": "পরিবারের সঙ্গ", "as-IN": "পৰিয়ালৰ যোগাযোগ", "brx-IN": "नखरनि अननाय", "lus-IN": "Chhungkua", "kha-IN": "Kha-man" },
    "যত্ন চক্ৰ": { "en-IN": "Care Circle", "bn-IN": "সেবা বলয়", "as-IN": "যত্ন চক্ৰ", "brx-IN": "जथोन हान्जा", "lus-IN": "Enkawltu", "kha-IN": "Kynhun Sumar" },
    "Care Circle": { "en-IN": "Care Circle", "bn-IN": "সেবা বলয়", "as-IN": "যত্ন চক্ৰ", "brx-IN": "जथोन हान्जा", "lus-IN": "Enkawltu", "kha-IN": "Kynhun Sumar" },
    "স্বাস্থ্য নিৰীক্ষণ": { "en-IN": "Health Observation", "bn-IN": "স্বাস্থ্য পর্যবেক্ষণ", "as-IN": "স্বাস্থ্য নিৰীক্ষণ", "brx-IN": "साहाइनाय", "lus-IN": "Hriselna", "kha-IN": "Koit-Khiah" },
    "স্মৃতি অগ্ৰগতি": { "en-IN": "Progress", "bn-IN": "অগ্রগতি ও ছন্দ", "as-IN": "স্মৃতি অগ্ৰগতি", "brx-IN": "थाखो साबसिन", "lus-IN": "Hmasawnna", "kha-IN": "Ka Jingroi" },
    "Progress": { "en-IN": "Progress", "bn-IN": "অগ্রগতি ও ছন্দ", "as-IN": "স্মৃতি অগ্ৰগতি", "brx-IN": "थाखो साबसिन", "lus-IN": "Hmasawnna", "kha-IN": "Ka Jingroi" },
    "যত্ন সাৰাংশ": { "en-IN": "Care Overview", "bn-IN": "যত্ন সারাংশ", "as-IN": "যত্ন সাৰাংশ", "brx-IN": "जथोन खौरां", "lus-IN": "Enkawl Dan", "kha-IN": "Ka Jingiit Sumar" },
    "Care Overview": { "en-IN": "Care Overview", "bn-IN": "যত্ন সারাংশ", "as-IN": "যত্ন সাৰাংশ", "brx-IN": "जथोन खौरां", "lus-IN": "Enkawl Dan", "kha-IN": "Ka Jingiit Sumar" },
    "দৈনিক তালিকা": { "en-IN": "Daily Checklist", "bn-IN": "দৈনিক তালিকা", "as-IN": "দৈনিক তালিকা", "brx-IN": "दिनैनि फारिलाइ", "lus-IN": "Tih Turte", "kha-IN": "Ki Kam Ba Man Ka Sngi" },
    "Daily Checklist": { "en-IN": "Daily Checklist", "bn-IN": "দৈনিক তালিকা", "as-IN": "দৈনিক তালিকা", "brx-IN": "दिनैनि फारिलाइ", "lus-IN": "Tih Turte", "kha-IN": "Ki Kam Ba Man Ka Sngi" },
    "পৰিয়ালৰ স্মৃতি": { "en-IN": "Family Memories", "bn-IN": "পারিবারিক স্মৃতি", "as-IN": "পৰিয়ালৰ স্মৃতি", "brx-IN": "नखरनि गोसोखांथि", "lus-IN": "Chhungkaw Hriatrengna", "kha-IN": "Jingkynmaw Kur" },
    "Family Memories": { "en-IN": "Family Memories", "bn-IN": "পারিবারিক স্মৃতি", "as-IN": "পৰিয়ালৰ স্মৃতি", "brx-IN": "नखरनि गोसोखांथि", "lus-IN": "Chhungkaw Hriatrengna", "kha-IN": "Jingkynmaw Kur" },
    "জ্ঞান আৰু ধাৰা": { "en-IN": "Insights", "bn-IN": "অন্তর্দৃষ্টি", "as-IN": "জ্ঞান আৰু ধাৰা", "brx-IN": "थाखो ज्ञान", "lus-IN": "Hriatzauna", "kha-IN": "Buit Sumar" },
    "Insights": { "en-IN": "Insights", "bn-IN": "অন্তর্দৃষ্টি", "as-IN": "জ্ঞান আৰু ধাৰা", "brx-IN": "थाखो ज्ञान", "lus-IN": "Hriatzauna", "kha-IN": "Buit Sumar" },
    "ৰোগী তালিকা": { "en-IN": "Patient Roster", "bn-IN": "রোগী তালিকা", "as-IN": "ৰোগী তালিকা", "brx-IN": "साहाइग्रा फारिलाइ", "lus-IN": "Daminte Hming", "kha-IN": "Kyrteng Ki Nongpang" },
    "Patient Roster": { "en-IN": "Patient Roster", "bn-IN": "রোগী তালিকা", "as-IN": "ৰোগী তালিকা", "brx-IN": "साहाइग्रा फारिलाइ", "lus-IN": "Daminte Hming", "kha-IN": "Kyrteng Ki Nongpang" },
    "ক্লিনিক নিৰীক্ষণ": { "en-IN": "Clinical Assessment", "bn-IN": "ক্লিনিক্যাল মূল্যায়ন", "as-IN": "ক্লিনিক নিৰীক্ষণ", "brx-IN": "नायबिजिरनाय", "lus-IN": "Endikna", "kha-IN": "Jingbisan Koit-Khiah" },
    "Clinical Assessment": { "en-IN": "Clinical Assessment", "bn-IN": "ক্লিনিক্যাল মূল্যায়ন", "as-IN": "ক্লিনিক নিৰীক্ষণ", "brx-IN": "नायबिजिरनाय", "lus-IN": "Endikna", "kha-IN": "Jingbisan Koit-Khiah" },
    "QR স্কেনাৰ": { "en-IN": "QR Scanner", "bn-IN": "QR স্ক্যানার", "as-IN": "QR স্কেনাৰ", "brx-IN": "QR स्क्यानार", "lus-IN": "QR Scanner", "kha-IN": "QR Scanner" },
    "QR Scanner": { "en-IN": "QR Scanner", "bn-IN": "QR স্ক্যানার", "as-IN": "QR স্কেনাৰ", "brx-IN": "QR स्क्यानार", "lus-IN": "QR Scanner", "kha-IN": "QR Scanner" },
    "প্ৰতিবেদন": { "en-IN": "Reports", "bn-IN": "প্রতিবেদন", "as-IN": "প্ৰতিবেদন", "brx-IN": "रिपर्ट", "lus-IN": "Report-te", "kha-IN": "Kaiphod" },
    "Reports": { "en-IN": "Reports", "bn-IN": "প্রতিবেদন", "as-IN": "প্ৰতিবেদন", "brx-IN": "रिपर्ट", "lus-IN": "Report-te", "kha-IN": "Kaiphod" },
    "ক্লিনিক অগ্ৰগতি": { "en-IN": "Clinical Report", "bn-IN": "ক্লিনিক্যাল রিপোর্ট", "as-IN": "ক্লিনিক অগ্ৰগতি", "brx-IN": "साहाइ रिपर्ट", "lus-IN": "Damdawi Report", "kha-IN": "Kaiphod PHC" },
    "ব্যৱস্থাপনা": { "en-IN": "Settings", "bn-IN": "সেটিংস", "as-IN": "ব্যৱস্থাপনা", "brx-IN": "सेटिंफोर", "lus-IN": "Siamthatna", "kha-IN": "Ki Jingpynbeit" },
    "Settings": { "en-IN": "Settings", "bn-IN": "সেটিংস", "as-IN": "ব্যৱস্থাপনা", "brx-IN": "सेटिंफोर", "lus-IN": "Siamthatna", "kha-IN": "Ki Jingpynbeit" },
    "প্ৰথম পৃষ্ঠা": { "en-IN": "Portal", "bn-IN": "প্রথম পাতা", "as-IN": "প্ৰথম পৃষ্ঠা", "brx-IN": "सिगांनि बिलाइ", "lus-IN": "Hma Hruaitu", "kha-IN": "Ka Sla Khmat" },
    "Portal": { "en-IN": "Portal", "bn-IN": "প্রথম পাতা", "as-IN": "প্ৰথম পৃষ্ঠা", "brx-IN": "सिगांनि बिलाइ", "lus-IN": "Hma Hruaitu", "kha-IN": "Ka Sla Khmat" },
    "বুলবুলি সংগী": { "en-IN": "Bulbuli Companion", "bn-IN": "বুলবুলি সঙ্গী", "as-IN": "বুলবুলি সংগী", "brx-IN": "बुलबुलि लोगो", "lus-IN": "Bulbuli Thian", "kha-IN": "Bulbuli Lok" },
    "বুলবুলি AI": { "en-IN": "Bulbuli AI", "bn-IN": "বুলবুলি AI", "as-IN": "বুলবুলি AI", "brx-IN": "बुलबुलि AI", "lus-IN": "Bulbuli AI", "kha-IN": "Bulbuli AI" },
    "Bulbuli Companion": { "en-IN": "Bulbuli Companion", "bn-IN": "বুলবুলি সঙ্গী", "as-IN": "বুলবুলি সংগী", "brx-IN": "बुलबुलि लोगो", "lus-IN": "Bulbuli Thian", "kha-IN": "Bulbuli Lok" },
    "Bulbuli AI": { "en-IN": "Bulbuli AI", "bn-IN": "বুলবুলি AI", "as-IN": "বুলবুলি AI", "brx-IN": "बुलबुलि AI", "lus-IN": "Bulbuli AI", "kha-IN": "Bulbuli AI" },
    "জ্যেষ্ঠ": { "en-IN": "Elder", "bn-IN": "প্রবীণ", "as-IN": "জ্যেষ্ঠ", "brx-IN": "गोजौ मानसि", "lus-IN": "Pitar/Pute", "kha-IN": "Rangbah/Tymmen" },
    "Elder": { "en-IN": "Elder", "bn-IN": "প্রবীণ", "as-IN": "জ্যেষ্ঠ", "brx-IN": "गोजौ मानसि", "lus-IN": "Pitar/Pute", "kha-IN": "Rangbah/Tymmen" },
    "যত্নকৰ্তা": { "en-IN": "Caregiver", "bn-IN": "সেবাদানকারী", "as-IN": "যত্নকৰ্তা", "brx-IN": "जथोनगिरि", "lus-IN": "Enkawltu", "kha-IN": "Nongsmar" },
    "Caregiver": { "en-IN": "Caregiver", "bn-IN": "সেবাদানকারী", "as-IN": "যত্নকৰ্তা", "brx-IN": "जथोनगिरि", "lus-IN": "Enkawltu", "kha-IN": "Nongsmar" },
    "আশা": { "en-IN": "ASHA", "bn-IN": "আশা", "as-IN": "আশা", "brx-IN": "आशा", "lus-IN": "ASHA", "kha-IN": "ASHA" },
    "আশা কৰ্মী": { "en-IN": "ASHA Worker", "bn-IN": "আশা কর্মী", "as-IN": "আশা কৰ্মী", "brx-IN": "आशा मानसि", "lus-IN": "ASHA Thawktu", "kha-IN": "Nongtrei ASHA" },

    // Actions & Buttons
    "আজিৰ খেল আৰম্ভ কৰক": { "en-IN": "Start Gentle Game Now", "bn-IN": "আজকের খেলা শুরু করুন", "as-IN": "আজিৰ খেল আৰম্ভ কৰক", "brx-IN": "दिनैनि गेलेनाय जागाय", "lus-IN": "Vawiin infiamna tan rawh", "kha-IN": "Sdang Jingialehkai Mynta" },
    "Start Gentle Game Now": { "en-IN": "Start Gentle Game Now", "bn-IN": "আজকের খেলা শুরু করুন", "as-IN": "আজিৰ খেল আৰম্ভ কৰক", "brx-IN": "दिनैनि गेलेनाय जागाय", "lus-IN": "Vawiin infiamna tan rawh", "kha-IN": "Sdang Jingialehkai Mynta" },
    "আজকের খেলা শুরু করুন": { "en-IN": "Start Gentle Game Now", "bn-IN": "আজকের খেলা শুরু করুন", "as-IN": "আজিৰ খেল আৰম্ভ কৰক", "brx-IN": "दिनैनि गेलेनाय जागाय", "lus-IN": "Vawiin infiamna tan rawh", "kha-IN": "Sdang Jingialehkai Mynta" },
    "খেল আৰম্ভ কৰক": { "en-IN": "Play Game", "bn-IN": "খেলা শুরু করুন", "as-IN": "খেল আৰম্ভ কৰক", "brx-IN": "गेलेनाय जागाय", "lus-IN": "Khel tan rawh", "kha-IN": "Sdang Jingialehkai" },
    "পৰৱৰ্তী স্তৰ খেলক": { "en-IN": "Play Next Level", "bn-IN": "পরবর্তী স্তর খেলুন", "as-IN": "পৰৱৰ্তী স্তৰ খেলক", "brx-IN": "गांसे थाखो गेले", "lus-IN": "Level thar kal rawh", "kha-IN": "Ialehkai Level Bud" },
    "পৰৱৰ্তী স্তৰলৈ যাওক": { "en-IN": "Go to Next Stage", "bn-IN": "পরবর্তী স্তরে যান", "as-IN": "পৰৱৰ্তী স্তৰলৈ যাওক", "brx-IN": "गांसे थाखोयाव थां", "lus-IN": "Level tharah kal rawh", "kha-IN": "Jam Sha Khmat" },
    "পুনৰ খেলক": { "en-IN": "Replay", "bn-IN": "আবার খেলুন", "as-IN": "পুনৰ খেলক", "brx-IN": "फिन गेले", "lus-IN": "Khel nawn rawh", "kha-IN": "Ialehkai Biang" },
    "ঘৰলৈ": { "en-IN": "Home", "bn-IN": "হোম", "as-IN": "ঘৰলৈ", "brx-IN": "न'", "lus-IN": "In", "kha-IN": "Iing" },
    "তালিকা": { "en-IN": "Library", "bn-IN": "তালিকা", "as-IN": "তালিকা", "brx-IN": "फारिलाइ", "lus-IN": "List", "kha-IN": "Thup" },
    "বাতিল": { "en-IN": "Cancel", "bn-IN": "বাতিল", "as-IN": "বাতিল", "brx-IN": "दानगार", "lus-IN": "Thulh", "kha-IN": "Pynsangeh" },
    "সংৰক্ষণ": { "en-IN": "Save", "bn-IN": "সংরক্ষণ", "as-IN": "সংৰক্ষণ", "brx-IN": "दोनथुम", "lus-IN": "Vawng tha rawh", "kha-IN": "Kynshew" },
    "Save": { "en-IN": "Save", "bn-IN": "সংরক্ষণ", "as-IN": "সংৰক্ষণ", "brx-IN": "दोनथुम", "lus-IN": "Vawng tha rawh", "kha-IN": "Kynshew" },
    "সম্পূৰ্ণ": { "en-IN": "Completed", "bn-IN": "সম্পন্ন", "as-IN": "সম্পূৰ্ণ", "brx-IN": "जोबबाय", "lus-IN": "Zo tawh", "kha-IN": "Dep" },
    "সম্পন্ন": { "en-IN": "Completed ✓", "bn-IN": "সম্পন্ন ✓", "as-IN": "সম্পন্ন ✓", "brx-IN": "जोबबाय ✓", "lus-IN": "Zo tawh ✓", "kha-IN": "Dep ✓" },
    "Completed ✓": { "en-IN": "Completed ✓", "bn-IN": "সম্পন্ন ✓", "as-IN": "সম্পন্ন ✓", "brx-IN": "जोबबाय ✓", "lus-IN": "Zo tawh ✓", "kha-IN": "Dep ✓" },
    "Done": { "en-IN": "Done", "bn-IN": "সম্পন্ন", "as-IN": "সম্পন্ন", "brx-IN": "जोबबाय", "lus-IN": "Zo tawh", "kha-IN": "Dep" },
    "কথা পাতক": { "en-IN": "Talk with Bulbuli", "bn-IN": "কথা বলুন", "as-IN": "কথা পাতক", "brx-IN": "लोगोजों रायज्लाय", "lus-IN": "Thian be rawh", "kha-IN": "Iakren bad Lok" },
    "গধূলি আৰাম": { "en-IN": "Sunset Soothe", "bn-IN": "সন্ধ্যার আরাম", "as-IN": "গধূলি আৰাম", "brx-IN": "बेलासिनि गोजोनथि", "lus-IN": "Tlai Hahdamna", "kha-IN": "Jingsuk Janmiet" },
    "Sunset Soothe": { "en-IN": "Sunset Soothe", "bn-IN": "সন্ধ্যার আরাম", "as-IN": "গধূলি আৰাম", "brx-IN": "बेलासिनि गोजोनथि", "lus-IN": "Tlai Hahdamna", "kha-IN": "Jingsuk Janmiet" },
    "পৃষ্ঠা শুনক": { "en-IN": "Listen to Screen Aloud", "bn-IN": "পাতা শুনুন", "as-IN": "পৃষ্ঠা শুনক", "brx-IN": "बिलाइ खोनासं", "lus-IN": "Chhiar ri ngaithla rawh", "kha-IN": "Sngap Ia Ka Sla" },
    "ভাষা নিৰ্বাচন": { "en-IN": "Change Language", "bn-IN": "ভাষা নির্বাচন", "as-IN": "ভাষা নিৰ্বাচন", "brx-IN": "राव सायख'", "lus-IN": "Tawng thlak rawh", "kha-IN": "Jied Ktien" },
    "পাছপ’ৰ্ট পৰীক্ষা": { "en-IN": "Inspect Passport", "bn-IN": "পাসপোর্ট দেখুন", "as-IN": "পাছপ’ৰ্ট পৰীক্ষা", "brx-IN": "पासपर्ट नाय", "lus-IN": "Passport En rawh", "kha-IN": "Peit Ia Ka Passport" },
    "প্ৰফাইল সম্পাদনা": { "en-IN": "Edit Profile", "bn-IN": "প্রোফাইল সম্পাদনা", "as-IN": "প্ৰফাইল সম্পাদনা", "brx-IN": "प्रफाइल सोलाय", "lus-IN": "Profile Siamtha rawh", "kha-IN": "Pynbeit Profile" },
    "কাহিনী শুনক": { "en-IN": "Listen to Story", "bn-IN": "গল্প শুনুন", "as-IN": "কাহিনী শুনক", "brx-IN": "खाहानि खोनासं", "lus-IN": "Thawnthu ngaithla rawh", "kha-IN": "Sngap Parom" },
    "ছবিৰ বিষয়ে সোধক": { "en-IN": "Ask about Photo", "bn-IN": "ছবির বিষয়ে জিজ্ঞাসা করুন", "as-IN": "ছবিৰ বিষয়ে সোধক", "brx-IN": "फोटोनि सोमोन्दै सों", "lus-IN": "Thlalak chungchang zawt rawh", "kha-IN": "Kylli Shaphang Ka Dur" },
    "সুৰ শুনাওক": { "en-IN": "Play Melody", "bn-IN": "সুর শোনান", "as-IN": "সুৰ শুনাওক", "brx-IN": "सुफिं खोनासं", "lus-IN": "Hla tum rawh", "kha-IN": "Tem Sur" },
    "চৰাইৰ মাত শুনক": { "en-IN": "Listen to Bird Call", "bn-IN": "পাখির ডাক শুনুন", "as-IN": "চৰাইৰ মাত শুনক", "brx-IN": "दाउनि गाबनाय खोनासं", "lus-IN": "Sava hram ngaithla rawh", "kha-IN": "Sngap Sur Sim" },
    "দানা খুৱাওক": { "en-IN": "Feed the Bird", "bn-IN": "দানা খাওয়ান", "as-IN": "দানা খুৱাওক", "brx-IN": "जाग्रा होनाय", "lus-IN": "Chaw pe rawh", "kha-IN": "Ai Jingbam" },

    // Sections & Titles
    "দৈনিক যত্ন তালিকা": { "en-IN": "Daily Care Checklist", "bn-IN": "দৈনিক যত্ন তালিকা", "as-IN": "দৈনিক যত্ন তালিকা", "brx-IN": "दिनैनि जथोन फारिलाइ", "lus-IN": "Ni Tin Enkawlna", "kha-IN": "Ka Jingkhein Kam Ba Man Ka Sngi" },
    "সতেজ মনৰ দিন": { "en-IN": "Bright & Peaceful Mind", "bn-IN": "সতেজ মনের দিন", "as-IN": "সতেজ মনৰ দিন", "brx-IN": "गोजोन गोसोनि सान", "lus-IN": "Rilru Hahdam Ni", "kha-IN": "Ka Sngi Ba Suk Mynsiem" },
    "যত্নকৰ্তাৰ ৰূপৰেখা": { "en-IN": "Caregiver Weekly Digest", "bn-IN": "সেবাদানকারীর রূপরেখা", "as-IN": "যত্নকৰ্তাৰ ৰূপৰেখা", "brx-IN": "जथोनगिरिनि खौरां", "lus-IN": "Enkawltu Chanchin", "kha-IN": "Khabar Nongsmar" },
    "আশা স্বাস্থ্য প্ৰতিবেদন": { "en-IN": "PHC Clinical Observation", "bn-IN": "আশা স্বাস্থ্য প্রতিবেদন", "as-IN": "আশা স্বাস্থ্য প্ৰতিবেদন", "brx-IN": "आशा साहाइ रिपर्ट", "lus-IN": "ASHA Hriselna Report", "kha-IN": "Kaiphod Koit-Khiah ASHA" },
    "স্মৃতি আৰু সংগীত": { "en-IN": "Memories & Music", "bn-IN": "স্মৃতি ও সঙ্গীত", "as-IN": "স্মৃতি আৰু সংগীত", "brx-IN": "गोसोखांथि आरो मेथाय", "lus-IN": "Hriatrengna leh Hla", "kha-IN": "Ki Jingkynmaw bad Jingrwai" },
    "প্ৰণালী আৰু নীতি": { "en-IN": "Settings & Governance", "bn-IN": "প্রণালী ও নিয়মাবলী", "as-IN": "প্ৰণালী আৰু নীতি", "brx-IN": "नेमखान्थि आरो बिथांखि", "lus-IN": "Dan leh Inkaihhruaina", "kha-IN": "Ki Ain bad Ki Riti" },
    "অক্ষৰৰ আকাৰ": { "en-IN": "Text Size", "bn-IN": "অক্ষরের আকার", "as-IN": "অক্ষৰৰ আকাৰ", "brx-IN": "हांखानि महर", "lus-IN": "Hawrawp Lian-Zawng", "kha-IN": "Bunsien Dak" },
    "শান্তি আৰু নিৰাপত্তা": { "en-IN": "Peace of Mind", "bn-IN": "শান্তি ও নিরাপত্তা", "as-IN": "শান্তি আৰু নিৰাপত্তা", "brx-IN": "गोजोनथि आरो रैखाथि", "lus-IN": "Hahdamna leh Himna", "kha-IN": "Jingsuk bad Jingiada" },

    // Elderly Daily Routine items
    "ৰাতিপুৱাৰ চাহ খাইছে": { "en-IN": "Morning herbal tea taken", "bn-IN": "সকালের চা খাওয়া হয়েছে", "as-IN": "ৰাতিপুৱাৰ চাহ খাইছে", "brx-IN": "फुंनि साहा लोंबाय", "lus-IN": "Zing thingpui in zo", "kha-IN": "Lah dih sha mynstep" },
    "এক গিলাচ বিশুদ্ধ পানী খাওক": { "en-IN": "Drink a glass of clean water", "bn-IN": "এক গ্লাস বিশুদ্ধ জল খান", "as-IN": "এক গিলাচ বিশুদ্ধ পানী খাওক", "brx-IN": "गांसे दै लों", "lus-IN": "Tui thianghlim no khat in rawh", "kha-IN": "Dih shiklas ka um khuid" },
    "পুৱাৰ খোজকঢ়া আৰু সূৰ্যৰ পোহৰ": { "en-IN": "Morning walk & sunshine", "bn-IN": "সকালের হাঁটা ও রোদের ছোঁয়া", "as-IN": "পুৱাৰ খোজকঢ়া আৰু সূৰ্যৰ পোহৰ", "brx-IN": "फुंनि थाबायनाय आरो सानदुं", "lus-IN": "Zing vartian len kual", "kha-IN": "Iaid kai mynstep" }
  };

  // Convert Assamese string to Bengali cleanly
  function convertAssameseToBengali(text) {
    if (!text || typeof text !== "string") return text;
    return text
      .replace(/ৰ/g, "র")
      .replace(/ৱ/g, "ব")
      .replace(/কৰক/g, "করুন")
      .replace(/চাওক/g, "দেখুন")
      .replace(/খেলক/g, "খেলুন")
      .replace(/লওক/g, "নিন")
      .replace(/হৈছে/g, "হয়েছে")
      .replace(/আজিৰ/g, "আজকের")
      .replace(/মস্তিষ্কৰ/g, "মস্তিষ্কের")
      .replace(/স্মৃতিৰ/g, "স্মৃতির")
      .replace(/পৰিয়াল/g, "পরিবার")
      .replace(/আৰু/g, "এবং")
      .replace(/লগত/g, "সাথে")
      .replace(/গাঁও/g, "গ্রাম")
      .replace(/নক্সা/g, "নকশা")
      .replace(/জোলোঙা/g, "থলে")
      .replace(/শুনো/g, "শুনি")
      .replace(/বাতিল/g, "বাতিল")
      .replace(/সংৰক্ষণ/g, "সংরক্ষণ")
      .replace(/সম্পূৰ্ণ/g, "সম্পূর্ণ")
      .replace(/উপলব্ধ/g, "উপলব্ধ");
  }

  function translateTextString(text, lang) {
    if (!text || typeof text !== "string") return text;
    var leadingMatch = text.match(/^(\s*)/);
    var trailingMatch = text.match(/(\s*)$/);
    var leading = leadingMatch ? leadingMatch[1] : "";
    var trailing = trailingMatch ? trailingMatch[1] : "";
    var trimmed = text.trim();
    if (!trimmed) return text;

    var isEn = lang.indexOf("en") === 0;
    var isAs = lang.indexOf("as") === 0;
    var isBn = lang.indexOf("bn") === 0;
    var isBrx = lang.indexOf("brx") === 0;
    var isLus = lang.indexOf("lus") === 0;
    var isKha = lang.indexOf("kha") === 0;

    // 1. Direct dictionary exact match
    if (PHRASE_MAP[trimmed] && PHRASE_MAP[trimmed][lang]) {
      return leading + PHRASE_MAP[trimmed][lang] + trailing;
    }

    // 2. Handle bilingual "A • B" string (e.g. "আজিৰ কৰ্তব্য • Today")
    if (trimmed.indexOf(" • ") !== -1) {
      var parts = trimmed.split(" • ");
      var firstPart = parts[0].trim();
      var lastPart = parts[parts.length - 1].trim();

      if (isEn) {
        if (PHRASE_MAP[firstPart] && PHRASE_MAP[firstPart]["en-IN"]) return leading + PHRASE_MAP[firstPart]["en-IN"] + trailing;
        if (PHRASE_MAP[lastPart] && PHRASE_MAP[lastPart]["en-IN"]) return leading + PHRASE_MAP[lastPart]["en-IN"] + trailing;
        return leading + lastPart.replace(/[\u0980-\u09FF]/g, "").trim() + trailing;
      } else if (isAs) {
        if (PHRASE_MAP[firstPart] && PHRASE_MAP[firstPart]["as-IN"]) return leading + PHRASE_MAP[firstPart]["as-IN"] + trailing;
        if (PHRASE_MAP[lastPart] && PHRASE_MAP[lastPart]["as-IN"]) return leading + PHRASE_MAP[lastPart]["as-IN"] + trailing;
        return leading + firstPart + trailing;
      } else if (isBn) {
        if (PHRASE_MAP[firstPart] && PHRASE_MAP[firstPart]["bn-IN"]) return leading + PHRASE_MAP[firstPart]["bn-IN"] + trailing;
        if (PHRASE_MAP[lastPart] && PHRASE_MAP[lastPart]["bn-IN"]) return leading + PHRASE_MAP[lastPart]["bn-IN"] + trailing;
        return leading + convertAssameseToBengali(firstPart) + trailing;
      } else if (isBrx) {
        if (PHRASE_MAP[firstPart] && PHRASE_MAP[firstPart]["brx-IN"]) return leading + PHRASE_MAP[firstPart]["brx-IN"] + trailing;
        if (PHRASE_MAP[lastPart] && PHRASE_MAP[lastPart]["brx-IN"]) return leading + PHRASE_MAP[lastPart]["brx-IN"] + trailing;
        return leading + lastPart + trailing;
      } else if (isLus) {
        if (PHRASE_MAP[firstPart] && PHRASE_MAP[firstPart]["lus-IN"]) return leading + PHRASE_MAP[firstPart]["lus-IN"] + trailing;
        if (PHRASE_MAP[lastPart] && PHRASE_MAP[lastPart]["lus-IN"]) return leading + PHRASE_MAP[lastPart]["lus-IN"] + trailing;
        return leading + lastPart + trailing;
      } else if (isKha) {
        if (PHRASE_MAP[firstPart] && PHRASE_MAP[firstPart]["kha-IN"]) return leading + PHRASE_MAP[firstPart]["kha-IN"] + trailing;
        if (PHRASE_MAP[lastPart] && PHRASE_MAP[lastPart]["kha-IN"]) return leading + PHRASE_MAP[lastPart]["kha-IN"] + trailing;
        return leading + lastPart + trailing;
      }
    }

    // 3. Selective phrase substitutions
    var out = trimmed;
    if (isEn) {
      for (var k in PHRASE_MAP) {
        if (out.indexOf(k) !== -1 && PHRASE_MAP[k]["en-IN"]) {
          out = out.split(k).join(PHRASE_MAP[k]["en-IN"]);
        }
      }
      out = out.replace(/[০-৯]/g, function (d) { return "০১২৩৪৫৬৭৮৯".indexOf(d); });
      out = out.replace(/[\u0980-\u09FF]+\s*•\s*/g, "");
    } else if (isAs) {
      out = out.replace(/\s*\([A-Za-z0-9\s,&'-]+\)/g, "");
      out = out.replace(/[0-9]/g, function (d) { return "০১২৩৪৫৬৭৮৯"[parseInt(d, 10)]; });
    } else if (isBn) {
      for (var k2 in PHRASE_MAP) {
        if (out.indexOf(k2) !== -1 && PHRASE_MAP[k2]["bn-IN"]) {
          out = out.split(k2).join(PHRASE_MAP[k2]["bn-IN"]);
        }
      }
      out = convertAssameseToBengali(out);
    } else if (isBrx) {
      for (var k3 in PHRASE_MAP) {
        if (out.indexOf(k3) !== -1 && PHRASE_MAP[k3]["brx-IN"]) {
          out = out.split(k3).join(PHRASE_MAP[k3]["brx-IN"]);
        }
      }
    } else if (isLus) {
      for (var k4 in PHRASE_MAP) {
        if (out.indexOf(k4) !== -1 && PHRASE_MAP[k4]["lus-IN"]) {
          out = out.split(k4).join(PHRASE_MAP[k4]["lus-IN"]);
        }
      }
    } else if (isKha) {
      for (var k5 in PHRASE_MAP) {
        if (out.indexOf(k5) !== -1 && PHRASE_MAP[k5]["kha-IN"]) {
          out = out.split(k5).join(PHRASE_MAP[k5]["kha-IN"]);
        }
      }
    }

    return leading + out + trailing;
  }

  var _activeLanguage = null;
  var SmritiI18n = {
    setLanguage: function (lang) {
      _activeLanguage = lang;
      if (global.SmritiStorage && global.SmritiStorage.setLanguage) {
        global.SmritiStorage.setLanguage(lang);
      }
    },

    getLanguage: function () {
      if (_activeLanguage) return _activeLanguage;
      if (global.SmritiStorage && global.SmritiStorage.getLanguage) {
        return global.SmritiStorage.getLanguage() || "en-IN";
      }
      return "en-IN";
    },

    t: function (key, fallback) {
      var lang = SmritiI18n.getLanguage();
      if (lang === "en") lang = "en-IN";
      if (lang === "as") lang = "as-IN";
      if (lang === "bn") lang = "bn-IN";
      if (lang === "hi") lang = "hi-IN";
      if (lang === "brx") lang = "brx-IN";
      if (lang === "lus") lang = "lus-IN";
      if (lang === "kha") lang = "kha-IN";

      var dict = TRANSLATIONS[lang] || TRANSLATIONS["en-IN"];
      if (dict && dict[key] !== undefined) {
        return dict[key];
      }
      if (TRANSLATIONS["en-IN"] && TRANSLATIONS["en-IN"][key] !== undefined) {
        return TRANSLATIONS["en-IN"][key];
      }
      const EN_DICT = {
        peacefulChoices: "Peaceful choices",
        memoryGame: "Memory game",
        talkCompanion: "Talk with Bulbuli",
        reminders: "Gentle check-ins",
        listenToday: "Listen to today",
        greetingMorning: "Good morning",
        greetingAfternoon: "Good afternoon",
        greetingEvening: "Good evening",
        cognitiveRhythm: "Cognitive rhythm",
        privateOffline: "Private & Offline",
        settings: "Settings",
        twilight: "Twilight",
        sound: "Sound",
        haptics: "Haptics",
        textSize: "Text size",
        language: "Language",
        deleteData: "Delete data",
        home: "Today",
        games: "Games",
        progress: "Progress",
        companion: "Companion",
        care: "Care"
      };
      if (EN_DICT[key] !== undefined) {
        return EN_DICT[key];
      }
      if (fallback !== undefined && fallback !== key) {
        return fallback;
      }
      return key;
    },

    getAllForCurrentLang: function () {
      var lang = SmritiI18n.getLanguage();
      return TRANSLATIONS[lang] || TRANSLATIONS["en-IN"];
    },

    translateString: function (str) {
      var lang = SmritiI18n.getLanguage();
      return translateTextString(str, lang);
    },

    translateDom: function (root) {
      if (!root) {
        if (typeof document !== "undefined") {
          root = document.getElementById("smriti-app-root") || document.body;
        } else {
          return;
        }
      }
      var lang = SmritiI18n.getLanguage();

      // Node test environment mock handling
      if (typeof NodeFilter === "undefined" || !root.ownerDocument) {
        if (root && typeof root.innerHTML === "string") {
          var isEn = lang.indexOf("en") === 0;
          var isAs = lang.indexOf("as") === 0;
          var isBn = lang.indexOf("bn") === 0;
          if (isEn) {
            root.innerHTML = root.innerHTML.replace(/([\u0980-\u09FF\s]+)\s*•\s*([A-Za-z0-9\s,&'-]+)/g, "$2");
          } else if (isAs) {
            root.innerHTML = root.innerHTML.replace(/([\u0980-\u09FF\s]+)\s*•\s*([A-Za-z0-9\s,&'-]+)/g, "$1");
          } else if (isBn) {
            root.innerHTML = convertAssameseToBengali(root.innerHTML);
          }
        }
        return;
      }

      var doc = root.ownerDocument || document;
      try {
        var walker = doc.createTreeWalker(
          root,
          NodeFilter.SHOW_TEXT,
          {
            acceptNode: function (node) {
              var parent = node.parentNode;
              if (!parent) return NodeFilter.FILTER_REJECT;
              var tag = parent.nodeName.toUpperCase();
              if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT") {
                return NodeFilter.FILTER_REJECT;
              }
              if (!node.nodeValue || !node.nodeValue.trim()) {
                return NodeFilter.FILTER_REJECT;
              }
              return NodeFilter.FILTER_ACCEPT;
            }
          },
          false
        );

        var textNodes = [];
        while (walker.nextNode()) {
          textNodes.push(walker.currentNode);
        }

        textNodes.forEach(function (node) {
          var orig = node.nodeValue;
          var translated = translateTextString(orig, lang);
          if (translated !== orig) {
            node.nodeValue = translated;
          }
        });

        // Translate element attributes
        var elements = root.querySelectorAll ? root.querySelectorAll("[placeholder], [title], [aria-label]") : [];
        for (var i = 0; i < elements.length; i++) {
          var el = elements[i];
          ["placeholder", "title", "aria-label"].forEach(function (attr) {
            if (el.hasAttribute && el.hasAttribute(attr)) {
              var val = el.getAttribute(attr);
              var tVal = translateTextString(val, lang);
              if (tVal !== val) {
                el.setAttribute(attr, tVal);
              }
            }
          });
        }
      } catch (e) {
        // Degrade cleanly
      }
    }
  };

  global.SmritiI18n = SmritiI18n;
})(typeof window !== "undefined" ? window : globalThis);

// ESM exports for testing and application shell
export const SUPPORTED_LANGUAGES = [
  { code: 'en', native: 'English', region: 'North India & International' },
  { code: 'as', native: 'অসমীয়া', region: 'Assam' },
  { code: 'bn', native: 'বাংলা', region: 'West Bengal & Assam' },
  { code: 'hi', native: 'हिन्दी', region: 'North India' }
];

export function createI18n(initialLang = 'en') {
  let curLang = initialLang;
  return {
    get language() { return curLang; },
    set language(l) {
      curLang = l;
      if (typeof window !== 'undefined' && window.SmritiI18n && window.SmritiI18n.setLanguage) {
        window.SmritiI18n.setLanguage(l);
      }
      if (typeof window !== 'undefined' && window.SmritiStorage && window.SmritiStorage.setLanguage) {
        window.SmritiStorage.setLanguage(l);
      }
    },
    setLanguage: (l) => {
      curLang = l;
      if (typeof window !== 'undefined' && window.SmritiI18n && window.SmritiI18n.setLanguage) {
        window.SmritiI18n.setLanguage(l);
      }
      if (typeof window !== 'undefined' && window.SmritiStorage && window.SmritiStorage.setLanguage) {
        window.SmritiStorage.setLanguage(l);
      }
    },
    t: (key, fallback) => {
      if (typeof window !== 'undefined' && window.SmritiI18n && window.SmritiI18n.t) {
        return window.SmritiI18n.t(key, fallback);
      }
      const EN_DICT = {
        peacefulChoices: "Peaceful choices",
        memoryGame: "Memory game",
        talkCompanion: "Talk with Bulbuli",
        reminders: "Gentle check-ins",
        listenToday: "Listen to today",
        greetingMorning: "Good morning",
        greetingAfternoon: "Good afternoon",
        greetingEvening: "Good evening",
        cognitiveRhythm: "Cognitive rhythm",
        privateOffline: "Private & Offline",
        settings: "Settings",
        twilight: "Twilight",
        sound: "Sound",
        haptics: "Haptics",
        textSize: "Text size",
        language: "Language",
        deleteData: "Delete data",
        home: "Today",
        games: "Games",
        progress: "Progress",
        companion: "Companion",
        care: "Care"
      };
      if (EN_DICT[key] !== undefined) return EN_DICT[key];
      if (fallback !== undefined && fallback !== key) return fallback;
      return key;
    }
  };
}
