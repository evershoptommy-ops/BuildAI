import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        // /modules blijft staan: dat is een live 308-redirect naar /mijn-cursussen
        '/dashboard', '/modules', '/mijn-cursussen', '/instellingen', '/voortgang', '/prestaties', '/certificaat', '/upgraden', '/welkom', '/admin', '/success', '/checkout', '/demo', '/api/',
        '/en/dashboard', '/en/mijn-cursussen', '/en/instellingen', '/en/voortgang', '/en/prestaties', '/en/certificaat', '/en/upgraden', '/en/welkom', '/en/admin', '/en/success', '/en/checkout',
        // Lesinhoud zit achter een login
        '/cursussen/*/les/', '/en/cursussen/*/les/',
      ],
    },
    sitemap: 'https://clavify.io/sitemap.xml',
  }
}
