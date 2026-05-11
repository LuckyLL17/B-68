/**
 * 用户登录 API
 * POST /api/auth/login
 */
import { NextRequest } from 'next/server';
import memoryDB from '@/lib/memory-db';
import { verifyPassword, generateToken } from '@/lib/auth';
import { loginSchema } from '@/lib/validations';
import { successResponse, errorResponse, validationErrorResponse, serverErrorResponse } from '@/lib/response';

export async function POST(request: NextRequest) {
  try {
    // 1. 解析请求体
    const body = await request.json();
    
    // 2. 验证参数
    const result = loginSchema.safeParse(body);
    if (!result.success) {
      return validationErrorResponse(result.error.flatten().fieldErrors as Record<string, string[]>);
    }
    
    const { email, password } = result.data;
    
    // 3. 查找用户（使用 memoryDB 直接获取包含密码的用户信息用于验证
    const userWithPassword = await memoryDB.findUserByEmail(email);
    
    if (!userWithPassword) {
      return errorResponse('邮箱或密码错误', 401);
    }
    
    // 4. 验证密码
    const isValid = await verifyPassword(password, userWithPassword.password);
    if (!isValid) {
      return errorResponse('邮箱或密码错误', 401);
    }
    
    // 5. 生成 Token
    const token = generateToken({
      userId: userWithPassword.id,
      email: userWithPassword.email,
      role: userWithPassword.role,
    });
    
    // 6. 返回成功响应
    return successResponse({
      token,
      user: {
        id: userWithPassword.id,
        email: userWithPassword.email,
        nickname: userWithPassword.nickname,
        role: userWithPassword.role,
      },
    }, '登录成功');
    
  } catch (error) {
    console.error('Login error:', error);
    return serverErrorResponse();
  }
}
