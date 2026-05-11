/**
 * 单条搜索历史操作 API
 * DELETE /api/user/search-history/[id] - 删除搜索历史
 */
import { NextRequest } from 'next/server';
import { getAuthUser, unauthorizedResponse } from '@/lib/auth';
import { successResponse, serverErrorResponse } from '@/lib/response';
import { deleteSearchHistory } from '@/lib/services/user-behavior-service';

export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const authUser = getAuthUser(request);
        if (!authUser) {
            return unauthorizedResponse('请先登录');
        }

        await deleteSearchHistory(params.id, authUser.userId);

        return successResponse({ message: '删除成功' });
    } catch (error) {
        console.error('Delete search history error:', error);
        return serverErrorResponse();
    }
}
