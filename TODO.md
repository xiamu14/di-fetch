# di-fetch v1 任务清单

> 分支: `feature/v1`  
> 创建时间: 2026-01-14  
> 状态标记: ⬜ 待办 | 🔄 进行中 | ✅ 完成 | ❌ 取消

---

## Phase 1: 多实例支持 + 类型优化

- [x] 1.1 修改 `FetchEngine.ts`
  - [x] 添加 `instances: Map<string, FetchEngine>`
  - [x] 添加 `key` 属性和构造参数
  - [x] 重构 `getInstance(key?)` 支持多实例
  - [x] 添加 `destroyInstance(key?)` 方法
  - [x] 添加 `getInstanceKeys()` 方法

- [x] 1.2 修改 `FetchEntity.ts`
  - [x] 添加 `engineKey` 构造参数
  - [x] 关联指定的 FetchEngine 实例

- [x] 1.3 类型优化
  - [x] `index.ts`: 移除 `any`，使用泛型
  - [x] `FetchEntity.ts`: L53 类型断言优化
  - [x] `type.ts`: `DataObject` 使用 `unknown`

---

## Phase 2: 重命名 + 向后兼容

- [x] 2.1 `index.ts` 重命名
  - [x] `fetchX` → `fetchProxy`
  - [x] 保留 `fetchX` 作为 deprecated 别名
  - [x] 添加 `@deprecated` JSDoc 注释

- [x] 2.2 更新导出
  - [x] 确保新旧 API 都可用

---

## Phase 3: 单元测试

- [x] 3.1 测试环境搭建
  - [x] 选择测试框架 (vitest/jest) → vitest
  - [x] 配置测试脚本

- [x] 3.2 编写测试用例
  - [x] FetchEngine 多实例测试 (13 tests)
  - [x] FetchEntity 关联测试 (8 tests)
  - [x] fetchProxy 功能测试 (5 tests)
  - [x] 插件系统测试 (5 tests)

---

## Phase 4: 文档站点搭建

- [x] 4.1 初始化 fumadocs 项目
  - [x] 创建 `docs/` 目录
  - [x] 安装依赖 (fumadocs-core, fumadocs-ui, fumadocs-mdx, next)
  - [x] 配置 `next.config.mjs`
  - [x] 配置 `source.config.ts`

- [x] 4.2 配置 i18n
  - [x] 创建 `lib/i18n.ts`
  - [x] 创建 `lib/source.ts`
  - [x] 创建 `middleware.ts`

- [x] 4.3 创建页面结构
  - [x] `app/[lang]/layout.tsx`
  - [x] `app/[lang]/docs/layout.tsx`
  - [x] `app/[lang]/docs/[[...slug]]/page.tsx`
  - [x] `app/[lang]/(home)/page.tsx`

- [x] 4.4 Vercel 部署配置
  - [x] 创建 `vercel.json`
  - [x] 配置 monorepo 构建

---

## Phase 5: 文档内容编写

- [x] 5.1 英文文档 (`content/docs/en/`)
  - [x] `index.mdx` - Introduction
  - [x] `getting-started.mdx` - Quick Start
  - [x] `fetch-engine.mdx` - FetchEngine API
  - [x] `fetch-entity.mdx` - FetchEntity API
  - [x] `plugins.mdx` - Plugins
  - [x] `multi-instance.mdx` - Multi-Instance Guide
  - [x] `meta.json` - Navigation

- [x] 5.2 中文文档 (`content/docs/zh/`)
  - [x] `index.mdx` - 介绍
  - [x] `getting-started.mdx` - 快速开始
  - [x] `fetch-engine.mdx` - FetchEngine API
  - [x] `fetch-entity.mdx` - FetchEntity API
  - [x] `plugins.mdx` - 插件系统
  - [x] `multi-instance.mdx` - 多实例指南
  - [x] `meta.json` - 导航配置

---

## Phase 6: CHANGELOG 自动生成

- [x] 6.1 配置 Changesets
  - [x] 安装 `@changesets/cli`
  - [x] 初始化 `.changeset/` 配置
  - [x] 添加 `changeset` 脚本到 package.json

- [x] 6.2 创建 v1 变更记录
  - [x] 记录多实例支持
  - [x] 记录 API 重命名
  - [x] 记录类型优化

---

## 进度概览

| Phase | 描述 | 进度 |
|-------|------|------|
| 1 | 多实例支持 + 类型优化 | ✅ 100% |
| 2 | 重命名 + 向后兼容 | ✅ 100% |
| 3 | 单元测试 | ✅ 100% |
| 4 | 文档站点搭建 | ✅ 100% |
| 5 | 文档内容编写 | ✅ 100% |
| 6 | CHANGELOG 自动生成 | ✅ 100% |

**总进度: 6/6 Phases ✅**

---

## 决策记录

| 日期 | 决策 | 结果 |
|------|------|------|
| 2026-01-14 | 多实例 API 风格 | 方案 A: `new FetchEngine({ key })` |
| 2026-01-14 | fetchX 废弃策略 | 保留到下个大版本 |
| 2026-01-14 | 文档部署平台 | Vercel |
| 2026-01-14 | CHANGELOG 自动生成 | 使用 Changesets |

