import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Shield, AlertTriangle, TrendingUp, BarChart3,
  DollarSign, Briefcase, MessageCircle, UserCircle,
  Send, Bot, Loader2, BookOpen, ChevronDown, ChevronUp,
} from "lucide-react";
import type { User, FinancialResult, CareerResult } from "@shared/schema";

interface DashboardData {
  user: User;
  financial: FinancialResult;
  career: CareerResult;
}

const educationModules = [
  {
    id: "roth-vs-traditional",
    title: "Roth vs Traditional IRA",
    topics: ["investing_basics", "retirement"],
    summary: "Understand the key differences between Roth and Traditional IRAs, including tax implications, contribution limits, and which is better for early-career professionals.",
    content: [
      "Traditional IRA: Contributions may be tax-deductible. You pay taxes when you withdraw in retirement.",
      "Roth IRA: Contributions are made with after-tax dollars. Withdrawals in retirement are tax-free.",
      "For early-career earners in lower tax brackets, Roth is often recommended since you pay taxes at today's lower rate.",
      "2024 contribution limit: $7,000/year ($8,000 if over 50).",
    ],
  },
  {
    id: "401k-basics",
    title: "401(k) Basics",
    topics: ["retirement", "investing_basics"],
    summary: "Learn how employer-sponsored 401(k) plans work, including employer matching, vesting schedules, and contribution strategies.",
    content: [
      "A 401(k) is an employer-sponsored retirement plan that lets you contribute pre-tax dollars.",
      "Many employers offer matching contributions — this is free money you should always capture.",
      "2024 contribution limit: $23,000/year ($30,500 if over 50).",
      "Traditional 401(k) reduces your taxable income now; Roth 401(k) provides tax-free withdrawals later.",
    ],
  },
  {
    id: "etf-guide",
    title: "ETFs Explained",
    topics: ["investing_basics", "trading_markets"],
    summary: "Exchange-Traded Funds (ETFs) offer diversified investing at low cost. Learn how they work and why they're popular with beginners.",
    content: [
      "ETFs are baskets of securities (stocks, bonds) that trade on exchanges like individual stocks.",
      "They offer instant diversification — one ETF can hold hundreds of companies.",
      "Expense ratios are typically very low (0.03%-0.20%), making them cost-effective.",
      "Popular ETFs: VOO (S&P 500), VTI (Total Market), VXUS (International).",
    ],
  },
  {
    id: "crypto-basics",
    title: "Crypto Basics",
    topics: ["crypto", "trading_markets"],
    summary: "A beginner's guide to cryptocurrency: what it is, how blockchain works, and important risk considerations.",
    content: [
      "Cryptocurrency is digital currency that uses blockchain technology for secure transactions.",
      "Bitcoin (BTC) and Ethereum (ETH) are the two largest cryptocurrencies by market cap.",
      "Crypto is extremely volatile — prices can swing 20%+ in a single day.",
      "Most financial advisors recommend limiting crypto to 5-10% of your portfolio maximum.",
    ],
  },
  {
    id: "taxes-investing",
    title: "How Taxes Affect Investing",
    topics: ["investing_basics", "budgeting"],
    summary: "Understanding tax-advantaged accounts, capital gains, and strategies to keep more of your investment returns.",
    content: [
      "Short-term capital gains (held < 1 year) are taxed as ordinary income.",
      "Long-term capital gains (held > 1 year) are taxed at lower rates: 0%, 15%, or 20%.",
      "Tax-loss harvesting: Sell losing investments to offset gains and reduce your tax bill.",
      "Max out tax-advantaged accounts (401k, IRA, HSA) before investing in taxable accounts.",
    ],
  },
  {
    id: "budgeting-methods",
    title: "Budgeting Methods That Work",
    topics: ["budgeting"],
    summary: "Explore popular budgeting approaches like 50/30/20, zero-based budgeting, and the pay-yourself-first method.",
    content: [
      "50/30/20 Rule: 50% needs, 30% wants, 20% savings/debt payoff.",
      "Zero-based budgeting: Every dollar has a job — income minus expenses equals zero.",
      "Pay-yourself-first: Automatically save/invest before spending on anything else.",
      "Track spending for 30 days to understand where your money actually goes.",
    ],
  },
];

function computeCapitalConfidence(user: User, financial: FinancialResult, career: CareerResult): number {
  let score = 0;

  const isEmergencyOk = financial.emergencyFundStatus.toLowerCase().includes("funded");
  if (isEmergencyOk) score += 25;
  else if (user.savings > 0) score += 10;

  const isDebtHigh = financial.debtPriority.toLowerCase().includes("high");
  if (user.debt <= 0) score += 25;
  else if (!isDebtHigh) score += 15;
  else score += 5;

  if (user.riskTolerance >= 4 && user.riskTolerance <= 7) score += 15;
  else if (user.riskTolerance >= 2) score += 10;
  else score += 5;

  if ((user.financialConfidence ?? 1) >= 3) score += 15;
  else if ((user.financialConfidence ?? 1) >= 2) score += 10;
  else score += 5;

  if (career.projectedSalaryIncrease > 10000) score += 20;
  else if (career.projectedSalaryIncrease > 5000) score += 15;
  else score += 10;

  return Math.min(score, 100);
}

export default function HomePage() {
  const params = useParams<{ userId: string }>();
  const [, navigate] = useLocation();
  const [completedModules, setCompletedModules] = useState<Set<string>>(new Set());
  const [expandedModule, setExpandedModule] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<{ role: "user" | "assistant"; content: string }[]>([]);
  const [chatLoading, setChatLoading] = useState(false);

  const { data, isLoading, error } = useQuery<DashboardData>({
    queryKey: ["/api/dashboard", params.userId],
  });

  const toggleModule = (id: string) => {
    setCompletedModules((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const sendChatMessage = async () => {
    if (!chatInput.trim() || chatLoading) return;
    const msg = chatInput.trim();
    setChatInput("");
    setChatMessages((prev) => [...prev, { role: "user", content: msg }]);
    setChatLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: msg,
          history: chatMessages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      if (!res.ok) throw new Error("Failed");
      const reader = res.body?.getReader();
      if (!reader) throw new Error("No stream");

      const decoder = new TextDecoder();
      let content = "";
      setChatMessages((prev) => [...prev, { role: "assistant", content: "" }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        for (const line of chunk.split("\n")) {
          if (!line.startsWith("data: ")) continue;
          try {
            const parsed = JSON.parse(line.slice(6));
            if (parsed.content) {
              content += parsed.content;
              setChatMessages((prev) => {
                const updated = [...prev];
                updated[updated.length - 1] = { role: "assistant", content };
                return updated;
              });
            }
          } catch {}
        }
      }
    } catch {
      setChatMessages((prev) => [...prev, { role: "assistant", content: "Sorry, I couldn't process that. Please try again." }]);
    } finally {
      setChatLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-4 md:p-8">
        <div className="max-w-7xl mx-auto space-y-6">
          <Skeleton className="h-10 w-80" />
          <Skeleton className="h-6 w-64" />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Skeleton className="h-28" /><Skeleton className="h-28" /><Skeleton className="h-28" /><Skeleton className="h-28" />
          </div>
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center space-y-4">
          <h2 className="text-xl font-semibold text-foreground">Could not load your dashboard</h2>
          <p className="text-muted-foreground">Please try completing the onboarding again.</p>
          <Button onClick={() => navigate("/")} data-testid="button-go-onboarding">Start Over</Button>
        </div>
      </div>
    );
  }

  const { user, financial, career } = data;
  const capitalConfidence = computeCapitalConfidence(user, financial, career);
  const isEmergencyOk = financial.emergencyFundStatus.toLowerCase().includes("funded");
  const isDebtHigh = financial.debtPriority.toLowerCase().includes("high");
  const projection = financial.projectedNetWorth as any[];
  const finalNetWorth = projection[projection.length - 1]?.netWorth ?? 0;

  const userTopics = (user.learningTopics as string[]) ?? [];
  const relevantModules = userTopics.length > 0
    ? educationModules.filter((m) => m.topics.some((t) => userTopics.includes(t)))
    : educationModules;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-4 flex items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold text-foreground tracking-tight">Vigeo</h1>
            <p className="text-sm text-muted-foreground">Capital Confidence Engine</p>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="secondary">Educational Only</Badge>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate(`/profile/${params.userId}`)}
              data-testid="button-profile"
              className="rounded-full"
            >
              <UserCircle className="w-6 h-6" />
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-8 py-6 space-y-6">
        <div>
          <h2 className="text-xl font-semibold text-foreground" data-testid="text-dashboard-title">
            Your Capital Confidence Dashboard
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Money + Career clarity in one place.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" data-testid="section-kpi-cards">
          <Card className="gradient-border-glow">
            <CardContent className="pt-5 pb-4">
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-lg ${isEmergencyOk ? "bg-chart-5/10" : "bg-destructive/10"}`}>
                  <Shield className={`w-5 h-5 ${isEmergencyOk ? "text-chart-5" : "text-destructive"}`} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted-foreground">Emergency Fund</p>
                  <p className="text-sm font-medium mt-0.5 line-clamp-2" data-testid="kpi-emergency">
                    {isEmergencyOk ? "Funded" : "Needs Attention"}
                  </p>
                  {!isEmergencyOk && user.expenses > 0 && (
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {(user.savings / user.expenses).toFixed(1)} of 3 months
                    </p>
                  )}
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
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted-foreground">Debt Priority</p>
                  <p className="text-sm font-medium mt-0.5" data-testid="kpi-debt">
                    {user.debt <= 0 ? "No Debt" : isDebtHigh ? "High Priority" : "Manageable"}
                  </p>
                  {user.debtInterestRate > 8 && (
                    <p className="text-xs text-destructive mt-0.5">{user.debtInterestRate}% interest</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="gradient-border-glow">
            <CardContent className="pt-5 pb-4">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <TrendingUp className="w-5 h-5 text-primary" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted-foreground">5-Year Net Worth</p>
                  <p className="text-lg font-semibold" data-testid="kpi-net-worth">
                    ${finalNetWorth.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="gradient-border-glow">
            <CardContent className="pt-5 pb-4">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-chart-2/10">
                  <BarChart3 className="w-5 h-5 text-chart-2" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted-foreground">Capital Confidence</p>
                  <p className="text-lg font-semibold" data-testid="kpi-confidence-score">{capitalConfidence}/100</p>
                  <Progress value={capitalConfidence} className="h-2 mt-1" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex flex-wrap gap-3">
              <Button
                onClick={() => navigate(`/dashboard/${params.userId}?tab=financial`)}
                className="gap-2 gradient-border-btn"
                data-testid="button-nav-financial"
              >
                <DollarSign className="w-4 h-4" />
                Financial Details
              </Button>
              <Button
                variant="secondary"
                onClick={() => navigate(`/dashboard/${params.userId}?tab=career`)}
                className="gap-2 gradient-border-btn"
                data-testid="button-nav-career"
              >
                <Briefcase className="w-4 h-4" />
                Career Roadmap
              </Button>
              <Button
                variant="secondary"
                onClick={() => navigate(`/dashboard/${params.userId}?tab=chat`)}
                className="gap-2 gradient-border-btn"
                data-testid="button-nav-coach"
              >
                <MessageCircle className="w-4 h-4" />
                Capital Coach
              </Button>
            </div>

            <Card className="gradient-border">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <BookOpen className="w-4 h-4" />
                  Education Modules
                </CardTitle>
                <p className="text-xs text-muted-foreground">
                  {userTopics.length > 0
                    ? "Curated based on your learning interests"
                    : "Start building your financial knowledge"
                  }
                </p>
              </CardHeader>
              <CardContent>
                <div className="space-y-3" data-testid="section-education-modules">
                  {relevantModules.map((module) => (
                    <div
                      key={module.id}
                      className="border border-border/50 rounded-lg overflow-hidden"
                      data-testid={`module-${module.id}`}
                    >
                      <div className="flex items-center gap-3 p-3">
                        <Checkbox
                          checked={completedModules.has(module.id)}
                          onCheckedChange={() => toggleModule(module.id)}
                          data-testid={`checkbox-${module.id}`}
                        />
                        <button
                          className="flex-1 text-left flex items-center justify-between gap-2"
                          onClick={() => setExpandedModule(expandedModule === module.id ? null : module.id)}
                          data-testid={`toggle-${module.id}`}
                        >
                          <div className="min-w-0">
                            <p className={`text-sm font-medium ${completedModules.has(module.id) ? "line-through text-muted-foreground" : ""}`}>
                              {module.title}
                            </p>
                            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{module.summary}</p>
                          </div>
                          {expandedModule === module.id
                            ? <ChevronUp className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                            : <ChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                          }
                        </button>
                      </div>
                      {expandedModule === module.id && (
                        <div className="px-3 pb-3 pt-0 ml-9">
                          <ul className="space-y-2">
                            {module.content.map((point, i) => (
                              <li key={i} className="flex items-start gap-2 text-xs text-foreground">
                                <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                                <span className="leading-relaxed">{point}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                <div className="mt-3 text-center">
                  <p className="text-xs text-muted-foreground">
                    {completedModules.size} of {relevantModules.length} modules completed
                  </p>
                  <Progress
                    value={(completedModules.size / relevantModules.length) * 100}
                    className="h-1.5 mt-1"
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-1">
            <Card className="sticky top-24 flex flex-col gradient-border-glow" style={{ height: "calc(100vh - 160px)", minHeight: "400px" }}>
              <CardHeader className="pb-2 flex-shrink-0">
                <CardTitle className="text-base flex items-center gap-2">
                  <Bot className="w-4 h-4" />
                  AI Coach
                  <Badge variant="secondary" className="text-xs">Beta</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col min-h-0 pb-4">
                <div className="flex-1 overflow-y-auto space-y-3 pr-1 mb-3" data-testid="home-chat-messages">
                  {chatMessages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center space-y-3 py-6">
                      <div className="p-2.5 rounded-lg bg-primary/10">
                        <Bot className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">Hi {user.name}!</p>
                        <p className="text-xs text-muted-foreground mt-1 max-w-[200px]">
                          Ask me anything about finance or your career plan.
                        </p>
                      </div>
                    </div>
                  ) : (
                    chatMessages.map((msg, i) => (
                      <div key={i} className={`flex gap-2 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                        {msg.role === "assistant" && (
                          <div className="flex-shrink-0 w-6 h-6 rounded-md bg-primary/10 flex items-center justify-center mt-0.5">
                            <Bot className="w-3 h-3 text-primary" />
                          </div>
                        )}
                        <div className={`max-w-[85%] rounded-lg px-2.5 py-1.5 text-xs leading-relaxed ${
                          msg.role === "user"
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-foreground"
                        }`}>
                          {msg.content || (
                            <span className="flex items-center gap-1">
                              <Loader2 className="w-3 h-3 animate-spin" /> Thinking...
                            </span>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <Input
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); sendChatMessage(); } }}
                    placeholder="Ask a question..."
                    disabled={chatLoading}
                    className="text-xs h-8"
                    data-testid="home-chat-input"
                  />
                  <Button
                    onClick={sendChatMessage}
                    disabled={!chatInput.trim() || chatLoading}
                    size="icon"
                    className="h-8 w-8"
                    data-testid="home-chat-send"
                  >
                    <Send className="w-3 h-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
