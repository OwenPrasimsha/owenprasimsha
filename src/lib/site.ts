// Data bersama untuk semua halaman (header, footer, pengalih bahasa), dibaca dari Keystatic saat build.
import { createReader } from "@keystatic/core/reader";
import keystaticConfig from "../../keystatic.config";

export type Lang = "en" | "id";
export const reader = createReader(process.cwd(), keystaticConfig);

/** "/tools/ascii" → "/id/tools/ascii" untuk ID. Tautan luar dibiarkan. */
export const localPath = (path: string, lang: Lang) => (lang === "id" && path.startsWith("/") ? `/id${path}` : path);

/** path: alamat halaman versi EN. Di homepage ("/") navigasi memakai anchor langsung. */
export async function getSite(lang: Lang, path = "/") {
  const home = await reader.singletons.home.readOrThrow();
  const base = path === "/" ? "" : localPath("/", lang);
  return {
    home,
    nav: [
      { label: home.nav.work[lang], href: `${base}#work` },
      { label: home.nav.about[lang], href: `${base}#about` },
      { label: home.nav.services[lang], href: `${base}#services` },
      { label: home.nav.tools[lang], href: `${base}#tools` },
      { label: home.nav.contact[lang], href: `${base}#contact` },
    ],
    contact: {
      email: home.contact.email,
      phone: home.contact.phone,
      whatsapp: home.contact.whatsappUrl ?? "",
      location: home.contact.location[lang],
      social: [
        { label: "LinkedIn", href: home.contact.linkedin },
        { label: "GitHub", href: home.contact.github },
      ].filter((s): s is { label: string; href: string } => !!s.href),
    },
    languages: [
      { label: "EN", href: path, current: lang === "en" },
      { label: "ID", href: localPath(path, "id"), current: lang === "id" },
    ],
  };
}
