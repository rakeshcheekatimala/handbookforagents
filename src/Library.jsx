import { topics, chapters, notes } from './guide'
import { lessons } from './lessons'
import { findLesson, slug } from './navigation'
import { useDesk, Icon, Link, num } from './ui'
import { download, skill } from './downloads'

export function Reference() {
  const { page, copy } = useDesk()
  return (
    <>
      <h1>Reference</h1>
      <p className="lead">
        {topics.length} concepts in six chapters. Pick a question, copy a request or try a related
        exercise.
      </p>
      {chapters.map(([name]) => (
        <section key={name} className="section">
          <h2>{name}</h2>
          {topics.map(
            (t, i) =>
              t.chapter === name && (
                <details key={t.name} id={'ref' + i} open={t === page.topic}>
                  <summary>
                    {t.name}
                    <Icon name="chevron-down" size={16} />
                  </summary>
                  <p>{t.idea}</p>
                  <p className="code">{t.prompt}</p>
                  <div className="actions">
                    <button className="btn" data-act="quick" data-n={i} onClick={() => copy(t.prompt)}>
                      <Icon name="copy" size={15} />
                      Copy
                    </button>
                    <button
                      className="btn"
                      data-act="quickFile"
                      data-n={i}
                      onClick={() => download('practice-' + num(i + 1) + '.txt', t.prompt)}
                    >
                      <Icon name="download" size={15} />
                      Download
                    </button>
                    <Link className="inline" to={'learn/' + t.id}>
                      {findLesson(t.id).name}
                      <Icon name="arrow-right" size={15} />
                    </Link>
                    <Link
                      className="iconbtn"
                      aria-label={'Permalink to ' + t.name}
                      to={'guide/' + slug(t)}
                    >
                      <Icon name="link" size={16} />
                    </Link>
                  </div>
                </details>
              ),
          )}
        </section>
      ))}
    </>
  )
}
export function FieldNotes() {
  const { daily } = useDesk()
  return (
    <>
      <h1>Field notes</h1>
      <p className="lead">What changed our practice, and what to try next.</p>
      <Link className="today" to={'learn/' + daily.id}>
        <small>Today’s practice · Daily rotation</small>
        <h2>
          {daily.name}
          <Icon name="arrow-right" />
        </h2>
        {daily.lead}
      </Link>
      {notes.map(([title, id, obs, idea, credit]) => (
        <section key={title} className="section">
          <small>{credit} · 26 Dec 2026</small>
          <h2>{title}</h2>
          <p>{obs}</p>
          <p>{idea}</p>
          <Link className="inline" to={'learn/' + id}>
            Practice {findLesson(id).name.toLowerCase()}
            <Icon name="arrow-right" />
          </Link>
        </section>
      ))}
      <section className="section">
        <h2>Reflect on your own week</h2>
        <p>
          Use the reflection skill with excerpts you choose. Review the redacted draft before sharing it.
        </p>
        <button className="btn" data-act="reflection" onClick={() => skill(findLesson('reflection'))}>
          <Icon name="download" />
          Download reflection skill
        </button>
      </section>
    </>
  )
}
export function Saved() {
  const { prefs, lesson, open, canStore } = useDesk()
  const rows = lessons.filter(
    (l) => prefs.saved.includes(l.id) || prefs.comments[l.id] || prefs.votes[l.id] !== undefined,
  )
  return (
    <>
      <h1>Saved</h1>
      <p className="lead">
        Bookmarks, feedback and notes {canStore ? 'in this browser' : 'in this tab only'}.
      </p>
      {rows.length ? (
        rows.map((l) => (
          <section className="section" key={l.id}>
            <small>
              {[
                prefs.saved.includes(l.id) ? 'Bookmarked' : '',
                ['Useful', 'Not useful'][prefs.votes[l.id]],
                prefs.comments[l.id] ? 'Private note' : '',
              ]
                .filter(Boolean)
                .join(' · ')}
            </small>
            <h2>{l.name}</h2>
            <p className="private">{prefs.comments[l.id] || l.lead}</p>
            <div className="actions">
              <Link className="btn" to={'learn/' + l.id}>
                Practice
              </Link>
              <Link className="btn" to={'apply/' + l.id}>
                Apply
              </Link>
              <button className="btn" data-act="remove" onClick={() => open({ remove: l.id })}>
                Remove
              </button>
            </div>
          </section>
        ))
      ) : (
        <p>Use the bookmark beside Learn and Apply to save your first practice.</p>
      )}
      <div className="section">
        <Link className="inline" to={'learn/' + lesson.id}>
          Return to {lesson.name}
          <Icon name="arrow-right" />
        </Link>
      </div>
    </>
  )
}
