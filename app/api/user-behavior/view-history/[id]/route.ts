/**
 * 单条浏览历史 API
 * DELETE /api/user-behavior/view-history/[id] - 删除单条浏览历史
 */
import { NextRequest } from 'next/server';
import { getAuthUser, unauthorizedResponse } from '@/lib/auth';
import { successResponse, serverErrorResponse } from '@/lib/response';
import { deleteViewHistory } from '@/lib/services/user-behavior-service';

/**
 * 删除单条浏览历史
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

        // 2. 删除浏览历史
        await deleteViewHistory(authUser.userId, params.id);

        // 3. 返回成功响应
        return successResponse(null, '浏览历史已删除');
    } catch (error) {
        console.error('Delete view history error:', error);
        return serverErrorResponse();
    }
}
