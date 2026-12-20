/* ==========================================================================
   COACH TRIAGE QUEUE & FILTER CHIPS (features/triage-queue.js)
   Handles All, Needs Review, Missing Photos, and Week 3+ Renewal Risk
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
      ["all", `All (${counts.all})`],
      ["needs_review", `Needs Review (${counts.needs_review})`],
      ["missing_photos", `Missing Photos (${counts.missing_photos})`],
      ["renewal_risk", `Renewal Risk (${counts.renewal_risk})`]
    ];

    root.innerHTML = `
      <div class="strip no-scrollbar" aria-label="Roster summary">
        <div class="strip-cell">
          <span class="sub">Needs review</span>
          <span class="t-h1 tab" style="color:${counts.needs_review ? "var(--amb-tx)" : "var(--sage-tx)"};">${counts.needs_review}</span>
          <span class="sub">Awaiting reply</span>
        </div>
        <div class="strip-cell">
          <span class="sub">Missing photos</span>
          <span class="t-h1 tab">${counts.missing_photos}</span>
          <span class="sub">Non-blocking flags</span>
        </div>
        <div class="strip-cell">
          <span class="sub">Renewal risk</span>
          <span class="t-h1 tab" style="color:${counts.renewal_risk ? "var(--amb-tx)" : "var(--tx)"};">${counts.renewal_risk}</span>
          <span class="sub">Week 3+ check</span>
        </div>
        <div class="strip-cell">
          <span class="sub">Habit rate</span>
          <span class="t-h1 tab" style="color:var(--sage-tx);">${avgHabits}%</span>
          <span class="sub">${clients.length} active clients</span>
        </div>
      </div>

      <div class="chips no-scrollbar" role="tablist" aria-label="Triage filters">
        ${chips
          .map(
            ([key, label]) => `
          <button
            type="button"
            role="tab"
            aria-selected="${window.activeFilter === key}"
            class="chip ${window.activeFilter === key ? "active" : ""}"
            onclick="window.activeFilter='${key}'; window.renderCoachView();"
          >${label}</button>`
          )
          .join("")}
      </div>
    `;
  }
};
