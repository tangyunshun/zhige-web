// 权限模板管理
// 从数据库查询系统预设权限模板

// 从数据库获取系统模板
export async function getSystemTemplatesFromDB(db: any) {
  try {
    const templates = await db.permissionTemplate.findMany({
      where: { isSystem: true, isActive: true },
      include: {
        items: {
          include: {
            permission: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    return templates.map((template: any) => ({
      templateId: template.templateId,
      name: template.name,
      description: template.description,
      permissions: template.items.map((item: any) => item.permissionId),
    }));
  } catch (error) {
    console.error('从数据库获取系统模板失败:', error);
    return [];
  }
}

// 初始化系统模板的函数
export async function initializeSystemTemplates(db: any, adminUserId: string) {
  const results = {
    created: 0,
    updated: 0,
    errors: [] as string[],
  };

  // 从数据库获取系统模板配置
  const systemTemplates = await getSystemTemplatesFromDB(db);

  if (systemTemplates.length === 0) {
    console.warn('数据库中没有找到系统模板配置，请先执行SQL初始化脚本');
    return results;
  }

  for (const templateConfig of systemTemplates) {
    try {
      // 检查模板是否已存在
      const existingTemplate = await db.permissionTemplate.findUnique({
        where: { templateId: templateConfig.templateId },
      });

      if (existingTemplate) {
        // 更新现有模板
        await db.permissionTemplate.update({
          where: { templateId: templateConfig.templateId },
          data: {
            name: templateConfig.name,
            description: templateConfig.description,
            isSystem: true,
            isActive: true,
            updatedBy: adminUserId,
            items: {
              deleteMany: {},
              create: templateConfig.permissions.map((permissionId: string) => ({
                permissionId,
              })),
            },
          },
        });
        results.updated++;
      } else {
        // 创建新模板
        await db.permissionTemplate.create({
          data: {
            templateId: templateConfig.templateId,
            name: templateConfig.name,
            description: templateConfig.description,
            isSystem: true,
            isActive: true,
            createdBy: adminUserId,
            updatedBy: adminUserId,
            items: {
              create: templateConfig.permissions.map((permissionId: string) => ({
                permissionId,
              })),
            },
          },
        });
        results.created++;
      }
    } catch (error) {
      console.error(`初始化模板 ${templateConfig.templateId} 失败:`, error);
      results.errors.push(templateConfig.templateId);
    }
  }

  return results;
}

// 应用权限模板到角色或用户
export async function applyPermissionTemplate(
  db: any,
  templateId: string,
  targetType: 'role' | 'user',
  targetId: string,
  options: { replaceExisting?: boolean } = {}
) {
  try {
    // 获取模板
    const template = await db.permissionTemplate.findUnique({
      where: { templateId },
      include: {
        items: true,
      },
    });

    if (!template) {
      return { success: false, error: '模板不存在' };
    }

    const permissionIds = template.items.map((item: any) => item.permissionId);

    if (targetType === 'role') {
      // 应用到角色
      if (options.replaceExisting) {
        // 替换现有权限
        await db.rolePermission.deleteMany({
          where: { roleId: targetId },
        });
      }

      // 添加新权限
      for (const permissionId of permissionIds) {
        await db.rolePermission.upsert({
          where: {
            roleId_permissionId: {
              roleId: targetId,
              permissionId,
            },
          },
          update: {},
          create: {
            roleId: targetId,
            permissionId,
          },
        });
      }
    } else {
      // 应用到用户
      if (options.replaceExisting) {
        // 替换现有权限
        await db.userPermission.deleteMany({
          where: { userId: targetId },
        });
      }

      // 添加新权限
      for (const permissionId of permissionIds) {
        await db.userPermission.upsert({
          where: {
            userId_permissionId: {
              userId: targetId,
              permissionId,
            },
          },
          update: {},
          create: {
            userId: targetId,
            permissionId,
          },
        });
      }
    }

    return { success: true, message: `权限模板应用成功，共分配 ${permissionIds.length} 个权限` };
  } catch (error) {
    console.error('应用权限模板失败:', error);
    return { success: false, error: '应用权限模板失败' };
  }
}
