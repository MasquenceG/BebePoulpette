import { GameProvider } from '@/game/state/GameProvider';
import { GameScreen } from '@/components/layout/GameScreen';
import { DevPanel } from '@/components/dev/DevPanel';
import styles from '@/App.module.scss';

export default function App() {
  return (
    <GameProvider>
      <main className={styles.app}>
        <GameScreen />
        <DevPanel />
      </main>
    </GameProvider>
  );
}
