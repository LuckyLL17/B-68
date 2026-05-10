/**
 * 用户标签 API
 * GET /api/user-behavior/tags - 获取用户所有标签
 * POST /api/user-behavior/tags/analyze - 触发用户标签分析
 */
import { NextRequest } from 'next/server';
import { getAuthUser, unauthorizedResponse } from '@/lib/auth';
import { successResponse, serverErrorResponse } from '@/lib/response';
import {
    getUserTags,
    analyzeAndUpdateUserTags,
    removeUserTag,
} from '@/lib/services/user-behavior-service';
import { UserTagType } from '@/lib/types';

/**
 * 获取用户所有标签
 */
export async function GET(request: NextRequest) {
    try {
        // 1. 验证用户登录
        const authUser = getAuthUser(request);
        if (!authUser) {
            return unauthorizedResponse('请先登录');
        }

        // 2. 获取用户标签
        const tags = await getUserTags(authUser.userId);

        // 3. 返回数据
        return successResponse(tags);
    } catch (error) {
        console.error('Get user tags error:', error);
        return serverErrorResponse();
    }
}

/**
 * 触发用户标签分析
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

        // 如果指定了要删除的标签
        if (body.action === 'remove' && body.tag) {
            await removeUserTag(authUser.userId, body.tag as UserTagType);
            return successResponse(null, '标签已移除');
        }

        // 3. 分析用户行为并更新标签
        const result = await analyzeAndUpdateUserTags(authUser.userId);

        // 4. 返回结果
        return successResponse(result, '标签分析完成');
    } catch (error) {
        console.error('Analyze user tags error:', error);
        return serverErrorResponse();
    }
}
