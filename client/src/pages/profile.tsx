import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useParams, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  X,
  FileText,
  Calendar,
  DollarSign,
  Briefcase,
} from "lucide-react";
import type { User, Plan } from "@shared/schema";

const industries = [
  "Technology",
  "Finance & Banking",
  "Healthcare",
  "Marketing & Advertising",
  "Education",
  "Consulting",
  "Real Estate",
  "Media & Entertainment",
  "Retail & E-Commerce",
  "Non-Profit",
  "Government",
  "Legal",
  "Engineering",
  "Design & Creative",
  "Other",
];

interface ProfileData {
  user: User;
  plans: Plan[];
}

export default function ProfilePage() {
  const params = useParams<{ userId: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const [name, setName] = useState("");
  const [income, setIncome] = useState(0);
  const [expenses, setExpenses] = useState(0);
  const [savings, setSavings] = useState(0);
  const [debt, setDebt] = useState(0);
  const [debtInterestRate, setDebtInterestRate] = useState(0);
  const [riskTolerance, setRiskTolerance] = useState(5);
  const [financialGoals, setFinancialGoals] = useState("");
  const [salary, setSalary] = useState(0);
  const [industry, setIndustry] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [careerGoal, setCareerGoal] = useState("");
  const [hoursForUpskilling, setHoursForUpskilling] = useState(5);
  const [skillInput, setSkillInput] = useState("");
  const [initialized, setInitialized] = useState(false);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [planLabel, setPlanLabel] = useState("");

  const { data, isLoading, error } = useQuery<ProfileData>({
    queryKey: ["/api/profile", params.userId],
  });

  const { data: plansData } = useQuery<Plan[]>({
    queryKey: ["/api/plans", params.userId],
  });

  if (data && !initialized) {
    const u = data.user;
    setName(u.name);
    setIncome(u.income);
    setExpenses(u.expenses);
    setSavings(u.savings);
    setDebt(u.debt);
    setDebtInterestRate(u.debtInterestRate);
    setRiskTolerance(u.riskTolerance);
    setFinancialGoals(u.financialGoals);
    setSalary(u.salary);
    setIndustry(u.industry);
    setSkills([...u.skills]);
    setCareerGoal(u.careerGoal);
    setHoursForUpskilling(u.hoursForUpskilling);
    setInitialized(true);
  }

  const saveMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("PATCH", `/api/profile/${params.userId}`, {
        name,
        income,
        expenses,
        savings,
        debt,
        debtInterestRate,
        riskTolerance,
        financialGoals,
        salary,
        industry,
        skills,
        careerGoal,
        hoursForUpskilling,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile", params.userId] });
      toast({ title: "Profile saved", description: "Your changes have been saved." });
    },
    onError: (err: Error) => {
      toast({ title: "Save failed", description: err.message, variant: "destructive" });
    },
  });

  const createPlanMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", `/api/plans/${params.userId}`, {
        label: planLabel,
        income,
        expenses,
        savings,
        debt,
        debtInterestRate,
        riskTolerance,
        financialGoals,
        salary,
        industry,
        skills,
        careerGoal,
        hoursForUpskilling,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/plans", params.userId] });
      queryClient.invalidateQueries({ queryKey: ["/api/profile", params.userId] });
      setDialogOpen(false);
      setPlanLabel("");
      toast({ title: "Plan created", description: "Your new plan has been created." });
    },
    onError: (err: Error) => {
      toast({ title: "Failed to create plan", description: err.message, variant: "destructive" });
    },
  });

  const deletePlanMutation = useMutation({
    mutationFn: async (planId: number) => {
      await apiRequest("DELETE", `/api/plan/${planId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/plans", params.userId] });
      queryClient.invalidateQueries({ queryKey: ["/api/profile", params.userId] });
      toast({ title: "Plan deleted" });
    },
    onError: (err: Error) => {
      toast({ title: "Delete failed", description: err.message, variant: "destructive" });
    },
  });

  const addSkill = () => {
    if (skillInput.trim() && skills.length < 3) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput("");
    }
  };

  const removeSkill = (index: number) => {
    setSkills(skills.filter((_, i) => i !== index));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-4 md:p-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-6 w-96" />
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
          <Skeleton className="h-48" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center space-y-4">
          <h2 className="text-xl font-semibold text-foreground" data-testid="text-error">
            Could not load your profile
          </h2>
          <p className="text-muted-foreground">Please try again later.</p>
          <Button onClick={() => navigate(`/dashboard/${params.userId}`)} data-testid="button-back-error">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  const plans = plansData || data.plans || [];

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 md:px-8 py-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate(`/dashboard/${params.userId}`)}
              data-testid="button-back"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <h1 className="text-2xl font-bold text-foreground tracking-tight" data-testid="text-title">
              Vigeo
            </h1>
          </div>
          <Button
            onClick={() => saveMutation.mutate()}
            disabled={saveMutation.isPending}
            data-testid="button-save"
          >
            <Save className="w-4 h-4 mr-2" />
            {saveMutation.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 md:px-8 py-6 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="w-5 h-5" />
              Financial Profile
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div>
              <Label htmlFor="profile-name">Name</Label>
              <Input
                id="profile-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                data-testid="input-name"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="profile-income">Monthly Income ($)</Label>
                <Input
                  id="profile-income"
                  type="number"
                  value={income || ""}
                  onChange={(e) => setIncome(e.target.value === "" ? 0 : Number(e.target.value))}
                  data-testid="input-income"
                />
              </div>
              <div>
                <Label htmlFor="profile-expenses">Monthly Expenses ($)</Label>
                <Input
                  id="profile-expenses"
                  type="number"
                  value={expenses || ""}
                  onChange={(e) => setExpenses(e.target.value === "" ? 0 : Number(e.target.value))}
                  data-testid="input-expenses"
                />
              </div>
              <div>
                <Label htmlFor="profile-savings">Current Savings ($)</Label>
                <Input
                  id="profile-savings"
                  type="number"
                  value={savings || ""}
                  onChange={(e) => setSavings(e.target.value === "" ? 0 : Number(e.target.value))}
                  data-testid="input-savings"
                />
              </div>
              <div>
                <Label htmlFor="profile-debt">Total Debt ($)</Label>
                <Input
                  id="profile-debt"
                  type="number"
                  value={debt || ""}
                  onChange={(e) => setDebt(e.target.value === "" ? 0 : Number(e.target.value))}
                  data-testid="input-debt"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="profile-debt-rate">Debt Interest Rate (%)</Label>
              <Input
                id="profile-debt-rate"
                type="number"
                step="0.1"
                value={debtInterestRate || ""}
                onChange={(e) => setDebtInterestRate(e.target.value === "" ? 0 : Number(e.target.value))}
                data-testid="input-debt-interest-rate"
              />
            </div>

            <div className="space-y-2">
              <Label>Risk Tolerance: {riskTolerance}/10</Label>
              <Slider
                min={1}
                max={10}
                step={1}
                value={[riskTolerance]}
                onValueChange={(v) => setRiskTolerance(v[0])}
                data-testid="slider-risk-tolerance"
              />
            </div>

            <div>
              <Label htmlFor="profile-goals">Financial Goals</Label>
              <Textarea
                id="profile-goals"
                value={financialGoals}
                onChange={(e) => setFinancialGoals(e.target.value)}
                className="resize-none"
                rows={3}
                data-testid="input-financial-goals"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="w-5 h-5" />
              Career Profile
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="profile-salary">Annual Salary ($)</Label>
                <Input
                  id="profile-salary"
                  type="number"
                  value={salary || ""}
                  onChange={(e) => setSalary(e.target.value === "" ? 0 : Number(e.target.value))}
                  data-testid="input-salary"
                />
              </div>
              <div>
                <Label>Industry</Label>
                <Select value={industry} onValueChange={setIndustry}>
                  <SelectTrigger data-testid="select-industry">
                    <SelectValue placeholder="Select industry" />
                  </SelectTrigger>
                  <SelectContent>
                    {industries.map((ind) => (
                      <SelectItem key={ind} value={ind}>
                        {ind}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Top Skills (up to 3)</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="e.g., Python, Data Analysis..."
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addSkill();
                    }
                  }}
                  disabled={skills.length >= 3}
                  data-testid="input-skill"
                />
                <Button
                  type="button"
                  variant="secondary"
                  onClick={addSkill}
                  disabled={skills.length >= 3 || !skillInput.trim()}
                  data-testid="button-add-skill"
                >
                  Add
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {skills.map((skill, i) => (
                  <Badge key={i} variant="secondary" className="gap-1">
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeSkill(i)}
                      className="ml-1"
                      data-testid={`button-remove-skill-${i}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="profile-career-goal">Career Goal</Label>
              <Textarea
                id="profile-career-goal"
                value={careerGoal}
                onChange={(e) => setCareerGoal(e.target.value)}
                className="resize-none"
                rows={3}
                data-testid="input-career-goal"
              />
            </div>

            <div className="space-y-2">
              <Label>Hours per Week for Upskilling: {hoursForUpskilling}h</Label>
              <Slider
                min={1}
                max={40}
                step={1}
                value={[hoursForUpskilling]}
                onValueChange={(v) => setHoursForUpskilling(v[0])}
                data-testid="slider-upskilling-hours"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Saved Plans
            </CardTitle>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="secondary" data-testid="button-create-plan">
                  <Plus className="w-4 h-4 mr-2" />
                  Create New Plan
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Plan</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-2">
                  <div>
                    <Label htmlFor="plan-label">Plan Label</Label>
                    <Input
                      id="plan-label"
                      placeholder="e.g., Aggressive Savings Plan"
                      value={planLabel}
                      onChange={(e) => setPlanLabel(e.target.value)}
                      data-testid="input-plan-label"
                    />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    This plan will use your current profile settings (income: ${income.toLocaleString()}, risk tolerance: {riskTolerance}/10).
                  </p>
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="secondary"
                      onClick={() => setDialogOpen(false)}
                      data-testid="button-cancel-plan"
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={() => createPlanMutation.mutate()}
                      disabled={!planLabel.trim() || createPlanMutation.isPending}
                      data-testid="button-submit-plan"
                    >
                      {createPlanMutation.isPending ? "Creating..." : "Create Plan"}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            {plans.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-6" data-testid="text-no-plans">
                No saved plans yet. Create one to compare different scenarios.
              </p>
            ) : (
              <div className="space-y-3">
                {plans.map((plan) => (
                  <div
                    key={plan.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-md border hover-elevate cursor-pointer"
                    data-testid={`card-plan-${plan.id}`}
                    onClick={() => navigate(`/dashboard/${params.userId}`)}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-foreground truncate" data-testid={`text-plan-label-${plan.id}`}>
                        {plan.label}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(plan.createdAt).toLocaleDateString()}
                        </span>
                        <Badge variant="secondary" className="text-xs">
                          Risk: {plan.riskTolerance}/10
                        </Badge>
                        <Badge variant="secondary" className="text-xs">
                          Income: ${plan.income.toLocaleString()}
                        </Badge>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        deletePlanMutation.mutate(plan.id);
                      }}
                      data-testid={`button-delete-plan-${plan.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
