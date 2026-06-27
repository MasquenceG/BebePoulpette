import { useGameDispatch } from '@/hooks/useGame';
import styles from './ResetButton.module.scss';

export function ResetButton() {
  const dispatch = useGameDispatch();

  function handleReset() {
    if (window.confirm("Recommencer un nouveau cycle ? bebePoulpette repartira de l'oeuf 🥚")) {
      dispatch({ type: 'RESET' });
    }
  }

  return (
    <button className={styles.btn} onClick={handleReset}>
      Recommencer un nouveau cycle
    </button>
  );
}
