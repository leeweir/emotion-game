import React, { useState } from 'react';
import { BraverySun, GameProgress } from '../utils/storage';
import { sound } from '../utils/soundEngine';
import { HuhuCharacter } from './HuhuCharacter';

export type ScreenRoute =
  | 'home'
  | 'sos'
  | 'race'
  | 'scanner'
  | 'canvas'
  | 'stories'
  | 'treehouse'
  | 'bedtime'
  | 'parent';

interface ForestHomeProps {
  progress: GameProgress;
  onNavigate: (route: ScreenRoute) => void;
  onClaimSun: (sun: BraverySun) => void;
  onWakeUp: () => void;
}

const PAT_GREETINGS = [
  '呼呼最喜欢你轻轻摸我的小肚皮啦！',
  '不管今天是晴天还是冒小火苗，呼呼都陪着你哟！',
  '如果在学校或家里遇到不顺心的事，随时来找呼呼吧！',
  '做一次深呼吸，我们的森林小树屋好暖和呀！',
];

export const ForestHome: React.FC<ForestHomeProps> = ({
  progress,
  onNavigate,
  onClaimSun,
  onWakeUp,
}) => {
  const [patIndex, setPatIndex] = useState(0);
  const [activeSunModal, setActiveSunModal] = useState<BraverySun | null>(null);

  const isSleeping = progress.isSleeping;
  const shouldSuggestNap = !isSleeping && progress.sessionActivitiesDone >= 3;

  const greetingText = isSleeping
    ? '呼呼正盖着小云被香香地睡午觉呢，我们也让眼睛休息一下吧。'
    : shouldSuggestNap
    ? '呼呼今天玩了好一会儿，开始打哈欠啦，去帮它盖好小被子睡午觉吧！'
    : PAT_GREETINGS[patIndex];

  const handlePatHuhu = () => {
    if (isSleeping) {
      sound.playTap();
      sound.speak('嘘，呼呼睡着啦，等下次再来叫醒它吧。');
      return;
    }
    sound.playTap();
    const nextIdx = (patIndex + 1) % PAT_GREETINGS.length;
    setPatIndex(nextIdx);
    sound.speak(PAT_GREETINGS[nextIdx]);
  };

  const handleOpenSun = () => {
    const firstSun = progress.pendingSuns[0];
    if (!firstSun) return;
    sound.playDewdrop();
    setActiveSunModal(firstSun);
    sound.speak(firstSun.praiseVoice);
  };

  const handleConfirmSun = () => {
    if (!activeSunModal) return;
    onClaimSun(activeSunModal);
    setActiveSunModal(null);
  };

  const hasDecor = (id: string) => progress.unlockedDecor.includes(id);

  return (
    <main className="forest-home">
      {/* 左侧：呼呼的森林树屋主舞台 */}
      <section className="treehouse-stage" aria-label="呼呼的森林小树屋">
        {progress.pendingSuns.length > 0 && (
          <button type="button" className="sun-gift-banner" onClick={handleOpenSun}>
            <span>☀️ 树屋飘来一颗神秘太阳果！点开听听</span>
            <span style={{ fontSize: 22 }}>🎁</span>
          </button>
        )}

        {/* 树屋梁上挂饰 */}
        <div className="treehouse-decor-top">
          <div style={{ display: 'flex', gap: 14 }}>
            {hasDecor('windchime') && (
              <span className="decor-token gentle-sway" title="星星木风铃">
                🎐✨
              </span>
            )}
            {hasDecor('garland') && (
              <span className="decor-token" title="森林彩旗串">
                🌿🎏🌿
              </span>
            )}
          </div>
          <div>
            {isSleeping ? (
              <span className="decor-token">🌙⭐</span>
            ) : (
              <span className="decor-token">🌤️🍃</span>
            )}
          </div>
        </div>

        {/* 主角呼呼互动中心 */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', my: 'auto' } as React.CSSProperties}>
          <HuhuCharacter
            mood={isSleeping ? 'sleep' : shouldSuggestNap ? 'yawn' : 'green'}
            size={240}
            onPat={handlePatHuhu}
          />
          {!isSleeping && (
            <span
              style={{
                fontSize: 14,
                fontWeight: 600,
                color: 'var(--forest-muted)',
                marginTop: -6,
                marginBottom: 8,
              }}
            >
              点点呼呼的小肚皮打个招呼
            </span>
          )}
        </div>

        {/* 树屋地板装饰 */}
        <div className="treehouse-decor-floor">
          <div style={{ display: 'flex', gap: 12 }}>
            {hasDecor('cushion') && (
              <span className="decor-token" title="云朵软抱枕">
                🛋️
              </span>
            )}
            {hasDecor('plant') && (
              <span className="decor-token" title="四叶草盆栽">
                🍀🪴
              </span>
            )}
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            {hasDecor('mushroom') && (
              <span className="decor-token" title="暖光小蘑菇">
                🍄✨
              </span>
            )}
            {hasDecor('sleepingbag') && (
              <span className="decor-token" title="月亮小睡窝">
                🌙🧺
              </span>
            )}
          </div>
        </div>

        {/* 呼呼语音对话气泡 */}
        <div className="speech-bubble" style={{ marginTop: 10 }}>
          <span>{greetingText}</span>
          <button
            type="button"
            className="replay-voice-btn"
            aria-label="朗读呼呼的话"
            onClick={() => {
              sound.playTap();
              sound.speak(greetingText);
            }}
          >
            🔊
          </button>
        </div>

        {/* 树屋装扮与哄睡操作栏 */}
        <div
          style={{
            width: '100%',
            marginTop: 12,
            display: 'flex',
            gap: 10,
            justifyContent: 'center',
          }}
        >
          {isSleeping ? (
            <button
              type="button"
              className="icon-pill-btn"
              onClick={() => {
                sound.playDewdrop();
                onWakeUp();
                sound.speak('早安呀！呼呼睡饱啦，又是元气满满的新一天！');
              }}
            >
              🌅 新的一天，轻轻叫醒呼呼
            </button>
          ) : (
            <>
              <button
                type="button"
                className="toy-btn"
                style={{
                  minHeight: 54,
                  padding: '10px 16px',
                  fontSize: 17,
                  flex: 1,
                  justifyContent: 'center',
                }}
                onClick={() => {
                  sound.playTap();
                  onNavigate('treehouse');
                }}
              >
                <span>🏡</span>
                <span>装扮树屋</span>
              </button>
              <button
                type="button"
                className={`toy-btn ${shouldSuggestNap ? 'variant-amber' : ''}`}
                style={{
                  minHeight: 54,
                  padding: '10px 16px',
                  fontSize: 17,
                  flex: 1.25,
                  justifyContent: 'center',
                }}
                onClick={() => {
                  sound.playTap();
                  onNavigate('bedtime');
                }}
              >
                <span>🌙</span>
                <span>{shouldSuggestNap ? '呼呼困啦去盖被' : '哄呼呼午睡'}</span>
              </button>
            </>
          )}
        </div>
      </section>

      {/* 右侧：双轨玩法入口 */}
      <section className="navigation-column" aria-label="森林玩法选择">
        {/* 轨道一：全天候常驻的一键呼呼急救屋 */}
        <button
          type="button"
          className="sos-hero-button"
          onClick={() => {
            sound.playTap();
            onNavigate('sos');
          }}
        >
          <div className="sos-hero-icon">🔥</div>
          <div>
            <h2 className="sos-hero-title">呼呼急救屋</h2>
            <p className="sos-hero-sub">
              有点急、想发火、想摔东西，或者有点委屈？点这里马上陪你降温！
            </p>
          </div>
        </button>

        {/* 轨道二：晴天森林训练营 */}
        <div className="playground-panel">
          <div className="panel-heading">
            <span>🌿 晴天森林训练营</span>
            {isSleeping && (
              <span style={{ fontSize: 14, fontWeight: 600, opacity: 0.85 }}>
                呼呼午睡中
              </span>
            )}
          </div>

          <div className="activity-grid">
            <button
              type="button"
              className="activity-tile"
              disabled={isSleeping}
              style={
                {
                  '--tile-bg': '#FFF4E2',
                  '--tile-border': '#E8B25D',
                  '--tile-lip': '#CE943B',
                } as React.CSSProperties
              }
              onClick={() => {
                sound.playTap();
                onNavigate('race');
              }}
            >
              <span className="tile-icon">🎲</span>
              <div>
                <h3 className="tile-title">小水獭飞行棋</h3>
                <p className="tile-desc">落后稳住赢稳稳勋章</p>
              </div>
            </button>

            <button
              type="button"
              className="activity-tile"
              disabled={isSleeping}
              style={
                {
                  '--tile-bg': '#EEF7FE',
                  '--tile-border': '#9AC4E6',
                  '--tile-lip': '#76A6CE',
                } as React.CSSProperties
              }
              onClick={() => {
                sound.playTap();
                onNavigate('canvas');
              }}
            >
              <span className="tile-icon">🎨</span>
              <div>
                <h3 className="tile-title">墨点变变变画室</h3>
                <p className="tile-desc">自由手绘改造小墨点</p>
              </div>
            </button>

            <button
              type="button"
              className="activity-tile"
              disabled={isSleeping}
              style={
                {
                  '--tile-bg': '#FFF9EB',
                  '--tile-border': '#E5C77B',
                  '--tile-lip': '#CAA857',
                } as React.CSSProperties
              }
              onClick={() => {
                sound.playTap();
                onNavigate('scanner');
              }}
            >
              <span className="tile-icon">🔍</span>
              <div>
                <h3 className="tile-title">火苗小侦探</h3>
                <p className="tile-desc">找出快发火前的信号</p>
              </div>
            </button>

            <button
              type="button"
              className="activity-tile"
              disabled={isSleeping}
              style={
                {
                  '--tile-bg': '#EDF8F1',
                  '--tile-border': '#97CFAF',
                  '--tile-lip': '#73B38F',
                } as React.CSSProperties
              }
              onClick={() => {
                sound.playTap();
                onNavigate('stories');
              }}
            >
              <span className="tile-icon">📖</span>
              <div>
                <h3 className="tile-title">森林小剧场</h3>
                <p className="tile-desc">搭塌或写错该怎么办</p>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* 现实勇敢太阳奖励开启弹窗 */}
      {activeSunModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-sheet">
            <div style={{ fontSize: 64 }}>☀️</div>
            <h2 style={{ margin: 0, fontSize: 26, color: '#7A4C07' }}>
              收到一颗现实勇敢太阳！
            </h2>
            <p
              style={{
                margin: 0,
                fontSize: 19,
                lineHeight: 1.55,
                color: 'var(--forest-ink)',
                background: '#FFF7DF',
                padding: '14px 18px',
                borderRadius: 18,
                border: '2px solid #F0C665',
              }}
            >
              {activeSunModal.praiseVoice}
            </p>
            <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--moss-calm)' }}>
              奖励 +2 颗森林露珠 💧💧
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <button
                type="button"
                className="icon-pill-btn"
                onClick={() => sound.speak(activeSunModal.praiseVoice)}
              >
                🔊 再听一遍夸奖
              </button>
              <button
                type="button"
                className="toy-btn variant-green"
                onClick={handleConfirmSun}
              >
                收下太阳果 ✨
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
