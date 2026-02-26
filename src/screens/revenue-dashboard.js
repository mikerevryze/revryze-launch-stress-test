/**
 * Screen 6: Your Revenue Audit — The Full Dashboard
 * Emotional state: Anxiety about weak opening — the climax
 * Complete financial dashboard with all metrics
 */

import { calculateAll, formatCurrency, formatNumber } from '../engine/calculations.js';

export function render(container, state, onNext, onBack) {
  const c = calculateAll(state);

  const survivalGaugePercent = Math.min(100, (c.projectedFoundersPerOpening / 200) * 100);
  const ltvCacStatus = c.ltvCacRatio >= 3 ? 'healthy' : c.ltvCacRatio >= 2 ? 'warning' : 'danger';

  container.innerHTML = `
    <div class="screen screen-dashboard" data-screen="dashboard">
      <div class="screen-inner screen-inner-wide">
        <div class="screen-header fade-in">
          <span class="screen-step">05</span>
          <span class="screen-step-label">Your Revenue Audit</span>
        </div>

        <h2 class="screen-title slide-up">
          Here's what your presale<br/>
          <span class="text-gradient-warm">actually produces.</span>
        </h2>

        <div class="dashboard-grid slide-up delay-1">

          <!-- Survival Gauge -->
          <div class="dash-card dash-card-large">
            <div class="dash-card-title">Founding Member Projection</div>
            <div class="survival-gauge">
              <div class="gauge-ring">
                <svg viewBox="0 0 120 120" class="gauge-svg">
                  <circle cx="60" cy="60" r="52" class="gauge-track"/>
                  <circle cx="60" cy="60" r="52" class="gauge-fill" style="
                    stroke: ${c.survivalScore.color};
                    stroke-dasharray: ${survivalGaugePercent * 3.267} 326.7;
                  "/>
                </svg>
                <div class="gauge-center">
                  <span class="gauge-number" style="color: ${c.survivalScore.color}">${c.projectedFoundersPerOpening}</span>
                  <span class="gauge-label">members</span>
                </div>
              </div>
              <div class="gauge-status" style="color: ${c.survivalScore.color}">
                ${c.survivalScore.label}
              </div>
              <div class="gauge-threshold">
                ${c.belowFailureThreshold
                  ? `<span class="danger-text">⚠ ${c.memberGap} members below the 150 survival threshold</span>`
                  : c.projectedFoundersPerOpening < 170
                    ? `<span class="warning-text">${170 - c.projectedFoundersPerOpening} below the 170 benchmark</span>`
                    : '<span class="healthy-text">Above the 170 benchmark</span>'}
              </div>
            </div>
            ${c.belowFailureThreshold ? `
              <div class="failure-stat">
                <span class="failure-number">80%</span> of studios that open below 150 members
                fail within the first 18 months.
              </div>
            ` : ''}
          </div>

          <!-- MRR vs OPEX -->
          <div class="dash-card">
            <div class="dash-card-title">Opening MRR vs OPEX</div>
            <div class="comparison-bars">
              <div class="comp-bar-group">
                <div class="comp-label">Projected MRR</div>
                <div class="comp-bar">
                  <div class="comp-bar-fill ${c.opexCovered ? 'bar-healthy' : 'bar-danger'}"
                    style="width: ${Math.min(100, c.opexCoveragePercent)}%">
                  </div>
                </div>
                <div class="comp-value">${formatCurrency(c.projectedOpeningMRR)}</div>
              </div>
              <div class="comp-bar-group">
                <div class="comp-label">Monthly OPEX</div>
                <div class="comp-bar">
                  <div class="comp-bar-fill bar-opex" style="width: 100%"></div>
                </div>
                <div class="comp-value">${formatCurrency(state.monthlyOpex)}</div>
              </div>
            </div>
            <div class="comp-gap ${c.opexCovered ? 'gap-surplus' : 'gap-deficit'}">
              ${c.opexCovered
                ? `Surplus: ${formatCurrency(c.projectedOpeningMRR - state.monthlyOpex)}/mo`
                : `Deficit: ${formatCurrency(state.monthlyOpex - c.projectedOpeningMRR)}/mo`}
            </div>
          </div>

          <!-- CAC vs LTV -->
          <div class="dash-card">
            <div class="dash-card-title">CAC vs LTV</div>
            <div class="cac-ltv-display">
              <div class="cac-ltv-item">
                <span class="cac-ltv-label">Customer Acquisition Cost</span>
                <span class="cac-ltv-value ${ltvCacStatus === 'danger' ? 'danger-text' : ''}">${c.cac === Infinity ? 'N/A' : formatCurrency(c.cac)}</span>
              </div>
              <div class="cac-ltv-divider">vs</div>
              <div class="cac-ltv-item">
                <span class="cac-ltv-label">Lifetime Value</span>
                <span class="cac-ltv-value healthy-text">${formatCurrency(c.ltv)}</span>
              </div>
            </div>
            <div class="ltv-cac-ratio ${ltvCacStatus}">
              <span class="ratio-label">LTV:CAC Ratio</span>
              <span class="ratio-value">${c.ltvCacRatio}:1</span>
              <span class="ratio-status">
                ${c.ltvCacRatio >= 3 ? 'Healthy' : c.ltvCacRatio >= 2 ? 'Below Target' : 'Unsustainable'}
              </span>
            </div>
          </div>

          <!-- Revenue Gap -->
          <div class="dash-card dash-card-accent">
            <div class="dash-card-title">Revenue Left on the Table</div>
            <div class="revenue-gap-display">
              <div class="gap-big-number danger-text">
                ${c.revenueLeftOnTable > 0 ? formatCurrency(c.revenueLeftOnTable) : '$0'}
              </div>
              <div class="gap-explanation">
                ${c.memberDelta > 0
                  ? `${c.memberDelta} fewer members than the 170 benchmark × ${formatCurrency(state.avgMemberValue)}/mo × ${state.avgMemberLifetime} months`
                  : 'You are projecting above the benchmark. Outstanding.'}
              </div>
            </div>
            ${c.frontEndRevenueGap > 0 ? `
              <div class="gap-front-end">
                <span class="gap-fe-label">Front-End Revenue Gap</span>
                <span class="gap-fe-value">${formatCurrency(c.frontEndRevenueGap)}</span>
                <span class="gap-fe-note">vs $50K+ average with a proven presale system</span>
              </div>
            ` : ''}
          </div>

          <!-- Survival Meter -->
          <div class="dash-card">
            <div class="dash-card-title">Surplus vs Survival Meter</div>
            <div class="survival-meter">
              <div class="meter-track">
                <div class="meter-zone meter-zone-critical" style="width: 25%">
                  <span>Critical</span>
                </div>
                <div class="meter-zone meter-zone-danger" style="width: 15%">
                  <span>Danger</span>
                </div>
                <div class="meter-zone meter-zone-marginal" style="width: 15%">
                  <span>Marginal</span>
                </div>
                <div class="meter-zone meter-zone-healthy" style="width: 45%">
                  <span>Surplus</span>
                </div>
                <div class="meter-needle" style="left: ${Math.min(98, Math.max(2, c.opexCoveragePercent * 0.55 + (c.projectedFoundersPerOpening / 170 * 45)))}%">
                  <div class="needle-head"></div>
                  <div class="needle-label">You</div>
                </div>
              </div>
            </div>
            <div class="meter-verdict" style="color: ${c.survivalScore.color}">
              ${c.opexCovered && c.projectedFoundersPerOpening >= 150
                ? 'Your opening has a fighting chance.'
                : 'Your opening is financially exposed.'}
            </div>
          </div>

          <!-- Multi-Unit Impact (if applicable) -->
          ${state.numOpenings > 1 ? `
            <div class="dash-card dash-card-multi">
              <div class="dash-card-title">Multi-Unit Impact (${state.numOpenings} Locations)</div>
              <div class="multi-grid">
                <div class="multi-item">
                  <span class="multi-value">${formatNumber(c.totalProjectedFounders)}</span>
                  <span class="multi-label">Total Founders</span>
                </div>
                <div class="multi-item">
                  <span class="multi-value">${formatCurrency(c.totalProjectedMRR)}</span>
                  <span class="multi-label">Combined MRR</span>
                </div>
                <div class="multi-item">
                  <span class="multi-value danger-text">${formatCurrency(c.totalRevenueLeftOnTable)}</span>
                  <span class="multi-label">Total Revenue at Risk</span>
                </div>
                <div class="multi-item">
                  <span class="multi-value">${formatCurrency(c.totalAdSpend)}</span>
                  <span class="multi-label">Total Ad Spend</span>
                </div>
              </div>
            </div>
          ` : ''}
        </div>

        <div class="nav-row slide-up delay-2">
          <button class="btn-back" id="btnBack">&larr; Back</button>
          <button class="btn-next btn-next-important" id="btnNext">
            What's the Alternative? &rarr;
          </button>
        </div>
      </div>
    </div>
  `;

  // Animate gauge on entry
  setTimeout(() => {
    const gaugeFill = container.querySelector('.gauge-fill');
    if (gaugeFill) {
      gaugeFill.style.transition = 'stroke-dasharray 1.5s ease-out';
    }
  }, 100);

  // Animate bars on entry
  setTimeout(() => {
    container.querySelectorAll('.comp-bar-fill').forEach((bar) => {
      bar.style.transition = 'width 1s ease-out';
    });
  }, 200);

  container.querySelector('#btnNext').addEventListener('click', onNext);
  container.querySelector('#btnBack').addEventListener('click', onBack);
}

export const narrationText = "Here's what your presale actually produces. Look at the founding member projection carefully. If you're below one hundred fifty, the data is stark — eighty percent of studios that open below that threshold fail within eighteen months. Notice the gap between your projected revenue and your operating expenses. Notice the revenue you're leaving on the table compared to a proven system. These aren't hypothetical numbers. This is your financial exposure.";
