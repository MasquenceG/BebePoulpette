import { useState } from 'react';
import { GameProvider } from '@/game/state/GameProvider';
import { UiEventProvider } from '@/game/state/uiEvents';
import { GameScreen } from '@/components/layout/GameScreen';
import { GamesPage } from '@/components/minigames/GamesPage';
import { DevPanel } from '@/components/dev/DevPanel';
import styles from '@/App.module.scss';

type AppView = 'main' | 'games';

export default function App() {
  const [view, setView] = useState<AppView>('main');

  return (
    <UiEventProvider>
      <GameProvider>
        <main className={styles.app}>
          <GameScreen onOpenGames={() => setView('games')} />
          {view === 'games' && <GamesPage onBack={() => setView('main')} />}
          <DevPanel />
        </main>
      </GameProvider>
    </UiEventProvider>
  );
}
