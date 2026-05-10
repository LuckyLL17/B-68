/**
 * 数据库初始化脚本
 * 用于创建默认管理员账号
 */
import memoryDB from './memory-db';
import { hashPassword } from './auth';

export async function initDatabase() {
  // 从环境变量读取管理员配置
  const adminEmail = process.env.ADMIN_SEED_EMAIL || 'admin@example.com';
  const adminPassword = process.env.ADMIN_SEED_PASSWORD || 'admin123456';
  const adminNickname = process.env.ADMIN_SEED_NICKNAME || '管理员';

  // 检查是否已存在管理员
  const existingAdmin = await memoryDB.findUserByEmail(adminEmail);
  
  if (!existingAdmin) {
    // 创建管理员账号
    const hashedPassword = await hashPassword(adminPassword);
    await memoryDB.createUser({
      email: adminEmail,
      password: hashedPassword,
      nickname: adminNickname,
      role: 'ADMIN',
    });
    console.log(`[InitDB] 管理员账号已创建: ${adminEmail} / ${adminPassword}`);
  } else {
    console.log(`[InitDB] 管理员账号已存在: ${adminEmail}`);
  }
}
