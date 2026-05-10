/**
 * 单条搜索历史 API
 * DELETE /api/user-behavior/search-history/[id] - 删除单条搜索历史
 */
import { NextRequest } from 'next/server';
import { getAuthUser, unauthorizedResponse } from '@/lib/auth';
import { successResponse, serverErrorResponse } from '@/lib/response';
import { deleteSearchHistory } from '@/lib/services/user-behavior-service';

/**
 * 删除单条搜索历史
 */
export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        // 1. 验证用户登录
        const authUser = getAuthUser(request);
        if (!authUser) {
            return unauthorizedResponse('请先登录');
        }

        // 2. 删除搜索历史
        await deleteSearchHistory(authUser.userId, params.id);

        // 3. 返回成功响应
        return successResponse(null, '搜索历史已删除');
    } catch (error) {
        console.error('Delete search history error:', error);
        return serverErrorResponse();
    }
}
