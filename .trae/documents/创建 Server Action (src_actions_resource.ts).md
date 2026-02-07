# 创建 Server Action (src/actions/resource.ts) 计划

## 任务分析
用户要求创建一个 Server Action 文件，负责处理资源相关的后端逻辑，包括获取用户资源列表和创建新资源的功能。

## 当前状态
- `src/actions` 目录已存在
- 已有一个 `resource.ts` 文件，但内容与要求不符
- 项目中使用 `import { db } from "@/lib/db"` 来导入 Prisma 实例，而非 `import { prisma } from "@/lib/prisma"`

## 实施计划
1. **替换现有文件内容**
   - 完全覆盖 `src/actions/resource.ts` 文件的内容
   - 使用用户提供的代码结构

2. **调整导入语句**
   - 将 `import { prisma } from "@/lib/prisma"` 改为 `import { db } from "@/lib/db"`
   - 确保与项目中现有的导入方式一致

3. **修改函数实现**
   - 在所有数据库操作中，将 `prisma.resource` 改为 `db.resource`
   - 保持其他逻辑不变

4. **验证代码**
   - 确保代码语法正确
   - 确保函数签名和返回值符合要求

## 预期结果
创建一个符合用户要求的 Server Action 文件，包含以下功能：
- `getUserResources`: 获取当前用户的资源列表
- `createResource`: 创建新资源（模拟上传后的入库）
- 使用正确的 Prisma 实例导入方式
- 包含适当的错误处理和缓存刷新逻辑