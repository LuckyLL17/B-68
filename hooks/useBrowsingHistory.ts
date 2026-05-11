'use client';

import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-hot-toast';
import { apiClient } from '@/lib/api-client';
import { BrowsingHistory, CreateBrowsingHistoryInput, PaginationInfo } from '@/lib/types';

interface UseBrowsingHistoryReturn {
    histories: BrowsingHistory[];
    loading: boolean;
    pagination: PaginationInfo | null;
    fetchHistories: (page?: number, limit?: number) => Promise<void>;
    addHistory: (data: CreateBrowsingHistoryInput) => Promise<void>;
    deleteHistory: (historyId: string) => Promise<void>;
    clearAllHistories: () => Promise<void>;
}

/**
 * 浏览历史 Hook
 * 封装浏览历史的业务逻辑，与 UI 层分离
 */
export function useBrowsingHistory(): UseBrowsingHistoryReturn {
    const [histories, setHistories] = useState<BrowsingHistory[]>([]);
    const [loading, setLoading] = useState(false);
    const [pagination, setPagination] = useState<PaginationInfo | null>(null);

    /**
     * 获取浏览历史列表
     */
    const fetchHistories = useCallback(async (page = 1, limit = 20) => {
        setLoading(true);
        try {
            const res = await apiClient.get<{
                data: {
                    histories: BrowsingHistory[];
                    pagination: PaginationInfo;
                };
            }>(`/user/browsing-history?page=${page}&limit=${limit}`);
            
            setHistories(res.data.histories);
            setPagination(res.data.pagination);
        } catch (error) {
            console.error('获取浏览历史失败:', error);
            toast.error('获取浏览历史失败');
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * 添加浏览历史
     */
    const addHistory = useCallback(async (data: CreateBrowsingHistoryInput) => {
        try {
            await apiClient.post('/user/browsing-history', data);
        } catch (error) {
            console.error('记录浏览历史失败:', error);
        }
    }, []);

    /**
     * 删除单条浏览历史
     */
    const deleteHistory = useCallback(async (historyId: string) => {
        try {
            await apiClient.delete(`/user/browsing-history/${historyId}`);
            setHistories(prev => prev.filter(h => h.id !== historyId));
            toast.success('删除成功');
        } catch (error) {
            console.error('删除浏览历史失败:', error);
            toast.error('删除失败');
        }
    }, []);

    /**
     * 清空所有浏览历史
     */
    const clearAllHistories = useCallback(async () => {
        try {
            await apiClient.delete('/user/browsing-history');
            setHistories([]);
            toast.success('浏览历史已清空');
        } catch (error) {
            console.error('清空浏览历史失败:', error);
            toast.error('清空失败');
        }
    }, []);

    return {
        histories,
        loading,
        pagination,
        fetchHistories,
        addHistory,
        deleteHistory,
        clearAllHistories,
    };
}
