import Link from "next/link";

const translations = {
  en: {
    hero: {
      tagline: "Dependency Injection",
      title: "Elegant Network Request Management",
      description: "A lightweight, type-safe fetch wrapper with plugin system, multi-instance support, and zero dependencies on specific HTTP libraries.",
      getStarted: "Get Started",
      viewDocs: "Documentation",
    },
    features: [
      {
        icon: "🔌",
        title: "Dependency Injection",
        description: "Inject any HTTP client - native fetch, axios, or your own implementation. Complete freedom in choosing your tools.",
        color: "sakura",
      },
      {
        icon: "🏢",
        title: "Multi-Instance",
        description: "Create isolated engine instances for different API endpoints. Perfect for microservices architecture.",
        color: "matcha",
      },
      {
        icon: "⚡",
        title: "Plugin System",
        description: "Extend functionality through lifecycle hooks. Built-in plugins for serialization, mocking, and error handling.",
        color: "sora",
      },
      {
        icon: "🛡️",
        title: "Type Safe",
        description: "Full TypeScript support with generics. Get compile-time safety for your request and response types.",
        color: "kohaku",
      },
    ],
    codeExample: {
      title: "Simple & Intuitive",
      description: "Get started in minutes with a clean, familiar API",
    },
    lifecycle: {
      title: "Request Lifecycle",
      description: "Hook into every stage of the request process",
      stages: ["initFetch", "willFetch", "HTTP Request", "didFetch", "Response"],
    },
    cta: {
      title: "Ready to simplify your API layer?",
      description: "Start building with di-fetch today",
      button: "Read the Docs",
    },
  },
  zh: {
    hero: {
      tagline: "依赖注入",
      title: "优雅的网络请求管理",
      description: "轻量级、类型安全的 fetch 封装库，支持插件系统、多实例，不依赖特定 HTTP 库。",
      getStarted: "快速开始",
      viewDocs: "查看文档",
    },
    features: [
      {
        icon: "🔌",
        title: "依赖注入",
        description: "注入任何 HTTP 客户端 - 原生 fetch、axios 或自定义实现。完全自由选择你的工具。",
        color: "sakura",
      },
      {
        icon: "🏢",
        title: "多实例支持",
        description: "为不同 API 端点创建隔离的引擎实例。完美适配微服务架构。",
        color: "matcha",
      },
      {
        icon: "⚡",
        title: "插件系统",
        description: "通过生命周期钩子扩展功能。内置序列化、Mock、错误处理插件。",
        color: "sora",
      },
      {
        icon: "🛡️",
        title: "类型安全",
        description: "完整的 TypeScript 泛型支持。在编译时获得请求和响应类型的安全保障。",
        color: "kohaku",
      },
    ],
    codeExample: {
      title: "简洁直观",
      description: "几分钟内上手，API 清晰易懂",
    },
    lifecycle: {
      title: "请求生命周期",
      description: "在请求的每个阶段注入自定义逻辑",
      stages: ["initFetch", "willFetch", "HTTP 请求", "didFetch", "响应"],
    },
    cta: {
      title: "准备好简化你的 API 层了吗？",
      description: "立即开始使用 di-fetch",
      button: "阅读文档",
    },
  },
};

const codeExample = `import { FetchEngine, fetchProxy } from 'di-fetch';

// Initialize once
new FetchEngine({
  client: myFetchClient,
  baseUrl: 'https://api.example.com',
});

// Use anywhere
const user = await fetchProxy<Request, Response>({
  path: '/users/1',
  method: 'GET',
  data: undefined,
});`;

export default async function HomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const t = translations[lang as keyof typeof translations] || translations.en;
  const docsPath = lang === "en" ? "/docs" : `/${lang}/docs`;

  return (
    <main className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden px-6 py-24 md:py-32">
        <div className="absolute inset-0 -z-10 opacity-30">
          <div className="absolute top-20 left-10 w-72 h-72 rounded-full bg-[hsl(var(--color-sakura))] blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 rounded-full bg-[hsl(var(--color-sora))] blur-3xl" />
        </div>
        
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-block px-4 py-1.5 mb-6 text-sm font-medium rounded-full bg-fd-accent text-fd-accent-foreground border border-fd-border">
            {t.hero.tagline}
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6 text-fd-foreground">
            {t.hero.title}
          </h1>
          <p className="text-lg md:text-xl text-fd-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
            {t.hero.description}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href={docsPath}
              className="px-8 py-3.5 bg-fd-primary text-fd-primary-foreground rounded-lg font-medium hover:opacity-90 transition-all shadow-sm"
            >
              {t.hero.getStarted}
            </Link>
            <Link
              href={`${docsPath}/getting-started`}
              className="px-8 py-3.5 border border-fd-border rounded-lg font-medium hover:bg-fd-accent transition-all"
            >
              {t.hero.viewDocs}
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="px-6 py-20 bg-fd-card">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {t.features.map((feature, i) => (
              <div
                key={i}
                className="group p-8 rounded-2xl border border-fd-border bg-fd-background hover:shadow-lg transition-all duration-300"
              >
                <div 
                  className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl mb-5"
                  style={{ backgroundColor: `hsl(var(--color-${feature.color}))` }}
                >
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-3 text-fd-foreground">
                  {feature.title}
                </h3>
                <p className="text-fd-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Code Example */}
      <section className="px-6 py-20">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4 text-fd-foreground">
              {t.codeExample.title}
            </h2>
            <p className="text-fd-muted-foreground">
              {t.codeExample.description}
            </p>
          </div>
          <div className="relative rounded-2xl overflow-hidden border border-fd-border bg-[hsl(30,10%,6%)] shadow-2xl">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-fd-border/20">
              <div className="w-3 h-3 rounded-full bg-red-400/80" />
              <div className="w-3 h-3 rounded-full bg-yellow-400/80" />
              <div className="w-3 h-3 rounded-full bg-green-400/80" />
              <span className="ml-4 text-sm text-gray-500">example.ts</span>
            </div>
            <pre className="p-6 overflow-x-auto text-sm">
              <code className="text-gray-300">{codeExample}</code>
            </pre>
          </div>
        </div>
      </section>

      {/* Lifecycle Visualization */}
      <section className="px-6 py-20 bg-fd-card">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4 text-fd-foreground">
            {t.lifecycle.title}
          </h2>
          <p className="text-fd-muted-foreground mb-12">
            {t.lifecycle.description}
          </p>
          <div className="flex flex-wrap justify-center items-center gap-3 md:gap-4">
            {t.lifecycle.stages.map((stage, i) => (
              <div key={i} className="flex items-center">
                <div className="px-4 py-2.5 rounded-lg bg-fd-background border border-fd-border text-sm font-medium text-fd-foreground whitespace-nowrap">
                  {stage}
                </div>
                {i < t.lifecycle.stages.length - 1 && (
                  <span className="mx-2 text-fd-muted-foreground">→</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-24">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4 text-fd-foreground">
            {t.cta.title}
          </h2>
          <p className="text-fd-muted-foreground mb-8">
            {t.cta.description}
          </p>
          <Link
            href={docsPath}
            className="inline-block px-8 py-3.5 bg-fd-primary text-fd-primary-foreground rounded-lg font-medium hover:opacity-90 transition-all shadow-sm"
          >
            {t.cta.button}
          </Link>
        </div>
      </section>
    </main>
  );
}
