import { db } from "./db";
import {
  users, financialResults, careerResults,
  type User, type InsertUser,
  type FinancialResult, type InsertFinancialResult,
  type CareerResult, type InsertCareerResult,
} from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  createUser(data: InsertUser): Promise<User>;
  getUser(id: number): Promise<User | undefined>;
  createFinancialResult(data: InsertFinancialResult): Promise<FinancialResult>;
  getFinancialResultByUser(userId: number): Promise<FinancialResult | undefined>;
  createCareerResult(data: InsertCareerResult): Promise<CareerResult>;
  getCareerResultByUser(userId: number): Promise<CareerResult | undefined>;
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

  async createFinancialResult(data: InsertFinancialResult): Promise<FinancialResult> {
    const [result] = await db.insert(financialResults).values(data).returning();
    return result;
  }

  async getFinancialResultByUser(userId: number): Promise<FinancialResult | undefined> {
    const [result] = await db.select().from(financialResults).where(eq(financialResults.userId, userId));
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
}

export const storage = new DatabaseStorage();
