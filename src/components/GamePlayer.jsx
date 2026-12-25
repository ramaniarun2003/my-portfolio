import { useEffect, useRef, useState } from 'react';
import { GRAVITY_CATS_GAME, GRAVITY_CATS_REPO } from '../data/site';

// A wide screen with a mouse or trackpad gets the game in a frame on this page.
// Phones and tablets get it in its own tab, where it has the whole screen.
const DESKTOP = '(min-width: 900px) and (hover: hover) and (pointer: fine)';
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
// Keys the game uses that would otherwise scroll this page.
const GAME_KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '];

function useMedia(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [query]);
  return matches;
}

// The clip and Play button at the top of the Gravity Cats page. Nothing from the
// game's site is loaded until Play is clicked.
export default function GamePlayer() {
  const desktop = useMedia(DESKTOP);
  const reducedMotion = useMedia(REDUCED_MOTION);
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const frameRef = useRef(null);
  const openRef = useRef(null);
  const videoRef = useRef(null);

  // Bring the whole game into view when it opens.
  useEffect(() => {
    if (playing) openRef.current?.scrollIntoView({ block: 'start' });
  }, [playing]);

  // While the game is open, arrow keys and space belong to it. If focus has
  // drifted back to this page, hand it to the frame and stop the page scrolling.
  useEffect(() => {
    if (!playing) return undefined;
    const keepKeysInGame = (event) => {
      if (!GAME_KEYS.includes(event.key)) return;
      if (event.target.closest('a, button, input, textarea, select')) return;
      event.preventDefault();
      frameRef.current?.focus();
    };
    window.addEventListener('keydown', keepKeysInGame);
    return () => window.removeEventListener('keydown', keepKeysInGame);
  }, [playing]);

  const toggleClip = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) video.play(); else video.pause();
    setPaused(video.paused);
  };

  if (playing) {
    return (
      <div className="player player--open" ref={openRef}>
        <iframe
          ref={frameRef}
          className="player__frame"
          src={GRAVITY_CATS_GAME}
          title="Gravity Cats, the game"
          allow="clipboard-write"
          onLoad={() => frameRef.current?.focus()}
        />
        <div className="player__bar">
          <p className="player__note">Click the game if the arrow keys stop responding. Progress here may be saved separately from the game's own site.</p>
          <a className="textlink" href={GRAVITY_CATS_GAME} target="_blank" rel="noopener">Open in a new tab ↗</a>
          <button type="button" className="textlink player__close" onClick={() => setPlaying(false)}>Close the game</button>
        </div>
      </div>
    );
  }

  return (
    <div className="player">
      <div className="player__clip">
        {reducedMotion ? (
          <img
            src="/img/gravity-cats/gravity-cats-still.jpg"
            width="960" height="960"
            alt="Gravity Cats mid-game: nine cats of different sizes stacked on the left of a cardboard box, with the next cat about to be placed."
          />
        ) : (
          <video
            ref={videoRef}
            src="/img/gravity-cats/gravity-cats-clip.mp4"
            poster="/img/gravity-cats/gravity-cats-still.jpg"
            width="480" height="480"
            autoPlay muted loop playsInline
            aria-label="A ten second clip of Gravity Cats: a cat is placed in a gap, the box is tipped, and matching cats merge into bigger ones."
          />
        )}
      </div>
      <div className="player__actions">
        {desktop ? (
          <button type="button" className="btn" onClick={() => setPlaying(true)}>Play</button>
        ) : (
          <a className="btn" href={GRAVITY_CATS_GAME} target="_blank" rel="noopener">Play</a>
        )}
        <a className="textlink" href={GRAVITY_CATS_REPO}>View code ↗</a>
        {!reducedMotion && (
          <button type="button" className="textlink player__close" onClick={toggleClip} aria-pressed={paused}>
            {paused ? 'Resume the clip' : 'Pause the clip'}
          </button>
        )}
        <p className="player__note">
          {desktop ? 'Play loads the game here on the page.' : 'Play opens the game in a new tab.'}
        </p>
      </div>
    </div>
  );
}
