'use client';

/**
 * 用户画像中心页面 - 逻辑组合层
 * 负责获取数据并组合各个 UI 组件
 */
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import UserProfileCard from '@/components/user-behavior/UserProfileCard';
import ViewHistoryList from '@/components/user-behavior/ViewHistoryList';
import SearchHistoryList from '@/components/user-behavior/SearchHistoryList';
import { apiClient } from '@/lib/api-client';
import { useAuthStore } from '@/stores/auth-store';
import {
    UserProfile,
    ViewHistory,
    Listing,
    SearchHistory,
    UserTagType,
} from '@/lib/types';

export default function UserProfilePage() {
    const router = useRouter();
    const { isLoggedIn } = useAuthStore();

    // 状态管理
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [viewHistory, setViewHistory] = useState<(ViewHistory & { listing: Listing })[]>([]);
    const [searchHistory, setSearchHistory] = useState<SearchHistory[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadingView, setLoadingView] = useState(true);
    const [loadingSearch, setLoadingSearch] = useState(true);
    const [analyzing, setAnalyzing] = useState(false);

    // 检查登录状态
    useEffect(() => {
        if (!isLoggedIn) {
            toast.error('请先登录');
            router.push('/login');
        }
    }, [isLoggedIn, router]);

    // 获取用户画像
    const fetchProfile = async () => {
        try {
            setLoading(true);
            const res = await apiClient.get<{ data: UserProfile }>('/user-behavior/profile');
            setProfile(res.data);
        } catch (error) {
            console.error('获取用户画像失败:', error);
        } finally {
            setLoading(false);
        }
    };

    // 获取浏览历史
    const fetchViewHistory = async () => {
        try {
            setLoadingView(true);
            const res = await apiClient.get<{ data: (ViewHistory & { listing: Listing })[] }>(
                '/user-behavior/view-history?limit=20'
            );
            setViewHistory(res.data);
        } catch (error) {
            console.error('获取浏览历史失败:', error);
        } finally {
            setLoadingView(false);
        }
    };

    // 获取搜索历史
    const fetchSearchHistory = async () => {
        try {
            setLoadingSearch(true);
            const res = await apiClient.get<{ data: SearchHistory[] }>(
                '/user-behavior/search-history?limit=20'
            );
            setSearchHistory(res.data);
        } catch (error) {
            console.error('获取搜索历史失败:', error);
        } finally {
            setLoadingSearch(false);
        }
    };

    // 初始化数据
    useEffect(() => {
        if (isLoggedIn) {
            void fetchProfile();
            void fetchViewHistory();
            void fetchSearchHistory();
        }
    }, [isLoggedIn]);

    // 处理标签分析
    const handleAnalyze = async () => {
        try {
            setAnalyzing(true);
            await apiClient.post('/user-behavior/tags', {});
            toast.success('标签分析完成');
            await fetchProfile();
        } catch (error) {
            toast.error('分析失败，请重试');
        } finally {
            setAnalyzing(false);
        }
    };

    // 处理移除标签
    const handleRemoveTag = async (tag: UserTagType) => {
        try {
            await apiClient.post('/user-behavior/tags', {
                action: 'remove',
                tag,
            });
            toast.success('标签已移除');
            await fetchProfile();
        } catch (error) {
            toast.error('移除失败，请重试');
        }
    };

    // 处理删除浏览历史
    const handleDeleteView = async (id: string) => {
        try {
            await apiClient.delete(`/user-behavior/view-history/${id}`);
            setViewHistory((prev) => prev.filter((item) => item.id !== id));
            toast.success('已删除');
        } catch (error) {
            toast.error('删除失败，请重试');
        }
    };

    // 处理清空浏览历史
    const handleClearViewHistory = async () => {
        try {
            await apiClient.delete('/user-behavior/view-history');
            setViewHistory([]);
            toast.success('浏览历史已清空');
        } catch (error) {
            toast.error('清空失败，请重试');
        }
    };

    // 处理删除搜索历史
    const handleDeleteSearch = async (id: string) => {
        try {
            await apiClient.delete(`/user-behavior/search-history/${id}`);
            setSearchHistory((prev) => prev.filter((item) => item.id !== id));
            toast.success('已删除');
        } catch (error) {
            toast.error('删除失败，请重试');
        }
    };

    // 处理清空搜索历史
    const handleClearSearchHistory = async () => {
        try {
            await apiClient.delete('/user-behavior/search-history');
            setSearchHistory([]);
            toast.success('搜索历史已清空');
        } catch (error) {
            toast.error('清空失败，请重试');
        }
    };

    // 处理重新搜索
    const handleSearchAgain = (item: SearchHistory) => {
        const params = new URLSearchParams();
        if (item.keyword) params.set('keyword', item.keyword);
        if (item.rentType) params.set('rentType', item.rentType);
        if (item.minRent !== undefined) params.set('minRent', item.minRent.toString());
        if (item.maxRent !== undefined) params.set('maxRent', item.maxRent.toString());
        params.set('page', '1');
        router.push(`/?${params.toString()}`);
    };

    if (!isLoggedIn) {
        return null;
    }

    return (
        <div className="min-h-screen flex flex-col bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.18),_transparent_28%),radial-gradient(circle_at_top_right,_rgba(250,204,21,0.16),_transparent_24%),linear-gradient(180deg,_#f8fbff,_#f8fafc_48%,_#ffffff)]">
            <Navbar />

            <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
                {/* 页面标题 */}
                <div className="text-center">
                    <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                        我的画像
                    </h1>
                    <p className="mt-2 text-slate-500">
                        基于您的浏览行为，系统为您智能分析租房偏好
                    </p>
                </div>

                {/* 用户画像卡片 */}
                <UserProfileCard
                    profile={profile}
                    loading={loading}
                    onAnalyze={handleAnalyze}
                    onRemoveTag={handleRemoveTag}
                    analyzing={analyzing}
                />

                {/* 两列布局：浏览历史和搜索历史 */}
                <div className="grid gap-8 lg:grid-cols-2">
                    {/* 浏览历史 */}
                    <ViewHistoryList
                        viewHistory={viewHistory}
                        loading={loadingView}
                        onDelete={handleDeleteView}
                        onClear={handleClearViewHistory}
                    />

                    {/* 搜索历史 */}
                    <SearchHistoryList
                        searchHistory={searchHistory}
                        loading={loadingSearch}
                        onDelete={handleDeleteSearch}
                        onClear={handleClearSearchHistory}
                        onSearch={handleSearchAgain}
                    />
                </div>
            </main>

            <Footer />
        </div>
    );
}
