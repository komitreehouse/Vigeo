import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Target, Clock, Lightbulb, CheckCircle } from "lucide-react";
import type { CareerResult, User } from "@shared/schema";
import type { CareerEngineOutput } from "@shared/schema";

interface Props {
  data: CareerResult;
  user: User;
}

const phaseColors = [
  { bg: "bg-chart-1/10", text: "text-chart-1", border: "border-chart-1/20" },
  { bg: "bg-chart-3/10", text: "text-chart-3", border: "border-chart-3/20" },
  { bg: "bg-chart-5/10", text: "text-chart-5", border: "border-chart-5/20" },
];

export default function CareerRoadmap({ data, user }: Props) {
  const roadmap = data.roadmap as CareerEngineOutput["roadmap"];

  return (
    <div className="space-y-6" data-testid="section-career">
      <div>
        <h2 className="text-xl font-semibold text-foreground">Career Roadmap</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Your 12-month skill investment plan for career growth
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="gradient-border-glow">
          <CardContent className="pt-5 pb-4">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-md bg-chart-5/10">
                <TrendingUp className="w-5 h-5 text-chart-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm text-muted-foreground">Salary Upside</p>
                <p className="text-lg font-semibold" data-testid="text-salary-increase">
                  +${data.projectedSalaryIncrease.toLocaleString(undefined, { maximumFractionDigits: 0 })}/yr
                </p>
                <p className="text-xs text-muted-foreground">Estimated increase</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="gradient-border-glow">
          <CardContent className="pt-5 pb-4">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-md bg-primary/10">
                <Clock className="w-5 h-5 text-primary" />
              </div>
              <div className="min-w-0">
                <p className="text-sm text-muted-foreground">Weekly Investment</p>
                <p className="text-lg font-semibold">{user.hoursForUpskilling}h/week</p>
                <p className="text-xs text-muted-foreground">Dedicated to growth</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="gradient-border-glow">
          <CardContent className="pt-5 pb-4">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-md bg-chart-2/10">
                <Target className="w-5 h-5 text-chart-2" />
              </div>
              <div className="min-w-0">
                <p className="text-sm text-muted-foreground">Goal</p>
                <p className="text-sm font-medium mt-0.5 line-clamp-2" data-testid="text-career-goal">
                  {user.careerGoal}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {data.missingSkills.length > 0 && (
        <Card className="gradient-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Lightbulb className="w-4 h-4" />
              Recommended Skill Areas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2" data-testid="section-missing-skills">
              {data.missingSkills.map((skill) => (
                <Badge key={skill} variant="secondary">
                  {skill}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        <h3 className="text-base font-semibold text-foreground">12-Month Roadmap</h3>
        <p className="text-sm text-muted-foreground">{data.timelineSummary}</p>

        <div className="space-y-4" data-testid="section-roadmap-phases">
          {roadmap.map((phase, i) => {
            const colors = phaseColors[i % phaseColors.length];
            return (
              <Card key={phase.phase} className="gradient-border">
                <CardContent className="pt-5 pb-4">
                  <div className="flex items-start gap-4">
                    <div className={`flex-shrink-0 w-10 h-10 rounded-md ${colors.bg} flex items-center justify-center`}>
                      <span className={`text-sm font-bold ${colors.text}`}>{i + 1}</span>
                    </div>
                    <div className="min-w-0 flex-1 space-y-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-semibold">{phase.phase}</h4>
                          <Badge variant="secondary">{phase.months}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">{phase.focus}</p>
                      </div>

                      <div className="space-y-1.5">
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                          Actions
                        </p>
                        <ul className="space-y-1">
                          {phase.actions.map((action, j) => (
                            <li key={j} className="flex items-start gap-2 text-sm">
                              <CheckCircle className="w-3.5 h-3.5 mt-0.5 text-muted-foreground flex-shrink-0" />
                              <span>{action}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {phase.milestones.length > 0 && (
                        <div className="space-y-1.5">
                          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                            Milestones
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {phase.milestones.map((milestone, j) => (
                              <Badge key={j} variant="secondary">
                                {milestone}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
