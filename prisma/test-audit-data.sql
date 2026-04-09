-- 文件审核功能测试数据
-- 用于测试 /admin/content/audit 页面

-- 插入测试资源（待审核状态）
INSERT INTO `resource` (
  `title`,
  `description`,
  `price`,
  `file_size`,
  `file_type`,
  `author_name`,
  `user_id`,
  `is_published`,
  `created_at`,
  `views`,
  `downloads`,
  `likes`,
  `purchases`,
  `currency_type`,
  `is_flash_sale`,
  `tags`,
  `ui_color`,
  `file_url`,
  `file_description`
) VALUES
(
  '2026 字节跳动最新面经与薪资揭秘',
  '包含字节跳动 2026 年最新面试题目、薪资范围及面试技巧，涵盖技术、产品、运营等多个岗位。文档详细记录了每一轮面试的问题和回答要点，以及 HR 谈薪的技巧。',
  50.00,
  '12582912',
  'PDF',
  '架构老炮',
  '1',
  false,  -- is_published = false 表示待审核
  NOW(),
  0,
  0,
  0,
  0,
  'points',
  false,
  '面试，字节跳动，求职',
  'blue',
  '/uploads/test1.pdf',
  'PDF 文档'
),
(
  'Figma 组件库设计系统完整模板',
  '一套完整的 Figma 组件库设计系统，包含按钮、表单、导航、卡片等 50+ 个常用组件，支持自动布局和变体功能，可直接用于项目快速原型设计。',
  0,  -- 免费资源（会增加风险分）
  '52428800',
  'Figma',
  '设计达人',
  '2',
  false,
  NOW(),
  0,
  0,
  0,
  0,
  'points',
  false,
  'Figma，组件库，设计系统',
  'purple',
  '/uploads/test2.fig',
  'Figma 源文件'
),
(
  'Python 数据分析实战项目源码',
  '完整的 Python 数据分析项目，包含数据爬取、清洗、分析、可视化全流程。使用 pandas、numpy、matplotlib 等主流库，适合初学者学习参考。',
  30.00,
  '8388608',
  'Code',
  '代码工匠',
  '3',
  false,
  NOW(),
  0,
  0,
  0,
  0,
  'points',
  false,
  'Python，数据分析，源码',
  'emerald',
  '/uploads/test3.zip',
  'ZIP 压缩包'
),
(
  '2026 互联网行业趋势分析报告',
  '深度分析 2026 年互联网行业发展趋势，涵盖 AI、云计算、大数据、元宇宙等热门领域。包含行业数据、典型案例和未来预测。',
  100.00,
  '20971520',
  'PDF',
  '行业观察',
  '4',
  false,
  NOW(),
  0,
  0,
  0,
  0,
  'points',
  false,
  '行业报告，互联网，趋势',
  'blue',
  '/uploads/test4.pdf',
  'PDF 文档'
),
(
  'React 18 完整视频教程',
  'React 18 从入门到精通完整视频教程，包含 Hooks、Context、Redux Toolkit、Next.js 等核心知识点。总时长 12 小时，1080P 高清画质。',
  80.00,
  '524288000',  -- 大文件（会增加风险分）
  'Video',
  '前端讲师',
  '5',
  false,
  NOW(),
  0,
  0,
  0,
  0,
  'points',
  false,
  'React，教程，视频',
  'blue',
  '/uploads/test5.mp4',
  'MP4 视频'
);

-- 为新用户（7 天内注册）创建测试资源
INSERT INTO `resource` (
  `title`,
  `description`,
  `price`,
  `file_size`,
  `file_type`,
  `author_name`,
  `user_id`,
  `is_published`,
  `created_at`,
  `views`,
  `downloads`,
  `likes`,
  `purchases`,
  `currency_type`,
  `is_flash_sale`,
  `tags`,
  `ui_color`,
  `file_url`,
  `file_description`
) VALUES
(
  '新手上路的第一个项目',
  '这是我第一次上传的项目，请大家多多关照。包含一个简单的待办事项应用。',
  0,
  '1048576',
  'Code',
  '新手小白',
  '6',  -- 假设用户 ID=6 是新用户
  false,
  NOW(),
  0,
  0,
  0,
  0,
  'points',
  false,
  '新手，项目',
  'blue',
  '/uploads/test6.zip',
  'ZIP 压缩包'
);

-- 查询待审核资源
SELECT 
  r.id,
  r.title,
  r.file_type,
  r.price,
  r.is_published,
  r.created_at,
  u.username,
  up.nickname,
  vl.name as vip_level
FROM `resource` r
LEFT JOIN `user` u ON r.user_id = u.id
LEFT JOIN `user_profile` up ON u.id = up.user_id
LEFT JOIN `vip_level` vl ON u.vip_level_id = vl.id
WHERE r.is_published = false
ORDER BY r.created_at DESC;
