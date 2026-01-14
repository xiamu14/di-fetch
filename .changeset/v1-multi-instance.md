---
"di-fetch": minor
---

## Multi-Instance Support

FetchEngine now supports multiple instances with unique keys:

```typescript
// Create named instances
new FetchEngine({ key: 'auth', client, baseUrl: '/auth-api' });
new FetchEngine({ key: 'payment', client, baseUrl: '/payment-api' });

// Use specific engine
const entity = new FetchEntity({ engineKey: 'auth' });
await fetchProxy(options, { engineKey: 'auth' });
```

### New APIs

- `FetchEngine.getInstance(key?)` - Get instance by key
- `FetchEngine.destroyInstance(key?)` - Remove instance
- `FetchEngine.getInstanceKeys()` - List all instance keys
- `FetchEngine.clearAllInstances()` - Remove all instances
- `FetchEntity({ engineKey })` - Associate with specific engine
- `fetchProxy(options, { engineKey })` - Use specific engine

### Renamed

- `fetchX` → `fetchProxy` (fetchX is deprecated, will be removed in next major version)

### Type Improvements

- Removed `any` types, replaced with generics and `unknown`
- Better type inference for request/response
