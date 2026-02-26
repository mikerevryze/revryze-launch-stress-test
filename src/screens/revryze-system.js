/**
 * Screen 7: The Proven System — Relief
 * Emotional state: Relief that a proven system exists
 * Comparison between user's numbers and Revryze benchmark
 */

import { calculateAll, formatCurrency, formatNumber } from '../engine/calculations.js';

export function render(container, state, onNext, onBack) {
  const c = calculateAll(state);

  const memberImprovement = c.revryzeProjectedFounders - c.projectedFoundersPerOpening;
  const mrrImprovement = c.revryzeProjectedMRR - c.projectedOpeningMRR;
  const revenueRecovered = memberImprovement > 0
    ? memberImprovement * state.avgMemberValue * state.avgMemberLifetime
    : 0;

  container.innerHTML = `
    <div class="screen screen-system" data-screen="system">
      <div class="screen-inner">
        <div class="screen-header fade-in">
          <span class="screen-step">06</span>
          <span class="screen-step-label">The Proven Alternative</span>
        </div>

        <h2 class="screen-title slide-up">
          What if you averaged<br/>
          <span class="text-gradient">172+ founding members?</span>
        </h2>

        <p class="screen-subtitle slide-up delay-1">
          We didn't build a marketing tool. We built an execution system.<br/>
          Leads don't equal revenue. Execution does.
        </p>

        <div class="comparison-table slide-up delay-2">
          <div class="comp-table-header">
            <div class="comp-table-col"></div>
            <div class="comp-table-col comp-col-yours">Your Plan</div>
            <div class="comp-table-col comp-col-revryze">With Revryze</div>
          </div>

          <div class="comp-table-row">
            <div class="comp-table-label">Founding Members</div>
            <div class="comp-table-value comp-val-yours ${c.projectedFoundersPerOpening < 150 ? 'danger-text' : 'warning-text'}">${c.projectedFoundersPerOpening}</div>
            <div class="comp-table-value comp-val-revryze healthy-text">172+</div>
          </div>

          <div class="comp-table-row">
            <div class="comp-table-label">Opening MRR</div>
            <div class="comp-table-value comp-val-yours">${formatCurrency(c.projectedOpeningMRR)}</div>
            <div class="comp-table-value comp-val-revryze healthy-text">${formatCurrency(c.revryzeProjectedMRR)}</div>
          </div>

          <div class="comp-table-row">
            <div class="comp-table-label">Front-End Revenue</div>
            <div class="comp-table-value comp-val-yours">${formatCurrency(c.projectedFoundersPerOpening * state.avgMemberValue)}</div>
            <div class="comp-table-value comp-val-revryze healthy-text">$50K+</div>
          </div>

          <div class="comp-table-row">
            <div class="comp-table-label">OPEX Coverage</div>
            <div class="comp-table-value comp-val-yours ${c.opexCovered ? 'warning-text' : 'danger-text'}">${c.opexCoveragePercent}%</div>
            <div class="comp-table-value comp-val-revryze healthy-text">${Math.min(200, Math.round((c.revryzeProjectedMRR / state.monthlyOpex) * 100))}%</div>
          </div>

          <div class="comp-table-row comp-table-row-highlight">
            <div class="comp-table-label">Cash Position at Open</div>
            <div class="comp-table-value comp-val-yours ${c.opexCovered ? '' : 'danger-text'}">
              ${c.opexCovered ? 'Marginal' : 'Negative'}
            </div>
            <div class="comp-table-value comp-val-revryze healthy-text">
              Breakeven+
            </div>
          </div>
        </div>

        ${memberImprovement > 0 ? `
          <div class="recovery-block slide-up delay-3">
            <div class="recovery-header">Revenue Recovery Potential</div>
            <div class="recovery-grid">
              <div class="recovery-item">
                <span class="recovery-number healthy-text">+${memberImprovement}</span>
                <span class="recovery-label">Additional Members</span>
              </div>
              <div class="recovery-item">
                <span class="recovery-number healthy-text">+${formatCurrency(mrrImprovement)}</span>
                <span class="recovery-label">Additional MRR</span>
              </div>
              <div class="recovery-item">
                <span class="recovery-number healthy-text">${formatCurrency(revenueRecovered)}</span>
                <span class="recovery-label">Recovered LTV</span>
              </div>
            </div>
          </div>
        ` : ''}

        <div class="system-pillars slide-up delay-3">
          <div class="pillar">
            <div class="pillar-icon">🎯</div>
            <div class="pillar-title">Execution > Marketing</div>
            <div class="pillar-desc">A system that converts, not just generates leads.</div>
          </div>
          <div class="pillar">
            <div class="pillar-icon">📊</div>
            <div class="pillar-title">Presale = Survival Economics</div>
            <div class="pillar-desc">The presale window determines if you survive year one.</div>
          </div>
          <div class="pillar">
            <div class="pillar-icon">💰</div>
            <div class="pillar-title">Revenue Before Opening</div>
            <div class="pillar-desc">$50K+ in front-end revenue before the doors open.</div>
          </div>
        </div>

        <div class="nav-row slide-up delay-4">
          <button class="btn-back" id="btnBack">&larr; Back</button>
          <button class="btn-next btn-next-important" id="btnNext">
            See Your Options &rarr;
          </button>
        </div>
      </div>
    </div>
  `;

  container.querySelector('#btnNext').addEventListener('click', onNext);
  container.querySelector('#btnBack').addEventListener('click', onBack);
}

export const narrationText = "What if instead of your current projection, you averaged one hundred seventy-two founding members per location? That's not a hypothetical. That's our client average. Over fifty thousand dollars in front-end revenue before the doors open. Owners opening at breakeven or positive cash flow. The difference isn't marketing. It's execution. Leads don't equal revenue. A proven presale execution system does.";
