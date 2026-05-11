'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { User, CalendarDays } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import UserProfileTags from '@/components/user/UserProfileTags';
import UserBehaviorStats from '@/components/user/UserBehaviorStats';
import BrowsingHistoryList from '@/components/user/BrowsingHistoryList';
import SearchHistoryList from '@/components/user/SearchHistoryList';
import { useAuth } from '@/stores/auth-store';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';

/**
 * 用户中心页面
 * 展示用户画像、行为统计、浏览历史、搜索历史
 */
export default function UserProfilePage() {
    const router = useRouter();
    const { user, isLoggedIn, loading } = useAuth();
    const [activeTab, setActiveTab] = useState<'overview' | 'browsing' | 'search'>('overview');

    useEffect(() => {
        if (!loading && !isLoggedIn) {
            router.push('/login');
        }
    }, [isLoggedIn, loading, router]);

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.18),_transparent_28%),radial-gradient(circle_at_top_right,_rgba(250,204,21,0.16),_transparent_24%),linear-gradient(180deg,_#f8fbff,_#f8fafc_48%,_#ffffff)]">
                <Navbar />
                <main className="mx-auto flex w-full max-w-7xl flex-1 items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
                    <p className="text-slate-500">加载中...</p>
                </main>
                <Footer />
            </div>
        );
    }

    if (!isLoggedIn || !user) {
        return null;
    }

    const tabs = [
        { key: 'overview', label: '画像概览' },
        { key: 'browsing', label: '浏览历史' },
        { key: 'search', label: '搜索历史' },
    ] as const;

    return (
        <div className="min-h-screen flex flex-col bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.18),_transparent_28%),radial-gradient(circle_at_top_right,_rgba(250,204,21,0.16),_transparent_24%),linear-gradient(180deg,_#f8fbff,_#f8fafc_48%,_#ffffff)]">
            <Navbar />

            <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
                <div className="rounded-[32px] border border-white/70 bg-white/92 p-8 shadow-[0_32px_120px_rgba(15,23,42,0.12)]">
                    <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                        <div className="flex items-center gap-4">
                            <div className="flex h-20 w-20 items-center justify-center rounded-[28px] bg-gradient-to-br from-sky-400 to-blue-600 text-white shadow-lg">
                                <User className="h-10 w-10" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-semibold text-slate-950">{user.nickname}</h1>
                                <p className="mt-1 text-slate-500">{user.email}</p>
                                <p className="mt-2 flex items-center gap-2 text-sm text-slate-400">
                                    <CalendarDays className="h-4 w-4" />
                                    注册于 {user.createdAt
                                        ? format(new Date(user.createdAt), 'yyyy年MM月dd日', { locale: zhCN })
                                        : '--'}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 rounded-full bg-slate-100 p-1">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.key}
                                    onClick={() => setActiveTab(tab.key)}
                                    className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                                        activeTab === tab.key
                                            ? 'bg-white text-slate-900 shadow-sm'
                                            : 'text-slate-500 hover:text-slate-700'
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {activeTab === 'overview' && (
                    <div className="grid gap-6 lg:grid-cols-2">
                        <UserProfileTags />
                        <UserBehaviorStats />
                    </div>
                )}

                {activeTab === 'browsing' && (
                    <div>
                        <BrowsingHistoryList showClearButton={true} />
                    </div>
                )}

                {activeTab === 'search' && (
                    <div>
                        <SearchHistoryList
                            showClearButton={true}
                            onApplySearch={(params) => {
                                const searchParams = new URLSearchParams();
                                if (params.keyword) searchParams.set('keyword', params.keyword);
                                if (params.rentType) searchParams.set('rentType', params.rentType);
                                if (params.minRent !== undefined) searchParams.set('minRent', params.minRent.toString());
                                if (params.maxRent !== undefined) searchParams.set('maxRent', params.maxRent.toString());
                                searchParams.set('page', '1');
                                router.push(`/?${searchParams.toString()}`);
                            }}
                        />
                    </div>
                )}
            </main>

            <Footer />
        </div>
    );
}
