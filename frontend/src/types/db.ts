export interface UserProfile {
  id: string; // matches Firebase Auth UID
  email: string;
  displayName: string;
  photoURL?: string;
  role: "student" | "developer" | "researcher" | "startup" | "admin";
  credits: number; // For tracking AI blueprint generation limits
  createdAt: unknown; // Firestore Timestamp
  updatedAt: unknown; // Firestore Timestamp
  skills?: string[];
  interests?: string[];
  lastLogin?: unknown;
  emailVerified?: boolean;
}

export interface Milestone {
  id: string;
  task: string;
  phase: string; // e.g. "Phase 1: Setup", "Phase 2: MVP"
}

export interface ReferenceResource {
  title: string;
  type: "Public Dataset" | "Government Open Data" | "Kaggle Dataset" | "API" | "GitHub Repository" | "Research Paper" | "Documentation";
  link: string;
  fitExplanation: string;
}

export interface ProblemBlueprint {
  id: string;
  title: string;
  problemStatement: string;
  category: string; // matches category.id e.g. "climatetech"
  targetAudience: string;
  aiSolution: string;
  techStack: string[];
  keyFeatures: string[];
  monetization: string[];
  milestones: Milestone[];
  difficulty: "Easy" | "Moderate" | "Advanced";
  systemArchitecture?: string;
  databaseDesign?: string;
  apis?: { path: string; method: string; description: string }[];
  sdgGoals?: string[]; // Sustainable Development Goals e.g. ["Goal 13: Climate Action"]
  currentSolutions?: string[]; // Legacy workarounds/competitors
  viewsCount: number;
  savesCount: number;
  creatorId: string; // "ai-mentor" or specific user.id
  createdAt: unknown; // Firestore Timestamp
  recommendations?: ReferenceResource[];
}

export interface SavedProblem {
  id: string; // document auto ID
  userId: string; // references user.id
  problemId: string; // references problem.id
  savedAt: unknown; // Firestore Timestamp
  notes?: string; // Optional user-written notes or ideas
  status: "idea" | "in-progress" | "completed";
}

export interface SearchQuery {
  id: string;
  userId: string; // references user.id or "guest"
  query: string; // keyword searched
  industry: string; // category selected
  difficulty: string; // difficulty level selected
  searchedAt: unknown; // Firestore Timestamp
}

export interface Category {
  id: string; // e.g., "climatetech"
  name: string; // e.g., "ClimateTech & Sustainability"
  description: string;
  iconName: string; // Name reference for render mapping e.g. "Sun" or "Leaf"
  createdAt: unknown; // Firestore Timestamp
}
