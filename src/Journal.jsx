import { Link, useDesk, Icon } from './ui'
function Choices({ rows }) {
  return rows.map(([choice, why, other]) => (
    <div className="choice" key={choice}>
      <strong>{choice}</strong>
      <p>{why}</p>
      <span>Alternative · {other}</span>
    </div>
  ))
}
export default function Journal({ data }) {
  const { page, offline } = useDesk()
  const entry = data.find((e) => e.id === page.key)
  if (!entry)
    return (
      <>
        <h1>Today I Learned</h1>
        <p className="lead">Notes from building software. What I chose, what else I tried and why.</p>
        {offline && (
          <p>
            Recent entries only.{' '}
            <a href="https://handbookforagents.vercel.app/til">Full archive online ↗</a>
          </p>
        )}
        {Object.entries(Object.groupBy(data, (e) => e.date.slice(0, 7))).map(([month, items]) => (
          <section className="section" key={month}>
            <h2>
              {new Date(month + '-01T12:00Z').toLocaleDateString('en', {
                month: 'long',
                year: 'numeric',
                timeZone: 'UTC',
              })}
            </h2>
            {items.map((e) => (
              <Link className="daylink" key={e.id} to={'til/' + e.id}>
                <time dateTime={e.date}>{e.date.slice(8)}</time>
                <strong>{e.title}</strong>
                <Icon name="arrow-right" />
              </Link>
            ))}
          </section>
        ))}
      </>
    )
  const { date, title, prompt, body, points, rows, extra } = entry
  return (
    <article className="journal">
      <Link to="til">← Today I Learned</Link>
      <time dateTime={date}>{date}</time>
      <h1>{title}</h1>
      <h2>The prompt</h2>
      <blockquote>{prompt}</blockquote>
      <h2>What I learned</h2>
      {body.split('\n\n').map((p) => (
        <p key={p}>{p}</p>
      ))}
      {entry.diagram && (
        <img style={{ maxWidth: '100%' }} src={entry.diagram} alt={title + ' diagram'} />
      )}
      <section>
        <h2>Three takeaways</h2>
        <ul>
          {points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </section>
      {!!rows.length && (
        <>
          <h2>Choices and alternatives</h2>
          <Choices rows={rows.map(([c, a, w]) => [c, w, a])} />
        </>
      )}
      {!!extra.length && (
        <details>
          <summary>All {extra.length} design decisions</summary>
          <p>* An alternative suggested in hindsight.</p>
          <Choices rows={extra} />
        </details>
      )}
    </article>
  )
}
