'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface User {
    id: string;
    email: string;
    name: string;
    age: number;
}

interface AuthContextType {
    user: User | null;
    loading: boolean;
    signUp: (email: string, password: string, name: string, age: number) => Promise<{ error: any }>;
    signIn: (email: string, password: string) => Promise<{ error: any }>;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Simple local storage key for users database
const USERS_STORAGE_KEY = 'ai_doc_workflow_users';
const SESSION_STORAGE_KEY = 'ai_doc_workflow_session';

// Helper to get users from localStorage
const getStoredUsers = (): Record<string, User & { password: string }> => {
    if (typeof window === 'undefined') return {};
    const stored = localStorage.getItem(USERS_STORAGE_KEY);
    return stored ? JSON.parse(stored) : {};
};

// Helper to save users to localStorage
const saveUsers = (users: Record<string, User & { password: string }>) => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
};

// Helper to get current session
const getCurrentSession = (): User | null => {
    if (typeof window === 'undefined') return null;
    const session = localStorage.getItem(SESSION_STORAGE_KEY);
    return session ? JSON.parse(session) : null;
};

// Helper to save session
const saveSession = (user: User | null) => {
    if (typeof window === 'undefined') return;
    if (user) {
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
    } else {
        localStorage.removeItem(SESSION_STORAGE_KEY);
    }
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    // Check for existing session on mount
    useEffect(() => {
        const session = getCurrentSession();
        if (session) {
            setUser(session);
        }
        setLoading(false);
    }, []);

    // Handle route protection after loading is complete
    useEffect(() => {
        if (loading) return; // Don't redirect while still loading

        const currentPath = window.location.pathname;
        const isLoginPage = currentPath === '/login';

        if (!user && !isLoginPage) {
            // Not logged in and trying to access protected route
            router.replace('/login');
        }
    }, [user, loading, router]);

    const signUp = async (email: string, password: string, name: string, age: number) => {
        try {
            const users = getStoredUsers();

            // Check if user already exists
            if (Object.values(users).some(u => u.email === email)) {
                return { error: { message: 'User with this email already exists' } };
            }

            // Create new user
            const userId = `user_${Date.now()}`;
            const newUser: User = {
                id: userId,
                email,
                name,
                age,
            };

            users[userId] = { ...newUser, password };
            saveUsers(users);

            // Automatically sign in after signup
            setUser(newUser);
            saveSession(newUser);

            // Navigate to dashboard
            router.replace('/');

            return { error: null };
        } catch (error) {
            return { error: { message: 'Failed to create account' } };
        }
    };

    const signIn = async (email: string, password: string) => {
        try {
            const users = getStoredUsers();
            const user = Object.values(users).find(u => u.email === email);

            if (!user) {
                return { error: { message: 'Invalid email or password' } };
            }

            if (user.password !== password) {
                return { error: { message: 'Invalid email or password' } };
            }

            // Remove password from user object before setting state
            const { password: _, ...userWithoutPassword } = user;
            setUser(userWithoutPassword);
            saveSession(userWithoutPassword);

            // Navigate to dashboard
            router.replace('/');

            return { error: null };
        } catch (error) {
            return { error: { message: 'Failed to sign in' } };
        }
    };

    const signOut = async () => {
        setUser(null);
        saveSession(null);
        router.push('/login');
    };

    // Show loading state while checking authentication
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700">
                <div className="text-white text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto mb-4"></div>
                    <p className="text-lg font-medium">Loading...</p>
                </div>
            </div>
        );
    }

    const value = {
        user,
        loading,
        signUp,
        signIn,
        signOut,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
