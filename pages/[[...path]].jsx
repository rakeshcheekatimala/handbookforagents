import entries from '../src/generated/journal.json'
import dynamic from 'next/dynamic'
import Head from 'next/head'
import { useRouter } from 'next/router'
import { useEffect } from 'react'
import { Handbook } from '../src/Handbook'
import { pagePaths, parsePage, fromHash, casePath } from '../src/navigation'

const Replay = dynamic(() => import('../src/Replay'))

export function getStaticPaths() {
  return {
    paths: [...pagePaths, ...entries.map((e) => 'til/' + e.id)].map((path) => ({
      params: { path: path ? path.split('/') : [] },
    })),
    fallback: false,
  }
}
export function getStaticProps({ params }) {
  const path = (params.path || []).join('/')
  const journal =
    path === 'til'
      ? entries.map(({ id, title, date }) => ({ id, title, date }))
      : entries.filter((e) => 'til/' + e.id === path)
  return { props: { path, journal } }
}
export default function Page({ path, journal }) {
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
      <Handbook
        journal={journal}
        Replay={Replay}
        path={active}
        navigate={(target) => router.push('/' + target)}
      />
    </>
  )
}
