const commissionRateForCompleted = (completedCount) => {
  const count = Math.max(0, Number(completedCount) || 0);
  if (count >= 10) return 10;
  if (count >= 5) return 7;
  return 5;
};

const calculateSettlement = ({ revenue, projectCosts, developerCost, completedCount, hasEmployee }) => {
  const totalRevenue = Number(revenue);
  const directCosts = Number(projectCosts);
  const developer = Number(developerCost);
  if (![totalRevenue, directCosts, developer].every(Number.isFinite)) throw new Error('Revenue and costs must be valid numbers.');
  if ([totalRevenue, directCosts, developer].some((value) => value < 0)) throw new Error('Revenue and costs cannot be negative.');
  if (totalRevenue <= 0) throw new Error('Project revenue must be greater than zero before client payment is confirmed.');
  if (directCosts + developer > totalRevenue) throw new Error('Project and developer costs cannot exceed project revenue.');
  const netProfit = Math.round((totalRevenue - directCosts - developer) * 100) / 100;
  const rate = hasEmployee ? commissionRateForCompleted(completedCount) : 0;
  const commissionAmount = Math.round(netProfit * rate) / 100;
  return { netProfit, rate, commissionAmount, retainedProfit: Math.round((netProfit - commissionAmount) * 100) / 100 };
};

module.exports = { commissionRateForCompleted, calculateSettlement };
