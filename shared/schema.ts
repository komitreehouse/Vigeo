import { sql } from "drizzle-orm";
import { pgTable, text, varchar, serial, integer, real, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  income: real("income").notNull().default(0),
  expenses: real("expenses").notNull().default(0),
  savings: real("savings").notNull().default(0),
  debt: real("debt").notNull().default(0),
  debtInterestRate: real("debt_interest_rate").notNull().default(0),
  riskTolerance: integer("risk_tolerance").notNull(),
  financialConfidence: integer("financial_confidence").notNull().default(1),
  learningTopics: text("learning_topics").array().notNull().default(sql`'{}'::text[]`),
  learningTopicsOther: text("learning_topics_other").default(""),
  financialGoals: text("financial_goals").notNull(),
  salary: real("salary").notNull(),
  industry: text("industry").notNull(),
  skills: text("skills").array().notNull(),
  careerGoal: text("career_goal").notNull(),
  hoursForUpskilling: integer("hours_for_upskilling").notNull(),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const plans = pgTable("plans", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  label: text("label").notNull(),
  income: real("income").notNull(),
  expenses: real("expenses").notNull(),
  savings: real("savings").notNull(),
  debt: real("debt").notNull(),
  debtInterestRate: real("debt_interest_rate").notNull().default(0),
  riskTolerance: integer("risk_tolerance").notNull(),
  financialGoals: text("financial_goals").notNull(),
  salary: real("salary").notNull(),
  industry: text("industry").notNull(),
  skills: text("skills").array().notNull(),
  careerGoal: text("career_goal").notNull(),
  hoursForUpskilling: integer("hours_for_upskilling").notNull(),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const financialResults = pgTable("financial_results", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  planId: integer("plan_id").references(() => plans.id),
  emergencyFundStatus: text("emergency_fund_status").notNull(),
  debtPriority: text("debt_priority").notNull(),
  projectedNetWorth: jsonb("projected_net_worth").notNull(),
  modelAllocation: jsonb("model_allocation").notNull(),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const careerResults = pgTable("career_results", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  planId: integer("plan_id").references(() => plans.id),
  roadmap: jsonb("roadmap").notNull(),
  projectedSalaryIncrease: real("projected_salary_increase").notNull(),
  timelineSummary: text("timeline_summary").notNull(),
  missingSkills: text("missing_skills").array().notNull(),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export { conversations, messages } from "./models/chat";

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertPlanSchema = createInsertSchema(plans).omit({
  id: true,
  createdAt: true,
});

export const insertFinancialResultSchema = createInsertSchema(financialResults).omit({
  id: true,
  createdAt: true,
});

export const insertCareerResultSchema = createInsertSchema(careerResults).omit({
  id: true,
  createdAt: true,
});

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Plan = typeof plans.$inferSelect;
export type InsertPlan = z.infer<typeof insertPlanSchema>;
export type FinancialResult = typeof financialResults.$inferSelect;
export type InsertFinancialResult = z.infer<typeof insertFinancialResultSchema>;
export type CareerResult = typeof careerResults.$inferSelect;
export type InsertCareerResult = z.infer<typeof insertCareerResultSchema>;

export const onboardingSchema = z.object({
  name: z.string().min(1, "Name is required"),
  income: z.number().min(0, "Income must be positive").default(0),
  expenses: z.number().min(0, "Expenses must be positive").default(0),
  savings: z.number().min(0, "Savings must be positive").default(0),
  debt: z.number().min(0, "Debt must be zero or positive").default(0),
  debtInterestRate: z.number().min(0).max(100).default(0),
  riskTolerance: z.number().min(1).max(10),
  financialConfidence: z.number().min(1).max(4).default(1),
  learningTopics: z.array(z.string()).default([]),
  learningTopicsOther: z.string().default(""),
  financialGoals: z.string().min(1, "Financial goals are required"),
  salary: z.number().min(0, "Salary must be positive"),
  industry: z.string().min(1, "Industry is required"),
  skills: z.array(z.string()).min(1, "At least one skill is required").max(3),
  careerGoal: z.string().min(1, "Career goal is required"),
  hoursForUpskilling: z.number().min(1).max(40),
});

export type OnboardingData = z.infer<typeof onboardingSchema>;

export interface FinancialEngineOutput {
  emergencyFundStatus: string;
  debtPriority: string;
  projectedNetWorth: { year: number; netWorth: number; savings: number; investments: number; debt: number }[];
  modelAllocation: { category: string; percentage: number; description: string }[];
}

export interface CareerEngineOutput {
  roadmap: { phase: string; months: string; focus: string; actions: string[]; milestones: string[] }[];
  projectedSalaryIncrease: number;
  timelineSummary: string;
  missingSkills: string[];
}
