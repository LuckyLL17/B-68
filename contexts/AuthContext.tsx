'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, LoginInput, RegisterInput, AuthResponse } from '@/lib/types';
import { apiClient } from '@/lib/api-client';
import { toast } from 'react-hot-toast';
import { useRouter } from 'next/navigation';

interface AuthContextType {
    user: User | null;
    loading: boolean;
    isLoggedIn: boolean;
    isAdmin: boolean;
    login: (input: LoginInput) => Promise<void>;
    register: (input: RegisterInput) => Promise<void>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    const isLoggedIn = !!user;
    const isAdmin = user?.role === 'ADMIN';

    useEffect(() => {
        const initAuth = async () => {
            const token = localStorage.getItem('token');
            if (token) {
                try {
                    const res = await apiClient.get<any>('/auth/me');
                    setUser(res.data);
                } catch (error) {
                    localStorage.removeItem('token');
                }
            }
            setLoading(false);
        };

        initAuth();
    }, []);

    const login = async (input: LoginInput) => {
        try {
            const res = await apiClient.post<any>('/auth/login', input);
            localStorage.setItem('token', res.data.token);
            setUser(res.data.user);
            toast.success('登录成功');
            router.push('/');
        } catch (error: any) {
            toast.error(error.message || '登录失败');
            throw error;
        }
    };

    const register = async (input: RegisterInput) => {
        try {
            const res = await apiClient.post<any>('/auth/register', input);
            localStorage.setItem('token', res.data.token);
            setUser(res.data.user);
            toast.success('注册成功');
            router.push('/');
        } catch (error: any) {
            toast.error(error.message || '注册失败');
            throw error;
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
        toast.success('已退出登录');
        router.push('/login');
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                isLoggedIn,
                isAdmin,
                login,
                register,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
