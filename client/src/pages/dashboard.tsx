import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, useLocation, useSearch } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import FinancialSummary from "@/components/financial-summary";
import CareerRoadmap from "@/components/career-roadmap";
import ChatInterface from "@/components/chat-interface";
import { DollarSign, Briefcase, MessageCircle, UserCircle, Home } from "lucide-react";
import type { User, FinancialResult, CareerResult } from "@shared/schema";

interface DashboardData {
  user: User;
  financial: FinancialResult;
  career: CareerResult;
}

export default function DashboardPage() {
  const params = useParams<{ userId: string }>();
  const [, navigate] = useLocation();
  const searchString = useSearch();
  const searchParams = new URLSearchParams(searchString);
  const tabFromUrl = searchParams.get("tab");

  const [activeTab, setActiveTab] = useState(tabFromUrl || "financial");
  const [chatInitialMessage, setChatInitialMessage] = useState<string | undefined>();

  useEffect(() => {
    if (tabFromUrl && ["financial", "career", "chat"].includes(tabFromUrl)) {
      setActiveTab(tabFromUrl);
    }
  }, [tabFromUrl]);

  const { data, isLoading, error } = useQuery<DashboardData>({
    queryKey: ["/api/dashboard", params.userId],
  });

  const handleAskCoach = (topic: string) => {
    setChatInitialMessage(`I'd like to learn more about "${topic}" and how it relates to my risk tolerance and financial situation. Can you explain this concept in simple terms?`);
    setActiveTab("chat");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-4 md:p-8">
        <div className="max-w-6xl mx-auto space-y-6">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-6 w-96" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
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
          <Button onClick={() => navigate("/")} data-testid="button-go-onboarding">
            Start Over
          </Button>
        </div>
      </div>
    );
  }

  const { user, financial, career } = data;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate(`/home/${params.userId}`)}
              data-testid="button-home"
              className="rounded-full"
            >
              <Home className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-foreground tracking-tight">
                Vigeo
              </h1>
              <p className="text-sm text-muted-foreground">
                Welcome back, {user.name}
              </p>
            </div>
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

      <main className="max-w-6xl mx-auto px-4 md:px-8 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 max-w-lg">
            <TabsTrigger value="financial" data-testid="tab-financial" className="gap-2">
              <DollarSign className="w-4 h-4" />
              <span className="hidden sm:inline">Financial</span>
            </TabsTrigger>
            <TabsTrigger value="career" data-testid="tab-career" className="gap-2">
              <Briefcase className="w-4 h-4" />
              <span className="hidden sm:inline">Career</span>
            </TabsTrigger>
            <TabsTrigger value="chat" data-testid="tab-chat" className="gap-2">
              <MessageCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Coach</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="financial">
            <FinancialSummary data={financial} user={user} onAskCoach={handleAskCoach} />
          </TabsContent>

          <TabsContent value="career">
            <CareerRoadmap data={career} user={user} />
          </TabsContent>

          <TabsContent value="chat">
            <ChatInterface userName={user.name} initialMessage={chatInitialMessage} onMessageConsumed={() => setChatInitialMessage(undefined)} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
