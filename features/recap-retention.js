/* ==========================================================================
   PEAK-END RECAP CARD & COACH REVIEW DRAWER (features/recap-retention.js)
   Post-submit client recap + 1-line coach reply snippets + WhatsApp copy
   ========================================================================== */

window.RecapRetention = {
  activeSheetClientId: null,

  quickReplies: [
    "Strong week — keep protein steady and upload Sunday photos by 10 AM.",
    "Scale dipped nicely. Stay consistent on steps and water this week.",
    "Missed your photo log this week — send a quick front/side snap tomorrow morning."
  ],

  renderClientRecap(rootId, client) {
    const root = document.getElementById(rootId);
    if (!root || !client) return;
    const esc = window.escapeHtml;
    const delta = +(client.weightNow - client.weightPrev).toFixed(1);
    const deltaStr = `${delta > 0 ? "+" : ""}${delta.toFixed(1)} kg`;
    const credit = window.DepositLedger.getSummary(client);

    root.innerHTML = `
      <div class="card recap-pop" style="margin-top:16px;border-color:var(--sage-bd);">
        <div class="row" style="margin-bottom:10px;">
          <span class="pill pill-sage">Sent to ${esc(window.APP.coachName)} ✓</span>
          <span class="pill pill-neu tab">${client.streakDays}-day streak</span>
        </div>
        <h2 class="t-h2">Check-in logged for Week ${client.week}</h2>
        <p class="sub" style="margin-top:3px;">${esc(window.APP.coachName)} usually replies within 24h.</p>

        <div class="g3 well" style="padding:12px;margin:14px 0;text-align:center;">
          <div>
            <div class="sub">Weight</div>
            <strong class="tab">${Number(client.weightNow).toFixed(1)} kg</strong>
            <div class="sub tab" style="color:${delta <= 0 ? "var(--sage-tx)" : "var(--amb-tx)"};">${deltaStr}</div>
          </div>
          <div>
            <div class="sub">Habits</div>
            <strong class="tab">${client.habitsDone}/${client.habitsTotal}</strong>
            <div class="sub">Logged</div>
          </div>
          <div>
            <div class="sub">Month 2 Credit</div>
            <strong class="tab" style="color:var(--sage-tx);">₹${credit.netCredit}</strong>
            <div class="sub">Unlocked</div>
          </div>
        </div>

        <button type="button" class="btn" style="width:100%;" onclick="window.setAppMode('coach')">
          Preview how ${esc(window.APP.coachName)} sees this →
        </button>
      </div>
    `;
  },

  openReviewSheet(clientId) {
    const client = window.APP.clients.find((c) => c.id === clientId);
    if (!client) return;
    this.activeSheetClientId = clientId;

    const esc = window.escapeHtml;
    const delta = +(client.weightNow - client.weightPrev).toFixed(1);
    const deltaStr = `${delta > 0 ? "+" : ""}${delta.toFixed(1)} kg`;
    const body = document.getElementById("reviewSheetBody");
    const backdrop = document.getElementById("reviewSheetBackdrop");
    if (!body || !backdrop) return;

    const photosHtml =
      Array.isArray(client.photoUrls) && client.photoUrls.length
        ? `<div style="display:flex;gap:8px;overflow-x:auto;">
            ${client.photoUrls
              .map(
                (u) =>
                  `<img src="${esc(u)}" alt="Client photo" style="width:76px;height:90px;object-fit:cover;border-radius:10px;border:1px solid var(--bd);" />`
              )
              .join("")}
           </div>`
        : `<div class="well sub" style="padding:10px 12px;">No new photos attached (${client.photosUploaded}/${client.photosExpected} this week).</div>`;

    body.innerHTML = `
      <div class="row">
        <div>
          <h2 class="t-h2">${esc(client.name)}</h2>
          <p class="sub tab">Week ${client.week} · ${esc(client.lastCheckIn || "Recently")} · ${client.streakDays}d streak</p>
        </div>
        <button type="button" class="btn btn-sm" onclick="window.RecapRetention.closeReviewSheet()" aria-label="Close review">✕</button>
      </div>

      <div class="g3 well" style="padding:12px;text-align:center;">
        <div>
          <div class="sub">Weight</div>
          <strong class="tab">${Number(client.weightNow).toFixed(1)} kg</strong>
          <div class="sub tab">${deltaStr}</div>
        </div>
        <div>
          <div class="sub">7d Avg kcal</div>
          <strong class="tab">${Number(client.kcalAvg7d).toLocaleString()}</strong>
          <div class="sub tab">/ ${Number(client.kcalTarget).toLocaleString()}</div>
        </div>
        <div>
          <div class="sub">Habits</div>
          <strong class="tab">${client.habitsDone}/${client.habitsTotal}</strong>
          <div class="sub tab">${client.daysLogged}/7 logged</div>
        </div>
      </div>

      ${photosHtml}
      ${window.DepositLedger.renderLedgerBox(client, true)}

      <div>
        <div class="sub" style="margin-bottom:6px;font-weight:600;">1-tap quick replies</div>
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

      <div>
        <label class="sub" for="rvNoteInput" style="display:block;margin-bottom:6px;font-weight:600;">Coach feedback note</label>
        <textarea id="rvNoteInput" class="inp" rows="3" placeholder="Write a quick encouraging note...">${esc(client.coachNote || "")}</textarea>
      </div>

      <div class="row" style="gap:8px;">
        <button type="button" class="btn" onclick="window.RecapRetention.copyReplyForWhatsApp()">Copy for WhatsApp</button>
        <button type="button" class="btn btn-p" style="flex:1;" onclick="window.RecapRetention.saveReview('${esc(client.id)}')">Send &amp; Mark Reviewed</button>
      </div>
    `;

    backdrop.classList.add("open");
  },

  closeReviewSheet() {
    this.activeSheetClientId = null;
    const backdrop = document.getElementById("reviewSheetBackdrop");
    if (backdrop) backdrop.classList.remove("open");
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
      window.showToast("Tap a snippet or write a note first");
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    window.showToast("Copied reply for WhatsApp ✓");
  },

  saveReview(clientId) {
    const client = window.APP.clients.find((c) => c.id === clientId);
    if (!client) return;
    const box = document.getElementById("rvNoteInput");
    if (box && box.value.trim()) {
      client.coachNote = box.value.trim();
    }
    client.reviewed = true;
    window.saveAppState();
    this.closeReviewSheet();
    window.renderApp();
    window.showToast(`Marked ${client.name.split(" ")[0]} reviewed ✓`);
  }
};
