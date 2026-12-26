import { lessons } from './lessons.js'
import { topics } from './guide.js'

export const findLesson = (id) => lessons.find((l) => l.id === id)
export const slug = (topic) =>
  topic.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-$/, '')
export const pagePaths = [
  '',
  'guide',
  'saved',
  'notes',
  ...lessons.flatMap((l) => ['learn/' + l.id, 'apply/' + l.id]),
  ...topics.map((t) => 'guide/' + slug(t)),
]
export function parsePage(path) {
  const [section, key] = path.split('/')
  const topic = section === 'guide' ? topics.find((t) => slug(t) === key) : null
  const lesson = ['learn', 'apply'].includes(section) ? findLesson(key) : null
  const pageTitle = { guide: topic?.name || 'Reference', saved: 'Saved', notes: 'Field notes' }[section]
  return {
    section: section || 'learn',
    key,
    topic,
    lesson,
    title: pageTitle || (section === 'apply' ? 'Apply · ' : '') + (lesson || lessons[0]).name,
    description:
      topic?.idea ||
      lesson?.lead ||
      'Practice software engineering with coding agents. Explore handoffs, feedback loops, verification and knowledge graphs.',
  }
}
export function fromHash(hash) {
  const raw = hash.replace(/^#/, '')
  if (/^guide\/\d+$/.test(raw)) {
    const t = topics[Number(raw.split('/')[1])]
    if (t) return 'guide/' + slug(t)
  }
  return pagePaths.includes(raw) ? raw : ''
}
export function toHash(path) {
  const index = topics.findIndex((t) => 'guide/' + slug(t) === path)
  return '#' + (index >= 0 ? 'guide/' + index : path)
}
