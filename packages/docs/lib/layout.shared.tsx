import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";
import { i18n } from "@/lib/i18n";

export function baseOptions(locale: string): BaseLayoutProps {
  return {
    i18n,
    nav: {
      title: "di-fetch",
    },
    links: [
      {
        text: locale === "zh" ? "文档" : "Docs",
        url: locale === "en" ? "/docs" : `/${locale}/docs`,
        active: "nested-url",
      },
      {
        text: "GitHub",
        url: "https://github.com/xiamu14/di-fetch",
        external: true,
      },
    ],
    // Disable search for now (content is small)
    // search: false,
  };
}
