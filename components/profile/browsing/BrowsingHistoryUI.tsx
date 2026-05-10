/**
 * 浏览历史 - 纯 UI 展示组件
 * 不包含任何业务逻辑，仅负责渲染浏览历史列表
 */

'use client';

import Link from 'next/link';
import { Building2, MapPin, Trash2 } from 'lucide-react';
import { BrowsingHistoryItem } from '@/lib/types';

interface BrowsingHistoryUIProps {
    /** 浏览历史列表 */
    items: BrowsingHistoryItem[];
    /** 删除单条记录回调 */
    onRemove: (listingId: string) => void;
    /** 清空全部记录回调 */
    onClearAll: () => void;
}

/** 获取租金类型文字 */
function getRentTypeText(type: string) {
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

export default function BrowsingHistoryUI({ items, onRemove, onClearAll }: BrowsingHistoryUIProps) {
    // 空状态
    if (items.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-16">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                    <Building2 className="h-7 w-7" />
                </div>
                <p className="mt-4 text-sm text-slate-400">暂无浏览记录</p>
                <p className="mt-1 text-xs text-slate-300">浏览房源详情页时会自动记录</p>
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

            {/* 浏览列表 */}
            <div className="space-y-3">
                {items.map((item) => (
                    <div
                        key={item.listingId}
                        className="group flex items-center gap-4 rounded-2xl border border-slate-100 bg-slate-50/50 p-4 transition hover:border-slate-200 hover:bg-white"
                    >
                        {/* 封面缩略图 */}
                        <Link href={`/listings/${item.listingId}`} className="shrink-0">
                            {item.coverImage ? (
                                <img
                                    src={item.coverImage}
                                    alt={item.title}
                                    className="h-14 w-20 rounded-xl object-cover"
                                />
                            ) : (
                                <div className="flex h-14 w-20 items-center justify-center rounded-xl bg-slate-200 text-slate-400">
                                    <Building2 className="h-5 w-5" />
                                </div>
                            )}
                        </Link>

                        {/* 信息区 */}
                        <Link href={`/listings/${item.listingId}`} className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                                <h4 className="truncate text-sm font-medium text-slate-800">
                                    {item.title}
                                </h4>
                                <span className="shrink-0 rounded-full bg-sky-50 px-2 py-0.5 text-xs text-sky-600">
                                    {getRentTypeText(item.rentType)}
                                </span>
                            </div>
                            <div className="mt-1 flex items-center gap-3 text-xs text-slate-400">
                                <span className="flex items-center gap-1">
                                    <MapPin className="h-3 w-3" />
                                    {item.address}
                                </span>
                                <span>¥{item.rent}/月</span>
                                <span>{formatTime(item.viewedAt)}</span>
                            </div>
                        </Link>

                        {/* 删除按钮 */}
                        <button
                            onClick={(e) => {
                                e.preventDefault();
                                onRemove(item.listingId);
                            }}
                            className="shrink-0 rounded-lg p-1.5 text-slate-300 opacity-0 transition hover:bg-rose-50 hover:text-rose-500 group-hover:opacity-100"
                        >
                            <Trash2 className="h-4 w-4" />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
