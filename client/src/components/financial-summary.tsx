import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Area,
  AreaChart,
} from "recharts";
import { Shield, AlertTriangle, TrendingUp, PieChart } from "lucide-react";
import type { FinancialResult, User } from "@shared/schema";
import type { FinancialEngineOutput } from "@shared/schema";

interface Props {
  data: FinancialResult;
  user: User;
}

export default function FinancialSummary({ data, user }: Props) {
  const projection = data.projectedNetWorth as FinancialEngineOutput["projectedNetWorth"];
  const allocation = data.modelAllocation as FinancialEngineOutput["modelAllocation"];

  const isEmergencyOk = data.emergencyFundStatus.toLowerCase().includes("funded") ||
    data.emergencyFundStatus.toLowerCase().includes("good") ||
    data.emergencyFundStatus.toLowerCase().includes("sufficient");

  const isDebtHigh = data.debtPriority.toLowerCase().includes("high") ||
    data.debtPriority.toLowerCase().includes("prioritize");

  const finalNetWorth = projection[projection.length - 1]?.netWorth ?? 0;

  const allocationColors = [
    "hsl(var(--chart-1))",
    "hsl(var(--chart-2))",
    "hsl(var(--chart-3))",
    "hsl(var(--chart-4))",
    "hsl(var(--chart-5))",
  ];

  return (
    <div className="space-y-6" data-testid="section-financial">
      <div>
        <h2 className="text-xl font-semibold text-foreground">Financial Summary</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Your personalized financial capital allocation overview
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-5 pb-4">
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-md ${isEmergencyOk ? "bg-chart-5/10" : "bg-destructive/10"}`}>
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

        <Card>
          <CardContent className="pt-5 pb-4">
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-md ${isDebtHigh ? "bg-destructive/10" : "bg-chart-5/10"}`}>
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

        <Card>
          <CardContent className="pt-5 pb-4">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-md bg-primary/10">
                <TrendingUp className="w-5 h-5 text-primary" />
              </div>
              <div className="min-w-0">
                <p className="text-sm text-muted-foreground">5-Year Projected Net Worth</p>
                <p className="text-lg font-semibold mt-0.5" data-testid="text-projected-net-worth">
                  ${finalNetWorth.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            5-Year Net Worth Projection
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-72" data-testid="chart-projection">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={projection} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                <defs>
                  <linearGradient id="colorNetWorth" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorSavings" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--chart-5))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--chart-5))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis
                  dataKey="year"
                  tickFormatter={(v) => `Year ${v}`}
                  className="text-xs"
                  tick={{ fill: "hsl(var(--muted-foreground))" }}
                />
                <YAxis
                  tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                  className="text-xs"
                  tick={{ fill: "hsl(var(--muted-foreground))" }}
                />
                <Tooltip
                  formatter={(value: number) => [`$${value.toLocaleString(undefined, { maximumFractionDigits: 0 })}`, undefined]}
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "6px",
                    fontSize: "13px",
                  }}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="netWorth"
                  name="Net Worth"
                  stroke="hsl(var(--chart-1))"
                  fillOpacity={1}
                  fill="url(#colorNetWorth)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="savings"
                  name="Savings"
                  stroke="hsl(var(--chart-5))"
                  fillOpacity={1}
                  fill="url(#colorSavings)"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="investments"
                  name="Investments"
                  stroke="hsl(var(--chart-2))"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="debt"
                  name="Remaining Debt"
                  stroke="hsl(var(--chart-4))"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <PieChart className="w-4 h-4" />
            Suggested Allocation Framework
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-xs text-muted-foreground mb-4">
            This is a general educational framework, not personalized financial advice.
          </p>
          <div className="space-y-3" data-testid="section-allocation">
            {allocation.map((item, i) => (
              <div key={item.category} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div
                      className="w-3 h-3 rounded-sm flex-shrink-0"
                      style={{ backgroundColor: allocationColors[i % allocationColors.length] }}
                    />
                    <span className="text-sm font-medium truncate">{item.category}</span>
                  </div>
                  <Badge variant="secondary">{item.percentage}%</Badge>
                </div>
                <Progress value={item.percentage} className="h-2" />
                <p className="text-xs text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
