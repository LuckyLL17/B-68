'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { apiClient } from '@/lib/api-client';
import { useAuth } from '@/stores/auth-store';
import { ListingQuery } from '@/lib/types';

export default function SearchFilter() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { user } = useAuth();

    const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');
    const [rentType, setRentType] = useState(searchParams.get('rentType') || '');
    const [minRent, setMinRent] = useState(searchParams.get('minRent') || '');
    const [maxRent, setMaxRent] = useState(searchParams.get('maxRent') || '');
    const [searchResultCount, setSearchResultCount] = useState(0);

    const recordSearchHistory = async (searchParams: ListingQuery, resultCount: number) => {
        if (!user) return;

        try {
            await apiClient.post('/user/search-history', {
                keyword: keyword || undefined,
                searchParams,
                resultCount,
            });
        } catch (error) {
            console.error('记录搜索历史失败:', error);
        }
    };

    useEffect(() => {
        const totalParam = searchParams.get('total');
        if (totalParam) {
            setSearchResultCount(parseInt(totalParam, 10));
        }
    }, [searchParams]);

    const handleSearch = async () => {
        const params = new URLSearchParams();
        if (keyword) params.set('keyword', keyword);
        if (rentType) params.set('rentType', rentType);
        if (minRent) params.set('minRent', minRent);
        if (maxRent) params.set('maxRent', maxRent);
        params.set('page', '1');

        const queryParams: ListingQuery = {
            keyword: keyword || undefined,
            rentType: rentType as 'WHOLE' | 'SHARED' | undefined,
            minRent: minRent ? parseInt(minRent, 10) : undefined,
            maxRent: maxRent ? parseInt(maxRent, 10) : undefined,
        };

        if (keyword || rentType || minRent || maxRent) {
            try {
                const res = await apiClient.get<{ data: { pagination: { total: number } } }>(`/listings?${params.toString()}`);
                const resultCount = res.data?.pagination?.total || 0;
                void recordSearchHistory(queryParams, resultCount);
            } catch (error) {
                void recordSearchHistory(queryParams, 0);
            }
        }

        router.push(`/?${params.toString()}`);
    };

    const resetFilters = () => {
        setKeyword('');
        setRentType('');
        setMinRent('');
        setMaxRent('');
        router.push('/');
    };

    return (
        <div className="rounded-[32px] border border-white/70 bg-white/90 p-5 shadow-[0_24px_80px_rgba(15,23,42,0.1)] backdrop-blur sm:p-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                <div className="md:col-span-2">
                    <input
                        value={keyword}
                        onChange={(e) => setKeyword(e.target.value)}
                        type="text"
                        placeholder="搜索标题、地址..."
                        className="input"
                        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    />
                </div>

                <div>
                    <select
                        value={rentType}
                        onChange={(e) => setRentType(e.target.value)}
                        className="input"
                    >
                        <option value="">全部类型</option>
                        <option value="WHOLE">整租</option>
                        <option value="SHARED">合租</option>
                    </select>
                </div>

                {/* 价格范围 */}
                <div className="flex items-center space-x-2">
                    <input
                        value={minRent}
                        onChange={(e) => setMinRent(e.target.value)}
                        type="number"
                        placeholder="最低价"
                        className="input"
                        min="0"
                    />
                    <span className="text-gray-500">-</span>
                    <input
                        value={maxRent}
                        onChange={(e) => setMaxRent(e.target.value)}
                        type="number"
                        placeholder="最高价"
                        className="input"
                        min="0"
                    />
                </div>
            </div>

            <div className="mt-5 flex flex-col justify-end gap-3 sm:flex-row">
                <button onClick={resetFilters} className="btn btn-secondary">
                    重置
                </button>
                <button onClick={handleSearch} className="btn btn-primary">
                    搜索
                </button>
            </div>
        </div>
    );
}
