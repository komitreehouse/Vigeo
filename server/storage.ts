import { db } from "./db";
import {
  users, plans, financialResults, careerResults,
  type User, type InsertUser,
  type Plan, type InsertPlan,
  type FinancialResult, type InsertFinancialResult,
  type CareerResult, type InsertCareerResult,
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  createUser(data: InsertUser): Promise<User>;
  getUser(id: number): Promise<User | undefined>;
  updateUser(id: number, data: Partial<InsertUser>): Promise<User | undefined>;
  createPlan(data: InsertPlan): Promise<Plan>;
  getPlansByUser(userId: number): Promise<Plan[]>;
  getPlan(id: number): Promise<Plan | undefined>;
  deletePlan(id: number): Promise<void>;
  createFinancialResult(data: InsertFinancialResult): Promise<FinancialResult>;
  getFinancialResultByUser(userId: number): Promise<FinancialResult | undefined>;
  getFinancialResultByPlan(planId: number): Promise<FinancialResult | undefined>;
  createCareerResult(data: InsertCareerResult): Promise<CareerResult>;
  getCareerResultByUser(userId: number): Promise<CareerResult | undefined>;
  getCareerResultByPlan(planId: number): Promise<CareerResult | undefined>;
}

export class DatabaseStorage implements IStorage {
  async createUser(data: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(data).returning();
    return user;
  }

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async updateUser(id: number, data: Partial<InsertUser>): Promise<User | undefined> {
    const [user] = await db.update(users).set(data).where(eq(users.id, id)).returning();
    return user;
  }

  async createPlan(data: InsertPlan): Promise<Plan> {
    const [plan] = await db.insert(plans).values(data).returning();
    return plan;
  }

  async getPlansByUser(userId: number): Promise<Plan[]> {
    return db.select().from(plans).where(eq(plans.userId, userId)).orderBy(desc(plans.createdAt));
  }

  async getPlan(id: number): Promise<Plan | undefined> {
    const [plan] = await db.select().from(plans).where(eq(plans.id, id));
    return plan;
  }

  async deletePlan(id: number): Promise<void> {
    await db.delete(financialResults).where(eq(financialResults.planId, id));
    await db.delete(careerResults).where(eq(careerResults.planId, id));
    await db.delete(plans).where(eq(plans.id, id));
  }

  async createFinancialResult(data: InsertFinancialResult): Promise<FinancialResult> {
    const [result] = await db.insert(financialResults).values(data).returning();
    return result;
  }

  async getFinancialResultByUser(userId: number): Promise<FinancialResult | undefined> {
    const [result] = await db.select().from(financialResults).where(eq(financialResults.userId, userId));
    return result;
  }

  async getFinancialResultByPlan(planId: number): Promise<FinancialResult | undefined> {
    const [result] = await db.select().from(financialResults).where(eq(financialResults.planId, planId));
    return result;
  }

  async createCareerResult(data: InsertCareerResult): Promise<CareerResult> {
    const [result] = await db.insert(careerResults).values(data).returning();
    return result;
  }

  async getCareerResultByUser(userId: number): Promise<CareerResult | undefined> {
    const [result] = await db.select().from(careerResults).where(eq(careerResults.userId, userId));
    return result;
  }

  async getCareerResultByPlan(planId: number): Promise<CareerResult | undefined> {
    const [result] = await db.select().from(careerResults).where(eq(careerResults.planId, planId));
    return result;
  }
}

export const storage = new DatabaseStorage();
