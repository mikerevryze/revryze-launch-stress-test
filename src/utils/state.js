/**
 * Centralized state management for the prelaunch audit experience.
 * Reactive store with subscriber pattern.
 */

const initialState = {
  // User path
  userType: null, // 'franchisee' | 'franchisor'

  // Contact info (captured early)
  brandName: '',
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  linkedIn: '',

  // Opening strategy
  numOpenings: 1,
  adSpendPerOpening: 5000,

  // Lead & market assumptions
  b2bCommunityLeads: 20,
  closeRate: 15, // percentage
  populationDensity: 'medium', // 'low' | 'medium' | 'high'

  // Financial inputs
  avgMemberValue: 150,
  avgMemberLifetime: 12, // months
  monthlyOpex: 25000,

  // Navigation
  currentScreen: 0,
  totalScreens: 8,

  // Narration
  narrationEnabled: false,

  // Submission
  submitted: false,
};

let state = { ...initialState };
const subscribers = new Set();

export function getState() {
  return { ...state };
}

export function setState(updates) {
  const prev = { ...state };
  state = { ...state, ...updates };

  subscribers.forEach((fn) => {
    try {
      fn(state, prev);
    } catch (e) {
      console.error('State subscriber error:', e);
    }
  });
}

export function subscribe(fn) {
  subscribers.add(fn);
  return () => subscribers.delete(fn);
}

export function resetState() {
  state = { ...initialState };
}
