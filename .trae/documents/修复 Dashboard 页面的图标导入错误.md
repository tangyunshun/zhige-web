## 问题分析

**错误类型：** Runtime ReferenceError
**错误信息：** Check is not defined
**错误位置：** src/app/dashboard/page.tsx:107:77

**根本原因：**

* 在 dashboard/page.tsx 文件中使用了 `Check`、`Wallet` 和 `Bell` 图标

* 但在文件顶部的 lucide-react 导入语句中没有包含这些图标

## 修复方案

**修改文件：** src/app/dashboard/page.tsx

**具体修改：**

1. 在 lucide-react 的导入语句中添加缺失的图标
2. 将当前的导入语句：

   ```typescript
   import { 
     TrendingUp, Download, Eye, Users, 
     MoreHorizontal, ArrowUpRight, Plus, 
     FileText, CreditCard, ChevronRight
   } from "lucide-react";
   ```

   修改为：

   ```typescript
   import { 
     TrendingUp, Download, Eye, Users, 
     MoreHorizontal, ArrowUpRight, Plus, 
     FileText, CreditCard, ChevronRight,
     Check, Wallet, Bell
   } from "lucide-react";
   ```

**修复效果：**

* 解决 "Check is not defined" 的运行时错误

* 同时添加 `Wallet` 和 `Bell` 图标，避免其他可能的类似错误

* 确保 Dashboard 页面的动态通知部分能够正常显示所有图标

**技术说明：**

* 这是一个简单的导入错误修复，只需要在 lucide-react 的导入语句中添加缺失的图标名称

* 修复后，Dashboard 页面的动态通知部分将能够正确显示所有图标，包括审核

