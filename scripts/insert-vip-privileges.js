const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const vipPrivileges = [
  {
    permissionId: 'vip.privilege.no_ads',
    name: '免广告',
    description: 'VIP 免广告体验，浏览页面无广告干扰',
    module: 'vip_privilege',
    roles: '[]',
    hasConfigValue: false,
  },
  {
    permissionId: 'vip.privilege.exclusive_customer_service',
    name: '专属客服',
    description: 'VIP 专属客服，享受优先响应和一对一服务',
    module: 'vip_privilege',
    roles: '[]',
    hasConfigValue: false,
  },
  {
    permissionId: 'vip.privilege.premium_resource_access',
    name: '付费/高级资源库免积分访问',
    description: 'VIP 可免积分访问付费和高级资源库',
    module: 'vip_privilege',
    roles: '[]',
    hasConfigValue: false,
  },
  {
    permissionId: 'vip.privilege.vip_badge',
    name: 'VIP 尊贵标识',
    description: 'VIP 尊贵身份标识，在个人资料和评论中展示',
    module: 'vip_privilege',
    roles: '[]',
    hasConfigValue: false,
  },
  {
    permissionId: 'vip.privilege.hd_preview',
    name: '高清预览',
    description: 'VIP 高清资源预览，支持更高分辨率的预览图',
    module: 'vip_privilege',
    roles: '[]',
    hasConfigValue: false,
  },
  {
    permissionId: 'vip.privilege.priority_review',
    name: '优先审核',
    description: 'VIP 上传的资源享受优先审核，更快上架',
    module: 'vip_privilege',
    roles: '[]',
    hasConfigValue: false,
  },
  {
    permissionId: 'vip.privilege.monthly_free_downloads',
    name: '每月免费下载额度(次)',
    description: 'VIP 每月免费下载额度，可下载指定次数的资源',
    module: 'vip_privilege',
    roles: '[]',
    hasConfigValue: true,
  },
  {
    permissionId: 'vip.privilege.upload_size_limit',
    name: '单次上传体积上限(MB)',
    description: 'VIP 单次上传文件体积上限提升',
    module: 'vip_privilege',
    roles: '[]',
    hasConfigValue: true,
  },
  {
    permissionId: 'vip.privilege.global_purchase_discount',
    name: '全局购买资源折扣(折)',
    description: 'VIP 购买资源享受全局折扣优惠',
    module: 'vip_privilege',
    roles: '[]',
    hasConfigValue: true,
  },
  {
    permissionId: 'vip.privilege.creator_withdrawal_fee',
    name: '创作者提现手续费(%)',
    description: 'VIP 创作者享受更低的提现手续费',
    module: 'vip_privilege',
    roles: '[]',
    hasConfigValue: true,
  },
  {
    permissionId: 'vip.privilege.daily_task_reward_multiplier',
    name: '每日任务奖励倍率(%)',
    description: 'VIP 完成每日任务获得额外奖励倍率',
    module: 'vip_privilege',
    roles: '[]',
    hasConfigValue: true,
  },
];

async function insertVipPrivileges() {
  console.log('开始插入 VIP 特权权限...');
  
  for (const privilege of vipPrivileges) {
    try {
      // 检查权限是否已存在
      const existing = await prisma.permission.findUnique({
        where: { permissionId: privilege.permissionId }
      });
      
      if (existing) {
        console.log(`权限 ${privilege.permissionId} 已存在，跳过`);
        continue;
      }
      
      // 插入权限
      await prisma.permission.create({
        data: privilege
      });
      console.log(`✅ 成功插入权限: ${privilege.permissionId}`);
    } catch (error) {
      console.error(`❌ 插入权限 ${privilege.permissionId} 失败:`, error.message);
    }
  }
  
  console.log('\nVIP 特权权限插入完成！');
}

insertVipPrivileges()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
