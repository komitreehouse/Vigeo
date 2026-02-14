import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { onboardingSchema } from "@shared/schema";
import { runFinancialEngine } from "./engines/financialEngine";
import { runCareerEngine } from "./engines/careerEngine";
import OpenAI from "openai";
import { z } from "zod";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.post("/api/onboarding", async (req, res) => {
    try {
      const parsed = onboardingSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.flatten() });
      }

      const data = parsed.data;

      const user = await storage.createUser({
        name: data.name,
        income: data.income,
        expenses: data.expenses,
        savings: data.savings,
        debt: data.debt,
        debtInterestRate: data.debtInterestRate,
        riskTolerance: data.riskTolerance,
        financialGoals: data.financialGoals,
        salary: data.salary,
        industry: data.industry,
        skills: data.skills,
        careerGoal: data.careerGoal,
        hoursForUpskilling: data.hoursForUpskilling,
      });

      const financialOutput = runFinancialEngine({
        income: data.income,
        expenses: data.expenses,
        savings: data.savings,
        debt: data.debt,
        debtInterestRate: data.debtInterestRate,
        riskTolerance: data.riskTolerance,
      });

      const careerOutput = runCareerEngine({
        salary: data.salary,
        industry: data.industry,
        skills: data.skills,
        careerGoal: data.careerGoal,
        hoursForUpskilling: data.hoursForUpskilling,
      });

      await storage.createFinancialResult({
        userId: user.id,
        emergencyFundStatus: financialOutput.emergencyFundStatus,
        debtPriority: financialOutput.debtPriority,
        projectedNetWorth: financialOutput.projectedNetWorth,
        modelAllocation: financialOutput.modelAllocation,
      });

      await storage.createCareerResult({
        userId: user.id,
        roadmap: careerOutput.roadmap,
        projectedSalaryIncrease: careerOutput.projectedSalaryIncrease,
        timelineSummary: careerOutput.timelineSummary,
        missingSkills: careerOutput.missingSkills,
      });

      res.json({ userId: user.id });
    } catch (error) {
      console.error("Onboarding error:", error);
      res.status(500).json({ error: "Failed to process onboarding" });
    }
  });

  app.get("/api/dashboard/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      if (isNaN(userId)) {
        return res.status(400).json({ error: "Invalid user ID" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const financial = await storage.getFinancialResultByUser(userId);
      const career = await storage.getCareerResultByUser(userId);

      if (!financial || !career) {
        return res.status(404).json({ error: "Results not found" });
      }

      res.json({ user, financial, career });
    } catch (error) {
      console.error("Dashboard error:", error);
      res.status(500).json({ error: "Failed to load dashboard" });
    }
  });

  app.get("/api/profile/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      if (isNaN(userId)) return res.status(400).json({ error: "Invalid user ID" });

      const user = await storage.getUser(userId);
      if (!user) return res.status(404).json({ error: "User not found" });

      const userPlans = await storage.getPlansByUser(userId);

      res.json({ user, plans: userPlans });
    } catch (error) {
      console.error("Profile error:", error);
      res.status(500).json({ error: "Failed to load profile" });
    }
  });

  app.patch("/api/profile/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      if (isNaN(userId)) return res.status(400).json({ error: "Invalid user ID" });

      const updateSchema = z.object({
        name: z.string().min(1).optional(),
        income: z.number().min(0).optional(),
        expenses: z.number().min(0).optional(),
        savings: z.number().min(0).optional(),
        debt: z.number().min(0).optional(),
        debtInterestRate: z.number().min(0).max(100).optional(),
        riskTolerance: z.number().min(1).max(10).optional(),
        financialGoals: z.string().optional(),
        salary: z.number().min(0).optional(),
        industry: z.string().optional(),
        skills: z.array(z.string()).optional(),
        careerGoal: z.string().optional(),
        hoursForUpskilling: z.number().min(1).max(40).optional(),
      });

      const parsed = updateSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

      const updated = await storage.updateUser(userId, parsed.data);
      if (!updated) return res.status(404).json({ error: "User not found" });

      res.json({ user: updated });
    } catch (error) {
      console.error("Profile update error:", error);
      res.status(500).json({ error: "Failed to update profile" });
    }
  });

  app.post("/api/plans/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      if (isNaN(userId)) return res.status(400).json({ error: "Invalid user ID" });

      const planSchema = z.object({
        label: z.string().min(1, "Plan label is required"),
        income: z.number().min(0),
        expenses: z.number().min(0),
        savings: z.number().min(0),
        debt: z.number().min(0),
        debtInterestRate: z.number().min(0).max(100).default(0),
        riskTolerance: z.number().min(1).max(10),
        financialGoals: z.string(),
        salary: z.number().min(0),
        industry: z.string(),
        skills: z.array(z.string()),
        careerGoal: z.string(),
        hoursForUpskilling: z.number().min(1).max(40),
      });

      const parsed = planSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

      const plan = await storage.createPlan({
        userId,
        ...parsed.data,
      });

      const financialOutput = runFinancialEngine({
        income: parsed.data.income,
        expenses: parsed.data.expenses,
        savings: parsed.data.savings,
        debt: parsed.data.debt,
        debtInterestRate: parsed.data.debtInterestRate,
        riskTolerance: parsed.data.riskTolerance,
      });

      const careerOutput = runCareerEngine({
        salary: parsed.data.salary,
        industry: parsed.data.industry,
        skills: parsed.data.skills,
        careerGoal: parsed.data.careerGoal,
        hoursForUpskilling: parsed.data.hoursForUpskilling,
      });

      const financial = await storage.createFinancialResult({
        userId,
        planId: plan.id,
        emergencyFundStatus: financialOutput.emergencyFundStatus,
        debtPriority: financialOutput.debtPriority,
        projectedNetWorth: financialOutput.projectedNetWorth,
        modelAllocation: financialOutput.modelAllocation,
      });

      const career = await storage.createCareerResult({
        userId,
        planId: plan.id,
        roadmap: careerOutput.roadmap,
        projectedSalaryIncrease: careerOutput.projectedSalaryIncrease,
        timelineSummary: careerOutput.timelineSummary,
        missingSkills: careerOutput.missingSkills,
      });

      res.json({ plan, financial, career });
    } catch (error) {
      console.error("Plan creation error:", error);
      res.status(500).json({ error: "Failed to create plan" });
    }
  });

  app.get("/api/plans/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      if (isNaN(userId)) return res.status(400).json({ error: "Invalid user ID" });

      const userPlans = await storage.getPlansByUser(userId);
      res.json(userPlans);
    } catch (error) {
      console.error("Plans fetch error:", error);
      res.status(500).json({ error: "Failed to fetch plans" });
    }
  });

  app.get("/api/plan/:planId", async (req, res) => {
    try {
      const planId = parseInt(req.params.planId);
      if (isNaN(planId)) return res.status(400).json({ error: "Invalid plan ID" });

      const plan = await storage.getPlan(planId);
      if (!plan) return res.status(404).json({ error: "Plan not found" });

      const financial = await storage.getFinancialResultByPlan(planId);
      const career = await storage.getCareerResultByPlan(planId);

      res.json({ plan, financial, career });
    } catch (error) {
      console.error("Plan detail error:", error);
      res.status(500).json({ error: "Failed to load plan" });
    }
  });

  app.delete("/api/plan/:planId", async (req, res) => {
    try {
      const planId = parseInt(req.params.planId);
      if (isNaN(planId)) return res.status(400).json({ error: "Invalid plan ID" });

      await storage.deletePlan(planId);
      res.json({ success: true });
    } catch (error) {
      console.error("Plan delete error:", error);
      res.status(500).json({ error: "Failed to delete plan" });
    }
  });

  app.post("/api/chat", async (req, res) => {
    try {
      const { message, history } = req.body;

      if (!message) {
        return res.status(400).json({ error: "Message is required" });
      }

      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      const systemPrompt = `You are Vigeo's Capital Coach, an educational AI assistant for early-career women focused on financial literacy and career development.

Your role:
- Explain financial concepts clearly and accessibly (e.g., Roth vs Traditional IRA, compound interest, risk tolerance, index funds, cryptocurrency basics)
- Provide career development guidance (negotiation strategies, skill planning, industry transitions)
- Empower users with knowledge to make their own informed decisions

Important rules:
- NEVER provide specific investment recommendations or tell users what to buy/sell
- NEVER provide personalized financial advice - always educate on concepts
- Always add a brief disclaimer when discussing investment topics
- Keep responses concise, warm, and encouraging
- Use simple language - avoid jargon unless explaining it
- When discussing complex topics, use analogies and examples
- Focus on building confidence and financial literacy

Format responses with clear paragraphs. Use bullet points for lists when helpful.`;

      const messages = [
        { role: "system" as const, content: systemPrompt },
        ...(history || []).slice(-10).map((m: { role: string; content: string }) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        })),
        { role: "user" as const, content: message },
      ];

      const stream = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages,
        stream: true,
        max_completion_tokens: 8192,
      });

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || "";
        if (content) {
          res.write(`data: ${JSON.stringify({ content })}\n\n`);
        }
      }

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (error) {
      console.error("Chat error:", error);
      if (res.headersSent) {
        res.write(`data: ${JSON.stringify({ error: "Failed to process message" })}\n\n`);
        res.end();
      } else {
        res.status(500).json({ error: "Failed to process message" });
      }
    }
  });

  app.post("/api/explain", async (req, res) => {
    try {
      const { topic, context } = req.body;

      if (!topic) {
        return res.status(400).json({ error: "Topic is required" });
      }

      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      const prompt = `Explain the following financial/career topic in a clear, educational way for an early-career woman: "${topic}"${context ? `\n\nContext: ${context}` : ""}

Keep the explanation:
- Simple and accessible
- 2-3 paragraphs maximum
- Include a practical example if possible
- End with an actionable takeaway

Do NOT provide specific investment advice or recommendations.`;

      const stream = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [{ role: "user", content: prompt }],
        stream: true,
        max_completion_tokens: 8192,
      });

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || "";
        if (content) {
          res.write(`data: ${JSON.stringify({ content })}\n\n`);
        }
      }

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (error) {
      console.error("Explain error:", error);
      if (res.headersSent) {
        res.write(`data: ${JSON.stringify({ error: "Failed to generate explanation" })}\n\n`);
        res.end();
      } else {
        res.status(500).json({ error: "Failed to generate explanation" });
      }
    }
  });

  return httpServer;
}
