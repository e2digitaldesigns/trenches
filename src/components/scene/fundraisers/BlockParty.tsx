const BULBS = [100, 130, 160, 190, 220, 250, 280, 310];

export function BlockParty() {
  return (
    <>
      <path d="M96 168V60h70v108zM252 168V48h76v120z" fill="#6b2c3c" />
      <path d="M108 74h16v20h-16zM136 74h16v20h-16zM108 108h16v20h-16zM266 64h16v20h-16zM298 64h16v20h-16zM298 98h16v20h-16z" fill="#ffce93" />
      <path d="M90 40q60 30 120 12t120-10" fill="none" stroke="#fbeedb" strokeWidth="2" />
      {BULBS.map((x, i) => <circle key={x} cx={x} cy={46 + (i > 0 && i < 6 ? 8 : 0)} r="5" fill={['#ff6f4e', '#8fe0c8', '#ffd98a'][i % 3]} />)}
      <path d="M150 168v-52h36v52zM234 168v-52h36v52z" fill="#15101c" />
      <circle cx="168" cy="130" r="8" fill="#5c303b" /><circle cx="168" cy="152" r="11" fill="#5c303b" />
      <circle cx="252" cy="130" r="8" fill="#5c303b" /><circle cx="252" cy="152" r="11" fill="#5c303b" />
      <path d="M190 144h40v24h-40z" fill="#a23a9e" />
      <circle cx="201" cy="142" r="8" fill="#15101c" /><circle cx="219" cy="142" r="8" fill="#15101c" />
    </>
  );
}
