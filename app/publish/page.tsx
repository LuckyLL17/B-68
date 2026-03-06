'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { apiClient } from '@/lib/api-client';
import { toast } from 'react-hot-toast';
import { X } from 'lucide-react';
import { CreateListingInput, RentType } from '@/lib/types';

export default function PublishPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [tagInput, setTagInput] = useState('');

    const [form, setForm] = useState<CreateListingInput>({
        title: '',
        rent: 0,
        address: '',
        rentType: 'WHOLE',
        area: undefined,
        floor: '',
        tags: [],
        description: '',
        images: [],
    });

    const addTag = () => {
        const tag = tagInput.trim();
        if (tag && form.tags && form.tags.length < 10 && !form.tags.includes(tag)) {
            setForm({ ...form, tags: [...form.tags, tag] });
        }
        setTagInput('');
    };

    const removeTag = (index: number) => {
        const newTags = [...(form.tags || [])];
        newTags.splice(index, 1);
        setForm({ ...form, tags: newTags });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const data: any = {
                title: form.title,
                rent: Number(form.rent),
                address: form.address,
                rentType: form.rentType,
            };

            if (form.area) data.area = Number(form.area);
            if (form.floor) data.floor = form.floor;
            if (form.tags && form.tags.length > 0) data.tags = form.tags;
            if (form.description) data.description = form.description;

            await apiClient.post('/listings', data);
            toast.success('发布成功，请等待管理员审核');
            router.push('/my-listings');
        } catch (error: any) {
            toast.error(error.message || '发布失败');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col">
            <Navbar />

            <main className="flex-1 max-w-2xl mx-auto px-4 py-8 w-full">
                <div className="card">
                    <h1 className="text-2xl font-bold mb-6">发布房源</h1>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* 基础信息 */}
                        <div className="space-y-4">
                            <h2 className="text-lg font-medium border-b pb-2 text-gray-800">基础信息（必填）</h2>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    标题 <span className="text-red-500">*</span>
                                </label>
                                <input
                                    value={form.title}
                                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                                    type="text"
                                    required
                                    minLength={5}
                                    maxLength={100}
                                    className="input"
                                    placeholder="请输入房源标题（5-100字）"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        月租金 <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <input
                                            value={form.rent === 0 ? '' : form.rent}
                                            onChange={(e) => setForm({ ...form, rent: Number(e.target.value) })}
                                            type="number"
                                            required
                                            min={1}
                                            className="input pr-12"
                                            placeholder="请输入租金"
                                        />
                                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
                                            元/月
                                        </span>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        租房类型 <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        value={form.rentType}
                                        onChange={(e) => setForm({ ...form, rentType: e.target.value as RentType })}
                                        className="input"
                                        required
                                    >
                                        <option value="WHOLE">整租</option>
                                        <option value="SHARED">合租</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    地址 <span className="text-red-500">*</span>
                                </label>
                                <input
                                    value={form.address}
                                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                                    type="text"
                                    required
                                    minLength={5}
                                    maxLength={200}
                                    className="input"
                                    placeholder="请输入详细地址"
                                />
                            </div>
                        </div>

                        {/* 可选信息 */}
                        <div className="space-y-4">
                            <h2 className="text-lg font-medium border-b pb-2 text-gray-800">详细信息（选填）</h2>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">面积</label>
                                    <div className="relative">
                                        <input
                                            value={form.area || ''}
                                            onChange={(e) => setForm({ ...form, area: e.target.value ? Number(e.target.value) : undefined })}
                                            type="number"
                                            min={1}
                                            step="0.1"
                                            className="input pr-12"
                                            placeholder="请输入面积"
                                        />
                                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
                                            ㎡
                                        </span>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">楼层</label>
                                    <input
                                        value={form.floor}
                                        onChange={(e) => setForm({ ...form, floor: e.target.value })}
                                        type="text"
                                        maxLength={20}
                                        className="input"
                                        placeholder="如：3/18"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">标签</label>
                                <div className="flex items-center space-x-2 mb-2">
                                    <input
                                        value={tagInput}
                                        onChange={(e) => setTagInput(e.target.value)}
                                        type="text"
                                        maxLength={10}
                                        className="input flex-1"
                                        placeholder="输入标签后按回车添加"
                                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                                    />
                                    <button type="button" onClick={addTag} className="btn btn-secondary">
                                        添加
                                    </button>
                                </div>
                                {form.tags && form.tags.length > 0 && (
                                    <div className="flex flex-wrap gap-2">
                                        {form.tags.map((tag, index) => (
                                            <span
                                                key={index}
                                                className="inline-flex items-center px-3 py-1 rounded-full bg-primary-100 text-primary-700 text-sm"
                                            >
                                                {tag}
                                                <button
                                                    type="button"
                                                    onClick={() => removeTag(index)}
                                                    className="ml-2 text-primary-500 hover:text-primary-700"
                                                >
                                                    <X className="w-3 h-3" />
                                                </button>
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">详细描述</label>
                                <textarea
                                    value={form.description}
                                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                                    rows={4}
                                    maxLength={2000}
                                    className="input min-h-[100px]"
                                    placeholder="请详细描述房源信息（户型、装修、设施等）"
                                ></textarea>
                            </div>
                        </div>

                        {/* 提交按钮 */}
                        <div className="flex justify-end space-x-4 pt-4 border-t">
                            <button
                                type="button"
                                onClick={() => router.back()}
                                className="btn btn-secondary"
                            >
                                取消
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="btn btn-primary px-8"
                            >
                                {loading ? '发布中...' : '提交审核'}
                            </button>
                        </div>
                    </form>
                </div>
            </main>

            <Footer />
        </div>
    );
}
