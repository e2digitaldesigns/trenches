import { Kid } from './Kid';
import { Officer } from './Officer';

export function ArrestScene() {
  return (
    <svg viewBox="0 0 440 190" aria-hidden="true">
      <rect width="440" height="190" fill="#1b2344" />
      <path d="M0 0L260 190H0z" fill="#c73a2b" opacity=".5" />
      <path d="M440 0L180 190H440z" fill="#2f62c9" opacity=".5" />
      <rect y="168" width="440" height="22" fill="#1c0c1a" />
      <Kid x={200} />
      <Officer x={262} lead />
    </svg>
  );
}
