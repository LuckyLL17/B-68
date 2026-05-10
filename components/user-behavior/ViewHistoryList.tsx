/**
 * 浏览历史列表组件 - UI 展示层
 * 负责展示用户浏览过的房源列表
 */
import Link from 'next/link';
import { Building2, Clock, Trash2, MapPin } from 'lucide-react';
import { ViewHistory, Listing } from '@/lib/types';

interface ViewHistoryListProps {
    viewHistory: (ViewHistory & { listing: Listing })[];
    loading: boolean;
    onDelete: (id: string) => void;
    onClear: () => void;
}

// 辅助函数：获取租房类型显示文本
function getRentTypeText(type: string) {
    return type === 'WHOLE' ? '整租' : '合租';
}

// 辅助函数：格式化时间
function formatTime(dateStr: string) {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}天前`;
    if (hours > 0) return `${hours}小时前`;
    return '刚刚';
}

export default function ViewHistoryList({
    viewHistory,
    loading,
    onDelete,
    onClear,
}: ViewHistoryListProps) {
    // 加载状态
    if (loading) {
        return (
            <div className="rounded-[32px] border border-white/70 bg-white/92 p-8 shadow-[0_32px_120px_rgba(15,23,42,0.12)] backdrop-blur">
                <p className="text-center text-slate-500">加载中...</p>
            </div>
        );
    }

    // 空状态
    if (viewHistory.length === 0) {
        return (
            <div className="rounded-[32px] border border-white/70 bg-white/92 p-12 shadow-[0_32px_120px_rgba(15,23,42,0.12)] backdrop-blur text-center">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-slate-100">
                    <Clock className="h-10 w-10 text-slate-400" />
                </div>
                <h3 className="mt-6 text-xl font-semibold text-slate-900">暂无浏览历史</h3>
                <p className="mt-2 text-slate-500">浏览房源后，这里会记录您的浏览足迹</p>
            </div>
        );
    }

    return (
        <div className="rounded-[32px] border border-white/70 bg-white/92 p-6 shadow-[0_32px_120px_rgba(15,23,42,0.12)] backdrop-blur sm:p-8">
            {/* 头部 */}
            <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-100">
                        <Clock className="h-5 w-5 text-sky-600" />
                    </div>
                    <div>
                        <h2 className="text-xl font-semibold text-slate-950">浏览历史</h2>
                        <p className="text-sm text-slate-500">共 {viewHistory.length} 条记录</p>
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

            {/* 浏览历史列表 */}
            <div className="space-y-4">
                {viewHistory.map((item) => (
                    <div
                        key={item.id}
                        className="group flex gap-4 rounded-2xl border border-slate-200 p-4 transition hover:border-slate-300 hover:bg-slate-50"
                    >
                        {/* 房源图片 */}
                        <Link
                            href={`/listings/${item.listingId}`}
                            className="shrink-0"
                        >
                            {item.listing.images?.[0] ? (
                                <img
                                    src={item.listing.images[0]}
                                    alt={item.listing.title}
                                    className="h-24 w-32 rounded-xl object-cover transition group-hover:scale-105"
                                />
                            ) : (
                                <div className="flex h-24 w-32 items-center justify-center rounded-xl bg-slate-100">
                                    <Building2 className="h-8 w-8 text-slate-400" />
                                </div>
                            )}
                        </Link>

                        {/* 房源信息 */}
                        <div className="flex-1 min-w-0">
                            <Link href={`/listings/${item.listingId}`}>
                                <h3 className="line-clamp-1 font-semibold text-slate-900 hover:text-sky-600">
                                    {item.listing.title}
                                </h3>
                            </Link>

                            <div className="mt-1 flex items-center gap-3 text-sm text-slate-500">
                                <span className="rounded-full bg-sky-100 px-2 py-0.5 text-xs text-sky-700">
                                    {getRentTypeText(item.listing.rentType)}
                                </span>
                                <span className="flex items-center gap-1">
                                    <MapPin className="h-3 w-3" />
                                    {item.listing.address}
                                </span>
                            </div>

                            <div className="mt-2 flex items-center justify-between">
                                <div className="flex items-baseline gap-1">
                                    <span className="text-xl font-semibold text-slate-950">
                                        ¥{item.listing.rent}
                                    </span>
                                    <span className="text-sm text-slate-500">/月</span>
                                </div>
                                <span className="text-xs text-slate-400">
                                    {formatTime(item.viewedAt)}
                                </span>
                            </div>
                        </div>

                        {/* 删除按钮 */}
                        <button
                            onClick={() => onDelete(item.id)}
                            className="shrink-0 self-start rounded-xl p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-500"
                            title="删除该记录"
                        >
                            <Trash2 className="h-4 w-4" />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
