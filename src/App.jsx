import { useCallback, useEffect, useRef, useState } from 'react';
import Brand from './components/Brand.jsx';
import HologramCanvas from './components/HologramCanvas.jsx';
import SignalLab from './components/SignalLab.jsx';
import {
  CAPSTONE_PATH, EMAIL, GITHUB_URL, GRAVITY_CATS_GAME, GRAVITY_CATS_PATH, GRAVITY_CATS_REPO, RESUME_URL,
} from './data/site';

// The seven sections. "About" is the default view and has no node on the hologram.
// ring: which orbit the node rides. angle: where it starts on that orbit, in radians.
const SECTIONS = [
  { id: 'about', name: 'About', tone: 'ice' },
  { id: 'capstone', name: 'Capstone', tone: 'bridge', ring: 2, angle: 0.5 },
  { id: 'hardware', name: 'Hardware', tone: 'ee', ring: 0, angle: 2.9 },
  { id: 'software', name: 'Software', tone: 'cs', ring: 1, angle: 5.9 },
  { id: 'skills', name: 'Skills', tone: 'ice', ring: 0, angle: 6.0 },
  { id: 'story', name: 'A debugging story', tone: 'ice', ring: 1, angle: 2.7 },
  { id: 'contact', name: 'Contact', tone: 'ice', ring: 2, angle: 3.7 },
];

const NODES = SECTIONS.filter((s) => s.ring !== undefined).map((s) => ({
  id: s.id, label: s.name.toUpperCase(), ring: s.ring, angle: s.angle, tone: s.tone,
}));

const HINT = 'Drag to spin it. Click a point to open it.';

// Links shared before the sections were renamed still open the right panel.
const OLD_IDS = { overview: 'about', toolkit: 'skills', notes: 'story' };

const panelId = (id) => {
  const next = OLD_IDS[id] || id;
  return SECTIONS.some((s) => s.id === next) ? next : 'about';
};
const fromHash = () => panelId(window.location.hash.slice(1));

const SOFTWARE = [
  {
    id: 'finsight',
    title: 'FinSight',
    link: 'Try the live demo',
    href: 'https://node-service-582986331404.us-central1.run.app',
    text: "An assistant that reads companies' annual 10-K filings and answers questions about them in plain conversation. It combines vector search with a knowledge graph, an approach called GraphRAG.",
  },
  {
    id: 'stock-info',
    title: 'Stock Info',
    link: 'See the code',
    href: 'https://github.com/ramaniarun2003/aws-stockinfo-lambda',
    text: 'A small serverless app that tracks stocks, built on AWS Lambda and DynamoDB.',
  },
  {
    id: 'dijkstra',
    title: "Dijkstra's Shortest Path",
    link: 'See the code',
    href: 'https://github.com/ramaniarun2003/Dijikstras',
    text: "An interactive visualization that shows how Dijkstra's algorithm finds the shortest route, written in JavaFX.",
  },
  {
    id: 'battle-sim',
    title: 'Pokémon Battle Simulator',
    link: 'See the code',
    href: 'https://github.com/ramaniarun2003/pokemon-battle-sim',
    text: 'A Python program that simulates how a Pokémon battle plays out.',
  },
];

// The home page: one screen with the hologram in the middle, the intro on the
// left, and the open section's panel on the right. Nodes, rail buttons, and
// #hash deep links all open the same panels.
export default function App() {
  const stageRef = useRef(null);
  const [active, setActive] = useState(fromHash);

  const open = useCallback((id) => {
    const next = panelId(id);
    setActive(next);
    window.history.replaceState(null, '', next === 'about' ? window.location.pathname : `#${next}`);
  }, []);

  // Deep links: /#software opens that panel directly.
  useEffect(() => {
    const sync = () => setActive(fromHash());
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  return (
    <div className="console">
      <HologramCanvas
        stageRef={stageRef}
        nodes={NODES}
        hint={HINT}
        selected={active === 'about' ? null : active}
        onSelect={open}
      />
      <div className="console__scanlines" aria-hidden="true" />

      <header className="console__header">
        <Brand />
        <nav className="console__links" aria-label="Links">
          <a href={CAPSTONE_PATH}>Capstone write-up</a>
          <a href={RESUME_URL} target="_blank" rel="noopener">Résumé</a>
          <a href={GITHUB_URL}>GitHub</a>
          <a href={`mailto:${EMAIL}`}>Email</a>
        </nav>
      </header>

      <main className="console__main">
        <section className="intro">
          <h1 className="intro__name">Ramani Arunachalam</h1>
          <p className="intro__line">
            Double majoring in <span className="ee">Electrical Engineering</span> and{' '}
            <span className="cs">Computer Science</span> at UW–Madison.
          </p>
          <p className="intro__about">I like projects where code has to deal with the physical world: a camera, a sensor, a circuit board.</p>
          <SignalLab />
        </section>

        <div
          ref={stageRef}
          id="stage"
          className="stage"
          role="img"
          aria-label="A spinning 3D map of my work with six points you can click. Drag to turn it, or use the buttons below."
        />

        <section className="panels" aria-live="polite">
          <div className="panel" data-panel="about" data-tone="ice" hidden={active !== 'about'}>
            <div className="rule" aria-hidden="true" />
            <div className="label label--ice">Welcome</div>
            <h2 className="panel__title panel__title--long">Take a look around</h2>
            <p>The spinning shape is a map of what I've built. Drag it to turn it, and click any of the points circling it to read about that work. The buttons along the bottom do the same thing.</p>
            <p>If you only have a minute, start with my capstone.</p>
            <button type="button" className="btn" onClick={() => open('capstone')}>See my capstone</button>
          </div>

          <div className="panel" data-panel="capstone" data-tone="bridge" hidden={active !== 'capstone'}>
            <div className="rule" aria-hidden="true" />
            <div className="label label--bridge">Senior capstone, Fall 2026</div>
            <h2 className="panel__title">ProofPad</h2>
            <p>ProofPad is an Android app my team built for calculus students. You take a photo of your handwritten work, and it checks each step and tells you where you went wrong instead of only giving you the answer.</p>
            <div className="sample">
              <div className="sample__row"><span className="label label--ee">You write</span><span className="sample__hand">∫ x² dx = x³/3</span></div>
              <div className="sample__row"><span className="label label--cs">ProofPad says</span><span className="sample__verdict">Missing the constant of integration. It should be x³/3 + C.</span></div>
            </div>
            <p>My part was the Android app itself: the camera, the screens where you review your work and read the results, and the first-launch setup.</p>
            <a className="btn" href={CAPSTONE_PATH}>Read the full story</a>
          </div>

          <div className="panel panel--list" data-panel="hardware" data-tone="ee" hidden={active !== 'hardware'}>
            <div className="rule" aria-hidden="true" />
            <div className="label label--ee">Electrical Engineering</div>
            <h2 className="panel__title">Hardware</h2>
            <div className="item">
              <div className="item__head">
                <h3 className="item__title">Motion sensor security system</h3>
                <span className="label label--ee">Arduino</span>
              </div>
              <p>I built a small security system on an Arduino Nano. A motion sensor watches the room and sets off a buzzer when someone walks by, using alert logic I wrote myself. I also drew the circuit diagrams in EasyEDA so someone else could build the same thing.</p>
            </div>
            <div className="item">
              <div className="item__head">
                <h3 className="item__title">Desk robot</h3>
                <span className="label label--ee">In progress</span>
              </div>
              <p>I'm building a small robot that sits on my desk. It runs on an ESP32, on a circuit board I designed myself, in a case I modeled for 3D printing. It has a little screen for a face and reacts when you move it.</p>
            </div>
          </div>

          <div className="panel panel--list" data-panel="software" data-tone="cs" hidden={active !== 'software'}>
            <div className="rule" aria-hidden="true" />
            <div className="label label--cs">Computer Science</div>
            <h2 className="panel__title">Software</h2>
            {/* Gravity Cats has its own page, so its entry carries a picture and two links. */}
            <div className="item item--feature">
              <div className="item__head">
                <h3 className="item__title" id="gravity-cats-title">Gravity Cats</h3>
                <a className="textlink" id="gravity-cats-link" href={GRAVITY_CATS_PATH} aria-labelledby="gravity-cats-link gravity-cats-title">Read the write-up</a>
              </div>
              <div className="item__feature">
                <a className="item__shot" href={GRAVITY_CATS_PATH} tabIndex={-1} aria-hidden="true">
                  <img src="/img/gravity-cats/gravity-cats-thumb.jpg" width="320" height="320" alt="" />
                </a>
                <div>
                  <p>A browser game where you place a cat, tip the box, and merge the cats that match.</p>
                  <div className="item__links">
                    <a className="textlink" id="gravity-cats-play" href={GRAVITY_CATS_GAME} target="_blank" rel="noopener" aria-labelledby="gravity-cats-play gravity-cats-title">Play</a>
                    <a className="textlink" id="gravity-cats-code" href={GRAVITY_CATS_REPO} aria-labelledby="gravity-cats-code gravity-cats-title">View code</a>
                  </div>
                </div>
              </div>
            </div>
            {SOFTWARE.map((entry) => (
              <div className="item" key={entry.id}>
                <div className="item__head">
                  <h3 className="item__title" id={`${entry.id}-title`}>{entry.title}</h3>
                  {/* Named by its own text plus the entry title, so the three "See the code" links differ for screen readers. */}
                  <a className="textlink" id={`${entry.id}-link`} href={entry.href} aria-labelledby={`${entry.id}-link ${entry.id}-title`}>{entry.link}</a>
                </div>
                <p>{entry.text}</p>
              </div>
            ))}
          </div>

          <div className="panel" data-panel="skills" data-tone="ice" hidden={active !== 'skills'}>
            <div className="rule" aria-hidden="true" />
            <div className="label label--ice">Skills</div>
            <h2 className="panel__title">What I work with</h2>
            <p><span className="ee">On the hardware side:</span> Arduino, ESP32, PIR sensors, EasyEDA, and circuit design.</p>
            <p><span className="cs">Languages I write in:</span> Python, Java, Kotlin, TypeScript, and JavaScript.</p>
            <p><span className="cs">Frameworks I've built with:</span> React, FastAPI, Node.js, and Jetpack Compose.</p>
            <p><span className="cs">Cloud and AI:</span> AWS, Google Cloud, Docker, and retrieval systems like RAG and GraphRAG.</p>
          </div>

          <div className="panel" data-panel="story" data-tone="ice" hidden={active !== 'story'}>
            <div className="rule" aria-hidden="true" />
            <div className="label label--ice">A debugging story</div>
            <h2 className="panel__title panel__title--long">The worker that quietly stopped</h2>
            <p>A background worker in production once froze without a sound. There was no error and no crash.</p>
            <p>I tracked it down to CPU throttling and scale-to-zero on Google Cloud Run. I care about the unglamorous parts, too.</p>
          </div>

          <div className="panel" data-panel="contact" data-tone="ice" hidden={active !== 'contact'}>
            <div className="rule" aria-hidden="true" />
            <div className="label label--ice">Contact</div>
            <h2 className="panel__title">Say hello</h2>
            <p>If you're hiring, want to build something together, or just want to talk about any of this, I'd like to hear from you.</p>
            <a className="btn" href={`mailto:${EMAIL}`}>Email me</a>
            <a className="textlink" href={GITHUB_URL}>GitHub</a>
          </div>
        </section>
      </main>

      <nav className="rail" aria-label="Sections">
        {SECTIONS.map((section) => (
          <button
            key={section.id}
            type="button"
            className="rail__stop"
            data-open={section.id}
            data-tone={section.tone}
            aria-pressed={active === section.id}
            onClick={() => open(section.id)}
          >
            {section.name}
          </button>
        ))}
      </nav>
    </div>
  );
}
