'use client';

import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-hot-toast';
import { apiClient } from '@/lib/api-client';
import { SearchHistory, CreateSearchHistoryInput, PaginationInfo, ListingQuery } from '@/lib/types';

interface UseSearchHistoryReturn {
    histories: SearchHistory[];
    loading: boolean;
    pagination: PaginationInfo | null;
    fetchHistories: (page?: number, limit?: number) => Promise<void>;
    addHistory: (data: CreateSearchHistoryInput) => Promise<void>;
    deleteHistory: (historyId: string) => Promise<void>;
    clearAllHistories: () => Promise<void>;
    applySearch: (searchParams: ListingQuery) => void;
}

/**
 * 搜索历史 Hook
 * 封装搜索历史的业务逻辑，与 UI 层分离
 */
export function useSearchHistory(onSearch?: (params: ListingQuery) => void): UseSearchHistoryReturn {
    const [histories, setHistories] = useState<SearchHistory[]>([]);
    const [loading, setLoading] = useState(false);
    const [pagination, setPagination] = useState<PaginationInfo | null>(null);

    /**
     * 获取搜索历史列表
     */
    const fetchHistories = useCallback(async (page = 1, limit = 20) => {
        setLoading(true);
        try {
            const res = await apiClient.get<{
                data: {
                    histories: SearchHistory[];
                    pagination: PaginationInfo;
                };
            }>(`/user/search-history?page=${page}&limit=${limit}`);
            
            setHistories(res.data.histories);
            setPagination(res.data.pagination);
        } catch (error) {
            console.error('获取搜索历史失败:', error);
            toast.error('获取搜索历史失败');
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * 添加搜索历史
     */
    const addHistory = useCallback(async (data: CreateSearchHistoryInput) => {
        try {
            await apiClient.post('/user/search-history', data);
        } catch (error) {
            console.error('记录搜索历史失败:', error);
        }
    }, []);

    /**
     * 删除单条搜索历史
     */
    const deleteHistory = useCallback(async (historyId: string) => {
        try {
            await apiClient.delete(`/user/search-history/${historyId}`);
            setHistories(prev => prev.filter(h => h.id !== historyId));
            toast.success('删除成功');
        } catch (error) {
            console.error('删除搜索历史失败:', error);
            toast.error('删除失败');
        }
    }, []);

    /**
     * 清空所有搜索历史
     */
    const clearAllHistories = useCallback(async () => {
        try {
            await apiClient.delete('/user/search-history');
            setHistories([]);
            toast.success('搜索历史已清空');
        } catch (error) {
            console.error('清空搜索历史失败:', error);
            toast.error('清空失败');
        }
    }, []);

    /**
     * 应用搜索条件
     */
    const applySearch = useCallback((searchParams: ListingQuery) => {
        if (onSearch) {
            onSearch(searchParams);
        }
    }, [onSearch]);

    return {
        histories,
        loading,
        pagination,
        fetchHistories,
        addHistory,
        deleteHistory,
        clearAllHistories,
        applySearch,
    };
}
