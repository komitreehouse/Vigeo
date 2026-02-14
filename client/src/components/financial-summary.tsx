import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AreaChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  Shield, AlertTriangle, PieChart,
  Wallet, Building2, CreditCard, Landmark, BarChart3,
  Link2, MessageCircle, Info, TrendingUp,
} from "lucide-react";
import type { FinancialResult, User } from "@shared/schema";
import type { FinancialEngineOutput } from "@shared/schema";

interface Props {
  data: FinancialResult;
  user: User;
  onAskCoach?: (topic: string) => void;
}

const connectedAccounts = [
  { name: "401(k) Retirement", provider: "Fidelity", balance: 12450, type: "retirement", icon: Landmark, change: "+2.4%" },
  { name: "Roth IRA", provider: "Vanguard", balance: 8200, type: "retirement", icon: Landmark, change: "+1.8%" },
  { name: "Brokerage", provider: "Robinhood", balance: 3850, type: "investment", icon: BarChart3, change: "-0.5%" },
  { name: "Checking", provider: "Chase", balance: 4200, type: "checking", icon: Building2, change: "" },
  { name: "Savings", provider: "Marcus", balance: 15000, type: "savings", icon: Wallet, change: "+0.3%" },
  { name: "Credit Card", provider: "Amex", balance: -2100, type: "credit", icon: CreditCard, change: "" },
];

const allocationDetails: Record<string, { description: string; keyPoints: string[]; riskNote: string }> = {
  "Debt Payoff": {
    description: "Paying off high-interest debt is one of the most impactful financial moves you can make. Every dollar you put toward high-interest debt earns you a guaranteed 'return' equal to that interest rate.",
    keyPoints: [
      "The avalanche method targets highest-interest debt first for maximum savings",
      "The snowball method targets smallest balances first for psychological wins",
      "Consider balance transfer options for credit card debt above 15% APR",
      "Student loan refinancing may lower rates, but weigh against federal benefits",
    ],
    riskNote: "Paying off debt is a risk-free guaranteed return. At your current risk tolerance, reducing high-interest debt before increasing market exposure is especially important.",
  },
  "Emergency Fund": {
    description: "An emergency fund is your financial safety net — money set aside in a liquid, easily accessible account for unexpected expenses like medical bills, car repairs, or job loss.",
    keyPoints: [
      "Aim for 3-6 months of essential expenses in a high-yield savings account",
      "Keep this money separate from your regular checking to avoid temptation",
      "High-yield savings accounts currently offer 4-5% APY — your emergency fund can grow while staying safe",
      "Once funded, redirect this allocation toward investing",
    ],
    riskNote: "Regardless of your risk tolerance, an emergency fund should be in safe, liquid accounts. It's not about growth — it's about protection.",
  },
  "Essential Investments": {
    description: "Starting to invest, even in small amounts, builds the habit and takes advantage of compound growth over time. Low-cost index funds are a great starting point for most people.",
    keyPoints: [
      "Index funds like S&P 500 funds provide instant diversification across hundreds of companies",
      "Dollar-cost averaging (investing fixed amounts regularly) reduces timing risk",
      "Look for funds with expense ratios under 0.10%",
      "Reinvest dividends automatically for compound growth",
    ],
    riskNote: "Your risk tolerance level affects how much you should allocate between stocks and bonds. A balanced approach helps manage volatility while still capturing growth.",
  },
  "Retirement (401k/IRA)": {
    description: "Tax-advantaged retirement accounts are among the most powerful wealth-building tools available. The tax benefits and employer matches can significantly accelerate your savings.",
    keyPoints: [
      "Always contribute enough to get the full employer match — it's free money",
      "Roth IRA contributions grow tax-free, ideal for early-career when tax rates may be lower",
      "2024 contribution limits: $23,000 for 401(k), $7,000 for IRA",
      "Target date funds automatically adjust risk as you approach retirement",
    ],
    riskNote: "With decades until retirement, your risk tolerance suggests you can afford more growth-oriented investments inside retirement accounts. Time is your biggest advantage.",
  },
  "Skill Development": {
    description: "Investing in your skills and education often provides the highest ROI of any investment, especially early in your career. Increasing your earning power compounds over your entire career.",
    keyPoints: [
      "Industry certifications can lead to 10-25% salary increases",
      "Online platforms offer affordable courses in high-demand skills",
      "Consider employer tuition reimbursement programs",
      "Networking and mentorship are free but incredibly valuable career investments",
    ],
    riskNote: "Skill investment is low-risk with potentially massive returns. Regardless of your risk tolerance for financial markets, investing in yourself is almost always a smart bet.",
  },
  "Growth Investments": {
    description: "Growth investments include diversified portfolios of stocks, ETFs, and other assets aimed at long-term capital appreciation. These carry more short-term volatility but historically outperform over long periods.",
    keyPoints: [
      "A diversified portfolio of index funds is recommended for most investors",
      "Consider total market funds for the broadest possible diversification",
      "International exposure adds diversification beyond US markets",
      "Don't check your portfolio daily — long-term perspective reduces emotional decisions",
    ],
    riskNote: "Your risk tolerance directly determines the stock/bond split here. Higher tolerance means more stocks for growth potential; lower means more bonds for stability.",
  },
  "Index Fund Investing": {
    description: "Index funds track a market index (like the S&P 500) and provide broad market exposure with very low fees. They're widely considered the best approach for most individual investors.",
    keyPoints: [
      "Warren Buffett recommends low-cost S&P 500 index funds for most people",
      "Total stock market funds cover large, mid, and small companies",
      "Bond index funds provide stability and income",
      "Rebalance annually to maintain your target allocation",
    ],
    riskNote: "Index funds are available across the risk spectrum. Your risk tolerance helps determine the mix between stock index funds (higher risk/return) and bond index funds (lower risk/return).",
  },
  "Bonds & Stable Assets": {
    description: "Bonds and stable assets provide predictable income and reduce portfolio volatility. They act as a cushion during stock market downturns and help preserve capital.",
    keyPoints: [
      "Treasury bonds (I-Bonds, T-Bills) are backed by the US government",
      "Corporate bonds offer higher yields with slightly more risk",
      "Bond funds provide diversification across many individual bonds",
      "As interest rates change, existing bond values fluctuate inversely",
    ],
    riskNote: "With your current risk tolerance, bonds help balance the volatility of growth investments. A higher risk tolerance means a smaller bond allocation, and vice versa.",
  },
};

type DateRange = "ytd" | "1y" | "5y";
type Scenario = "balanced" | "debt-first" | "invest-heavy";

function generateScenarioData(
  projection: FinancialEngineOutput["projectedNetWorth"],
  scenario: Scenario,
  dateRange: DateRange,
  user: User
) {
  const base = projection[0];
  if (!base) return [];

  const startSavings = base.savings;
  const startDebt = base.debt;
  const startInvestments = base.investments;
  const startNetWorth = base.netWorth;

  const userIncome = user.income || 5000;
  const userExpenses = user.expenses || 3000;
  const disposable = Math.max(userIncome - userExpenses, 0) || 500;
  const debtRate = user.debtInterestRate > 0 ? user.debtInterestRate / 100 : 0.065;

  let debtPct: number, investPct: number, savePct: number;
  if (scenario === "debt-first") {
    debtPct = 0.6; investPct = 0.1; savePct = 0.3;
  } else if (scenario === "invest-heavy") {
    debtPct = 0.1; investPct = 0.6; savePct = 0.3;
  } else {
    debtPct = 0.3; investPct = 0.35; savePct = 0.35;
  }

  const totalPoints = dateRange === "5y" ? 6 : dateRange === "1y" ? 13 : Math.min(new Date().getMonth() + 1, 12);
  const monthsPerPoint = dateRange === "5y" ? 12 : 1;

  const data = [];
  let cash = startSavings;
  let investments = startInvestments;
  let debt = startDebt;

  for (let i = 0; i < totalPoints; i++) {
    const period = i * monthsPerPoint;
    const label = dateRange === "5y" ? `Year ${i}` : `Month ${period}`;

    data.push({
      period: i,
      label,
      cash: Math.round(cash),
      investments: Math.round(investments),
      debt: Math.round(debt),
      netWorth: Math.round(cash + investments - debt),
    });

    for (let m = 0; m < monthsPerPoint; m++) {
      const toDebt = debt > 0 ? disposable * debtPct : 0;
      const toInvest = disposable * investPct + (debt <= 0 ? disposable * debtPct * 0.5 : 0);
      const toSave = disposable * savePct + (debt <= 0 ? disposable * debtPct * 0.5 : 0);

      cash += toSave;
      cash *= 1 + 0.04 / 12;
      investments += toInvest;
      investments *= 1 + 0.07 / 12;

      if (debt > 0) {
        debt += debt * (debtRate / 12);
        debt = Math.max(0, debt - toDebt);
      }
    }
  }

  return data;
}

const chartLineOptions = [
  { key: "netWorth", label: "Net Worth", color: "hsl(var(--chart-1))" },
  { key: "cash", label: "Cash / Savings", color: "hsl(var(--chart-5))" },
  { key: "investments", label: "Investments", color: "hsl(var(--chart-2))" },
  { key: "debt", label: "Remaining Debt", color: "hsl(var(--chart-4))" },
];

export default function FinancialSummary({ data, user, onAskCoach }: Props) {
  const projection = data.projectedNetWorth as FinancialEngineOutput["projectedNetWorth"];
  const allocation = data.modelAllocation as FinancialEngineOutput["modelAllocation"];
  const [dateRange, setDateRange] = useState<DateRange>("5y");
  const [scenario, setScenario] = useState<Scenario>("balanced");
  const [visibleLines, setVisibleLines] = useState<Set<string>>(new Set(["netWorth", "cash", "investments", "debt"]));
  const [selectedAllocation, setSelectedAllocation] = useState<string | null>(null);

  const isEmergencyOk = data.emergencyFundStatus.toLowerCase().includes("funded");
  const isDebtHigh = data.debtPriority.toLowerCase().includes("high");

  const chartData = generateScenarioData(projection, scenario, dateRange, user);

  const toggleLine = (key: string) => {
    setVisibleLines((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const allocationColors = [
    "hsl(var(--chart-1))",
    "hsl(var(--chart-2))",
    "hsl(var(--chart-3))",
    "hsl(var(--chart-4))",
    "hsl(var(--chart-5))",
  ];

  const totalAccountBalance = connectedAccounts.reduce((sum, a) => sum + a.balance, 0);

  return (
    <div className="space-y-6" data-testid="section-financial">
      <div>
        <h2 className="text-xl font-semibold text-foreground">Financial Summary</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Your personalized financial capital allocation overview
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="gradient-border-glow">
          <CardContent className="pt-5 pb-4">
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-lg ${isEmergencyOk ? "bg-chart-5/10" : "bg-destructive/10"}`}>
                <Shield className={`w-5 h-5 ${isEmergencyOk ? "text-chart-5" : "text-destructive"}`} />
              </div>
              <div className="min-w-0">
                <p className="text-sm text-muted-foreground">Emergency Fund</p>
                <p className="text-sm font-medium mt-0.5" data-testid="text-emergency-status">
                  {data.emergencyFundStatus}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="gradient-border-glow">
          <CardContent className="pt-5 pb-4">
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-lg ${isDebtHigh ? "bg-destructive/10" : "bg-chart-5/10"}`}>
                <AlertTriangle className={`w-5 h-5 ${isDebtHigh ? "text-destructive" : "text-chart-5"}`} />
              </div>
              <div className="min-w-0">
                <p className="text-sm text-muted-foreground">Debt Strategy</p>
                <p className="text-sm font-medium mt-0.5" data-testid="text-debt-priority">
                  {data.debtPriority}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="gradient-border-glow">
          <CardContent className="pt-5 pb-4">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <PieChart className="w-5 h-5 text-primary" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm text-muted-foreground">Savings + Investment Allocation</p>
                <div className="mt-1.5 space-y-1" data-testid="text-allocation-recommendation">
                  {allocation.slice(0, 3).map((item, i) => (
                    <div key={item.category} className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: allocationColors[i] }} />
                        <span className="text-xs truncate">{item.category}</span>
                      </div>
                      <span className="text-xs font-semibold flex-shrink-0">{item.percentage}%</span>
                    </div>
                  ))}
                  {allocation.length > 3 && (
                    <p className="text-xs text-muted-foreground">+{allocation.length - 3} more below</p>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="gradient-border">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Link2 className="w-4 h-4" />
              Connected Accounts
            </CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" data-testid="text-total-balance">
                Total: ${totalAccountBalance.toLocaleString()}
              </Badge>
              <Badge variant="secondary">Demo Data</Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3" data-testid="section-connected-accounts">
            {connectedAccounts.map((account) => (
              <div
                key={account.name}
                className="flex items-center gap-3 p-3 rounded-lg bg-background/50 border border-border/50"
                data-testid={`account-${account.type}`}
              >
                <div className="p-1.5 rounded-md bg-primary/10 flex-shrink-0">
                  <account.icon className="w-4 h-4 text-primary" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">{account.name}</p>
                  <p className="text-xs text-muted-foreground">{account.provider}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className={`text-sm font-semibold ${account.balance < 0 ? "text-destructive" : ""}`}>
                    {account.balance < 0 ? "-" : ""}${Math.abs(account.balance).toLocaleString()}
                  </p>
                  {account.change && (
                    <p className={`text-xs ${account.change.startsWith("+") ? "text-chart-5" : "text-destructive"}`}>
                      {account.change}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-3 text-center">
            Connect your accounts to see real balances and track net worth automatically
          </p>
        </CardContent>
      </Card>

      <Card className="gradient-border">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Simulation Chart
            </CardTitle>
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex rounded-lg border border-border overflow-hidden" data-testid="scenario-toggle">
                {([
                  { key: "debt-first" as Scenario, label: "Debt-First" },
                  { key: "balanced" as Scenario, label: "Balanced" },
                  { key: "invest-heavy" as Scenario, label: "Invest-Heavy" },
                ] as const).map((s) => (
                  <button
                    key={s.key}
                    onClick={() => setScenario(s.key)}
                    className={`px-3 py-1 text-xs font-medium transition-colors ${
                      scenario === s.key
                        ? "bg-primary text-primary-foreground"
                        : "bg-background text-muted-foreground hover:bg-muted"
                    }`}
                    data-testid={`scenario-${s.key}`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <Select value={dateRange} onValueChange={(v) => setDateRange(v as DateRange)}>
                <SelectTrigger className="w-[130px] h-8 text-xs" data-testid="select-date-range">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ytd">Year to Date</SelectItem>
                  <SelectItem value="1y">1-Year</SelectItem>
                  <SelectItem value="5y">5-Year</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2 mb-4" data-testid="chart-filters">
            {chartLineOptions.map((opt) => (
              <Button
                key={opt.key}
                variant={visibleLines.has(opt.key) ? "default" : "secondary"}
                size="sm"
                className="text-xs h-7 gap-1.5"
                onClick={() => toggleLine(opt.key)}
                data-testid={`filter-${opt.key}`}
              >
                <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: opt.color }} />
                {opt.label}
              </Button>
            ))}
          </div>

          <div className="h-72" data-testid="chart-projection">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                <defs>
                  <linearGradient id="colorNetWorth" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorCash" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--chart-5))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--chart-5))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis
                  dataKey="label"
                  className="text-xs"
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
                />
                <YAxis
                  tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                  className="text-xs"
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
                />
                <Tooltip
                  formatter={(value: number, name: string) => [`$${value.toLocaleString(undefined, { maximumFractionDigits: 0 })}`, name]}
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                {visibleLines.has("netWorth") && (
                  <Area type="monotone" dataKey="netWorth" name="Net Worth" stroke="hsl(var(--chart-1))" fillOpacity={1} fill="url(#colorNetWorth)" strokeWidth={2} />
                )}
                {visibleLines.has("cash") && (
                  <Area type="monotone" dataKey="cash" name="Cash / Savings" stroke="hsl(var(--chart-5))" fillOpacity={1} fill="url(#colorCash)" strokeWidth={2} />
                )}
                {visibleLines.has("investments") && (
                  <Line type="monotone" dataKey="investments" name="Investments" stroke="hsl(var(--chart-2))" strokeWidth={2} dot={false} />
                )}
                {visibleLines.has("debt") && (
                  <Line type="monotone" dataKey="debt" name="Remaining Debt" stroke="hsl(var(--chart-4))" strokeWidth={2} strokeDasharray="5 5" dot={false} />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <p className="text-xs text-muted-foreground mt-2 text-center">
            Simulated scenarios based on a balanced growth model. Actual results will vary.
          </p>
        </CardContent>
      </Card>

      <Card className="gradient-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <PieChart className="w-4 h-4" />
            Suggested Allocation Framework
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-xs text-muted-foreground mb-4">
            Click any category to learn more. This is a general educational framework, not personalized financial advice.
          </p>
          <div className="space-y-3" data-testid="section-allocation">
            {allocation.map((item, i) => (
              <button
                key={item.category}
                className="w-full text-left space-y-1.5 p-3 rounded-lg hover:bg-background/80 transition-colors cursor-pointer border border-transparent hover:border-border/50"
                onClick={() => setSelectedAllocation(item.category)}
                data-testid={`allocation-${item.category.replace(/\s+/g, "-").toLowerCase()}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div
                      className="w-3 h-3 rounded-sm flex-shrink-0"
                      style={{ backgroundColor: allocationColors[i % allocationColors.length] }}
                    />
                    <span className="text-sm font-medium truncate">{item.category}</span>
                    <Info className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                  </div>
                  <Badge variant="secondary">{item.percentage}%</Badge>
                </div>
                <Progress value={item.percentage} className="h-2" />
                <p className="text-xs text-muted-foreground">{item.description}</p>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Dialog open={!!selectedAllocation} onOpenChange={(open) => !open && setSelectedAllocation(null)}>
        <DialogContent className="max-w-lg" data-testid="dialog-allocation-detail">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedAllocation}
            </DialogTitle>
          </DialogHeader>
          {selectedAllocation && allocationDetails[selectedAllocation] ? (
            <div className="space-y-4">
              <p className="text-sm text-foreground leading-relaxed">
                {allocationDetails[selectedAllocation].description}
              </p>
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Key Points</p>
                <ul className="space-y-1.5">
                  {allocationDetails[selectedAllocation].keyPoints.map((point, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
                <p className="text-xs font-medium text-primary mb-1">About Your Risk Tolerance ({user.riskTolerance}/10)</p>
                <p className="text-xs text-muted-foreground">
                  {allocationDetails[selectedAllocation].riskNote}
                </p>
              </div>
              {onAskCoach && (
                <Button
                  onClick={() => { onAskCoach(selectedAllocation!); setSelectedAllocation(null); }}
                  className="w-full gap-2"
                  data-testid="button-ask-coach"
                >
                  <MessageCircle className="w-4 h-4" />
                  Ask Capital Coach for More Info
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-foreground leading-relaxed">
                This allocation category helps you build a balanced financial portfolio. Click "Ask Capital Coach" below to learn more.
              </p>
              {onAskCoach && selectedAllocation && (
                <Button
                  onClick={() => { onAskCoach(selectedAllocation); setSelectedAllocation(null); }}
                  className="w-full gap-2"
                  data-testid="button-ask-coach"
                >
                  <MessageCircle className="w-4 h-4" />
                  Ask Capital Coach for More Info
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
