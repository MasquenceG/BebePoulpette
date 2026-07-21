import { useState } from 'react';
import { GameProvider } from '@/game/state/GameProvider';
import { UiEventProvider } from '@/game/state/uiEvents';
import { GameScreen } from '@/components/layout/GameScreen';
import { GamesPage } from '@/components/minigames/GamesPage';
import { ShopScreen } from '@/components/shop/ShopScreen';
import { RoomDrawer } from '@/components/room/RoomDrawer';
import { CarScene } from '@/components/car/CarScene';
import { DevPanel } from '@/components/dev/DevPanel';
import styles from '@/App.module.scss';

type AppView = 'main' | 'games' | 'shop' | 'room' | 'car';

export default function App() {
  const [view, setView] = useState<AppView>('main');

  return (
    <UiEventProvider>
      <GameProvider>
        <main className={styles.app}>
          <GameScreen
            onOpenGames={() => setView('games')}
            onOpenShop={() => setView('shop')}
            onOpenRoom={() => setView('room')}
            onOpenCar={() => setView('car')}
          />
          {view === 'games' && <GamesPage onBack={() => setView('main')} />}
          {view === 'shop'  && <ShopScreen onClose={() => setView('main')} />}
          {view === 'room'  && <RoomDrawer onClose={() => setView('main')} />}
          {view === 'car'   && <CarScene onClose={() => setView('main')} />}
          <DevPanel />
        </main>
      </GameProvider>
    </UiEventProvider>
  );
}
