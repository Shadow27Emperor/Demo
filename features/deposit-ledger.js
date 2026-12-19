/* ==========================================================================
   ₹500 ACCOUNTABILITY DEPOSIT & MONTH 2 CREDIT LEDGER (features/deposit-ledger.js)
   Factual record-only tracker — no payment gateway or automatic clawbacks
   ========================================================================== */

window.DepositLedger = {
  getSummary(client) {
    const deposit = Number(client.deposit ?? (window.APP ? window.APP.depositAmount : 500));
    const deductions = Array.isArray(client.deductions) ? client.deductions : [];
    const totalDeducted = deductions.reduce((sum, d) => sum + Number(d.amount || 0), 0);
    const remainingDeposit = Math.max(0, deposit - totalDeducted);
    const bonus = Number(client.streakBonus || 0);
    const netCredit = remainingDeposit + bonus;
    return { deposit, totalDeducted, remainingDeposit, bonus, netCredit, deductions };
  },

  addDeduction(clientId, amount = 100, reason = "Missed check-in log") {
    const client = window.APP.clients.find((c) => c.id === clientId);
    if (!client) return;
    const summary = this.getSummary(client);
    if (summary.remainingDeposit <= 0) {
      window.showToast("Deposit balance is already ₹0");
      return;
    }
    const actualAmount = Math.min(amount, summary.remainingDeposit);
    client.deductions = client.deductions || [];
    const dateStr = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short" });
    client.deductions.push({ amount: actualAmount, reason, date: dateStr });
    window.saveAppState();
    window.renderApp();
    if (window.RecapRetention && window.RecapRetention.activeSheetClientId === clientId) {
      window.RecapRetention.openReviewSheet(clientId);
    }
    window.showToast(`Recorded -₹${actualAmount} deduction for ${client.name.split(" ")[0]}`);
  },

  undoLastDeduction(clientId) {
    const client = window.APP.clients.find((c) => c.id === clientId);
    if (!client || !client.deductions || !client.deductions.length) return;
    const removed = client.deductions.pop();
    window.saveAppState();
    window.renderApp();
    if (window.RecapRetention && window.RecapRetention.activeSheetClientId === clientId) {
      window.RecapRetention.openReviewSheet(clientId);
    }
    window.showToast(`Restored ₹${removed.amount} to ${client.name.split(" ")[0]}'s ledger`);
  },

  renderLedgerBox(client, allowEdit = false) {
    const s = this.getSummary(client);
    const esc = window.escapeHtml;
    const deductionItems = s.deductions.length
      ? s.deductions
          .map(
            (d) => `
          <div class="row sub tab" style="margin-top:4px;">
            <span>• ${esc(d.reason)} (${esc(d.date)})</span>
            <strong style="color:var(--amb-tx);">-₹${d.amount}</strong>
          </div>`
          )
          .join("")
      : `<div class="sub" style="margin-top:4px;">Zero missed-log deductions so far.</div>`;

    return `
      <div class="well" style="padding:14px;border:1px solid var(--bd);">
        <div class="row" style="margin-bottom:8px;">
          <span style="font-weight:700;font-size:13.5px;">Month 2 Credit Unlocked</span>
          <span class="pill pill-sage tab">₹${s.netCredit}</span>
        </div>
        <div class="row sub tab">
          <span>Deposit held: ₹${s.deposit}</span>
          <span>Streak bonus: +₹${s.bonus}</span>
        </div>
        ${deductionItems}
        ${
          allowEdit
            ? `<div class="row" style="margin-top:10px;gap:8px;justify-content:flex-start;">
                <button type="button" class="btn btn-sm" onclick="window.DepositLedger.addDeduction('${esc(client.id)}', 100, 'Missed check-in log')">- ₹100 missed log</button>
                ${
                  s.deductions.length
                    ? `<button type="button" class="btn btn-sm" onclick="window.DepositLedger.undoLastDeduction('${esc(client.id)}')">Undo last</button>`
                    : ""
                }
              </div>`
            : ""
        }
      </div>
    `;
  }
};
