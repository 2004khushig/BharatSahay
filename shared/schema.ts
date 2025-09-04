import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  phone: text("phone").notNull().unique(),
  language: text("language").notNull().default("hi"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const loanApplications = pgTable("loan_applications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  purpose: text("purpose"),
  status: text("status").notNull().default("pending"), // pending, approved, rejected, disbursed
  currentStep: text("current_step").notNull().default("personal_info"), // personal_info, documents, review, completed
  submittedAt: timestamp("submitted_at").defaultNow(),
  reviewedAt: timestamp("reviewed_at"),
});

export const documents = pgTable("documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  applicationId: varchar("application_id").notNull().references(() => loanApplications.id),
  type: text("type").notNull(), // aadhaar_front, aadhaar_back, pan, bank_statement
  filename: text("filename").notNull(),
  extractedData: text("extracted_data"), // JSON string of OCR results
  verified: boolean("verified").default(false),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
});

export const loans = pgTable("loans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  applicationId: varchar("application_id").notNull().references(() => loanApplications.id),
  principalAmount: decimal("principal_amount", { precision: 10, scale: 2 }).notNull(),
  interestRate: decimal("interest_rate", { precision: 5, scale: 2 }).notNull(),
  tenure: text("tenure").notNull(), // in months
  monthlyEMI: decimal("monthly_emi", { precision: 10, scale: 2 }).notNull(),
  outstandingAmount: decimal("outstanding_amount", { precision: 10, scale: 2 }).notNull(),
  nextDueDate: timestamp("next_due_date"),
  disbursedAt: timestamp("disbursed_at").defaultNow(),
});

export const repayments = pgTable("repayments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  loanId: varchar("loan_id").notNull().references(() => loans.id),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  paymentDate: timestamp("payment_date").defaultNow(),
  status: text("status").notNull().default("completed"), // completed, failed, pending
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  name: true,
  phone: true,
  language: true,
});

export const insertLoanApplicationSchema = createInsertSchema(loanApplications).pick({
  userId: true,
  amount: true,
  purpose: true,
});

export const insertDocumentSchema = createInsertSchema(documents).pick({
  applicationId: true,
  type: true,
  filename: true,
  extractedData: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type LoanApplication = typeof loanApplications.$inferSelect;
export type InsertLoanApplication = z.infer<typeof insertLoanApplicationSchema>;
export type Document = typeof documents.$inferSelect;
export type InsertDocument = z.infer<typeof insertDocumentSchema>;
export type Loan = typeof loans.$inferSelect;
export type Repayment = typeof repayments.$inferSelect;
