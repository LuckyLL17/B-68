/**
 * 用户画像 API
 * GET /api/user/profile - 获取用户完整画像数据
 */
import { NextRequest } from 'next/server';
import { getAuthUser, unauthorizedResponse } from '@/lib/auth';
import { successResponse, serverErrorResponse } from '@/lib/response';
import { getUserProfile } from '@/lib/services/user-behavior-service';

export async function GET(request: NextRequest) {
    try {
        const authUser = getAuthUser(request);
        if (!authUser) {
            return unauthorizedResponse('请先登录');
        }

        const profile = await getUserProfile(authUser.userId);

        return successResponse(profile);
    } catch (error) {
        console.error('Get user profile error:', error);
        return serverErrorResponse();
    }
}
