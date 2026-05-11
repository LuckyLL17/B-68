/**
 * 用户浏览历史 API
 * POST /api/user/browsing-history - 创建浏览历史
 * GET /api/user/browsing-history - 获取浏览历史列表
 */
import { NextRequest } from 'next/server';
import { getAuthUser, unauthorizedResponse } from '@/lib/auth';
import { successResponse, errorResponse, serverErrorResponse } from '@/lib/response';
import {
    createBrowsingHistory,
    getBrowsingHistories,
    clearBrowsingHistories,
} from '@/lib/services/user-behavior-service';
import { z } from 'zod';

const createBrowsingHistorySchema = z.object({
    listingId: z.string(),
    listingTitle: z.string(),
    listingRent: z.number(),
    listingAddress: z.string(),
    listingCoverImage: z.string().optional(),
});

export async function POST(request: NextRequest) {
    try {
        const authUser = getAuthUser(request);
        if (!authUser) {
            return unauthorizedResponse('请先登录');
        }

        const body = await request.json();
        const validated = createBrowsingHistorySchema.safeParse(body);

        if (!validated.success) {
            return errorResponse('参数错误', 400);
        }

        const history = await createBrowsingHistory(authUser.userId, validated.data);

        return successResponse(history);
    } catch (error) {
        console.error('Create browsing history error:', error);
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

        const result = await getBrowsingHistories(authUser.userId, page, limit);

        return successResponse(result);
    } catch (error) {
        console.error('Get browsing history error:', error);
        return serverErrorResponse();
    }
}

export async function DELETE(request: NextRequest) {
    try {
        const authUser = getAuthUser(request);
        if (!authUser) {
            return unauthorizedResponse('请先登录');
        }

        await clearBrowsingHistories(authUser.userId);

        return successResponse({ message: '浏览历史已清空' });
    } catch (error) {
        console.error('Clear browsing history error:', error);
        return serverErrorResponse();
    }
}
