/**
 * Screen 4: Lead & Market Assumptions
 * Emotional state: Financial exposure begins
 * B2B leads, close rate, population density
 */

import { setState } from '../utils/state.js';
import { getAdjustedCPL, formatCurrency } from '../engine/calculations.js';

export function render(container, state, onNext, onBack) {
  container.innerHTML = `
    <div class="screen screen-leads" data-screen="leads">
      <div class="screen-inner">
        <div class="screen-header fade-in">
          <span class="screen-step">03</span>
          <span class="screen-step-label">Lead Assumptions</span>
        </div>

        <h2 class="screen-title slide-up">
          Where are your members<br/>
          <span class="text-gradient">actually coming from?</span>
        </h2>

        <p class="screen-subtitle slide-up delay-1">
          Ads generate leads. Leads are not revenue.<br/>
          Let's stress-test your assumptions.
        </p>

        <div class="input-cards slide-up delay-2">
          <div class="input-card">
            <div class="input-card-header">
              <span class="input-card-icon">🤝</span>
              <span class="input-card-title">B2B / Community / Pop-Up Leads</span>
            </div>
            <div class="slider-group">
              <input
                type="range"
                class="range-slider"
                id="b2bLeads"
                min="0"
                max="200"
                step="5"
                value="${state.b2bCommunityLeads}"
              />
              <div class="slider-value-row">
                <span class="slider-min">0</span>
                <span class="slider-value" id="b2bLeadsValue">${state.b2bCommunityLeads}</span>
                <span class="slider-max">200</span>
              </div>
            </div>
            <div class="input-card-note">
              Leads from partnerships, events, grassroots — not paid ads
            </div>
          </div>

          <div class="input-card">
            <div class="input-card-header">
              <span class="input-card-icon">📊</span>
              <span class="input-card-title">Expected Close Rate</span>
            </div>
            <div class="slider-group">
              <input
                type="range"
                class="range-slider"
                id="closeRate"
                min="3"
                max="40"
                step="1"
                value="${state.closeRate}"
              />
              <div class="slider-value-row">
                <span class="slider-min">3%</span>
                <span class="slider-value" id="closeRateValue">${state.closeRate}%</span>
                <span class="slider-max">40%</span>
              </div>
            </div>
            <div class="input-card-note">
              Percentage of leads that convert to founding members
            </div>
          </div>

          <div class="input-card">
            <div class="input-card-header">
              <span class="input-card-icon">🗺️</span>
              <span class="input-card-title">Population Density</span>
            </div>
            <div class="density-selector">
              <button class="density-btn ${state.populationDensity === 'low' ? 'active' : ''}" data-density="low">
                <span class="density-icon">🏡</span>
                <span class="density-label">Low</span>
                <span class="density-desc">Rural / Suburban</span>
                <span class="density-cpl" id="cplLow">CPL ~${formatCurrency(getAdjustedCPL('low', state.adSpendPerOpening))}</span>
              </button>
              <button class="density-btn ${state.populationDensity === 'medium' ? 'active' : ''}" data-density="medium">
                <span class="density-icon">🏘️</span>
                <span class="density-label">Medium</span>
                <span class="density-desc">Suburban / Mid-Market</span>
                <span class="density-cpl" id="cplMedium">CPL ~${formatCurrency(getAdjustedCPL('medium', state.adSpendPerOpening))}</span>
              </button>
              <button class="density-btn ${state.populationDensity === 'high' ? 'active' : ''}" data-density="high">
                <span class="density-icon">🏙️</span>
                <span class="density-label">High</span>
                <span class="density-desc">Urban / Metro</span>
                <span class="density-cpl" id="cplHigh">CPL ~${formatCurrency(getAdjustedCPL('high', state.adSpendPerOpening))}</span>
              </button>
            </div>
            <div class="input-card-note">
              Affects your cost-per-lead. Higher density = lower CPL but more competition.
            </div>
          </div>
        </div>

        <div class="projection-hint slide-up delay-3" id="leadProjection">
          <div class="hint-label">Lead Projection Preview</div>
          <div class="hint-grid">
            <div class="hint-item">
              <span class="hint-number" id="hintTotalLeads">—</span>
              <span class="hint-label-sm">Total Leads / Location</span>
            </div>
            <div class="hint-item">
              <span class="hint-number" id="hintProjectedMembers">—</span>
              <span class="hint-label-sm">Projected Founders</span>
            </div>
            <div class="hint-item">
              <span class="hint-number warning-text" id="hintMemberStatus">—</span>
              <span class="hint-label-sm" id="hintMemberStatusLabel">vs 150 threshold</span>
            </div>
          </div>
        </div>

        <div class="nav-row slide-up delay-3">
          <button class="btn-back" id="btnBack">&larr; Back</button>
          <button class="btn-next" id="btnNext">
            Continue &rarr;
          </button>
        </div>
      </div>
    </div>
  `;

  const b2bSlider = container.querySelector('#b2bLeads');
  const closeRateSlider = container.querySelector('#closeRate');
  const densityBtns = container.querySelectorAll('.density-btn');

  function updateProjection() {
    const b2b = parseInt(b2bSlider.value);
    const cr = parseInt(closeRateSlider.value);
    const density = state.populationDensity;
    const adSpend = state.adSpendPerOpening;
    const cpl = getAdjustedCPL(density, adSpend);
    const adLeads = Math.floor(adSpend / cpl);
    const totalLeads = adLeads + b2b;
    const founders = Math.round(totalLeads * (cr / 100));

    container.querySelector('#b2bLeadsValue').textContent = b2b;
    container.querySelector('#closeRateValue').textContent = cr + '%';
    container.querySelector('#hintTotalLeads').textContent = totalLeads;
    container.querySelector('#hintProjectedMembers').textContent = founders;

    const statusEl = container.querySelector('#hintMemberStatus');
    const statusLabelEl = container.querySelector('#hintMemberStatusLabel');

    if (founders >= 170) {
      statusEl.textContent = 'On Track';
      statusEl.className = 'hint-number healthy-text';
      statusLabelEl.textContent = 'above 170 benchmark';
    } else if (founders >= 150) {
      statusEl.textContent = 'Marginal';
      statusEl.className = 'hint-number warning-text';
      statusLabelEl.textContent = 'at the edge of 150';
    } else {
      statusEl.textContent = 'Below Threshold';
      statusEl.className = 'hint-number danger-text';
      statusLabelEl.textContent = (150 - founders) + ' members short of 150';
    }

    setState({ b2bCommunityLeads: b2b, closeRate: cr });
  }

  b2bSlider.addEventListener('input', updateProjection);
  closeRateSlider.addEventListener('input', updateProjection);

  densityBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      densityBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const density = btn.dataset.density;
      setState({ populationDensity: density });
      state.populationDensity = density;

      // Update CPL displays
      container.querySelector('#cplLow').textContent = 'CPL ~' + formatCurrency(getAdjustedCPL('low', state.adSpendPerOpening));
      container.querySelector('#cplMedium').textContent = 'CPL ~' + formatCurrency(getAdjustedCPL('medium', state.adSpendPerOpening));
      container.querySelector('#cplHigh').textContent = 'CPL ~' + formatCurrency(getAdjustedCPL('high', state.adSpendPerOpening));

      updateProjection();
    });
  });

  // Initial calculation
  updateProjection();

  container.querySelector('#btnNext').addEventListener('click', onNext);
  container.querySelector('#btnBack').addEventListener('click', onBack);
}

export const narrationText = "Ads generate leads, but leads are not revenue. Let's stress-test your assumptions. How many leads will come from partnerships and community outreach? What close rate do you realistically expect? And critically — what's your market density? This directly affects your cost per lead.";
