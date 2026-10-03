const test = require('node:test');
const assert = require('node:assert/strict');
const { commissionRateForCompleted, calculateSettlement } = require('../utils/finance');

test('commission tiers change after five and ten completed referrals', () => {
  assert.equal(commissionRateForCompleted(0), 5);
  assert.equal(commissionRateForCompleted(4), 5);
  assert.equal(commissionRateForCompleted(5), 7);
  assert.equal(commissionRateForCompleted(9), 7);
  assert.equal(commissionRateForCompleted(10), 10);
  assert.equal(commissionRateForCompleted(500), 10);
});

test('settlement deducts direct and developer costs before commission', () => {
  assert.deepEqual(calculateSettlement({ revenue: 20000, projectCosts: 14000, developerCost: 3000, completedCount: 0, hasEmployee: true }), {
    distributableAmount: 6000, developerCost: 3000, netProfit: 3000, rate: 5, commissionAmount: 150, retainedProfit: 2850,
  });
});

test('independent referrals credit all net profit and no commission', () => {
  assert.deepEqual(calculateSettlement({ revenue: 15000, projectCosts: 7000, developerCost: 3000, completedCount: 20, hasEmployee: false }), {
    distributableAmount: 8000, developerCost: 3000, netProfit: 5000, rate: 0, commissionAmount: 0, retainedProfit: 5000,
  });
});

test('settlement preserves paise precision', () => {
  assert.deepEqual(calculateSettlement({ revenue: 1000.55, projectCosts: 200.11, developerCost: 100.22, completedCount: 5, hasEmployee: true }), {
    distributableAmount: 800.44, developerCost: 100.22, netProfit: 700.22, rate: 7, commissionAmount: 49.02, retainedProfit: 651.2,
  });
});

test('developer cost defaults to half of the amount remaining after direct costs', () => {
  assert.deepEqual(calculateSettlement({ revenue: 20000, projectCosts: 14000, completedCount: 0, hasEmployee: true }), {
    distributableAmount: 6000, developerCost: 3000, netProfit: 3000, rate: 5, commissionAmount: 150, retainedProfit: 2850,
  });
});

test('settlement rejects invalid financial inputs', () => {
  assert.throws(() => calculateSettlement({ revenue: 0, projectCosts: 0, developerCost: 0, completedCount: 0, hasEmployee: true }), /greater than zero/);
  assert.throws(() => calculateSettlement({ revenue: 100, projectCosts: 80, developerCost: 30, completedCount: 0, hasEmployee: true }), /cannot exceed/);
  assert.throws(() => calculateSettlement({ revenue: 100, projectCosts: -1, developerCost: 0, completedCount: 0, hasEmployee: true }), /cannot be negative/);
  assert.throws(() => calculateSettlement({ revenue: 'oops', projectCosts: 0, developerCost: 0, completedCount: 0, hasEmployee: true }), /valid numbers/);
});
