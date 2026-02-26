/**
 * Prelaunch Revenue Calculations Engine
 *
 * All financial modeling logic lives here.
 * Modular so calculations can be refined independently.
 */

const CPL_BASE = 18; // Base cost per lead

const DENSITY_MULTIPLIERS = {
  low: 1.45,
  medium: 1.0,
  high: 0.72,
};

const DENSITY_LABELS = {
  low: 'Rural / Suburban',
  medium: 'Suburban / Mid-Market',
  high: 'Urban / Metro',
};

// Revryze benchmark: 170+ founding members average
const REVRYZE_BENCHMARK_MEMBERS = 172;
const REVRYZE_AVG_FRONT_END_REVENUE = 52000;
const FAILURE_THRESHOLD = 150;
const SURVIVAL_THRESHOLD_MRR = 30000;

export function getAdjustedCPL(populationDensity, adSpendPerOpening) {
  const densityMult = DENSITY_MULTIPLIERS[populationDensity] || 1.0;
  // Higher ad spend slightly increases CPL due to audience saturation
  const spendFactor = adSpendPerOpening > 10000 ? 1 + (adSpendPerOpening - 10000) / 100000 : 1.0;
  return CPL_BASE * densityMult * spendFactor;
}

export function calculateAll(state) {
  const {
    numOpenings,
    adSpendPerOpening,
    b2bCommunityLeads,
    closeRate,
    populationDensity,
    avgMemberValue,
    avgMemberLifetime,
    monthlyOpex,
  } = state;

  const adjustedCPL = getAdjustedCPL(populationDensity, adSpendPerOpening);
  const totalAdBudget = adSpendPerOpening * numOpenings;
  const adLeadsPerOpening = Math.floor(adSpendPerOpening / adjustedCPL);
  const totalLeadsPerOpening = adLeadsPerOpening + b2bCommunityLeads;
  const closeRateDecimal = closeRate / 100;

  // Per-opening projections
  const projectedFoundersPerOpening = Math.round(totalLeadsPerOpening * closeRateDecimal);
  const projectedOpeningMRR = projectedFoundersPerOpening * avgMemberValue;
  const requiredMembersFor30K = Math.ceil(SURVIVAL_THRESHOLD_MRR / avgMemberValue);

  // Financial metrics
  const cac = projectedFoundersPerOpening > 0
    ? adSpendPerOpening / projectedFoundersPerOpening
    : Infinity;
  const ltv = avgMemberValue * avgMemberLifetime;
  const ltvCacRatio = cac > 0 && cac !== Infinity ? ltv / cac : 0;

  // Revenue gap
  const mrrGap = SURVIVAL_THRESHOLD_MRR - projectedOpeningMRR;
  const memberGap = requiredMembersFor30K - projectedFoundersPerOpening;

  // OPEX analysis
  const monthsToBreakeven = projectedOpeningMRR > 0
    ? Math.ceil(monthlyOpex / projectedOpeningMRR)
    : Infinity;
  const opexCovered = projectedOpeningMRR >= monthlyOpex;
  const opexCoveragePercent = monthlyOpex > 0
    ? Math.round((projectedOpeningMRR / monthlyOpex) * 100)
    : 0;

  // Survival metrics
  const survivalScore = getSurvivalScore(projectedFoundersPerOpening);
  const failureProbability = getFailureProbability(projectedFoundersPerOpening);

  // Revenue left on table (compared to Revryze benchmark)
  const memberDelta = REVRYZE_BENCHMARK_MEMBERS - projectedFoundersPerOpening;
  const revenueLeftOnTable = memberDelta > 0 ? memberDelta * avgMemberValue * avgMemberLifetime : 0;
  const frontEndRevenueGap = REVRYZE_AVG_FRONT_END_REVENUE - (projectedFoundersPerOpening * avgMemberValue);

  // Multi-unit impact
  const totalProjectedFounders = projectedFoundersPerOpening * numOpenings;
  const totalProjectedMRR = projectedOpeningMRR * numOpenings;
  const totalRevenueLeftOnTable = revenueLeftOnTable * numOpenings;
  const totalAdSpend = totalAdBudget;

  // Revryze comparison
  const revryzeProjectedFounders = REVRYZE_BENCHMARK_MEMBERS;
  const revryzeProjectedMRR = REVRYZE_BENCHMARK_MEMBERS * avgMemberValue;
  const revryzeRevenue = REVRYZE_AVG_FRONT_END_REVENUE;

  return {
    // CPL
    adjustedCPL: Math.round(adjustedCPL * 100) / 100,
    densityLabel: DENSITY_LABELS[populationDensity],

    // Leads
    adLeadsPerOpening,
    totalLeadsPerOpening,

    // Members
    projectedFoundersPerOpening,
    requiredMembersFor30K,
    memberGap: Math.max(0, memberGap),

    // Revenue
    projectedOpeningMRR,
    mrrGap: Math.max(0, mrrGap),

    // Financial metrics
    cac: Math.round(cac * 100) / 100,
    ltv,
    ltvCacRatio: Math.round(ltvCacRatio * 100) / 100,

    // OPEX
    monthsToBreakeven,
    opexCovered,
    opexCoveragePercent,

    // Survival
    survivalScore,
    failureProbability,
    belowFailureThreshold: projectedFoundersPerOpening < FAILURE_THRESHOLD,

    // Revenue gap
    revenueLeftOnTable,
    frontEndRevenueGap: Math.max(0, frontEndRevenueGap),
    memberDelta: Math.max(0, memberDelta),

    // Multi-unit
    totalProjectedFounders,
    totalProjectedMRR,
    totalRevenueLeftOnTable,
    totalAdSpend,
    numOpenings,

    // Revryze benchmarks
    revryzeProjectedFounders,
    revryzeProjectedMRR,
    revryzeRevenue,

    // Thresholds
    FAILURE_THRESHOLD,
    SURVIVAL_THRESHOLD_MRR,
    REVRYZE_BENCHMARK_MEMBERS,
  };
}

function getSurvivalScore(members) {
  if (members >= 170) return { level: 'healthy', label: 'Healthy Launch', color: '#00d4aa' };
  if (members >= 150) return { level: 'marginal', label: 'Marginal', color: '#ffd700' };
  if (members >= 100) return { level: 'danger', label: 'Danger Zone', color: '#ff6b35' };
  return { level: 'critical', label: 'Critical Risk', color: '#ff3366' };
}

function getFailureProbability(members) {
  if (members >= 170) return 15;
  if (members >= 150) return 45;
  if (members >= 100) return 65;
  return 82;
}

export function formatCurrency(amount) {
  if (amount >= 1000000) {
    return '$' + (amount / 1000000).toFixed(1) + 'M';
  }
  if (amount >= 1000) {
    return '$' + Math.round(amount).toLocaleString('en-US');
  }
  return '$' + Math.round(amount);
}

export function formatNumber(num) {
  return Math.round(num).toLocaleString('en-US');
}
