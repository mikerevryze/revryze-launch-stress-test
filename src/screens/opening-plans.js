/**
 * Screen 3: Opening Strategy
 * Emotional state: Getting specific, initial projection hints
 * Number of openings + ad spend per opening
 */

import { setState } from '../utils/state.js';
import { getAdjustedCPL, formatCurrency } from '../engine/calculations.js';

export function render(container, state, onNext, onBack) {
  const contextLabel = state.userType === 'franchisor'
    ? 'What do you prescribe per location?'
    : 'What are you planning per location?';

  container.innerHTML = `
    <div class="screen screen-opening" data-screen="opening">
      <div class="screen-inner">
        <div class="screen-header fade-in">
          <span class="screen-step">02</span>
          <span class="screen-step-label">Opening Strategy</span>
        </div>

        <h2 class="screen-title slide-up">
          ${contextLabel}
        </h2>

        <p class="screen-subtitle slide-up delay-1">
          ${state.userType === 'franchisor'
            ? 'Tell us how your franchisees are being set up to launch.'
            : 'Tell us your expansion plan for the next 12 months.'}
        </p>

        <div class="input-cards slide-up delay-2">
          <div class="input-card">
            <div class="input-card-header">
              <span class="input-card-icon">📍</span>
              <span class="input-card-title">Openings in Next 12 Months</span>
            </div>
            <div class="slider-group">
              <input
                type="range"
                class="range-slider"
                id="numOpenings"
                min="1"
                max="25"
                step="1"
                value="${state.numOpenings}"
              />
              <div class="slider-value-row">
                <span class="slider-min">1</span>
                <span class="slider-value" id="numOpeningsValue">${state.numOpenings}</span>
                <span class="slider-max">25</span>
              </div>
            </div>
            <div class="input-card-note">
              ${state.userType === 'franchisor'
                ? 'Total locations launching across your system'
                : 'Locations you plan to open or are currently pre-selling'}
            </div>
          </div>

          <div class="input-card">
            <div class="input-card-header">
              <span class="input-card-icon">💰</span>
              <span class="input-card-title">Ad Spend Per Opening</span>
            </div>
            <div class="slider-group">
              <input
                type="range"
                class="range-slider"
                id="adSpend"
                min="1000"
                max="30000"
                step="500"
                value="${state.adSpendPerOpening}"
              />
              <div class="slider-value-row">
                <span class="slider-min">$1K</span>
                <span class="slider-value" id="adSpendValue">${formatCurrency(state.adSpendPerOpening)}</span>
                <span class="slider-max">$30K</span>
              </div>
            </div>
            <div class="input-card-note">
              Total presale advertising budget per location
            </div>
          </div>
        </div>

        <div class="projection-hint slide-up delay-3" id="projectionHint">
          <div class="hint-label">Quick Look</div>
          <div class="hint-grid">
            <div class="hint-item">
              <span class="hint-number" id="hintTotalBudget">${formatCurrency(state.adSpendPerOpening * state.numOpenings)}</span>
              <span class="hint-label-sm">Total Ad Budget</span>
            </div>
            <div class="hint-item">
              <span class="hint-number" id="hintEstCPL">~${formatCurrency(getAdjustedCPL(state.populationDensity, state.adSpendPerOpening))}</span>
              <span class="hint-label-sm">Est. CPL</span>
            </div>
            <div class="hint-item">
              <span class="hint-number" id="hintEstLeads">~${Math.floor(state.adSpendPerOpening / getAdjustedCPL(state.populationDensity, state.adSpendPerOpening))}</span>
              <span class="hint-label-sm">Ad Leads / Location</span>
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

  const numOpeningsSlider = container.querySelector('#numOpenings');
  const adSpendSlider = container.querySelector('#adSpend');

  function updateHints() {
    const numOpenings = parseInt(numOpeningsSlider.value);
    const adSpend = parseInt(adSpendSlider.value);
    const cpl = getAdjustedCPL(state.populationDensity, adSpend);

    container.querySelector('#numOpeningsValue').textContent = numOpenings;
    container.querySelector('#adSpendValue').textContent = formatCurrency(adSpend);
    container.querySelector('#hintTotalBudget').textContent = formatCurrency(adSpend * numOpenings);
    container.querySelector('#hintEstCPL').textContent = '~' + formatCurrency(cpl);
    container.querySelector('#hintEstLeads').textContent = '~' + Math.floor(adSpend / cpl);

    setState({ numOpenings, adSpendPerOpening: adSpend });
  }

  numOpeningsSlider.addEventListener('input', updateHints);
  adSpendSlider.addEventListener('input', updateHints);

  container.querySelector('#btnNext').addEventListener('click', onNext);
  container.querySelector('#btnBack').addEventListener('click', onBack);
}

export const narrationText = "Now let's define your opening strategy. How many locations are you launching in the next twelve months, and what's the ad budget per opening? These numbers directly determine your lead volume and cost per acquisition.";
