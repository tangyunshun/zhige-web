import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
  console.log('开始初始化数据库...')

  // 创建默认角色
  const roles = [
    { code: 'super_admin', name: '超级管理员', description: '拥有所有权限' },
    { code: 'admin', name: '管理员', description: '系统管理权限' },
    { code: 'moderator', name: '版主', description: '版块管理权限' },
    { code: 'publisher', name: '创作者', description: '发布内容权限' },
    { code: 'user', name: '普通用户', description: '默认用户角色' },
  ]

  for (const roleData of roles) {
    const existingRole = await prisma.role.findUnique({
      where: { code: roleData.code }
    })

    if (!existingRole) {
      await prisma.role.create({
        data: roleData
      })
      console.log(`创建角色: ${roleData.name}`)
    }
  }

  // 创建默认权限
  const permissions = [
    // 用户管理
    { name: 'user:read', display_name: '查看用户', category: '用户管理' },
    { name: 'user:create', display_name: '创建用户', category: '用户管理' },
    { name: 'user:update', display_name: '更新用户', category: '用户管理' },
    { name: 'user:delete', display_name: '删除用户', category: '用户管理' },
    // 文件管理
    { name: 'file:read', display_name: '查看文件', category: '文件管理' },
    { name: 'file:create', display_name: '上传文件', category: '文件管理' },
    { name: 'file:update', display_name: '更新文件', category: '文件管理' },
    { name: 'file:delete', display_name: '删除文件', category: '文件管理' },
    // 帖子管理
    { name: 'post:read', display_name: '查看帖子', category: '帖子管理' },
    { name: 'post:create', display_name: '发布帖子', category: '帖子管理' },
    { name: 'post:update', display_name: '更新帖子', category: '帖子管理' },
    { name: 'post:delete', display_name: '删除帖子', category: '帖子管理' },
    // 版块管理
    { name: 'section:read', display_name: '查看版块', category: '版块管理' },
    { name: 'section:create', display_name: '创建版块', category: '版块管理' },
    { name: 'section:update', display_name: '更新版块', category: '版块管理' },
    { name: 'section:delete', display_name: '删除版块', category: '版块管理' },
  ]

  for (const permData of permissions) {
    const existingPerm = await prisma.permission.findUnique({
      where: { name: permData.name }
    })

    if (!existingPerm) {
      await prisma.permission.create({
        data: permData
      })
      console.log(`创建权限: ${permData.display_name}`)
    }
  }

  // 为角色分配权限
  // 超级管理员拥有所有权限
  const superAdminRole = await prisma.role.findUnique({
    where: { code: 'super_admin' }
  })

  if (superAdminRole) {
    const allPermissions = await prisma.permission.findMany()
    for (const perm of allPermissions) {
      const existingRolePerm = await prisma.rolePermission.findFirst({
        where: {
          roleId: superAdminRole.id,
          permissionName: perm.name
        }
      })

      if (!existingRolePerm) {
        await prisma.rolePermission.create({
          data: {
            roleId: superAdminRole.id,
            permissionName: perm.name
          }
        })
      }
    }
    console.log('为超级管理员分配所有权限')
  }

  // 为普通用户分配基本权限
  const userRole = await prisma.role.findUnique({
    where: { code: 'user' }
  })

  if (userRole) {
    const basicPermissions = ['file:read', 'post:read', 'post:create', 'section:read']
    for (const permName of basicPermissions) {
      const existingRolePerm = await prisma.rolePermission.findFirst({
        where: {
          roleId: userRole.id,
          permissionName: permName
        }
      })

      if (!existingRolePerm) {
        await prisma.rolePermission.create({
          data: {
            roleId: userRole.id,
            permissionName: permName
          }
        })
      }
    }
    console.log('为普通用户分配基本权限')
  }

  // 创建超级管理员账号
  const adminEmail = 'admin@example.com'
  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail }
  })

  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash('admin123', 10)
    const adminUser = await prisma.user.create({
      data: {
        username: 'admin',
        email: adminEmail,
        password_hash: passwordHash,
        bio: '系统超级管理员'
      }
    })

    // 为管理员分配超级管理员角色
    if (superAdminRole) {
      await prisma.userRole.create({
        data: {
          userId: adminUser.id,
          roleId: superAdminRole.id
        }
      })
    }

    console.log('创建超级管理员账号: admin@example.com')
    console.log('默认密码: admin123')
  }

  console.log('数据库初始化完成!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
