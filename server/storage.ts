import { 
  type User, 
  type InsertUser, 
  type LoanApplication, 
  type InsertLoanApplication,
  type Document,
  type InsertDocument,
  type Loan,
  type Repayment
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByPhone(phone: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;

  // Loan application operations
  getLoanApplication(id: string): Promise<LoanApplication | undefined>;
  getLoanApplicationsByUser(userId: string): Promise<LoanApplication[]>;
  createLoanApplication(application: InsertLoanApplication): Promise<LoanApplication>;
  updateLoanApplication(id: string, updates: Partial<LoanApplication>): Promise<LoanApplication | undefined>;

  // Document operations
  getDocumentsByApplication(applicationId: string): Promise<Document[]>;
  createDocument(document: InsertDocument): Promise<Document>;
  updateDocument(id: string, updates: Partial<Document>): Promise<Document | undefined>;

  // Loan operations
  getLoanByApplication(applicationId: string): Promise<Loan | undefined>;
  getLoansByUser(userId: string): Promise<Loan[]>;
  createLoan(loan: Omit<Loan, "id">): Promise<Loan>;

  // Repayment operations
  getRepaymentsByLoan(loanId: string): Promise<Repayment[]>;
  createRepayment(repayment: Omit<Repayment, "id">): Promise<Repayment>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private loanApplications: Map<string, LoanApplication>;
  private documents: Map<string, Document>;
  private loans: Map<string, Loan>;
  private repayments: Map<string, Repayment>;

  constructor() {
    this.users = new Map();
    this.loanApplications = new Map();
    this.documents = new Map();
    this.loans = new Map();
    this.repayments = new Map();

    // Seed with sample data
    this.seedData();
  }

  private seedData() {
    // Create a sample user
    const sampleUser: User = {
      id: "user-1",
      name: "राज कुमार शर्मा",
      phone: "9876543210",
      language: "hi",
      createdAt: new Date(),
    };
    this.users.set(sampleUser.id, sampleUser);

    // Create a sample loan application
    const sampleApplication: LoanApplication = {
      id: "app-1",
      userId: "user-1",
      amount: "50000",
      purpose: "व्यक्तिगत लोन",
      status: "approved",
      currentStep: "completed",
      submittedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
      reviewedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
    };
    this.loanApplications.set(sampleApplication.id, sampleApplication);

    // Create a sample loan
    const sampleLoan: Loan = {
      id: "loan-1",
      applicationId: "app-1",
      principalAmount: "50000",
      interestRate: "12.5",
      tenure: "12",
      monthlyEMI: "2500",
      outstandingAmount: "35000",
      nextDueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days from now
      disbursedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
    };
    this.loans.set(sampleLoan.id, sampleLoan);
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByPhone(phone: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.phone === phone);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      language: insertUser.language || 'hi',
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getLoanApplication(id: string): Promise<LoanApplication | undefined> {
    return this.loanApplications.get(id);
  }

  async getLoanApplicationsByUser(userId: string): Promise<LoanApplication[]> {
    return Array.from(this.loanApplications.values()).filter(app => app.userId === userId);
  }

  async createLoanApplication(insertApplication: InsertLoanApplication): Promise<LoanApplication> {
    const id = randomUUID();
    const application: LoanApplication = {
      ...insertApplication,
      id,
      purpose: insertApplication.purpose || null,
      status: "pending",
      currentStep: "personal_info",
      submittedAt: new Date(),
      reviewedAt: null,
    };
    this.loanApplications.set(id, application);
    return application;
  }

  async updateLoanApplication(id: string, updates: Partial<LoanApplication>): Promise<LoanApplication | undefined> {
    const application = this.loanApplications.get(id);
    if (!application) return undefined;
    
    const updatedApplication = { ...application, ...updates };
    this.loanApplications.set(id, updatedApplication);
    return updatedApplication;
  }

  async getDocumentsByApplication(applicationId: string): Promise<Document[]> {
    return Array.from(this.documents.values()).filter(doc => doc.applicationId === applicationId);
  }

  async createDocument(insertDocument: InsertDocument): Promise<Document> {
    const id = randomUUID();
    const document: Document = {
      ...insertDocument,
      id,
      extractedData: insertDocument.extractedData || null,
      verified: false,
      uploadedAt: new Date(),
    };
    this.documents.set(id, document);
    return document;
  }

  async updateDocument(id: string, updates: Partial<Document>): Promise<Document | undefined> {
    const document = this.documents.get(id);
    if (!document) return undefined;
    
    const updatedDocument = { ...document, ...updates };
    this.documents.set(id, updatedDocument);
    return updatedDocument;
  }

  async getLoanByApplication(applicationId: string): Promise<Loan | undefined> {
    return Array.from(this.loans.values()).find(loan => loan.applicationId === applicationId);
  }

  async getLoansByUser(userId: string): Promise<Loan[]> {
    const userApplications = await this.getLoanApplicationsByUser(userId);
    const applicationIds = userApplications.map(app => app.id);
    return Array.from(this.loans.values()).filter(loan => applicationIds.includes(loan.applicationId));
  }

  async createLoan(loanData: Omit<Loan, "id">): Promise<Loan> {
    const id = randomUUID();
    const loan: Loan = { ...loanData, id };
    this.loans.set(id, loan);
    return loan;
  }

  async getRepaymentsByLoan(loanId: string): Promise<Repayment[]> {
    return Array.from(this.repayments.values()).filter(repayment => repayment.loanId === loanId);
  }

  async createRepayment(repaymentData: Omit<Repayment, "id">): Promise<Repayment> {
    const id = randomUUID();
    const repayment: Repayment = { ...repaymentData, id };
    this.repayments.set(id, repayment);
    return repayment;
  }
}

export const storage = new MemStorage();
