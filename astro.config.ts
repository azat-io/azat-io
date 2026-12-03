import { sharpImageService, svgoOptimizer, defineConfig } from 'astro/config'
import rehypeExternalLinks from 'rehype-external-links'
import { browserslistToTargets } from 'lightningcss'
import { unified } from '@astrojs/markdown-remark'
import svelteSvg from '@poppanator/sveltekit-svg'
import { shield } from '@kindspells/astro-shield'
import remarkSectionize from 'remark-sectionize'
import compress from '@playform/compress'
import browserslist from 'browserslist'
import sitemap from '@astrojs/sitemap'
import remarkMath from 'remark-math'
import svelte from '@astrojs/svelte'
import mdx from '@astrojs/mdx'
import JSON5 from 'json5'

import { remarkCopyCode } from './plugins/remark-copy-code'
import gruvboxLight from './themes/gruvbox-light.json?raw'
import { remarkHeadings } from './plugins/remark-headings'
import { remarkTypograf } from './plugins/remark-typograf'
import gruvboxDark from './themes/gruvbox-dark.json?raw'
import { remarkKatex } from './plugins/remark-katex'
import { homepage } from './package.json'

export default defineConfig({
  integrations: [
    shield({
      securityHeaders: {
        contentSecurityPolicy: {
          cspDirectives: {
            'default-src': "'none'",
          },
        },
        enableOnStaticPages: {
          provider: 'netlify',
        },
      },
      sri: {
        scriptsAllowListUrls: ['https://cdn.usefathom.com/script.js'],
      },
    }),
    compress({
      HTML: {
        'html-minifier-terser': {
          minifyCSS: false,
        },
      },
      JavaScript: false,
      Image: false,
      CSS: false,
      SVG: true,
    }),
    sitemap({
      filter: page => {
        let homepagePattern = new RegExp(`^${homepage}/?$`)
        return !homepagePattern.test(page)
      },
    }),
    svelte(),
    mdx(),
  ],
  markdown: {
    processor: unified({
      rehypePlugins: [
        [
          rehypeExternalLinks,
          {
            rel: ['noopener', 'noreferrer'],
            target: '_blank',
          },
        ],
      ],
      remarkPlugins: [
        remarkSectionize,
        remarkCopyCode,
        remarkHeadings,
        remarkTypograf,
        remarkKatex,
        remarkMath,
      ],
    }),
    shikiConfig: {
      transformers: [
        {
          pre: node => {
            delete node.properties.style
          },
        },
      ],
      themes: {
        light: JSON5.parse(gruvboxLight),
        dark: JSON5.parse(gruvboxDark),
      },
    },
  },
  vite: {
    build: {
      rollupOptions: {
        onwarn: (warning, warn) => {
          if (
            warning.plugin === 'vite:reporter' &&
            warning.message.includes('Icon.astro')
          ) {
            return
          }
          warn(warning)
        },
      },
    },
    css: {
      lightningcss: {
        targets: browserslistToTargets(
          browserslist(
            browserslist.loadConfig({ path: '.' }) ?? browserslist.defaults,
          ),
        ),
      },
      transformer: 'lightningcss',
    },
    plugins: [svelteSvg()],
  },
  prefetch: {
    defaultStrategy: 'hover',
    prefetchAll: true,
  },
  build: {
    inlineStylesheets: 'always',
    format: 'file',
  },
  experimental: {
    svgOptimizer: svgoOptimizer(),
  },
  image: {
    service: sharpImageService(),
  },
  server: {
    port: 8080,
    host: true,
  },
  compressHTML: true,
  site: homepage,
  srcDir: '.',
})
