"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import { useRouter, usePathname } from "next/navigation";

// Define user types
export type UserRole = "patient" | "admin" | null;
export type UserStatus = "premium" | "basic" | null;

interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isPremium: boolean;
  isAuthenticated: boolean;
  login: (token: string, userData: any) => void;
  logout: () => void;
  checkAuth: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  // Check if user is premium
  const isPremium = user?.status === "premium";

  // Check if user is authenticated
  const isAuthenticated = !!user;

  // Initialize auth state from localStorage on mount
  useEffect(() => {
    checkAuth();
  }, []);

  // Route protection
  useEffect(() => {
    if (!isLoading) {
      // Public routes that should redirect logged in users
      const publicRoutes = [
        "/",
        "/login",
        "/signup",
        "/forgot-password",
        "/reset-password",
        "/verify",
      ];

      if (isAuthenticated && publicRoutes.includes(pathname)) {
        // Redirect to appropriate dashboard based on role
        router.push(
          user?.role === "admin" ? "/lab/dashboard" : "/patient/dashboard"
        );
        return;
      }

      if (isAuthenticated) {
        // Prevent patients from accessing admin routes and vice versa
        const isAdminRoute =
          pathname.startsWith("/lab") || pathname.startsWith("/admin");
        const isPatientRoute = pathname.startsWith("/patient");

        if (
          (user?.role === "patient" && isAdminRoute) ||
          (user?.role === "admin" && isPatientRoute)
        ) {
          router.push(
            user?.role === "admin" ? "/lab/dashboard" : "/patient/dashboard"
          );
          return;
        }
      }

      // Redirect unauthenticated users trying to access protected routes
      if (
        !isAuthenticated &&
        (pathname.startsWith("/patient") ||
          pathname.startsWith("/lab") ||
          pathname.startsWith("/admin"))
      ) {
        router.push("/login");
      }
    }
  }, [isLoading, isAuthenticated, pathname, user?.role, router]);

  // Update the checkAuth function to properly retrieve and set the role
  const checkAuth = async (): Promise<boolean> => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem("authToken");
      const savedRole = localStorage.getItem("userRole");

      if (!token) {
        setUser(null);
        setIsLoading(false);
        return false;
      }

      // Fetch user profile to validate token and get user data
      const response = await fetch("http://localhost:8000/api/my_profile/", {
        headers: {
          Authorization: `Token ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Invalid token");
      }

      const userData = await response.json();

      // Use the saved role if available, otherwise use the one from userData
      const role = savedRole || userData.role || "patient";

      setUser({
        id: userData.id,
        name: `${userData.first_name} ${userData.last_name}`,
        email: userData.email,
        role: role as UserRole,
        status: userData.is_premium ? "premium" : "basic",
      });

      setIsLoading(false);
      return true;
    } catch (error) {
      // Clear invalid token
      localStorage.removeItem("authToken");
      localStorage.removeItem("userRole");
      setUser(null);
      setIsLoading(false);
      return false;
    }
  };

  // Update the login function to redirect admins to /lab/dashboard
  const login = (token: string, userData: any) => {
    localStorage.setItem("authToken", token);

    // Save the role in localStorage
    const role = userData.role || "patient";
    localStorage.setItem("userRole", role);

    setUser({
      id: userData.id || "",
      name:
        userData.name ||
        `${userData.first_name || ""} ${userData.last_name || ""}`,
      email: userData.email || "",
      role: role as UserRole,
      status: userData.is_premium ? "premium" : "basic",
    });

    // Redirect based on role
    if (role === "admin") {
      router.push("/lab/dashboard");
    } else {
      router.push("/patient/dashboard");
    }
  };

  // Update the logout function to also remove the role
  const logout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("userRole");
    setUser(null);
    router.push("/login");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isPremium,
        isAuthenticated,
        login,
        logout,
        checkAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
