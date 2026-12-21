/* ==========================================================================
   COACH TRIAGE QUEUE, 4-COL GLANCE BAR & REPORT DECK TRIGGER
   (features/triage-queue.js)
   ========================================================================== */

window.TriageQueue = {
  isRenewalRisk(c) {
    const ratio = c.habitsTotal ? c.habitsDone / c.habitsTotal : 1;
    return Number(c.week) >= 3 && (ratio < 0.5 || Number(c.daysLogged) < 4);
  },

  filterClients(clients, filter) {
    if (filter === "needs_review") return clients.filter((c) => !c.reviewed);
    if (filter === "missing_photos") return clients.filter((c) => Number(c.photosUploaded) < Number(c.photosExpected));
    if (filter === "renewal_risk") return clients.filter((c) => this.isRenewalRisk(c));
    return clients;
  },

  render(rootId, clients) {
    const root = document.getElementById(rootId);
    if (!root) return;

    const counts = {
      all: clients.length,
      needs_review: this.filterClients(clients, "needs_review").length,
      missing_photos: this.filterClients(clients, "missing_photos").length,
      renewal_risk: this.filterClients(clients, "renewal_risk").length
    };

    const avgHabits = clients.length
      ? Math.round(
          (clients.reduce((s, c) => s + (c.habitsDone / (c.habitsTotal || 6)), 0) / clients.length) * 100
        )
      : 0;

    const chips = [
      ["all", `All (${counts.all})`, "sage"],
      ["needs_review", `Review (${counts.needs_review})`, "gold"],
      ["missing_photos", `Photos (${counts.missing_photos})`, "coral"],
      ["renewal_risk", `Risk (${counts.renewal_risk})`, "coral"]
    ];

    const deckCount = counts.needs_review > 0 ? counts.needs_review : counts.all;
    const deckLabel = counts.needs_review > 0
      ? `Start giving reports · ${counts.needs_review} waiting`
      : `Review all clients · ${counts.all} cards`;
    const deckSub = counts.needs_review > 0
      ? "Opens 1-by-1 flash cards with calories, photos & credit"
      : "All caught up — tap to flip through roster cards";

    root.innerHTML = `
      <!-- Compact 4-Column Glance Bar (Zero Horizontal Scroll) -->
      <div class="stat-bar" aria-label="Roster overview">
        <button type="button" class="stat-tile fog-gold" onclick="window.activeFilter='needs_review'; window.renderCoachView();">
          <span class="stat-num tab" style="color:var(--c-gold);">${counts.needs_review}</span>
          <span class="stat-lbl">Review</span>
        </button>
        <button type="button" class="stat-tile fog-coral" onclick="window.activeFilter='missing_photos'; window.renderCoachView();">
          <span class="stat-num tab" style="color:var(--c-coral);">${counts.missing_photos}</span>
          <span class="stat-lbl">Photos</span>
        </button>
        <button type="button" class="stat-tile fog-coral" onclick="window.activeFilter='renewal_risk'; window.renderCoachView();">
          <span class="stat-num tab" style="color:var(--c-coral);">${counts.renewal_risk}</span>
          <span class="stat-lbl">Risk</span>
        </button>
        <button type="button" class="stat-tile fog-sage" onclick="window.activeFilter='all'; window.renderCoachView();">
          <span class="stat-num tab" style="color:var(--c-sage);">${avgHabits}%</span>
          <span class="stat-lbl">Habits</span>
        </button>
      </div>

      <!-- LONG COACH BUTTON: Launch 1-by-1 Flash Card Report Deck -->
      <button
        type="button"
        class="report-launch-btn ${counts.needs_review > 0 ? "has-pending" : ""}"
        onclick="window.RecapRetention.startReportDeck()"
        ${deckCount === 0 ? "disabled" : ""}
      >
        <span class="report-launch-left">
          <span class="report-play-badge">▶</span>
          <span style="text-align:left;min-width:0;">
            <span class="report-launch-title">${deckLabel}</span>
            <span class="report-launch-sub">${deckSub}</span>
          </span>
        </span>
        <span class="report-launch-arrow">→</span>
      </button>

      <!-- Filter Chips -->
      <div class="chips no-scrollbar" role="tablist" aria-label="Triage filters">
        ${chips
          .map(
            ([key, label, tone]) => `
          <button
            type="button"
            role="tab"
            aria-selected="${window.activeFilter === key}"
            class="chip chip-${tone} ${window.activeFilter === key ? "active" : ""}"
            onclick="window.activeFilter='${key}'; window.renderCoachView();"
          >${label}</button>`
          )
          .join("")}
      </div>
    `;
  }
};
