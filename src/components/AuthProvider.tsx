"use client";

import React, { createContext, useState, useEffect, ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  User,
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import type { Member } from "@/types";
import { useToast } from "@/hooks/use-toast";

interface AuthContextType {
  user: User | null;
  member: Member | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<any>;
  signup: (name: string, email: string, pass: string, rollNumber: string, photoUrl: string | undefined, hall: string, mobileNumber: string) => Promise<any>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

const getDashboardRoute = (role: string | undefined) => {
  switch (role) {
    case "admin":
      return "/admin-dashboard";
    case "student":
      return "/student-dashboard";
    case "hec":
      return "/hec-dashboard";
    case "mess_manager":
      return "/mess-dashboard";
    default:
      return "/auth";
  }
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [member, setMember] = useState<Member | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setLoading(true);
      if (user) {
        const docRef = doc(db, "members", user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const memberData = docSnap.data() as Member;
          setUser(user);
          setMember(memberData);
        } else {
          await signOut(auth);
          setUser(null);
          setMember(null);
        }
      } else {
        setUser(null);
        setMember(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      const docRef = doc(db, "members", user.uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const memberData = docSnap.data() as Member;
        if (memberData.verified) {
          router.replace(getDashboardRoute(memberData.role));
        } else {
          router.replace('/pending-verification');
        }
      } else {
         throw new Error("User data not found in database.");
      }
    } catch (error: any) {
        let description = "An unexpected error occurred. Please try again.";
        if (error.code === 'auth/invalid-credential') {
            description = "Invalid email or password. Please check your credentials and try again.";
        } else if (error.message) {
            description = error.message;
        }
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: description,
      });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signup = async (name: string, email: string, password: string, rollNumber: string, photoUrl: string | undefined, hall: string, mobileNumber: string) => {
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      const user = userCredential.user;
      const memberData: Omit<Member, 'createdAt' | 'uid'> = {
        name,
        email,
        verified: false,
        role: "student",
        rollNumber: rollNumber || "",
        photoUrl: photoUrl || "",
        hall: hall || "",
        mobileNumber: mobileNumber || "",
        profileLocked: !!(rollNumber && photoUrl && hall && mobileNumber)
      };
      await setDoc(doc(db, "members", user.uid), {
        uid: user.uid,
        ...memberData,
        createdAt: serverTimestamp(),
      });
      toast({
        title: "Signup Successful",
        description: "Please log in to continue. You will need to be verified by an admin.",
      });
      await signOut(auth);
      router.push('/auth');
    } catch (error: any) {
      if (error.code === 'auth/email-already-in-use') {
        toast({
          variant: "destructive",
          title: "Signup Failed",
          description: "This email is already in use. Please use a different email or log in.",
        });
      } else {
        toast({
          variant: "destructive",
          title: "Signup Failed",
          description: error.message,
        });
      }
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    await signOut(auth);
    setUser(null);
    setMember(null);
    router.replace("/auth");
    setLoading(false);
  };

  const value = { user, member, loading, login, signup, logout };

  return (
    <AuthContext.Provider value={value}>
       {!loading && children}
    </AuthContext.Provider>
  );
}
