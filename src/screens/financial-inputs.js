/**
 * Screen 5: Financial Reality
 * Emotional state: Revenue gap realization — the exposure moment
 * Member value, lifetime, OPEX
 */

import { setState } from '../utils/state.js';
import { calculateAll, formatCurrency } from '../engine/calculations.js';

export function render(container, state, onNext, onBack) {
  const calc = calculateAll(state);

  container.innerHTML = `
    <div class="screen screen-financial" data-screen="financial">
      <div class="screen-inner">
        <div class="screen-header fade-in">
          <span class="screen-step">04</span>
          <span class="screen-step-label">Financial Reality</span>
        </div>

        <h2 class="screen-title slide-up">
          Now for the numbers that<br/>
          <span class="text-gradient-warm">keep owners up at night.</span>
        </h2>

        <p class="screen-subtitle slide-up delay-1">
          This is where most presale plans fall apart.
          Let's see if yours can survive contact with reality.
        </p>

        <div class="input-cards slide-up delay-2">
          <div class="input-card">
            <div class="input-card-header">
              <span class="input-card-icon">💎</span>
              <span class="input-card-title">Average Prelaunch Member Value</span>
            </div>
            <div class="currency-input-group">
              <span class="currency-prefix">$</span>
              <input
                type="number"
                class="form-input form-input-currency"
                id="memberValue"
                min="50"
                max="500"
                step="5"
                value="${state.avgMemberValue}"
              />
              <span class="currency-suffix">/ month</span>
            </div>
            <div class="input-card-note">
              Average monthly membership rate for founding members
            </div>
          </div>

          <div class="input-card">
            <div class="input-card-header">
              <span class="input-card-icon">📅</span>
              <span class="input-card-title">Average Member Lifetime</span>
            </div>
            <div class="slider-group">
              <input
                type="range"
                class="range-slider"
                id="memberLifetime"
                min="3"
                max="36"
                step="1"
                value="${state.avgMemberLifetime}"
              />
              <div class="slider-value-row">
                <span class="slider-min">3 mo</span>
                <span class="slider-value" id="lifetimeValue">${state.avgMemberLifetime} months</span>
                <span class="slider-max">36 mo</span>
              </div>
            </div>
            <div class="input-card-note">
              How long the average member stays before canceling
            </div>
          </div>

          <div class="input-card input-card-warning">
            <div class="input-card-header">
              <span class="input-card-icon">🏢</span>
              <span class="input-card-title">Monthly OPEX</span>
            </div>
            <div class="currency-input-group">
              <span class="currency-prefix">$</span>
              <input
                type="number"
                class="form-input form-input-currency"
                id="monthlyOpex"
                min="5000"
                max="100000"
                step="1000"
                value="${state.monthlyOpex}"
              />
              <span class="currency-suffix">/ month</span>
            </div>
            <div class="input-card-note">
              Rent + payroll + other operating expenses combined
            </div>
          </div>
        </div>

        <div class="financial-preview slide-up delay-3" id="financialPreview">
          <div class="preview-header">
            <span class="preview-title">Emerging Picture</span>
            <div class="owner-state" id="ownerState">
              <div class="owner-avatar" id="ownerAvatar">
                <div class="avatar-face" id="avatarFace">
                  <div class="avatar-eyes">
                    <span class="eye">●</span>
                    <span class="eye">●</span>
                  </div>
                  <span class="avatar-mouth" id="avatarMouth">—</span>
                </div>
              </div>
              <span class="owner-mood" id="ownerMood">Calculating...</span>
            </div>
          </div>

          <div class="preview-metrics">
            <div class="preview-metric">
              <span class="preview-metric-label">Projected Founders</span>
              <span class="preview-metric-value" id="prevFounders">—</span>
            </div>
            <div class="preview-metric">
              <span class="preview-metric-label">Opening MRR</span>
              <span class="preview-metric-value" id="prevMRR">—</span>
            </div>
            <div class="preview-metric">
              <span class="preview-metric-label">Monthly OPEX</span>
              <span class="preview-metric-value warning-text" id="prevOPEX">—</span>
            </div>
            <div class="preview-metric ${calc.opexCovered ? '' : 'metric-danger'}">
              <span class="preview-metric-label">OPEX Coverage</span>
              <span class="preview-metric-value" id="prevCoverage">—</span>
            </div>
          </div>

          <div class="opex-bar-container">
            <div class="opex-bar">
              <div class="opex-bar-fill" id="opexBarFill" style="width: 0%"></div>
              <div class="opex-bar-threshold" style="left: 100%">
                <span class="threshold-label">OPEX Line</span>
              </div>
            </div>
            <div class="opex-bar-labels">
              <span>MRR</span>
              <span>OPEX</span>
            </div>
          </div>
        </div>

        <div class="nav-row slide-up delay-3">
          <button class="btn-back" id="btnBack">&larr; Back</button>
          <button class="btn-next" id="btnNext">
            See Full Audit &rarr;
          </button>
        </div>
      </div>
    </div>
  `;

  const memberValueInput = container.querySelector('#memberValue');
  const lifetimeSlider = container.querySelector('#memberLifetime');
  const opexInput = container.querySelector('#monthlyOpex');

  function updatePreview() {
    const memberValue = parseInt(memberValueInput.value) || 150;
    const lifetime = parseInt(lifetimeSlider.value) || 12;
    const opex = parseInt(opexInput.value) || 25000;

    setState({ avgMemberValue: memberValue, avgMemberLifetime: lifetime, monthlyOpex: opex });
    state.avgMemberValue = memberValue;
    state.avgMemberLifetime = lifetime;
    state.monthlyOpex = opex;

    const c = calculateAll(state);

    container.querySelector('#lifetimeValue').textContent = lifetime + ' months';
    container.querySelector('#prevFounders').textContent = c.projectedFoundersPerOpening;
    container.querySelector('#prevMRR').textContent = formatCurrency(c.projectedOpeningMRR);
    container.querySelector('#prevOPEX').textContent = formatCurrency(opex);
    container.querySelector('#prevCoverage').textContent = c.opexCoveragePercent + '%';

    // Update OPEX bar
    const fillPercent = Math.min(100, c.opexCoveragePercent);
    const barFill = container.querySelector('#opexBarFill');
    barFill.style.width = fillPercent + '%';
    barFill.className = 'opex-bar-fill ' + (c.opexCovered ? 'bar-healthy' : fillPercent > 60 ? 'bar-warning' : 'bar-danger');

    // Update coverage metric styling
    const coverageMetric = container.querySelector('#prevCoverage');
    coverageMetric.className = 'preview-metric-value ' + (c.opexCovered ? 'healthy-text' : c.opexCoveragePercent > 60 ? 'warning-text' : 'danger-text');

    // Update owner state animation
    updateOwnerState(c);
  }

  function updateOwnerState(c) {
    const mouth = container.querySelector('#avatarMouth');
    const mood = container.querySelector('#ownerMood');
    const avatar = container.querySelector('#ownerAvatar');

    if (c.opexCoveragePercent >= 100) {
      mouth.textContent = '◡';
      mood.textContent = 'Confident';
      avatar.className = 'owner-avatar avatar-confident';
    } else if (c.opexCoveragePercent >= 60) {
      mouth.textContent = '—';
      mood.textContent = 'Concerned';
      avatar.className = 'owner-avatar avatar-concerned';
    } else {
      mouth.textContent = '◠';
      mouth.style.transform = 'rotate(180deg)';
      mood.textContent = 'Anxious';
      avatar.className = 'owner-avatar avatar-anxious';
    }
  }

  memberValueInput.addEventListener('input', updatePreview);
  lifetimeSlider.addEventListener('input', updatePreview);
  opexInput.addEventListener('input', updatePreview);

  // Initial calculation
  updatePreview();

  container.querySelector('#btnNext').addEventListener('click', onNext);
  container.querySelector('#btnBack').addEventListener('click', onBack);
}

export const narrationText = "Now for the numbers that keep owners up at night. Your member value, their expected lifetime, and your monthly operating expenses. Watch the emerging picture carefully. This is where most presale plans fall apart — when projected revenue meets the reality of operating costs.";
