'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

export default function SearchFilter() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');
    const [rentType, setRentType] = useState(searchParams.get('rentType') || '');
    const [minRent, setMinRent] = useState(searchParams.get('minRent') || '');
    const [maxRent, setMaxRent] = useState(searchParams.get('maxRent') || '');

    const handleSearch = () => {
        const params = new URLSearchParams();
        if (keyword) params.set('keyword', keyword);
        if (rentType) params.set('rentType', rentType);
        if (minRent) params.set('minRent', minRent);
        if (maxRent) params.set('maxRent', maxRent);
        params.set('page', '1');
        router.push(`/?${params.toString()}`);
    };

    const resetFilters = () => {
        setKeyword('');
        setRentType('');
        setMinRent('');
        setMaxRent('');
        router.push('/');
    };

    return (
        <div className="card mb-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {/* 关键词搜索 */}
                <div className="md:col-span-2">
                    <input
                        value={keyword}
                        onChange={(e) => setKeyword(e.target.value)}
                        type="text"
                        placeholder="搜索标题、地址..."
                        className="input"
                        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    />
                </div>

                {/* 租房类型 */}
                <div>
                    <select
                        value={rentType}
                        onChange={(e) => setRentType(e.target.value)}
                        className="input"
                    >
                        <option value="">全部类型</option>
                        <option value="WHOLE">整租</option>
                        <option value="SHARED">合租</option>
                    </select>
                </div>

                {/* 价格范围 */}
                <div className="flex items-center space-x-2">
                    <input
                        value={minRent}
                        onChange={(e) => setMinRent(e.target.value)}
                        type="number"
                        placeholder="最低价"
                        className="input"
                        min="0"
                    />
                    <span className="text-gray-500">-</span>
                    <input
                        value={maxRent}
                        onChange={(e) => setMaxRent(e.target.value)}
                        type="number"
                        placeholder="最高价"
                        className="input"
                        min="0"
                    />
                </div>
            </div>

            {/* 按钮 */}
            <div className="flex justify-end space-x-4 mt-4">
                <button onClick={resetFilters} className="btn btn-secondary">
                    重置
                </button>
                <button onClick={handleSearch} className="btn btn-primary">
                    搜索
                </button>
            </div>
        </div>
    );
}
