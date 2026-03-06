'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { apiClient } from '@/lib/api-client';
import { Listing, PaginationInfo, PaginatedResponse } from '@/lib/types';
import Pagination from '@/components/common/Pagination';
import { toast } from 'react-hot-toast';
import { useAuth } from '@/contexts/AuthContext';
import { Trash2, ExternalLink } from 'lucide-react';

export default function MyListingsPage() {
    const { user, isLoggedIn, loading: authLoading } = useAuth();
    const [listings, setListings] = useState<Listing[]>([]);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState<PaginationInfo | null>(null);
    const [page, setPage] = useState(1);

    const fetchMyListings = async (p: number) => {
        setLoading(true);
        try {
            const res = await apiClient.get<PaginatedResponse<Listing>>(`/listings/my?page=${p}&limit=10`);
            setListings(res.data);
            setPagination(res.pagination);
        } catch (error: any) {
            toast.error(error.message || '加载失败');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isLoggedIn) {
            fetchMyListings(page);
        }
    }, [isLoggedIn, page]);

    const handleDelete = async (id: string) => {
        if (!confirm('确定要删除这个房源吗？')) return;

        try {
            await apiClient.delete(`/listings/${id}`);
            toast.success('删除成功');
            fetchMyListings(page);
        } catch (error: any) {
            toast.error(error.message || '删除失败');
        }
    };

    const getStatusInfo = (status: string) => {
        switch (status) {
            case 'PENDING':
                return { text: '待审核', class: 'badge-pending' };
            case 'APPROVED':
                return { text: '已通过', class: 'badge-approved' };
            case 'REJECTED':
                return { text: '已驳回', class: 'badge-rejected' };
            default:
                return { text: status, class: '' };
        }
    };

    if (authLoading) return null;
    if (!isLoggedIn) return <div>请先登录</div>;

    return (
        <div className="min-h-screen flex flex-col">
            <Navbar />

            <main className="flex-1 max-w-4xl mx-auto px-4 py-8 w-full">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">我的发布</h1>
                        <p className="text-gray-500 mt-1">管理您发布的房源及其审核状态</p>
                    </div>
                    <Link href="/publish" className="btn btn-primary">
                        发布新房源
                    </Link>
                </div>

                {loading ? (
                    <div className="text-center py-20">
                        <p className="text-gray-500">加载中...</p>
                    </div>
                ) : listings.length === 0 ? (
                    <div className="text-center py-20 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                        <p className="text-gray-500 mb-6 text-lg">您还没有发布任何房源</p>
                        <Link href="/publish" className="btn btn-primary px-8">
                            立即发布
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {listings.map((listing) => {
                            const status = getStatusInfo(listing.status);
                            return (
                                <div key={listing.id} className="card flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-2">
                                            <h3 className="text-lg font-bold text-gray-900 line-clamp-1">{listing.title}</h3>
                                            <span className={`badge ${status.class}`}>
                                                {status.text}
                                            </span>
                                        </div>

                                        <div className="text-gray-600 flex items-center gap-4 text-sm">
                                            <span className="text-primary-600 font-bold text-base">¥{listing.rent}/月</span>
                                            <span>{listing.rentType === 'WHOLE' ? '整租' : '合租'}</span>
                                            {listing.area && <span>{listing.area}㎡</span>}
                                            <span className="text-gray-400">|</span>
                                            <span>📍 {listing.address}</span>
                                        </div>

                                        {listing.status === 'REJECTED' && listing.rejectReason && (
                                            <div className="mt-3 p-3 bg-red-50 rounded-lg text-red-600 text-sm border border-red-100 italic">
                                                驳回原因：{listing.rejectReason}
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-2 w-full md:w-auto">
                                        <Link
                                            href={`/listings/${listing.id}`}
                                            className="btn btn-secondary text-sm flex-1 md:flex-none py-2"
                                        >
                                            <ExternalLink className="w-4 h-4 mr-1" />
                                            查看
                                        </Link>
                                        <button
                                            onClick={() => handleDelete(listing.id)}
                                            className="btn bg-red-50 text-red-600 hover:bg-red-100 text-sm flex-1 md:flex-none py-2"
                                        >
                                            <Trash2 className="w-4 h-4 mr-1" />
                                            删除
                                        </button>
                                    </div>
                                </div>
                            );
                        })}

                        {pagination && pagination.totalPages > 1 && (
                            <div className="mt-8 flex justify-center">
                                <Pagination current={pagination.page} total={pagination.totalPages} />
                            </div>
                        )}
                    </div>
                )}
            </main>

            <Footer />
        </div>
    );
}
