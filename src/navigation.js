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
  'til',
  'experiments',
  ...lessons.flatMap((l) => ['learn/' + l.id, 'apply/' + l.id]),
  ...topics.map((t) => 'guide/' + slug(t)),
]
export const caseIds = ['overlap', 'timeout', 'separate', 'normal']
export function casePath(id) {
  return 'experiments?case=' + (caseIds.includes(id) ? id : 'overlap')
}
export function parsePage(path) {
  if (path === 'experiments' || path.startsWith('experiments?')) {
    const key = path.split('?case=')[1]
    return {
      section: 'experiments',
      key: caseIds.includes(key) ? key : 'overlap',
      title: 'Booking replay',
      description:
        'Step through overlapping requests and compare payment receipts in a synthetic ledger.',
    }
  }
  const [section, key] = path.split('/')
  const topic = section === 'guide' ? topics.find((t) => slug(t) === key) : null
  const lesson = ['learn', 'apply'].includes(section) ? findLesson(key) : null
  const pageTitle = {
    til: 'Today I Learned',
    guide: topic?.name || 'Reference',
    saved: 'Saved',
    notes: 'Field notes',
  }[section]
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
  if (raw.startsWith('experiments/')) return casePath(raw.slice(12))
  if (/^guide\/\d+$/.test(raw)) {
    const t = topics[Number(raw.split('/')[1])]
    if (t) return 'guide/' + slug(t)
  }
  if (/^til\/[a-z0-9-]+$/.test(raw)) return raw
  return pagePaths.includes(raw) ? raw : ''
}
export function toHash(path) {
  if (path.startsWith('experiments?')) return '#experiments/' + parsePage(path).key
  const index = topics.findIndex((t) => 'guide/' + slug(t) === path)
  return '#' + (index >= 0 ? 'guide/' + index : path)
}
