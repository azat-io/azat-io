import { ImageResponse } from 'takumi-js/response'
import { readFile } from 'node:fs/promises'
import path from 'node:path'

interface OpenGraphCard {
  title: string
  slug: string
}

const STYLES = `
  .card {
    position: relative;
    display: flex;
    inline-size: 100%;
    block-size: 100%;
    background: #181818;
  }

  .cover {
    inline-size: 100%;
    block-size: 100%;
    object-fit: cover;
  }

  .caption {
    position: absolute;
    inset-block-end: 52px;
    inset-inline-start: 52px;
    display: flex;
    gap: 24px;
    align-items: flex-end;
    box-sizing: border-box;
    max-inline-size: 1096px;
    padding-block: 28px;
    padding-inline: 32px;
    color: #f6bd40;
    background: #1b1b1b;
    border-radius: 16px;
  }

  .logo {
    flex-shrink: 0;
    inline-size: 64px;
    block-size: 64px;
  }

  .title {
    margin: 0;
    font: 700 52px / 1.3 'Co Text';
  }
`

export function renderOpenGraph({ title, slug }: OpenGraphCard): ImageResponse {
  let cover = path.resolve('content', 'blog', slug, 'assets', 'hero.png')
  let html = `
    <div class="card">
      <img class="cover" src="${escapeHtml(cover)}" />
      <div class="caption">
        <svg class="logo" viewBox="0 0 64 64" fill="none">
          <path
            d="M33.6952 25.9138L24.3441 10.351L0.999993 24.3776L5.67552 32.159L21.2383 22.8079L25.9138 30.5893L10.351 39.9404L15.4737 47.3999L22.8079 43.0462L30.5893 38.3707L39.9404 53.9334L63.2845 39.9069L58.609 32.1255L43.0462 41.4766C43.0462 41.4766 40.1966 36.734 38.3707 33.6952C36.5448 30.6564 33.6952 25.9138 33.6952 25.9138Z"
            fill="currentColor"
          />
        </svg>
        <h1 class="title">${escapeHtml(title)}</h1>
      </div>
    </div>
  `

  return new ImageResponse(html, {
    fonts: [
      {
        data: () => readFile(path.resolve('public/fonts/co-text-bold.woff2')),
        name: 'Co Text',
        weight: 700,
      },
    ],
    images: [{ data: () => readFile(cover), src: cover }],
    css: STYLES,
    height: 630,
    width: 1200,
  })
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}
