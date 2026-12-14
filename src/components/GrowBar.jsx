import { useEffect, useState } from 'react';

/**
 * A bar fill (<i>) that starts at 0 and grows to `percent` after it mounts,
 * so the CSS width transition plays. Give it a new `key` to replay the growth.
 */
export default function GrowBar({ percent, color }) {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    // Two frames: the first paints width 0, the second starts the transition.
    let secondFrame;
    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => setWidth(percent));
    });
    return () => {
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(secondFrame);
    };
  }, [percent]);

  return <i style={{ width: `${width}%`, background: color }} />;
}
