import React, { useEffect } from 'react';
import { GameProgress, TREEHOUSE_DECOR_ITEMS } from '../utils/storage';
import { sound } from '../utils/soundEngine';

interface TreehouseShopProps {
  progress: GameProgress;
  onUnlockDecor: (decorId: string, cost: number) => void;
  onBackHome: () => void;
}

const DECOR_ICONS: Record<string, string> = {
  cushion: '🛋️',
  windchime: '🎐',
  mushroom: '🍄',
  plant: '🪴',
  garland: '🎏',
  sleepingbag: '🧺',
};

export const TreehouseShop: React.FC<TreehouseShopProps> = ({
  progress,
  onUnlockDecor,
  onBackHome,
}) => {
  useEffect(() => {
    sound.speak(
      `欢迎来到呼呼的小树屋工坊！你现在有 ${progress.dewdrops} 颗森林露珠，想给树屋添置哪件温暖的小摆件呢？`
    );
  }, []);

  return (
    <div className="screen-container">
      <div className="screen-card">
        <div className="screen-header-row">
          <button
            type="button"
            className="icon-pill-btn"
            onClick={() => {
              sound.playTap();
              sound.stopSpeech();
              onBackHome();
            }}
          >
            🏡 回森林树屋
          </button>
          <h1 className="screen-title">🏡 装扮呼呼的安全小树屋</h1>
          <div className="pill-badge">💧 我的露珠：{progress.dewdrops}</div>
        </div>

        <div className="voice-prompt-box">
          <span>
            每次去急救屋照顾心情，或者在训练营练习魔法，都能收集到森林露珠💧，把树屋布置得暖洋洋的！
          </span>
          <button
            type="button"
            className="replay-voice-btn"
            onClick={() =>
              sound.speak('用收集到的森林露珠，把呼呼的小树屋布置得暖洋洋的吧！')
            }
          >
            🔊
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: 16,
            flex: 1,
          }}
        >
          {TREEHOUSE_DECOR_ITEMS.map((item) => {
            const owned = progress.unlockedDecor.includes(item.id);
            const canAfford = progress.dewdrops >= item.cost;

            return (
              <div
                key={item.id}
                style={{
                  background: owned ? '#EDF9F1' : '#FFFFFF',
                  border: `2.5px solid ${owned ? '#83C49E' : 'var(--birch-border)'}`,
                  borderRadius: 26,
                  padding: '18px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div
                    style={{
                      width: 60,
                      height: 60,
                      borderRadius: 18,
                      background: '#F7F3E8',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 34,
                    }}
                  >
                    {DECOR_ICONS[item.id] || '🌟'}
                  </div>
                  <div>
                    <h3 style={{ margin: '0 0 4px', fontSize: 20 }}>{item.name}</h3>
                    <div style={{ fontSize: 15, color: 'var(--forest-muted)' }}>
                      {item.desc}
                    </div>
                  </div>
                </div>

                {owned ? (
                  <div
                    style={{
                      padding: '10px 14px',
                      borderRadius: 16,
                      background: '#D5F0DF',
                      color: '#266945',
                      fontWeight: 800,
                      textAlign: 'center',
                    }}
                  >
                    ✅ 已摆放在小树屋里啦
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={!canAfford}
                    className={`toy-btn ${canAfford ? 'variant-amber' : ''}`}
                    style={{
                      minHeight: 52,
                      padding: '10px 16px',
                      fontSize: 17,
                      width: '100%',
                      opacity: canAfford ? 1 : 0.55,
                    }}
                    onClick={() => {
                      sound.playDewdrop();
                      onUnlockDecor(item.id, item.cost);
                      sound.speak(`太好看啦！${item.name}已经摆进小树屋里咯！`);
                    }}
                  >
                    {canAfford
                      ? `💧 用 ${item.cost} 颗露珠添置`
                      : `💧 还差 ${item.cost - progress.dewdrops} 颗露珠`}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
