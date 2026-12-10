import React, { useEffect, useState } from 'react';
import {
  BraverySun,
  GameProgress,
  loadProgress,
  SavedArtwork,
  saveProgress,
  WeatherZone,
} from './utils/storage';
import { sound } from './utils/soundEngine';
import { ForestHome, ScreenRoute } from './components/ForestHome';
import { SOSCalmRoom } from './components/SOSCalmRoom';
import { ResilienceRaceGame } from './components/ResilienceRaceGame';
import { BodyScannerGame } from './components/BodyScannerGame';
import { ImperfectCanvasGame } from './components/ImperfectCanvasGame';
import { StoryTheaterGame } from './components/StoryTheaterGame';
import { TreehouseShop } from './components/TreehouseShop';
import { BedtimeRitual } from './components/BedtimeRitual';
import { ParentCorner } from './components/ParentCorner';

export const App: React.FC = () => {
  const [progress, setProgress] = useState<GameProgress>(() => loadProgress());
  const [route, setRoute] = useState<ScreenRoute>('home');
  const [muted, setMuted] = useState<boolean>(() => sound.isMuted());

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // 连续游玩满 12 分钟自动点亮温和困倦提醒（不强制打断当前操作）
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setProgress((prev) => {
        if (prev.isSleeping || prev.sessionActivitiesDone >= 3) return prev;
        return { ...prev, sessionActivitiesDone: 3 };
      });
    }, 12 * 60 * 1000);
    return () => window.clearTimeout(timer);
  }, []);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    sound.setMuted(next);
    if (!next) {
      sound.playTap();
    }
  };

  const handleCompleteSOS = (initialZone: WeatherZone, cardTitle?: string) => {
    const nowStr = new Date().toLocaleString('zh-CN', {
      month: 'numeric',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    setProgress((prev) => ({
      ...prev,
      dewdrops: prev.dewdrops + 1,
      sosRecords: [
        {
          id: `sos_${Date.now()}`,
          timestamp: nowStr,
          initialZone,
          bridgeCardTitle: cardTitle,
        },
        ...prev.sosRecords,
      ].slice(0, 30),
    }));
  };

  const handleEarnShield = (amount: number = 1) => {
    setProgress((prev) => ({
      ...prev,
      goldenShields: prev.goldenShields + amount,
    }));
  };

  const handleRewardFinish = (moduleId: string, dewdropsEarned: number) => {
    setProgress((prev) => ({
      ...prev,
      dewdrops: prev.dewdrops + dewdropsEarned,
      completedModules: prev.completedModules.includes(moduleId)
        ? prev.completedModules
        : [...prev.completedModules, moduleId],
      sessionActivitiesDone: prev.sessionActivitiesDone + 1,
    }));
    setRoute('home');
  };

  const handleSaveArtwork = (art: SavedArtwork) => {
    setProgress((prev) => ({
      ...prev,
      savedArtworks: [art, ...prev.savedArtworks].slice(0, 8),
    }));
  };

  const handleUnlockDecor = (decorId: string, cost: number) => {
    setProgress((prev) => {
      if (prev.unlockedDecor.includes(decorId) || prev.dewdrops < cost) return prev;
      return {
        ...prev,
        dewdrops: prev.dewdrops - cost,
        unlockedDecor: [...prev.unlockedDecor, decorId],
      };
    });
  };

  const handleSendBraverySun = (sun: BraverySun) => {
    setProgress((prev) => ({
      ...prev,
      pendingSuns: [...prev.pendingSuns, sun],
    }));
  };

  const handleClaimSun = (sun: BraverySun) => {
    setProgress((prev) => ({
      ...prev,
      dewdrops: prev.dewdrops + 2,
      pendingSuns: prev.pendingSuns.filter((s) => s.id !== sun.id),
      claimedSuns: [sun, ...prev.claimedSuns],
    }));
  };

  const handleCompleteSleep = () => {
    setProgress((prev) => ({
      ...prev,
      isSleeping: true,
      sessionActivitiesDone: 0,
    }));
    setRoute('home');
  };

  const handleWakeUp = () => {
    setProgress((prev) => ({
      ...prev,
      isSleeping: false,
      sessionActivitiesDone: 0,
    }));
  };

  const isNight = progress.isSleeping && route === 'home';

  return (
    <div className={`app-shell ${isNight ? 'is-night' : ''}`}>
      {/* 顶部全局状态与家长角入口 */}
      <header className="top-bar">
        <div className="top-bar-left">
          <div className="pill-badge" title="森林露珠">
            <span>💧</span>
            <span>露珠 {progress.dewdrops}</span>
          </div>
          <div className="pill-badge" title="黄金稳稳勋章">
            <span>🏅</span>
            <span>稳稳勋章 {progress.goldenShields}</span>
          </div>
          <div className="pill-badge" title="现实勇敢太阳">
            <span>☀️</span>
            <span>勇敢太阳 {progress.claimedSuns.length}</span>
          </div>
        </div>

        <div className="top-bar-right">
          <button
            type="button"
            className="icon-pill-btn"
            onClick={toggleMute}
            aria-label={muted ? '开启语音和音效' : '静音'}
          >
            <span>{muted ? '🔇 静音中' : '🔊 语音开'}</span>
          </button>

          {route === 'home' && (
            <button
              type="button"
              className="icon-pill-btn"
              onClick={() => {
                sound.playTap();
                sound.stopSpeech();
                setRoute('parent');
              }}
            >
              <span>🔒 爸妈悄悄话</span>
            </button>
          )}
        </div>
      </header>

      {route === 'home' && (
        <ForestHome
          progress={progress}
          onNavigate={setRoute}
          onClaimSun={handleClaimSun}
          onWakeUp={handleWakeUp}
        />
      )}

      {route === 'sos' && (
        <SOSCalmRoom
          onBackHome={() => setRoute('home')}
          onCompleteSOS={handleCompleteSOS}
        />
      )}

      {route === 'race' && (
        <ResilienceRaceGame
          onBackHome={() => setRoute('home')}
          onEarnShield={handleEarnShield}
          onRewardFinish={handleRewardFinish}
        />
      )}

      {route === 'scanner' && (
        <BodyScannerGame
          onBackHome={() => setRoute('home')}
          onRewardFinish={handleRewardFinish}
        />
      )}

      {route === 'canvas' && (
        <ImperfectCanvasGame
          savedArtworks={progress.savedArtworks}
          onSaveArtwork={handleSaveArtwork}
          onBackHome={() => setRoute('home')}
          onRewardFinish={handleRewardFinish}
        />
      )}

      {route === 'stories' && (
        <StoryTheaterGame
          onBackHome={() => setRoute('home')}
          onRewardFinish={handleRewardFinish}
        />
      )}

      {route === 'treehouse' && (
        <TreehouseShop
          progress={progress}
          onUnlockDecor={handleUnlockDecor}
          onBackHome={() => setRoute('home')}
        />
      )}

      {route === 'bedtime' && (
        <BedtimeRitual
          onBackHome={() => setRoute('home')}
          onCompleteSleep={handleCompleteSleep}
        />
      )}

      {route === 'parent' && (
        <ParentCorner
          progress={progress}
          onSendBraverySun={handleSendBraverySun}
          onBackHome={() => setRoute('home')}
        />
      )}
    </div>
  );
};
