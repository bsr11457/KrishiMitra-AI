import fs from 'fs';
import path from 'path';
import mongoose, { Schema, model } from 'mongoose';
import type {
  ChatMessageItem,
  CropRecommendationRecord,
  DiseaseScanResult,
  FarmerUser,
  LanguageCode,
} from '../../src/types/index.ts';

export interface StoredUser extends FarmerUser {
  passwordHash: string;
}

interface LocalDatabaseShape {
  users: StoredUser[];
  diseaseScans: DiseaseScanResult[];
  cropRecommendations: CropRecommendationRecord[];
  weatherHistory: Array<{
    location: string;
    weatherData: unknown;
    updatedAt: string;
  }>;
  chatHistory: Record<string, ChatMessageItem[]>;
}

const UserSchema = new Schema(
  {
    userId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, index: true },
    mobile: { type: String, required: true, unique: true, index: true },
    passwordHash: { type: String, required: true },
    state: { type: String, required: true },
    district: { type: String, required: true },
    village: { type: String, default: '' },
    preferredLanguage: { type: String, enum: ['en', 'hi', 'te', 'kn'], default: 'en' },
    selectedCrops: { type: [String], default: [] },
  },
  { timestamps: true }
);

const DiseaseScanSchema = new Schema(
  {
    scanId: { type: String, required: true, unique: true, index: true },
    userId: { type: String, index: true },
    cropName: { type: String, required: true },
    imagePreview: { type: String },
    isClearPlantImage: { type: Boolean, required: true },
    unableToIdentify: { type: Boolean, required: true },
    predictedDisease: { type: String, required: true },
    confidence: { type: Number, required: true },
    uncertaintyNote: { type: String, required: true },
    analysisSource: { type: String, required: true },
    mlTopPredictions: { type: [{ label: String, score: Number }], default: [] },
    diseaseCategory: { type: String, required: true },
    symptoms: { type: [String], default: [] },
    possibleCauses: { type: [String], default: [] },
    preventiveMeasures: { type: [String], default: [] },
    treatmentOptions: { type: [String], default: [] },
    whenToConsultExpert: { type: String, default: '' },
    disclaimer: { type: String, default: '' },
    language: { type: String, default: 'en' },
  },
  { timestamps: true }
);
DiseaseScanSchema.index({ userId: 1, createdAt: -1 });

const CropRecommendationSchema = new Schema(
  {
    recommendationId: { type: String, required: true, unique: true, index: true },
    userId: { type: String, index: true },
    input: { type: Schema.Types.Mixed, required: true },
    recommendedCrops: { type: [Schema.Types.Mixed], default: [] },
    explanationSummary: { type: String, default: '' },
    disclaimer: { type: String, default: '' },
  },
  { timestamps: true }
);
CropRecommendationSchema.index({ userId: 1, createdAt: -1 });

const WeatherHistorySchema = new Schema(
  {
    location: { type: String, required: true, index: true },
    weatherData: { type: Schema.Types.Mixed, required: true },
    updatedAt: { type: String, required: true },
  },
  { timestamps: true }
);

const ChatHistorySchema = new Schema(
  {
    userId: { type: String, required: true, unique: true, index: true },
    messages: { type: [Schema.Types.Mixed], default: [] },
  },
  { timestamps: true }
);

const UserModel = mongoose.models.User || model('User', UserSchema);
const DiseaseScanModel = mongoose.models.DiseaseScan || model('DiseaseScan', DiseaseScanSchema);
const CropRecommendationModel =
  mongoose.models.CropRecommendation || model('CropRecommendation', CropRecommendationSchema);
const WeatherHistoryModel =
  mongoose.models.WeatherHistory || model('WeatherHistory', WeatherHistorySchema);
const ChatHistoryModel = mongoose.models.ChatHistory || model('ChatHistory', ChatHistorySchema);

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DATA_FILE = path.join(DATA_DIR, 'krishimitra-db.json');

let usingMongo = false;

function readLocalDb(): LocalDatabaseShape {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DATA_FILE)) {
      const initial: LocalDatabaseShape = {
        users: [],
        diseaseScans: [],
        cropRecommendations: [],
        weatherHistory: [],
        chatHistory: {},
      };
      fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2), 'utf8');
      return initial;
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw) as LocalDatabaseShape;
  } catch {
    return {
      users: [],
      diseaseScans: [],
      cropRecommendations: [],
      weatherHistory: [],
      chatHistory: {},
    };
  }
}

function writeLocalDb(data: LocalDatabaseShape): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${DATA_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpFile, DATA_FILE);
}

export async function connectDatabase(): Promise<{ mode: 'mongodb' | 'local-file' }> {
  const mongoUri = process.env.MONGODB_URI?.trim();
  if (mongoUri) {
    try {
      await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
      usingMongo = true;
      console.log('[DB] Connected to MongoDB Atlas');
      return { mode: 'mongodb' };
    } catch (err) {
      console.warn('[DB] MongoDB connection failed, falling back to local persistent storage:', err);
    }
  }
  readLocalDb();
  console.log('[DB] Using local server-side persistent storage (.data/krishimitra-db.json)');
  return { mode: 'local-file' };
}

export function sanitizeUser(u: StoredUser): FarmerUser {
  return {
    userId: u.userId,
    name: u.name,
    email: u.email,
    mobile: u.mobile,
    state: u.state,
    district: u.district,
    village: u.village,
    preferredLanguage: u.preferredLanguage,
    selectedCrops: u.selectedCrops || [],
    createdAt: u.createdAt,
  };
}

export const dbRepo = {
  async findUserByIdentifier(identifier: string): Promise<StoredUser | null> {
    const clean = identifier.trim().toLowerCase();
    const digitsOnly = identifier.replace(/\D/g, '');
    if (usingMongo) {
      const doc = await UserModel.findOne({
        $or: [{ email: clean }, ...(digitsOnly ? [{ mobile: digitsOnly }, { mobile: identifier.trim() }] : [])],
      }).lean();
      return doc ? (doc as unknown as StoredUser) : null;
    }
    const db = readLocalDb();
    return (
      db.users.find(
        (u) =>
          u.email.toLowerCase() === clean ||
          (digitsOnly.length >= 6 && u.mobile.replace(/\D/g, '') === digitsOnly)
      ) ?? null
    );
  },

  async findUserById(userId: string): Promise<StoredUser | null> {
    if (usingMongo) {
      const doc = await UserModel.findOne({ userId }).lean();
      return doc ? (doc as unknown as StoredUser) : null;
    }
    const db = readLocalDb();
    return db.users.find((u) => u.userId === userId) ?? null;
  },

  async createUser(user: StoredUser): Promise<StoredUser> {
    if (usingMongo) {
      const created = await UserModel.create(user);
      return created.toObject() as unknown as StoredUser;
    }
    const db = readLocalDb();
    db.users.push(user);
    writeLocalDb(db);
    return user;
  },

  async updateUser(
    userId: string,
    patch: Partial<{
      name: string;
      mobile: string;
      state: string;
      district: string;
      village: string;
      preferredLanguage: LanguageCode;
      selectedCrops: string[];
      passwordHash: string;
    }>
  ): Promise<StoredUser | null> {
    if (usingMongo) {
      const updated = await UserModel.findOneAndUpdate({ userId }, { $set: patch }, { new: true }).lean();
      return updated ? (updated as unknown as StoredUser) : null;
    }
    const db = readLocalDb();
    const idx = db.users.findIndex((u) => u.userId === userId);
    if (idx === -1) return null;
    db.users[idx] = { ...db.users[idx], ...patch };
    writeLocalDb(db);
    return db.users[idx];
  },

  async deleteUserCascade(userId: string): Promise<boolean> {
    if (usingMongo) {
      await Promise.all([
        UserModel.deleteOne({ userId }),
        DiseaseScanModel.deleteMany({ userId }),
        CropRecommendationModel.deleteMany({ userId }),
        ChatHistoryModel.deleteOne({ userId }),
      ]);
      return true;
    }
    const db = readLocalDb();
    const before = db.users.length;
    db.users = db.users.filter((u) => u.userId !== userId);
    db.diseaseScans = db.diseaseScans.filter((s) => s.userId !== userId);
    db.cropRecommendations = db.cropRecommendations.filter((r) => r.userId !== userId);
    delete db.chatHistory[userId];
    writeLocalDb(db);
    return db.users.length < before;
  },

  async saveDiseaseScan(scan: DiseaseScanResult): Promise<DiseaseScanResult> {
    if (usingMongo) {
      const created = await DiseaseScanModel.create(scan);
      return created.toObject() as unknown as DiseaseScanResult;
    }
    const db = readLocalDb();
    db.diseaseScans.unshift(scan);
    if (db.diseaseScans.length > 200) db.diseaseScans = db.diseaseScans.slice(0, 200);
    writeLocalDb(db);
    return scan;
  },

  async getDiseaseHistory(userId: string): Promise<DiseaseScanResult[]> {
    if (usingMongo) {
      const rows = await DiseaseScanModel.find({ userId }).sort({ createdAt: -1 }).limit(30).lean();
      return rows as unknown as DiseaseScanResult[];
    }
    const db = readLocalDb();
    return db.diseaseScans
      .filter((s) => s.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 30);
  },

  async deleteDiseaseScan(userId: string, scanId: string): Promise<boolean> {
    if (usingMongo) {
      const res = await DiseaseScanModel.deleteOne({ userId, scanId });
      return res.deletedCount > 0;
    }
    const db = readLocalDb();
    const before = db.diseaseScans.length;
    db.diseaseScans = db.diseaseScans.filter((s) => !(s.userId === userId && s.scanId === scanId));
    writeLocalDb(db);
    return db.diseaseScans.length < before;
  },

  async saveRecommendation(rec: CropRecommendationRecord): Promise<CropRecommendationRecord> {
    if (usingMongo) {
      const created = await CropRecommendationModel.create(rec);
      return created.toObject() as unknown as CropRecommendationRecord;
    }
    const db = readLocalDb();
    db.cropRecommendations.unshift(rec);
    if (db.cropRecommendations.length > 100) db.cropRecommendations = db.cropRecommendations.slice(0, 100);
    writeLocalDb(db);
    return rec;
  },

  async getRecommendationHistory(userId: string): Promise<CropRecommendationRecord[]> {
    if (usingMongo) {
      const rows = await CropRecommendationModel.find({ userId })
        .sort({ createdAt: -1 })
        .limit(20)
        .lean();
      return rows as unknown as CropRecommendationRecord[];
    }
    const db = readLocalDb();
    return db.cropRecommendations
      .filter((r) => r.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 20);
  },

  async saveWeatherHistory(location: string, weatherData: unknown): Promise<void> {
    const updatedAt = new Date().toISOString();
    if (usingMongo) {
      await WeatherHistoryModel.findOneAndUpdate(
        { location: location.toLowerCase() },
        { location: location.toLowerCase(), weatherData, updatedAt },
        { upsert: true }
      );
      return;
    }
    const db = readLocalDb();
    const existingIdx = db.weatherHistory.findIndex(
      (w) => w.location.toLowerCase() === location.toLowerCase()
    );
    if (existingIdx >= 0) {
      db.weatherHistory[existingIdx] = { location, weatherData, updatedAt };
    } else {
      db.weatherHistory.unshift({ location, weatherData, updatedAt });
      if (db.weatherHistory.length > 30) db.weatherHistory = db.weatherHistory.slice(0, 30);
    }
    writeLocalDb(db);
  },

  async getChatHistory(userId: string): Promise<ChatMessageItem[]> {
    if (usingMongo) {
      const doc = await ChatHistoryModel.findOne({ userId }).lean();
      return ((doc as unknown as { messages?: ChatMessageItem[] })?.messages ?? []).slice(-40);
    }
    const db = readLocalDb();
    return (db.chatHistory[userId] ?? []).slice(-40);
  },

  async appendChatMessages(userId: string, newMessages: ChatMessageItem[]): Promise<void> {
    if (usingMongo) {
      const existing = await this.getChatHistory(userId);
      const merged = [...existing, ...newMessages].slice(-40);
      await ChatHistoryModel.findOneAndUpdate(
        { userId },
        { userId, messages: merged },
        { upsert: true }
      );
      return;
    }
    const db = readLocalDb();
    const existing = db.chatHistory[userId] ?? [];
    db.chatHistory[userId] = [...existing, ...newMessages].slice(-40);
    writeLocalDb(db);
  },

  async clearChatHistory(userId: string): Promise<void> {
    if (usingMongo) {
      await ChatHistoryModel.deleteOne({ userId });
      return;
    }
    const db = readLocalDb();
    delete db.chatHistory[userId];
    writeLocalDb(db);
  },
};
