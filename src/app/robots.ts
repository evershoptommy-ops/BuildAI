import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/dashboard', '/modules', '/instellingen', '/voortgang', '/prestaties', '/certificaat', '/upgraden', '/welkom', '/admin', '/success', '/checkout', '/api/',
        '/en/dashboard', '/en/instellingen', '/en/voortgang', '/en/prestaties', '/en/certificaat', '/en/upgraden', '/en/welkom', '/en/admin', '/en/success', '/en/checkout',
        // Lesinhoud zit achter een login
        '/cursussen/*/les/', '/en/cursussen/*/les/',
      ],
    },
    sitemap: 'https://clavify.io/sitemap.xml',
  }
}
