import { useEffect, useRef } from 'react';
import { create } from '../lib/hologram';

// Wraps the hologram engine: creates it on mount, destroys it on unmount.
// The canvas is full-bleed behind the page; the engine centers the drawing on
// the stage element and listens for pointer events there.
export default function HologramCanvas({ stageRef, nodes, hint, selected, onSelect }) {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const latest = useRef({ selected, onSelect });

  useEffect(() => {
    latest.current = { selected, onSelect };
  });

  useEffect(() => {
    const engine = create({
      canvas: canvasRef.current,
      stage: stageRef.current,
      nodes,
      hint,
      onSelect: (id) => latest.current.onSelect(id),
    });
    engine.select(latest.current.selected);
    engineRef.current = engine;
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, [stageRef, nodes, hint]);

  useEffect(() => {
    if (engineRef.current) engineRef.current.select(selected);
  }, [selected]);

  return <canvas ref={canvasRef} id="hologram" className="console__canvas" aria-hidden="true" />;
}
