'use client';

import { useEffect } from 'react';
import { Search, Trash2, Clock, Filter } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { SearchHistory, ListingQuery, RentType } from '@/lib/types';
import { useSearchHistory } from '@/hooks/useSearchHistory';

interface SearchHistoryListProps {
    /** 是否显示清空按钮 */
    showClearButton?: boolean;
    /** 最大显示数量 */
    maxItems?: number;
    /** 应用搜索时的回调 */
    onApplySearch?: (params: ListingQuery) => void;
}

/**
 * 搜索历史列表组件
 * UI 展示层，负责渲染搜索历史
 */
export default function SearchHistoryList({
    showClearButton = true,
    maxItems,
    onApplySearch,
}: SearchHistoryListProps) {
    const {
        histories,
        loading,
        fetchHistories,
        deleteHistory,
        clearAllHistories,
        applySearch,
    } = useSearchHistory(onApplySearch);

    useEffect(() => {
        void fetchHistories(1, maxItems || 20);
    }, [fetchHistories, maxItems]);

    const displayHistories = maxItems ? histories.slice(0, maxItems) : histories;

    if (loading && histories.length === 0) {
        return (
            <div className="rounded-[28px] border border-white/70 bg-white/92 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
                <p className="text-center text-slate-500">加载中...</p>
            </div>
        );
    }

    if (histories.length === 0) {
        return (
            <div className="rounded-[28px] border border-white/70 bg-white/92 p-8 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
                <div className="flex flex-col items-center justify-center text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100">
                        <Search className="h-8 w-8 text-slate-400" />
                    </div>
                    <p className="mt-4 text-slate-500">暂无搜索历史</p>
                    <p className="mt-2 text-sm text-slate-400">搜索房源后会在这里记录</p>
                </div>
            </div>
        );
    }

    return (
        <div className="rounded-[28px] border border-white/70 bg-white/92 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
            <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900">搜索历史</h3>
                {showClearButton && (
                    <button
                        onClick={() => void clearAllHistories()}
                        className="text-sm text-slate-500 hover:text-rose-600 transition-colors"
                    >
                        清空全部
                    </button>
                )}
            </div>

            <div className="space-y-3">
                {displayHistories.map((history) => (
                    <SearchHistoryItem
                        key={history.id}
                        history={history}
                        onDelete={deleteHistory}
                        onApply={applySearch}
                    />
                ))}
            </div>
        </div>
    );
}

interface SearchHistoryItemProps {
    history: SearchHistory;
    onDelete: (id: string) => void;
    onApply: (params: ListingQuery) => void;
}

/**
 * 单条搜索历史项
 * 内部子组件
 */
function SearchHistoryItem({ history, onDelete, onApply }: SearchHistoryItemProps) {
    const getSearchSummary = () => {
        const parts: string[] = [];
        const params = history.searchParams;

        if (history.keyword) {
            parts.push(`"${history.keyword}"`);
        }
        if (params.rentType) {
            parts.push(params.rentType === 'WHOLE' ? '整租' : '合租');
        }
        if (params.minRent !== undefined || params.maxRent !== undefined) {
            const min = params.minRent || 0;
            const max = params.maxRent || '不限';
            parts.push(`¥${min}-${max}`);
        }

        return parts.length > 0 ? parts.join(' · ') : '全部房源';
    };

    const getFilterTags = () => {
        const tags: string[] = [];
        const params = history.searchParams;

        if (params.rentType) {
            tags.push(params.rentType === 'WHOLE' ? '整租' : '合租');
        }
        if (params.minRent !== undefined) {
            tags.push(`最低${params.minRent}元`);
        }
        if (params.maxRent !== undefined) {
            tags.push(`最高${params.maxRent}元`);
        }

        return tags;
    };

    return (
        <div className="group relative rounded-2xl border border-slate-100 p-4 transition-colors hover:border-slate-200 hover:bg-slate-50">
            <div className="flex items-start justify-between gap-4">
                <div
                    className="flex-1 cursor-pointer"
                    onClick={() => onApply(history.searchParams)}
                >
                    <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50">
                            <Search className="h-4 w-4 text-sky-600" />
                        </div>
                        <span className="font-medium text-slate-900">
                            {getSearchSummary()}
                        </span>
                    </div>

                    {getFilterTags().length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2">
                            {getFilterTags().map((tag, index) => (
                                <span
                                    key={index}
                                    className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600"
                                >
                                    <Filter className="h-3 w-3" />
                                    {tag}
                                </span>
                            ))}
                        </div>
                    )}

                    <div className="mt-2 flex items-center gap-3 text-xs text-slate-400">
                        <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatDistanceToNow(new Date(history.searchedAt), {
                                addSuffix: true,
                                locale: zhCN,
                            })}
                        </span>
                        <span>约 {history.resultCount} 个结果</span>
                    </div>
                </div>

                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        void onDelete(history.id);
                    }}
                    className="flex h-8 w-8 flex-none items-center justify-center rounded-lg opacity-0 transition-opacity hover:bg-rose-50 hover:text-rose-600 group-hover:opacity-100"
                >
                    <Trash2 className="h-4 w-4" />
                </button>
            </div>
        </div>
    );
}
