/* ==========================================================================
   COACH FLASH CARDS (features/flash-card.js)
   Daily | Weekly toggle, kcal metrics, photo status, inline + Log kcal
   ========================================================================== */

window.FlashCard = {
  openKcalInputId: null,

  renderList(rootId, clients, filter) {
    const root = document.getElementById(rootId);
    if (!root) return;
    const esc = window.escapeHtml;
    const filtered = window.TriageQueue.filterClients(clients, filter);

    if (!filtered.length) {
      root.innerHTML = `
        <div class="card" style="text-align:center;padding:28px 16px;">
          <div class="t-h2" style="color:var(--sage-tx);">All clear in this queue</div>
          <p class="sub" style="margin-top:4px;">No clients match this filter right now.</p>
        </div>
      `;
      return;
    }

    const dayLetters = ["M", "T", "W", "T", "F", "S", "S"];

    root.innerHTML = filtered
      .map((c) => {
        const mode = c.cadence || window.APP.defaultCadence;
        const isDaily = mode === "daily";
        const missingPhotos = Number(c.photosUploaded) < Number(c.photosExpected);
        const isRisk = window.TriageQueue.isRenewalRisk(c);
        const delta = +(c.weightNow - c.weightPrev).toFixed(1);
        const deltaStr = `${delta > 0 ? "+" : ""}${delta.toFixed(1)} kg`;
        const credit = window.DepositLedger.getSummary(c);
        const dots = Array.isArray(c.weekLogDots) && c.weekLogDots.length === 7
          ? c.weekLogDots
          : [true, true, true, false, true, false, false];
        const kcalInputOpen = this.openKcalInputId === c.id;

        const photoStrip =
          Array.isArray(c.photoUrls) && c.photoUrls.length
            ? `<div style="display:flex;gap:6px;margin-top:10px;overflow-x:auto;">
                ${c.photoUrls
                  .slice(0, 3)
                  .map(
                    (u) =>
                      `<img src="${esc(u)}" alt="Check-in photo" style="width:46px;height:54px;object-fit:cover;border-radius:8px;border:1px solid var(--bd);" />`
                  )
                  .join("")}
               </div>`
            : "";

        return `
          <article class="card flash-card" style="margin-bottom:14px;">
            <div class="row" style="align-items:flex-start;gap:10px;">
              <div style="min-width:0;">
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  <strong class="t-h2">${esc(c.name)}</strong>
                  <span class="pill pill-neu" style="font-size:11px;padding:2px 8px;">Wk ${c.week}</span>
                  ${!c.reviewed ? `<span class="pill pill-amb" style="font-size:11px;padding:2px 8px;">Needs review</span>` : `<span class="pill pill-sage" style="font-size:11px;padding:2px 8px;">Reviewed</span>`}
                  ${isRisk ? `<span class="pill pill-amb" style="font-size:11px;padding:2px 8px;">Renewal risk</span>` : ""}
                </div>
                <div class="sub tab" style="margin-top:4px;">
                  ${esc(c.lastCheckIn || "Recently")} · ${c.habitsDone}/${c.habitsTotal} habits · ${c.streakDays}d streak
                </div>
              </div>

              <div class="cadence-sw" role="tablist" aria-label="View cadence for ${esc(c.name)}">
                <button type="button" class="${isDaily ? "active" : ""}" onclick="window.FlashCard.setCadence('${esc(c.id)}','daily')">Daily</button>
                <button type="button" class="${!isDaily ? "active" : ""}" onclick="window.FlashCard.setCadence('${esc(c.id)}','weekly')">Weekly</button>
              </div>
            </div>

            <div class="g2" style="margin:12px 0;">
              <div class="well" style="padding:10px 12px;">
                <div class="sub" style="font-size:11px;text-transform:uppercase;letter-spacing:.05em;">
                  ${isDaily ? "Today kcal" : "7-day avg kcal"}
                </div>
                <div class="t-h2 tab" style="margin-top:3px;">
                  ${Number(isDaily ? c.kcalToday : c.kcalAvg7d).toLocaleString()} <span class="sub">/ ${Number(c.kcalTarget).toLocaleString()}</span>
                </div>
                ${
                  isDaily
                    ? `<div style="display:flex;align-items:center;gap:4px;margin-top:7px;" title="Mon-Sun adherence">
                        ${dots
                          .map(
                            (ok, idx) =>
                              `<span class="day-dot ${ok ? "ok" : ""}" title="${dayLetters[idx]}">${dayLetters[idx]}</span>`
                          )
                          .join("")}
                       </div>`
                    : `<div class="sub tab" style="margin-top:5px;">Logged ${c.daysLogged}/7 days · ${deltaStr}</div>`
                }
              </div>

              <div class="well" style="padding:10px 12px;">
                <div class="sub" style="font-size:11px;text-transform:uppercase;letter-spacing:.05em;">
                  ${isDaily ? "Today photo" : "Weekly photos"}
                </div>
                <div class="t-h2 tab" style="margin-top:3px;color:${missingPhotos ? "var(--amb-tx)" : "var(--sage-tx)"};">
                  ${
                    isDaily
                      ? c.photosUploaded > 0
                        ? "Uploaded ✓"
                        : "Missing"
                      : `${c.photosUploaded}/${c.photosExpected} ${missingPhotos ? "· Missing" : "✓"}`
                  }
                </div>
                <div class="sub tab" style="margin-top:5px;">
                  Weight: <strong style="color:var(--tx);">${Number(c.weightNow).toFixed(1)} kg</strong> (${deltaStr})
                </div>
              </div>
            </div>

            ${photoStrip}

            ${
              kcalInputOpen
                ? `<form class="row well" style="padding:8px;margin:10px 0;gap:8px;" onsubmit="event.preventDefault(); window.FlashCard.saveInlineKcal('${esc(c.id)}');">
                    <input
                      id="inline-kcal-${esc(c.id)}"
                      class="inp tab"
                      type="number"
                      min="500"
                      max="6000"
                      step="10"
                      value="${Number(c.kcalToday)}"
                      placeholder="WhatsApp kcal..."
                      style="min-height:36px;padding:6px 10px;background:var(--card);"
                      required
                    />
                    <button type="submit" class="btn btn-p btn-sm">Save</button>
                    <button type="button" class="btn btn-sm" onclick="window.FlashCard.toggleInlineKcal(null)">Cancel</button>
                  </form>`
                : ""
            }

            <div class="row" style="margin-top:12px;padding-top:12px;border-top:1px solid var(--bd);flex-wrap:wrap;gap:8px;">
              <span class="sub tab">
                Month 2 Credit: <strong style="color:var(--sage-tx);">₹${credit.netCredit}</strong>
              </span>

              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <button type="button" class="btn btn-sm" onclick="window.FlashCard.toggleInlineKcal('${esc(c.id)}')">+ Log kcal</button>
                <button type="button" class="btn btn-sm" onclick="window.DepositLedger.addDeduction('${esc(c.id)}', 100, 'Missed check-in log')">- ₹100</button>
                <button type="button" class="btn btn-p btn-sm" onclick="window.RecapRetention.openReviewSheet('${esc(c.id)}')">Review</button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    if (this.openKcalInputId) {
      const inp = document.getElementById("inline-kcal-" + this.openKcalInputId);
      if (inp) {
        inp.focus();
        inp.select();
      }
    }
  },

  setCadence(clientId, cadence) {
    const client = window.APP.clients.find((c) => c.id === clientId);
    if (!client) return;
    client.cadence = cadence;
    window.saveAppState();
    window.renderCoachView();
  },

  toggleInlineKcal(clientId) {
    this.openKcalInputId = this.openKcalInputId === clientId ? null : clientId;
    window.renderCoachView();
  },

  saveInlineKcal(clientId) {
    const inp = document.getElementById("inline-kcal-" + clientId);
    if (!inp) return;
    const val = Number(inp.value);
    if (!val || isNaN(val)) return;
    const client = window.APP.clients.find((c) => c.id === clientId);
    if (!client) return;
    client.kcalToday = Math.round(val);
    client.kcalAvg7d = Math.round(((client.kcalAvg7d || val) * 6 + client.kcalToday) / 7);
    client.daysLogged = Math.min(7, Number(client.daysLogged || 0) + 1);
    if (Array.isArray(client.weekLogDots) && client.weekLogDots.length === 7) {
      client.weekLogDots[6] = true;
    }
    this.openKcalInputId = null;
    window.saveAppState();
    window.renderCoachView();
    window.showToast(`Logged ${client.kcalToday.toLocaleString()} kcal for ${client.name.split(" ")[0]}`);
  }
};
