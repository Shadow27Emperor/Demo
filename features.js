/* ==========================================================================
   FEATURES.JS — SEGMENTED FEATURE MODULES (Single Clean File)
   --------------------------------------------------------------------------
   [SEGMENT 1] ImageCompress   — Browser-side <canvas> photo resizer (~150 KB)
   [SEGMENT 2] DepositLedger   — ₹500 deposit, Hold-to-Confirm -₹100, Credit
   [SEGMENT 3] TriageQueue     — 4 Tappable Summary Cards + Filters + Deck CTA
   [SEGMENT 4] FlashCard       — Scannable Coach Cards (Review CTA, Streak, Time)
   [SEGMENT 5] RecapRetention  — Stacked 1-by-1 Report Deck + Swipe + Recap
   ========================================================================== */


/* ==========================================================================
   [SEGMENT 1] IMAGE COMPRESS (Browser <canvas> Resizer)
   ========================================================================== */
window.ImageCompress = {
  compress(file, maxWidth = 1080, quality = 0.75) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith("image/")) {
        reject(new Error("Choose a valid image file."));
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxWidth / img.width);
          const width = Math.max(1, Math.round(img.width * scale));
          const height = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          canvas.getContext("2d").drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL("image/jpeg", quality);
          const sizeKB = Math.max(1, Math.round((dataUrl.length * 3) / 4 / 1024));
          resolve({ dataUrl, sizeKB, width, height });
        };
        img.onerror = () => reject(new Error("Could not decode image."));
        img.src = e.target.result;
      };
      reader.onerror = () => reject(new Error("Could not read file."));
      reader.readAsDataURL(file);
    });
  }
};


/* ==========================================================================
   [SEGMENT 2] DEPOSIT LEDGER (₹500 Deposit + Celebratory Bonus + Hold -₹100)
   ========================================================================== */
window.DepositLedger = {
  holdTimer: null,

  getSummary(client) {
    const deposit = Number(client.deposit ?? (window.APP ? window.APP.depositAmount : 500));
    const deductions = Array.isArray(client.deductions) ? client.deductions : [];
    const totalDeducted = deductions.reduce((sum, d) => sum + Number(d.amount || 0), 0);
    const remainingDeposit = Math.max(0, deposit - totalDeducted);
    const bonus = Number(client.streakBonus || 0);
    const netCredit = remainingDeposit + bonus;
    const atRisk = totalDeducted > 0 || remainingDeposit < deposit;
    return { deposit, totalDeducted, remainingDeposit, bonus, netCredit, deductions, atRisk };
  },

  addDeduction(clientId, amount = 100, reason = "Missed check-in log") {
    const client = window.APP.clients.find((c) => c.id === clientId);
    if (!client) return;
    const summary = this.getSummary(client);
    if (summary.remainingDeposit <= 0) {
      window.showToast("Deposit balance is already ₹0", "gold");
      return;
    }
    const actualAmount = Math.min(amount, summary.remainingDeposit);
    client.deductions = client.deductions || [];
    const dateStr = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short" });
    client.deductions.push({ amount: actualAmount, reason, date: dateStr });
    window.saveAppState();
    window.renderApp();
    if (window.RecapRetention && window.RecapRetention.isDeckOpen()) {
      window.RecapRetention.creditRollDir = "down";
      window.RecapRetention.renderDeckCard(false);
    }
    window.showToast(`Recorded -₹${actualAmount} for ${client.name.split(" ")[0]}`, "coral");
  },

  undoLastDeduction(clientId) {
    const client = window.APP.clients.find((c) => c.id === clientId);
    if (!client || !client.deductions || !client.deductions.length) return;
    const removed = client.deductions.pop();
    window.saveAppState();
    window.renderApp();
    if (window.RecapRetention && window.RecapRetention.isDeckOpen()) {
      window.RecapRetention.creditRollDir = "up";
      window.RecapRetention.renderDeckCard(false);
    }
    window.showToast(`Restored ₹${removed.amount} to ${client.name.split(" ")[0]}`, "sage");
  },

  bindHoldButtons(container) {
    if (!container) return;
    container.querySelectorAll("[data-hold-deduct]").forEach((btn) => {
      const clientId = btn.getAttribute("data-hold-deduct");
      let fired = false;

      const cancelHold = () => {
        clearTimeout(this.holdTimer);
        btn.classList.remove("holding");
      };

      const startHold = (e) => {
        if (e.button && e.button !== 0) return;
        fired = false;
        btn.classList.add("holding");
        clearTimeout(this.holdTimer);
        this.holdTimer = setTimeout(() => {
          fired = true;
          btn.classList.remove("holding");
          if (navigator.vibrate) navigator.vibrate([12, 30, 18]);
          this.addDeduction(clientId, 100, "Missed check-in log");
        }, 650);
      };

      btn.onpointerdown = startHold;
      btn.onpointerup = () => {
        if (!fired) window.showToast("Hold button to deduct ₹100", "gold");
        cancelHold();
      };
      btn.onpointerleave = cancelHold;
      btn.onpointercancel = cancelHold;
    });
  },

  /* Client Side Card (Placed right after Progress Photos, celebratory when bonus > 0) */
  renderClientLedger(client) {
    const s = this.getSummary(client);
    const esc = window.escapeHtml;
    const hasBonus = s.bonus > 0;
    const deductionItems = s.deductions.length
      ? s.deductions
          .map(
            (d) => `
          <div class="row sub tab" style="margin-top:5px;">
            <span>• ${esc(d.reason)} (${esc(d.date)})</span>
            <strong style="color:var(--c-coral);">-₹${d.amount}</strong>
          </div>`
          )
          .join("")
      : `<div class="sub" style="margin-top:5px;">Zero missed-log deductions — full deposit protected.</div>`;

    return `
      <section class="card card-fog fog-gold tex-money ${hasBonus ? "credit-celebrate" : ""}">
        <div class="row" style="margin-bottom:8px;">
          <div class="row-inline">
            <span class="cat-dot dot-gold"></span>
            <h2 class="t-h2">Month 2 Credit</h2>
          </div>
          <span class="pill pill-gold tab">₹${s.netCredit}</span>
        </div>

        ${
          hasBonus
            ? `<div class="bonus-banner tab">
                <span aria-hidden="true">✦</span>
                <span><strong>+₹${s.bonus} streak bonus unlocked!</strong> Keep your streak alive.</span>
              </div>`
            : ""
        }

        <div class="inner-well row sub tab">
          <span>Deposit held: <strong class="tx-main">₹${s.deposit}</strong></span>
          <span>Bonus: <strong style="color:var(--c-gold);">+₹${s.bonus}</strong></span>
        </div>
        ${deductionItems}
      </section>
    `;
  },

  /* Compact Collapsible Bar inside Coach 1-by-1 Flash Card */
  renderCompactDrawerLedger(client, isOpen, rollDir) {
    const s = this.getSummary(client);
    const esc = window.escapeHtml;
    const rollClass = rollDir === "up" ? "odo-up" : rollDir === "down" ? "odo-down" : "";

    return `
      <div class="card card-fog fog-gold tex-money compact-ledger">
        <button type="button" class="ledger-toggle row" onclick="window.RecapRetention.toggleLedger()">
          <span class="row-inline">
            <span class="cat-dot dot-gold"></span>
            <span class="t-label">Month 2 Credit</span>
          </span>
          <span class="row-inline">
            <strong class="tab ${rollClass}" style="color:var(--c-gold);font-size:15px;">₹${s.netCredit}</strong>
            <span class="sub">${isOpen ? "Hide ▴" : "Edit ▾"}</span>
          </span>
        </button>

        ${
          isOpen
            ? `<div class="ledger-expand col">
                <div class="inner-well row sub tab">
                  <span>Held: <strong class="tx-main">₹${s.deposit}</strong></span>
                  <span>Deducted: <strong style="color:var(--c-coral);">-₹${s.totalDeducted}</strong></span>
                  <span>Bonus: <strong style="color:var(--c-gold);">+₹${s.bonus}</strong></span>
                </div>
                <div class="row-inline" style="gap:8px;">
                  <button type="button" class="btn btn-hold-coral btn-sm" data-hold-deduct="${esc(client.id)}">
                    <span class="hold-fill" aria-hidden="true"></span>
                    <span class="hold-txt">Hold: -₹100 log</span>
                  </button>
                  ${
                    s.deductions.length
                      ? `<button type="button" class="btn btn-sm" onclick="window.DepositLedger.undoLastDeduction('${esc(client.id)}')">Undo last</button>`
                      : ""
                  }
                </div>
              </div>`
            : ""
        }
      </div>
    `;
  }
};


/* ==========================================================================
   [SEGMENT 3] TRIAGE QUEUE (4 Tappable Summary Cards + Optional Filter Chips)
   ========================================================================== */
window.TriageQueue = {
  isRenewalRisk(c) {
    const ratio = c.habitsTotal ? c.habitsDone / c.habitsTotal : 1;
    return Number(c.week) >= 3 && (ratio < 0.5 || Number(c.daysLogged) < 4);
  },

  isStreakAtRisk(c) {
    const loggedToday = Array.isArray(c.weekLogDots) && c.weekLogDots.length === 7 ? Boolean(c.weekLogDots[6]) : true;
    return !loggedToday || Number(c.streakDays || 0) <= 5;
  },

  isHighStreak(c) {
    return Number(c.streakDays || 0) >= 14;
  },

  isCreditAtRisk(c) {
    return window.DepositLedger.getSummary(c).atRisk;
  },

  filterClients(clients, filter) {
    if (filter === "needs_review") return clients.filter((c) => !c.reviewed);
    if (filter === "missing_photos") return clients.filter((c) => Number(c.photosUploaded) < Number(c.photosExpected));
    if (filter === "renewal_risk") return clients.filter((c) => this.isRenewalRisk(c));
    if (filter === "streak_risk") return clients.filter((c) => this.isStreakAtRisk(c));
    if (filter === "high_streak") return clients.filter((c) => this.isHighStreak(c));
    if (filter === "credit_risk") return clients.filter((c) => this.isCreditAtRisk(c));
    return clients;
  },

  render(rootId, clients) {
    const root = document.getElementById(rootId);
    if (!root) return;

    const counts = {
      all: clients.length,
      needs_review: this.filterClients(clients, "needs_review").length,
      missing_photos: this.filterClients(clients, "missing_photos").length,
      renewal_risk: this.filterClients(clients, "renewal_risk").length,
      streak_risk: this.filterClients(clients, "streak_risk").length,
      high_streak: this.filterClients(clients, "high_streak").length,
      credit_risk: this.filterClients(clients, "credit_risk").length
    };

    /* 4 Tappable Top Summary Cards — tap to filter list instantly (tap again to reset to All) */
    const summaryCards = [
      { key: "needs_review", num: counts.needs_review, label: "Needs review", tone: "gold", tex: "review" },
      { key: "missing_photos", num: counts.missing_photos, label: "Missing photos", tone: "coral", tex: "photos" },
      { key: "renewal_risk", num: counts.renewal_risk, label: "Renewal risk", tone: "coral", tex: "risk" },
      { key: "streak_risk", num: counts.streak_risk, label: "Streak at risk", tone: "blue", tex: "streak" }
    ];

    /* Optional Quick Filter Chips (All + High Streak + Credit at Risk + Core filters) */
    const chips = [
      { key: "all", label: `All (${counts.all})`, tone: "sage" },
      { key: "needs_review", label: `Needs Review (${counts.needs_review})`, tone: "gold" },
      { key: "missing_photos", label: `Missing Photos (${counts.missing_photos})`, tone: "coral" },
      { key: "high_streak", label: `High Streak (${counts.high_streak})`, tone: "sage" },
      { key: "credit_risk", label: `Credit at Risk (${counts.credit_risk})`, tone: "gold" }
    ];

    const deckCount = counts.needs_review > 0 ? counts.needs_review : counts.all;
    const deckTitle = counts.needs_review > 0
      ? `Start giving reports · ${counts.needs_review} waiting`
      : `Flip through roster · ${counts.all} cards`;
    const deckSub = counts.needs_review > 0
      ? "1-by-1 flash cards with calories, photos & quick replies"
      : "All caught up — tap to review any client card";

    root.innerHTML = `
      <!-- 4 Tappable Top Summary Cards -->
      <div class="triage-bar" role="tablist" aria-label="Coach triage summary">
        ${summaryCards
          .map(
            (t) => `
          <button
            type="button"
            role="tab"
            aria-selected="${window.activeFilter === t.key}"
            class="triage-tile tile-${t.tone} tex-${t.tex} ${window.activeFilter === t.key ? "active" : ""}"
            onclick="window.toggleTriageFilter('${t.key}')"
          >
            <span class="triage-num tab">${t.num}</span>
            <span class="triage-lbl">${t.label}</span>
          </button>`
          )
          .join("")}
      </div>

      <!-- LONG COACH BUTTON: 1-by-1 Flash Card Report Deck -->
      <button
        type="button"
        class="report-launch-btn tex-review"
        onclick="window.RecapRetention.startReportDeck()"
        ${deckCount === 0 ? "disabled" : ""}
      >
        <span class="report-launch-left">
          <span class="report-play-badge" aria-hidden="true">▶</span>
          <span class="report-copy">
            <span class="report-launch-title">${deckTitle}</span>
            <span class="report-launch-sub">${deckSub}</span>
          </span>
        </span>
        <span class="report-launch-arrow" aria-hidden="true">→</span>
      </button>

      <!-- Scrollable Filter Chips -->
      <div class="chips no-scrollbar" role="tablist" aria-label="Roster filters">
        ${chips
          .map(
            (ch) => `
          <button
            type="button"
            role="tab"
            aria-selected="${window.activeFilter === ch.key}"
            class="chip chip-${ch.tone} ${window.activeFilter === ch.key ? "active" : ""}"
            onclick="window.setTriageFilter('${ch.key}')"
          >${ch.label}</button>`
          )
          .join("")}
      </div>
    `;
  }
};


/* ==========================================================================
   [SEGMENT 4] FLASH CARD ROSTER (Clean Cards · Prominent Review CTA · Scannable Streak & Time)
   ========================================================================== */
window.FlashCard = {
  renderList(rootId, clients, filter) {
    const root = document.getElementById(rootId);
    if (!root) return;
    const esc = window.escapeHtml;
    const filtered = window.TriageQueue.filterClients(clients, filter);

    if (!filtered.length) {
      root.innerHTML = `
        <div class="card card-fog fog-sage tex-habits empty-state">
          <div class="t-h2" style="color:var(--c-sage);">All clear in this filter</div>
          <p class="sub" style="margin-top:4px;">No clients match right now. Tap All to see your full roster.</p>
        </div>
      `;
      return;
    }

    root.innerHTML = `
      <div class="col" style="gap:10px;">
        ${filtered
          .map((c) => {
            const mode = c.cadence || window.APP.defaultCadence;
            const isDaily = mode === "daily";
            const missingPhotos = Number(c.photosUploaded) < Number(c.photosExpected);
            const isRisk = window.TriageQueue.isRenewalRisk(c);
            const delta = +(c.weightNow - c.weightPrev).toFixed(1);
            const deltaStr = `${delta > 0 ? "+" : ""}${delta.toFixed(1)} kg`;
            const credit = window.DepositLedger.getSummary(c);
            const kcalVal = Number(isDaily ? c.kcalToday : c.kcalAvg7d).toLocaleString();
            const toneClass = isRisk ? "fog-coral tex-risk" : !c.reviewed ? "fog-gold tex-review" : "fog-sage tex-habits";

            return `
              <article class="roster-card card-fog ${toneClass}">
                <!-- Row 1: Identity + Status Badges + Prominent Review CTA -->
                <div class="row" style="align-items:flex-start;">
                  <div style="min-width:0;">
                    <div class="row-inline" style="flex-wrap:wrap;gap:6px;">
                      <strong class="t-h2 truncate">${esc(c.name)}</strong>
                      <span class="sub tab">Wk ${c.week}</span>
                      ${!c.reviewed ? `<span class="badge badge-gold">Needs review</span>` : `<span class="badge badge-sage">Reviewed</span>`}
                      ${isRisk ? `<span class="badge badge-coral">Renewal risk</span>` : ""}
                    </div>
                    <!-- Scannable Streak + Last Check-in Row -->
                    <div class="roster-scannable tab">
                      <span class="streak-chip ${c.streakDays >= 14 ? "high" : ""}">🔥 ${c.streakDays}d streak</span>
                      <span class="time-chip">◷ ${esc(c.lastCheckIn || "Recently")}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    class="btn ${!c.reviewed ? "btn-p" : ""} btn-sm"
                    onclick="window.RecapRetention.openClientInDeck('${esc(c.id)}')"
                  >${!c.reviewed ? "Review" : "Open"}</button>
                </div>

                <!-- Row 2: Color-Coded Key Metrics (Photo stands out in Coral when missing) -->
                <div class="roster-metrics tab">
                  <span class="metric-item"><i class="m-dot dot-blue"></i>${kcalVal} kcal</span>
                  <span class="metric-item"><i class="m-dot dot-sage"></i>${Number(c.weightNow).toFixed(1)} kg <em style="font-style:normal;color:${delta <= 0 ? "var(--c-sage)" : "var(--c-coral)"};">(${deltaStr})</em></span>
                  <span class="metric-item ${missingPhotos ? "metric-alert" : ""}">
                    <i class="m-dot ${missingPhotos ? "dot-coral" : "dot-sage"}"></i>
                    ${c.photosUploaded}/${c.photosExpected} ${missingPhotos ? "Missing" : "Photos"}
                  </span>
                  <span class="metric-item" style="color:var(--c-gold);margin-left:auto;"><i class="m-dot dot-gold"></i>₹${credit.netCredit}</span>
                </div>
              </article>
            `;
          })
          .join("")}
      </div>
    `;
  },

  setCadence(clientId, cadence) {
    const client = window.APP.clients.find((c) => c.id === clientId);
    if (!client) return;
    client.cadence = cadence;
    window.saveAppState();
    window.renderCoachView();
    if (window.RecapRetention && window.RecapRetention.isDeckOpen()) {
      window.RecapRetention.renderDeckCard(false);
    }
  },

  saveKcalFromDeck(clientId, rawVal) {
    const inp = document.getElementById("deckKcalInp");
    const val = Number(rawVal);
    if (!val || isNaN(val) || val < 500 || val > 6000) {
      if (inp) inp.classList.add("inp-error");
      window.showToast("Enter calories between 500 and 6,000", "coral");
      return;
    }
    const client = window.APP.clients.find((c) => c.id === clientId);
    if (!client) return;
    client.kcalToday = Math.round(val);
    client.kcalAvg7d = Math.round(((client.kcalAvg7d || val) * 6 + client.kcalToday) / 7);
    client.daysLogged = Math.min(7, Number(client.daysLogged || 0) + 1);
    if (Array.isArray(client.weekLogDots) && client.weekLogDots.length === 7) {
      client.weekLogDots[6] = true;
    }
    window.saveAppState();
    window.renderCoachView();
    if (window.RecapRetention && window.RecapRetention.isDeckOpen()) {
      window.RecapRetention.showKcalEditor = false;
      window.RecapRetention.renderDeckCard(false);
    }
    window.showToast(`Logged ${client.kcalToday.toLocaleString()} kcal ✓`, "blue");
  }
};


/* ==========================================================================
   [SEGMENT 5] RECAP & RETENTION (Stacked 1-by-1 Report Deck + Swipe + Recap)
   ========================================================================== */
window.RecapRetention = {
  deckQueue: [],
  deckIndex: 0,
  reportsSentCount: 0,
  deckCompleted: false,
  showKcalEditor: false,
  ledgerExpanded: false,
  creditRollDir: null,

  quickReplies: [
    "Strong week — keep protein steady and send Sunday photos by 10 AM.",
    "Scale dipped nicely. Stay consistent on steps and water this week.",
    "Missed your photo log — send a quick front/side snap tomorrow morning."
  ],

  isDeckOpen() {
    const el = document.getElementById("reviewSheetBackdrop");
    return Boolean(el && el.classList.contains("open"));
  },

  startReportDeck() {
    const pending = window.APP.clients.filter((c) => !c.reviewed);
    const list = pending.length
      ? pending
      : window.TriageQueue.filterClients(window.APP.clients, window.activeFilter);
    if (!list.length) {
      window.showToast("No clients available to review", "gold");
      return;
    }
    this.deckQueue = list.map((c) => c.id);
    this.deckIndex = 0;
    this.reportsSentCount = 0;
    this.deckCompleted = false;
    this.showKcalEditor = false;
    this.ledgerExpanded = false;
    this.creditRollDir = null;
    this.renderDeckCard(true);
    document.getElementById("reviewSheetBackdrop").classList.add("open");
  },

  openClientInDeck(clientId) {
    const filtered = window.TriageQueue.filterClients(window.APP.clients, window.activeFilter);
    const ordered = filtered.map((c) => c.id);
    const startIdx = ordered.indexOf(clientId);
    this.deckQueue = startIdx >= 0 ? ordered : [clientId];
    this.deckIndex = startIdx >= 0 ? startIdx : 0;
    this.reportsSentCount = 0;
    this.deckCompleted = false;
    this.showKcalEditor = false;
    this.ledgerExpanded = false;
    this.creditRollDir = null;
    this.renderDeckCard(true);
    document.getElementById("reviewSheetBackdrop").classList.add("open");
  },

  closeReviewSheet() {
    const backdrop = document.getElementById("reviewSheetBackdrop");
    if (backdrop) backdrop.classList.remove("open");
    this.showKcalEditor = false;
    this.ledgerExpanded = false;
  },

  toggleLedger() {
    this.ledgerExpanded = !this.ledgerExpanded;
    this.creditRollDir = null;
    this.renderDeckCard(false);
  },

  toggleKcalEditor() {
    this.showKcalEditor = !this.showKcalEditor;
    this.renderDeckCard(false);
  },

  stepDeck(dir) {
    const next = this.deckIndex + dir;
    if (next < 0) return;
    if (next >= this.deckQueue.length) {
      this.deckCompleted = true;
    } else {
      this.deckIndex = next;
      this.deckCompleted = false;
    }
    this.showKcalEditor = false;
    this.ledgerExpanded = false;
    this.creditRollDir = null;
    this.renderDeckCard(true);
  },

  renderDeckCard(animateSlide = true) {
    const body = document.getElementById("reviewSheetBody");
    if (!body) return;
    const esc = window.escapeHtml;

    if (this.deckCompleted || !this.deckQueue.length) {
      body.innerHTML = `
        <div class="card card-fog fog-sage tex-habits deck-slide empty-state" style="padding:32px 18px;">
          <div class="done-badge">✓</div>
          <h2 class="t-h1" style="color:var(--c-sage);">All reports completed</h2>
          <p class="sub" style="margin-top:6px;">
            ${this.reportsSentCount > 0
              ? `Sent ${this.reportsSentCount} client report${this.reportsSentCount === 1 ? "" : "s"} in this session.`
              : "Reached the end of the flash card deck."}
          </p>
          <button type="button" class="btn btn-p" style="width:100%;margin-top:18px;" onclick="window.RecapRetention.closeReviewSheet()">
            Back to roster
          </button>
        </div>
      `;
      return;
    }

    const clientId = this.deckQueue[this.deckIndex];
    const client = window.APP.clients.find((c) => c.id === clientId);
    if (!client) {
      this.stepDeck(1);
      return;
    }

    const total = this.deckQueue.length;
    const pos = this.deckIndex + 1;
    const pct = Math.round((pos / total) * 100);
    const isLast = pos === total;
    const nextClient = !isLast ? window.APP.clients.find((c) => c.id === this.deckQueue[this.deckIndex + 1]) : null;

    const mode = client.cadence || window.APP.defaultCadence;
    const isDaily = mode === "daily";
    const missingPhotos = Number(client.photosUploaded) < Number(client.photosExpected);
    const isRisk = window.TriageQueue.isRenewalRisk(client);
    const delta = +(client.weightNow - client.weightPrev).toFixed(1);
    const deltaStr = `${delta > 0 ? "+" : ""}${delta.toFixed(1)} kg`;
    const dayLetters = ["M", "T", "W", "T", "F", "S", "S"];
    const dots = Array.isArray(client.weekLogDots) && client.weekLogDots.length === 7
      ? client.weekLogDots
      : [true, true, true, false, true, false, false];
    const mainTone = isRisk ? "fog-coral tex-risk" : !client.reviewed ? "fog-gold tex-review" : "fog-sage tex-habits";

    const photosHtml =
      Array.isArray(client.photoUrls) && client.photoUrls.length
        ? `<div class="thumb-strip">
            ${client.photoUrls.map((u) => `<img src="${esc(u)}" alt="Client progress photo" class="thumb-img" />`).join("")}
           </div>`
        : "";

    body.innerHTML = `
      <div class="row">
        <div class="row-inline" style="gap:8px;">
          <span class="pill pill-sage tab">Card ${pos} / ${total}</span>
          ${this.deckIndex > 0 ? `<button type="button" class="btn btn-sm" onclick="window.RecapRetention.stepDeck(-1)">← Prev</button>` : ""}
          ${!isLast ? `<button type="button" class="btn btn-sm" onclick="window.RecapRetention.stepDeck(1)">Skip →</button>` : ""}
        </div>
        <button type="button" class="btn btn-sm" onclick="window.RecapRetention.closeReviewSheet()" aria-label="Close deck">✕</button>
      </div>
      <div class="deck-track"><div class="deck-fill" style="width:${pct}%;"></div></div>

      <div class="deck-stage">
        <div id="activeDeckCard" class="deck-front ${animateSlide ? "deck-slide" : ""} col" style="gap:10px;">
          <!-- Identity + Sliding Daily | Weekly Toggle -->
          <div class="card card-fog ${mainTone}">
            <div class="row" style="align-items:flex-start;">
              <div style="min-width:0;">
                <div class="row-inline" style="flex-wrap:wrap;gap:6px;">
                  <h2 class="t-h1">${esc(client.name)}</h2>
                  <span class="pill pill-neu tab">Wk ${client.week}</span>
                  ${isRisk ? `<span class="badge badge-coral">Renewal risk</span>` : ""}
                </div>
                <div class="roster-scannable tab" style="margin-top:6px;">
                  <span class="streak-chip ${client.streakDays >= 14 ? "high" : ""}">🔥 ${client.streakDays}d streak</span>
                  <span class="time-chip">◷ ${esc(client.lastCheckIn || "Recently")}</span>
                  <span class="sub">${client.habitsDone}/${client.habitsTotal} habits</span>
                </div>
              </div>
              <div class="seg-mini" role="tablist" aria-label="Cadence view">
                <div class="seg-glider" style="transform:translateX(${isDaily ? "0%" : "100%"});"></div>
                <button type="button" class="${isDaily ? "active" : ""}" onclick="window.FlashCard.setCadence('${esc(client.id)}','daily')">Daily</button>
                <button type="button" class="${!isDaily ? "active" : ""}" onclick="window.FlashCard.setCadence('${esc(client.id)}','weekly')">Weekly</button>
              </div>
            </div>
          </div>

          <!-- Data Tiles: Blue (Kcal) + Sage (Weight) -->
          <div class="g2">
            <div class="card card-fog fog-blue tex-kcal">
              <div class="row" style="margin-bottom:4px;">
                <span class="t-micro" style="color:var(--c-blue);">${isDaily ? "Today kcal" : "7d avg kcal"}</span>
                <button type="button" class="tiny-link" style="color:var(--c-blue);" onclick="window.RecapRetention.toggleKcalEditor()">+ Log</button>
              </div>
              <div class="t-h2 tab">${Number(isDaily ? client.kcalToday : client.kcalAvg7d).toLocaleString()} <span class="sub">/ ${Number(client.kcalTarget).toLocaleString()}</span></div>
              ${
                isDaily
                  ? `<div class="day-strip">${dots.map((ok, i) => `<span class="day-dot ${ok ? "ok" : ""}">${dayLetters[i]}</span>`).join("")}</div>`
                  : `<div class="sub tab" style="margin-top:4px;">Logged ${client.daysLogged}/7 days</div>`
              }
            </div>

            <div class="card card-fog fog-sage tex-weight">
              <span class="t-micro" style="color:var(--c-sage);">Weight &amp; pace</span>
              <div class="t-h2 tab" style="margin-top:4px;">${Number(client.weightNow).toFixed(1)} kg</div>
              <div class="sub tab" style="margin-top:4px;">Last wk: ${Number(client.weightPrev).toFixed(1)} kg (<strong style="color:${delta <= 0 ? "var(--c-sage)" : "var(--c-coral)"};">${deltaStr}</strong>)</div>
            </div>
          </div>

          ${
            this.showKcalEditor
              ? `<form class="card card-fog fog-blue tex-kcal row" style="padding:10px 12px;" onsubmit="event.preventDefault(); window.FlashCard.saveKcalFromDeck('${esc(client.id)}', document.getElementById('deckKcalInp').value);">
                  <input id="deckKcalInp" class="inp tab" type="number" min="500" max="6000" step="10" value="${Number(client.kcalToday)}" placeholder="WhatsApp kcal" required />
                  <button type="submit" class="btn btn-blue btn-sm">Save</button>
                </form>`
              : ""
          }

          <!-- Photos Bar -->
          <div class="card card-fog ${missingPhotos ? "fog-coral" : "fog-sage"} tex-photos" style="padding:12px 16px;">
            <div class="row">
              <span class="row-inline">
                <span class="cat-dot ${missingPhotos ? "dot-coral" : "dot-sage"}"></span>
                <span class="t-label">Weekly photos</span>
                <span class="sub">· Last: ${esc(client.lastPhotoAgo || "Never")}</span>
              </span>
              <strong class="tab" style="color:${missingPhotos ? "var(--c-coral)" : "var(--c-sage)"};">${client.photosUploaded}/${client.photosExpected} ${missingPhotos ? "· Missing" : "✓"}</strong>
            </div>
            ${photosHtml}
          </div>

          <!-- Collapsible Gold Credit Ledger -->
          ${window.DepositLedger.renderCompactDrawerLedger(client, this.ledgerExpanded, this.creditRollDir)}

          <!-- Quick Replies + Note -->
          <div class="snippets-scroll no-scrollbar">
            ${this.quickReplies
              .map(
                (tpl, idx) => `
              <button type="button" class="snippet-chip" onclick="window.RecapRetention.fillReply(${idx})">
                ${esc(tpl)}
              </button>`
              )
              .join("")}
          </div>

          <textarea id="rvNoteInput" class="inp" rows="2" placeholder="Write client report note...">${esc(client.coachNote || "")}</textarea>

          <div class="row" style="gap:8px;">
            <button type="button" class="btn" onclick="window.RecapRetention.copyReplyForWhatsApp()">Copy WA</button>
            <button id="deckSendBtn" type="button" class="btn btn-p" style="flex:1;" onclick="window.RecapRetention.sendAndAdvance('${esc(client.id)}')">
              ${isLast ? "Send report &amp; Finish ✓" : "Send report &amp; Next →"}
            </button>
          </div>
        </div>

        ${
          nextClient
            ? `<div class="deck-peek" aria-hidden="true">
                <span class="sub">Up next: <strong class="tx-main">${esc(nextClient.name)}</strong> · Wk ${nextClient.week}</span>
              </div>`
            : ""
        }
      </div>
    `;

    window.DepositLedger.bindHoldButtons(body);
    this.bindSwipe(document.getElementById("activeDeckCard"));

    if (this.showKcalEditor) {
      const inp = document.getElementById("deckKcalInp");
      if (inp) { inp.focus(); inp.select(); }
    }
  },

  bindSwipe(cardEl) {
    if (!cardEl) return;
    let startX = 0, startY = 0, dx = 0, tracking = false;
    cardEl.ontouchstart = (e) => {
      if (e.target.closest("input, textarea, button")) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      dx = 0;
      tracking = true;
    };
    cardEl.ontouchmove = (e) => {
      if (!tracking) return;
      dx = e.touches[0].clientX - startX;
      const dy = Math.abs(e.touches[0].clientY - startY);
      if (dy > Math.abs(dx) && Math.abs(dx) < 16) {
        tracking = false;
        cardEl.style.transform = "";
        return;
      }
      if (Math.abs(dx) > 12) {
        const tilt = Math.max(-4, Math.min(4, dx / 40));
        cardEl.style.transform = `translateX(${dx * 0.45}px) rotate(${tilt}deg)`;
      }
    };
    cardEl.ontouchend = () => {
      if (!tracking) return;
      tracking = false;
      cardEl.style.transform = "";
      if (dx < -70) this.stepDeck(1);
      else if (dx > 70 && this.deckIndex > 0) this.stepDeck(-1);
    };
  },

  fillReply(index) {
    const box = document.getElementById("rvNoteInput");
    if (!box || !this.quickReplies[index]) return;
    box.value = this.quickReplies[index];
    box.focus();
  },

  copyReplyForWhatsApp() {
    const box = document.getElementById("rvNoteInput");
    const text = box ? box.value.trim() : "";
    if (!text) {
      window.showToast("Tap a quick reply or type a note first", "gold");
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    window.showToast("Copied report for WhatsApp ✓", "sage");
  },

  sendAndAdvance(clientId) {
    const client = window.APP.clients.find((c) => c.id === clientId);
    const btn = document.getElementById("deckSendBtn");
    if (btn) {
      btn.disabled = true;
      btn.textContent = "Sent ✓";
    }
    if (client) {
      const box = document.getElementById("rvNoteInput");
      if (box && box.value.trim()) client.coachNote = box.value.trim();
      client.reviewed = true;
      this.reportsSentCount += 1;
      window.saveAppState();
      window.renderApp();
      window.showToast(`Report sent to ${client.name.split(" ")[0]} ✓`, "sage");
    }
    setTimeout(() => this.stepDeck(1), 220);
  },

  renderClientRecap(rootId, client) {
    const root = document.getElementById(rootId);
    if (!root || !client) return;
    const esc = window.escapeHtml;
    const delta = +(client.weightNow - client.weightPrev).toFixed(1);
    const deltaStr = `${delta > 0 ? "+" : ""}${delta.toFixed(1)} kg`;
    const credit = window.DepositLedger.getSummary(client);

    root.innerHTML = `
      <div class="card card-fog fog-sage tex-habits deck-slide" style="margin-top:12px;">
        <div class="row" style="margin-bottom:8px;">
          <span class="pill pill-sage">Sent to ${esc(window.APP.coachName)} ✓</span>
          <span class="pill pill-neu tab">🔥 ${client.streakDays}-day streak</span>
        </div>
        <h2 class="t-h2">Check-in logged for Week ${client.week}</h2>
        <p class="sub" style="margin-top:3px;">${esc(window.APP.coachName)} usually replies within 24h.</p>

        <div class="g3 inner-well" style="margin:12px 0 0;text-align:center;">
          <div>
            <div class="sub">Weight</div>
            <strong class="tab">${Number(client.weightNow).toFixed(1)} kg</strong>
            <div class="sub tab" style="color:${delta <= 0 ? "var(--c-sage)" : "var(--c-coral)"};">${deltaStr}</div>
          </div>
          <div>
            <div class="sub">Habits</div>
            <strong class="tab" style="color:var(--c-sage);">${client.habitsDone}/${client.habitsTotal}</strong>
            <div class="sub">Logged</div>
          </div>
          <div>
            <div class="sub">Month 2</div>
            <strong class="tab" style="color:var(--c-gold);">₹${credit.netCredit}</strong>
            <div class="sub">Unlocked</div>
          </div>
        </div>
      </div>
    `;
  }
};
