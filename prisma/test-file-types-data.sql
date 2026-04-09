-- 文件类型管理测试数据
-- 用于测试 http://localhost:3001/admin/system/file-types 页面功能

-- 插入文件分类
INSERT INTO sys_file_category (name, code, sort, description, icon, is_active, created_at, updated_at) VALUES
('图片文件', 'image', 1, '支持常见图片格式，自动生成缩略图', '🖼️', 1, NOW(), NOW()),
('文档文件', 'document', 2, '支持办公文档格式，可在线预览', '📄', 1, NOW(), NOW()),
('视频文件', 'video', 3, '支持主流视频格式，自动转码', '🎬', 1, NOW(), NOW()),
('音频文件', 'audio', 4, '支持常见音频格式，在线播放', '🎵', 1, NOW(), NOW()),
('压缩文件', 'archive', 5, '支持常见压缩格式，自动解压预览', '📦', 1, NOW(), NOW()),
('代码文件', 'code', 6, '支持源代码文件，语法高亮预览', '📜', 1, NOW(), NOW());

-- 获取分类 ID（需要根据实际插入的 ID 调整）
SET @image_category_id = (SELECT id FROM sys_file_category WHERE code = 'image' LIMIT 1);
SET @document_category_id = (SELECT id FROM sys_file_category WHERE code = 'document' LIMIT 1);
SET @video_category_id = (SELECT id FROM sys_file_category WHERE code = 'video' LIMIT 1);
SET @audio_category_id = (SELECT id FROM sys_file_category WHERE code = 'audio' LIMIT 1);
SET @archive_category_id = (SELECT id FROM sys_file_category WHERE code = 'archive' LIMIT 1);
SET @code_category_id = (SELECT id FROM sys_file_category WHERE code = 'code' LIMIT 1);

-- 插入图片文件扩展名
INSERT INTO sys_file_extension (ext, category_id, description, is_active, created_at) VALUES
('jpg', @image_category_id, 'JPEG 图片格式', 1, NOW()),
('png', @image_category_id, 'PNG 图片格式', 1, NOW()),
('gif', @image_category_id, 'GIF 动图格式', 1, NOW()),
('webp', @image_category_id, 'WebP 图片格式', 1, NOW()),
('svg', @image_category_id, 'SVG 矢量图格式', 0, NOW()),
('bmp', @image_category_id, 'BMP 位图格式', 0, NOW());

-- 插入文档文件扩展名
INSERT INTO sys_file_extension (ext, category_id, description, is_active, created_at) VALUES
('pdf', @document_category_id, 'PDF 文档格式', 1, NOW()),
('doc', @document_category_id, 'Word 文档格式', 1, NOW()),
('docx', @document_category_id, 'Word 文档格式（新版）', 1, NOW()),
('xls', @document_category_id, 'Excel 表格格式', 1, NOW()),
('xlsx', @document_category_id, 'Excel 表格格式（新版）', 1, NOW()),
('ppt', @document_category_id, 'PowerPoint 演示文稿格式', 1, NOW()),
('pptx', @document_category_id, 'PowerPoint 演示文稿格式（新版）', 1, NOW()),
('txt', @document_category_id, '纯文本格式', 1, NOW());

-- 插入视频文件扩展名
INSERT INTO sys_file_extension (ext, category_id, description, is_active, created_at) VALUES
('mp4', @video_category_id, 'MP4 视频格式', 1, NOW()),
('avi', @video_category_id, 'AVI 视频格式', 0, NOW()),
('mov', @video_category_id, 'MOV 视频格式', 0, NOW()),
('wmv', @video_category_id, 'WMV 视频格式', 0, NOW()),
('flv', @video_category_id, 'FLV 视频格式', 0, NOW()),
('mkv', @video_category_id, 'MKV 视频格式', 0, NOW());

-- 插入音频文件扩展名
INSERT INTO sys_file_extension (ext, category_id, description, is_active, created_at) VALUES
('mp3', @audio_category_id, 'MP3 音频格式', 1, NOW()),
('wav', @audio_category_id, 'WAV 音频格式', 1, NOW()),
('flac', @audio_category_id, 'FLAC 无损音频格式', 0, NOW()),
('aac', @audio_category_id, 'AAC 音频格式', 1, NOW()),
('ogg', @audio_category_id, 'OGG 音频格式', 0, NOW());

-- 插入压缩文件扩展名
INSERT INTO sys_file_extension (ext, category_id, description, is_active, created_at) VALUES
('zip', @archive_category_id, 'ZIP 压缩格式', 1, NOW()),
('rar', @archive_category_id, 'RAR 压缩格式', 1, NOW()),
('7z', @archive_category_id, '7Z 压缩格式', 0, NOW()),
('tar', @archive_category_id, 'TAR 压缩格式', 0, NOW()),
('gz', @archive_category_id, 'GZ 压缩格式', 0, NOW());

-- 插入代码文件扩展名
INSERT INTO sys_file_extension (ext, category_id, description, is_active, created_at) VALUES
('js', @code_category_id, 'JavaScript 源代码文件', 1, NOW()),
('ts', @code_category_id, 'TypeScript 源代码文件', 1, NOW()),
('py', @code_category_id, 'Python 源代码文件', 1, NOW()),
('java', @code_category_id, 'Java 源代码文件', 1, NOW()),
('html', @code_category_id, 'HTML 网页文件', 1, NOW()),
('css', @code_category_id, 'CSS 样式表文件', 1, NOW()),
('json', @code_category_id, 'JSON 数据格式文件', 1, NOW()),
('xml', @code_category_id, 'XML 数据格式文件', 1, NOW());
