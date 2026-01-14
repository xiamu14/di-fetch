# di-fetch v1 实现方案

## 需求概述

1. **多实例支持**: 将单例模式扩展为支持多实例，通过外部传入 `key` 关联 FetchEngine 和 FetchEntity
2. **重命名**: `fetchX` → `fetchProxy`
3. **类型优化**: 移除 `any`，使用泛型 `T` 增强类型安全
4. **文档站点**: 使用 fumadocs 框架构建支持 i18n 的文档站点

---

## 1. 多实例支持

### 当前设计

```typescript
// FetchEngine.ts - 单例模式
export default class FetchEngine {
  static instance: FetchEngine;
  static getInstance() {
    if (!FetchEngine.instance) throw new Error(...);
    return FetchEngine.instance;
  }
}
```

### 新设计方案

```typescript
// FetchEngine.ts - 多实例 + 默认单例
export default class FetchEngine {
  private static instances: Map<string, FetchEngine> = new Map();
  private static DEFAULT_KEY = '__default__';

  // 保持向后兼容的默认单例
  static getInstance(key?: string): FetchEngine {
    const instanceKey = key ?? FetchEngine.DEFAULT_KEY;
    const instance = FetchEngine.instances.get(instanceKey);
    if (!instance) {
      throw new Error(
        `FetchEngine instance "${instanceKey}" not found. Please initialize first.`
      );
    }
    return instance;
  }

  constructor(options: {
    key?: string;        // 新增：实例标识符
    client: Client;
    baseUrl: string;
    headers?: HeadersObject;
  }) {
    const instanceKey = options.key ?? FetchEngine.DEFAULT_KEY;
    
    if (!FetchEngine.instances.has(instanceKey)) {
      this.key = instanceKey;
      this.client = options.client;
      this.baseUrl = options.baseUrl;
      this.headers = options?.headers ?? {};
      FetchEngine.instances.set(instanceKey, this);
    }
    return FetchEngine.instances.get(instanceKey)!;
  }

  // 新增：销毁实例
  static destroyInstance(key?: string): boolean {
    const instanceKey = key ?? FetchEngine.DEFAULT_KEY;
    return FetchEngine.instances.delete(instanceKey);
  }

  // 新增：获取所有实例 key
  static getInstanceKeys(): string[] {
    return Array.from(FetchEngine.instances.keys());
  }
}
```

### FetchEntity 关联

```typescript
// FetchEntity.ts
export default class FetchEntity<TReq extends RequestData, TRes> {
  engine: FetchEngine;

  constructor(options?: { 
    debug?: boolean;
    engineKey?: string;  // 新增：关联的 FetchEngine 实例 key
  }) {
    this.engine = FetchEngine.getInstance(options?.engineKey);
    // ...
  }
}
```

### 使用示例

```typescript
// 默认实例（向后兼容）
new FetchEngine({ client: myClient, baseUrl: '/api' });

// 命名实例（多后端场景）
new FetchEngine({ key: 'auth', client: authClient, baseUrl: '/auth-api' });
new FetchEngine({ key: 'payment', client: paymentClient, baseUrl: '/payment-api' });

// 使用
const authEntity = new FetchEntity({ engineKey: 'auth' });
const defaultEntity = new FetchEntity(); // 使用默认实例
```

---

## 2. 重命名 fetchX → fetchProxy

```typescript
// index.ts
// 导出新名称
export async function fetchProxy<TReq extends RequestData, TRes>(
  data: RequestOptions<TReq>,
  options?: { engineKey?: string }
): Promise<TRes> {
  const fetchEntity = new FetchEntity<TReq, TRes>({ engineKey: options?.engineKey });
  return fetchEntity.fetch<TReq, TRes>(data);
}

// 保持向后兼容（deprecated）
/** @deprecated 使用 fetchProxy 替代 */
export const fetchX = fetchProxy;
```

---

## 3. 类型优化 - 移除 any

### 当前问题

| 文件 | 位置 | 问题 |
|------|------|------|
| `index.ts` | L15-18 | `fetchX<P>(data: any)` |
| `FetchEntity.ts` | L53 | `requestOptions = result?.requestOptions as any` |
| `type.ts` | L60 | `DataObject = Record<string, any>` |

### 修复方案

```typescript
// index.ts
export async function fetchProxy<TReq extends RequestData, TRes>(
  data: RequestOptions<TReq>,
  options?: { engineKey?: string }
): Promise<TRes> {
  const fetchEntity = new FetchEntity<TReq, TRes>({ engineKey: options?.engineKey });
  return fetchEntity.fetch(data);
}

// FetchEntity.ts - 使用泛型约束替代 any
async fetch<TReq extends RequestData, TRes>(
  options: RequestOptions<TReq>
): Promise<TRes> {
  // ...
  let requestOptions: ProcessedRequestOptions<TReq> = { method, headers, url, data };
  
  for (const plugin of willFetch) {
    const result = plugin(requestOptions as ProcessedRequestOptions<unknown>);
    if (result?.requestOptions) {
      requestOptions = result.requestOptions as ProcessedRequestOptions<TReq>;
    }
    // ...
  }
}

// type.ts - 保留 DataObject 但限制使用场景
export type DataObject = Record<string, unknown>;  // any → unknown
```

---

## 4. 文档站点 (fumadocs + i18n)

### 目录结构

```
docs/
├── app/
│   ├── [lang]/
│   │   ├── docs/
│   │   │   ├── [[...slug]]/
│   │   │   │   └── page.tsx
│   │   │   └── layout.tsx
│   │   ├── (home)/
│   │   │   ├── page.tsx
│   │   │   └── layout.tsx
│   │   └── layout.tsx
│   ├── layout.tsx
│   └── global.css
├── content/
│   └── docs/
│       ├── en/
│       │   ├── index.mdx
│       │   ├── getting-started.mdx
│       │   ├── api/
│       │   │   ├── fetch-engine.mdx
│       │   │   ├── fetch-entity.mdx
│       │   │   └── plugins.mdx
│       │   └── meta.json
│       └── zh/
│           ├── index.mdx
│           ├── getting-started.mdx
│           ├── api/
│           │   ├── fetch-engine.mdx
│           │   ├── fetch-entity.mdx
│           │   └── plugins.mdx
│           └── meta.json
├── lib/
│   ├── i18n.ts
│   ├── source.ts
│   └── layout.shared.tsx
├── middleware.ts
├── package.json
├── source.config.ts
├── next.config.mjs
└── tsconfig.json
```

### 核心配置

```typescript
// lib/i18n.ts
import { defineI18n } from 'fumadocs-core/i18n';

export const i18n = defineI18n({
  defaultLanguage: 'en',
  languages: ['en', 'zh'],
  hideLocale: 'default-locale',  // /docs 默认英文，/zh/docs 中文
});
```

```typescript
// lib/source.ts
import { docs, meta } from '@/.source';
import { loader } from 'fumadocs-core/source';
import { createMDXSource } from 'fumadocs-mdx';
import { i18n } from '@/lib/i18n';

export const source = loader({
  source: createMDXSource(docs, meta),
  baseUrl: '/docs',
  i18n,
});
```

### 文档内容规划

| 页面 | 英文 | 中文 |
|------|------|------|
| 首页 | Introduction | 介绍 |
| 快速开始 | Getting Started | 快速开始 |
| FetchEngine API | FetchEngine | FetchEngine |
| FetchEntity API | FetchEntity | FetchEntity |
| 插件系统 | Plugins | 插件 |
| 多实例 | Multi-Instance | 多实例 |

### 依赖

```json
{
  "dependencies": {
    "fumadocs-core": "^15.x",
    "fumadocs-mdx": "^11.x",
    "fumadocs-ui": "^15.x",
    "next": "^15.x",
    "react": "^19.x"
  }
}
```

---

## 实施计划

| 阶段 | 任务 | 预估时间 |
|------|------|----------|
| **Phase 1** | 多实例支持 + 类型优化 | 1-2h |
| **Phase 2** | 重命名 + 向后兼容 | 0.5h |
| **Phase 3** | 单元测试 | 1h |
| **Phase 4** | 文档站点搭建 | 2-3h |
| **Phase 5** | 文档内容编写 (中英文) | 2-3h |

---

## 待讨论问题

1. **多实例 API 设计**:
   - 方案 A: `new FetchEngine({ key: 'auth', ... })` ← 推荐
   - 方案 B: `FetchEngine.create('auth', { ... })`
   
2. **向后兼容策略**:
   - `fetchX` 保留多久？下个大版本移除？
   
3. **文档站点部署**:
   - 部署到 Vercel？GitHub Pages？
   - 域名：`di-fetch.vercel.app` / `docs.di-fetch.dev`？

4. **是否需要 CHANGELOG**:
   - 是否需要自动生成 CHANGELOG？

---

## 确认后下一步

1. 切换到 `feature/v1` 分支 ✓
2. 按 Phase 顺序实施
3. 每个 Phase 完成后验证

