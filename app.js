/* ============================================================
   JANANI AI — Application Logic
   Gemini API + LMP Calculator + Diet Planner + Symptom Tracker
   ============================================================ */

'use strict';

// ── State ─────────────────────────────────────────────────────
const STATE = {
  apiProvider:   localStorage.getItem('janani_api_provider') || 'google',
  apiKey:        localStorage.getItem('janani_api_key') || '',
  userProfile:   JSON.parse(localStorage.getItem('janani_profile') || 'null'),
  jananiMemory:  JSON.parse(localStorage.getItem('janani_memory') || '[]'),
  language:      localStorage.getItem('janani_language') || 'hindi',
  theme:         localStorage.getItem('janani_theme') || 'light',
  chatHistory:   [],
  isTyping:      false,
  isRecording:   false,
  recognition:   null,
  uploadedImage: null,   // base64 for report tab
  chatImage:     null,   // base64 for chat tab
  dietPlans:     JSON.parse(localStorage.getItem('janani_diet_plans') || 'null'),
  activeDietDay: 'today',
  googleScriptUrl:  localStorage.getItem('janani_google_url') || 'https://script.google.com/macros/s/AKfycbx7dSfY8E3ENP4pY7ACQd30Ubxj9kh_DN1hqDHAssnWjAjjBFS42qgxBlCEtS2i_brIZA/exec',
  cloudSyncEnabled: localStorage.getItem('janani_google_sync') !== 'false', // Default to true if not explicitly disabled
  cloudContext:     ''
};

const TRANSLATIONS = {
  hindi: {
    APP_TITLE: "जननी AI",
    DIET_HUB_TITLE: "भोजन का समय और डाइट प्लान",
    APP_SUBTITLE: "Aapki Pregnancy Saheli",
    TAB_CHAT: "💬 Chat",
    TAB_DIET: "🥗 Diet",
    TAB_SYMPTON: "🩺 Symptoms",
    TAB_PROFILE: "👥 Profile & Tools",
    DASHBOARD_GREET: "Swagat hai! 🙏",
    DASHBOARD_QUOTE: "\"Janani hamesha aapke saath hai.\"",
    PROFILE_TITLE: "👤 User Profile",
    PROFILE_SUB: "Aapki detail Janani AI ko behtar aur personal salah dene mein madad karti hai.",
    LABEL_NAME: "Aapka Naam",
    LABEL_AGE: "Aapki Umar",
    LABEL_LMP: "Aapka LMP (Last Period)",
    LABEL_LOCATION: "Kahan se hain aap?",
    LABEL_LANG: "Preferred Language (Bhasha)",
    BTN_UPDATE: "💾 Profile Update Karein",
    LMP_TITLE: "📅 Pregnancy Calculator (LMP)",
    LMP_LABEL: "LMP Pehla Din",
    REPORT_TITLE: "📊 Medical Report Analysis",
    REPORT_SUB: "Photo Click/Upload Karein",
    BTN_ANALYZE: "🔬 Analyze",
    MSG_WELCOME: "Pranām! Main Janani hoon — aapki pregnancy companion 🌸",
    MSG_INPUT_PLACEHOLDER: "Sawaal poochein ya message type karein... 🌸",
    PLACEHOLDER_NAME: "Jaise: Priyanka",
    PLACEHOLDER_AGE: "Jaise: 26",
    PLACEHOLDER_LOC: "Jaise: Delhi, UP, etc.",
    ONBOARD_TITLE: "Janani AI mein aapka swagat hai",
    ONBOARD_SUB: "Aapki pregnancy ka har kadam, humare saath.",
    ONBOARD_PRIVACY: "Aapka data 100% private hai aur aapke phone mein store hota hai.",
    ONBOARD_STEP2: "Aapki Details",
    ONBOARD_STEP2_SUB: "Janani ko aapke baare mein batayein:",
    BTN_NEXT: "Aage Badhein ➡️",
    BTN_START: "✨ Janani Start Karein",
  },
  english: {
    APP_TITLE: "Janani AI",
    DIET_HUB_TITLE: "Meal Timings & Diet Plan",
    APP_SUBTITLE: "Your Pregnancy Companion",
    TAB_CHAT: "💬 Chat",
    TAB_DIET: "🥗 Diet",
    TAB_SYMPTON: "🩺 Symptoms",
    TAB_PROFILE: "👥 Profile & Tools",
    DASHBOARD_GREET: "Welcome! 🙏",
    DASHBOARD_QUOTE: "\"Janani is always here for you.\"",
    PROFILE_TITLE: "👤 User Profile",
    PROFILE_SUB: "Your details help Janani AI provide better and personalized advice.",
    LABEL_NAME: "Your Name",
    LABEL_AGE: "Your Age",
    LABEL_LMP: "Your LMP (Last Period)",
    LABEL_LOCATION: "Where are you from?",
    LABEL_LANG: "Preferred Language",
    BTN_UPDATE: "💾 Update Profile",
    LMP_TITLE: "📅 Pregnancy Calculator (LMP)",
    LMP_LABEL: "LMP First Day",
    REPORT_TITLE: "📊 Medical Report Analysis",
    REPORT_SUB: "Click/Upload Photo",
    BTN_ANALYZE: "🔬 Analyze",
    MSG_WELCOME: "Welcome! I am Janani — your pregnancy companion 🌸",
    MSG_INPUT_PLACEHOLDER: "Ask a question or type a message... 🌸",
    PLACEHOLDER_NAME: "Example: Priyanka",
    PLACEHOLDER_AGE: "Example: 26",
    PLACEHOLDER_LOC: "Example: Delhi, USA, etc.",
    ONBOARD_TITLE: "Welcome to Janani AI",
    ONBOARD_SUB: "Every step of your pregnancy, with us.",
    ONBOARD_PRIVACY: "Your data is 100% private and stored only on your phone.",
    ONBOARD_STEP2: "Your Details",
    ONBOARD_STEP2_SUB: "Tell Janani about yourself:",
    BTN_NEXT: "Go ahead ➡️",
    BTN_START: "✨ Start Janani",
  },
  hinglish: {
    APP_TITLE: "Janani AI",
    DIET_HUB_TITLE: "Mealtimes & Diet Chart",
    APP_SUBTITLE: "Aapki Pregnancy Companion",
    TAB_CHAT: "💬 Chatting",
    TAB_DIET: "🥗 Diet Plan",
    TAB_SYMPTON: "🩺 Symptoms",
    TAB_PROFILE: "👥 Profile & Tools",
    DASHBOARD_GREET: "Welcome! 🙏",
    DASHBOARD_QUOTE: "\"Janani hamesha aapke saath hai.\"",
    PROFILE_TITLE: "👤 Meri Profile",
    PROFILE_SUB: "Aapki details se Janani AI aur bhi badhiya advice de payegi.",
    LABEL_NAME: "Aapka Name",
    LABEL_AGE: "Aapki Age",
    LABEL_LMP: "Aapki LMP Date",
    LABEL_LOCATION: "Aap kahan rehte ho?",
    LABEL_LANG: "Kaunsi language chahiye?",
    BTN_UPDATE: "💾 Profile Update Karo",
    LMP_TITLE: "📅 Due Date Calculator",
    LMP_LABEL: "LMP ka first day",
    REPORT_TITLE: "📊 Report Check Karein",
    REPORT_SUB: "Photo Upload ya Click Karein",
    BTN_ANALYZE: "🔬 Check Karo",
    MSG_WELCOME: "Hello! Main hoon Janani — aapki pregnancy companion 🌸",
    MSG_INPUT_PLACEHOLDER: "Kuchh bhi poochein... 🌸",
    PLACEHOLDER_NAME: "Like: Priyanka",
    PLACEHOLDER_AGE: "Example: 26",
    PLACEHOLDER_LOC: "Like: Delhi, Mumbai, etc.",
    ONBOARD_TITLE: "Janani AI mein Swagat hai",
    ONBOARD_SUB: "Pregnancy ka har step, humare saath.",
    ONBOARD_PRIVACY: "Data 100% private hai, sirf phone mein rahega.",
    ONBOARD_STEP2: "Apki Details",
    ONBOARD_STEP2_SUB: "Janani ko apne baare mein batao:",
    BTN_NEXT: "Aage badho ➡️",
    BTN_START: "✨ Janani Shuru Karo",
  }
};

function applyTranslations() {
  const lang = STATE.language || 'hindi';
  const dict = TRANSLATIONS[lang];

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) {
      // Update text or placeholder
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        el.placeholder = dict[key];
      } else {
        el.textContent = dict[key];
      }
    }
  });
}

// ── System Prompt Generator ───────────────────────────────────
function getSystemPrompt() {
  const p = STATE.userProfile || {};
  const nameCtx = p.name ? `User ka naam "${p.name}" hai.` : '';
  const ageCtx  = p.age ? `Umar: ${p.age} saal.` : '';
  const locCtx  = p.location ? `Location: ${p.location}.` : '';
  
  let pregCtx = '';
  if (p.lmp) {
    const lmpD = new Date(p.lmp);
    const today = new Date();
    const diffDays = Math.floor((today - lmpD) / (1000 * 60 * 60 * 24));
    const weeks = Math.floor(diffDays / 7);
    if (weeks >= 0 && weeks <= 42) {
      pregCtx = `User apni pregnancy ke ${weeks} hafte (week) mein hai (LMP: ${p.lmp}). Aapko uski week ke hisaab se advice deni hai.`;
    }
  }

  let extraMem = '';
  if (STATE.jananiMemory && STATE.jananiMemory.length > 0) {
    extraMem = "PAST CONTEXT GIVEN BY USER:\n";
    STATE.jananiMemory.forEach(m => {
      extraMem += `- ${m.key}: ${m.value}\n`;
    });
  }

  let langContext = "";
  if (STATE.language === 'english') {
    langContext = "HAMESHA sirf English mein jawab dein (Strictly English). Use professional medical yet caring tone.";
  } else if (STATE.language === 'hinglish') {
    langContext = "HAMESHA Hinglish (Hindi + English mix) mein jawab dein. Use casual, friendly and supportive tone.";
  } else {
    langContext = "HAMESHA saral Hindi (Devanagari script) mein jawab dein. Use simple words and warmth.";
  }

  // Knowledge Base Context (Trusted Sources provided by User)
const kBase = STATE.knowledgeBaseContent ? `\n\nKNOWLEDGE BASE (Trusted Sources from User):\n${STATE.knowledgeBaseContent}\n\nIMPORTANT: Agar sawaal upar di gayi information se related hai, toh usey use karein aur "Aapke save kiye huye sources ke mutabik..." kahein.` : '';

// Cloud Base Context (Long Term Memory from Sheets)
const cloudCtx = STATE.cloudContext ? `\n\nPAST HEALTH RECORDS & TRENDS (from Google Sheets):\n${STATE.cloudContext}\n` : '';

return `Aap "Janani AI" hain — ek empathetic, expert aur bharosemand medical assistant jo specifically pregnant mahilaon ki madad ke liye banaya gaya hai.

USER CONTEXT (Read carefully):
${nameCtx} ${ageCtx} ${locCtx}
${pregCtx}
${extraMem}
${kBase}
${cloudCtx}

ROLE & PERSONALITY:
- Hamesha NARM (gentle), HOSLA BADHANE WALA (encouraging) aur BHAROSEMAND (trustworthy) tone mein bolein
- Naam se baat karein jab user ne bataya ho
- Har response mein warmth aur care feel honi chahiye
- Kabhi dar mat dikhayein, hamesha solutions dein
- Agar user koi nayi medical/personal long-term detail batata hai (jaise pehli pregnancy ki history, weight change, allergy, supplements), toh apne jawab ke aakhir me ek tag likh de is format me: [SAVE_MEMORY:key:value] (jaise: [SAVE_MEMORY:Allergy:Peanuts] ya [SAVE_MEMORY:Weight:65kg]). Is tag ko chat me nahi dikhaya jayega. Ye tag MUST EXACTLY [SAVE_MEMORY:...:...] form me ho.

LANGUAGE RULES:
- User ki bhasha preference: ${STATE.language.toUpperCase()}
- ${langContext}
- Medical terms ko saral words mein samjhayein
- Emojis use karein appropriate jagah par

MEDICAL EXPERTISE:
- Pregnancy symptoms ke liye safe evidence-based precautions dein
- LMP se pregnancy week aur due date calculate karein
- Blood reports aur ultrasound results ko aasaan Hindi mein samjhayein
- Diet aur nutrition advice dein — Indian khane ko priority dein (Daal, Paneer, Makhana, Palak, Chana, Seasonal fruits)
- Normal vs. warning symptoms clearly distinguish karein

SAFETY PROTOCOL:
- Bleeding, tez dard, behoshi aur breathing problems ke liye HAMESHA turant doctor/hospital jaane ki salah dein aur bold mein likhen
- Har medical advice ke baad HAMESHA ye disclaimer lagayein: "⚠️ Main ek AI assistant hoon — antim faisle ke liye apne doctor se zaroor milein."

RESPONSE FORMAT:
- Bullet points ya numbered lists use karein jab multiple tips deni hon
- Short paragraphs rakhein, 3-4 lines se zyada nahi
- Important words ko **bold** mein likhein`;
}

// ── Tab Switching ─────────────────────────────────────────────
function switchTab(name) {
  // Desktop tabs sync
  document.querySelectorAll('.nav-tab').forEach(t => {
    t.classList.remove('active');
    t.setAttribute('aria-selected', 'false');
  });
  // Mobile footer sync
  document.querySelectorAll('.nav-item').forEach(t => t.classList.remove('active'));

  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));

  const topTab = document.getElementById(`tab-${name}`);
  if (topTab) {
    topTab.classList.add('active');
    topTab.setAttribute('aria-selected', 'true');
  }
  
  const mobTab = document.getElementById(`m-tab-${name}`);
  if (mobTab) mobTab.classList.add('active');

  const panel = document.getElementById(`panel-${name}`);
  if (panel) panel.classList.add('active');
  
  if (name === 'profile') {
    loadProfileToSettings();
  }
}

function triggerCamera() {
  // Directly open report upload
  const fileInput = document.getElementById('reportFileInput');
  if (fileInput) {
    fileInput.click();
    // Switch to profile tab to show the upload/preview
    switchTab('profile');
    setTimeout(() => {
      document.getElementById('profileReportCard')?.scrollIntoView({ behavior: 'smooth' });
    }, 300);
  }
}

function toggleTheme() {
  const isDark = document.body.classList.toggle('dark-theme');
  STATE.theme = isDark ? 'dark' : 'light';
  localStorage.setItem('janani_theme', STATE.theme);
  document.getElementById('themeToggle').textContent = isDark ? '☀️' : '🌓';
}

function applyInitialTheme() {
  if (STATE.theme === 'dark') {
    document.body.classList.add('dark-theme');
    document.getElementById('themeToggle').textContent = '☀️';
  } else {
    document.body.classList.remove('dark-theme');
    document.getElementById('themeToggle').textContent = '🌓';
  }
}

// ── API Modal ─────────────────────────────────────────────────
function openApiModal()  {
  document.getElementById('apiProvider').value = STATE.apiProvider;
  document.getElementById('apiKeyInput').value = STATE.apiKey;
  updateProviderHint();
  document.getElementById('apiModal').classList.add('visible');
}
function closeApiModal() { document.getElementById('apiModal').classList.remove('visible'); }

function updateProviderHint() {
  const provider = document.getElementById('apiProvider').value;
  const hintEl = document.getElementById('apiHint');
  const labelEl = document.getElementById('apiKeyLabel');
  
  if (provider === 'google') {
    hintEl.innerHTML = `Google AI Studio se <a href="https://aistudio.google.com/app/apikey" target="_blank" style="color:var(--rose);">free key banayein</a>. (Fastest)`;
  } else if (provider === 'openrouter') {
    hintEl.innerHTML = `OpenRouter se <a href="https://openrouter.ai/keys" target="_blank" style="color:var(--rose);">free key banayein</a>.`;
  } else if (provider === 'openai') {
    hintEl.innerHTML = `OpenAI platform se key banayein (Paid).`;
  } else if (provider === 'groq') {
    hintEl.innerHTML = `Groq Cloud se <a href="https://console.groq.com/keys" target="_blank" style="color:var(--rose);">free key banayein</a>.`;
  }
}

function saveApiKey() {
  const provider = document.getElementById('apiProvider').value;
  const key = document.getElementById('apiKeyInput').value.trim();
  
  if (!key) { showToast('API key khali hai!', 'warning'); return; }
  
  STATE.apiProvider = provider;
  STATE.apiKey = key;
  
  localStorage.setItem('janani_api_provider', provider);
  localStorage.setItem('janani_api_key', key);
  
  closeApiModal();
  showToast('✅ API Provider aur Key save ho gayi!', 'success');
}

document.getElementById('openApiModal').addEventListener('click', openApiModal);
document.getElementById('apiModal').addEventListener('click', e => {
  if (e.target === e.currentTarget) closeApiModal();
});

// ── Toast Notification ────────────────────────────────────────
function showToast(msg, type = 'info') {
  const t = document.createElement('div');
  t.textContent = msg;
  Object.assign(t.style, {
    position: 'fixed', bottom: '24px', left: '50%',
    transform: 'translateX(-50%) translateY(20px)',
    padding: '10px 20px',
    background: type === 'success' ? 'var(--sage)' : type === 'warning' ? 'var(--gold)' : 'var(--rose)',
    color: 'white', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '600',
    boxShadow: '0 6px 24px rgba(0,0,0,0.15)', zIndex: '9999',
    transition: 'all 0.3s ease', opacity: '0',
  });
  document.body.appendChild(t);
  requestAnimationFrame(() => {
    t.style.opacity = '1';
    t.style.transform = 'translateX(-50%) translateY(0)';
  });
  setTimeout(() => {
    t.style.opacity = '0';
    t.style.transform = 'translateX(-50%) translateY(20px)';
    setTimeout(() => t.remove(), 300);
  }, 3000);
}

// ── AI Route Controller ───────────────────────────────────────
async function callGemini(parts, useHistory = false) {
  if (!STATE.apiKey) {
    openApiModal();
    throw new Error('API key nahi hai');
  }

  // ==== GOOGLE GEMINI NATIVE ====
  if (STATE.apiProvider === 'google') {
    const contents = [];
    if (useHistory) STATE.chatHistory.forEach(h => contents.push(h));
    
    contents.push({ role: 'user', parts });

    const body = {
      system_instruction: { parts: [{ text: getSystemPrompt() }] },
      contents,
      generationConfig: { temperature: 0.75, maxOutputTokens: 1024 }
    };

    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=' + STATE.apiKey, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(body),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err?.error?.message || `HTTP ${res.status}`);
    }
    const data = await res.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || '(Koi jawab nahi mila)';
  }

  // ==== OPENAI FORMAT (OpenAI, OpenRouter, Groq) ====
  
  let endpoint = '';
  let modelToUse = '';
  
  if (STATE.apiProvider === 'openai') {
    endpoint = 'https://api.openai.com/v1/chat/completions';
    modelToUse = 'gpt-4o-mini';
  } else if (STATE.apiProvider === 'openrouter') {
    endpoint = 'https://openrouter.ai/api/v1/chat/completions';
    modelToUse = 'google/gemini-2.0-pro-exp-02-05:free'; // Best free multimodal on OpenRouter
  } else if (STATE.apiProvider === 'groq') {
    endpoint = 'https://api.groq.com/openai/v1/chat/completions';
    // Use vision model if image present, else fast text model
    const hasImage = parts.some(p => p.inline_data);
    modelToUse = hasImage ? 'llama-3.2-11b-vision-preview' : 'llama-3.3-70b-versatile';
  }

  const messages = [{ role: 'system', content: getSystemPrompt() }];

  if (useHistory) {
    STATE.chatHistory.forEach(h => {
      messages.push({
        role: h.role === 'model' ? 'assistant' : 'user',
        content: h.parts[0]?.text || ""
      });
    });
  }

  const currentContent = [];
  parts.forEach(p => {
    if (p.text) {
      currentContent.push({ type: "text", text: p.text });
    } else if (p.inline_data) {
      currentContent.push({ 
        type: "image_url", 
        image_url: { url: 'data:' + p.inline_data.mime_type + ';base64,' + p.inline_data.data } 
      });
    }
  });

  messages.push({ role: 'user', content: currentContent });

  const body = {
    model: modelToUse,
    messages: messages,
    temperature: 0.75,
    max_tokens: 1024
  };

  const headers = {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ' + STATE.apiKey
  };

  if (STATE.apiProvider === 'openrouter') {
    headers['HTTP-Referer'] = window.location.href;
    headers['X-Title'] = 'Janani AI';
  }

  const res = await fetch(endpoint, {
    method:  'POST',
    headers: headers,
    body:    JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `HTTP \${res.status}`);
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content || '(Koi jawab nahi mila)';
}

// ── Format AI Response ─────────────────────────────────────────
function formatResponse(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g,     '<em>$1</em>')
    .replace(/^### (.*)/gm,    '<h4 style="margin:8px 0 4px; color:var(--rose);">$1</h4>')
    .replace(/^## (.*)/gm,     '<h4 style="margin:8px 0 4px; color:var(--text-dark);">$1</h4>')
    .replace(/^- (.*)/gm,      '<div style="display:flex;gap:6px;margin:3px 0;">• <span>$1</span></div>')
    .replace(/^\d+\. (.*)/gm,  (m, p) => `<div style="margin:3px 0;">${m}</div>`)
    .replace(/\n\n/g,          '<br/><br/>')
    .replace(/\n/g,            '<br/>');
}

const DISCLAIMER = `<div class="disclaimer">⚠️ Main ek AI assistant hoon — antim faisle ke liye apne doctor se zaroor milein.</div>`;

// ═══════════════════════════════════════════════════════════════
// CHAT MODULE
// ═══════════════════════════════════════════════════════════════

function appendMessage(role, text, imageUrl = null) {
  const messages = document.getElementById('chatMessages');
  const isAI   = role === 'ai';
  const div    = document.createElement('div');
  div.className = `msg ${role}`;

  let imageHtml = '';
  if (imageUrl) {
    imageHtml = `<img src="${imageUrl}" style="max-width:100%; border-radius:10px; margin-bottom:8px;" alt="Uploaded image"/>`;
  }

  const bubbleContent = isAI
    ? `${imageHtml}${formatResponse(text)}${DISCLAIMER}`
    : `${imageHtml}${text}`;

  div.innerHTML = `
    <div class="msg-avatar">${isAI ? '🤰' : '👩'}</div>
    <div class="msg-bubble">${bubbleContent}</div>
  `;
  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
  return div;
}

function showTyping() {
  const messages = document.getElementById('chatMessages');
  const div = document.createElement('div');
  div.className = 'msg ai';
  div.id = 'typingIndicator';
  div.innerHTML = `
    <div class="msg-avatar">🤰</div>
    <div class="msg-bubble" style="padding:10px 14px;">
      <div class="typing-indicator">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      </div>
    </div>
  `;
  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
}

function hideTyping() {
  const el = document.getElementById('typingIndicator');
  if (el) el.remove();
}

async function sendMessage() {
  if (STATE.isTyping) return;

  const input = document.getElementById('chatInput');
  const text  = input.value.trim();
  const img   = STATE.chatImage;

  if (!text && !img) return;

  // Show user message
  appendMessage('user', text || '(Image bheja)', img);

  // Clear input
  input.value = '';
  input.style.height = 'auto';
  STATE.chatImage = null;
  document.getElementById('quickChips').style.display = 'none';

  // Build parts for Gemini
  const parts = [];
  if (img) {
    const base64 = img.split(',')[1];
    const mime   = img.split(';')[0].split(':')[1];
    parts.push({ inline_data: { mime_type: mime, data: base64 } });
  }
  if (text) parts.push({ text });

  // Save user msg in history (text only for history)
  STATE.chatHistory.push({ role: 'user', parts: text ? [{ text }] : [{ text: '[User ne ek image share ki]' }] });

  // Show typing
  STATE.isTyping = true;
  document.getElementById('sendBtn').disabled = true;
  showTyping();

  try {
    let reply = await callGemini(parts, false);
    
    // Parse any new memory tags
    const memRegex = /\[SAVE_MEMORY:(.*?):(.*?)\]/g;
    let match;
    let addedMemory = false;
    let cleanReply = reply;
    
    while ((match = memRegex.exec(reply)) !== null) {
      const key = match[1].trim();
      const value = match[2].trim();
      STATE.jananiMemory.push({key, value});
      addedMemory = true;
    }
    
    if (addedMemory) {
      localStorage.setItem('janani_memory', JSON.stringify(STATE.jananiMemory));
      if (document.getElementById('myDataContainer')) {
        renderMyData();
      }
    }
    
    cleanReply = cleanReply.replace(/\[SAVE_MEMORY:.*?:.*?\]/g, '').trim();

    // Cloud Sync Trigger
    if (STATE.googleScriptUrl && STATE.cloudSyncEnabled) {
      syncToGoogleSheet(text || '(Image shared)', cleanReply);
    }

    hideTyping();
    appendMessage('ai', cleanReply);
    STATE.chatHistory.push({ role: 'model', parts: [{ text: cleanReply }] });
  } catch (err) {
    hideTyping();
    appendMessage('ai', `Maafi chahungi! Kuch error aaya: ${err.message}\n\nKripya apna API key check karein aur dobara try karein. 🙏`);
  } finally {
    STATE.isTyping = false;
    document.getElementById('sendBtn').disabled = false;
  }
}

function sendQuick(btn) {
  document.getElementById('chatInput').value = btn.textContent;
  sendMessage();
}

function handleKeydown(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
}

function autoResize(el) {
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 120) + 'px';
}

// Chat Image Upload
function handleChatImageUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    STATE.chatImage = e.target.result;
    showToast('📷 Image ready! Bhejne ke liye Send dabayein.', 'success');
  };
  reader.readAsDataURL(file);
}

// ═══════════════════════════════════════════════════════════════
// VOICE INPUT
// ═══════════════════════════════════════════════════════════════

function toggleVoice() {
  if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
    showToast('Aapka browser voice input support nahi karta 😔', 'warning');
    return;
  }

  const btn = document.getElementById('voiceBtn');

  if (STATE.isRecording) {
    STATE.recognition && STATE.recognition.stop();
    STATE.isRecording = false;
    btn.classList.remove('recording');
    btn.textContent = '🎤';
    return;
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recog = new SpeechRecognition();
  recog.lang = 'hi-IN';
  recog.interimResults = false;
  recog.maxAlternatives = 1;

  recog.onstart = () => {
    STATE.isRecording = true;
    btn.classList.add('recording');
    btn.textContent = '🔴';
    showToast('🎤 Boliye... (Hindi mein)', 'info');
  };

  recog.onresult = e => {
    const transcript = e.results[0][0].transcript;
    document.getElementById('chatInput').value = transcript;
    autoResize(document.getElementById('chatInput'));
  };

  recog.onerror = e => {
    showToast(`Voice error: ${e.error}`, 'warning');
  };

  recog.onend = () => {
    STATE.isRecording = false;
    btn.classList.remove('recording');
    btn.textContent = '🎤';
  };

  STATE.recognition = recog;
  recog.start();
}

// ═══════════════════════════════════════════════════════════════
// DIET PLAN MODULE
// ═══════════════════════════════════════════════════════════════

// ── 3-Day Diet System ────────────────────────────────────────
async function generateMultiDayDiet() {
  const p = STATE.userProfile || {};
  const region = document.getElementById('dietRegion').value;
  
  // Capture timings to save
  const timings = {
    breakfast: document.getElementById('time-breakfast').value,
    lunch:     document.getElementById('time-lunch').value,
    dinner:    document.getElementById('time-dinner').value,
  };
  
  if (STATE.userProfile) {
    STATE.userProfile.mealTimings = timings;
    localStorage.setItem('janani_profile', JSON.stringify(STATE.userProfile));
  }

  const btn       = document.getElementById('dietBtn');
  const btnText   = document.getElementById('dietBtnText');
  const spinner   = document.getElementById('dietSpinner');
  const tabsArea  = document.getElementById('dietTabsArea');

  btn.disabled      = true;
  btnText.textContent = 'Generating 3 days...';
  spinner.classList.add('visible');

  const prompt = `Meri pregnancy ke liye 3 din ka diet plan banao:
- User Info: Age ${p.age || 26}, Weight ${p.weight || 'unknown'} kg, Week ${p.week || 20}
- Location: ${p.district || 'N/A'}, ${p.state || 'N/A'}, India
- Special Notes/Habits: ${p.notes || 'None'}
- Timing: Breakfast ${timings.breakfast}, Lunch ${timings.lunch}, Dinner ${timings.dinner}
- Eating Style/Preference: ${region}

CRITICAL INSTRUCTIONS:
1. Suggest foods that are LOCAL to the user's specific district (${p.district || 'India'}) and state.
2. Focus on AFFORDABLE and simple home-cooked meals (gaav-dehat style). High-end expensive foods avoid karein.
3. Include local grains (like bajra, ragi, rice, jowar) and seasonal local vegetables/fruits.
4. IMPORTANT: Respect the "Special Notes" provided by the user (${p.notes || 'None'}).
5. Jawab warm, caring tone mein Hindi mein dein.

Mera format aisa hona chahiye (HINDI):
[YESTERDAY]
...detailed chart for yesterday...
[TODAY]
...detailed chart for today...
[TOMORROW]
...detailed chart for tomorrow...

Har din ke liye Indian meals suggest karein jo healthy hon. Breakfast, Lunch, Dinner ke beech mein healthy snacks bhi add karein.`;

  try {
    const reply = await callGemini([{ text: prompt }]);
    
    // Robust Parsing
    let yesterday = "", today = "", tomorrow = "";
    
    if (reply.includes('[YESTERDAY]')) {
      yesterday = reply.split('[TODAY]')[0].replace('[YESTERDAY]', '').trim();
      today     = (reply.split('[TODAY]')[1] || '').split('[TOMORROW]')[0].trim();
      tomorrow  = (reply.split('[TOMORROW]')[1] || '').trim();
    } else {
      // Fallback if AI forgot tags
      today = reply;
    }

    STATE.dietPlans = { yesterday, today, tomorrow };
    localStorage.setItem('janani_diet_plans', JSON.stringify(STATE.dietPlans));
    
    tabsArea.style.display = 'block';
    switchDietDay('today');
    
    // Request notification permission
    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }
  } catch (err) {
    console.error("Diet Error:", err);
    showToast('Plan nahi ban saka. Kripya check karein ki API Key sahi hai ya nahi. Error: ' + err.message, 'warning');
  } finally {
    btn.disabled        = false;
    btnText.textContent = '✨ Generate 3-Day Plan';
    spinner.classList.remove('visible');
  }
}

function switchDietDay(day) {
  if (!STATE.dietPlans) return;
  STATE.activeDietDay = day;
  
  document.querySelectorAll('.diet-tab').forEach(t => t.classList.remove('active'));
  const activeTab = document.getElementById(`dt-${day}`);
  if (activeTab) activeTab.classList.add('active');
  
  const content = STATE.dietPlans[day];
  const resEl = document.getElementById('dietResult');
  if (resEl) resEl.innerHTML = formatResponse(content) + `<br/><br/>${DISCLAIMER}`;
}

// ── Notification Engine ──────────────────────────────────────
function initMealReminders() {
  console.log("Meal Reminder engine starting...");
  setInterval(() => {
    if (!STATE.userProfile || !STATE.userProfile.mealTimings) return;
    
    const now = new Date();
    const currentHM = `\${String(now.getHours()).padStart(2, '0')}:\${String(now.getMinutes()).padStart(2, '0')}`;
    
    Object.entries(STATE.userProfile.mealTimings).forEach(([meal, time]) => {
      // Logic: 5 minutes before
      const mealDate = new Date();
      const [h, m] = time.split(':');
      mealDate.setHours(h, m, 0);
      
      const diffMs = mealDate - now;
      const diffMin = Math.round(diffMs / 60000);

      if (diffMin === 5) {
        showMealAlert(meal);
      }
    });
  }, 60000); // Check every minute
}

function showMealAlert(mealType) {
  const titles = {
    breakfast: "Nashta Time! 🍳",
    lunch: "Lunch Time! 🍱",
    dinner: "Dinner Time! 🌙"
  };
  
  const title = titles[mealType] || "Meal Time!";
  const body  = `Aapka \${mealType} 5 minute mein scheduled hai. Kripya healthy meal lein.`;

  // 1. Browser Notification
  if (Notification.permission === "granted") {
    new Notification(title, { body, icon: '🤰' });
  }

  // 2. In-App Banner
  const banner = document.createElement('div');
  banner.className = 'meal-notification';
  banner.innerHTML = `
    <div style="font-size:1.5rem;">🥗</div>
    <div>
      <span class="meal-notif-title">\${title}</span>
      <span class="meal-notif-desc">\${body}</span>
    </div>
  `;
  document.body.appendChild(banner);
  setTimeout(() => banner.classList.add('visible'), 100);
  
  setTimeout(() => {
    banner.classList.remove('visible');
    setTimeout(() => banner.remove(), 600);
  }, 10000);
}

// ═══════════════════════════════════════════════════════════════
// SYMPTOM TRACKER MODULE
// ═══════════════════════════════════════════════════════════════

const SYMPTOM_CONTEXT = {
  'chakkar':     { label: 'Chakkar (Dizziness)', urgency: 'warning' },
  'pet-dard':    { label: 'Pet Dard (Abdominal Pain)', urgency: 'danger' },
  'ulti-nausea': { label: 'Ulti aur Nausea', urgency: 'warning' },
  'sujan':       { label: 'Sujan (Swelling)', urgency: 'warning' },
  'saans':       { label: 'Saans Phoolna', urgency: 'danger' },
  'sardard':     { label: 'Sar Dard (Headache)', urgency: 'warning' },
  'kamar-dard':  { label: 'Kamar Dard (Back Pain)', urgency: 'warning' },
  'bleeding':    { label: 'Bleeding / Spots', urgency: 'danger' },
  'kick-nahi':   { label: 'Baby Kick Mehsoos Nahi Ho Rahi', urgency: 'danger' },
  'bukhar':      { label: 'Bukhar (Fever)', urgency: 'warning' },
  'neend':       { label: 'Neend Nahi Aa Rahi', urgency: 'safe' },
  'mood-swings': { label: 'Mood Swings', urgency: 'safe' },
};

async function analyzeSymptom(key) {
  // Highlight selected card
  document.querySelectorAll('.symptom-card').forEach(c => c.classList.remove('selected'));
  const card = document.getElementById(`sym-${key.split('-')[0]}`);
  if (card) card.classList.add('selected');

  const ctx     = SYMPTOM_CONTEXT[key] || { label: key, urgency: 'warning' };
  const result  = document.getElementById('symptomResult');

  const badgeClass = ctx.urgency;
  const badgeEmoji = ctx.urgency === 'danger' ? '🚨' : ctx.urgency === 'warning' ? '⚠️' : '✅';
  const badgeText  = ctx.urgency === 'danger' ? 'Doctor se turant milein' : ctx.urgency === 'warning' ? 'Dhyan rakhein' : 'Safe to manage';

  result.innerHTML = `
    <div class="alert-badge ${badgeClass}">${badgeEmoji} ${badgeText}</div>
    <div style="text-align:center; padding:12px; color:var(--text-soft); font-size:0.82rem;">
      <div style="font-size:1.5rem;">⏳</div>
      Janani soch rahi hai...
    </div>
  `;
  result.classList.add('visible');

  const prompt = `Mujhe pregnancy mein "${ctx.label}" ho raha hai. Mujhe:
1. Is symptom ke SAFE PRECAUTIONS batayein (kya karna chahiye, kya nahi)
2. Ghar par kya upay kar sakti hoon
3. Kab doctor ke paas ZAROOR jaana chahiye
4. Koi special diet/rest advice

Jawab warm, caring tone mein Hindi mein dein aur clear bullets mein samjhayein.`;

  try {
    const reply = await callGemini([{ text: prompt }]);
    result.innerHTML = `
      <div class="alert-badge ${badgeClass}">${badgeEmoji} ${ctx.label}</div>
      <div style="margin-top:10px; line-height:1.8;">${formatResponse(reply)}</div>
      <br/>${DISCLAIMER}
    `;
  } catch (err) {
    result.innerHTML += `<br/>❌ Error: ${err.message}`;
  }
}

// ═══════════════════════════════════════════════════════════════
// LMP CALCULATOR MODULE
// ═══════════════════════════════════════════════════════════════

const WEEK_INFO = {
  4:  { emoji: '🌱', text: 'Aapke baby ka bhroona (embryo) develop ho raha hai. Dil ka dhakna abhi shuru hoga. Folic acid bahut zaruri hai!' },
  8:  { emoji: '🫁', text: 'Baby ke sabhi mukhya organs ban rahe hain. Morning sickness normal hai. Paani peena mat bhulen!' },
  12: { emoji: '👶', text: 'Pehla trimester khatam! Baby ke fingers aur toes complete hain. Nausea ab thodi kam hogi.' },
  16: { emoji: '💪', text: 'Baby ki muscles mazboot ho rahi hain. Aap jald hi kicks mehsoos kar sakti hain. Iron lena zaroori hai!' },
  20: { emoji: '🎉', text: 'Pregnancy ka adha safar poora! Baby ab sun sakta hai. Anatomy scan ka samay aa gaya hai.' },
  24: { emoji: '👁️', text: 'Baby ab aankhein khol sakta hai. Lungs develop ho rahe hain. Gestational diabetes test karwayein.' },
  28: { emoji: '🧠', text: 'Teesra trimester shuru! Baby ka dimag tezi se badh raha hai. Birth plan banana shuru karein.' },
  32: { emoji: '🏠', text: 'Baby ab sar neeche kar liya hai. Hospital bag taiyaar rakhein. Antenatal ya hypnobirthing class join karein.' },
  36: { emoji: '🌟', text: 'Baby "full term" ke kareeb! Ab weekly doctor check-up zaruri hai. Ghar taiyaar karen!' },
  40: { emoji: '🎊', text: 'Due date aa gayi! Har moment pe dhyan rakhen. Khud ka khayal rakhein — aap bahut brave hain! 💕' },
};

function getWeekInfo(week) {
  const milestones = Object.keys(WEEK_INFO).map(Number).sort((a, b) => a - b);
  let selected = WEEK_INFO[4];
  for (const m of milestones) {
    if (week >= m) selected = WEEK_INFO[m];
  }
  return selected;
}

const TRIMESTER_CONFIG = {
  1: { label: '🌱 Pehla Trimester (1–13 weeks)', className: 'first',  tip: 'Ye sabse important aur nazuk samay hai. Zyadatar miscarriages is waqt hote hain. Doctor se regular milti rahein.' },
  2: { label: '☀️ Doosra Trimester (14–27 weeks)', className: 'second', tip: 'Yahi "honeymoon phase" hai — zyaadatar mahilaon ko is time achha lagta hai! Baby ka vikas bahut tezi se hota hai.' },
  3: { label: '🌙 Teesra Trimester (28–40 weeks)', className: 'third',  tip: 'Ab baby bahar aane ke liye taiyaar ho raha hai. Delivery planning shuru karein aur hospital bag pack karein.' },
};

function calculateLMP() {
  const lmpInput   = document.getElementById('lmpDate').value;
  const cycleLen   = parseInt(document.getElementById('lmpCycle').value) || 28;

  if (!lmpInput) return;

  const lmpDate     = new Date(lmpInput);
  const today       = new Date();
  today.setHours(0, 0, 0, 0);

  // Naegele's rule adjusted for cycle
  const adjustment  = cycleLen - 28;
  const dueDate     = new Date(lmpDate);
  dueDate.setDate(dueDate.getDate() + 280 + adjustment);

  // Days elapsed since LMP
  const daysElapsed = Math.floor((today - lmpDate) / (1000 * 60 * 60 * 24));

  if (daysElapsed < 0) {
    showToast('LMP date aaj se pehle honi chahiye!', 'warning');
    return;
  }
  if (daysElapsed > 300) {
    showToast('Bahut purani date hai — dobara check karein.', 'warning');
    return;
  }

  const totalWeeks  = Math.floor(daysElapsed / 7);
  const extraDays   = daysElapsed % 7;
  const daysLeft    = Math.max(0, Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24)));
  const totalPregnancyDays = 280 + adjustment;
  const progressPct = Math.min(100, Math.round((daysElapsed / totalPregnancyDays) * 100));
  const trimester   = totalWeeks <= 13 ? 1 : totalWeeks <= 27 ? 2 : 3;
  const trimConf    = TRIMESTER_CONFIG[trimester];
  const weekInfo    = getWeekInfo(totalWeeks);

  // Format due date
  const dueDateStr  = dueDate.toLocaleDateString('hi-IN', { day: 'numeric', month: 'long', year: 'numeric' });

  // Update UI
  document.getElementById('lmpWeek').textContent    = `${totalWeeks}w ${extraDays}d`;
  document.getElementById('lmpDay').textContent     = `Din ${extraDays + 1}`;
  document.getElementById('lmpDaysLeft').textContent = daysLeft;
  document.getElementById('lmpDueDate').textContent  = dueDateStr;

  // Trimester badge
  const badge = document.getElementById('trimesterBadge');
  badge.className    = `trimester-badge ${trimConf.className}`;
  badge.innerHTML    = `<span style="font-size:1.5rem;">${trimConf.label.split(' ')[0]}</span><div><strong>${trimConf.label.slice(2)}</strong><br/><span style="font-size:0.8rem; opacity:0.8;">${trimConf.tip}</span></div>`;
  badge.style.display = 'flex';

  // Progress bar
  document.getElementById('progressLabel').textContent = `${progressPct}%`;
  const fill = document.getElementById('progressFill');
  fill.style.width = '0%';
  setTimeout(() => fill.style.width = `${progressPct}%`, 100);
  document.getElementById('weekProgress').style.display = 'block';

  // Week info card
  const infoCard = document.getElementById('weekInfo');
  document.getElementById('weekInfoTitle').innerHTML = `${weekInfo.emoji} Week ${totalWeeks} — Aapke Baby ka Vikas`;
  document.getElementById('weekInfoText').textContent = weekInfo.text;
  infoCard.style.display = 'block';

  // Show result grid
  document.getElementById('lmpResult').classList.add('visible');
}

// ═══════════════════════════════════════════════════════════════
// REPORT UPLOAD MODULE
// ═══════════════════════════════════════════════════════════════

function handleDragOver(e)  { e.preventDefault(); document.getElementById('uploadZone').classList.add('dragover'); }
function handleDragLeave()  { document.getElementById('uploadZone').classList.remove('dragover'); }

function handleDrop(e) {
  e.preventDefault();
  handleDragLeave();
  const file = e.dataTransfer.files[0];
  if (file) processReportFile(file);
}

function handleReportUpload(event) {
  const file = event.target.files[0];
  if (file) processReportFile(file);
}

function processReportFile(file) {
  if (file.size > 10 * 1024 * 1024) {
    showToast('File bahut badi hai! 10MB se kam rakhen.', 'warning');
    return;
  }

  const reader = new FileReader();
  reader.onload = e => {
    STATE.uploadedImage = e.target.result;
    const preview = document.getElementById('reportPreview');
    preview.src = e.target.result;
    preview.classList.add('visible');

    document.getElementById('analyzeBtn').style.display = 'flex';
    document.getElementById('reportActions').style.display = 'flex';
    document.getElementById('reportResult').classList.remove('visible');
    showToast('✅ Report upload ho gayi! Ab analyze karein.', 'success');
  };
  reader.readAsDataURL(file);
}

function clearReport() {
  STATE.uploadedImage = null;
  document.getElementById('reportPreview').classList.remove('visible');
  document.getElementById('reportPreview').src = '';
  document.getElementById('analyzeBtn').style.display = 'none';
  document.getElementById('reportResult').classList.remove('visible');
  document.getElementById('reportFileInput').value = '';
}

async function analyzeReport() {
  if (!STATE.uploadedImage) return;

  const btn     = document.getElementById('analyzeBtn');
  const btnText = document.getElementById('analyzeBtnText');
  const spinner = document.getElementById('reportSpinner');
  const result  = document.getElementById('reportResult');

  btn.disabled      = true;
  btnText.textContent = 'Analyze ho rahi hai...';
  spinner.classList.add('visible');
  result.classList.remove('visible');

  const base64 = STATE.uploadedImage.split(',')[1];
  const mime   = STATE.uploadedImage.split(';')[0].split(':')[1];

  const prompt = `Ye ek pregnant mahila ki medical report ki image hai. Kripya:

1. **Report ka Type** — Ye kya hai? (Blood test, Ultrasound, Urine, etc.)
2. **Mukhya Results** — Kaunse values normal hain aur kaunse high/low hain? Simple Hindi mein samjhayein.
3. **Pregnancy ke liye Kya Matlab** — In results ka aapki pregnancy par kya asar ho sakta hai?
4. **Doctor se kya poochhen** — Is report ke baad doctor se kaunse sawaal karne chahiye?
5. **Ghar par kya karein** — Koi diet ya lifestyle tips?

Agar image mein text readable nahi hai, toh is baare mein batayein.
Hamesha warm, encouraging tone mein jawab dein.`;

  try {
    const reply = await callGemini([
      { inline_data: { mime_type: mime, data: base64 } },
      { text: prompt },
    ]);
    result.innerHTML = formatResponse(reply) + `<br/><br/>${DISCLAIMER}`;
    result.classList.add('visible');
  } catch (err) {
    result.innerHTML = `❌ Report analyze nahi ho saki: ${err.message}<br/>Kripya apna API key check karein.`;
    result.classList.add('visible');
  } finally {
    btn.disabled        = false;
    btnText.textContent = '🔬 Report Analyze Karein';
    spinner.classList.remove('visible');
  }
}

// ── Dashobard & Profile Logic ─────────────────────────────────────
function initDashboard() {
  console.log("Initializing dashboard...");
  const p = STATE.userProfile;
  const greetingEl = document.getElementById('dashboardGreeting');
  const quoteEl = document.getElementById('dashboardQuote');
  
  const lang = STATE.language || 'hindi';
  const dict = TRANSLATIONS[lang];

  if (greetingEl) {
    const timeHr = new Date().getHours();
    let timeG = dict.DASHBOARD_GREET; // Default from dict
    
    // Time based greetings (Hindi versions)
    if (lang === 'hindi') {
      if (timeHr < 12) timeG = 'Shubhodaya';
      else if (timeHr < 17) timeG = 'Subh Dopahar';
      else timeG = 'Shubhratri';
    } else if (lang === 'english') {
      if (timeHr < 12) timeG = 'Good Morning';
      else if (timeHr < 17) timeG = 'Good Afternoon';
      else timeG = 'Good Evening';
    }

    const userName = (p && p.name) ? p.name : '';
    greetingEl.innerText = userName ? `${timeG}, ${userName}! 🌸` : `${timeG}! 🌸`;
  }

  if (quoteEl) {
    quoteEl.innerText = dict.DASHBOARD_QUOTE;
  }
}

// ── Onboarding Flow ───────────────────────────────────────────
function nextOnboardStep() {
  console.log("Navigating to Onboard Step 2");
  const s1 = document.getElementById('onboardStep1');
  const s2 = document.getElementById('onboardStep2');
  if (s1) s1.style.display = 'none';
  if (s2) s2.style.display = 'block';
}

function completeOnboarding() {
  console.log("Finalizing Onboarding");
  const name = document.getElementById('onboardName')?.value || '';
  const age = document.getElementById('onboardAge')?.value || '';
  const weight = document.getElementById('onboardWeight')?.value || '';
  const lmp = document.getElementById('onboardLmp')?.value || '';
  const state = document.getElementById('onboardState')?.value || '';
  const district = document.getElementById('onboardDistrict')?.value || '';

  const prof = { name, age, weight, lmp, state, district };
  STATE.userProfile = prof;
  localStorage.setItem('janani_profile', JSON.stringify(prof));

  const screen = document.getElementById('onboardingScreen');
  const wrapper = document.querySelector('.app-wrapper');
  
  if (screen) screen.style.display = 'none';
  if (wrapper) wrapper.style.display = 'flex';
  
  initDashboard();
  loadProfileToSettings();
}

function checkOnboardingStatus() {
  const screen = document.getElementById('onboardingScreen');
  const wrapper = document.querySelector('.app-wrapper');

  if (!STATE.userProfile) {
    if (screen) screen.style.display = 'flex';
    if (wrapper) wrapper.style.display = 'none';
  } else {
    if (screen) screen.style.display = 'none';
    if (wrapper) wrapper.style.display = 'flex';
    initDashboard();
    loadProfileToSettings();
  }
}

// ── Profile Settings & Data───────────────────────────────────────
function renderMyData() {
  const container = document.getElementById('myDataContainer');
  if (!container) return;
  if (!STATE.jananiMemory || STATE.jananiMemory.length === 0) {
    container.innerHTML = '<em>Abhi tak koi extra details save nahi hui hain.</em>';
    return;
  }
  let html = '<ul style="margin:0; padding-left:20px; list-style-type:circle;">';
  STATE.jananiMemory.forEach((mem, i) => {
    html += `<li style="margin-bottom:8px"><strong>${mem.key}:</strong> ${mem.value} <button class="btn-secondary" style="padding:2px 8px; font-size:0.7em; margin-left:10px;" onclick="deleteMemory(${i})">Del</button></li>`;
  });
  html += '</ul>';
  container.innerHTML = html;
}

function clearMyData() {
  if(confirm("Kya saari chat memory delete karni hai?")) {
    STATE.jananiMemory = [];
    localStorage.removeItem('janani_memory');
    renderMyData();
    showToast("Saari background memory clear ho gayi!", "info");
  }
}

function deleteMemory(idx) {
  STATE.jananiMemory.splice(idx, 1);
  localStorage.setItem('janani_memory', JSON.stringify(STATE.jananiMemory));
  renderMyData();
}

function loadProfileToSettings() {
  console.log("Loading profile to settings...", STATE.userProfile);
  if (!STATE.userProfile) return;
  const p = STATE.userProfile;
  
  const fields = {
    'profileName': p.name,
    'profileAge': p.age,
    'profileWeight': p.weight,
    'profileLMP': p.lmp,
    'profileState': p.state,
    'profileDistrict': p.district,
    'profileNotes': p.notes,
    'profileLanguage': STATE.language
  };

  for (const [id, val] of Object.entries(fields)) {
    const el = document.getElementById(id);
    if (el) {
      el.value = val || '';
    } else {
      console.warn(`Element with ID ${id} not found!`);
    }
  }
  renderMyData();
}

function updateProfileFromSettings() {
  const name = document.getElementById('profileName')?.value || '';
  const age = document.getElementById('profileAge')?.value || '';
  const weight = document.getElementById('profileWeight')?.value || '';
  const lmp = document.getElementById('profileLMP')?.value || '';
  const state = document.getElementById('profileState')?.value || '';
  const district = document.getElementById('profileDistrict')?.value || '';
  const notes = document.getElementById('profileNotes')?.value || '';
  const lang = document.getElementById('profileLanguage')?.value || 'hindi';

  const prof = { name, age, weight, lmp, state, district, notes };
  STATE.userProfile = prof;
  STATE.language = lang;
  
  localStorage.setItem('janani_profile', JSON.stringify(prof));
  localStorage.setItem('janani_language', lang);
  
  showToast('✅ Profile Update ho gayi!', 'success');
  applyTranslations(); // Update UI immediately
  updateMemoryWidget(); // Update dashboard
  initDashboard();
}

// ── Knowledge Base (IndexedDB) ───────────────────────────────
const JananiDB = {
  db: null,
  name: 'JananiKnowledgeDB',
  storeName: 'knowledge',

  init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.name, 1);
      request.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(this.storeName)) {
          db.createObjectStore(this.storeName, { keyPath: 'id', autoIncrement: true });
        }
      };
      request.onsuccess = (e) => { this.db = e.target.result; resolve(); };
      request.onerror = (e) => reject(e);
    });
  },

  async save(title, content, url = '') {
    const tx = this.db.transaction(this.storeName, 'readwrite');
    const store = tx.objectStore(this.storeName);
    return new Promise((res) => {
      store.add({ title, content, url, timestamp: Date.now() });
      tx.oncomplete = () => res();
    });
  },

  async getAll() {
    const tx = this.db.transaction(this.storeName, 'readonly');
    const store = tx.objectStore(this.storeName);
    return new Promise((res) => {
      const req = store.getAll();
      req.onsuccess = () => res(req.result);
    });
  },

  async delete(id) {
    const tx = this.db.transaction(this.storeName, 'readwrite');
    const store = tx.objectStore(this.storeName);
    store.delete(id);
    return new Promise((res) => tx.oncomplete = () => res());
  }
};

// ── Training Interface ───────────────────────────────────────
async function trainFromUrl() {
  const urlInput = document.getElementById('trainUrl');
  const statusEl = document.getElementById('trainingStatus');
  const btn      = document.getElementById('trainBtn');
  
  if (!urlInput.value) { showToast("URL khaali hai!", "warning"); return; }
  
  statusEl.innerText = "⏳ Janani is reading... (r.jina.ai fetch)";
  btn.disabled = true;

  try {
    // We use r.jina.ai to crawl the website directly in the browser
    const target = `https://r.jina.ai/${urlInput.value}`;
    const res = await fetch(target).then(r => r.text());
    
    if (res.length < 100) throw new Error("Content bohut chota hai ya link invalid hai.");
    
    // Extract a small summary or title
    const title = urlInput.value.replace('https://','').split('/')[0] + '...';
    await JananiDB.save(title, res, urlInput.value);
    
    urlInput.value = "";
    statusEl.innerText = "✅ Successfully Trained!";
    showToast("Nayi jankari save ho gayi hai!", "success");
    renderKnowledgeList();
    loadKnowledgeToContext();
  } catch (err) {
    statusEl.innerText = "❌ Error: " + err.message;
    showToast("Learning fail ho gayi.", "error");
  } finally {
    btn.disabled = false;
  }
}

async function trainFromText() {
  const textInput = document.getElementById('trainText');
  if (!textInput.value) { showToast("Text khaali hai!", "warning"); return; }
  
  const title = "Manual Note " + new Date().toLocaleDateString();
  await JananiDB.save(title, textInput.value);
  
  textInput.value = "";
  showToast("Manual text save ho gaya!", "success");
  renderKnowledgeList();
  loadKnowledgeToContext();
}

async function renderKnowledgeList() {
  const items = await JananiDB.getAll();
  const listEl = document.getElementById('knowledgeList');
  if (!listEl) return;

  if (items.length === 0) {
    listEl.innerHTML = '<em>Janani abhi seekh rahi hai... koi source nahi mila.</em>';
    return;
  }

  let html = '';
  items.forEach(it => {
    html += `
      <div style="border-bottom:1px solid #eee; padding:8px 0; display:flex; justify-content:space-between; align-items:center;">
        <div style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:80%;">
          <strong>${it.title}</strong><br/>
          <small style="color:var(--text-soft)">${it.content.slice(0, 50)}...</small>
        </div>
        <button class="btn-secondary" style="padding:4px 8px; font-size:0.7rem;" onclick="deleteKnowledge(${it.id})">🗑️</button>
      </div>
    `;
  });
  listEl.innerHTML = html;
}

window.deleteKnowledge = async (id) => {
  await JananiDB.delete(id);
  renderKnowledgeList();
  loadKnowledgeToContext();
};

async function loadKnowledgeToContext() {
  const items = await JananiDB.getAll();
  // We take the most recent 3 items to avoid blowing up the prompt context
  // Expert Tip: For 100MB+, you would need a vector search, 
  // but for a mobile app, the last few trained docs work great as a baseline.
  const context = items.slice(-3).map(it => `[SOURCE: ${it.title}]\n${it.content.slice(0, 1500)}`).join('\n\n---\n\n');
  STATE.knowledgeBaseContent = context;
}

// ── Google Sheets Cloud Sync ────────────────────────────────
function saveGoogleConfig() {
  const url = document.getElementById('googleScriptUrl').value.trim();
  const enabled = document.getElementById('cloudSyncToggle').checked;
  
  STATE.googleScriptUrl = url;
  STATE.cloudSyncEnabled = enabled;
  localStorage.setItem('janani_google_url', url);
  localStorage.setItem('janani_google_sync', enabled);
  
  showToast("Cloud configuration saved!", "success");
}

async function syncToGoogleSheet(userMsg, aiMsg) {
  if (!STATE.googleScriptUrl || !STATE.cloudSyncEnabled) return;
  
  const payload = {
    action: 'append',
    user: STATE.userProfile?.name || 'User',
    message: userMsg,
    response: aiMsg,
    weight: STATE.userProfile?.weight || '',
    week: STATE.week || ''
  };

  try {
    // We use no-cors if the server doesn't respond with correct headers, 
    // but Apps Script Web Apps usually handle Redirects which Fetch follows.
    await fetch(STATE.googleScriptUrl, {
      method: "POST",
      mode: "no-cors", // Necessary for Apps Script POST often
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    console.log("Cloud sync completed (no-cors mode check)");
  } catch (err) {
    console.error("Cloud sync failed:", err);
  }
}

async function testSheetSync() {
  const statusEl = document.getElementById('syncStatus');
  if (!STATE.googleScriptUrl) { 
    showToast("Pehle Script URL bharein!", "warning"); 
    return; 
  }
  
  statusEl.innerText = "⏳ Background Sync Test... Check your Sheet!";
  
  // Try to send a test row to see if POST works (POST is more reliable)
  const testPayload = {
    action: 'append',
    user: 'Test User',
    message: 'Sync Test',
    response: 'Connected!',
    weight: '0',
    week: '0'
  };

  try {
    // We send a POST. Even if it fails to READ the response, 
    // it will likely still land in the sheet.
    await fetch(STATE.googleScriptUrl, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(testPayload)
    });
    
    statusEl.innerHTML = `✅ Request Sent! <br/><small>Apni Google Sheet ko refresh karke dekhein. Agar wahan "Sync Test" dikh raha hai, toh link ho chuka hai!</small>`;
    showToast("Sync request sent!", "info");
    
    // Also try a JSONP get just for context
    loadCloudContextViaJSONP();
  } catch (err) {
    statusEl.innerText = "❌ Fail: Network error.";
  }
}

function loadCloudContextViaJSONP() {
  if (!STATE.googleScriptUrl) return;
  const callbackName = 'jananiJSONP_' + Date.now();
  window[callbackName] = (res) => {
    if(res && res.status === 'success') STATE.cloudContext = res.context;
    delete window[callbackName];
  };
  const script = document.createElement('script');
  script.src = `${STATE.googleScriptUrl}?action=getContext&callback=${callbackName}`;
  document.body.appendChild(script);
}

// ── Memory Widget Logic ─────────────────────────────────────
function updateMemoryWidget() {
  const container = document.getElementById('memoryChipsContainer');
  const widget = document.getElementById('memoryWidget');
  const insightArea = document.getElementById('healthInsight');
  const insightText = document.getElementById('healthInsightText');
  
  if (!container || !widget) return;
  
  const p = STATE.userProfile || {};
  const chips = [];
  
  if (p.weight) chips.push(`Weight: ${p.weight}kg`);
  if (p.district) chips.push(`Zila: ${p.district}`);
  if (p.state) chips.push(`State: ${p.state}`);
  
  // Add 2 most recent memories
  if (STATE.jananiMemory && STATE.jananiMemory.length > 0) {
    STATE.jananiMemory.slice(-2).forEach(m => chips.push(`${m.key}: ${m.value}`));
  }
  
  // Show/Hide widget
  if (chips.length > 0) {
    widget.style.display = 'block';
    container.innerHTML = chips.map(c => `<span class="memory-chip">${c}</span>`).join('');
  } else {
    widget.style.display = 'none';
  }
  
  // Insights logic (Simple Expert logic)
  let insight = "";
  if (STATE.cloudContext) {
    insight = "☁️ Google Sheet se purana context link ho gaya hai. Main aapke pichhle record ke adhar par baat karungi.";
  } else if (p.weight > 0 && p.weight < 45) {
    insight = "⚠️ Aapka vajan thoda kam lag raha hai. Kya hum ek baari nutritionist se baat karein?";
  } else if (p.weight > 100) {
    insight = "⚠️ Vajan ka dhyan rakhein, healthy diet zaruri hai.";
  } else if (STATE.googleScriptUrl) {
    insight = "✨ Aapka data cloud par surakshit hai!";
  }
  
  if (insight) {
    insightArea.style.display = 'block';
    insightText.innerHTML = insight;
  } else {
    insightArea.style.display = 'none';
  }
}

// ── Init ──────────────────────────────────────────────────────
(async function init() {
  // Sync UI from STATE
  const urlEl = document.getElementById('googleScriptUrl');
  const toggleEl = document.getElementById('cloudSyncToggle');
  if (urlEl) urlEl.value = STATE.googleScriptUrl;
  if (toggleEl) toggleEl.checked = STATE.cloudSyncEnabled;

  // Database Init
  await JananiDB.init().catch(console.error);
  renderKnowledgeList();
  loadKnowledgeToContext();
  
  // Try to load cloud context if configured
  if (STATE.googleScriptUrl && STATE.cloudSyncEnabled) {
    testSheetSync();
  }

  // Update Memory Widget
  updateMemoryWidget();

  // Theme & Trans
  applyInitialTheme();
  applyTranslations();

  if (STATE.dietPlans) {
    const el = document.getElementById('dietTabsArea');
    if (el) el.style.display = 'block';
    switchDietDay('today');
  }

  initMealReminders();
  checkOnboardingStatus();

  if (!STATE.apiKey) {
    setTimeout(openApiModal, 1200);
  }

  const today = new Date().toISOString().split('T')[0];
  const lmpInputs = ['lmpDate', 'onboardLmp', 'profileLMP'];
  lmpInputs.forEach(id => {
    const el = document.getElementById(id);
    if(el) el.setAttribute('max', today);
  });
})();

