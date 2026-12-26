import { createContext, useContext } from 'react'
import icons from './generated/icons.json'
import { toHash } from './navigation'
export const Desk = createContext(null)
export const useDesk = () => useContext(Desk)
export const num = (n) => String(n).padStart(2, '0')
export function Icon({ name, size = 17 }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      stroke="currentColor"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      dangerouslySetInnerHTML={{ __html: icons[name] }}
    />
  )
}
export function IconButton({ act, name, label, onClick, ...props }) {
  return (
    <button
      type="button"
      className="iconbtn"
      data-act={act}
      title={label}
      aria-label={label}
      onClick={onClick}
      {...props}
    >
      <Icon name={name} size={18} />
    </button>
  )
}
export function Link({ to, ...props }) {
  const { offline, go } = useDesk()
  return (
    <a
      href={offline ? toHash(to) : '/' + to}
      onClick={(e) => {
        if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        go(to)
      }}
      {...props}
    />
  )
}
export function toggle(array, id) {
  return array.includes(id) ? array.filter((x) => x !== id) : [...array, id]
}
