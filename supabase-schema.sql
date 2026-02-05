-- Supabase 数据库表结构

-- 创建 files 表（文件表）
CREATE TABLE IF NOT EXISTS files (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  size BIGINT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  download_count INTEGER DEFAULT 0,
  is_hot BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建 posts 表（帖子表）
CREATE TABLE IF NOT EXISTS posts (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  author_name VARCHAR(100) NOT NULL,
  tags TEXT[],
  view_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 为 files 表添加示例数据
INSERT INTO files (title, size, price, download_count, is_hot) VALUES
('JavaScript 高级编程指南', 10485760, 99.99, 1250, true),
('React 实战教程', 8388608, 79.99, 890, true),
('TypeScript 入门到精通', 6291456, 69.99, 560, false),
('Node.js 后端开发', 9437184, 89.99, 720, false),
('Next.js 全栈开发', 7340032, 84.99, 480, false);

-- 为 posts 表添加示例数据
INSERT INTO posts (title, author_name, tags, view_count) VALUES
('如何优化 React 应用性能', '张三', ARRAY['React', '性能优化', '前端'], 1500),
('TypeScript 类型系统深度解析', '李四', ARRAY['TypeScript', '类型系统', '前端'], 1200),
('Node.js 微服务架构实践', '王五', ARRAY['Node.js', '微服务', '后端'], 950),
('Next.js 13 新特性详解', '赵六', ARRAY['Next.js', '前端框架', '全栈'], 1100),
('JavaScript 异步编程最佳实践', '钱七', ARRAY['JavaScript', '异步编程', '前端'], 850);

-- 创建更新时间触发器函数
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 为 files 表添加更新时间触发器
CREATE TRIGGER update_files_updated_at
BEFORE UPDATE ON files
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- 为 posts 表添加更新时间触发器
CREATE TRIGGER update_posts_updated_at
BEFORE UPDATE ON posts
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();
