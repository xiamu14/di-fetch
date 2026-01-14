import { docs } from "@/.source";
import { loader } from "fumadocs-core/source";
import { i18n } from "@/lib/i18n";

const fumadocsSource = docs.toFumadocsSource();

export const source = loader({
  baseUrl: "/docs",
  source: {
    files: fumadocsSource.files(),
  },
  i18n: {
    languages: i18n.languages,
    defaultLanguage: i18n.defaultLanguage,
    parser: "dir",
  },
});
