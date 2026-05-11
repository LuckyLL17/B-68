/**
 * 用户搜索历史 API
 * POST /api/user/search-history - 创建搜索历史
 * GET /api/user/search-history - 获取搜索历史列表
 */
import { NextRequest } from 'next/server';
import { getAuthUser, unauthorizedResponse } from '@/lib/auth';
import { successResponse, errorResponse, serverErrorResponse } from '@/lib/response';
import {
    createSearchHistory,
    getSearchHistories,
    clearSearchHistories,
} from '@/lib/services/user-behavior-service';
import { z } from 'zod';

const createSearchHistorySchema = z.object({
    keyword: z.string().optional(),
    searchParams: z.object({
        page: z.number().optional(),
        limit: z.number().optional(),
        rentType: z.enum(['WHOLE', 'SHARED']).optional(),
        minRent: z.number().optional(),
        maxRent: z.number().optional(),
        keyword: z.string().optional(),
    }),
    resultCount: z.number(),
});

export async function POST(request: NextRequest) {
    try {
        const authUser = getAuthUser(request);
        if (!authUser) {
            return unauthorizedResponse('请先登录');
        }

        const body = await request.json();
        const validated = createSearchHistorySchema.safeParse(body);

        if (!validated.success) {
            return errorResponse('参数错误', 400);
        }

        const history = await createSearchHistory(authUser.userId, validated.data);

        return successResponse(history);
    } catch (error) {
        console.error('Create search history error:', error);
        return serverErrorResponse();
    }
}

export async function GET(request: NextRequest) {
    try {
        const authUser = getAuthUser(request);
        if (!authUser) {
            return unauthorizedResponse('请先登录');
        }

        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get('page') || '1', 10);
        const limit = parseInt(searchParams.get('limit') || '20', 10);

        const result = await getSearchHistories(authUser.userId, page, limit);

        return successResponse(result);
    } catch (error) {
        console.error('Get search history error:', error);
        return serverErrorResponse();
    }
}

export async function DELETE(request: NextRequest) {
    try {
        const authUser = getAuthUser(request);
        if (!authUser) {
            return unauthorizedResponse('请先登录');
        }

        await clearSearchHistories(authUser.userId);

        return successResponse({ message: '搜索历史已清空' });
    } catch (error) {
        console.error('Clear search history error:', error);
        return serverErrorResponse();
    }
}
