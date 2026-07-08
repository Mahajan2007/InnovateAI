import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  addDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit, 
  serverTimestamp,
  increment,
  updateDoc
} from "firebase/firestore";
import { db, isConfigValid } from "./firebase";
import { 
  UserProfile, 
  ProblemBlueprint, 
  SavedProblem, 
  SearchQuery, 
  Category 
} from "@/types/db";

// Helper check
const checkDb = () => {
  if (!isConfigValid) {
    throw new Error("Firestore database operation failed: Firebase config is not initialized.");
  }
};

/* ============================================================================
   1. USER PROFILE SERVICES
   ========================================================================== */

export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  checkDb();
  const docRef = doc(db, "users", userId);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return docSnap.data() as UserProfile;
  }
  return null;
}

export async function createUserProfile(profile: Omit<UserProfile, "createdAt" | "updatedAt">): Promise<void> {
  checkDb();
  const docRef = doc(db, "users", profile.id);
  await setDoc(docRef, {
    ...profile,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateUserProfile(userId: string, data: Partial<Omit<UserProfile, "id" | "createdAt" | "updatedAt">>): Promise<void> {
  checkDb();
  const docRef = doc(db, "users", userId);
  await updateDoc(docRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

/* ============================================================================
   2. PROBLEM BLUEPRINT SERVICES
   ========================================================================== */

export async function getProblemBlueprint(problemId: string): Promise<ProblemBlueprint | null> {
  checkDb();
  const docRef = doc(db, "problems", problemId);
  const docSnap = await getDoc(docRef);
  
  if (docSnap.exists()) {
    // Increment view count asynchronously
    updateDoc(docRef, { viewsCount: increment(1) }).catch(console.error);
    return docSnap.data() as ProblemBlueprint;
  }
  return null;
}

export async function getAllProblems(limitCount = 20): Promise<ProblemBlueprint[]> {
  checkDb();
  const colRef = collection(db, "problems");
  const q = query(colRef, orderBy("createdAt", "desc"), limit(limitCount));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as ProblemBlueprint);
}

export async function getProblemsByCategory(categoryId: string): Promise<ProblemBlueprint[]> {
  checkDb();
  const colRef = collection(db, "problems");
  const q = query(colRef, where("category", "==", categoryId), orderBy("createdAt", "desc"));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as ProblemBlueprint);
}

export async function createProblemBlueprint(blueprint: Omit<ProblemBlueprint, "id" | "createdAt" | "viewsCount" | "savesCount">): Promise<string> {
  checkDb();
  const colRef = collection(db, "problems");
  const docRef = await addDoc(colRef, {
    ...blueprint,
    viewsCount: 0,
    savesCount: 0,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

/* ============================================================================
   3. SAVED PROBLEM (LIBRARY) SERVICES
   ========================================================================== */

export async function saveProblem(userId: string, problemId: string, notes = ""): Promise<string> {
  checkDb();
  const colRef = collection(db, "savedProblems");
  
  // 1. Save entry
  const docRef = await addDoc(colRef, {
    userId,
    problemId,
    notes,
    status: "idea",
    savedAt: serverTimestamp(),
  });

  // 2. Increment saves count on the problem document
  const problemRef = doc(db, "problems", problemId);
  await updateDoc(problemRef, { savesCount: increment(1) }).catch(console.error);

  return docRef.id;
}

export async function unsaveProblem(savedProblemId: string, problemId: string): Promise<void> {
  checkDb();
  // 1. Delete entry
  const docRef = doc(db, "savedProblems", savedProblemId);
  await deleteDoc(docRef);

  // 2. Decrement saves count on the problem document
  const problemRef = doc(db, "problems", problemId);
  await updateDoc(problemRef, { savesCount: increment(-1) }).catch(console.error);
}

export async function getSavedProblemsByUser(userId: string): Promise<SavedProblem[]> {
  checkDb();
  const colRef = collection(db, "savedProblems");
  const q = query(colRef, where("userId", "==", userId), orderBy("savedAt", "desc"));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as SavedProblem);
}

/* ============================================================================
   4. SEARCH HISTORY SERVICES
   ========================================================================== */

export async function logSearchQuery(userId: string, queryText: string, industry: string, difficulty: string): Promise<void> {
  checkDb();
  const colRef = collection(db, "searchHistory");
  await addDoc(colRef, {
    userId,
    query: queryText,
    industry,
    difficulty,
    searchedAt: serverTimestamp(),
  });
}

export async function getSearchHistoryByUser(userId: string, limitCount = 10): Promise<SearchQuery[]> {
  checkDb();
  const colRef = collection(db, "searchHistory");
  const q = query(colRef, where("userId", "==", userId), orderBy("searchedAt", "desc"), limit(limitCount));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as SearchQuery);
}

/* ============================================================================
   5. CATEGORY SERVICES
   ========================================================================== */

export async function getAllCategories(): Promise<Category[]> {
  checkDb();
  const colRef = collection(db, "categories");
  const q = query(colRef, orderBy("name", "asc"));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as Category);
}

export async function updateUserLastLoginAndVerification(userId: string, emailVerified: boolean): Promise<void> {
  checkDb();
  const docRef = doc(db, "users", userId);
  await updateDoc(docRef, {
    lastLogin: serverTimestamp(),
    emailVerified: emailVerified,
    updatedAt: serverTimestamp(),
  });
}
