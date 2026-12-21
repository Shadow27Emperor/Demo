/* ==========================================================================
   COMPACT COLOR-CODED COACH ROSTER ROWS (features/flash-card.js)
   Foggy tinted compact rows (~82px each) — tap any row for its Flash Card
   ========================================================================== */

window.FlashCard = {
  renderList(rootId, clients, filter) {
    const root = document.getElementById(rootId);
    if (!root) return;
    const esc = window.escapeHtml;
    const filtered = window.TriageQueue.filterClients(clients, filter);

    if (!filtered.length) {
      root.innerHTML = `
        <div class="card card-fog fog-sage" style="text-align:center;padding:24px 16px;">
          <div class="t-h2" style="color:var(--c-sage);">All clear in this queue</div>
          <p class="sub" style="margin-top:4px;">No clients match this filter right now.</p>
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

            // Pick card border/fog tone by priority: Coral (Risk) > Gold (Needs Review) > Sage (Reviewed)
            const toneClass = isRisk ? "fog-coral" : !c.reviewed ? "fog-gold" : "fog-sage";
            const statusPill = isRisk
              ? `<span class="mini-pill mp-coral">Risk</span>`
              : !c.reviewed
              ? `<span class="mini-pill mp-gold">Review</span>`
              : `<span class="mini-pill mp-sage">Done ✓</span>`;

            return `
              <button
                type="button"
                class="roster-card card-fog ${toneClass}"
                onclick="window.RecapRetention.openClientInDeck('${esc(c.id)}')"
              >
                <div class="row" style="width:100%;gap:8px;">
                  <div style="display:flex;align-items:center;gap:6px;min-width:0;flex-wrap:wrap;">
                    <strong class="t-h2" style="white-space:nowrap;">${esc(c.name)}</strong>
                    <span class="sub tab">Wk ${c.week}</span>
                    ${statusPill}
                  </div>
                  <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
                    <span class="tab" style="font-weight:700;font-size:13.5px;color:${delta <= 0 ? "var(--c-sage)" : "var(--c-coral)"};">${Number(c.weightNow).toFixed(1)} kg</span>
                    <span class="sub tab" style="font-size:11.5px;">(${deltaStr})</span>
                    <span class="row-chev">›</span>
                  </div>
                </div>

                <div class="roster-meta-row">
                  <span class="metric-tag mt-blue tab"><span class="m-dot"></span>${kcalVal} kcal</span>
                  <span class="metric-tag ${missingPhotos ? "mt-coral" : "mt-sage"} tab"><span class="m-dot"></span>${c.photosUploaded}/${c.photosExpected} ${missingPhotos ? "photo" : "ok"}</span>
                  <span class="metric-tag mt-gold tab"><span class="m-dot"></span>₹${credit.netCredit}</span>
                  <span class="sub tab" style="margin-left:auto;">${c.habitsDone}/${c.habitsTotal} habits</span>
                </div>
              </button>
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
      window.RecapRetention.renderDeckCard();
    }
  },

  saveKcalFromDeck(clientId, rawVal) {
    const val = Number(rawVal);
    if (!val || isNaN(val)) return;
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
      window.RecapRetention.renderDeckCard();
    }
    window.showToast(`Logged ${client.kcalToday.toLocaleString()} kcal ✓`);
  }
};
