"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  sendEmailVerification
} from "firebase/auth";
import { auth, isConfigValid } from "@/firebase/firebase";
import { getUserProfile, createUserProfile, updateUserLastLoginAndVerification, updateUserProfile } from "@/firebase/db";
import { UserProfile } from "@/types/db";

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  isMockMode: boolean;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, displayName: string, role: UserProfile["role"], password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  refreshEmailVerification: () => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isMockMode] = useState(!isConfigValid);

  // Stateful Mock Session Storage fallback for local testing
  const loadMockUser = () => {
    const saved = localStorage.getItem("mock_user");
    if (saved) {
      setUser(JSON.parse(saved));
    }
    setLoading(false);
  };

  useEffect(() => {
    if (!isConfigValid) {
      // Mock Auth observer
      const handler = setTimeout(() => {
        loadMockUser();
      }, 0);
      return () => clearTimeout(handler);
    }

    // Real Firebase Auth observer
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setLoading(true);
      if (firebaseUser) {
        try {
          const profile = await getUserProfile(firebaseUser.uid);
          if (profile) {
            setUser({
              ...profile,
              emailVerified: firebaseUser.emailVerified
            });
            // Asynchronously sync database fields
            updateUserLastLoginAndVerification(firebaseUser.uid, firebaseUser.emailVerified).catch(console.error);
          } else {
            // Profile entry doesn't exist in Firestore yet (e.g. initial Google login)
            const newProfile: UserProfile = {
              id: firebaseUser.uid,
              email: firebaseUser.email || "",
              displayName: firebaseUser.displayName || "Innovator",
              photoURL: firebaseUser.photoURL || `https://api.dicebear.com/7.x/pixel-art/svg?seed=${firebaseUser.uid}`,
              role: "student",
              credits: 10,
              createdAt: new Date(),
              updatedAt: new Date(),
              skills: [],
              interests: [],
              lastLogin: new Date(),
              emailVerified: firebaseUser.emailVerified
            };
            await createUserProfile(newProfile);
            setUser(newProfile);
          }
        } catch (err) {
          console.error("Error retrieving user profile from Firestore:", err);
          // Fallback user if DB query fails
          setUser({
            id: firebaseUser.uid,
            email: firebaseUser.email || "",
            displayName: firebaseUser.displayName || "Innovator User",
            role: "student",
            credits: 5,
            createdAt: new Date(),
            updatedAt: new Date(),
            skills: [],
            interests: [],
            lastLogin: new Date(),
            emailVerified: firebaseUser.emailVerified
          });
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  /* ============================================================================
     1. EMAIL & PASSWORD LOGIN
     ========================================================================== */
  const signInWithEmail = async (email: string, password: string) => {
    if (!isConfigValid) {
      // Mock Login
      const savedMockUsers = JSON.parse(localStorage.getItem("mock_users_db") || "[]");
      const found = savedMockUsers.find((u: { email: string; password?: string }) => u.email === email && u.password === password);
      
      if (found) {
        const profile: UserProfile = {
          id: found.id,
          email: found.email,
          displayName: found.displayName,
          role: found.role,
          credits: found.credits,
          createdAt: found.createdAt,
          updatedAt: new Date(),
          skills: found.skills || [],
          interests: found.interests || [],
          lastLogin: new Date(),
          emailVerified: found.emailVerified ?? false
        };
        setUser(profile);
        localStorage.setItem("mock_user", JSON.stringify(profile));
        return;
      } else {
        // Sample fallback check
        if (email === "alex.rivera@mit.edu" && password === "password123") {
          const profile: UserProfile = {
            id: "mock_user_alex",
            email: "alex.rivera@mit.edu",
            displayName: "Alex Rivera",
            photoURL: "https://api.dicebear.com/7.x/pixel-art/svg?seed=alex",
            role: "student",
            credits: 10,
            createdAt: new Date(),
            updatedAt: new Date(),
            skills: ["React", "AI Prompting"],
            interests: ["HealthTech", "ClimateTech"],
            lastLogin: new Date(),
            emailVerified: true
          };
          setUser(profile);
          localStorage.setItem("mock_user", JSON.stringify(profile));
          return;
        }
        if (email === "admin@innovateai.com" && password === "adminpassword") {
          const profile: UserProfile = {
            id: "mock_user_admin",
            email: "admin@innovateai.com",
            displayName: "System Admin",
            photoURL: "https://api.dicebear.com/7.x/pixel-art/svg?seed=admin",
            role: "admin",
            credits: 999,
            createdAt: new Date(),
            updatedAt: new Date(),
            skills: ["Administration", "Security"],
            interests: ["Metrics", "Management"],
            lastLogin: new Date(),
            emailVerified: true
          };
          setUser(profile);
          localStorage.setItem("mock_user", JSON.stringify(profile));
          return;
        }
        throw new Error("Invalid email or password credentials.");
      }
    }

    // Real Firebase Login
    await signInWithEmailAndPassword(auth, email, password);
  };

  /* ============================================================================
     2. EMAIL & PASSWORD SIGN UP
     ========================================================================== */
  const signUpWithEmail = async (
    email: string, 
    displayName: string, 
    role: UserProfile["role"], 
    password: string
  ) => {
    if (!isConfigValid) {
      // Mock Sign Up
      const mockId = `mock_uid_${Date.now()}`;
      const newMockUser = {
        id: mockId,
        email,
        displayName,
        role,
        password,
        credits: 10,
        createdAt: new Date(),
        skills: [],
        interests: [],
        lastLogin: new Date(),
        emailVerified: false
      };
      
      const savedMockUsers = JSON.parse(localStorage.getItem("mock_users_db") || "[]");
      if (savedMockUsers.some((u: { email: string }) => u.email === email)) {
        throw new Error("An account already exists with this email address.");
      }
      
      savedMockUsers.push(newMockUser);
      localStorage.setItem("mock_users_db", JSON.stringify(savedMockUsers));

      const profile: UserProfile = {
        id: mockId,
        email,
        displayName,
        photoURL: `https://api.dicebear.com/7.x/pixel-art/svg?seed=${mockId}`,
        role,
        credits: 10,
        createdAt: newMockUser.createdAt,
        updatedAt: new Date(),
        skills: [],
        interests: [],
        lastLogin: newMockUser.lastLogin,
        emailVerified: newMockUser.emailVerified
      };
      
      setUser(profile);
      localStorage.setItem("mock_user", JSON.stringify(profile));
      return;
    }

    // Real Firebase Sign Up
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    
    // Send email verification
    try {
      await sendEmailVerification(userCredential.user);
    } catch (verifErr) {
      console.error("Failed to send email verification during registration:", verifErr);
    }

    const newProfile: UserProfile = {
      id: userCredential.user.uid,
      email,
      displayName,
      photoURL: `https://api.dicebear.com/7.x/pixel-art/svg?seed=${userCredential.user.uid}`,
      role,
      credits: 10,
      createdAt: new Date(),
      updatedAt: new Date(),
      skills: [],
      interests: [],
      lastLogin: new Date(),
      emailVerified: false
    };
    await createUserProfile(newProfile);
    setUser(newProfile);
  };

  /* ============================================================================
     3. GOOGLE OAUTH POPUP LOGIN
     ========================================================================== */
  const signInWithGoogle = async () => {
    if (!isConfigValid) {
      // Mock Google OAuth
      const profile: UserProfile = {
        id: "mock_user_google",
        email: "google.innovator@gmail.com",
        displayName: "Google Innovator",
        photoURL: "https://api.dicebear.com/7.x/pixel-art/svg?seed=google",
        role: "developer",
        credits: 10,
        createdAt: new Date(),
        updatedAt: new Date(),
        skills: ["TypeScript", "Next.js"],
        interests: ["DeFi"],
        lastLogin: new Date(),
        emailVerified: true
      };
      setUser(profile);
      localStorage.setItem("mock_user", JSON.stringify(profile));
      return;
    }

    // Real Firebase Google Login
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  /* ============================================================================
     4. LOGOUT
     ========================================================================== */
  const logout = async () => {
    if (!isConfigValid) {
      // Mock Logout
      setUser(null);
      localStorage.removeItem("mock_user");
      return;
    }

    // Real Firebase Logout
    await signOut(auth);
    setUser(null);
  };

  /* ============================================================================
     5. REFRESH & RESEND EMAIL VERIFICATION
     ========================================================================== */
  const refreshEmailVerification = async () => {
    if (!isConfigValid) {
      // Mock Mode: simulate verification toggle
      if (user) {
        const updated = { ...user, emailVerified: true };
        setUser(updated);
        localStorage.setItem("mock_user", JSON.stringify(updated));
        
        // Also update simulated users db if present
        const savedMockUsers = JSON.parse(localStorage.getItem("mock_users_db") || "[]");
        const matchIdx = savedMockUsers.findIndex((u: { id: string }) => u.id === user.id);
        if (matchIdx !== -1) {
          savedMockUsers[matchIdx].emailVerified = true;
          localStorage.setItem("mock_users_db", JSON.stringify(savedMockUsers));
        }
      }
      return;
    }

    const firebaseUser = auth.currentUser;
    if (firebaseUser) {
      await firebaseUser.reload();
      const freshUser = auth.currentUser;
      if (freshUser) {
        setUser(prev => prev ? { ...prev, emailVerified: freshUser.emailVerified } : null);
        try {
          await updateUserProfile(freshUser.uid, { emailVerified: freshUser.emailVerified });
        } catch (err) {
          console.error("Failed to sync updated emailVerified in Firestore:", err);
        }
      }
    }
  };

  const resendVerificationEmail = async () => {
    if (!isConfigValid) {
      console.log("Mock Mode: Simulating resend email verification.");
      return;
    }
    const firebaseUser = auth.currentUser;
    if (firebaseUser) {
      await sendEmailVerification(firebaseUser);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isMockMode,
        signInWithEmail,
        signUpWithEmail,
        signInWithGoogle,
        logout,
        refreshEmailVerification,
        resendVerificationEmail
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
