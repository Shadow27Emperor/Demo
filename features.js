/* ==========================================================================
   FEATURES.JS — SEGMENTED FEATURE MODULES (Clean Hierarchy Edition)
   --------------------------------------------------------------------------
   [SEGMENT 1] ImageCompress   — Browser <canvas> photo resizer (~150 KB)
   [SEGMENT 2] DepositLedger   — ₹500 deposit, Hold-to-Confirm -₹100, Credit
   [SEGMENT 3] TriageQueue     — 4 Neutral Tappable Summary Tiles + Filters
   [SEGMENT 4] FlashCard       — Neutral Cards, 4px Left Status Border, 4-Col Grid
   [SEGMENT 5] RecapRetention  — 1-by-1 Report Deck (Pinned Footer) + Client Recap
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
   [SEGMENT 2] DEPOSIT LEDGER (Neutral Card Surface + Clean Tabular Data)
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
      window.showToast("Deposit balance is already ₹0", "warn");
      return;
    }
    const actualAmount = Math.min(amount, summary.remainingDeposit);
    client.deductions = client.deductions || [];
    const dateStr = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short" });
    client.deductions.push({ amount: actualAmount, reason, date: dateStr });
    window.saveAppState();
    window.renderApp();
    if (window.RecapRetention && window.RecapRetention.isDeckOpen()) {
      window.RecapRetention.renderDeckCard(false);
    }
    window.showToast(`Recorded -₹${actualAmount} for ${client.name.split(" ")[0]}`, "danger");
  },

  undoLastDeduction(clientId) {
    const client = window.APP.clients.find((c) => c.id === clientId);
    if (!client || !client.deductions || !client.deductions.length) return;
    const removed = client.deductions.pop();
    window.saveAppState();
    window.renderApp();
    if (window.RecapRetention && window.RecapRetention.isDeckOpen()) {
      window.RecapRetention.renderDeckCard(false);
    }
    window.showToast(`Restored ₹${removed.amount} to ${client.name.split(" ")[0]}`, "ok");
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
        if (!fired) window.showToast("Hold button to deduct ₹100", "warn");
        cancelHold();
      };
      btn.onpointerleave = cancelHold;
      btn.onpointercancel = cancelHold;
    });
  },

  /* Neutral Client Card (Zero yellow-on-olive; clean typographic hierarchy) */
  renderClientLedger(client) {
    const s = this.getSummary(client);
    const esc = window.escapeHtml;
    const deductionItems = s.deductions.length
      ? s.deductions
          .map(
            (d) => `
          <div class="row meta-text tab" style="margin-top:8px;">
            <span>${esc(d.reason)} · ${esc(d.date)}</span>
            <span class="tx-danger">-₹${d.amount}</span>
          </div>`
          )
          .join("")
      : `<div class="meta-text" style="margin-top:8px;">No missed-log deductions — full deposit protected.</div>`;

    return `
      <section class="card ${s.bonus > 0 ? "border-ok" : ""}">
        <div class="row" style="margin-bottom:12px;">
          <h2 class="t-h2">Month 2 Credit</h2>
          <span class="stat-val tab">₹${s.netCredit}</span>
        </div>

        <div class="well row meta-text tab">
          <span>Deposit: <strong class="tx-primary">₹${s.deposit}</strong></span>
          <span>Streak bonus: <strong class="${s.bonus > 0 ? "tx-ok" : "tx-primary"}">+₹${s.bonus}</strong></span>
        </div>
        ${deductionItems}
      </section>
    `;
  },

  /* Compact Collapsible Row inside 1-by-1 Coach Report Deck */
  renderCompactDrawerLedger(client, isOpen) {
    const s = this.getSummary(client);
    const esc = window.escapeHtml;

    return `
      <div class="card compact-card">
        <button type="button" class="ledger-toggle row" onclick="window.RecapRetention.toggleLedger()">
          <span class="t-label">Month 2 Credit</span>
          <span class="row-inline" style="gap:8px;">
            <span class="stat-val tab">₹${s.netCredit}</span>
            <span class="meta-text">${isOpen ? "Hide" : "Edit"}</span>
          </span>
        </button>

        ${
          isOpen
            ? `<div class="ledger-expand col">
                <div class="well row meta-text tab">
                  <span>Held: <strong class="tx-primary">₹${s.deposit}</strong></span>
                  <span>Deducted: <strong class="${s.totalDeducted > 0 ? "tx-danger" : "tx-primary"}">-₹${s.totalDeducted}</strong></span>
                  <span>Bonus: <strong class="tx-primary">+₹${s.bonus}</strong></span>
                </div>
                <div class="row-inline" style="gap:8px;">
                  <button type="button" class="btn btn-ghost btn-hold-danger btn-sm" data-hold-deduct="${esc(client.id)}">
                    <span class="hold-fill" aria-hidden="true"></span>
                    <span class="hold-txt">Hold: -₹100 log</span>
                  </button>
                  ${
                    s.deductions.length
                      ? `<button type="button" class="btn btn-text btn-sm" onclick="window.DepositLedger.undoLastDeduction('${esc(client.id)}')">Undo last</button>`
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
   [SEGMENT 3] TRIAGE QUEUE (Neutral Summary Tiles + Clean Primary CTA + Chips)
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

    const summaryCards = [
      { key: "needs_review", num: counts.needs_review, label: "Needs review", tone: counts.needs_review ? "warn" : "neutral" },
      { key: "missing_photos", num: counts.missing_photos, label: "Missing photos", tone: counts.missing_photos ? "danger" : "neutral" },
      { key: "renewal_risk", num: counts.renewal_risk, label: "Renewal risk", tone: counts.renewal_risk ? "danger" : "neutral" },
      { key: "streak_risk", num: counts.streak_risk, label: "Streak at risk", tone: counts.streak_risk ? "warn" : "neutral" }
    ];

    const chips = [
      { key: "all", label: `All (${counts.all})` },
      { key: "needs_review", label: `Needs review (${counts.needs_review})` },
      { key: "missing_photos", label: `Missing photos (${counts.missing_photos})` },
      { key: "high_streak", label: `High streak (${counts.high_streak})` },
      { key: "credit_risk", label: `Credit at risk (${counts.credit_risk})` }
    ];

    const deckCount = counts.needs_review > 0 ? counts.needs_review : counts.all;
    const deckTitle = counts.needs_review > 0
      ? `Start giving reports (${counts.needs_review})`
      : `Review all clients (${counts.all})`;

    root.innerHTML = `
      <!-- 4 Neutral Tappable Summary Tiles (No Tinted Backgrounds) -->
      <div class="triage-bar" role="tablist" aria-label="Coach triage summary">
        ${summaryCards
          .map(
            (t) => `
          <button
            type="button"
            role="tab"
            aria-selected="${window.activeFilter === t.key}"
            class="triage-tile ${window.activeFilter === t.key ? "active" : ""}"
            onclick="window.toggleTriageFilter('${t.key}')"
          >
            <span class="triage-num tab tone-${t.tone}">${t.num}</span>
            <span class="triage-lbl">${t.label}</span>
          </button>`
          )
          .join("")}
      </div>

      <!-- Clean Solid Primary Action (Zero Decorative Texture) -->
      <button
        type="button"
        class="btn btn-primary report-cta"
        onclick="window.RecapRetention.startReportDeck()"
        ${deckCount === 0 ? "disabled" : ""}
      >
        <span>${deckTitle}</span>
        <span aria-hidden="true">→</span>
      </button>

      <!-- 8px-Radius Neutral Filter Chips -->
      <div class="chips no-scrollbar" role="tablist" aria-label="Roster filters">
        ${chips
          .map(
            (ch) => `
          <button
            type="button"
            role="tab"
            aria-selected="${window.activeFilter === ch.key}"
            class="chip ${window.activeFilter === ch.key ? "active" : ""}"
            onclick="window.setTriageFilter('${ch.key}')"
          >${ch.label}</button>`
          )
          .join("")}
      </div>
    `;
  }
};


/* ==========================================================================
   [SEGMENT 4] FLASH CARD ROSTER
   Neutral #1E241A Card + 4px Left Status Border + Size Hierarchy + 4-Col Row
   ========================================================================== */
window.FlashCard = {
  renderList(rootId, clients, filter) {
    const root = document.getElementById(rootId);
    if (!root) return;
    const esc = window.escapeHtml;
    const filtered = window.TriageQueue.filterClients(clients, filter);

    if (!filtered.length) {
      root.innerHTML = `
        <div class="card empty-state">
          <div class="t-h2">All clear in this filter</div>
          <p class="meta-text" style="margin-top:8px;">No clients match right now. Select All to see your full roster.</p>
        </div>
      `;
      return;
    }

    root.innerHTML = `
      <div class="col">
        ${filtered
          .map((c) => {
            const mode = c.cadence || window.APP.defaultCadence;
            const isDaily = mode === "daily";
            const missingPhotos = Number(c.photosUploaded) < Number(c.photosExpected);
            const isRisk = window.TriageQueue.isRenewalRisk(c);
            const credit = window.DepositLedger.getSummary(c);
            const kcalVal = Number(isDaily ? c.kcalToday : c.kcalAvg7d).toLocaleString();

            /* Status color ONLY in 4px left border & small 8px status chip — card stays neutral */
            const borderClass = isRisk ? "border-danger" : !c.reviewed ? "border-warn" : "border-ok";
            const statusChip = isRisk
              ? `<span class="status-chip chip-danger">Renewal risk</span>`
              : !c.reviewed
              ? `<span class="status-chip chip-warn">Needs review</span>`
              : `<span class="status-chip chip-ok">Reviewed</span>`;

            return `
              <article class="card roster-card ${borderClass}">
                <!-- Top Row: 20px/700 Client Name + Small Status Chip + Single Action Button -->
                <div class="row" style="align-items:flex-start;">
                  <div style="min-width:0;">
                    <div class="row-inline" style="flex-wrap:wrap;gap:8px;">
                      <h2 class="client-title truncate">${esc(c.name)}</h2>
                      ${statusChip}
                    </div>
                    <!-- 12px/400 Muted Meta Line -->
                    <div class="meta-text tab" style="margin-top:4px;">
                      Wk ${c.week} · ${c.streakDays}d streak · ${esc(c.lastCheckIn || "Recently")}
                    </div>
                  </div>

                  <!-- One Filled Button for Pending; Ghost for Already Reviewed -->
                  <button
                    type="button"
                    class="btn ${!c.reviewed ? "btn-primary" : "btn-ghost"} btn-sm"
                    onclick="window.RecapRetention.openClientInDeck('${esc(c.id)}')"
                  >${!c.reviewed ? "Review" : "Open"}</button>
                </div>

                <!-- Fixed 4-Column Stats Row on ONE Line: calories | weight | photos | ₹credit -->
                <div class="stats-grid tab">
                  <div class="stat-cell">${kcalVal} <span class="stat-unit">kcal</span></div>
                  <div class="stat-cell">${Number(c.weightNow).toFixed(1)} <span class="stat-unit">kg</span></div>
                  <div class="stat-cell ${missingPhotos ? "tx-danger" : ""}">${c.photosUploaded}/${c.photosExpected} <span class="stat-unit">photos</span></div>
                  <div class="stat-cell stat-money">₹${credit.netCredit}</div>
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
      window.showToast("Enter calories between 500 and 6,000", "danger");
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
    window.showToast(`Logged ${client.kcalToday.toLocaleString()} kcal`, "ok");
  }
};


/* ==========================================================================
   [SEGMENT 5] RECAP & RETENTION (1-by-1 Report Deck with Pinned Footer + Recap)
   ========================================================================== */
window.RecapRetention = {
  deckQueue: [],
  deckIndex: 0,
  reportsSentCount: 0,
  deckCompleted: false,
  showKcalEditor: false,
  ledgerExpanded: false,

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
      window.showToast("No clients available to review", "warn");
      return;
    }
    this.deckQueue = list.map((c) => c.id);
    this.deckIndex = 0;
    this.reportsSentCount = 0;
    this.deckCompleted = false;
    this.showKcalEditor = false;
    this.ledgerExpanded = false;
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
    this.renderDeckCard(true);
  },

  renderDeckCard(animateSlide = true) {
    const container = document.getElementById("reviewSheetBody");
    if (!container) return;
    const esc = window.escapeHtml;

    if (this.deckCompleted || !this.deckQueue.length) {
      container.innerHTML = `
        <div class="sheet-scroll">
          <div class="card empty-state deck-slide" style="padding:32px 16px;">
            <h2 class="client-title">All reports sent</h2>
            <p class="meta-text" style="margin-top:8px;">
              ${this.reportsSentCount > 0
                ? `Completed ${this.reportsSentCount} client report${this.reportsSentCount === 1 ? "" : "s"} in this session.`
                : "Reached the end of your client list."}
            </p>
          </div>
        </div>
        <div class="sheet-footer">
          <button type="button" class="btn btn-primary" style="width:100%;" onclick="window.RecapRetention.closeReviewSheet()">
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
    const isLast = pos === total;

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
    const borderClass = isRisk ? "border-danger" : !client.reviewed ? "border-warn" : "border-ok";

    const photosHtml =
      Array.isArray(client.photoUrls) && client.photoUrls.length
        ? `<div class="thumb-strip">
            ${client.photoUrls.map((u) => `<img src="${esc(u)}" alt="Client progress photo" class="thumb-img" />`).join("")}
           </div>`
        : "";

    container.innerHTML = `
      <!-- Fixed Sheet Top Header -->
      <div class="sheet-header row">
        <div class="row-inline" style="gap:8px;">
          <span class="status-chip chip-neutral tab">${pos} of ${total}</span>
          ${this.deckIndex > 0 ? `<button type="button" class="btn btn-text btn-sm" onclick="window.RecapRetention.stepDeck(-1)">← Prev</button>` : ""}
          ${!isLast ? `<button type="button" class="btn btn-text btn-sm" onclick="window.RecapRetention.stepDeck(1)">Skip →</button>` : ""}
        </div>
        <button type="button" class="btn btn-ghost btn-sm" onclick="window.RecapRetention.closeReviewSheet()" aria-label="Close">Close</button>
      </div>

      <!-- Scrollable Deck Content (Never Overlapped by Footer) -->
      <div class="sheet-scroll">
        <div id="activeDeckCard" class="col ${animateSlide ? "deck-slide" : ""}">
          <!-- Neutral Client Identity Card + 4px Left Status Border -->
          <div class="card ${borderClass}">
            <div class="row" style="align-items:flex-start;">
              <div style="min-width:0;">
                <div class="row-inline" style="flex-wrap:wrap;gap:8px;">
                  <h2 class="client-title">${esc(client.name)}</h2>
                  ${isRisk ? `<span class="status-chip chip-danger">Renewal risk</span>` : ""}
                </div>
                <div class="meta-text tab" style="margin-top:4px;">
                  Wk ${client.week} · ${client.streakDays}d streak · ${esc(client.lastCheckIn || "Recently")} · ${client.habitsDone}/${client.habitsTotal} habits
                </div>
              </div>
              <div class="seg-mini" role="tablist" aria-label="Cadence view">
                <button type="button" class="${isDaily ? "active" : ""}" onclick="window.FlashCard.setCadence('${esc(client.id)}','daily')">Daily</button>
                <button type="button" class="${!isDaily ? "active" : ""}" onclick="window.FlashCard.setCadence('${esc(client.id)}','weekly')">Weekly</button>
              </div>
            </div>
          </div>

          <!-- Neutral 2-Col Data Tiles (Size Hierarchy, Zero Tinted Backgrounds) -->
          <div class="g2">
            <div class="card">
              <div class="row" style="margin-bottom:8px;">
                <span class="meta-text">${isDaily ? "Today kcal" : "7-day avg kcal"}</span>
                <button type="button" class="btn-inline-link" onclick="window.RecapRetention.toggleKcalEditor()">+ Log</button>
              </div>
              <div class="stat-val tab">${Number(isDaily ? client.kcalToday : client.kcalAvg7d).toLocaleString()} <span class="stat-unit">/ ${Number(client.kcalTarget).toLocaleString()}</span></div>
              ${
                isDaily
                  ? `<div class="day-strip">${dots.map((ok, i) => `<span class="day-dot ${ok ? "ok" : ""}">${dayLetters[i]}</span>`).join("")}</div>`
                  : `<div class="meta-text tab" style="margin-top:8px;">Logged ${client.daysLogged}/7 days</div>`
              }
            </div>

            <div class="card">
              <div class="meta-text" style="margin-bottom:8px;">Weight</div>
              <div class="stat-val tab">${Number(client.weightNow).toFixed(1)} <span class="stat-unit">kg</span></div>
              <div class="meta-text tab" style="margin-top:8px;">
                Last wk ${Number(client.weightPrev).toFixed(1)} · <span class="${delta <= 0 ? "tx-ok" : "tx-danger"}">${deltaStr}</span>
              </div>
            </div>
          </div>

          ${
            this.showKcalEditor
              ? `<form class="card row" onsubmit="event.preventDefault(); window.FlashCard.saveKcalFromDeck('${esc(client.id)}', document.getElementById('deckKcalInp').value);">
                  <input id="deckKcalInp" class="inp tab" type="number" min="500" max="6000" step="10" value="${Number(client.kcalToday)}" placeholder="WhatsApp kcal" required />
                  <button type="submit" class="btn btn-ghost btn-sm">Save</button>
                </form>`
              : ""
          }

          <!-- Neutral Photos Card (Red Chip ONLY if Missing) -->
          <div class="card compact-card">
            <div class="row">
              <div>
                <span class="t-label">Weekly photos</span>
                <span class="meta-text"> · Last: ${esc(client.lastPhotoAgo || "Never")}</span>
              </div>
              <span class="status-chip ${missingPhotos ? "chip-danger" : "chip-ok"} tab">${client.photosUploaded}/${client.photosExpected} ${missingPhotos ? "Missing" : "Complete"}</span>
            </div>
            ${photosHtml}
          </div>

          <!-- Neutral Collapsible Credit Ledger -->
          ${window.DepositLedger.renderCompactDrawerLedger(client, this.ledgerExpanded)}

          <!-- Ghost Quick Reply Chips + Note Textarea -->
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

          <textarea id="rvNoteInput" class="inp" rows="2" placeholder="Write client feedback note...">${esc(client.coachNote || "")}</textarea>
        </div>
      </div>

      <!-- Pinned Sheet Footer (One Ghost Action + One Primary Filled Action) -->
      <div class="sheet-footer row">
        <button type="button" class="btn btn-ghost" onclick="window.RecapRetention.copyReplyForWhatsApp()">Copy WA</button>
        <button id="deckSendBtn" type="button" class="btn btn-primary" style="flex:1;" onclick="window.RecapRetention.sendAndAdvance('${esc(client.id)}')">
          ${isLast ? "Send report &amp; Finish" : "Send report &amp; Next →"}
        </button>
      </div>
    `;

    window.DepositLedger.bindHoldButtons(container);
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
        cardEl.style.transform = `translateX(${dx * 0.4}px)`;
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
      window.showToast("Tap a quick reply or type a note first", "warn");
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    window.showToast("Copied report for WhatsApp", "ok");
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
      window.showToast(`Report sent to ${client.name.split(" ")[0]}`, "ok");
    }
    setTimeout(() => this.stepDeck(1), 200);
  },

  renderClientRecap(rootId, client) {
    const root = document.getElementById(rootId);
    if (!root || !client) return;
    const esc = window.escapeHtml;
    const delta = +(client.weightNow - client.weightPrev).toFixed(1);
    const deltaStr = `${delta > 0 ? "+" : ""}${delta.toFixed(1)} kg`;
    const credit = window.DepositLedger.getSummary(client);

    root.innerHTML = `
      <div class="card border-ok deck-slide" style="margin-top:12px;">
        <div class="row" style="margin-bottom:8px;">
          <span class="status-chip chip-ok">Sent to ${esc(window.APP.coachName)}</span>
          <span class="meta-text tab">${client.streakDays}d streak</span>
        </div>
        <h2 class="t-h2">Week ${client.week} check-in logged</h2>
        <p class="meta-text" style="margin-top:4px;">${esc(window.APP.coachName)} usually replies within 24h.</p>

        <div class="stats-grid tab" style="margin-top:12px;">
          <div class="stat-cell">${Number(client.weightNow).toFixed(1)} <span class="stat-unit">kg</span></div>
          <div class="stat-cell ${delta <= 0 ? "tx-ok" : "tx-danger"}">${deltaStr}</div>
          <div class="stat-cell">${client.habitsDone}/${client.habitsTotal} <span class="stat-unit">habits</span></div>
          <div class="stat-cell stat-money">₹${credit.netCredit}</div>
        </div>
      </div>
    `;
  }
};
