'use client';

import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-hot-toast';
import { apiClient } from '@/lib/api-client';
import {
    UserProfile,
    UserProfileTag,
    UserBehaviorStats,
    BrowsingHistory,
    SearchHistory,
} from '@/lib/types';

interface UseUserProfileReturn {
    profile: UserProfile | null;
    loading: boolean;
    tags: UserProfileTag[];
    behaviorStats: UserBehaviorStats | null;
    recentBrowsing: BrowsingHistory[];
    recentSearches: SearchHistory[];
    fetchProfile: () => Promise<void>;
}

/**
 * 用户画像 Hook
 * 封装用户画像的业务逻辑，与 UI 层分离
 */
export function useUserProfile(): UseUserProfileReturn {
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(false);

    /**
     * 获取用户完整画像
     */
    const fetchProfile = useCallback(async () => {
        setLoading(true);
        try {
            const res = await apiClient.get<{ data: UserProfile }>('/user/profile');
            setProfile(res.data);
        } catch (error) {
            console.error('获取用户画像失败:', error);
            toast.error('获取用户画像失败');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void fetchProfile();
    }, [fetchProfile]);

    return {
        profile,
        loading,
        tags: profile?.tags || [],
        behaviorStats: profile?.behaviorStats || null,
        recentBrowsing: profile?.recentBrowsing || [],
        recentSearches: profile?.recentSearches || [],
        fetchProfile,
    };
}
