import { createRoot } from 'react-dom/client'
import { useState, useEffect } from 'react'
import { fromHash, toHash, parsePage } from './navigation'
import recent from './generated/recent.json'
import Replay from './Replay'
import { Handbook } from './Handbook'
function Offline() {
  const [path, setPath] = useState(() => fromHash(location.hash))
  useEffect(() => {
    function route() {
      setPath(fromHash(location.hash))
    }
    window.addEventListener('hashchange', route)
    return () => window.removeEventListener('hashchange', route)
  }, [])
  useEffect(() => {
    document.title = parsePage(path).title + ' · Handbook for Agents'
  }, [path])
  return (
    <Handbook
      journal={recent}
      offline
      Replay={Replay}
      path={path}
      navigate={(next) => {
        location.hash = toHash(next)
      }}
    />
  )
}
createRoot(document.getElementById('root')).render(<Offline />)
