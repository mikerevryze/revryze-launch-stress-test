/**
 * n8n Webhook Integration Service
 *
 * Sends full user input payload to n8n for backend automation:
 * - Brand research
 * - Prospect research
 * - PDF generation
 * - Email delivery
 * - Google Sheet append
 */

import { calculateAll } from '../engine/calculations.js';

// Configure your n8n webhook URL here
const WEBHOOK_URL = import.meta.env.VITE_N8N_WEBHOOK_URL || 'https://your-n8n-instance.com/webhook/prelaunch-audit';

export async function submitToWebhook(state) {
  const calculations = calculateAll(state);

  const payload = {
    // Submission metadata
    submittedAt: new Date().toISOString(),
    source: 'prelaunch-revenue-audit',
    version: '1.0',

    // User type
    userType: state.userType,
    userTypeLabel: state.userType === 'franchisor' ? 'Franchisor' : 'Franchisee (5+ Units)',

    // Contact information
    contact: {
      brandName: state.brandName,
      firstName: state.firstName,
      lastName: state.lastName,
      fullName: `${state.firstName} ${state.lastName}`.trim(),
      email: state.email,
      phone: state.phone,
      linkedIn: state.linkedIn,
    },

    // Raw inputs
    inputs: {
      numOpenings: state.numOpenings,
      adSpendPerOpening: state.adSpendPerOpening,
      b2bCommunityLeads: state.b2bCommunityLeads,
      closeRate: state.closeRate,
      populationDensity: state.populationDensity,
      avgMemberValue: state.avgMemberValue,
      avgMemberLifetime: state.avgMemberLifetime,
      monthlyOpex: state.monthlyOpex,
    },

    // Calculated projections
    projections: {
      adjustedCPL: calculations.adjustedCPL,
      adLeadsPerOpening: calculations.adLeadsPerOpening,
      totalLeadsPerOpening: calculations.totalLeadsPerOpening,
      projectedFoundersPerOpening: calculations.projectedFoundersPerOpening,
      projectedOpeningMRR: calculations.projectedOpeningMRR,
      requiredMembersFor30K: calculations.requiredMembersFor30K,
      memberGap: calculations.memberGap,
      mrrGap: calculations.mrrGap,
      cac: calculations.cac,
      ltv: calculations.ltv,
      ltvCacRatio: calculations.ltvCacRatio,
      opexCoveragePercent: calculations.opexCoveragePercent,
      opexCovered: calculations.opexCovered,
      survivalScore: calculations.survivalScore.label,
      failureProbability: calculations.failureProbability,
      revenueLeftOnTable: calculations.revenueLeftOnTable,
      frontEndRevenueGap: calculations.frontEndRevenueGap,
    },

    // Multi-unit (if applicable)
    multiUnit: state.numOpenings > 1 ? {
      totalProjectedFounders: calculations.totalProjectedFounders,
      totalProjectedMRR: calculations.totalProjectedMRR,
      totalRevenueLeftOnTable: calculations.totalRevenueLeftOnTable,
      totalAdSpend: calculations.totalAdSpend,
    } : null,
  };

  try {
    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Webhook returned ${response.status}`);
    }

    return { success: true };
  } catch (error) {
    console.error('Webhook submission error:', error);
    // Store locally as fallback
    try {
      const stored = JSON.parse(localStorage.getItem('pendingSubmissions') || '[]');
      stored.push(payload);
      localStorage.setItem('pendingSubmissions', JSON.stringify(stored));
    } catch (e) {
      // localStorage not available
    }
    throw error;
  }
}

/**
 * Send partial data capture (for users who don't complete the flow)
 */
export async function sendPartialCapture(state) {
  if (!state.email && !state.phone && !state.brandName) return;

  const payload = {
    submittedAt: new Date().toISOString(),
    source: 'prelaunch-revenue-audit-partial',
    partial: true,
    screenReached: state.currentScreen,
    contact: {
      brandName: state.brandName,
      firstName: state.firstName,
      lastName: state.lastName,
      email: state.email,
      phone: state.phone,
      linkedIn: state.linkedIn,
    },
    userType: state.userType,
  };

  try {
    await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch (e) {
    // Silently fail for partial captures
  }
}
