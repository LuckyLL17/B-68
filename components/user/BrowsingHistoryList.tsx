'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { Clock, MapPin, Trash2, Building2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { BrowsingHistory } from '@/lib/types';
import { useBrowsingHistory } from '@/hooks/useBrowsingHistory';

interface BrowsingHistoryListProps {
    /** 是否显示清空按钮 */
    showClearButton?: boolean;
    /** 最大显示数量 */
    maxItems?: number;
}

/**
 * 浏览历史列表组件
 * UI 展示层，负责渲染浏览历史
 */
export default function BrowsingHistoryList({
    showClearButton = true,
    maxItems,
}: BrowsingHistoryListProps) {
    const { histories, loading, fetchHistories, deleteHistory, clearAllHistories } = useBrowsingHistory();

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
                        <Clock className="h-8 w-8 text-slate-400" />
                    </div>
                    <p className="mt-4 text-slate-500">暂无浏览历史</p>
                    <p className="mt-2 text-sm text-slate-400">浏览房源后会在这里记录</p>
                </div>
            </div>
        );
    }

    return (
        <div className="rounded-[28px] border border-white/70 bg-white/92 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
            <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900">浏览历史</h3>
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
                    <BrowsingHistoryItem
                        key={history.id}
                        history={history}
                        onDelete={deleteHistory}
                    />
                ))}
            </div>
        </div>
    );
}

interface BrowsingHistoryItemProps {
    history: BrowsingHistory;
    onDelete: (id: string) => void;
}

/**
 * 单条浏览历史项
 * 内部子组件
 */
function BrowsingHistoryItem({ history, onDelete }: BrowsingHistoryItemProps) {
    const coverImage = history.listingCoverImage;

    return (
        <div className="group relative flex gap-4 rounded-2xl border border-slate-100 p-3 transition-colors hover:border-slate-200 hover:bg-slate-50">
            <Link
                href={`/listings/${history.listingId}`}
                className="flex flex-1 gap-4"
            >
                <div className="relative h-20 w-28 flex-none overflow-hidden rounded-xl">
                    {coverImage ? (
                        <img
                            src={coverImage}
                            alt={history.listingTitle}
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        <div className="flex h-full w-full items-center justify-center bg-slate-100">
                            <Building2 className="h-6 w-6 text-slate-400" />
                        </div>
                    )}
                </div>

                <div className="flex flex-1 flex-col justify-center">
                    <h4 className="line-clamp-1 font-medium text-slate-900">
                        {history.listingTitle}
                    </h4>
                    <div className="mt-1 flex items-center gap-2 text-sm text-slate-500">
                        <MapPin className="h-3.5 w-3.5" />
                        <span className="line-clamp-1">{history.listingAddress}</span>
                    </div>
                    <div className="mt-2 flex items-center gap-3">
                        <span className="font-semibold text-sky-600">¥{history.listingRent}/月</span>
                        <span className="flex items-center gap-1 text-xs text-slate-400">
                            <Clock className="h-3 w-3" />
                            {formatDistanceToNow(new Date(history.viewedAt), {
                                addSuffix: true,
                                locale: zhCN,
                            })}
                        </span>
                    </div>
                </div>
            </Link>

            <button
                onClick={(e) => {
                    e.preventDefault();
                    void onDelete(history.id);
                }}
                className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-lg opacity-0 transition-opacity hover:bg-rose-50 hover:text-rose-600 group-hover:opacity-100"
            >
                <Trash2 className="h-4 w-4" />
            </button>
        </div>
    );
}
