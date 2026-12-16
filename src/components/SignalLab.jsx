import { useEffect, useRef } from 'react';
import { signalLab } from '../lib/hologram';

// The AC to DC plot and its two sliders. The engine reads the sliders directly.
export default function SignalLab() {
  const plotRef = useRef(null);
  const frequencyRef = useRef(null);
  const smoothingRef = useRef(null);

  useEffect(() => {
    const lab = signalLab({
      canvas: plotRef.current,
      frequency: frequencyRef.current,
      smoothing: smoothingRef.current,
    });
    return () => lab.destroy();
  }, []);

  return (
    <div className="lab">
      <div className="label label--ee">Try it: turning AC into DC</div>
      <canvas
        ref={plotRef}
        id="lab"
        className="lab__plot"
        role="img"
        aria-label="Live plot of an AC sine wave being rectified and smoothed into DC, set by the two sliders below"
      />
      <div className="lab__controls">
        <label className="label">
          AC frequency
          <input ref={frequencyRef} id="ac-frequency" type="range" min="1" max="6" step="1" defaultValue="3" />
        </label>
        <label className="label">
          Smoothing
          <input ref={smoothingRef} id="smoothing" type="range" min="0" max="10" step="1" defaultValue="4" />
        </label>
      </div>
      <p className="lab__note">This is what a phone charger does. Wall power swings back and forth, shown in amber. A rectifier flips the downward half, and a capacitor smooths it into the steady white line. Move the sliders and watch it change.</p>
    </div>
  );
}
