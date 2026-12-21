import type { ReactNode } from 'react';

interface Props {
  /** How many of these you have, or who you have now. */
  have: string;
  /** One card per person looking for work. */
  children: ReactNode;
  /** What this kind of person does for you. */
  hint: ReactNode;
  empty: boolean;
}

export function HireTab({ have, children, hint, empty }: Props) {
  return (
    <>
      <p>{have}</p>
      {children}
      {empty && <p className="nobody">Nobody is looking right now.</p>}
      <p className="hint">{hint}</p>
    </>
  );
}
