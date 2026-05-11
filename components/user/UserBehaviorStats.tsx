'use client';

import {
    Eye,
    Search,
    Clock,
    MapPin,
    DollarSign,
    Maximize2,
    Home,
    Activity,
} from 'lucide-react';
import { useUserProfile } from '@/hooks/useUserProfile';

/**
 * 用户行为统计组件
 * 展示用户的行为数据概览
 */
export default function UserBehaviorStats() {
    const { behaviorStats, loading } = useUserProfile();

    if (loading && !behaviorStats) {
        return (
            <div className="rounded-[28px] border border-white/70 bg-white/92 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
                <p className="text-center text-slate-500">加载中...</p>
            </div>
        );
    }

    if (!behaviorStats) {
        return (
            <div className="rounded-[28px] border border-white/70 bg-white/92 p-8 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
                <div className="flex flex-col items-center justify-center text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100">
                        <Activity className="h-8 w-8 text-slate-400" />
                    </div>
                    <p className="mt-4 text-slate-500">暂无行为数据</p>
                    <p className="mt-2 text-sm text-slate-400">开始浏览房源后会生成行为统计</p>
                </div>
            </div>
        );
    }

    const stats = [
        {
            icon: <Eye className="h-5 w-5" />,
            label: '浏览房源',
            value: `${behaviorStats.totalBrowsed} 套`,
            color: 'bg-sky-50 text-sky-600',
        },
        {
            icon: <Search className="h-5 w-5" />,
            label: '搜索次数',
            value: `${behaviorStats.totalSearches} 次`,
            color: 'bg-purple-50 text-purple-600',
        },
        {
            icon: <Clock className="h-5 w-5" />,
            label: '平均浏览时长',
            value: `${Math.round(behaviorStats.avgViewDuration)} 秒`,
            color: 'bg-amber-50 text-amber-600',
        },
        {
            icon: <DollarSign className="h-5 w-5" />,
            label: '平均预算',
            value: behaviorStats.avgBudget
                ? `¥${Math.round(behaviorStats.avgBudget)}`
                : '--',
            color: 'bg-emerald-50 text-emerald-600',
        },
        {
            icon: <Maximize2 className="h-5 w-5" />,
            label: '偏好面积',
            value:
                behaviorStats.preferredMinArea && behaviorStats.preferredMaxArea
                    ? `${Math.round(behaviorStats.preferredMinArea)}-${Math.round(behaviorStats.preferredMaxArea)} ㎡`
                    : behaviorStats.preferredMinArea
                      ? `≥${Math.round(behaviorStats.preferredMinArea)} ㎡`
                      : behaviorStats.preferredMaxArea
                        ? `≤${Math.round(behaviorStats.preferredMaxArea)} ㎡`
                        : '--',
            color: 'bg-rose-50 text-rose-600',
        },
        {
            icon: <Home className="h-5 w-5" />,
            label: '偏好户型',
            value: behaviorStats.preferredRentType
                ? behaviorStats.preferredRentType === 'WHOLE'
                    ? '整租'
                    : '合租'
                : '--',
            color: 'bg-indigo-50 text-indigo-600',
        },
    ];

    return (
        <div className="rounded-[28px] border border-white/70 bg-white/92 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
            <div className="mb-6 flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 text-white">
                    <Activity className="h-4 w-4" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900">行为统计</h3>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {stats.map((stat, index) => (
                    <div
                        key={index}
                        className="rounded-2xl border border-slate-100 p-4"
                    >
                        <div className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${stat.color}`}>
                            {stat.icon}
                        </div>
                        <p className="mt-3 text-sm text-slate-500">{stat.label}</p>
                        <p className="mt-1 text-xl font-semibold text-slate-900">{stat.value}</p>
                    </div>
                ))}
            </div>

            {behaviorStats.preferredLocations.length > 0 && (
                <div className="mt-6">
                    <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-slate-500" />
                        <span className="text-sm text-slate-500">偏好区域</span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                        {behaviorStats.preferredLocations.map((location, index) => (
                            <span
                                key={index}
                                className="rounded-full bg-sky-50 px-3 py-1 text-sm text-sky-700"
                            >
                                {location}
                            </span>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
