/* ==========================================================================
   2V0-17.25 VCF 9.0 Administrator — Practice Exam Engine (50 Questions Default)
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEYS = {
    THEME: "vcf_exam_theme_v1",
    CUSTOM_BANK: "vcf_exam_custom_bank_v1",
    ACTIVE_SESSION: "vcf_exam_active_session_v1",
    HISTORY: "vcf_exam_history_v1",
  };

  const LETTERS = ["A", "B", "C", "D", "E", "F", "G"];

  // Application state
  let questionBank = [];
  let selectedCount = 50;
  let selectedMode = "exam"; // "exam" | "study"
  let activeSession = null;
  let timerInterval = null;
  let navFilter = "all";
  let reviewFilter = "all";

  // DOM helpers
  const $ = (id) => document.getElementById(id);
    const storage = {
      get(key) { try { return window.storage.get(key); } catch (_) { return null; } },
      set(key, value) { try { window.storage.set(key, value); return true; } catch (_) { return false; } },
      remove(key) { try { window.storage.remove(key); } catch (_) {} }
    };

  // =========================================================================
  // Initialization
  // =========================================================================
  function init() {
    loadTheme();
    loadQuestionBank();
    bindEvents();
    renderStartScreen();
    checkResumableSession();
  }

  function loadTheme() {
    const saved = storage.get(STORAGE_KEYS.THEME) || "dark";
    document.documentElement.setAttribute("data-theme", saved);
    $("themeToggleBtn").textContent = saved === "dark" ? "☀️" : "🌙";
  }

  function toggleTheme() {
    const cur = document.documentElement.getAttribute("data-theme") || "dark";
    const next = cur === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    storage.set(STORAGE_KEYS.THEME, next);
    $("themeToggleBtn").textContent = next === "dark" ? "☀️" : "🌙";
  }

  function loadQuestionBank() {
    const customRaw = storage.get(STORAGE_KEYS.CUSTOM_BANK);
    if (customRaw) {
      try {
        const parsed = JSON.parse(customRaw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          questionBank = parsed;
          return;
        }
      } catch (_) {
        storage.remove(STORAGE_KEYS.CUSTOM_BANK);
      }
    }
    questionBank = Array.isArray(window.VCF_QUESTION_BANK) ? window.VCF_QUESTION_BANK : [];
  }

  // =========================================================================
  // Utility helpers
  // =========================================================================
  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function parseCorrectLetters(correctStr) {
    return String(correctStr || "")
      .toUpperCase()
      .split(/[^A-G]+/)
      .filter((c) => LETTERS.includes(c))
      .sort();
  }

  function requiredChoiceCount(q) {
    return parseCorrectLetters(q.correct).length || 1;
  }

  function formatDuration(totalSeconds) {
    const sec = Math.max(0, Math.floor(totalSeconds));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getUniqueObjectives() {
    const map = new Map();
    for (const q of questionBank) {
      const key = q.objective || "Inne";
      map.set(key, (map.get(key) || 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }

  function getSelectedObjectives() {
    const checks = document.querySelectorAll("#objectivesFilterList input[type='checkbox']:checked");
    return new Set(Array.from(checks).map((c) => c.value));
  }

  function getFilteredPool() {
    const chosen = getSelectedObjectives();
    return questionBank.filter((q) => chosen.has(q.objective || "Inne"));
  }

  // =========================================================================
  // Start Screen Rendering
  // =========================================================================
  function renderStartScreen() {
    const singleCount = questionBank.filter((q) => requiredChoiceCount(q) === 1).length;
    const multiCount = questionBank.length - singleCount;

    $("bankTotalStat").textContent = questionBank.length;
    $("bankSingleStat").textContent = singleCount;
    $("bankMultiStat").textContent = multiCount;

    // Render objectives checklist
    const list = $("objectivesFilterList");
    const objs = getUniqueObjectives();
    list.innerHTML = objs
      .map(
        ([obj, count]) => `
        <label class="obj-item">
          <span class="obj-left">
            <input type="checkbox" value="${escapeHtml(obj)}" checked />
            <span>${escapeHtml(obj)}</span>
          </span>
          <span class="obj-count">${count}</span>
        </label>`
      )
      .join("");

    list.querySelectorAll("input[type='checkbox']").forEach((cb) => {
      cb.addEventListener("change", updateStartCounts);
    });

    updateStartCounts();
    renderHistory();
  }

  function updateStartCounts() {
    const pool = getFilteredPool();
    $("availablePoolCount").textContent = pool.length;

    const effectiveCount = Math.min(selectedCount, pool.length);
    $("startBtnCount").textContent = effectiveCount;
    $("startExamBtn").disabled = effectiveCount === 0;

    // Proportional exam duration: 135 min for 60 questions => 2.25 min / question (~112 min for 50)
    const mins = Math.max(10, Math.round(effectiveCount * 2.25));
    $("computedTimeLabel").textContent = `${mins} min`;
  }

  function checkResumableSession() {
    const raw = storage.get(STORAGE_KEYS.ACTIVE_SESSION);
    if (!raw) {
      $("resumeExamBtn").classList.add("hidden");
      return;
    }
    try {
      const s = JSON.parse(raw);
      if (s && Array.isArray(s.questions) && s.questions.length > 0 && !s.finished) {
        $("resumeExamBtn").classList.remove("hidden");
        return;
      }
    } catch (_) {
      storage.remove(STORAGE_KEYS.ACTIVE_SESSION);
    }
    $("resumeExamBtn").classList.add("hidden");
  }

  function renderHistory() {
    const raw = storage.get(STORAGE_KEYS.HISTORY);
    let history = [];
    try {
      history = raw ? JSON.parse(raw) : [];
    } catch (_) {
      history = [];
    }

    const container = $("historyContent");
    const clearBtn = $("clearHistoryBtn");

    if (!history.length) {
      clearBtn.classList.add("hidden");
      container.innerHTML = `<div class="empty-state">Brak ukończonych prób. Rozpocznij pierwszy egzamin próbny, aby śledzić postępy!</div>`;
      return;
    }

    clearBtn.classList.remove("hidden");
    container.innerHTML = `
      <div style="overflow-x:auto;">
        <table class="history-table">
          <thead>
            <tr>
              <th>Data</th>
              <th>Tryb</th>
              <th>Pytań</th>
              <th>Poprawne</th>
              <th>Wynik %</th>
              <th>Skala (100–500)</th>
              <th>Status</th>
              <th>Czas</th>
            </tr>
          </thead>
          <tbody>
            ${history
              .slice(0, 12)
              .map(
                (h) => `
              <tr>
                <td>${escapeHtml(h.date)}</td>
                <td>${h.mode === "exam" ? "Egzamin" : "Nauka"}</td>
                <td>${h.total}</td>
                <td>${h.correct} / ${h.total}</td>
                <td><strong>${h.percent}%</strong></td>
                <td><strong>${h.scaled}</strong></td>
                <td><span class="badge ${h.passed ? "badge-primary" : "badge-neutral"}" style="${
                  h.passed
                    ? "background:var(--success-bg);color:var(--success);"
                    : "background:var(--danger-bg);color:var(--danger);"
                }">${h.passed ? "ZALICZONY" : "NIEZALICZONY"}</span></td>
                <td>${escapeHtml(h.duration)}</td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>`;
  }

  // =========================================================================
  // Question Sampling & Option Shuffling
  // =========================================================================
  function prepareQuestion(rawQ, shuffleOptions) {
    const origCorrect = new Set(parseCorrectLetters(rawQ.correct));
    const options = [];
    for (const L of LETTERS) {
      const txt = (rawQ[L.toLowerCase()] || "").trim();
      if (txt) {
        options.push({ text: txt, isCorrect: origCorrect.has(L) });
      }
    }

    const finalOpts = shuffleOptions ? shuffleArray(options) : options;
    const mappedOptions = finalOpts.map((opt, idx) => ({
      letter: LETTERS[idx],
      text: opt.text,
      isCorrect: opt.isCorrect,
    }));

    const correctLetters = mappedOptions.filter((o) => o.isCorrect).map((o) => o.letter);

    return {
      id: rawQ.id,
      section: rawQ.section,
      objective: rawQ.objective,
      difficulty: rawQ.difficulty,
      qtype: rawQ.qtype,
      question: rawQ.question,
      explanation: rawQ.explanation,
      options: mappedOptions,
      correctLetters,
      requiredCount: correctLetters.length,
    };
  }

  function sampleQuestions(pool, count, proportional) {
    const target = Math.min(count, pool.length);
    if (!proportional || target >= pool.length) {
      return shuffleArray(pool).slice(0, target);
    }

    // Group by objective and allocate proportionally (Hamilton largest-remainder method)
    const groups = new Map();
    for (const q of pool) {
      const key = q.objective || "Inne";
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(q);
    }

    const totalPool = pool.length;
    const quotas = [];
    let allocated = 0;

    for (const [obj, items] of groups.entries()) {
      const exact = (items.length / totalPool) * target;
      const base = Math.min(items.length, Math.floor(exact));
      quotas.push({ obj, items: shuffleArray(items), take: base, rem: exact - base });
      allocated += base;
    }

    quotas.sort((a, b) => b.rem - a.rem);
    let idx = 0;
    while (allocated < target && idx < quotas.length * 2) {
      const g = quotas[idx % quotas.length];
      if (g.take < g.items.length) {
        g.take++;
        allocated++;
      }
      idx++;
    }

    const chosen = [];
    for (const g of quotas) {
      chosen.push(...g.items.slice(0, g.take));
    }
    return shuffleArray(chosen);
  }

  // =========================================================================
  // Starting & Managing an Exam Session
  // =========================================================================
  function startNewExam(customQuestionList = null, overrideMode = null) {
    const shuffleOpts = $("shuffleOptionsChk").checked;
    const proportional = $("proportionalChk").checked;
    const enableTimer = $("enableTimerChk").checked;
    const mode = overrideMode || selectedMode;

    let selectedRaw;
    if (customQuestionList) {
      selectedRaw = shuffleArray(customQuestionList);
    } else {
      const pool = getFilteredPool();
      if (!pool.length) return;
      selectedRaw = sampleQuestions(pool, selectedCount, proportional);
    }

    const prepared = selectedRaw.map((q) => prepareQuestion(q, shuffleOpts));
    const totalSeconds = enableTimer ? Math.max(10, Math.round(prepared.length * 2.25)) * 60 : 0;

    activeSession = {
      id: Date.now(),
      mode,
      questions: prepared,
      answers: {}, // index -> ["A"] or ["B","D"]
      flags: {}, // index -> true
      checkedStudy: {}, // index -> true (in study mode)
      currentIndex: 0,
      enableTimer,
      totalSeconds,
      remainingSeconds: totalSeconds,
      elapsedSeconds: 0,
      paused: false,
      finished: false,
    };

    navFilter = "all";
    saveActiveSession();
    enterExamView();
  }

  function resumeSession() {
    const raw = storage.get(STORAGE_KEYS.ACTIVE_SESSION);
    if (!raw) return;
    try {
      activeSession = JSON.parse(raw);
      activeSession.paused = false;
      enterExamView();
    } catch (_) {
      storage.remove(STORAGE_KEYS.ACTIVE_SESSION);
      checkResumableSession();
    }
  }

  function saveActiveSession() {
    if (!activeSession) return;
    storage.set(STORAGE_KEYS.ACTIVE_SESSION, JSON.stringify(activeSession));
  }

  function enterExamView() {
    showView("examView");
    $("examStatusHeader").classList.remove("hidden");
    $("timerPill").classList.toggle("hidden", !activeSession.enableTimer);
    startTimer();
    renderCurrentQuestion();
    renderNavigator();
    updateExamHeader();
  }

  function showView(viewId) {
    ["startView", "examView", "resultsView"].forEach((id) => {
      $(id).classList.toggle("hidden", id !== viewId);
    });
    if (viewId !== "examView") {
      $("examStatusHeader").classList.add("hidden");
      stopTimer();
    }
    window.scrollTo(0, 0);
  }

  // =========================================================================
  // Timer
  // =========================================================================
  function startTimer() {
    stopTimer();
    updateTimerDisplay();
    timerInterval = setInterval(() => {
      if (!activeSession || activeSession.finished || activeSession.paused) return;
      activeSession.elapsedSeconds += 1;
      if (activeSession.enableTimer) {
        activeSession.remainingSeconds = Math.max(0, activeSession.remainingSeconds - 1);
        updateTimerDisplay();
        if (activeSession.remainingSeconds === 0) {
          finishExam();
          return;
        }
      }
      if (activeSession.elapsedSeconds % 5 === 0) {
        saveActiveSession();
      }
    }, 1000);
  }

  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function updateTimerDisplay() {
    if (!activeSession) return;
    $("timerDisplay").textContent = formatDuration(activeSession.remainingSeconds);
    $("pauseTimerBtn").textContent = activeSession.paused ? "▶" : "⏸";
    const low = activeSession.enableTimer && activeSession.remainingSeconds <= 600;
    $("timerPill").classList.toggle("timer-low", low);
  }

  function togglePauseTimer() {
    if (!activeSession) return;
    activeSession.paused = !activeSession.paused;
    updateTimerDisplay();
    saveActiveSession();
  }

  // =========================================================================
  // Rendering Current Question & Navigator
  // =========================================================================
  function renderCurrentQuestion() {
    const s = activeSession;
    const idx = s.currentIndex;
    const q = s.questions[idx];
    const total = s.questions.length;
    const userAns = s.answers[idx] || [];
    const isFlagged = Boolean(s.flags[idx]);
    const isChecked = s.mode === "study" && Boolean(s.checkedStudy[idx]);

    $("qNumberBadge").textContent = `Pytanie ${idx + 1} z ${total}`;
    $("qIdBadge").textContent = q.id;
    $("qObjBadge").textContent = q.objective;
    $("qDiffBadge").textContent = q.difficulty;

    const flagBtn = $("flagQuestionBtn");
    flagBtn.classList.toggle("flagged", isFlagged);
    flagBtn.textContent = isFlagged ? "🚩 Oznaczono do powtórki" : "🚩 Oznacz do powtórki";

    const banner = $("qTypeBanner");
    if (q.requiredCount > 1) {
      banner.className = "qtype-banner multi";
      banner.textContent = `Wielokrotny wybór — wybierz dokładnie ${q.requiredCount} odpowiedzi (wybrano: ${userAns.length}/${q.requiredCount})`;
    } else {
      banner.className = "qtype-banner";
      banner.textContent = "Jednokrotny wybór — wybierz 1 odpowiedź";
    }

    $("questionText").textContent = q.question;

    const optsEl = $("optionsList");
    optsEl.innerHTML = q.options
      .map((opt) => {
        const selected = userAns.includes(opt.letter);
        let extraClass = selected ? "selected" : "";
        if (isChecked) {
          if (opt.isCorrect) extraClass = "correct-reveal";
          else if (selected && !opt.isCorrect) extraClass = "wrong-reveal";
        }
        return `
          <button type="button" class="option-item ${extraClass}" data-letter="${opt.letter}">
            <span class="option-letter">${opt.letter}</span>
            <span class="option-body">${escapeHtml(opt.text)}</span>
          </button>`;
      })
      .join("");

    optsEl.querySelectorAll(".option-item").forEach((btn) => {
      btn.addEventListener("click", () => handleOptionSelect(btn.dataset.letter));
    });

    // Study Mode Check Button & Feedback
    const checkBtn = $("checkStudyBtn");
    const feedbackEl = $("studyFeedback");
    if (s.mode === "study") {
      checkBtn.classList.remove("hidden");
      checkBtn.disabled = userAns.length === 0;
      if (isChecked) {
        renderStudyFeedback(q, userAns);
      } else {
        feedbackEl.classList.add("hidden");
      }
    } else {
      checkBtn.classList.add("hidden");
      feedbackEl.classList.add("hidden");
    }

    // Navigation buttons
    $("prevBtn").disabled = idx === 0;
    const isLast = idx === total - 1;
    $("nextBtn").classList.toggle("hidden", isLast);
    $("finishExamBottomBtn").classList.toggle("hidden", !isLast);

    updateExamHeader();
    renderNavigator();
  }

  function handleOptionSelect(letter) {
    const s = activeSession;
    const idx = s.currentIndex;
    const q = s.questions[idx];
    let current = (s.answers[idx] || []).slice();

    if (q.requiredCount === 1) {
      current = [letter];
    } else {
      if (current.includes(letter)) {
        current = current.filter((l) => l !== letter);
      } else {
        if (current.length >= q.requiredCount) {
          // Keep UX smooth: drop oldest selection so user doesn't have to uncheck manually
          current.shift();
        }
        current.push(letter);
      }
      current.sort();
    }

    if (current.length > 0) {
      s.answers[idx] = current;
    } else {
      delete s.answers[idx];
    }

    // If user changes answer in study mode, reset checked state
    if (s.mode === "study") {
      delete s.checkedStudy[idx];
    }

    saveActiveSession();
    renderCurrentQuestion();
  }

  function isAnswerCorrect(q, userAns) {
    if (!Array.isArray(userAns) || userAns.length !== q.correctLetters.length) return false;
    const sorted = userAns.slice().sort();
    return sorted.every((val, i) => val === q.correctLetters[i]);
  }

  function renderStudyFeedback(q, userAns) {
    const ok = isAnswerCorrect(q, userAns);
    const fb = $("studyFeedback");
    fb.className = `study-feedback ${ok ? "ok" : "bad"}`;
    $("studyFeedbackHeader").textContent = ok
      ? "✅ Poprawna odpowiedź!"
      : "❌ Błędna odpowiedź";
    $("studyFeedbackCorrect").textContent = `Poprawne odpowiedzi: ${q.correctLetters.join(", ")}`;
    $("studyFeedbackExpl").textContent = q.explanation;
    fb.classList.remove("hidden");
  }

  function updateExamHeader() {
    const s = activeSession;
    const total = s.questions.length;
    const answered = Object.keys(s.answers).length;
    $("headerProgress").textContent = `${answered} / ${total}`;
    $("navAnsweredSummary").textContent = `${answered}/${total}`;
    const pct = total > 0 ? Math.round((answered / total) * 100) : 0;
    $("examProgressBar").style.width = `${pct}%`;
  }

  function renderNavigator() {
    const s = activeSession;
    const grid = $("navGrid");
    const items = [];

    s.questions.forEach((_, idx) => {
      const answered = Boolean(s.answers[idx] && s.answers[idx].length > 0);
      const flagged = Boolean(s.flags[idx]);
      if (navFilter === "unanswered" && answered) return;
      if (navFilter === "flagged" && !flagged) return;

      const classes = ["nav-num"];
      if (idx === s.currentIndex) classes.push("current");
      else if (answered) classes.push("answered");
      if (flagged) classes.push("flagged");

      items.push(`<button type="button" class="${classes.join(" ")}" data-idx="${idx}">${idx + 1}</button>`);
    });

    grid.innerHTML = items.length
      ? items.join("")
      : `<div style="grid-column:1/-1;font-size:0.82rem;color:var(--text-muted);text-align:center;padding:0.75rem 0;">Brak pytań w tym filtrze.</div>`;

    grid.querySelectorAll(".nav-num").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeSession.currentIndex = Number(btn.dataset.idx);
        saveActiveSession();
        renderCurrentQuestion();
      });
    });
  }

  // =========================================================================
  // Finish Modal & Results Calculation
  // =========================================================================
  function openFinishModal() {
    const s = activeSession;
    const total = s.questions.length;
    const answered = Object.keys(s.answers).length;
    const unanswered = total - answered;
    const flagged = Object.keys(s.flags).filter((k) => s.flags[k]).length;

    const parts = [`Udzielono odpowiedzi na <strong>${answered} z ${total}</strong> pytań.`];
    if (unanswered > 0) {
      parts.push(`Pozostało <strong>${unanswered} pytań bez odpowiedzi</strong>.`);
    }
    if (flagged > 0) {
      parts.push(`Masz <strong>${flagged} pytań oznaczonych flagą</strong> do powtórki.`);
    }
    parts.push("Czy na pewno chcesz zakończyć egzamin i zobaczyć wyniki?");
    $("finishModalBody").innerHTML = parts.join(" ");
    $("finishModal").classList.remove("hidden");
  }

  function finishExam() {
    $("finishModal").classList.add("hidden");
    stopTimer();
    const s = activeSession;
    s.finished = true;
    storage.remove(STORAGE_KEYS.ACTIVE_SESSION);
    checkResumableSession();

    const total = s.questions.length;
    let correct = 0;
    const byObjective = new Map();

    s.questions.forEach((q, idx) => {
      const userAns = s.answers[idx] || [];
      const ok = isAnswerCorrect(q, userAns);
      if (ok) correct++;

      const obj = q.objective || "Inne";
      if (!byObjective.has(obj)) byObjective.set(obj, { total: 0, correct: 0 });
      const entry = byObjective.get(obj);
      entry.total++;
      if (ok) entry.correct++;
    });

    const percent = total > 0 ? Math.round((correct / total) * 100) : 0;
    // Scaled 100–500 score (300 pass threshold, consistent with Google Sheet & VMware scale)
    const scaled = total > 0 ? Math.round(100 + 400 * (correct / total)) : 100;
    const passed = scaled >= 300;
    const durationStr = formatDuration(s.elapsedSeconds);

    // Save to history
    saveAttemptHistory({
      date: new Date().toLocaleString("pl-PL", { dateStyle: "short", timeStyle: "short" }),
      mode: s.mode,
      total,
      correct,
      percent,
      scaled,
      passed,
      duration: durationStr,
    });

    renderResultsScreen({ total, correct, percent, scaled, passed, durationStr, byObjective });
  }

  function saveAttemptHistory(entry) {
    let list = [];
    try {
      const raw = storage.get(STORAGE_KEYS.HISTORY);
      list = raw ? JSON.parse(raw) : [];
    } catch (_) {
      list = [];
    }
    list.unshift(entry);
    storage.set(STORAGE_KEYS.HISTORY, JSON.stringify(list.slice(0, 30)));
  }

  function renderResultsScreen({ total, correct, percent, scaled, passed, durationStr, byObjective }) {
    showView("resultsView");

    const hero = $("resultHeroCard");
    hero.classList.remove("pass", "fail");
    hero.classList.add(passed ? "pass" : "fail");

    $("verdictBadge").textContent = passed ? "ZALICZONY (PASS)" : "NIEZALICZONY (FAIL)";
    $("resultHeadline").textContent = passed
      ? "Świetna robota! Próg 300/500 został osiągnięty."
      : "Zabrakło trochę do progu 300/500 — sprawdź słabsze działy poniżej.";
    $("resultSubline").textContent =
      `Rozwiązano ${total} pytań z blueprintu 2V0-17.25. Poprawne odpowiedzi: ${correct}/${total} (${percent}%).`;

    $("resScaledScore").textContent = scaled;
    $("resPercentScore").textContent = `${percent}%`;
    $("resRawFraction").textContent = `${correct} / ${total} poprawnych`;
    $("resTimeTaken").textContent = durationStr;
    $("resModeLabel").textContent = activeSession.mode === "exam" ? "Tryb egzaminacyjny" : "Tryb nauki";

    const wrongCount = total - correct;
    $("retryWrongBtn").classList.toggle("hidden", wrongCount === 0);
    $("retryWrongBtn").textContent = `🔁 Powtórz tylko błędne (${wrongCount})`;

    // Blueprint breakdown bars
    const breakdownEl = $("blueprintBreakdown");
    const sortedObj = Array.from(byObjective.entries()).sort((a, b) => a[0].localeCompare(b[0]));
    breakdownEl.innerHTML = sortedObj
      .map(([obj, stats]) => {
        const pct = Math.round((stats.correct / stats.total) * 100);
        const cls = pct >= 70 ? "fill-good" : pct >= 50 ? "fill-mid" : "fill-low";
        return `
          <div class="breakdown-row">
            <div class="breakdown-top">
              <span>${escapeHtml(obj)}</span>
              <span>${stats.correct} / ${stats.total} (${pct}%)</span>
            </div>
            <div class="breakdown-bar">
              <div class="breakdown-fill ${cls}" style="width: ${pct}%"></div>
            </div>
          </div>`;
      })
      .join("");

    // Review counts
    const flaggedCount = Object.keys(activeSession.flags).filter((k) => activeSession.flags[k]).length;
    $("rfAll").textContent = total;
    $("rfWrong").textContent = wrongCount;
    $("rfCorrect").textContent = correct;
    $("rfFlagged").textContent = flaggedCount;

    reviewFilter = "all";
    document.querySelectorAll("#reviewFilterBtns .nav-tab").forEach((b) => {
      b.classList.toggle("active", b.dataset.rfilter === "all");
    });
    renderReviewList();
  }

  function renderReviewList() {
    const s = activeSession;
    const container = $("reviewList");
    const cards = [];

    s.questions.forEach((q, idx) => {
      const userAns = s.answers[idx] || [];
      const ok = isAnswerCorrect(q, userAns);
      const flagged = Boolean(s.flags[idx]);

      if (reviewFilter === "wrong" && ok) return;
      if (reviewFilter === "correct" && !ok) return;
      if (reviewFilter === "flagged" && !flagged) return;

      const userStr = userAns.length ? userAns.join(", ") : "Brak odpowiedzi";
      const corrStr = q.correctLetters.join(", ");

      const optsHtml = q.options
        .map((opt) => {
          const picked = userAns.includes(opt.letter);
          let cls = "";
          let tag = "";
          if (opt.isCorrect) {
            cls = "is-correct";
            tag = picked ? " ✅ (Twój wybór • Poprawna)" : " ✅ (Poprawna)";
          } else if (picked) {
            cls = "is-wrong-pick";
            tag = " ❌ (Twój wybór)";
          }
          return `<div class="review-opt ${cls}"><strong>${opt.letter}.</strong> ${escapeHtml(opt.text)}<span>${tag}</span></div>`;
        })
        .join("");

      cards.push(`
        <div class="review-item ${ok ? "ok" : "bad"}">
          <div class="review-item-head">
            <div class="meta-left">
              <span class="badge badge-neutral">#${idx + 1} • ${escapeHtml(q.id)}</span>
              <span class="badge badge-info">${escapeHtml(q.objective)}</span>
              ${flagged ? `<span class="badge" style="background:var(--warning-bg);color:var(--warning);">🚩 Oznaczone</span>` : ""}
            </div>
            <span class="badge" style="${
              ok
                ? "background:var(--success-bg);color:var(--success);"
                : "background:var(--danger-bg);color:var(--danger);"
            }">${ok ? "POPRAWNA" : "BŁĘDNA"} • Twoja: ${escapeHtml(userStr)} | Klucz: ${escapeHtml(corrStr)}</span>
          </div>
          <div class="review-q">${escapeHtml(q.question)}</div>
          <div class="review-opts">${optsHtml}</div>
          <div class="review-expl"><strong>Wyjaśnienie (PL):</strong> ${escapeHtml(q.explanation)}</div>
        </div>`);
    });

    container.innerHTML = cards.length
      ? cards.join("")
      : `<div class="empty-state">Brak pytań spełniających wybrany filtr.</div>`;
  }

  // =========================================================================
  // CSV Import (compatible with Google Sheets Baza_Pytan export)
  // =========================================================================
  function parseCsv(text) {
    const rows = [];
    let row = [];
    let field = "";
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const next = text[i + 1];
      if (inQuotes) {
        if (ch === '"' && next === '"') {
          field += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          field += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === ",") {
          row.push(field);
          field = "";
        } else if (ch === "\r" && next === "\n") {
          row.push(field);
          rows.push(row);
          row = [];
          field = "";
          i++;
        } else if (ch === "\n") {
          row.push(field);
          rows.push(row);
          row = [];
          field = "";
        } else {
          field += ch;
        }
      }
    }
    if (field.length > 0 || row.length > 0) {
      row.push(field);
      rows.push(row);
    }
    return rows;
  }

  function importQuestionsFromCsvText(csvText) {
    const clean = csvText.replace(/^\uFEFF/, "").trim();
    const rows = parseCsv(clean);
    if (rows.length < 2) {
      throw new Error("Plik CSV nie zawiera wierszy z pytaniami.");
    }

    const imported = [];
    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      if (!r || r.length < 12) continue;
      const question = (r[5] || "").trim();
      const correct = (r[11] || "").trim();
      if (!question || !correct) continue;
      imported.push({
        id: (r[0] || `Q${String(i).padStart(3, "0")}`).trim(),
        section: (r[1] || "Custom").trim(),
        objective: (r[2] || "Inne").trim(),
        difficulty: (r[3] || "Średni").trim(),
        qtype: (r[4] || (parseCorrectLetters(correct).length > 1 ? `Multi Select (${parseCorrectLetters(correct).length})` : "Single Choice")).trim(),
        question,
        a: (r[6] || "").trim(),
        b: (r[7] || "").trim(),
        c: (r[8] || "").trim(),
        d: (r[9] || "").trim(),
        e: (r[10] || "").trim(),
        correct,
        explanation: (r[12] || "Brak wyjaśnienia.").trim(),
      });
    }

    if (!imported.length) {
      throw new Error("Nie znaleziono poprawnych pytań. Sprawdź czy plik pochodzi z zakładki Baza_Pytan.");
    }

    questionBank = imported;
    storage.set(STORAGE_KEYS.CUSTOM_BANK, JSON.stringify(imported));
    renderStartScreen();
    showImportStatus(`Zaimportowano pomyślnie ${imported.length} pytań z CSV!`, true);
  }

  function showImportStatus(msg, ok) {
    const el = $("importStatusMsg");
    el.textContent = msg;
    el.className = `import-status ${ok ? "ok" : "err"}`;
    el.classList.remove("hidden");
  }

  // =========================================================================
  // Event Binding
  // =========================================================================
  function bindEvents() {
    $("themeToggleBtn").addEventListener("click", toggleTheme);

    $("brandHome").addEventListener("click", () => {
      if (activeSession && !activeSession.finished && !$("examView").classList.contains("hidden")) {
        saveActiveSession();
        checkResumableSession();
      }
      renderStartScreen();
      showView("startView");
    });

    // Count segmented buttons
    $("countSelector").querySelectorAll(".seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedCount = Number(btn.dataset.count);
        $("countSelector").querySelectorAll(".seg-btn").forEach((b) => b.classList.toggle("active", b === btn));
        updateStartCounts();
      });
    });

    // Mode cards
    $("modeSelector").querySelectorAll(".mode-card").forEach((card) => {
      card.addEventListener("click", () => {
        selectedMode = card.dataset.mode;
        $("modeSelector").querySelectorAll(".mode-card").forEach((c) => c.classList.toggle("active", c === card));
        // Auto-uncheck timer in study mode for comfort, check in exam mode
        $("enableTimerChk").checked = selectedMode === "exam";
      });
    });

    $("selectAllObjBtn").addEventListener("click", () => {
      document.querySelectorAll("#objectivesFilterList input").forEach((c) => (c.checked = true));
      updateStartCounts();
    });

    $("clearAllObjBtn").addEventListener("click", () => {
      document.querySelectorAll("#objectivesFilterList input").forEach((c) => (c.checked = false));
      updateStartCounts();
    });

    $("startExamBtn").addEventListener("click", () => startNewExam());
    $("resumeExamBtn").addEventListener("click", resumeSession);

    $("clearHistoryBtn").addEventListener("click", () => {
      storage.remove(STORAGE_KEYS.HISTORY);
      renderHistory();
    });

    // Exam controls
    $("pauseTimerBtn").addEventListener("click", togglePauseTimer);
    $("flagQuestionBtn").addEventListener("click", () => {
      const idx = activeSession.currentIndex;
      activeSession.flags[idx] = !activeSession.flags[idx];
      saveActiveSession();
      renderCurrentQuestion();
    });

    $("prevBtn").addEventListener("click", () => {
      if (activeSession.currentIndex > 0) {
        activeSession.currentIndex--;
        saveActiveSession();
        renderCurrentQuestion();
      }
    });

    $("nextBtn").addEventListener("click", () => {
      if (activeSession.currentIndex < activeSession.questions.length - 1) {
        activeSession.currentIndex++;
        saveActiveSession();
        renderCurrentQuestion();
      }
    });

    $("checkStudyBtn").addEventListener("click", () => {
      activeSession.checkedStudy[activeSession.currentIndex] = true;
      saveActiveSession();
      renderCurrentQuestion();
    });

    $("finishExamTopBtn").addEventListener("click", openFinishModal);
    $("finishExamBottomBtn").addEventListener("click", openFinishModal);
    $("cancelFinishBtn").addEventListener("click", () => $("finishModal").classList.add("hidden"));
    $("confirmFinishBtn").addEventListener("click", finishExam);

    // Navigator filter tabs
    $("navFilterTabs").querySelectorAll(".nav-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        navFilter = tab.dataset.filter;
        $("navFilterTabs").querySelectorAll(".nav-tab").forEach((t) => t.classList.toggle("active", t === tab));
        renderNavigator();
      });
    });

    // Results screen buttons
    $("reviewFilterBtns").querySelectorAll(".nav-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        reviewFilter = tab.dataset.rfilter;
        $("reviewFilterBtns").querySelectorAll(".nav-tab").forEach((t) => t.classList.toggle("active", t === tab));
        renderReviewList();
      });
    });

    $("retryWrongBtn").addEventListener("click", () => {
      const wrongIds = new Set();
      activeSession.questions.forEach((q, idx) => {
        if (!isAnswerCorrect(q, activeSession.answers[idx] || [])) {
          wrongIds.add(q.id);
        }
      });
      const wrongRaw = questionBank.filter((q) => wrongIds.has(q.id));
      if (wrongRaw.length) {
        startNewExam(wrongRaw, "study");
      }
    });

    $("newExamBtn").addEventListener("click", () => {
      selectedCount = 50;
      startNewExam();
    });

    $("printReportBtn").addEventListener("click", () => window.print());

    $("backToHomeBtn").addEventListener("click", () => {
      renderStartScreen();
      showView("startView");
    });

    // CSV Import Modal
    $("importCsvOpenBtn").addEventListener("click", () => {
      $("importStatusMsg").classList.add("hidden");
      $("importModal").classList.remove("hidden");
    });
    const closeImport = () => $("importModal").classList.add("hidden");
    $("closeImportModalBtn").addEventListener("click", closeImport);
    $("closeImportModalBtn2").addEventListener("click", closeImport);

    $("csvFileInput").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          importQuestionsFromCsvText(String(reader.result || ""));
        } catch (err) {
          showImportStatus(err.message, false);
        }
      };
      reader.readAsText(file, "UTF-8");
    });

    $("fetchCsvUrlBtn").addEventListener("click", async () => {
      const url = $("csvUrlInput").value.trim();
      if (!url) return;
      try {
        showImportStatus("Pobieranie CSV...", true);
        const resp = await fetch(url);
        if (!resp.ok) throw new Error(`Błąd HTTP ${resp.status}`);
        const text = await resp.text();
        importQuestionsFromCsvText(text);
      } catch (err) {
        showImportStatus(`Nie udało się pobrać URL (sprawdź czy arkusz jest opublikowany w sieci jako CSV): ${err.message}`, false);
      }
    });

    $("resetDefaultBankBtn").addEventListener("click", () => {
      storage.remove(STORAGE_KEYS.CUSTOM_BANK);
      loadQuestionBank();
      renderStartScreen();
      showImportStatus(`Przywrócono domyślną bazę (${questionBank.length} pytań).`, true);
    });

    // Keyboard shortcuts during active exam
    document.addEventListener("keydown", (e) => {
      if ($("examView").classList.contains("hidden")) return;
      if (!$("finishModal").classList.contains("hidden") || !$("importModal").classList.contains("hidden")) return;
      if (e.target && ["INPUT", "TEXTAREA"].includes(e.target.tagName)) return;

      const key = e.key.toUpperCase();
      if (e.key === "ArrowRight") {
        $("nextBtn").click();
      } else if (e.key === "ArrowLeft") {
        $("prevBtn").click();
      } else if (key === "F") {
        $("flagQuestionBtn").click();
      } else {
        const numMap = { "1": "A", "2": "B", "3": "C", "4": "D", "5": "E", "6": "F", "7": "G" };
        const letter = numMap[key] || (LETTERS.includes(key) ? key : null);
        if (letter) {
          const q = activeSession.questions[activeSession.currentIndex];
          if (q.options.some((o) => o.letter === letter)) {
            handleOptionSelect(letter);
          }
        }
      }
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
