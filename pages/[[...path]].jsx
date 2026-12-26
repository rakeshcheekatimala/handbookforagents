import Head from 'next/head'
import { useRouter } from 'next/router'
import { useEffect } from 'react'
import { Handbook } from '../src/Handbook'
import { pagePaths, parsePage, fromHash } from '../src/navigation'

export function getStaticPaths() {
  return {
    paths: pagePaths.map((path) => ({ params: { path: path ? path.split('/') : [] } })),
    fallback: false,
  }
}
export function getStaticProps({ params }) {
  return { props: { path: (params.path || []).join('/') } }
}
export default function Page({ path }) {
  const router = useRouter()
  const page = parsePage(path)
  useEffect(() => {
    function legacy() {
      const target = fromHash(location.hash)
      if (target) router.replace('/' + target)
    }
    legacy()
    window.addEventListener('hashchange', legacy)
    return () => window.removeEventListener('hashchange', legacy)
  }, [router])
  return (
    <>
      <Head>
        <title>{page.title + ' · Handbook for Agents'}</title>
        <meta name="description" content={page.description} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {path === 'saved' || path === 'learn/handoff' ? <meta name="robots" content="noindex" /> : null}
      </Head>
      <Handbook path={path} navigate={(target) => router.push('/' + target)} />
    </>
  )
}
