import type { FinancialEngineOutput } from "@shared/schema";

interface FinancialInput {
  income: number;
  expenses: number;
  savings: number;
  debt: number;
  debtInterestRate: number;
  riskTolerance: number;
}

export function runFinancialEngine(input: FinancialInput): FinancialEngineOutput {
  const { income, expenses, savings, debt, debtInterestRate, riskTolerance } = input;

  const monthlyDisposable = income - expenses;
  const emergencyTarget = expenses * 3;

  const emergencyFundStatus =
    savings >= emergencyTarget
      ? `Funded - You have ${(savings / expenses).toFixed(1)} months of expenses saved ($${savings.toLocaleString()}). Your emergency fund covers the recommended 3-month minimum.`
      : `Needs attention - You have ${(savings / expenses).toFixed(1)} months of expenses saved. You need $${(emergencyTarget - savings).toLocaleString(undefined, { maximumFractionDigits: 0 })} more to reach the 3-month safety net of $${emergencyTarget.toLocaleString(undefined, { maximumFractionDigits: 0 })}.`;

  let debtPriority: string;
  if (debt <= 0) {
    debtPriority = "No debt - Great position! You can focus entirely on building wealth through savings and investments.";
  } else if (debtInterestRate > 8) {
    debtPriority = `High priority - Your ${debtInterestRate}% interest rate is above the 8% threshold. Prioritize paying off $${debt.toLocaleString()} of debt aggressively before heavy investing, as the interest cost likely exceeds potential investment returns.`;
  } else {
    debtPriority = `Manageable - Your ${debtInterestRate}% interest rate is below the 8% threshold. Continue regular payments on $${debt.toLocaleString()} while simultaneously building savings and investments.`;
  }

  const projectedNetWorth = generateProjection(input);
  const modelAllocation = generateAllocation(input);

  return {
    emergencyFundStatus,
    debtPriority,
    projectedNetWorth,
    modelAllocation,
  };
}

function generateProjection(input: FinancialInput) {
  const { income, expenses, savings, debt, debtInterestRate, riskTolerance } = input;
  const monthlyDisposable = Math.max(income - expenses, 0);

  const investmentRate = 0.07;
  const savingsRate = 0.04;

  let investPct: number;
  if (debt > 0 && debtInterestRate > 8) {
    investPct = 0.1;
  } else if (savings < expenses * 3) {
    investPct = 0.2;
  } else {
    investPct = Math.min(0.3 + (riskTolerance - 5) * 0.03, 0.6);
  }

  const debtPayPct = debt > 0 ? (debtInterestRate > 8 ? 0.5 : 0.2) : 0;
  const savingsPct = 1 - investPct - debtPayPct;

  let currentSavings = savings;
  let currentInvestments = 0;
  let currentDebt = debt;

  const projection = [
    {
      year: 0,
      netWorth: Math.round(savings - debt),
      savings: Math.round(savings),
      investments: 0,
      debt: Math.round(debt),
    },
  ];

  for (let year = 1; year <= 5; year++) {
    const annualDisposable = monthlyDisposable * 12;

    const toInvest = annualDisposable * investPct;
    const toSave = annualDisposable * Math.max(savingsPct, 0.1);
    const toDebt = annualDisposable * debtPayPct;

    currentSavings = currentSavings * (1 + savingsRate) + toSave;

    currentInvestments = currentInvestments * (1 + investmentRate) + toInvest;

    if (currentDebt > 0) {
      const interestAccrued = currentDebt * (debtInterestRate / 100);
      currentDebt = Math.max(0, currentDebt + interestAccrued - toDebt);
    }

    projection.push({
      year,
      netWorth: Math.round(currentSavings + currentInvestments - currentDebt),
      savings: Math.round(currentSavings),
      investments: Math.round(currentInvestments),
      debt: Math.round(currentDebt),
    });
  }

  return projection;
}

function generateAllocation(input: FinancialInput) {
  const { savings, expenses, debt, debtInterestRate, riskTolerance } = input;
  const needsEmergency = savings < expenses * 3;
  const highInterestDebt = debt > 0 && debtInterestRate > 8;

  const allocation: { category: string; percentage: number; description: string }[] = [];

  if (highInterestDebt) {
    allocation.push({
      category: "Debt Payoff",
      percentage: 40,
      description: "Aggressively pay down high-interest debt to stop losing money to interest charges.",
    });
    allocation.push({
      category: "Emergency Fund",
      percentage: 20,
      description: "Build a safety net even while paying off debt - unexpected expenses can derail your plan.",
    });
    allocation.push({
      category: "Essential Investments",
      percentage: 15,
      description: "Start with low-cost index funds to build the investing habit, even in small amounts.",
    });
    allocation.push({
      category: "Retirement (401k/IRA)",
      percentage: 15,
      description: "Contribute enough to get employer match if available - it's free money you shouldn't leave behind.",
    });
    allocation.push({
      category: "Skill Development",
      percentage: 10,
      description: "Invest in courses and certifications that increase your earning power.",
    });
  } else if (needsEmergency) {
    allocation.push({
      category: "Emergency Fund",
      percentage: 35,
      description: "Priority: Build your 3-month safety net before taking on investment risk.",
    });
    allocation.push({
      category: "Retirement (401k/IRA)",
      percentage: 25,
      description: "Start retirement contributions early to maximize compound growth over decades.",
    });
    allocation.push({
      category: "Index Fund Investing",
      percentage: 20,
      description: "Broad market index funds provide diversified growth with lower fees.",
    });
    if (debt > 0) {
      allocation.push({
        category: "Debt Payoff",
        percentage: 10,
        description: "Maintain regular debt payments to stay on track with your payoff timeline.",
      });
    }
    allocation.push({
      category: "Skill Development",
      percentage: debt > 0 ? 10 : 20,
      description: "Invest in yourself - skills are the highest-ROI investment for early-career professionals.",
    });
  } else {
    const stockPct = Math.min(20 + riskTolerance * 4, 55);
    const bondPct = Math.max(40 - riskTolerance * 3, 10);
    const retirementPct = 25;
    const skillPct = 100 - stockPct - bondPct - retirementPct;

    allocation.push({
      category: "Growth Investments",
      percentage: stockPct,
      description: `Diversified portfolio of index funds and ETFs matched to your risk level (${riskTolerance}/10).`,
    });
    allocation.push({
      category: "Retirement (401k/IRA)",
      percentage: retirementPct,
      description: "Maximize tax-advantaged retirement accounts for long-term wealth building.",
    });
    allocation.push({
      category: "Bonds & Stable Assets",
      percentage: bondPct,
      description: "Provide stability and income. Acts as a cushion during market downturns.",
    });
    allocation.push({
      category: "Skill Development",
      percentage: Math.max(skillPct, 5),
      description: "Continue investing in career growth for the highest long-term returns.",
    });
  }

  return allocation;
}
