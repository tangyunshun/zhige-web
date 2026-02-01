# 修复 Prisma Schema @relation 错误

## 问题分析

在 `prisma/schema.prisma` 文件中，`User` 模型的一对多关系字段（如 `sections`, `comments`, `posts`, `files`）上错误地添加了 `@relation` 属性。这导致了 `Error parsing attribute "@relation"` 错误。

## 修复计划

### 1. 修改 User 模型
- **删除**以下字段的 `@relation(...)` 部分：
  - `files` 字段：删除 `@relation(fields: [id], references: [uploader_id])`
  - `posts` 字段：删除 `@relation(fields: [id], references: [author_id])`
  - `comments` 字段：删除 `@relation(fields: [id], references: [author_id])`
  - `sections` 字段：删除 `@relation(fields: [id], references: [creator_id])`

### 2. 保留另一端模型的 @relation 定义
- **保留** `File`, `Post`, `Comment`, `Section` 模型中的 `@relation` 定义
- 这些模型中的 `@relation` 定义是正确的，不需要修改

### 3. 格式化 Schema 文件
- 运行 `npx prisma format` 确保格式正确
- 这将自动调整 Schema 文件的格式，使其符合 Prisma 的最佳实践

## 修改前后对比

### 修改前
```prisma
model User {
  // ...
  files        File[]      @relation(fields: [id], references: [uploader_id])
  posts        Post[]      @relation(fields: [id], references: [author_id])
  comments     Comment[]   @relation(fields: [id], references: [author_id])
  sections     Section[]   @relation(fields: [id], references: [creator_id])
}
```

### 修改后
```prisma
model User {
  // ...
  files        File[]
  posts        Post[]
  comments     Comment[]
  sections     Section[]
}
```

## 验证步骤
1. 修改完成后，运行 `npx prisma format`
2. 检查是否有任何错误信息
3. 确保 Schema 文件格式正确