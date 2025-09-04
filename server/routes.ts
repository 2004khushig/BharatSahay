import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertLoanApplicationSchema, insertDocumentSchema } from "@shared/schema";
import multer from "multer";
import path from "path";

interface MulterRequest extends Request {
  file?: Express.Multer.File;
}

const upload = multer({ 
  storage: multer.diskStorage({
    destination: 'uploads/',
    filename: (req: Request, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => {
      cb(null, Date.now() + '-' + file.originalname);
    }
  }),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // User routes
  app.post("/api/users", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByPhone(userData.phone);
      if (existingUser) {
        return res.json(existingUser);
      }
      
      const user = await storage.createUser(userData);
      res.json(user);
    } catch (error) {
      res.status(400).json({ message: "Invalid user data" });
    }
  });

  app.get("/api/users/:id", async (req, res) => {
    const user = await storage.getUser(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user);
  });

  app.patch("/api/users/:id", async (req, res) => {
    const user = await storage.updateUser(req.params.id, req.body);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user);
  });

  // Loan application routes
  app.post("/api/loan-applications", async (req, res) => {
    try {
      const applicationData = insertLoanApplicationSchema.parse(req.body);
      const application = await storage.createLoanApplication(applicationData);
      res.json(application);
    } catch (error) {
      res.status(400).json({ message: "Invalid application data" });
    }
  });

  app.get("/api/loan-applications/user/:userId", async (req, res) => {
    const applications = await storage.getLoanApplicationsByUser(req.params.userId);
    res.json(applications);
  });

  app.get("/api/loan-applications/:id", async (req, res) => {
    const application = await storage.getLoanApplication(req.params.id);
    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }
    res.json(application);
  });

  app.patch("/api/loan-applications/:id", async (req, res) => {
    const application = await storage.updateLoanApplication(req.params.id, req.body);
    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }
    res.json(application);
  });

  // Document upload routes
  app.post("/api/documents/upload", upload.single('document'), async (req: MulterRequest, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const { applicationId, type } = req.body;
      
      // Simulate OCR processing
      const extractedData = {
        name: type === 'aadhaar_front' ? 'राज कुमार शर्मा' : undefined,
        number: type === 'aadhaar_front' ? '**** **** 1234' : type === 'pan' ? 'ABCDE1234F' : undefined,
        address: type === 'aadhaar_back' ? 'गांव पोस्ट, जिला, राज्य' : undefined
      };

      const documentData = {
        applicationId,
        type,
        filename: req.file!.filename,
        extractedData: JSON.stringify(extractedData)
      };

      const document = await storage.createDocument(documentData);
      res.json(document);
    } catch (error) {
      res.status(400).json({ message: "Document upload failed" });
    }
  });

  app.get("/api/documents/application/:applicationId", async (req, res) => {
    const documents = await storage.getDocumentsByApplication(req.params.applicationId);
    res.json(documents);
  });

  // Loan routes
  app.get("/api/loans/user/:userId", async (req, res) => {
    const loans = await storage.getLoansByUser(req.params.userId);
    res.json(loans);
  });

  app.get("/api/loans/application/:applicationId", async (req, res) => {
    const loan = await storage.getLoanByApplication(req.params.applicationId);
    if (!loan) {
      return res.status(404).json({ message: "Loan not found" });
    }
    res.json(loan);
  });

  // Voice assistant route
  app.post("/api/voice/process", async (req, res) => {
    try {
      const { text, language = 'hi' } = req.body;
      
      // Simple intent recognition
      let response = "मैं आपकी मदद कर सकता हूं।";
      let action = null;

      if (text.includes('लोन') || text.includes('loan')) {
        response = "क्या आप नया लोन अप्लाई करना चाहते हैं?";
        action = 'new_loan';
      } else if (text.includes('स्थिति') || text.includes('status')) {
        response = "आपका लोन स्वीकृत है। अगली किस्त 15 नवंबर को है।";
        action = 'check_status';
      } else if (text.includes('दस्तावेज') || text.includes('document')) {
        response = "आधार कार्ड और पैन कार्ड की जरूरत है।";
        action = 'documents_help';
      }

      res.json({ response, action, language });
    } catch (error) {
      res.status(400).json({ message: "Voice processing failed" });
    }
  });

  // Sync route for offline data
  app.post("/api/sync", async (req, res) => {
    try {
      const { data, type } = req.body;
      
      // Process offline data
      let result = null;
      
      switch (type) {
        case 'loan_application':
          result = await storage.createLoanApplication(data);
          break;
        case 'document':
          result = await storage.createDocument(data);
          break;
        default:
          return res.status(400).json({ message: "Unknown sync type" });
      }
      
      res.json(result);
    } catch (error) {
      res.status(400).json({ message: "Sync failed" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
