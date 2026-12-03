(function () {
  const registeredTheory = [];
  const registeredPractice = [];
  const registeredDecks = [];

  // 1. Theory (Lectures)
  window.registerTheory = function (lecture) {
    if (lecture) registeredTheory.push(lecture);
  };
  window.registerLecture = window.registerTheory;

  // 2. Practice (Seminars)
  window.registerPractice = function (seminar) {
    if (seminar) registeredPractice.push(seminar);
  };
  window.registerSeminar = window.registerPractice;

  // 3. Quizzes (Flashcard decks)
  window.registerFlashcards = function (deck) {
    if (deck) registeredDecks.push(deck);
  };
  window.registerQuiz = window.registerFlashcards;

  // Legacy compatibility: convert existing ./topics/*.js files into pure flashcard decks (no MCQ options)
  window.registerTopic = function (topic) {
    if (!topic) return;
    const cards = (topic.questions || []).map((q) => {
      const hasOptions = Array.isArray(q.options) && q.options.length > 0;
      const resolvedAnswer =
        q.answer !== undefined
          ? q.answer
          : hasOptions && typeof q.correct === "number" && q.options[q.correct] !== undefined
            ? q.options[q.correct]
            : "";
      return {
        type: q.type === "practice" ? "practice" : "theory",
        question: q.question || "",
        answer: resolvedAnswer,
        explanation: q.explanation || ""
      };
    });
    registeredDecks.push({
      id: topic.id,
      title: topic.title,
      cards
    });
  };

  function playSound(name) {
    if (window.PaperAudio) window.PaperAudio.play(name);
  }

  function typeset(el) {
    if (typeof window.renderMathInElement === "function" && el) {
      window.renderMathInElement(el, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "$", right: "$", display: false }
        ],
        throwOnError: false
      });
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Safely render paragraphs, bullet lists, inline `code`, and **bold** before KaTeX typesetting
  function formatInline(str) {
    let out = escapeHtml(str);
    out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
    out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    return out;
  }

  function renderRichText(el, text) {
    if (!el) return;
    const raw = String(text || "").trim();
    if (!raw) {
      el.innerHTML = "";
      return;
    }

    const blocks = raw.split(/\n{2,}/);
    const htmlParts = blocks.map((block) => {
      const lines = block.split("\n");
      const isList = lines.every((l) => /^\s*[-•*]\s+/.test(l));
      if (isList) {
        const items = lines
          .map((l) => `<li>${formatInline(l.replace(/^\s*[-•*]\s+/, ""))}</li>`)
          .join("");
        return `<ul class="rich-list">${items}</ul>`;
      }
      return `<p>${lines.map(formatInline).join("<br />")}</p>`;
    });

    el.innerHTML = htmlParts.join("");
    typeset(el);
  }

  function initSubjectApp(config) {
    const subjectId = config.id || "default-subject";
    const storageKey = "subject_reviewed_" + subjectId;

    // Flatten all flashcards with stable IDs
    const allCards = [];
    registeredDecks.forEach((deck, dIdx) => {
      (deck.cards || []).forEach((c, cIdx) => {
        allCards.push({
          uid: `${deck.id || "deck" + dIdx}__${cIdx}`,
          deckId: deck.id || "deck-" + dIdx,
          deckTitle: deck.title || `Тема ${dIdx + 1}`,
          type: c.type || "",
          question: c.question || "",
          answer: c.answer || "",
          explanation: c.explanation || ""
        });
      });
    });

    // Load reviewed flashcard IDs
    let reviewed = {};
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
      if (saved && typeof saved === "object") reviewed = saved;
    } catch {}

    function saveReviewed() {
      try {
        localStorage.setItem(storageKey, JSON.stringify(reviewed));
      } catch {}
    }

    // Determine initial section (respect #theory / #practice / #quiz hash, else first populated section)
    function pickInitialSection() {
      const h = (window.location.hash || "").replace("#", "").toLowerCase();
      if (["theory", "practice", "quiz"].includes(h)) return h;
      if (registeredTheory.length > 0) return "theory";
      if (registeredPractice.length > 0) return "practice";
      if (allCards.length > 0) return "quiz";
      return "theory";
    }

    // State
    let activeSection = pickInitialSection();
    let theoryIdx = 0;
    let practiceIdx = 0;
    let quizDeckFilter = "all";
    let quizCardIdx = 0;
    let quizFlipped = false;
    let shuffledOrder = null; // null or array of uids
    let lastCardKey = null;

    document.title = config.title + " — 100n1 EDA Subjects";
    document.body.innerHTML = `
      <header class="topbar">
        <div class="topbar-inner">
          <div class="brand-group">
            <a class="back-link" id="backLink" href="../index.html">Назад</a>
            <div class="subject-heading-wrap">
              <div class="subject-title" id="subjTitle"></div>
              <div class="subject-sub" id="subjSub"></div>
            </div>
          </div>
          <div class="top-actions">
            <button
              class="btn btn-sound"
              id="soundBtn"
              type="button"
              aria-pressed="true"
              aria-label="Переключить звук бумаги"
              title="Звук бумаги: вкл"
            >🔊</button>
          </div>
        </div>
      </header>

      <nav class="section-tabs-wrap" aria-label="Разделы предмета">
        <div class="section-tabs" id="sectionTabs" role="tablist"></div>
      </nav>

      <div id="sectionRoot"></div>
    `;

    document.getElementById("subjTitle").textContent = config.title;
    document.getElementById("subjSub").textContent = config.subtitle || "";

    const elBackLink = document.getElementById("backLink");
    const elSoundBtn = document.getElementById("soundBtn");
    const elSectionTabs = document.getElementById("sectionTabs");
    const elRoot = document.getElementById("sectionRoot");

    // Sound toggle
    function syncSoundBtn() {
      const enabled = window.PaperAudio ? window.PaperAudio.isEnabled() : false;
      elSoundBtn.textContent = enabled ? "🔊" : "🔇";
      elSoundBtn.title = enabled ? "Звук бумаги: вкл" : "Звук бумаги: выкл";
      elSoundBtn.setAttribute("aria-pressed", String(enabled));
      elSoundBtn.classList.toggle("muted", !enabled);
    }
    elSoundBtn.onclick = () => {
      if (window.PaperAudio) window.PaperAudio.toggle();
      syncSoundBtn();
    };
    document.addEventListener("paperaudio:change", syncSoundBtn);
    syncSoundBtn();

    elBackLink.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      playSound("folderClose");
      const href = elBackLink.href;
      setTimeout(() => {
        window.location.href = href;
      }, 130);
    });

    // ── Section Tabs ──────────────────────────────────────
    function renderSectionTabs() {
      const tabs = [
        { id: "theory", label: "Теория", sub: `Лекции · ${registeredTheory.length}`, cls: "tab-theory" },
        { id: "practice", label: "Практика", sub: `Семинары · ${registeredPractice.length}`, cls: "tab-practice" },
        { id: "quiz", label: "Квиз", sub: `Карточки · ${allCards.length}`, cls: "tab-quiz" }
      ];

      elSectionTabs.innerHTML = "";
      tabs.forEach((t) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.role = "tab";
        btn.setAttribute("aria-selected", String(activeSection === t.id));
        btn.className = `section-tab ${t.cls} ${activeSection === t.id ? "active" : ""}`;
        btn.innerHTML = `
          <span class="section-tab-title">${t.label}</span>
          <span class="section-tab-sub">${t.sub}</span>
        `;
        btn.onclick = () => {
          if (activeSection !== t.id) {
            playSound("tabClick");
            activeSection = t.id;
            quizFlipped = false;
            lastCardKey = null;
            try {
              history.replaceState(null, "", "#" + t.id);
            } catch {}
            renderApp();
          }
        };
        elSectionTabs.appendChild(btn);
      });
    }

    // ── Section 1: Theory (Lectures) ──────────────────────
    function renderTheorySection() {
      if (!registeredTheory.length) {
        elRoot.innerHTML = `
          <main class="layout layout-single">
            <div class="card-stack">
              <section class="card type-theory empty-sheet">
                <div class="sheet-kicker">Теория · Лекции</div>
                <h2>Конспекты лекций пока не добавлены</h2>
                <p class="empty-desc">
                  Добавьте файлы лекций в папку <code>./theory/</code> и подключите их в
                  <code>index.html</code> через <code>window.registerTheory({ ... })</code>.
                </p>
              </section>
            </div>
          </main>
        `;
        return;
      }

      if (theoryIdx >= registeredTheory.length) theoryIdx = 0;
      const lec = registeredTheory[theoryIdx];

      elRoot.innerHTML = `
        <main class="layout">
          <aside class="sidebar">
            <div class="sidebar-title">Лекции (${registeredTheory.length})</div>
            <div class="topic-list" id="theoryList"></div>
          </aside>

          <div class="card-stack">
            <article class="card type-theory page-turn" id="theorySheet">
              <div class="card-meta">
                <span class="badge badge-theory">Лекция ${theoryIdx + 1} из ${registeredTheory.length}</span>
                ${lec.date ? `<span class="q-counter">${escapeHtml(lec.date)}</span>` : ""}
              </div>
              <h1 class="sheet-title" id="lecTitle"></h1>
              <div class="sheet-summary" id="lecSummary"></div>
              <div class="sheet-body" id="lecBody"></div>
              <div class="card-nav">
                <button class="btn" id="prevLecBtn" type="button">← Пред. лекция</button>
                <button class="btn btn-primary" id="nextLecBtn" type="button">След. лекция →</button>
              </div>
            </article>
          </div>
        </main>
      `;

      const listEl = document.getElementById("theoryList");
      registeredTheory.forEach((item, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "topic-list-item" + (i === theoryIdx ? " active" : "");
        b.innerHTML = `<span class="topic-num">${String(i + 1).padStart(2, "0")}</span><span>${escapeHtml(item.title)}</span>`;
        b.onclick = () => {
          if (theoryIdx !== i) {
            playSound("pageFlip");
            theoryIdx = i;
            renderTheorySection();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }
        };
        listEl.appendChild(b);
      });

      document.getElementById("lecTitle").textContent = lec.title;
      const sumEl = document.getElementById("lecSummary");
      if (lec.summary) {
        renderRichText(sumEl, lec.summary);
      } else {
        sumEl.style.display = "none";
      }

      const bodyEl = document.getElementById("lecBody");
      if (lec.content) {
        const block = document.createElement("div");
        block.className = "rich-block";
        renderRichText(block, lec.content);
        bodyEl.appendChild(block);
      }
      (lec.sections || []).forEach((sec) => {
        const wrap = document.createElement("section");
        wrap.className = "note-section";
        if (sec.heading) {
          const h = document.createElement("h2");
          h.className = "note-heading";
          h.textContent = sec.heading;
          typeset(h);
          wrap.appendChild(h);
        }
        if (sec.content) {
          const contentEl = document.createElement("div");
          contentEl.className = "rich-block";
          renderRichText(contentEl, sec.content);
          wrap.appendChild(contentEl);
        }
        if (sec.code) {
          const pre = document.createElement("pre");
          pre.className = "code-block";
          const code = document.createElement("code");
          code.textContent = sec.code;
          pre.appendChild(code);
          wrap.appendChild(pre);
        }
        if (sec.note) {
          const note = document.createElement("div");
          note.className = "margin-note";
          const label = document.createElement("div");
          label.className = "margin-note-label";
          label.textContent = "Заметка";
          const noteText = document.createElement("div");
          renderRichText(noteText, sec.note);
          note.appendChild(label);
          note.appendChild(noteText);
          wrap.appendChild(note);
        }
        bodyEl.appendChild(wrap);
      });

      const prevBtn = document.getElementById("prevLecBtn");
      const nextBtn = document.getElementById("nextLecBtn");
      prevBtn.disabled = theoryIdx === 0;
      nextBtn.disabled = theoryIdx === registeredTheory.length - 1;
      prevBtn.onclick = () => {
        if (theoryIdx > 0) {
          playSound("pageFlip");
          theoryIdx--;
          renderTheorySection();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      };
      nextBtn.onclick = () => {
        if (theoryIdx < registeredTheory.length - 1) {
          playSound("pageFlip");
          theoryIdx++;
          renderTheorySection();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      };
    }

    // ── Section 2: Practice (Seminars) ────────────────────
    function renderPracticeSection() {
      if (!registeredPractice.length) {
        elRoot.innerHTML = `
          <main class="layout layout-single">
            <div class="card-stack">
              <section class="card type-practice empty-sheet">
                <div class="sheet-kicker">Практика · Семинары</div>
                <h2>Материалы семинаров пока не добавлены</h2>
                <p class="empty-desc">
                  Добавьте файлы семинаров в папку <code>./practice/</code> и подключите их в
                  <code>index.html</code> через <code>window.registerPractice({ ... })</code>.
                </p>
              </section>
            </div>
          </main>
        `;
        return;
      }

      if (practiceIdx >= registeredPractice.length) practiceIdx = 0;
      const sem = registeredPractice[practiceIdx];

      elRoot.innerHTML = `
        <main class="layout">
          <aside class="sidebar">
            <div class="sidebar-title">Семинары (${registeredPractice.length})</div>
            <div class="topic-list" id="practiceList"></div>
          </aside>

          <div class="card-stack">
            <article class="card type-practice page-turn" id="practiceSheet">
              <div class="card-meta">
                <span class="badge badge-practice">Семинар ${practiceIdx + 1} из ${registeredPractice.length}</span>
                ${sem.date ? `<span class="q-counter">${escapeHtml(sem.date)}</span>` : ""}
              </div>
              <h1 class="sheet-title" id="semTitle"></h1>
              <div class="sheet-summary" id="semSummary"></div>
              <div class="sheet-body" id="semBody"></div>
              <div class="card-nav">
                <button class="btn" id="prevSemBtn" type="button">← Пред. семинар</button>
                <button class="btn btn-primary" id="nextSemBtn" type="button">След. семинар →</button>
              </div>
            </article>
          </div>
        </main>
      `;

      const listEl = document.getElementById("practiceList");
      registeredPractice.forEach((item, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "topic-list-item" + (i === practiceIdx ? " active" : "");
        b.innerHTML = `<span class="topic-num">${String(i + 1).padStart(2, "0")}</span><span>${escapeHtml(item.title)}</span>`;
        b.onclick = () => {
          if (practiceIdx !== i) {
            playSound("pageFlip");
            practiceIdx = i;
            renderPracticeSection();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }
        };
        listEl.appendChild(b);
      });

      document.getElementById("semTitle").textContent = sem.title;
      const sumEl = document.getElementById("semSummary");
      if (sem.summary) {
        renderRichText(sumEl, sem.summary);
      } else {
        sumEl.style.display = "none";
      }

      const bodyEl = document.getElementById("semBody");
      if (sem.content) {
        const block = document.createElement("div");
        block.className = "rich-block";
        renderRichText(block, sem.content);
        bodyEl.appendChild(block);
      }

      (sem.sections || []).forEach((sec) => {
        const wrap = document.createElement("section");
        wrap.className = "note-section";
        if (sec.heading) {
          const h = document.createElement("h2");
          h.className = "note-heading";
          h.textContent = sec.heading;
          typeset(h);
          wrap.appendChild(h);
        }
        if (sec.content) {
          const contentEl = document.createElement("div");
          contentEl.className = "rich-block";
          renderRichText(contentEl, sec.content);
          wrap.appendChild(contentEl);
        }
        if (sec.code) {
          const pre = document.createElement("pre");
          pre.className = "code-block";
          const code = document.createElement("code");
          code.textContent = sec.code;
          pre.appendChild(code);
          wrap.appendChild(pre);
        }
        bodyEl.appendChild(wrap);
      });

      (sem.problems || []).forEach((prob, pIdx) => {
        const box = document.createElement("div");
        box.className = "problem-card";

        const head = document.createElement("div");
        head.className = "problem-head";
        head.textContent = prob.title || `Задача ${pIdx + 1}`;
        typeset(head);
        box.appendChild(head);

        const stmt = document.createElement("div");
        stmt.className = "rich-block";
        renderRichText(stmt, prob.statement);
        box.appendChild(stmt);

        if (prob.code) {
          const pre = document.createElement("pre");
          pre.className = "code-block";
          const code = document.createElement("code");
          code.textContent = prob.code;
          pre.appendChild(code);
          box.appendChild(pre);
        }

        const actions = document.createElement("div");
        actions.className = "problem-actions";

        if (prob.hint) {
          const hintBox = document.createElement("div");
          hintBox.className = "problem-reveal problem-hint";
          const hintLabel = document.createElement("div");
          hintLabel.className = "reveal-label";
          hintLabel.textContent = "Подсказка";
          const hintBody = document.createElement("div");
          renderRichText(hintBody, prob.hint);
          hintBox.appendChild(hintLabel);
          hintBox.appendChild(hintBody);

          const hintBtn = document.createElement("button");
          hintBtn.type = "button";
          hintBtn.className = "btn btn-sm";
          hintBtn.textContent = "Подсказка";
          hintBtn.onclick = () => {
            playSound("tabClick");
            const open = hintBox.classList.toggle("open");
            hintBtn.textContent = open ? "Скрыть подсказку" : "Подсказка";
          };
          actions.appendChild(hintBtn);
          box.appendChild(actions);
          box.appendChild(hintBox);
        }

        if (prob.solution) {
          const solBox = document.createElement("div");
          solBox.className = "problem-reveal problem-solution";
          const solLabel = document.createElement("div");
          solLabel.className = "reveal-label";
          solLabel.textContent = "Решение";
          const solBody = document.createElement("div");
          renderRichText(solBody, prob.solution);
          solBox.appendChild(solLabel);
          solBox.appendChild(solBody);

          const solBtn = document.createElement("button");
          solBtn.type = "button";
          solBtn.className = "btn btn-sm btn-primary";
          solBtn.textContent = "Показать решение";
          solBtn.onclick = () => {
            playSound("cardFlip");
            const open = solBox.classList.toggle("open");
            solBtn.textContent = open ? "Скрыть решение" : "Показать решение";
          };
          actions.appendChild(solBtn);
          if (!box.contains(actions)) box.appendChild(actions);
          box.appendChild(solBox);
        }

        bodyEl.appendChild(box);
      });

      const prevBtn = document.getElementById("prevSemBtn");
      const nextBtn = document.getElementById("nextSemBtn");
      prevBtn.disabled = practiceIdx === 0;
      nextBtn.disabled = practiceIdx === registeredPractice.length - 1;
      prevBtn.onclick = () => {
        if (practiceIdx > 0) {
          playSound("pageFlip");
          practiceIdx--;
          renderPracticeSection();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      };
      nextBtn.onclick = () => {
        if (practiceIdx < registeredPractice.length - 1) {
          playSound("pageFlip");
          practiceIdx++;
          renderPracticeSection();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      };
    }

    // ── Section 3: Quizzes (Flashcards) ───────────────────
    function getActiveCards() {
      let list =
        quizDeckFilter === "all"
          ? [...allCards]
          : allCards.filter((c) => c.deckId === quizDeckFilter);

      if (shuffledOrder) {
        const orderMap = new Map(shuffledOrder.map((uid, i) => [uid, i]));
        list.sort((a, b) => (orderMap.get(a.uid) ?? 99999) - (orderMap.get(b.uid) ?? 99999));
      }
      return list;
    }

    function renderQuizSection() {
      if (!allCards.length) {
        elRoot.innerHTML = `
          <main class="layout layout-single">
            <div class="card-stack">
              <section class="card type-quiz empty-sheet">
                <div class="sheet-kicker">Квиз · Флешкарточки</div>
                <h2>Флешкарточки пока не добавлены</h2>
                <p class="empty-desc">
                  Добавьте колоду карточек в папку <code>./quizzes/</code> и подключите её в
                  <code>index.html</code> через <code>window.registerFlashcards({ ... })</code>.
                </p>
              </section>
            </div>
          </main>
        `;
        return;
      }

      const list = getActiveCards();
      if (quizCardIdx >= list.length) quizCardIdx = 0;
      const card = list[quizCardIdx];

      elRoot.innerHTML = `
        <section class="filters-bar" id="quizFiltersBar">
          <div class="filter-row" id="deckFilters"></div>
        </section>

        <main class="layout">
          <aside class="sidebar">
            <div class="sidebar-head-row">
              <div class="sidebar-title">Колода карточек</div>
              <button type="button" class="sidebar-reset-link" id="resetReviewedBtn" title="Сбросить отметки просмотра"></button>
            </div>
            <div class="sidebar-legend">
              <span><i class="dot dot-ok"></i>Просмотрено</span>
              <span><i class="dot dot-pending"></i>Новая</span>
            </div>
            <div id="deckNavContainer"></div>
          </aside>

          <div class="flashcard-stage">
            <div class="card-stack">
              <div
                class="flashcard ${quizFlipped ? "is-flipped" : ""}"
                id="flashcard"
                role="button"
                tabindex="0"
                aria-label="Перевернуть карточку"
              >
                <div class="card-meta">
                  <div class="badges">
                    <span class="badge ${quizFlipped ? "badge-answer" : "badge-question"}" id="sideBadge"></span>
                    <span class="badge badge-topic" id="deckBadge"></span>
                  </div>
                  <span class="q-counter" id="cardCounter"></span>
                </div>

                <div class="flashcard-body" id="flashcardBody"></div>

                <div class="flip-cue" id="flipCue"></div>
              </div>
            </div>

            <div class="flashcard-nav-bar">
              <button class="btn" id="prevCardBtn" type="button">← Назад</button>
              <button class="btn btn-primary" id="nextCardBtn" type="button">Далее →</button>
            </div>
          </div>
        </main>
      `;

      // Topic / Deck filter pills + Shuffle button
      const deckFiltersEl = document.getElementById("deckFilters");
      deckFiltersEl.innerHTML = '<span class="filter-label">Темы:</span>';

      const allPill = document.createElement("button");
      allPill.type = "button";
      allPill.className = `pill ${quizDeckFilter === "all" ? "active" : ""}`;
      allPill.textContent = `Все (${allCards.length})`;
      allPill.onclick = () => {
        if (quizDeckFilter !== "all") {
          playSound("tabClick");
          quizDeckFilter = "all";
          quizCardIdx = 0;
          quizFlipped = false;
          renderQuizSection();
        }
      };
      deckFiltersEl.appendChild(allPill);

      registeredDecks.forEach((d, dIdx) => {
        const dId = d.id || "deck-" + dIdx;
        const count = (d.cards || []).length;
        const b = document.createElement("button");
        b.type = "button";
        b.className = `pill ${quizDeckFilter === dId ? "active" : ""}`;
        b.textContent = `${d.title} (${count})`;
        b.onclick = () => {
          if (quizDeckFilter !== dId) {
            playSound("tabClick");
            quizDeckFilter = dId;
            quizCardIdx = 0;
            quizFlipped = false;
            renderQuizSection();
          }
        };
        deckFiltersEl.appendChild(b);
      });

      const shuffleBtn = document.createElement("button");
      shuffleBtn.type = "button";
      shuffleBtn.className = `pill pill-shuffle ${shuffledOrder ? "active" : ""}`;
      shuffleBtn.textContent = shuffledOrder ? "⇄ Перемешано" : "⇄ Перемешать";
      shuffleBtn.onclick = () => {
        playSound("shuffle");
        if (shuffledOrder) {
          shuffledOrder = null;
        } else {
          const uids = allCards.map((c) => c.uid);
          for (let i = uids.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [uids[i], uids[j]] = [uids[j], uids[i]];
          }
          shuffledOrder = uids;
        }
        quizCardIdx = 0;
        quizFlipped = false;
        renderQuizSection();
      };
      deckFiltersEl.appendChild(shuffleBtn);

      // Sidebar deck grid with per-topic reset
      const navEl = document.getElementById("deckNavContainer");
      const groups = new Map();
      list.forEach((c, idx) => {
        if (!groups.has(c.deckId)) {
          groups.set(c.deckId, { deckId: c.deckId, title: c.deckTitle, items: [] });
        }
        groups.get(c.deckId).items.push({ c, idx });
      });

      function resetDeckReviewed(deckId) {
        let changed = false;
        allCards.forEach((c) => {
          if (c.deckId === deckId && reviewed[c.uid]) {
            delete reviewed[c.uid];
            changed = true;
          }
        });
        if (!changed) return;
        playSound("folderClose");
        saveReviewed();
        quizFlipped = false;
        renderQuizSection();
      }

      groups.forEach(({ deckId, title, items }) => {
        const groupEl = document.createElement("div");
        groupEl.className = "nav-topic-group";

        const headRow = document.createElement("div");
        headRow.className = "nav-topic-head";

        const heading = document.createElement("div");
        heading.className = "nav-topic-title";
        heading.textContent = title;
        headRow.appendChild(heading);

        const hasDeckReviewed = items.some(({ c }) => reviewed[c.uid]);
        const topicResetBtn = document.createElement("button");
        topicResetBtn.type = "button";
        topicResetBtn.className = "topic-reset-btn";
        topicResetBtn.textContent = "↺";
        topicResetBtn.title = `Сбросить тему «${title}»`;
        topicResetBtn.setAttribute("aria-label", `Сбросить тему ${title}`);
        topicResetBtn.disabled = !hasDeckReviewed;
        topicResetBtn.onclick = () => resetDeckReviewed(deckId);
        headRow.appendChild(topicResetBtn);

        groupEl.appendChild(headRow);

        const grid = document.createElement("div");
        grid.className = "nav-grid";

        items.forEach(({ c, idx }) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className =
            "nav-item" +
            (idx === quizCardIdx ? " active" : "") +
            (reviewed[c.uid] ? " correct" : "");
          btn.textContent = idx + 1;
          btn.title = `Карточка ${idx + 1}`;
          btn.onclick = () => {
            if (quizCardIdx !== idx) {
              playSound("pageFlip");
              quizCardIdx = idx;
              quizFlipped = false;
              renderQuizSection();
            }
          };
          grid.appendChild(btn);
        });

        groupEl.appendChild(grid);
        navEl.appendChild(groupEl);
      });

      // Top sidebar reset button (resets active topic when filtered, or all topics when "Все")
      const resetAllBtn = document.getElementById("resetReviewedBtn");
      const hasAnyVisibleReviewed = list.some((c) => reviewed[c.uid]);
      resetAllBtn.textContent = quizDeckFilter === "all" ? "Сбросить всё" : "Сбросить тему";
      resetAllBtn.disabled = !hasAnyVisibleReviewed;
      resetAllBtn.onclick = () => {
        if (!hasAnyVisibleReviewed) return;
        if (quizDeckFilter !== "all") {
          resetDeckReviewed(quizDeckFilter);
          return;
        }
        playSound("folderClose");
        reviewed = {};
        localStorage.removeItem(storageKey);
        quizFlipped = false;
        renderQuizSection();
      };

      // Render active flashcard face
      const cardEl = document.getElementById("flashcard");
      const sideBadge = document.getElementById("sideBadge");
      const deckBadge = document.getElementById("deckBadge");
      const cardCounter = document.getElementById("cardCounter");
      const bodyEl = document.getElementById("flashcardBody");
      const flipCue = document.getElementById("flipCue");

      const currentKey = `${card.uid}_${quizFlipped ? "back" : "front"}`;
      if (lastCardKey !== null && lastCardKey !== currentKey) {
        cardEl.classList.add(lastCardKey.startsWith(card.uid) ? "card-flip-anim" : "page-turn");
      }
      lastCardKey = currentKey;

      sideBadge.textContent = quizFlipped ? "Ответ" : "Вопрос";
      deckBadge.textContent = card.deckTitle;
      cardCounter.textContent = `Карточка ${quizCardIdx + 1} из ${list.length}`;

      if (!quizFlipped) {
        // FRONT: Question only
        const qDiv = document.createElement("div");
        qDiv.className = "flashcard-question";
        renderRichText(qDiv, card.question);
        bodyEl.appendChild(qDiv);

        flipCue.innerHTML = '<span>Нажмите на карточку, чтобы увидеть ответ</span> <span class="flip-icon">↻</span>';
      } else {
        // BACK: Revealed Result + Explanation
        const qRecall = document.createElement("div");
        qRecall.className = "flashcard-question-recall";
        renderRichText(qRecall, card.question);
        bodyEl.appendChild(qRecall);

        const ansBox = document.createElement("div");
        ansBox.className = "flashcard-answer-box";
        const ansLabel = document.createElement("div");
        ansLabel.className = "flashcard-answer-label";
        ansLabel.textContent = "Ответ";
        const ansText = document.createElement("div");
        ansText.className = "flashcard-answer-text";
        renderRichText(ansText, card.answer || "—");
        ansBox.appendChild(ansLabel);
        ansBox.appendChild(ansText);
        bodyEl.appendChild(ansBox);

        if (card.explanation) {
          const expBox = document.createElement("div");
          expBox.className = "flashcard-explanation";
          const expLabel = document.createElement("div");
          expLabel.className = "margin-note-label";
          expLabel.textContent = "Пояснение";
          const expText = document.createElement("div");
          renderRichText(expText, card.explanation);
          expBox.appendChild(expLabel);
          expBox.appendChild(expText);
          bodyEl.appendChild(expBox);
        }

        flipCue.innerHTML = '<span>Нажмите ещё раз, чтобы вернуться к вопросу</span> <span class="flip-icon">↺</span>';
      }

      function toggleFlip() {
        playSound("cardFlip");
        quizFlipped = !quizFlipped;
        if (quizFlipped && !reviewed[card.uid]) {
          reviewed[card.uid] = true;
          saveReviewed();
        }
        renderQuizSection();
      }

      cardEl.onclick = (e) => {
        // Allow user to highlight/copy text without flipping accidentally
        if (window.getSelection && window.getSelection().toString().length > 0) return;
        toggleFlip();
      };
      cardEl.onkeydown = (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggleFlip();
        }
      };

      const prevBtn = document.getElementById("prevCardBtn");
      const nextBtn = document.getElementById("nextCardBtn");
      prevBtn.disabled = quizCardIdx === 0;
      nextBtn.disabled = quizCardIdx === list.length - 1;
      prevBtn.onclick = () => {
        if (quizCardIdx > 0) {
          playSound("pageFlip");
          quizCardIdx--;
          quizFlipped = false;
          renderQuizSection();
        }
      };
      nextBtn.onclick = () => {
        if (quizCardIdx < list.length - 1) {
          playSound("pageFlip");
          quizCardIdx++;
          quizFlipped = false;
          renderQuizSection();
        }
      };
    }

    function renderApp() {
      renderSectionTabs();
      if (activeSection === "theory") renderTheorySection();
      else if (activeSection === "practice") renderPracticeSection();
      else renderQuizSection();
    }

    // Global keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      if (activeSection === "quiz" && allCards.length) {
        if (e.key === " " && document.activeElement !== document.getElementById("flashcard")) {
          e.preventDefault();
          const fc = document.getElementById("flashcard");
          if (fc) fc.click();
        } else if (e.key === "ArrowRight") {
          const btn = document.getElementById("nextCardBtn");
          if (btn && !btn.disabled) btn.click();
        } else if (e.key === "ArrowLeft") {
          const btn = document.getElementById("prevCardBtn");
          if (btn && !btn.disabled) btn.click();
        }
      } else if (activeSection === "theory" && registeredTheory.length) {
        if (e.key === "ArrowRight") {
          const btn = document.getElementById("nextLecBtn");
          if (btn && !btn.disabled) btn.click();
        } else if (e.key === "ArrowLeft") {
          const btn = document.getElementById("prevLecBtn");
          if (btn && !btn.disabled) btn.click();
        }
      } else if (activeSection === "practice" && registeredPractice.length) {
        if (e.key === "ArrowRight") {
          const btn = document.getElementById("nextSemBtn");
          if (btn && !btn.disabled) btn.click();
        } else if (e.key === "ArrowLeft") {
          const btn = document.getElementById("prevSemBtn");
          if (btn && !btn.disabled) btn.click();
        }
      }
    });

    renderApp();
    window.addEventListener("load", () => typeset(elRoot));
  }

  window.initSubjectApp = initSubjectApp;
  window.initQuizApp = initSubjectApp;
})();
