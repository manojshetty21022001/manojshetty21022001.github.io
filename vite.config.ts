import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { portfolio } from './src/data/portfolio'

export default defineConfig({
  base: process.env.BASE_PATH || '/',
  build: { rollupOptions: { input: { portfolio: 'index.html', geocanvas: 'geocanvas/index.html' } } },
  plugins: [react(), tailwindcss(), {
    name: 'portfolio-metadata',
    transformIndexHtml(html, context) {
      if (context.filename.replaceAll('\\', '/').endsWith('/geocanvas/index.html')) return html
      const site = process.env.SITE_URL
      const identity = portfolio.name ? {
        '@context': 'https://schema.org', '@type': 'Person', name: portfolio.name,
        jobTitle: portfolio.designation || undefined,
        url: site,
        sameAs: [portfolio.github, portfolio.linkedin, ...portfolio.socials.map(social => social.url)].filter(Boolean),
      } : undefined
      const escape = (value: string) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
      return {
        html: html
          .replaceAll('%PORTFOLIO_TITLE%', escape(`${portfolio.name} | ${portfolio.designation}`))
          .replaceAll('%PORTFOLIO_DESCRIPTION%', escape(portfolio.description)),
        tags: [
          ...(site ? [
            { tag: 'link', attrs: { rel: 'canonical', href: site } },
            { tag: 'meta', attrs: { property: 'og:url', content: site } },
          ] : []),
          ...(identity ? [{ tag: 'script', attrs: { type: 'application/ld+json' }, children: JSON.stringify(identity).replaceAll('<', '\\u003c') }] : []),
        ],
      }
    },
    generateBundle() {
      const site = process.env.SITE_URL
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n${site ? `Sitemap: ${new URL('sitemap.xml', site).href}\n` : ''}` })
      const location = site?.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${location && site ? `<url><loc>${location}</loc></url><url><loc>${new URL('geocanvas/', site).href.replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</loc></url>` : ''}</urlset>` })
    },
  }],
})
