/**
 * Animation utilities for screen transitions and element reveals
 */

export function transitionScreen(container, direction = 'forward') {
  return new Promise((resolve) => {
    const screen = container.querySelector('.screen');
    if (!screen) {
      resolve();
      return;
    }

    // Exit animation
    screen.classList.add(direction === 'forward' ? 'screen-exit-left' : 'screen-exit-right');

    setTimeout(() => {
      resolve();
    }, 400);
  });
}

export function enterScreen(container) {
  const screen = container.querySelector('.screen');
  if (!screen) return;

  screen.classList.add('screen-enter');
  requestAnimationFrame(() => {
    screen.classList.remove('screen-enter');
    screen.classList.add('screen-active');
  });

  // Trigger staggered animations for child elements
  const animElements = container.querySelectorAll('.fade-in, .slide-up');
  animElements.forEach((el, i) => {
    el.style.animationDelay = `${i * 0.1}s`;
  });
}

/**
 * Animate a number counting up
 */
export function animateNumber(element, targetValue, duration = 1000, prefix = '', suffix = '') {
  const startValue = 0;
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);

    // Ease out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(startValue + (targetValue - startValue) * eased);

    element.textContent = prefix + current.toLocaleString('en-US') + suffix;

    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }

  requestAnimationFrame(update);
}
