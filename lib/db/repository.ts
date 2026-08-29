import fs from 'fs';
import path from 'path';
import {
  DatabaseSchema,
  User,
  CreditTransaction,
  UploadedFile,
  ProcessingJob,
  JobStatus,
  JobType,
  JobParameters,
} from './types';

const DATA_DIR = path.join(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'pixelforge.db.json');

export const DEFAULT_DEMO_USER_ID = 'usr_demo_pixelforge';

const DEFAULT_DEMO_USER: User = {
  id: DEFAULT_DEMO_USER_ID,
  email: 'creator@pixelforge.ai',
  name: 'Demo Creator',
  avatarUrl: '',
  creditsBalance: 100,
  tier: 'pro',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

class DatabaseRepository {
  private data: DatabaseSchema;
  private isInitialized = false;

  constructor() {
    this.data = {
      users: {},
      transactions: {},
      files: {},
      jobs: {},
    };
  }

  private init() {
    if (this.isInitialized) return;

    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }

      if (fs.existsSync(DB_FILE)) {
        const fileContent = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(fileContent);
      } else {
        this.data = {
          users: {
            [DEFAULT_DEMO_USER_ID]: { ...DEFAULT_DEMO_USER },
          },
          transactions: {
            tx_initial: {
              id: 'tx_initial',
              userId: DEFAULT_DEMO_USER_ID,
              amount: 100,
              balanceAfter: 100,
              type: 'signup_bonus',
              description: 'Welcome bonus (100 free AI studio credits)',
              createdAt: new Date().toISOString(),
            },
          },
          files: {},
          jobs: {},
        };
        this.save();
      }

      // Ensure demo user exists
      if (!this.data.users[DEFAULT_DEMO_USER_ID]) {
        this.data.users[DEFAULT_DEMO_USER_ID] = { ...DEFAULT_DEMO_USER };
        this.save();
      }
    } catch (err) {
      console.error('[PixelForge DB] Failed to load database file:', err);
    } finally {
      this.isInitialized = true;
    }
  }

  private save() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('[PixelForge DB] Failed to save database file:', err);
    }
  }

  // ── User Operations ──────────────────────────────────────────
  public getUser(id: string = DEFAULT_DEMO_USER_ID): User {
    this.init();
    const user = this.data.users[id];
    if (!user) {
      // Auto-create or return default
      return this.data.users[DEFAULT_DEMO_USER_ID] || DEFAULT_DEMO_USER;
    }
    return user;
  }

  public updateUser(user: User): User {
    this.init();
    user.updatedAt = new Date().toISOString();
    this.data.users[user.id] = user;
    this.save();
    return user;
  }

  // ── Credit Operations ────────────────────────────────────────
  public deductCredits(
    userId: string,
    amount: number,
    jobId: string,
    description: string,
  ): { success: boolean; balance: number; error?: string } {
    this.init();
    const user = this.getUser(userId);

    if (user.creditsBalance < amount) {
      return {
        success: false,
        balance: user.creditsBalance,
        error: `Insufficient credits. Required: ${amount}, Available: ${user.creditsBalance}`,
      };
    }

    user.creditsBalance -= amount;
    user.updatedAt = new Date().toISOString();
    this.data.users[userId] = user;

    const txId = `tx_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const tx: CreditTransaction = {
      id: txId,
      userId,
      amount: -amount,
      balanceAfter: user.creditsBalance,
      type: 'job_debit',
      jobId,
      description,
      createdAt: new Date().toISOString(),
    };

    this.data.transactions[txId] = tx;
    this.save();

    return { success: true, balance: user.creditsBalance };
  }

  public refundCredits(
    userId: string,
    amount: number,
    jobId: string,
    reason: string,
  ): { success: boolean; balance: number } {
    this.init();
    const user = this.getUser(userId);

    user.creditsBalance += amount;
    user.updatedAt = new Date().toISOString();
    this.data.users[userId] = user;

    const txId = `tx_ref_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const tx: CreditTransaction = {
      id: txId,
      userId,
      amount,
      balanceAfter: user.creditsBalance,
      type: 'refund',
      jobId,
      description: `Refund for failed job ${jobId}: ${reason}`,
      createdAt: new Date().toISOString(),
    };

    this.data.transactions[txId] = tx;
    this.save();

    return { success: true, balance: user.creditsBalance };
  }

  public addCredits(
    userId: string,
    amount: number,
    description: string = 'Credit top-up',
  ): { success: boolean; balance: number } {
    this.init();
    const user = this.getUser(userId);

    user.creditsBalance += amount;
    user.updatedAt = new Date().toISOString();
    this.data.users[userId] = user;

    const txId = `tx_top_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const tx: CreditTransaction = {
      id: txId,
      userId,
      amount,
      balanceAfter: user.creditsBalance,
      type: 'purchase',
      description,
      createdAt: new Date().toISOString(),
    };

    this.data.transactions[txId] = tx;
    this.save();

    return { success: true, balance: user.creditsBalance };
  }

  // ── File Operations ──────────────────────────────────────────
  public createFile(file: Omit<UploadedFile, 'id' | 'createdAt'>): UploadedFile {
    this.init();
    const id = `file_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const newFile: UploadedFile = {
      ...file,
      id,
      createdAt: new Date().toISOString(),
    };
    this.data.files[id] = newFile;
    this.save();
    return newFile;
  }

  public getFile(id: string): UploadedFile | null {
    this.init();
    return this.data.files[id] || null;
  }

  // ── Job Operations ───────────────────────────────────────────
  public createJob(jobData: {
    userId: string;
    type: JobType;
    originalFileId: string;
    originalFileUrl: string;
    originalFileName: string;
    originalFileSize: number;
    originalMimeType: string;
    parameters: JobParameters;
    creditCost: number;
    providerName: string;
  }): ProcessingJob {
    this.init();
    const id = `job_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const newJob: ProcessingJob = {
      id,
      userId: jobData.userId,
      type: jobData.type,
      status: 'queued',
      progress: 0,
      statusMessage: 'Queued in AI processing pipeline...',
      originalFileId: jobData.originalFileId,
      originalFileUrl: jobData.originalFileUrl,
      originalFileName: jobData.originalFileName,
      originalFileSize: jobData.originalFileSize,
      originalMimeType: jobData.originalMimeType,
      parameters: jobData.parameters,
      creditCost: jobData.creditCost,
      refunded: false,
      providerName: jobData.providerName,
      createdAt: new Date().toISOString(),
    };

    this.data.jobs[id] = newJob;
    this.save();
    return newJob;
  }

  public getJob(id: string): ProcessingJob | null {
    this.init();
    return this.data.jobs[id] || null;
  }

  public updateJob(
    id: string,
    updates: Partial<Omit<ProcessingJob, 'id' | 'createdAt'>>,
  ): ProcessingJob | null {
    this.init();
    const existing = this.data.jobs[id];
    if (!existing) return null;

    const updated: ProcessingJob = {
      ...existing,
      ...updates,
    };

    this.data.jobs[id] = updated;
    this.save();
    return updated;
  }

  public listJobs(userId: string = DEFAULT_DEMO_USER_ID): ProcessingJob[] {
    this.init();
    return Object.values(this.data.jobs)
      .filter((j) => j.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public listTransactions(userId: string = DEFAULT_DEMO_USER_ID): CreditTransaction[] {
    this.init();
    return Object.values(this.data.transactions)
      .filter((t) => t.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
}

// Global Singleton pattern
declare global {
  var __pixelForgeDb: DatabaseRepository | undefined;
}

export const db = global.__pixelForgeDb || (global.__pixelForgeDb = new DatabaseRepository());
