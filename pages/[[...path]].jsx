import dynamic from 'next/dynamic'
import Head from 'next/head'
import { useRouter } from 'next/router'
import { useEffect } from 'react'
import { Handbook } from '../src/Handbook'
import { pagePaths, parsePage, fromHash, casePath } from '../src/navigation'

const Replay = dynamic(() => import('../src/Replay'))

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
  const active = path === 'experiments' && router.isReady ? casePath(router.query.case) : path
  const page = parsePage(active)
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
      <Handbook Replay={Replay} path={active} navigate={(target) => router.push('/' + target)} />
    </>
  )
}
