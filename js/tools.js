/* =========================================================
   NEXORA — AI Workspace (Demo Mode) & 10 Smart Utilities
   NOTE: Real AI API calls must go through a secure backend proxy.
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  const { toast, logActivity } = window.NEXORA;

  /* ---------- AI WORKSPACE DEMO TOOLS ---------- */
  const aiTemplates = {
    writer: (text) => `✨ Polished Draft (AI Demo):\n\n${text}\n\nKey Takeaway: Focus on clarity, strong action verbs, and a concise closing statement to maximize reader engagement.\n\n[Demo Mode: Connect a secure backend AI endpoint for live LLM generation.]`,
    summarizer: (text) => {
      const words = text.trim().split(/\s+/);
      const snippet = words.slice(0, Math.min(24, words.length)).join(' ');
      return `📌 Concise Summary (${words.length} words analyzed):\n• Core idea: ${snippet}${words.length > 24 ? '...' : ''}\n• Action item: Prioritize the main objective and review supporting details.\n• Estimated reading time saved: ~${Math.max(1, Math.round(words.length / 40))} min.`;
    },
    email: (text) => `Subject: Regarding ${text.slice(0, 48)}\n\nHi Team,\n\nI hope this message finds you well. I am writing to follow up on: ${text}\n\nPlease let me know a convenient time to discuss next steps. Looking forward to your response.\n\nBest regards,\n[Your Name]`,
    ideas: (text) => `💡 5 Content Ideas for "${text}":\n1. A beginner-friendly step-by-step guide to ${text}\n2. 5 common mistakes people make with ${text}\n3. My real-world workflow & tools for ${text}\n4. Quick 60-second checklist for mastering ${text}\n5. Future trends shaping ${text} in 2026`,
    grammar: (text) => {
      const cleaned = text.trim().replace(/\s+/g, ' ');
      const cap = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
      return `✅ Grammar & Tone Check (Demo):\n\n"${/[.!?]$/.test(cap) ? cap : cap + '.'}"\n\nSuggestions: Sentence capitalization and spacing checked. Tone is clear and professional.`;
    },
    caption: (text) => `🚀 ${text}\n\nElevate your workflow, stay consistent, and build something remarkable today. ✨\n\n#NEXORA #Productivity #Growth #DigitalWorkspace #Innovation`
  };

  document.querySelectorAll('[data-ai-run]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.aiRun;
      const input = document.getElementById(`ai-in-${key}`);
      const output = document.getElementById(`ai-out-${key}`);
      if (!input || !output) return;
      const val = input.value.trim();
      if (!val) {
        toast('Please enter some text first.', 'error');
        return;
      }
      output.textContent = 'Generating AI response...';
      btn.disabled = true;
      setTimeout(() => {
        output.textContent = aiTemplates[key](val);
        btn.disabled = false;
        logActivity(`Used AI ${key} tool`);
        toast('Output generated (Demo Mode)', 'success');
      }, 450);
    });
  });

  document.querySelectorAll('[data-ai-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const out = document.getElementById(btn.dataset.aiCopy);
      if (!out || !out.textContent.trim()) return;
      navigator.clipboard?.writeText(out.textContent).then(() => toast('Copied to clipboard!', 'success'));
    });
  });

  document.querySelectorAll('[data-ai-clear]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [inId, outId] = btn.dataset.aiClear.split(',');
      const i = document.getElementById(inId);
      const o = document.getElementById(outId);
      if (i) i.value = '';
      if (o) o.textContent = '';
    });
  });

  /* ---------- 1. QR CODE GENERATOR ---------- */
  const qrBtn = document.getElementById('genQrBtn');
  if (qrBtn) {
    qrBtn.addEventListener('click', () => {
      const txt = document.getElementById('qrInput').value.trim();
      const box = document.getElementById('qrOutput');
      if (!txt) return toast('Enter text or a URL for the QR code.', 'error');
      const url = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(txt)}`;
      box.innerHTML = `<img src="${url}" alt="QR Code" style="margin:10px auto;border-radius:10px;background:#fff;padding:8px;">`;
      toast('QR Code generated!', 'success');
    });
  }

  /* ---------- 2 & 3. WORD & CHARACTER COUNTER ---------- */
  const wcInput = document.getElementById('wcInput');
  if (wcInput) {
    wcInput.addEventListener('input', () => {
      const text = wcInput.value;
      const words = text.trim() ? text.trim().split(/\s+/).length : 0;
      const chars = text.length;
      const charsNoSpace = text.replace(/\s+/g, '').length;
      document.getElementById('wcWords').textContent = words;
      document.getElementById('wcChars').textContent = chars;
      document.getElementById('wcNoSpace').textContent = charsNoSpace;
    });
  }

  /* ---------- 4. PERCENTAGE CALCULATOR ---------- */
  const pctBtn = document.getElementById('pctCalcBtn');
  if (pctBtn) {
    pctBtn.addEventListener('click', () => {
      const pct = parseFloat(document.getElementById('pctVal').value);
      const total = parseFloat(document.getElementById('pctTotal').value);
      const out = document.getElementById('pctResult');
      if (Number.isNaN(pct) || Number.isNaN(total)) return (out.textContent = 'Enter valid numbers.');
      out.textContent = `${pct}% of ${total} = ${((pct / 100) * total).toFixed(2)}`;
    });
  }

  /* ---------- 5. SCIENTIFIC CALCULATOR ---------- */
  const calcDisplay = document.getElementById('calcDisplay');
  if (calcDisplay) {
    document.querySelectorAll('[data-calc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.calc;
        if (val === 'C') {
          calcDisplay.value = '';
        } else if (val === 'BS') {
          calcDisplay.value = calcDisplay.value.slice(0, -1);
        } else if (val === '=') {
          try {
            const expr = calcDisplay.value
              .replace(/sin\(/g, 'Math.sin(')
              .replace(/cos\(/g, 'Math.cos(')
              .replace(/tan\(/g, 'Math.tan(')
              .replace(/sqrt\(/g, 'Math.sqrt(')
              .replace(/\^/g, '**');
            calcDisplay.value = String(Function('"use strict";return (' + expr + ')')());
          } catch {
            calcDisplay.value = 'Error';
          }
        } else {
          calcDisplay.value += val;
        }
      });
    });
  }

  /* ---------- 6. PASSWORD GENERATOR ---------- */
  const pwBtn = document.getElementById('pwGenBtn');
  if (pwBtn) {
    pwBtn.addEventListener('click', () => {
      const len = Math.max(6, Math.min(32, parseInt(document.getElementById('pwLen').value, 10) || 14));
      let chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
      if (document.getElementById('pwSym').checked) chars += '!@#$%^&*()_+-=';
      let out = '';
      for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
      document.getElementById('pwOut').value = out;
      toast('Strong password generated!', 'success');
    });
  }

  /* ---------- 7. TEXT CASE CONVERTER ---------- */
  const caseIn = document.getElementById('caseInput');
  if (caseIn) {
    document.querySelectorAll('[data-case]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.case;
        const txt = caseIn.value;
        if (mode === 'upper') caseIn.value = txt.toUpperCase();
        if (mode === 'lower') caseIn.value = txt.toLowerCase();
        if (mode === 'title') caseIn.value = txt.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
      });
    });
  }

  /* ---------- 8. AGE CALCULATOR ---------- */
  const ageBtn = document.getElementById('ageCalcBtn');
  if (ageBtn) {
    ageBtn.addEventListener('click', () => {
      const dob = document.getElementById('ageDob').value;
      const out = document.getElementById('ageResult');
      if (!dob) return (out.textContent = 'Select your birth date.');
      const birth = new Date(dob);
      const now = new Date();
      let years = now.getFullYear() - birth.getFullYear();
      let months = now.getMonth() - birth.getMonth();
      if (months < 0 || (months === 0 && now.getDate() < birth.getDate())) {
        years -= 1;
        months += 12;
      }
      out.textContent = `Age: ${years} years, ${months} months`;
    });
  }

  /* ---------- 9. UNIT CONVERTER ---------- */
  const unitBtn = document.getElementById('unitConvBtn');
  if (unitBtn) {
    unitBtn.addEventListener('click', () => {
      const val = parseFloat(document.getElementById('unitVal').value);
      const type = document.getElementById('unitType').value;
      const out = document.getElementById('unitResult');
      if (Number.isNaN(val)) return (out.textContent = 'Enter a numeric value.');
      const map = {
        'km-mi': `${(val * 0.621371).toFixed(2)} miles`,
        'mi-km': `${(val * 1.60934).toFixed(2)} km`,
        'kg-lb': `${(val * 2.20462).toFixed(2)} lbs`,
        'c-f': `${((val * 9) / 5 + 32).toFixed(1)} °F`
      };
      out.textContent = map[type] || '';
    });
  }

  /* ---------- 10. RANDOM NUMBER GENERATOR ---------- */
  const rndBtn = document.getElementById('rndGenBtn');
  if (rndBtn) {
    rndBtn.addEventListener('click', () => {
      const min = parseInt(document.getElementById('rndMin').value, 10) || 1;
      const max = parseInt(document.getElementById('rndMax').value, 10) || 100;
      const lo = Math.min(min, max);
      const hi = Math.max(min, max);
      const num = Math.floor(Math.random() * (hi - lo + 1)) + lo;
      document.getElementById('rndResult').textContent = `Random Result: ${num}`;
    });
  }
});
