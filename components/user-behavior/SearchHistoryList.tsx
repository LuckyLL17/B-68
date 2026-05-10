/**
 * 搜索历史列表组件 - UI 展示层
 * 负责展示用户搜索历史
 */
import { Search, Trash2, X } from 'lucide-react';
import { SearchHistory, RentType } from '@/lib/types';

interface SearchHistoryListProps {
    searchHistory: SearchHistory[];
    loading: boolean;
    onDelete: (id: string) => void;
    onClear: () => void;
    onSearch: (item: SearchHistory) => void;
}

// 辅助函数：获取租房类型显示文本
function getRentTypeText(type: RentType | undefined) {
    if (type === 'WHOLE') return '整租';
    if (type === 'SHARED') return '合租';
    return null;
}

// 辅助函数：格式化搜索条件
function formatSearchCondition(item: SearchHistory): string {
    const parts: string[] = [];

    if (item.keyword) {
        parts.push(`关键词: ${item.keyword}`);
    }

    const rentType = getRentTypeText(item.rentType);
    if (rentType) {
        parts.push(rentType);
    }

    if (item.minRent !== undefined && item.maxRent !== undefined) {
        parts.push(`¥${item.minRent}-${item.maxRent}`);
    } else if (item.minRent !== undefined) {
        parts.push(`¥${item.minRent}以上`);
    } else if (item.maxRent !== undefined) {
        parts.push(`¥${item.maxRent}以下`);
    }

    return parts.length > 0 ? parts.join(' · ') : '全部房源';
}

export default function SearchHistoryList({
    searchHistory,
    loading,
    onDelete,
    onClear,
    onSearch,
}: SearchHistoryListProps) {
    // 加载状态
    if (loading) {
        return (
            <div className="rounded-[32px] border border-white/70 bg-white/92 p-8 shadow-[0_32px_120px_rgba(15,23,42,0.12)] backdrop-blur">
                <p className="text-center text-slate-500">加载中...</p>
            </div>
        );
    }

    // 空状态
    if (searchHistory.length === 0) {
        return (
            <div className="rounded-[32px] border border-white/70 bg-white/92 p-12 shadow-[0_32px_120px_rgba(15,23,42,0.12)] backdrop-blur text-center">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-slate-100">
                    <Search className="h-10 w-10 text-slate-400" />
                </div>
                <h3 className="mt-6 text-xl font-semibold text-slate-900">暂无搜索历史</h3>
                <p className="mt-2 text-slate-500">搜索房源后，这里会记录您的搜索条件</p>
            </div>
        );
    }

    return (
        <div className="rounded-[32px] border border-white/70 bg-white/92 p-6 shadow-[0_32px_120px_rgba(15,23,42,0.12)] backdrop-blur sm:p-8">
            {/* 头部 */}
            <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-100">
                        <Search className="h-5 w-5 text-amber-600" />
                    </div>
                    <div>
                        <h2 className="text-xl font-semibold text-slate-950">搜索历史</h2>
                        <p className="text-sm text-slate-500">共 {searchHistory.length} 条记录</p>
                    </div>
                </div>
                <button
                    onClick={onClear}
                    className="flex items-center gap-2 rounded-2xl border border-rose-200 px-4 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
                >
                    <Trash2 className="h-4 w-4" />
                    清空
                </button>
            </div>

            {/* 搜索历史列表 */}
            <div className="space-y-3">
                {searchHistory.map((item) => (
                    <div
                        key={item.id}
                        className="group flex items-center justify-between gap-4 rounded-2xl border border-slate-200 p-4 transition hover:border-slate-300 hover:bg-slate-50"
                    >
                        {/* 搜索条件（可点击重新搜索） */}
                        <button
                            onClick={() => onSearch(item)}
                            className="flex-1 text-left"
                        >
                            <div className="flex items-center gap-2">
                                <Search className="h-4 w-4 text-slate-400" />
                                <span className="font-medium text-slate-900 group-hover:text-sky-600">
                                    {formatSearchCondition(item)}
                                </span>
                            </div>
                            <div className="mt-1 flex items-center gap-3 text-xs text-slate-400">
                                <span>搜索 {item.searchCount} 次</span>
                            </div>
                        </button>

                        {/* 删除按钮 */}
                        <button
                            onClick={() => onDelete(item.id)}
                            className="shrink-0 rounded-xl p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-500"
                            title="删除该记录"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
