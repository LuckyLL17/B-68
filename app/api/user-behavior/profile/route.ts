/**
 * 用户画像 API
 * GET /api/user-behavior/profile - 获取用户完整画像
 */
import { NextRequest } from 'next/server';
import { getAuthUser, unauthorizedResponse } from '@/lib/auth';
import { successResponse, serverErrorResponse } from '@/lib/response';
import { getUserProfile } from '@/lib/services/user-behavior-service';

/**
 * 获取用户完整画像
 */
export async function GET(request: NextRequest) {
    try {
        // 1. 验证用户登录
        const authUser = getAuthUser(request);
        if (!authUser) {
            return unauthorizedResponse('请先登录');
        }

        // 2. 获取用户画像
        const profile = await getUserProfile(authUser.userId);

        if (!profile) {
            return successResponse(null, '用户不存在');
        }

        // 3. 返回数据
        return successResponse(profile);
    } catch (error) {
        console.error('Get user profile error:', error);
        return serverErrorResponse();
    }
}
