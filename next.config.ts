import type { NextConfig } from "next";
import fs from "node:fs";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// Blog (src/content/blog, geplaatst via het JAVAKA portaal): het menu-item verschijnt pas als er een zichtbaar
// artikel is. Elke plaatsing is een commit en dus een nieuwe build, dus dit klopt altijd.
const heeftBlog = (() => {
  try {
    return fs
      .readdirSync("src/content/blog")
      .some((n) => n.endsWith(".md") && !/^tonen:\s*false\s*$/m.test(fs.readFileSync(`src/content/blog/${n}`, "utf8")));
  } catch {
    return false;
  }
})();

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_HEEFT_BLOG: heeftBlog ? "1" : "" },
  // De lesviewer leest MDX-bestanden via fs met dynamische paden;
  // zonder deze regel worden ze niet meegenomen in de Vercel-bundle
  outputFileTracingIncludes: {
    "/[locale]/cursussen/[slug]/les/[nummer]": ["./content/**/*"],
    // De blog leest src/content/blog via fs
    "/[locale]/blog": ["./src/content/blog/**/*"],
    "/[locale]/blog/[slug]": ["./src/content/blog/**/*"],
  },
  async redirects() {
    return [
      // Het oude modules-gedeelte is vervangen door de cursuscatalogus
      { source: "/modules", destination: "/mijn-cursussen", permanent: true },
      { source: "/modules/:path*", destination: "/mijn-cursussen", permanent: true },
      // Nederlandse aliassen voor de auth- en betaalpagina's (Clerk gebruikt /sign-in en /sign-up)
      { source: "/inloggen", destination: "/sign-in", permanent: true },
      { source: "/registreren", destination: "/sign-up", permanent: true },
      { source: "/wachtwoord-vergeten", destination: "/sign-in", permanent: true },
      { source: "/succes", destination: "/success", permanent: true },
      // Oude footer-link
      { source: "/privacybeleid", destination: "/privacy", permanent: true },
    ];
  },
};

export default withNextIntl(nextConfig);
