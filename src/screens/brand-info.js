/**
 * Screen 2: Brand & Contact Info
 * Emotional state: Professional rapport
 * Organic data capture — framed as "configuring the audit"
 */

import { setState, getState } from '../utils/state.js';

export function render(container, state, onNext, onBack) {
  const pathLabel = state.userType === 'franchisor'
    ? 'your franchise brand'
    : 'your operation';

  container.innerHTML = `
    <div class="screen screen-brand" data-screen="brand">
      <div class="screen-inner">
        <div class="screen-header fade-in">
          <span class="screen-step">01</span>
          <span class="screen-step-label">Configure Your Audit</span>
        </div>

        <h2 class="screen-title slide-up">
          Let's build this audit around<br/>
          <span class="text-gradient">${pathLabel}.</span>
        </h2>

        <p class="screen-subtitle slide-up delay-1">
          We tailor projections to your specific brand and market.
          This isn't a generic calculator.
        </p>

        <div class="form-grid slide-up delay-2">
          <div class="form-group form-group-full">
            <label class="form-label">Franchise Brand Name</label>
            <input
              type="text"
              class="form-input form-input-large"
              id="brandName"
              placeholder="e.g. F45 Training, Orangetheory, Club Pilates"
              value="${state.brandName}"
              autocomplete="organization"
            />
          </div>

          <div class="form-group">
            <label class="form-label">First Name</label>
            <input
              type="text"
              class="form-input"
              id="firstName"
              placeholder="First name"
              value="${state.firstName}"
              autocomplete="given-name"
            />
          </div>

          <div class="form-group">
            <label class="form-label">Last Name</label>
            <input
              type="text"
              class="form-input"
              id="lastName"
              placeholder="Last name"
              value="${state.lastName}"
              autocomplete="family-name"
            />
          </div>

          <div class="form-group">
            <label class="form-label">Email</label>
            <input
              type="email"
              class="form-input"
              id="email"
              placeholder="you@company.com"
              value="${state.email}"
              autocomplete="email"
            />
          </div>

          <div class="form-group">
            <label class="form-label">Phone</label>
            <input
              type="tel"
              class="form-input"
              id="phone"
              placeholder="(555) 000-0000"
              value="${state.phone}"
              autocomplete="tel"
            />
          </div>

          <div class="form-group form-group-full">
            <label class="form-label">LinkedIn Profile <span class="optional-tag">Optional</span></label>
            <input
              type="url"
              class="form-input"
              id="linkedIn"
              placeholder="linkedin.com/in/yourprofile"
              value="${state.linkedIn}"
              autocomplete="url"
            />
          </div>
        </div>

        <div class="nav-row slide-up delay-3">
          <button class="btn-back" id="btnBack">&larr; Back</button>
          <button class="btn-next" id="btnNext">
            Begin Analysis &rarr;
          </button>
        </div>

        <p class="form-note slide-up delay-3">
          Your information is used solely to personalize this audit.
        </p>
      </div>
    </div>
  `;

  // Bind inputs to state
  const inputs = ['brandName', 'firstName', 'lastName', 'email', 'phone', 'linkedIn'];
  inputs.forEach((field) => {
    const el = container.querySelector(`#${field}`);
    if (el) {
      el.addEventListener('input', () => {
        setState({ [field]: el.value });
      });
      // Also save on blur for partial captures
      el.addEventListener('blur', () => {
        setState({ [field]: el.value });
      });
    }
  });

  container.querySelector('#btnNext').addEventListener('click', () => {
    // Save all fields before proceeding
    const current = {};
    inputs.forEach((field) => {
      const el = container.querySelector(`#${field}`);
      if (el) current[field] = el.value;
    });
    setState(current);
    onNext();
  });

  container.querySelector('#btnBack').addEventListener('click', onBack);
}

export const narrationText = "Let's configure this audit for your specific brand. Enter your details so we can tailor the projections to your market and operation. This information personalizes your audit — it's not a generic calculator.";
