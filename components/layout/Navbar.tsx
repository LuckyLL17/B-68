'use client';

import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Home } from 'lucide-react';

export default function Navbar() {
    const { user, isLoggedIn, isAdmin, logout, loading } = useAuth();

    // 防止在加载认证状态时闪烁登录/注册按钮
    const renderUserActions = () => {
        if (loading) return <div className="w-20 h-8 bg-gray-100 animate-pulse rounded-md" />;

        if (isLoggedIn) {
            return (
                <>
                    <span className="text-gray-600 text-sm hidden sm:inline">
                        {user?.nickname}
                        {isAdmin && <span className="text-primary-600 ml-1">(管理员)</span>}
                    </span>
                    <button
                        onClick={logout}
                        className="btn btn-secondary text-sm"
                    >
                        退出
                    </button>
                </>
            );
        }

        return (
            <>
                <Link href="/login" className="btn btn-secondary text-sm">
                    登录
                </Link>
                <Link href="/register" className="btn btn-primary text-sm">
                    注册
                </Link>
            </>
        );
    };

    return (
        <header className="bg-white shadow-sm sticky top-0 z-50">
            <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    {/* Logo & 主导航 */}
                    <div className="flex items-center space-x-8">
                        <Link href="/" className="flex items-center text-xl font-bold text-primary-600">
                            <Home className="w-6 h-6 mr-2" />
                            租房平台
                        </Link>
                        <div className="hidden md:flex space-x-4">
                            <Link
                                href="/"
                                className="text-gray-600 hover:text-primary-600 px-3 py-2 rounded-md"
                            >
                                房源列表
                            </Link>
                            {isLoggedIn && (
                                <>
                                    <Link
                                        href="/publish"
                                        className="text-gray-600 hover:text-primary-600 px-3 py-2 rounded-md"
                                    >
                                        发布房源
                                    </Link>
                                    <Link
                                        href="/my-listings"
                                        className="text-gray-600 hover:text-primary-600 px-3 py-2 rounded-md"
                                    >
                                        我的发布
                                    </Link>
                                </>
                            )}
                            {isAdmin && (
                                <Link
                                    href="/admin"
                                    className="text-gray-600 hover:text-primary-600 px-3 py-2 rounded-md"
                                >
                                    审核管理
                                </Link>
                            )}
                        </div>
                    </div>

                    {/* 用户操作区 */}
                    <div className="flex items-center space-x-4">
                        {renderUserActions()}
                    </div>
                </div>
            </nav>
        </header>
    );
}
