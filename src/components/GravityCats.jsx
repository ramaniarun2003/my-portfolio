import Brand from './Brand.jsx';
import GamePlayer from './GamePlayer.jsx';
import { EMAIL, GRAVITY_CATS_GAME, GRAVITY_CATS_REPO, HOME_PATH } from '../data/site';

// The Gravity Cats write-up. Same page shape as the ProofPad case study, with
// the clip and Play button at the top. The bot scores come from the game's own
// simulation (npm run simulate -- 30 all in the game's repository).
export default function GravityCats() {
  return (
    <div className="case">

      <header className="case__header">
        <div className="case__bar">
          <Brand href={HOME_PATH} />
          <nav className="case__nav" aria-label="Primary">
            <a href={HOME_PATH}>← Back home</a>
            <a href={GRAVITY_CATS_REPO}>Repository ↗</a>
          </nav>
        </div>
      </header>

      <div className="case__top">
        <p className="label label--cs">Browser game, 2026</p>
        <h1 className="case__title">Gravity Cats</h1>
        <p className="case__subtitle">Place a cat, tip the box, and matching cats merge.</p>
        <GamePlayer />
      </div>

      <div className="case__body">
        <main className="prose">

          <p className="lead">Gravity Cats is a game that runs in the browser. You place a cat in a cardboard box, tip the box, and any matching cats that touch merge into a bigger cat. The game ends when the next cat has nowhere to fit.</p>

          <h2>Why I made it</h2>
          <p>I made this game because I wanted to see whether I could make a fun game for people to play. I remember enjoying 2048 when I was in middle school, so I wanted to make a fun game like that.</p>

          <h2>The main problem</h2>
          <p>In the first version you could only tip the box, and new cats landed wherever they fit. To see whether skill mattered, I had two bots play. One tips at random. The other tries every tip on a copy of the game and keeps the best. Over 30 games their median scores were 3,052 and 5,032. Random play was doing too well.</p>
          <p>So I added placement: you choose the gap for each new cat before you tip. On the easiest level the same bots now score 7,292 and 15,672, a little more than double. It did not help everywhere. On the three hardest levels, which add hairballs that never merge, the look-ahead bot is only 1.1 to 1.5 times ahead, closer than where I started. Cat and hairball placement was the hardest part, and those numbers say it is not finished.</p>

          <h2>Same moves, same result</h2>
          <p>The daily challenge gives everyone the same board, so the same moves have to give the same result on every device. All the chance comes from one seeded random number generator. The physics uses only basic arithmetic and square roots, because other math functions can differ slightly between browsers. Nothing moves between turns, so a slow phone changes nothing. Recorded games replay to the last digit in Chrome and in Safari's JavaScript engine.</p>

          <h2>How I used AI tools</h2>
          <p>I used AI tools for UI and debugging code.</p>

          <h2>What I'd improve next</h2>
          <p>I want a bot that understands hairballs, so I can tell whether the hard levels are unbalanced or the bot is just bad at them. I also want to test on more real phones.</p>
        </main>

        <aside className="facts" aria-label="Project facts">
          <dl>
            <dt className="label">What it is</dt>
            <dd>A puzzle game for the browser, on phones and desktops</dd>
            <dt className="label label--cs">Built with</dt>
            <dd>Plain JavaScript modules and the canvas, with no libraries and no build step</dd>
            <dt className="label">Modes</dt>
            <dd>Five levels, a daily challenge with a streak, and links to challenge a friend</dd>
            <dt className="label">Saves</dt>
            <dd>In your browser only. There are no accounts and no server.</dd>
          </dl>
          <a className="btn" href={GRAVITY_CATS_GAME} target="_blank" rel="noopener">Play in a new tab ↗</a>
          <p><a className="textlink" href={GRAVITY_CATS_REPO}>View code ↗</a></p>
        </aside>
      </div>

      <footer className="case__footer">
        <div>
          <span>Built by Ramani Arunachalam. <a className="case__mail" href={`mailto:${EMAIL}`}>{EMAIL}</a></span>
          <a className="textlink" href={HOME_PATH}>← Back home</a>
        </div>
      </footer>
    </div>
  );
}
