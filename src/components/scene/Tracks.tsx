import { memo } from 'react';
import { LEFT, WIDE } from './street';

const POSTS = Array.from({ length: 34 }, (_, i) => LEFT + 20 + i * 140);

export const Tracks = memo(function Tracks() {
  return (
    <g fill="#1c0c1a">
      <rect x={LEFT} y="264" width={WIDE} height="12" />
      {POSTS.map(x => <rect key={x} x={x} y="276" width="12" height="50" />)}
    </g>
  );
});
