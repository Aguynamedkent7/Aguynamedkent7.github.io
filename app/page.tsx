/* eslint-disable @next/next/no-img-element -- static export: images are pre-sized webp, some are read by WebGL */
import type { CSSProperties } from 'react';
import Experience3D from './Experience3D';
import { experience, projects, site, stack, type Project } from './content';

const leads = projects.filter((p) => p.lead);
const more = projects.filter((p) => !p.lead);
const group = (...names: string[]) => stack.filter((s) => names.includes(s.group)).flatMap((s) => s.items).join(', ');

const sides = [
  ['Front', 'Name on the visor'],
  ['Frontend', group('Frontend')],
  ['Tooling', group('Tooling')],
  ['Backend', group('Backend', 'Data')],
];

/** One racing line across the sideways track, shifted down by `y`. */
const road = (y: number) =>
  `M-40 ${430 + y} C 420 ${430 + y}, 520 ${120 + y}, 900 ${150 + y} S 1420 ${560 + y}, 1900 ${520 + y} S 2500 ${90 + y}, 3000 ${160 + y} S 3560 ${470 + y}, 4060 ${400 + y}`;

function Links({ p }: { p: Project }) {
  if (!p.url && !p.github) return null;
  return (
    <div className="lk">
      {p.url && <a data-roll="" href={p.url}>{`Visit ${new URL(p.url).host}`}</a>}
      {p.github && <a data-roll="" href={p.github}>View code</a>}
    </div>
  );
}

export default function Home() {
  return (
    <>
      <link rel="preload" href="/helmet-poster.webp" as="image" fetchPriority="high" />
      <link rel="preload" href="/helmet.bin" as="fetch" crossOrigin="anonymous" />
      <nav>
        <h1>{site.name}</h1>
        <a data-roll="" href="#projects">Projects</a>
        <a data-roll="" className="o" href="#experience">Experience</a>
        <a data-roll="" href="#contact">Contact</a>
      </nav>
      <main>
        <div className="drive">
          <div className="pin">
            <div className="wash" />
            <div className="big" aria-hidden="true"><i /><i /></div>
            <canvas id="c" role="img" aria-label="A racing helmet. Move over it to sand the paint back to carbon, drag to turn it. Project screenshots play in the visor." />
          </div>
          <div className="sheets">
            <section className="cover" data-liv="0">
              <div className="mast" aria-hidden="true">{site.masthead}</div>
              <img className="poster" src="/helmet-poster.webp" alt="" width={782} height={900} fetchPriority="high" />
              <div className="line">
                <p className="say">{site.role}</p>
                <p>Open to remote junior roles.<span className="rub"> Rub the paint to see the stack underneath.</span></p>
                <a className="btn" data-roll="" href={site.resume}>Open résumé</a>
              </div>
              <div className="turns" role="group" aria-label="Turn the helmet">
                {sides.map(([name, text]) => (
                  <button key={name}><b>{name}</b><span>{text}</span></button>
                ))}
              </div>
            </section>
            {leads.map((p, i) => (
              <section key={p.name} className="room" data-liv={i + 1} id={i ? undefined : 'projects'}>
                <div>
                  {p.image && <img className="shot" data-shot="" src={p.image.src} width={p.image.width} height={p.image.height} alt={`${p.name} screenshot`} />}
                  <h2 data-rise="">{p.name}</h2>
                  <p data-rise="">{p.body}</p>
                  <p className="t" data-rise="">{p.tags.join(', ')}</p>
                  <Links p={p} />
                </div>
              </section>
            ))}
          </div>
        </div>

        <section className="lane" id="more">
          <div className="view">
            <div className="track">
              <svg className="road" viewBox="0 0 4000 640" preserveAspectRatio="none" aria-hidden="true">
                <path pathLength={1} d={road(0)} stroke="#0b6b47" strokeWidth={74} />
                <path pathLength={1} d={road(62)} stroke="#ffcf1a" strokeWidth={26} />
                <path pathLength={1} d={road(92)} stroke="#0b6b47" strokeWidth={9} />
              </svg>
              <h2 data-stretch="">More projects</h2>
              {more.filter((p) => p.image).map((p) => (
                <article key={p.name} className="leg">
                  <div className="pic" data-pan=""><img src={p.image!.src} width={p.image!.width} height={p.image!.height} alt={`${p.name} screenshot`} /></div>
                  <div className="cap">
                    <h3 data-rise="">{p.name}</h3>
                    <p data-rise="">{p.body}</p>
                    <p className="t">{p.tags.join(', ')}</p>
                    <Links p={p} />
                  </div>
                </article>
              ))}
              {more.filter((p) => !p.image).map((p) => (
                <article key={p.name} className="solo">
                  <h3 data-rise="">{p.name}</h3>
                  <p data-rise="">{p.body}</p>
                  <p className="t">{p.tags.join(', ')}</p>
                  <Links p={p} />
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="exp" id="experience">
          <div className="hold">
            <canvas id="weave" aria-hidden="true" />
            <h2>Experience</h2>
            <ol>
              {experience.map((job, i) => (
                <li key={job.name} className="job" style={{ '--o': i ? 0 : 1 } as CSSProperties}>
                  <button aria-expanded={!i}><strong>{job.name}</strong><span>{job.role}</span><span>{job.date}</span></button>
                  <div className="more">
                    <div>
                      <p>{job.body}</p>
                      <div className="figs">
                        {job.figures.map(([big, small]) => <div key={big}><b>{big}</b><span>{small}</span></div>)}
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>
      <footer className="end" id="contact">
        <div className="rig" aria-hidden="true">
          <div className="glass"><i /><i /></div>
          <picture>
            <source media="(max-aspect-ratio: 5/4)" srcSet="/visor-plain.webp" />
            <img src="/visor.webp" alt="" width={1240} height={1000} loading="lazy" />
          </picture>
        </div>
        <div className="v">
          <h2>Contact</h2>
          <p>{site.contact}</p>
          <a className="mail" href={`mailto:${site.email}`} aria-label={`Email ${site.email}`}>
            <span data-roll="">{site.email.split('@')[0]}</span><span data-roll="">{`@${site.email.split('@')[1]}`}</span>
          </a>
          <div className="acts">
            <button className="btn" data-copy={site.email}><span aria-live="polite">Copy email</span></button>
            <a data-roll="" href={site.resume}>Open résumé</a>
            <a data-roll="" href={site.github}>GitHub</a>
          </div>
        </div>
      </footer>
      <Experience3D />
    </>
  );
}
