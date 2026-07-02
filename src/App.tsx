import { GameProvider } from '@/game/state/GameProvider';
import { UiEventProvider } from '@/game/state/uiEvents';
import { GameScreen } from '@/components/layout/GameScreen';
import { DevPanel } from '@/components/dev/DevPanel';
import styles from '@/App.module.scss';

export default function App() {
  return (
    <UiEventProvider>
      <GameProvider>
        <main className={styles.app}>
          <GameScreen />
          <DevPanel />
        </main>
      </GameProvider>
    </UiEventProvider>
  );
}
