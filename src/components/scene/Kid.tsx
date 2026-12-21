interface Props {
  x: number;
}

export function Kid({ x }: Props) {
  return (
    <g transform={`translate(${x} 174)`}>
      <ellipse rx="24" ry="5" fill="#0008" />
      <path d="M-14-6h13v6h-16zM3-6h13l3 6H3z" fill="#fbeedb" />
      <path d="M-13-42h12v36h-12zM3-42h12v36H3z" fill="#2b3f66" />
      <path d="M-18-82q18-8 36 0l-2 44h-32z" fill="#2f8f8b" />
      <path d="M2-86q12 0 16 4l-2 44H4z" fill="#246f6c" />
      <path d="M-18-82l-9 34 8 3 8-22zM18-82l12 26-7 5-10-15z" fill="#2a7f7b" />
      <path d="M-4-86h8v40h-8z" fill="#fbeedb" />
      <path d="M-7-98h14v12q-7 7-14 0z" fill="#8a5a42" />
      <circle cy="-104" r="12" fill="#96634a" />
      <path d="M-13-106q0-13 13-13t13 13z" fill="#c8321f" />
      <path d="M-13-107h-13q2-5 13-5z" fill="#a3271a" />
    </g>
  );
}
