import { useEffect, useState } from 'react';
import { fromSaveCode, toSaveCode } from '../../game/saveCode';
import { useGame } from '../../state/useGame';
import { Dialog } from './Dialog';
import './SaveCodeDialog.css';

interface Props {
  onClose: () => void;
}

export function SaveCodeDialog({ onClose }: Props) {
  const { run, load } = useGame();
  const [code, setCode] = useState('');
  const [pasted, setPasted] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    let current = true;
    void toSaveCode(run).then(text => { if (current) setCode(text); });
    return () => { current = false; };
  }, [run]);

  const copy = () => navigator.clipboard.writeText(code).then(
    () => setNote('Copied.'),
    () => setNote("Couldn't copy. Select the code and copy it yourself."),
  );

  const loadPasted = async () => {
    const saved = await fromSaveCode(pasted);
    if (!saved) return setNote("That code didn't work. Make sure you copied all of it.");
    load(saved);
    onClose();
  };

  return (
    <Dialog onClose={onClose}>
      <h2>Save code</h2>
      <p>Your run already saves in this browser. Use a code to keep playing it somewhere else.</p>
      <textarea readOnly rows={3} aria-label="Your save code" value={code} onFocus={e => e.target.select()} />
      <button className="wide" disabled={!code} onClick={copy}>Copy my code</button>
      <textarea rows={3} aria-label="Paste a save code" placeholder="Paste a code here" value={pasted} onChange={e => setPasted(e.target.value)} />
      <button className="wide" disabled={!pasted.trim()} onClick={loadPasted}>Load it and replace this run</button>
      <p role="status">{note}</p>
      <div className="dialog-buttons"><button onClick={onClose}>Close</button></div>
    </Dialog>
  );
}
