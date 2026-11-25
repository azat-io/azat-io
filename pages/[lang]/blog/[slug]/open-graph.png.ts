import type { CollectionEntry } from 'astro:content'

import { getCollection } from 'astro:content'

import { getLocaleFromUrl } from '~/utils/get-locale-from-url'
import { renderOpenGraph } from '~/utils/render-open-graph'
import { homepage } from '~/package.json'

interface Props {
  props: { post: CollectionEntry<'blog'> }
  params: { slug: string }
}

export async function getStaticPaths() {
  let posts = await getCollection('blog')
  return posts.map(post => {
    let [slug, locale] = post.id.split('/', 2)
    return {
      params: {
        lang: getLocaleFromUrl(new URL(locale!, homepage), true),
        slug,
      },
      props: { post },
    }
  })
}

export function GET({ props }: Props): Response {
  let { post } = props
  let [slug] = post.id.split('/', 1)

  return renderOpenGraph({
    title: post.data.title,
    slug: slug!,
  })
}
