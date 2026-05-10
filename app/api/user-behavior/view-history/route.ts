/**
 * 用户浏览历史 API
 * GET /api/user-behavior/view-history - 获取浏览历史列表
 * POST /api/user-behavior/view-history - 记录浏览历史
 * DELETE /api/user-behavior/view-history - 清空浏览历史
 */
import { NextRequest } from 'next/server';
import { getAuthUser, unauthorizedResponse } from '@/lib/auth';
import {
    successResponse,
    paginatedResponse,
    serverErrorResponse,
} from '@/lib/response';
import {
    recordViewHistory,
    getViewHistory,
    clearViewHistory,
    analyzeAndUpdateUserTags,
} from '@/lib/services/user-behavior-service';

/**
 * 获取用户浏览历史列表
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
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '20');

        // 3. 获取浏览历史
        const { viewHistory, pagination } = await getViewHistory(
            authUser.userId,
            limit,
            (page - 1) * limit
        );

        // 4. 返回分页数据
        return paginatedResponse(viewHistory, pagination);
    } catch (error) {
        console.error('Get view history error:', error);
        return serverErrorResponse();
    }
}

/**
 * 记录浏览历史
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
        const { listingId } = body;

        if (!listingId) {
            return successResponse(null, '缺少房源ID');
        }

        // 3. 记录浏览历史
        await recordViewHistory(authUser.userId, listingId);

        // 4. 异步分析用户行为并更新标签（不阻塞响应）
        void analyzeAndUpdateUserTags(authUser.userId);

        // 5. 返回成功响应
        return successResponse(null, '浏览历史已记录');
    } catch (error) {
        console.error('Record view history error:', error);
        return serverErrorResponse();
    }
}

/**
 * 清空用户所有浏览历史
 */
export async function DELETE(request: NextRequest) {
    try {
        // 1. 验证用户登录
        const authUser = getAuthUser(request);
        if (!authUser) {
            return unauthorizedResponse('请先登录');
        }

        // 2. 清空浏览历史
        await clearViewHistory(authUser.userId);

        // 3. 返回成功响应
        return successResponse(null, '浏览历史已清空');
    } catch (error) {
        console.error('Clear view history error:', error);
        return serverErrorResponse();
    }
}
