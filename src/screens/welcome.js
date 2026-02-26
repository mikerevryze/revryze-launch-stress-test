/**
 * Screen 1: Welcome — Path Selection
 * Emotional state: Calm confidence
 * User selects Franchisee (5+ units) or Franchisor
 */

import { setState } from '../utils/state.js';

export function render(container, state, onNext) {
  container.innerHTML = `
    <div class="screen screen-welcome" data-screen="welcome">
      <div class="screen-inner">
        <div class="welcome-badge fade-in">EXECUTIVE PRELAUNCH AUDIT</div>

        <h1 class="welcome-title slide-up">
          How much revenue are you<br/>
          <span class="text-gradient">leaving on the table?</span>
        </h1>

        <p class="welcome-subtitle slide-up delay-1">
          Most franchise openings hemorrhage revenue before day one.
          This audit exposes the gap between what you're planning
          and what's financially required to survive.
        </p>

        <div class="welcome-stats slide-up delay-2">
          <div class="stat-pill">
            <span class="stat-number">80%</span>
            <span class="stat-label">of studios fail to hit 150 founding members</span>
          </div>
          <div class="stat-pill">
            <span class="stat-number">$50K+</span>
            <span class="stat-label">average front-end revenue our clients generate</span>
          </div>
        </div>

        <p class="welcome-prompt slide-up delay-3">Select your role to begin the audit.</p>

        <div class="path-selection slide-up delay-3">
          <button class="path-card" data-path="franchisee">
            <div class="path-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M3 21h18M3 7v14M21 7v14M6 11h4M6 15h4M14 11h4M14 15h4M9 21v-4h6v4M12 3l9 4H3l9-4z"/>
              </svg>
            </div>
            <div class="path-title">Franchisee</div>
            <div class="path-desc">I own or am opening 5+ units.<br/>Show me what I'm actually planning.</div>
            <div class="path-arrow">&rarr;</div>
          </button>

          <button class="path-card" data-path="franchisor">
            <div class="path-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <circle cx="12" cy="12" r="10"/>
                <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
              </svg>
            </div>
            <div class="path-title">Franchisor</div>
            <div class="path-desc">I manage the brand system.<br/>Show me what we prescribe.</div>
            <div class="path-arrow">&rarr;</div>
          </button>
        </div>

        <div class="welcome-footer slide-up delay-4">
          <span class="footer-note">2 minutes. 8 screens. Uncomfortable math.</span>
        </div>
      </div>
    </div>
  `;

  container.querySelectorAll('.path-card').forEach((card) => {
    card.addEventListener('click', () => {
      const path = card.dataset.path;
      setState({ userType: path });
      card.classList.add('selected');
      setTimeout(() => onNext(), 300);
    });
  });
}

export const narrationText = "Welcome to the Revryze Prelaunch Revenue Audit. Most franchise openings hemorrhage revenue before day one. In the next two minutes, we'll expose the gap between what you're planning and what's financially required to survive. Select your role to begin.";
