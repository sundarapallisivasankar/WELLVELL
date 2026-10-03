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

module.exports = { commissionRateForCompleted, calculateSettlement };
