import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { onboardingSchema, type OnboardingData } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { ArrowRight, ArrowLeft, DollarSign, Briefcase, Sparkles, X } from "lucide-react";

const riskDescriptions: Record<number, string> = {
  1: "Very conservative - Prefer savings accounts and bonds. Minimal market exposure.",
  2: "Conservative - Mostly bonds and stable assets with minimal stock exposure.",
  3: "Moderately conservative - A mix favoring bonds with some stock market exposure.",
  4: "Moderate-conservative - Balanced but leaning toward stability and lower volatility.",
  5: "Moderate - Equal balance between growth and stability. Comfortable with market ups and downs.",
  6: "Moderate-growth - Leaning toward stocks with some stable holdings for balance.",
  7: "Growth-oriented - Primarily stocks and growth assets. Comfortable with volatility.",
  8: "Aggressive growth - Heavy stock and growth exposure. May include international markets.",
  9: "Very aggressive - Heavy into high-growth stocks, emerging markets, and some crypto exposure.",
  10: "Maximum risk - All-in on growth. Open to crypto, startups, and speculative assets.",
};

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

export default function OnboardingPage() {
  const [step, setStep] = useState(0);
  const [skillInput, setSkillInput] = useState("");
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const form = useForm<OnboardingData>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      name: "",
      income: 0,
      expenses: 0,
      savings: 0,
      debt: 0,
      debtInterestRate: 0,
      riskTolerance: 5,
      financialGoals: "",
      salary: 0,
      industry: "",
      skills: [],
      careerGoal: "",
      hoursForUpskilling: 5,
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: OnboardingData) => {
      const res = await apiRequest("POST", "/api/onboarding", data);
      return res.json();
    },
    onSuccess: (data: { userId: number }) => {
      navigate(`/dashboard/${data.userId}`);
    },
    onError: (error: Error) => {
      toast({
        title: "Something went wrong",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: OnboardingData) => {
    mutation.mutate(data);
  };

  const addSkill = () => {
    const current = form.getValues("skills");
    if (skillInput.trim() && current.length < 3) {
      form.setValue("skills", [...current, skillInput.trim()]);
      setSkillInput("");
    }
  };

  const removeSkill = (index: number) => {
    const current = form.getValues("skills");
    form.setValue("skills", current.filter((_, i) => i !== index));
  };

  const steps = [
    { title: "Welcome", icon: Sparkles },
    { title: "Financial Info", icon: DollarSign },
    { title: "Career Info", icon: Briefcase },
  ];

  const canProceed = () => {
    if (step === 0) {
      return form.getValues("name").trim().length > 0;
    }
    if (step === 1) {
      const v = form.getValues();
      return v.income > 0 && v.expenses > 0 && v.financialGoals.trim().length > 0;
    }
    return true;
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-foreground tracking-tight">Vigeo</h1>
          <p className="text-muted-foreground mt-1">Dual Capital Allocation Platform</p>
        </div>

        <div className="flex items-center justify-center gap-2 mb-8">
          {steps.map((s, i) => (
            <div key={s.title} className="flex items-center gap-2">
              <div
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm transition-colors ${
                  i === step
                    ? "bg-primary text-primary-foreground"
                    : i < step
                      ? "bg-muted text-foreground"
                      : "bg-muted/50 text-muted-foreground"
                }`}
              >
                <s.icon className="w-4 h-4" />
                <span className="hidden sm:inline">{s.title}</span>
              </div>
              {i < steps.length - 1 && (
                <div className={`w-8 h-px ${i < step ? "bg-primary" : "bg-border"}`} />
              )}
            </div>
          ))}
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <Card>
              <CardContent className="pt-6">
                {step === 0 && (
                  <div className="space-y-6">
                    <div className="text-center space-y-3">
                      <h2 className="text-2xl font-semibold" data-testid="text-welcome-title">
                        Welcome to Vigeo
                      </h2>
                      <p className="text-muted-foreground max-w-md mx-auto">
                        Build your financial independence and career growth roadmap. We'll help you
                        make smarter decisions about where to invest your money and your time.
                      </p>
                      <Badge variant="secondary">For educational purposes only</Badge>
                    </div>
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>What's your first name?</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter your name"
                              data-testid="input-name"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                )}

                {step === 1 && (
                  <div className="space-y-5">
                    <h2 className="text-xl font-semibold" data-testid="text-financial-title">
                      Financial Snapshot
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="income"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Monthly Income ($)</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="5000"
                                data-testid="input-income"
                                value={field.value || ""}
                                onChange={(e) => field.onChange(e.target.value === "" ? 0 : Number(e.target.value))}
                                onBlur={field.onBlur}
                                name={field.name}
                                ref={field.ref}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="expenses"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Monthly Expenses ($)</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="3000"
                                data-testid="input-expenses"
                                value={field.value || ""}
                                onChange={(e) => field.onChange(e.target.value === "" ? 0 : Number(e.target.value))}
                                onBlur={field.onBlur}
                                name={field.name}
                                ref={field.ref}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="savings"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Current Savings ($)</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="10000"
                                data-testid="input-savings"
                                value={field.value || ""}
                                onChange={(e) => field.onChange(e.target.value === "" ? 0 : Number(e.target.value))}
                                onBlur={field.onBlur}
                                name={field.name}
                                ref={field.ref}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="debt"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Total Debt ($)</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="15000"
                                data-testid="input-debt"
                                value={field.value || ""}
                                onChange={(e) => field.onChange(e.target.value === "" ? 0 : Number(e.target.value))}
                                onBlur={field.onBlur}
                                name={field.name}
                                ref={field.ref}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    {form.watch("debt") > 0 && (
                      <FormField
                        control={form.control}
                        name="debtInterestRate"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Debt Interest Rate (%)</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                step="0.1"
                                placeholder="6.5"
                                data-testid="input-debt-interest-rate"
                                value={field.value || ""}
                                onChange={(e) => field.onChange(e.target.value === "" ? 0 : Number(e.target.value))}
                                onBlur={field.onBlur}
                                name={field.name}
                                ref={field.ref}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}

                    <FormField
                      control={form.control}
                      name="riskTolerance"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Risk Tolerance: {field.value}/10</FormLabel>
                          <FormControl>
                            <Slider
                              min={1}
                              max={10}
                              step={1}
                              value={[field.value]}
                              onValueChange={(v) => field.onChange(v[0])}
                              data-testid="slider-risk-tolerance"
                            />
                          </FormControl>
                          <p className="text-xs text-muted-foreground mt-1">
                            {riskDescriptions[field.value]}
                          </p>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="financialGoals"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Financial Goals</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="e.g., Build an emergency fund, pay off student loans, start investing for retirement..."
                              className="resize-none"
                              rows={3}
                              data-testid="input-financial-goals"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-5">
                    <h2 className="text-xl font-semibold" data-testid="text-career-title">
                      Career Snapshot
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="salary"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Annual Salary ($)</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="60000"
                                data-testid="input-salary"
                                value={field.value || ""}
                                onChange={(e) => field.onChange(e.target.value === "" ? 0 : Number(e.target.value))}
                                onBlur={field.onBlur}
                                name={field.name}
                                ref={field.ref}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="industry"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Industry</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-industry">
                                  <SelectValue placeholder="Select industry" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {industries.map((ind) => (
                                  <SelectItem key={ind} value={ind}>
                                    {ind}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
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
                          disabled={form.watch("skills").length >= 3}
                          data-testid="input-skill"
                        />
                        <Button
                          type="button"
                          variant="secondary"
                          onClick={addSkill}
                          disabled={form.watch("skills").length >= 3 || !skillInput.trim()}
                          data-testid="button-add-skill"
                        >
                          Add
                        </Button>
                      </div>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {form.watch("skills").map((skill, i) => (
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
                      {form.formState.errors.skills && (
                        <p className="text-sm text-destructive">
                          {form.formState.errors.skills.message}
                        </p>
                      )}
                    </div>

                    <FormField
                      control={form.control}
                      name="careerGoal"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Career Goal</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="e.g., Transition into product management, get promoted to senior engineer..."
                              className="resize-none"
                              rows={3}
                              data-testid="input-career-goal"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="hoursForUpskilling"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Hours per Week for Upskilling: {field.value}h</FormLabel>
                          <FormControl>
                            <Slider
                              min={1}
                              max={40}
                              step={1}
                              value={[field.value]}
                              onValueChange={(v) => field.onChange(v[0])}
                              data-testid="slider-upskilling-hours"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="flex justify-between mt-6">
              {step > 0 ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setStep(step - 1)}
                  data-testid="button-back"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>
              ) : (
                <div />
              )}

              {step < 2 ? (
                <Button
                  type="button"
                  onClick={() => setStep(step + 1)}
                  disabled={!canProceed()}
                  data-testid="button-next"
                >
                  Next
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              ) : (
                <Button
                  type="submit"
                  disabled={mutation.isPending}
                  data-testid="button-submit"
                >
                  {mutation.isPending ? "Generating your plan..." : "Generate My Plan"}
                  <Sparkles className="w-4 h-4 ml-2" />
                </Button>
              )}
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
