import type { Notice } from '../../game/types';
import { useAlerts } from '../../state/useAlerts';
import { useGame } from '../../state/useGame';
import { NoticeScene } from '../scene/NoticeScene';
import { Dialog } from './Dialog';
import { noticeText } from './noticeText';

interface Props {
  notice: Notice;
  onClose: () => void;
}

export function NoticeDialog({ notice, onClose }: Props) {
  const { state } = useGame();
  const { setAlert } = useAlerts();
  const { title, line, button } = noticeText(state, notice);
  return (
    <Dialog onClose={onClose}>
      <NoticeScene type={notice.type} />
      <h2>{title}</h2>
      <p>{line}</p>
      <div className="dialog-buttons">
        <button className="hot" onClick={onClose}>{button}</button>
        <button onClick={() => { setAlert(notice.type, false); onClose(); }}>Stop showing these</button>
      </div>
    </Dialog>
  );
}
