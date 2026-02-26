/**
 * Revryze Prelaunch Revenue Audit
 * Main Application Controller
 *
 * Manages screen flow, navigation, narration toggle, and progress bar.
 */

import './styles/base.css';
import './styles/components.css';
import './styles/screens.css';
import './styles/animations.css';

import { getState, setState, subscribe } from './utils/state.js';
import { transitionScreen, enterScreen } from './utils/animations.js';
import { toggleNarration, speakNarration, isNarrationEnabled, stopNarration } from './services/narration.js';
import { sendPartialCapture } from './services/webhook.js';

// Screen modules
import * as welcomeScreen from './screens/welcome.js';
import * as brandScreen from './screens/brand-info.js';
import * as openingScreen from './screens/opening-plans.js';
import * as leadScreen from './screens/lead-assumptions.js';
import * as financialScreen from './screens/financial-inputs.js';
import * as dashboardScreen from './screens/revenue-dashboard.js';
import * as systemScreen from './screens/revryze-system.js';
import * as finalScreen from './screens/final.js';

const screens = [
  welcomeScreen,   // 0: Welcome + path selection
  brandScreen,     // 1: Brand & contact info
  openingScreen,   // 2: Opening strategy
  leadScreen,      // 3: Lead assumptions
  financialScreen, // 4: Financial inputs
  dashboardScreen, // 5: Revenue dashboard
  systemScreen,    // 6: Proven system
  finalScreen,     // 7: Final CTA
];

const TOTAL_SCREENS = screens.length;

const container = document.getElementById('screen-container');
const progressBar = document.getElementById('progress-bar');
const narrationToggle = document.getElementById('narration-toggle');

let isTransitioning = false;

/**
 * Initialize the application
 */
function init() {
  setState({ totalScreens: TOTAL_SCREENS });
  setupNarrationToggle();
  setupProgressBar();
  setupPartialCapture();
  renderCurrentScreen();
}

/**
 * Render the current screen
 */
function renderCurrentScreen() {
  const state = getState();
  const screenIndex = state.currentScreen;
  const screen = screens[screenIndex];

  if (!screen) return;

  // Render screen content
  if (screenIndex === 0) {
    screen.render(container, state, goNext);
  } else if (screenIndex === TOTAL_SCREENS - 1) {
    screen.render(container, state, goBack);
  } else {
    screen.render(container, state, goNext, goBack);
  }

  enterScreen(container);
  updateProgressBar(screenIndex);

  // Trigger narration if enabled
  if (isNarrationEnabled() && screen.narrationText) {
    setTimeout(() => speakNarration(screen.narrationText), 800);
  }
}

/**
 * Navigate to next screen
 */
async function goNext() {
  if (isTransitioning) return;
  const state = getState();
  if (state.currentScreen >= TOTAL_SCREENS - 1) return;

  isTransitioning = true;
  stopNarration();

  await transitionScreen(container, 'forward');
  setState({ currentScreen: state.currentScreen + 1 });
  renderCurrentScreen();

  isTransitioning = false;
}

/**
 * Navigate to previous screen
 */
async function goBack() {
  if (isTransitioning) return;
  const state = getState();
  if (state.currentScreen <= 0) return;

  isTransitioning = true;
  stopNarration();

  await transitionScreen(container, 'backward');
  setState({ currentScreen: state.currentScreen - 1 });
  renderCurrentScreen();

  isTransitioning = false;
}

/**
 * Setup narration toggle button
 */
function setupNarrationToggle() {
  narrationToggle.addEventListener('click', () => {
    const enabled = toggleNarration();
    narrationToggle.classList.toggle('active', enabled);
    setState({ narrationEnabled: enabled });

    // If just enabled, speak current screen
    if (enabled) {
      const state = getState();
      const screen = screens[state.currentScreen];
      if (screen && screen.narrationText) {
        speakNarration(screen.narrationText);
      }
    }
  });
}

/**
 * Setup progress bar
 */
function setupProgressBar() {
  const stepsContainer = progressBar.querySelector('.progress-steps');
  for (let i = 0; i < TOTAL_SCREENS; i++) {
    const step = document.createElement('div');
    step.className = 'progress-step';
    step.dataset.step = i;
    stepsContainer.appendChild(step);
  }
}

/**
 * Update progress bar
 */
function updateProgressBar(screenIndex) {
  const fill = progressBar.querySelector('.progress-fill');
  const percent = ((screenIndex + 1) / TOTAL_SCREENS) * 100;
  fill.style.width = `${percent}%`;

  // Update step indicators
  progressBar.querySelectorAll('.progress-step').forEach((step, i) => {
    step.classList.toggle('active', i <= screenIndex);
    step.classList.toggle('current', i === screenIndex);
  });

  // Hide progress bar on welcome screen
  progressBar.classList.toggle('hidden', screenIndex === 0);
}

/**
 * Send partial capture when user leaves without completing
 */
function setupPartialCapture() {
  // Capture on page unload
  window.addEventListener('beforeunload', () => {
    const state = getState();
    if (!state.submitted && (state.email || state.phone || state.brandName)) {
      sendPartialCapture(state);
    }
  });

  // Also capture on visibility change (mobile tab switch)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      const state = getState();
      if (!state.submitted && state.currentScreen >= 2 && (state.email || state.phone || state.brandName)) {
        sendPartialCapture(state);
      }
    }
  });
}

// Keyboard navigation
document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' || e.key === 'Enter') {
    const state = getState();
    // Don't navigate with Enter if user is typing in an input
    if (e.key === 'Enter' && e.target.tagName === 'INPUT') return;
    if (state.currentScreen > 0 && state.currentScreen < TOTAL_SCREENS - 1) {
      goNext();
    }
  }
  if (e.key === 'ArrowLeft') {
    goBack();
  }
});

// Boot
init();
