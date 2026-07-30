import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  // De lesviewer leest MDX-bestanden via fs met dynamische paden;
  // zonder deze regel worden ze niet meegenomen in de Vercel-bundle
  outputFileTracingIncludes: {
    "/[locale]/cursussen/[slug]/les/[nummer]": ["./content/**/*"],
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
