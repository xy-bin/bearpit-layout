-- WJDR 工具站数据存储表（MySQL）
-- 用法：在宝塔面板 → 数据库 → 新建数据库 wjdr 后，
--       用 phpMyAdmin 导入本文件；或让 server.js / import-kv.js 首次运行时自动建表。

CREATE TABLE IF NOT EXISTS `kv` (
  `k` VARCHAR(191) NOT NULL PRIMARY KEY COMMENT '键（tool:xxx / ccfg:xxx / csub:xxx / cal:xxx）',
  `v` LONGTEXT NOT NULL COMMENT '值（JSON 字符串或文本）',
  `expires_at` BIGINT DEFAULT NULL COMMENT '过期时间（毫秒时间戳，NULL 表示永不过期）',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
