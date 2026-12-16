import {
  ACHIEVEMENTS,
  EDUCATION,
  EXPERIENCE,
  METHOD,
  PROFILE,
  SKILLS,
} from "../data/data";

export default function InfoView({ navigate }) {
  return (
    <article className="page info">
      <header className="page__head">
        <p className="mono page__kicker">Info — profile, method, practice</p>
        <h1 className="page__display">
          <span>Priyansh</span>
          <span className="page__display-em">Arora</span>
        </h1>
        <p className="page__lede">{PROFILE.statement}</p>
        <dl className="info__facts">
          {PROFILE.facts.map((fact) => (
            <div key={fact.k}>
              <dt className="mono">{fact.k}</dt>
              <dd>{fact.v}</dd>
            </div>
          ))}
        </dl>
      </header>

      <section className="sec">
        <div className="sec__label mono">01 — Profile</div>
        <div className="sec__body prose">
          {PROFILE.bio.map((paragraph) => (
            <p key={paragraph.slice(0, 24)}>{paragraph}</p>
          ))}
        </div>
      </section>

      <section className="sec">
        <div className="sec__label mono">02 — Method</div>
        <div className="sec__body">
          <ol className="method">
            {METHOD.map((item) => (
              <li key={item.no}>
                <span className="mono method__no">{item.no}</span>
                <div className="method__main">
                  <p className="mono method__tag">{item.tag}</p>
                  <h2>{item.title}</h2>
                  <p>{item.body}</p>
                  <p className="method__proof mono">{item.proof}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="sec">
        <div className="sec__label mono">03 — Practice</div>
        <div className="sec__body">
          <div className="skills">
            {SKILLS.map((group) => (
              <div className="skills__group" key={group.label}>
                <h3 className="mono">{group.label}</h3>
                <ul>
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="sec__label mono">04 — Work & education</div>
        <div className="sec__body">
          <div className="timeline">
            {EXPERIENCE.map((item) => (
              <div className="timeline__item" key={item.role}>
                <p className="mono timeline__year">{item.period}</p>
                <div>
                  <h3>{item.role}</h3>
                  <p className="timeline__org">{item.org}</p>
                  <ul className="timeline__points">
                    {item.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
            {EDUCATION.map((item) => (
              <div className="timeline__item" key={item.title}>
                <p className="mono timeline__year">{item.year}</p>
                <div>
                  <h3>{item.title}</h3>
                  <p className="timeline__org">{item.org}</p>
                  <p className="timeline__detail mono">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="sec__label mono">05 — Recognition</div>
        <div className="sec__body">
          <ul className="awards">
            {ACHIEVEMENTS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="sec sec--end">
        <div className="sec__label mono">06 — Elsewhere</div>
        <div className="sec__body">
          <div className="elsewhere">
            <div>
              <p className="mono">{PROFILE.availability}</p>
              <p className="elsewhere__line">{PROFILE.location}</p>
              <button type="button" className="link-arrow" onClick={() => navigate("/contact")}>
                Start a conversation <span aria-hidden="true">→</span>
              </button>
            </div>
            <ul className="elsewhere__links">
              {PROFILE.socials.map((social) => (
                <li key={social.label}>
                  <a href={social.href} target="_blank" rel="noreferrer">
                    <span className="mono">{social.label}</span>
                    <span>{social.handle}</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </article>
  );
}
