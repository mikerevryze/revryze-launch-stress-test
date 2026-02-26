/**
 * Screen 8: Your Next Move — Final CTA
 * Emotional state: Urgency to fix it now
 * Two options, no hard sell
 */

import { getState, setState } from '../utils/state.js';
import { calculateAll, formatCurrency } from '../engine/calculations.js';
import { submitToWebhook } from '../services/webhook.js';

export function render(container, state, onBack) {
  const c = calculateAll(state);

  container.innerHTML = `
    <div class="screen screen-final" data-screen="final">
      <div class="screen-inner">
        <div class="screen-header fade-in">
          <span class="screen-step">07</span>
          <span class="screen-step-label">Your Next Move</span>
        </div>

        <h2 class="screen-title slide-up">
          You now see the gap.<br/>
          <span class="text-gradient">The question is what you do next.</span>
        </h2>

        <p class="screen-subtitle slide-up delay-1">
          Every week you delay presale execution, you lose founding members.
          Every lost member compounds across their lifetime value.
          ${c.revenueLeftOnTable > 0
            ? `For you, that's ${formatCurrency(c.revenueLeftOnTable)} per location.`
            : ''}
        </p>

        <div class="options-container slide-up delay-2">
          <div class="option-card option-card-internal">
            <div class="option-number">Option 1</div>
            <h3 class="option-title">Execute Internally</h3>
            <div class="option-desc">
              <p>Take the insights from this audit and build your own presale execution plan.</p>
              <ul class="option-list">
                <li>Hire and train a presale team</li>
                <li>Build lead conversion workflows</li>
                <li>Develop community engagement strategy</li>
                <li>Create B2B partnership pipeline</li>
                <li>Manage daily execution across openings</li>
              </ul>
            </div>
            <div class="option-reality">
              This works if you have the team, the playbook, and the time.
            </div>
          </div>

          <div class="option-card option-card-revryze">
            <div class="option-badge">Most Chosen</div>
            <div class="option-number">Option 2</div>
            <h3 class="option-title">Install a Proven Presale Execution System</h3>
            <div class="option-desc">
              <p>Plug in the system that averages 172+ founding members per location.</p>
              <ul class="option-list option-list-check">
                <li>Battle-tested across hundreds of openings</li>
                <li>$50K+ average front-end revenue</li>
                <li>Full execution — not just leads</li>
                <li>Owners opening breakeven or positive</li>
                <li>Dedicated presale team deployed to your market</li>
              </ul>
            </div>
            <div class="option-stats">
              <span class="option-stat">172+ avg members</span>
              <span class="option-stat">$50K+ front-end</span>
              <span class="option-stat">Breakeven at open</span>
            </div>
          </div>
        </div>

        <div class="cta-section slide-up delay-3">
          <a href="https://calendly.com/revryze/prelaunch-consultation"
             target="_blank"
             rel="noopener noreferrer"
             class="cta-button"
             id="ctaButton">
            Book Your Free Prelaunch Consultation
          </a>
          <p class="cta-note">
            30-minute strategy session. No obligation. We'll walk through your specific audit results.
          </p>
        </div>

        <div class="submit-section slide-up delay-4" id="submitSection">
          <button class="btn-submit" id="btnSubmit">
            Submit Audit & Receive Full Report
          </button>
          <p class="submit-note">
            We'll compile your complete revenue audit with brand research and email it to you.
          </p>
        </div>

        <div class="submission-status" id="submissionStatus" style="display: none;">
          <div class="status-icon">✓</div>
          <div class="status-message">
            Audit submitted successfully. Your full report will be delivered to
            <strong id="submittedEmail"></strong>.
          </div>
        </div>

        <div class="nav-row slide-up delay-4">
          <button class="btn-back" id="btnBack">&larr; Back to Audit</button>
        </div>

        <div class="final-footer slide-up delay-4">
          <div class="footer-line">Presale is survival economics.</div>
          <div class="footer-brand">REVRYZE</div>
        </div>
      </div>
    </div>
  `;

  container.querySelector('#btnBack').addEventListener('click', onBack);

  const submitBtn = container.querySelector('#btnSubmit');
  const submissionStatus = container.querySelector('#submissionStatus');
  const submitSection = container.querySelector('#submitSection');

  submitBtn.addEventListener('click', async () => {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';

    try {
      await submitToWebhook(getState());
      setState({ submitted: true });

      submitSection.style.display = 'none';
      submissionStatus.style.display = 'flex';
      container.querySelector('#submittedEmail').textContent = state.email || 'your email';
    } catch (err) {
      console.error('Submission failed:', err);
      submitBtn.disabled = false;
      submitBtn.textContent = 'Retry Submission';
    }
  });

  // Also submit on CTA click
  const ctaButton = container.querySelector('#ctaButton');
  ctaButton.addEventListener('click', () => {
    if (!state.submitted) {
      submitToWebhook(getState()).catch(console.error);
      setState({ submitted: true });
    }
  });
}

export const narrationText = "You now see the gap. The question is what you do next. You have two options. Execute internally — if you have the team, the playbook, and the time. Or install a proven presale execution system that averages over one hundred seventy founding members per location. Every week you delay, you lose founding members. And every lost member compounds across their lifetime value.";
