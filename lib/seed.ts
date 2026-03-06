/**
 * 数据库初始化种子
 * 在应用启动时自动创建默认管理员账户
 */
import prisma from './prisma';
import { hashPassword } from './auth';

const ADMIN_EMAIL = 'admin@example.com';
const ADMIN_PASSWORD = 'admin123';
const ADMIN_NICKNAME = '管理员';

export async function seedDatabase() {
  try {
    // 检查管理员是否已存在
    const existingAdmin = await prisma.user.findUnique({
      where: { email: ADMIN_EMAIL },
    });

    if (!existingAdmin) {
      // 创建默认管理员
      const hashedPassword = await hashPassword(ADMIN_PASSWORD);
      await prisma.user.create({
        data: {
          email: ADMIN_EMAIL,
          password: hashedPassword,
          nickname: ADMIN_NICKNAME,
          role: 'ADMIN',
        },
      });
      console.log(`✅ Default admin created: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
    } else {
      console.log(`✅ Admin already exists: ${ADMIN_EMAIL}`);
    }
  } catch (error) {
    console.error('❌ Failed to seed database:', error);
  }
}
