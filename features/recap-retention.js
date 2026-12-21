/* ==========================================================================
   1-BY-1 FLASH CARD REPORT DECK & CLIENT RECAP (features/recap-retention.js)
   Sequential report mode: tap "Start giving reports" -> card 1 -> 2 -> 3 -> Done
   ========================================================================== */

window.RecapRetention = {
  deckQueue: [],
  deckIndex: 0,
  reportsSentCount: 0,
  deckCompleted: false,
  showKcalEditor: false,

  quickReplies: [
    "Strong week — keep protein steady and upload Sunday photos by 10 AM.",
    "Scale dipped nicely. Stay consistent on steps and water this week.",
    "Missed your photo log this week — send a quick front/side snap tomorrow morning."
  ],

  isDeckOpen() {
    const el = document.getElementById("reviewSheetBackdrop");
    return Boolean(el && el.classList.contains("open"));
  },

  /* Start sequential 1-by-1 report deck from the long coach button */
  startReportDeck() {
    const pending = window.APP.clients.filter((c) => !c.reviewed);
    const list = pending.length
      ? pending
      : window.TriageQueue.filterClients(window.APP.clients, window.activeFilter);
    if (!list.length) {
      window.showToast("No clients available to review");
      return;
    }
    this.deckQueue = list.map((c) => c.id);
    this.deckIndex = 0;
    this.reportsSentCount = 0;
    this.deckCompleted = false;
    this.showKcalEditor = false;
    this.renderDeckCard();
    document.getElementById("reviewSheetBackdrop").classList.add("open");
  },

  /* Open deck starting on a specific tapped roster row (still lets coach step to next) */
  openClientInDeck(clientId) {
    const filtered = window.TriageQueue.filterClients(window.APP.clients, window.activeFilter);
    const ordered = filtered.map((c) => c.id);
    const startIdx = ordered.indexOf(clientId);
    this.deckQueue = startIdx >= 0 ? ordered : [clientId];
    this.deckIndex = startIdx >= 0 ? startIdx : 0;
    this.reportsSentCount = 0;
    this.deckCompleted = false;
    this.showKcalEditor = false;
    this.renderDeckCard();
    document.getElementById("reviewSheetBackdrop").classList.add("open");
  },

  closeReviewSheet() {
    const backdrop = document.getElementById("reviewSheetBackdrop");
    if (backdrop) backdrop.classList.remove("open");
    this.showKcalEditor = false;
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
    this.renderDeckCard();
  },

  toggleKcalEditor() {
    this.showKcalEditor = !this.showKcalEditor;
    this.renderDeckCard();
  },

  renderDeckCard() {
    const body = document.getElementById("reviewSheetBody");
    if (!body) return;
    const esc = window.escapeHtml;

    if (this.deckCompleted || !this.deckQueue.length) {
      body.innerHTML = `
        <div class="card card-fog fog-sage deck-slide" style="text-align:center;padding:28px 18px;">
          <div style="font-size:32px;margin-bottom:8px;">✓</div>
          <h2 class="t-h1" style="color:var(--c-sage);">All reports completed</h2>
          <p class="sub" style="margin-top:6px;">
            ${this.reportsSentCount > 0
              ? `You sent ${this.reportsSentCount} client report${this.reportsSentCount === 1 ? "" : "s"} in this session.`
              : "You reached the end of the flash card deck."}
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
    const mainTone = isRisk ? "fog-coral" : !client.reviewed ? "fog-gold" : "fog-sage";

    const photosHtml =
      Array.isArray(client.photoUrls) && client.photoUrls.length
        ? `<div style="display:flex;gap:8px;margin-top:8px;overflow-x:auto;">
            ${client.photoUrls
              .map(
                (u) =>
                  `<img src="${esc(u)}" alt="Client photo" style="width:68px;height:82px;object-fit:cover;border-radius:10px;border:1px solid var(--bd);" />`
              )
              .join("")}
           </div>`
        : "";

    body.innerHTML = `
      <!-- Deck Progress Header -->
      <div class="row" style="margin-bottom:2px;">
        <div style="display:flex;align-items:center;gap:8px;">
          <span class="pill pill-sage tab">Card ${pos} / ${total}</span>
          ${this.deckIndex > 0 ? `<button type="button" class="btn btn-sm" onclick="window.RecapRetention.stepDeck(-1)">← Prev</button>` : ""}
          ${!isLast ? `<button type="button" class="btn btn-sm" onclick="window.RecapRetention.stepDeck(1)">Skip →</button>` : ""}
        </div>
        <button type="button" class="btn btn-sm" onclick="window.RecapRetention.closeReviewSheet()" aria-label="Close deck">✕</button>
      </div>
      <div class="deck-track"><div class="deck-fill" style="width:${pct}%;"></div></div>

      <!-- Flash Card Content -->
      <div class="deck-slide col" style="gap:12px;">
        <!-- Client Identity + Daily/Weekly Toggle -->
        <div class="card card-fog ${mainTone}" style="padding:14px;">
          <div class="row" style="align-items:flex-start;">
            <div style="min-width:0;">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <h2 class="t-h1">${esc(client.name)}</h2>
                <span class="mini-pill mp-neu">Wk ${client.week}</span>
                ${isRisk ? `<span class="mini-pill mp-coral">Risk</span>` : ""}
              </div>
              <p class="sub tab" style="margin-top:3px;">${esc(client.lastCheckIn || "Recently")} · ${client.streakDays}d streak · ${client.habitsDone}/${client.habitsTotal} habits</p>
            </div>
            <div class="cadence-sw" role="tablist">
              <button type="button" class="${isDaily ? "active" : ""}" onclick="window.FlashCard.setCadence('${esc(client.id)}','daily')">Daily</button>
              <button type="button" class="${!isDaily ? "active" : ""}" onclick="window.FlashCard.setCadence('${esc(client.id)}','weekly')">Weekly</button>
            </div>
          </div>
        </div>

        <!-- Color-Coded Foggy Data Tiles -->
        <div class="g2">
          <!-- Steel Blue: Calories -->
          <div class="card card-fog fog-blue" style="padding:12px;">
            <div class="row" style="margin-bottom:4px;">
              <span class="sub" style="color:var(--c-blue);font-weight:700;font-size:11px;text-transform:uppercase;">${isDaily ? "Today kcal" : "7d Avg kcal"}</span>
              <button type="button" class="tiny-link" style="color:var(--c-blue);" onclick="window.RecapRetention.toggleKcalEditor()">+ Log</button>
            </div>
            <div class="t-h2 tab">${Number(isDaily ? client.kcalToday : client.kcalAvg7d).toLocaleString()} <span class="sub">/ ${Number(client.kcalTarget).toLocaleString()}</span></div>
            ${
              isDaily
                ? `<div style="display:flex;gap:3px;margin-top:7px;">${dots.map((ok, i) => `<span class="day-dot ${ok ? "ok" : ""}">${dayLetters[i]}</span>`).join("")}</div>`
                : `<div class="sub tab" style="margin-top:5px;">Logged ${client.daysLogged}/7 days</div>`
            }
          </div>

          <!-- Olive Sage: Weight & Habits -->
          <div class="card card-fog fog-sage" style="padding:12px;">
            <span class="sub" style="color:var(--c-sage);font-weight:700;font-size:11px;text-transform:uppercase;">Weight &amp; Pace</span>
            <div class="t-h2 tab" style="margin-top:4px;">${Number(client.weightNow).toFixed(1)} kg</div>
            <div class="sub tab" style="margin-top:5px;color:${delta <= 0 ? "var(--c-sage)" : "var(--c-coral)"};font-weight:600;">${deltaStr} vs prev wk</div>
          </div>
        </div>

        ${
          this.showKcalEditor
            ? `<form class="card card-fog fog-blue row" style="padding:10px;gap:8px;" onsubmit="event.preventDefault(); window.FlashCard.saveKcalFromDeck('${esc(client.id)}', document.getElementById('deckKcalInp').value);">
                <input id="deckKcalInp" class="inp tab" type="number" min="500" max="6000" step="10" value="${Number(client.kcalToday)}" style="min-height:36px;" required />
                <button type="submit" class="btn btn-blue btn-sm">Save</button>
              </form>`
            : ""
        }

        <!-- Coral / Sage: Photos -->
        <div class="card card-fog ${missingPhotos ? "fog-coral" : "fog-sage"}" style="padding:12px;">
          <div class="row">
            <span class="sub" style="color:${missingPhotos ? "var(--c-coral)" : "var(--c-sage)"};font-weight:700;font-size:11px;text-transform:uppercase;">Weekly Photos</span>
            <strong class="tab" style="font-size:13px;color:${missingPhotos ? "var(--c-coral)" : "var(--c-sage)"};">${client.photosUploaded}/${client.photosExpected} ${missingPhotos ? "· Missing" : "✓ Complete"}</strong>
          </div>
          ${photosHtml}
        </div>

        <!-- Warm Gold: Deposit & Month 2 Credit -->
        ${window.DepositLedger.renderLedgerBox(client, true)}

        <!-- Quick Replies + Report Note -->
        <div>
          <div class="sub" style="margin-bottom:6px;font-weight:600;">1-tap report reply</div>
          <div class="col" style="gap:6px;">
            ${this.quickReplies
              .map(
                (tpl, idx) => `
              <button type="button" class="snippet-btn" onclick="window.RecapRetention.fillReply(${idx})">
                ${esc(tpl)}
              </button>`
              )
              .join("")}
          </div>
        </div>

        <textarea id="rvNoteInput" class="inp" rows="2" placeholder="Write client report note...">${esc(client.coachNote || "")}</textarea>

        <div class="row" style="gap:8px;">
          <button type="button" class="btn" onclick="window.RecapRetention.copyReplyForWhatsApp()">Copy WA</button>
          <button type="button" class="btn btn-p" style="flex:1;" onclick="window.RecapRetention.sendAndAdvance('${esc(client.id)}')">
            ${isLast ? "Send report &amp; Finish ✓" : "Send report &amp; Next →"}
          </button>
        </div>
      </div>
    `;

    if (this.showKcalEditor) {
      const inp = document.getElementById("deckKcalInp");
      if (inp) { inp.focus(); inp.select(); }
    }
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
      window.showToast("Tap a quick reply or type a note first");
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    window.showToast("Copied report for WhatsApp ✓");
  },

  sendAndAdvance(clientId) {
    const client = window.APP.clients.find((c) => c.id === clientId);
    if (client) {
      const box = document.getElementById("rvNoteInput");
      if (box && box.value.trim()) client.coachNote = box.value.trim();
      client.reviewed = true;
      this.reportsSentCount += 1;
      window.saveAppState();
      window.renderApp();
      window.showToast(`Report sent to ${client.name.split(" ")[0]} ✓`);
    }
    this.stepDeck(1);
  },

  renderClientRecap(rootId, client) {
    const root = document.getElementById(rootId);
    if (!root || !client) return;
    const esc = window.escapeHtml;
    const delta = +(client.weightNow - client.weightPrev).toFixed(1);
    const deltaStr = `${delta > 0 ? "+" : ""}${delta.toFixed(1)} kg`;
    const credit = window.DepositLedger.getSummary(client);

    root.innerHTML = `
      <div class="card card-fog fog-sage deck-slide" style="margin-top:14px;">
        <div class="row" style="margin-bottom:10px;">
          <span class="pill pill-sage">Sent to ${esc(window.APP.coachName)} ✓</span>
          <span class="pill pill-neu tab">${client.streakDays}-day streak</span>
        </div>
        <h2 class="t-h2">Check-in logged for Week ${client.week}</h2>
        <p class="sub" style="margin-top:3px;">${esc(window.APP.coachName)} usually replies within 24h.</p>

        <div class="g3 inner-well" style="padding:11px;margin:12px 0;text-align:center;">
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
            <div class="sub">Month 2 Credit</div>
            <strong class="tab" style="color:var(--c-gold);">₹${credit.netCredit}</strong>
            <div class="sub">Unlocked</div>
          </div>
        </div>
      </div>
    `;
  }
};
