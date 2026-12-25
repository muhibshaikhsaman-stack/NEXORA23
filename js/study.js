/* =========================================================
   NEXORA — Smart Study Room
   Pomodoro Timer, Subjects, Goals, Notes & Quiz
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  const { KEYS, load, save, toast, logActivity } = window.NEXORA;

  let study = load(KEYS.study, {
    sessions: 2,
    minutes: 50,
    subjects: ['Computer Science', 'Mathematics', 'Business Strategy'],
    goals: [{ id: 1, text: 'Complete Chapter 4 notes', done: false }],
    notes: 'Focus on active recall and spaced repetition this week.'
  });

  function persist() { save(KEYS.study, study); }

  function renderStats() {
    const s = document.getElementById('studySessions');
    const h = document.getElementById('studyHours');
    if (s) s.textContent = study.sessions;
    if (h) h.textContent = (study.minutes / 60).toFixed(1) + 'h';
  }

  // Pomodoro Timer
  let timeLeft = 25 * 60;
  let timerId = null;
  const display = document.getElementById('pomodoroDisplay');

  function updateClock() {
    if (!display) return;
    const m = String(Math.floor(timeLeft / 60)).padStart(2, '0');
    const s = String(timeLeft % 60).padStart(2, '0');
    display.textContent = `${m}:${s}`;
  }

  document.getElementById('pomoStart')?.addEventListener('click', () => {
    if (timerId) return;
    timerId = setInterval(() => {
      timeLeft -= 1;
      updateClock();
      if (timeLeft <= 0) {
        clearInterval(timerId);
        timerId = null;
        study.sessions += 1;
        study.minutes += 25;
        persist();
        renderStats();
        logActivity('Completed a 25-min Pomodoro session');
        toast('Session complete! Take a 5-min break.', 'success');
        timeLeft = 25 * 60;
        updateClock();
      }
    }, 1000);
  });

  document.getElementById('pomoPause')?.addEventListener('click', () => {
    clearInterval(timerId);
    timerId = null;
  });

  document.getElementById('pomoReset')?.addEventListener('click', () => {
    clearInterval(timerId);
    timerId = null;
    timeLeft = 25 * 60;
    updateClock();
  });

  // Subjects
  function renderSubjects() {
    const list = document.getElementById('subjectList');
    if (!list) return;
    list.innerHTML = study.subjects
      .map((sub, i) => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 12px;border:1px solid var(--border);border-radius:10px;margin-bottom:8px;">
          <span>${sub}</span>
          <button class="btn btn-danger btn-sm" data-del-sub="${i}">Delete</button>
        </div>
      `)
      .join('');
    list.querySelectorAll('[data-del-sub]').forEach((b) => {
      b.addEventListener('click', () => {
        study.subjects.splice(Number(b.dataset.delSub), 1);
        persist();
        renderSubjects();
      });
    });
  }

  document.getElementById('subjectForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = document.getElementById('subjectInput');
    if (!inp.value.trim()) return;
    study.subjects.push(inp.value.trim());
    inp.value = '';
    persist();
    renderSubjects();
    toast('Subject added!', 'success');
  });

  // Study Goals
  function renderGoals() {
    const list = document.getElementById('goalList');
    if (!list) return;
    list.innerHTML = study.goals
      .map((g, i) => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 12px;border:1px solid var(--border);border-radius:10px;margin-bottom:8px;">
          <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
            <input type="checkbox" ${g.done ? 'checked' : ''} data-toggle-goal="${i}">
            <span style="${g.done ? 'text-decoration:line-through;color:var(--text-muted);' : ''}">${g.text}</span>
          </label>
          <button class="btn btn-danger btn-sm" data-del-goal="${i}">×</button>
        </div>
      `)
      .join('');
    list.querySelectorAll('[data-toggle-goal]').forEach((cb) => {
      cb.addEventListener('change', () => {
        study.goals[Number(cb.dataset.toggleGoal)].done = cb.checked;
        persist();
        renderGoals();
      });
    });
    list.querySelectorAll('[data-del-goal]').forEach((b) => {
      b.addEventListener('click', () => {
        study.goals.splice(Number(b.dataset.delGoal), 1);
        persist();
        renderGoals();
      });
    });
  }

  document.getElementById('goalForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = document.getElementById('goalInput');
    if (!inp.value.trim()) return;
    study.goals.push({ id: Date.now(), text: inp.value.trim(), done: false });
    inp.value = '';
    persist();
    renderGoals();
    toast('Study goal saved!', 'success');
  });

  // Study Notes
  const notesEl = document.getElementById('studyNotes');
  if (notesEl) {
    notesEl.value = study.notes || '';
    document.getElementById('saveStudyNotes')?.addEventListener('click', () => {
      study.notes = notesEl.value;
      persist();
      toast('Study notes saved locally!', 'success');
    });
  }

  // Interactive Quiz
  const quizQuestions = [
    { q: 'What is the ideal duration of a classic Pomodoro focus sprint?', opts: ['15 minutes', '25 minutes', '60 minutes'], ans: 1 },
    { q: 'Which technique improves long-term memory retention best?', opts: ['Passive rereading', 'Spaced repetition', 'All-night cramming'], ans: 1 },
    { q: 'What does HTML5 stand for?', opts: ['HyperText Markup Language 5', 'High Transfer Mode Link 5', 'Home Tool Markup Logic'], ans: 0 }
  ];
  let qIdx = 0;
  let qScore = 0;

  function renderQuiz() {
    const box = document.getElementById('quizBox');
    if (!box) return;
    if (qIdx >= quizQuestions.length) {
      box.innerHTML = `<p style="font-size:1.1rem;margin-bottom:12px;">🎉 Quiz Complete! Score: <strong>${qScore} / ${quizQuestions.length}</strong></p>
        <button class="btn btn-primary btn-sm" id="restartQuiz">Retry Quiz</button>`;
      document.getElementById('restartQuiz')?.addEventListener('click', () => { qIdx = 0; qScore = 0; renderQuiz(); });
      return;
    }
    const item = quizQuestions[qIdx];
    box.innerHTML = `<p style="font-weight:600;margin-bottom:12px;">Q${qIdx + 1}. ${item.q}</p>
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${item.opts.map((o, i) => `<button class="btn btn-secondary btn-sm" style="justify-content:flex-start;" data-quiz-ans="${i}">${o}</button>`).join('')}
      </div>`;
    box.querySelectorAll('[data-quiz-ans]').forEach((b) => {
      b.addEventListener('click', () => {
        if (Number(b.dataset.quizAns) === item.ans) {
          qScore += 1;
          toast('Correct answer!', 'success');
        } else {
          toast('Not quite — keep going!', 'error');
        }
        qIdx += 1;
        renderQuiz();
      });
    });
  }

  renderStats();
  updateClock();
  renderSubjects();
  renderGoals();
  renderQuiz();
});
