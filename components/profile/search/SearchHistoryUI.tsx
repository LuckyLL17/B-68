/**
 * 搜索历史 - 纯 UI 展示组件
 * 不包含任何业务逻辑，仅负责渲染搜索历史列表
 */

'use client';

import { Search, SlidersHorizontal, Trash2, X } from 'lucide-react';
import { SearchHistoryItem } from '@/lib/types';

interface SearchHistoryUIProps {
    /** 搜索历史列表 */
    items: SearchHistoryItem[];
    /** 删除单条记录回调 */
    onRemove: (searchedAt: number) => void;
    /** 清空全部记录回调 */
    onClearAll: () => void;
    /** 点击搜索项回调（快速复用搜索条件） */
    onItemClick: (item: SearchHistoryItem) => void;
}

/** 获取租金类型文字 */
function getRentTypeText(type?: string) {
    if (!type) return '';
    return type === 'WHOLE' ? '整租' : '合租';
}

/** 格式化时间 */
function formatTime(timestamp: number) {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    const diffHour = Math.floor(diffMs / 3600000);
    const diffDay = Math.floor(diffMs / 86400000);

    if (diffMin < 1) return '刚刚';
    if (diffMin < 60) return `${diffMin}分钟前`;
    if (diffHour < 24) return `${diffHour}小时前`;
    if (diffDay < 7) return `${diffDay}天前`;
    return date.toLocaleDateString('zh-CN');
}

export default function SearchHistoryUI({ items, onRemove, onClearAll, onItemClick }: SearchHistoryUIProps) {
    // 空状态
    if (items.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-16">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                    <Search className="h-7 w-7" />
                </div>
                <p className="mt-4 text-sm text-slate-400">暂无搜索记录</p>
                <p className="mt-1 text-xs text-slate-300">搜索房源时会自动保存搜索条件</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* 头部操作栏 */}
            <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">
                    共 <span className="font-medium text-slate-700">{items.length}</span> 条记录
                </p>
                <button
                    onClick={onClearAll}
                    className="flex items-center gap-1.5 text-xs text-slate-400 transition hover:text-rose-500"
                >
                    <Trash2 className="h-3.5 w-3.5" />
                    清空全部
                </button>
            </div>

            {/* 搜索列表 */}
            <div className="space-y-2">
                {items.map((item) => (
                    <div
                        key={item.searchedAt}
                        className="group flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/50 p-4 transition hover:border-slate-200 hover:bg-white"
                    >
                        {/* 关键词主体 - 可点击复用搜索 */}
                        <button
                            onClick={() => onItemClick(item)}
                            className="min-w-0 flex-1 text-left"
                        >
                            <div className="flex items-center gap-2">
                                <Search className="h-3.5 w-3.5 flex-shrink-0 text-slate-400" />
                                <span className="truncate text-sm font-medium text-slate-800">
                                    {item.keyword}
                                </span>
                            </div>
                            {/* 筛选条件标签 */}
                            <div className="mt-2 flex flex-wrap items-center gap-2">
                                {item.rentType && (
                                    <span className="rounded-full bg-sky-50 px-2 py-0.5 text-xs text-sky-600">
                                        {getRentTypeText(item.rentType)}
                                    </span>
                                )}
                                {(item.minRent !== undefined || item.maxRent !== undefined) && (
                                    <span className="flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs text-amber-600">
                                        <SlidersHorizontal className="h-3 w-3" />
                                        ¥{item.minRent ?? '0'} - {item.maxRent ?? '∞'}
                                    </span>
                                )}
                                <span className="text-xs text-slate-300">
                                    {formatTime(item.searchedAt)}
                                </span>
                            </div>
                        </button>

                        {/* 删除按钮 */}
                        <button
                            onClick={() => onRemove(item.searchedAt)}
                            className="shrink-0 rounded-lg p-1.5 text-slate-300 opacity-0 transition hover:bg-rose-50 hover:text-rose-500 group-hover:opacity-100"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
