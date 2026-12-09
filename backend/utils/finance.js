const round2 = (value) => Math.round((Number(value) || 0) * 100) / 100;

const CREDIT_ONLY_TYPES = new Set(['project-profit', 'project-payment', 'product-sale', 'maintenance-fee', 'direct-income']);
const DEBIT_ONLY_TYPES = new Set(['project-cost', 'developer-payout', 'commission-payout', 'product-build', 'expense', 'maintenance']);
const MANUAL_LEDGER_TYPES = new Set([
  'direct-income',
  'product-sale',
  'product-build',
  'project-cost',
  'developer-payout',
  'commission-payout',
  'expense',
  'maintenance',
  'adjustment',
]);

const resolveDirection = (type, requestedDirection) => {
  if (CREDIT_ONLY_TYPES.has(type)) return 'credit';
  if (DEBIT_ONLY_TYPES.has(type)) return 'debit';
  if (type === 'adjustment') return requestedDirection === 'credit' ? 'credit' : 'debit';
  throw new Error('Unsupported transaction type.');
};

const recalculateProjectFinancials = ({ agreedAmount, directCosts = 0, developerCost = 0, payments = [] }) => {
  const agreed = Number(agreedAmount);
  const direct = Number(directCosts);
  const developer = Number(developerCost);
  if (![agreed, direct, developer].every(Number.isFinite)) throw new Error('Project amounts must be valid numbers.');
  if ([agreed, direct, developer].some((v) => v < 0)) throw new Error('Project amounts cannot be negative.');

  const totalPaid = round2(payments.reduce((sum, p) => sum + (Number(p?.amount) || 0), 0));
  const pendingAmount = round2(Math.max(0, agreed - totalPaid));
  const paymentStatus = totalPaid <= 0 ? 'unpaid' : pendingAmount <= 0 ? 'paid' : 'partial';
  const netProfit = round2(Math.max(0, agreed - direct - developer));

  return { agreedAmount: round2(agreed), directCosts: round2(direct), developerCost: round2(developer), totalPaid, pendingAmount, paymentStatus, netProfit };
};

const commissionRateForCompleted = (completedCount) => {
  const count = Math.max(0, Number(completedCount) || 0);
  if (count >= 10) return 10;
  if (count >= 5) return 7;
  return 5;
};

const calculateSettlement = ({ revenue, projectCosts, developerCost, completedCount, hasEmployee }) => {
  const totalRevenue = Number(revenue);
  const directCosts = Number(projectCosts);
  if (![totalRevenue, directCosts].every(Number.isFinite)) throw new Error('Revenue and costs must be valid numbers.');
  if ([totalRevenue, directCosts].some((value) => value < 0)) throw new Error('Revenue and costs cannot be negative.');
  if (totalRevenue <= 0) throw new Error('Project revenue must be greater than zero before client payment is confirmed.');
  if (directCosts > totalRevenue) throw new Error('Direct project costs cannot exceed project revenue.');
  const distributableAmount = Math.round((totalRevenue - directCosts) * 100) / 100;
  const developer = developerCost === undefined || developerCost === null || developerCost === '' ? Math.round(distributableAmount * 50) / 100 : Number(developerCost);
  if (!Number.isFinite(developer)) throw new Error('Revenue and costs must be valid numbers.');
  if (developer < 0) throw new Error('Revenue and costs cannot be negative.');
  if (developer > distributableAmount) throw new Error('Developer cost cannot exceed the amount remaining after direct costs.');
  const netProfit = Math.round((distributableAmount - developer) * 100) / 100;
  const rate = hasEmployee ? commissionRateForCompleted(completedCount) : 0;
  const commissionAmount = Math.round(netProfit * rate) / 100;
  return { distributableAmount, developerCost: developer, netProfit, rate, commissionAmount, retainedProfit: Math.round((netProfit - commissionAmount) * 100) / 100 };
};

module.exports = {
  round2,
  CREDIT_ONLY_TYPES,
  DEBIT_ONLY_TYPES,
  MANUAL_LEDGER_TYPES,
  resolveDirection,
  recalculateProjectFinancials,
  commissionRateForCompleted,
  calculateSettlement,
};
