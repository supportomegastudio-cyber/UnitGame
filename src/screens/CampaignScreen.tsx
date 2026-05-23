import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { WORLDS } from '@/campaign/content/worlds';
import { LEVEL_FAMILIES } from '@/campaign/content/level-families';
import { useCampaignStore } from '@/store/campaign-store';
import { useGameStore } from '@/store/game-store';
import {
  buildCampaignWorldLayout,
  loadWorldSegmentTemplates,
  resolveAssetWorldKey,
  type CampaignWorldNodeLayout,
} from '@/screens/campaignWorldMap';
import './CampaignScreen.css';

export function CampaignScreen() {
  const selectedWorldId = useCampaignStore((s) => s.selectedWorldId);
  const setSelectedWorld = useCampaignStore((s) => s.setSelectedWorld);
  const campaign = useCampaignStore((s) => s.campaign);
  const loadLevel = useCampaignStore((s) => s.loadLevel);
  const isLevelUnlocked = useCampaignStore((s) => s.isLevelUnlocked);
  const getLevelPreview = useCampaignStore((s) => s.getLevelPreview);
  const completeLevel = useCampaignStore((s) => s.completeLevel);
  const unlockCardInCollection = useGameStore((s) => s.unlockCard);
  const addGold = useGameStore((s) => s.addGold);

  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const [templates, setTemplates] = useState<Awaited<ReturnType<typeof loadWorldSegmentTemplates>> | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loadingTemplates, setLoadingTemplates] = useState<boolean>(false);
  const [layoutScale, setLayoutScale] = useState<number>(1);

  const pathWrapperRef = useRef<HTMLDivElement | null>(null);
  const worldStackContainerRef = useRef<HTMLDivElement | null>(null);
  const autoCenteredRef = useRef<boolean>(false);

  const world = WORLDS.find((w) => w.id === selectedWorldId) ?? WORLDS[0];
  const worldStartGlobal = useMemo(
    () => WORLDS.slice(0, world.order).reduce((sum, item) => sum + item.levelsPerWorld, 0),
    [world.order],
  );

  const worldAssetKey = useMemo(() => resolveAssetWorldKey(world), [world]);

  useEffect(() => {
    let cancelled = false;
    setLoadingTemplates(true);
    setLoadError(null);

    loadWorldSegmentTemplates(worldAssetKey)
      .then((loaded) => {
        if (cancelled) return;
        setTemplates(loaded);
        setLoadingTemplates(false);
        autoCenteredRef.current = false;
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setTemplates(null);
        setLoadingTemplates(false);
        const message = error instanceof Error ? error.message : 'Failed to load world segment assets.';
        setLoadError(message);
      });

    return () => {
      cancelled = true;
    };
  }, [worldAssetKey]);

  const worldLayout = useMemo(() => {
    if (!templates) return null;

    return buildCampaignWorldLayout({
      world,
      worldStartGlobal,
      campaignCurrentGlobalLevel: campaign.currentGlobalLevel,
      starsByLevel: campaign.starsByLevel,
      isLevelUnlocked,
      templates,
    });
  }, [
    templates,
    world,
    worldStartGlobal,
    campaign.currentGlobalLevel,
    campaign.starsByLevel,
    isLevelUnlocked,
  ]);

  const nodesBySegment = useMemo(() => {
    const grouped: Record<string, CampaignWorldNodeLayout[]> = {};
    if (!worldLayout) return grouped;

    for (const node of worldLayout.nodes) {
      if (!grouped[node.segmentId]) {
        grouped[node.segmentId] = [];
      }
      grouped[node.segmentId].push(node);
    }

    for (const list of Object.values(grouped)) {
      list.sort((a, b) => a.worldLevel - b.worldLevel);
    }

    return grouped;
  }, [worldLayout]);

  const focusNode = useMemo(() => {
    if (!worldLayout || worldLayout.nodes.length === 0) return null;

    const currentNode = worldLayout.nodes.find((node) => node.current);
    if (currentNode) return currentNode;

    const unlocked = worldLayout.nodes.filter((node) => !node.locked);
    return unlocked.at(-1) ?? worldLayout.nodes[0];
  }, [worldLayout]);

  const layoutBaseWidth = useMemo(() => worldLayout?.segments[0]?.imageWidth ?? 500, [worldLayout]);

  useEffect(() => {
    if (!worldLayout || !worldStackContainerRef.current) {
      setLayoutScale(1);
      return;
    }

    const host = worldStackContainerRef.current;
    const baseWidth = Math.max(1, layoutBaseWidth);

    const updateScale = () => {
      const nextScale = host.clientWidth / baseWidth;
      if (!Number.isFinite(nextScale) || nextScale <= 0) return;
      setLayoutScale(nextScale);
    };

    updateScale();

    if (typeof ResizeObserver === 'undefined') {
      return;
    }

    const observer = new ResizeObserver(updateScale);
    observer.observe(host);
    return () => observer.disconnect();
  }, [worldLayout, layoutBaseWidth]);

  useEffect(() => {
    if (!worldLayout || !focusNode || !pathWrapperRef.current) return;

    const viewport = pathWrapperRef.current;
    const nextTop = Math.max(0, focusNode.absoluteY * layoutScale - viewport.clientHeight * 0.62);

    viewport.scrollTo({
      top: nextTop,
      behavior: autoCenteredRef.current ? 'smooth' : 'auto',
    });

    autoCenteredRef.current = true;
  }, [worldLayout, focusNode?.id, layoutScale]);

  const preview = previewIndex !== null ? getLevelPreview(previewIndex) : null;

  const handlePlay = (globalIndex: number) => {
    loadLevel(globalIndex);
    setPreviewIndex(globalIndex);
  };

  const handleWin = () => {
    if (!preview) return;
    const { cardUnlocked, gold } = completeLevel(preview.id, 3);
    addGold(gold);
    if (cardUnlocked) unlockCardInCollection(cardUnlocked);
    setPreviewIndex(null);
  };

  const prevWorld = world.order > 0 ? WORLDS[world.order - 1] : null;
  const nextWorld = world.order < WORLDS.length - 1 ? WORLDS[world.order + 1] : null;

  const worldProgress = Math.max(0, campaign.currentGlobalLevel - worldStartGlobal - 1);
  const worldProgressClamped = Math.min(world.levelsPerWorld, worldProgress);
  const worldProgressPercent = (worldProgressClamped / world.levelsPerWorld) * 100;

  const worldStyles = {
    '--w-color': world.palette[0],
    '--w-color-2': world.palette[1],
    '--w-color-3': world.palette[2],
  } as CSSProperties;

  return (
    <div className="campaign" style={worldStyles}>
      <div className="layer-deep-bg" />
      <div className="layer-parallax layer-parallax--far" />
      <div className="layer-parallax layer-parallax--mid" />

      <header className="campaign__hud">
        <div className="campaign__world-nav">
          <button
            type="button"
            className="world-nav-arrow"
            disabled={!prevWorld}
            onClick={() => prevWorld && setSelectedWorld(prevWorld.id)}
            aria-label="Previous world"
          >
            {'<'}
          </button>

          <div className="campaign__world-title">
            <span className="campaign__subtitle">World {world.order + 1}</span>
            <h1>{world.name}</h1>
            <p>{world.uniqueMechanics.join(' · ')}</p>
          </div>

          <button
            type="button"
            className="world-nav-arrow"
            disabled={!nextWorld}
            onClick={() => nextWorld && setSelectedWorld(nextWorld.id)}
            aria-label="Next world"
          >
            {'>'}
          </button>
        </div>

        <div className="campaign__stats">
          <span>Level {campaign.currentGlobalLevel}</span>
          <span>Streak {campaign.streak}</span>
          <span>Lives {campaign.lives}</span>
        </div>

        <div className="campaign__progress-row">
          <div className="campaign__progress-bar" role="progressbar" aria-valuemin={0} aria-valuemax={world.levelsPerWorld} aria-valuenow={worldProgressClamped}>
            <i style={{ width: `${worldProgressPercent}%` }} />
          </div>
          <span className="campaign__progress-label">{worldProgressClamped}/{world.levelsPerWorld}</span>
        </div>
      </header>

      <div className="campaign__path-wrapper" ref={pathWrapperRef}>
        <div className="world-stack-container" ref={worldStackContainerRef}>
          {worldLayout ? (
            <div className="world-stack" style={{ height: `${worldLayout.totalHeight * layoutScale}px` }}>
              {worldLayout.segments.map((segment, segmentIndex) => (
                <section
                  key={segment.id}
                  className={`world-segment world-segment--${segment.kind}${segmentIndex > 0 ? ' world-segment--joined' : ''}`}
                  style={{
                    top: `${segment.offsetY * layoutScale}px`,
                    height: `${segment.height * layoutScale}px`,
                  }}
                >
                  <img
                    src={segment.imageSrc}
                    alt={`${world.name} ${segment.kind} segment`}
                    loading="lazy"
                    decoding="async"
                    fetchPriority={segmentIndex === 0 ? 'high' : 'low'}
                  />
                  <div className="world-segment__shade" />

                  {(nodesBySegment[segment.id] ?? []).map((node) => (
                    <button
                      key={node.id}
                      type="button"
                      className={`level-node level-node--${node.type} ${node.locked ? 'locked' : ''} ${node.current ? 'current' : ''}`}
                      style={{
                        left: `${(node.x / segment.imageWidth) * 100}%`,
                        top: `${(node.y / segment.imageHeight) * 100}%`,
                      }}
                      disabled={node.locked}
                      onClick={() => handlePlay(node.globalIndex)}
                    >
                      <span className="level-node__num">{node.worldLevel}</span>
                      {node.stars > 0 && <span className="level-node__stars">{'*'.repeat(node.stars)}</span>}
                      {node.cardUnlockId && <span className="level-node__tag">Card</span>}
                    </button>
                  ))}
                </section>
              ))}

              <div className="world-gap" style={{ top: `${worldLayout.worldGapStartY * layoutScale}px` }}>
                <div className="world-gap__clouds" />
                {nextWorld ? (
                  <div className="world-gap__teaser">
                    <span>{nextWorld.name}</span>
                    <small>Shrouded In Clouds</small>
                  </div>
                ) : (
                  <div className="world-gap__teaser world-gap__teaser--endless">
                    <span>Endless Ascension</span>
                    <small>The Sky Never Ends</small>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="campaign__loading">
              {loadingTemplates && 'Forging world path...'}
              {!loadingTemplates && (loadError ?? 'Unable to load world map.')}
            </div>
          )}
        </div>

        <div className="layer-atmosphere" />
        <div className="layer-clouds" />
        <div className="layer-foreground" />
      </div>

      <button
        type="button"
        className="campaign__battle-btn"
        disabled={!focusNode || focusNode.locked || !worldLayout}
        onClick={() => focusNode && handlePlay(focusNode.globalIndex)}
      >
        {focusNode && !focusNode.locked ? `Battle Level ${focusNode.worldLevel}` : 'World Locked'}
      </button>

      {preview && (
        <div className="level-preview-sheet">
          <div className="level-preview-sheet__inner">
            <button type="button" className="close" onClick={() => setPreviewIndex(null)} aria-label="Close">
              x
            </button>

            <h3>{preview.displayName}</h3>
            <div className="level-preview-sheet__meta">
              <span className={`beat beat--${preview.pacingBeat}`}>{preview.pacingBeat.replace(/_/g, ' ')}</span>
              <span className="diff">{preview.difficulty}</span>
            </div>

            <div className="preview-grid">
              <div><strong>Family</strong>{LEVEL_FAMILIES.find((family) => family.id === preview.family)?.name ?? preview.family}</div>
              <div><strong>Arena</strong>{preview.arena.replace(/_/g, ' ')}</div>
              <div><strong>Objective</strong>{preview.objective.replace(/_/g, ' ')}</div>
              <div><strong>Waves</strong>{preview.waves.length}</div>
            </div>

            {preview.hazards.length > 0 && (
              <p className="hazards">Hazards: {preview.hazards.map((hazard) => hazard.replace(/_/g, ' ')).join(', ')}</p>
            )}
            {preview.cardUnlockId && <p className="card-unlock">Unlocks: {preview.cardUnlockId}</p>}
            {preview.bossId && <p className="boss">{preview.bossId.replace(/_/g, ' ')}</p>}
            <p className="hook">{preview.narrativeHook}</p>
            <p className="fairness">Fairness {preview.fairnessScore}% · ~{Math.max(1, Math.round(preview.estimatedDurationSec / 60))} min</p>

            <button type="button" className="btn-play" onClick={handleWin}>
              Complete (+{preview.rewards.gold} gold)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

