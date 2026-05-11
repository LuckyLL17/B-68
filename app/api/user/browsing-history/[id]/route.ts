/**
 * 单条浏览历史操作 API
 * PUT /api/user/browsing-history/[id] - 更新浏览历史
 * DELETE /api/user/browsing-history/[id] - 删除浏览历史
 */
import { NextRequest } from 'next/server';
import { getAuthUser, unauthorizedResponse } from '@/lib/auth';
import { successResponse, errorResponse, serverErrorResponse } from '@/lib/response';
import {
    updateBrowsingHistory,
    deleteBrowsingHistory,
} from '@/lib/services/user-behavior-service';
import { z } from 'zod';

const updateBrowsingHistorySchema = z.object({
    viewDuration: z.number().optional(),
    isFavorited: z.boolean().optional(),
});

export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const authUser = getAuthUser(request);
        if (!authUser) {
            return unauthorizedResponse('请先登录');
        }

        const body = await request.json();
        const validated = updateBrowsingHistorySchema.safeParse(body);

        if (!validated.success) {
            return errorResponse('参数错误', 400);
        }

        await updateBrowsingHistory(params.id, authUser.userId, validated.data);

        return successResponse({ message: '更新成功' });
    } catch (error) {
        console.error('Update browsing history error:', error);
        return serverErrorResponse();
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const authUser = getAuthUser(request);
        if (!authUser) {
            return unauthorizedResponse('请先登录');
        }

        await deleteBrowsingHistory(params.id, authUser.userId);

        return successResponse({ message: '删除成功' });
    } catch (error) {
        console.error('Delete browsing history error:', error);
        return serverErrorResponse();
    }
}
