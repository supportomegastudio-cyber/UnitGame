import { Suspense, lazy, useEffect } from 'react';
import { useGameStore } from '@/store/game-store';
import { CampaignScreen } from '@/screens/CampaignScreen';
import '@/styles/tokens.css';

const CollectionScreen = lazy(async () => {
  const module = await import('@/screens/CollectionScreen');
  return { default: module.CollectionScreen };
});

const DetailScreen = lazy(async () => {
  const module = await import('@/screens/DetailScreen');
  return { default: module.DetailScreen };
});

const DeckScreen = lazy(async () => {
  const module = await import('@/screens/DeckScreen');
  return { default: module.DeckScreen };
});

function ScreenLoading() {
  return (
    <div className="screen-loading">
      <span className="screen-loading__title">Loading Screen</span>
      <span className="screen-loading__sub">Optimizing assets...</span>
    </div>
  );
}

export default function App() {
  const screen = useGameStore((s) => s.screen);
  const setScreen = useGameStore((s) => s.setScreen);
  const selectCard = useGameStore((s) => s.selectCard);

  useEffect(() => {
    const preloadScreens = () => {
      void import('@/screens/CollectionScreen');
      void import('@/screens/DeckScreen');
      void import('@/screens/DetailScreen');
    };

    const idleWindow = window as Window & {
      requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof idleWindow.requestIdleCallback === 'function') {
      const idleHandle = idleWindow.requestIdleCallback(preloadScreens, { timeout: 2400 });
      return () => idleWindow.cancelIdleCallback?.(idleHandle);
    }

    const timeoutId = window.setTimeout(preloadScreens, 1200);
    return () => window.clearTimeout(timeoutId);
  }, []);

  return (
    <div className="app-shell">
      <main className="screen-content">
        {screen === 'campaign' && <CampaignScreen />}
        {screen === 'collection' && (
          <Suspense fallback={<ScreenLoading />}>
            <CollectionScreen />
          </Suspense>
        )}
        {screen === 'detail' && (
          <Suspense fallback={<ScreenLoading />}>
            <DetailScreen />
          </Suspense>
        )}
        {screen === 'deck' && (
          <Suspense fallback={<ScreenLoading />}>
            <DeckScreen />
          </Suspense>
        )}
      </main>
      {screen !== 'detail' && (
        <nav className="bottom-nav">
          <button
            type="button"
            className={screen === 'campaign' ? 'active' : ''}
            onClick={() => { selectCard(null); setScreen('campaign'); }}
          >
            <span>⚔</span> Play
          </button>
          <button
            type="button"
            className={screen === 'collection' ? 'active' : ''}
            onClick={() => { selectCard(null); setScreen('collection'); }}
          >
            <span>🃏</span> Cards
          </button>
          <button
            type="button"
            className={screen === 'deck' ? 'active' : ''}
            onClick={() => { selectCard(null); setScreen('deck'); }}
          >
            <span>📋</span> Deck
          </button>
        </nav>
      )}
    </div>
  );
}
