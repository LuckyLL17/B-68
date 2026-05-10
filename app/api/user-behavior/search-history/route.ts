/**
 * 用户搜索历史 API
 * GET /api/user-behavior/search-history - 获取搜索历史列表
 * POST /api/user-behavior/search-history - 记录搜索历史
 * DELETE /api/user-behavior/search-history - 清空搜索历史
 */
import { NextRequest } from 'next/server';
import { getAuthUser, unauthorizedResponse } from '@/lib/auth';
import { successResponse, serverErrorResponse } from '@/lib/response';
import {
    recordSearchHistory,
    getSearchHistory,
    clearSearchHistory,
} from '@/lib/services/user-behavior-service';
import { RecordSearchInput } from '@/lib/types';

/**
 * 获取用户搜索历史列表
 */
export async function GET(request: NextRequest) {
    try {
        // 1. 验证用户登录
        const authUser = getAuthUser(request);
        if (!authUser) {
            return unauthorizedResponse('请先登录');
        }

        // 2. 解析查询参数
        const { searchParams } = new URL(request.url);
        const limit = parseInt(searchParams.get('limit') || '20');

        // 3. 获取搜索历史
        const searchHistory = await getSearchHistory(authUser.userId, limit);

        // 4. 返回数据
        return successResponse(searchHistory);
    } catch (error) {
        console.error('Get search history error:', error);
        return serverErrorResponse();
    }
}

/**
 * 记录搜索历史
 */
export async function POST(request: NextRequest) {
    try {
        // 1. 验证用户登录
        const authUser = getAuthUser(request);
        if (!authUser) {
            return unauthorizedResponse('请先登录');
        }

        // 2. 解析请求体
        const body = await request.json();
        const input: RecordSearchInput = {
            keyword: body.keyword,
            rentType: body.rentType,
            minRent: body.minRent,
            maxRent: body.maxRent,
        };

        // 3. 记录搜索历史
        await recordSearchHistory(authUser.userId, input);

        // 4. 返回成功响应
        return successResponse(null, '搜索历史已记录');
    } catch (error) {
        console.error('Record search history error:', error);
        return serverErrorResponse();
    }
}

/**
 * 清空用户所有搜索历史
 */
export async function DELETE(request: NextRequest) {
    try {
        // 1. 验证用户登录
        const authUser = getAuthUser(request);
        if (!authUser) {
            return unauthorizedResponse('请先登录');
        }

        // 2. 清空搜索历史
        await clearSearchHistory(authUser.userId);

        // 3. 返回成功响应
        return successResponse(null, '搜索历史已清空');
    } catch (error) {
        console.error('Clear search history error:', error);
        return serverErrorResponse();
    }
}
