import React, { useEffect, useState } from 'react';
import { sound } from '../utils/soundEngine';

interface BodyScannerGameProps {
  onBackHome: () => void;
  onRewardFinish: (moduleId: string, dewdrops: number) => void;
}

interface SignalSpot {
  id: string;
  label: string;
  emoji: string;
  x: number;
  y: number;
  clueTitle: string;
  detectiveTip: string;
}

const YELLOW_SIGNALS: SignalSpot[] = [
  {
    id: 'thought',
    label: '脑袋小黑云',
    emoji: '💭',
    x: 75,
    y: 16,
    clueTitle: '脑袋冒出「烦死了！全毁了！」',
    detectiveTip:
      '抓到第一条线索啦！写错一个字或者输了一局并不是全毁了，发现这朵小黑云，马上对自己喊一声暂停！',
  },
  {
    id: 'face',
    label: '拧紧的眉头',
    emoji: '😣',
    x: 24,
    y: 20,
    clueTitle: '眉毛拧成麻花、脸颊发烫',
    detectiveTip:
      '抓到脸上的小火苗啦！脸开始发烫、下巴绷紧，是身体在亮黄灯提醒你：该停下来喝口水啦！',
  },
  {
    id: 'chest',
    label: '咚咚跳胸口',
    emoji: '💓',
    x: 76,
    y: 79,
    clueTitle: '心跳像敲小鼓、呼吸变急',
    detectiveTip:
      '听见胸口的小鼓咚咚响了吗？做两次吹蒲公英慢呼吸，就能帮小鼓温柔地慢下来！',
  },
  {
    id: 'fists',
    label: '硬邦邦拳头',
    emoji: '✊',
    x: 23,
    y: 79,
    clueTitle: '拳头攥得紧紧的，想摔东西',
    detectiveTip:
      '这是最关键的信号！一发现手指头攥硬了想扔铅笔，立刻把小手放到腿上，做一次小乌龟冰块松拳！',
  },
];

export const BodyScannerGame: React.FC<BodyScannerGameProps> = ({
  onBackHome,
  onRewardFinish,
}) => {
  const [foundIds, setFoundIds] = useState<string[]>([]);
  const [activeSpot, setActiveSpot] = useState<SignalSpot | null>(null);
  const [rewarded, setRewarded] = useState(false);

  const allFound = foundIds.length === YELLOW_SIGNALS.length;

  useEffect(() => {
    sound.speak(
      '小刺猬球球刚刚写错了一个字，快要发火摔铅笔啦！快点点放大镜圆圈，找出它身上四个黄色小火苗预警信号吧！'
    );
  }, []);

  const handleInspect = (spot: SignalSpot) => {
    sound.playDewdrop();
    setActiveSpot(spot);
    sound.speak(`${spot.clueTitle}。${spot.detectiveTip}`);

    if (!foundIds.includes(spot.id)) {
      const next = [...foundIds, spot.id];
      setFoundIds(next);
      if (next.length === YELLOW_SIGNALS.length && !rewarded) {
        setRewarded(true);
      }
    }
  };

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
          <h1 className="screen-title">
            🔍 火苗小侦探 ({foundIds.length}/{YELLOW_SIGNALS.length})
          </h1>
          <div className="pill-badge">⚡ 识别发火前 3 秒信号</div>
        </div>

        <div className="voice-prompt-box">
          <span>
            {allFound
              ? '太厉害啦！四个黄色小火苗信号全部被你抓到，球球没有变成大火山，刺也变软啦！'
              : '小刺猬球球刚擦破了作业纸，快要爆发啦！点一点闪光的放大镜，找出它身体的 4 个预警信号：'}
          </span>
          <button
            type="button"
            className="replay-voice-btn"
            onClick={() =>
              sound.speak(
                activeSpot
                  ? `${activeSpot.clueTitle}。${activeSpot.detectiveTip}`
                  : '点一点闪光的放大镜，找出小刺猬身体的四个黄色预警信号吧！'
              )
            }
          >
            🔊
          </button>
        </div>

        {/* 互动扫描画布 + 侦探线索讲解栏 */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            gap: 20,
            flex: 1,
            alignItems: 'center',
          }}
        >
          {/* 左侧：小刺猬球球身体扫描图 */}
          <div
            style={{
              position: 'relative',
              height: 340,
              borderRadius: 28,
              background: allFound
                ? 'radial-gradient(circle, #EAF8EF 0%, #F8FBF6 100%)'
                : 'radial-gradient(circle, #FFF4DC 0%, #FDF8EE 100%)',
              border: `3px solid ${allFound ? '#8AC8A3' : '#ECC278'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
            }}
          >
            {/* 小刺猬球球插画 SVG */}
            <svg viewBox="0 0 280 280" width="260" height="260">
              {/* 背部刺毛：找齐4个信号后从炸刺变成圆润松弛 */}
              {allFound ? (
                <ellipse cx="140" cy="150" rx="88" ry="82" fill="#A67C58" />
              ) : (
                <polygon
                  points="140,42 164,66 196,54 202,88 234,98 220,130 242,158 216,180 222,212 188,214 140,228 92,214 58,212 64,180 38,158 60,130 46,98 78,88 84,54 116,66"
                  fill="#9C6B43"
                  stroke="#7A4F2D"
                  strokeWidth="4"
                  strokeLinejoin="round"
                />
              )}

              {/* 小刺猬圆脸与肚皮 */}
              <ellipse cx="140" cy="166" rx="64" ry="58" fill="#F9E5C9" />
              <circle cx="96" cy="112" r="14" fill="#E8CBA5" stroke="#8C623E" strokeWidth="4" />
              <circle cx="184" cy="112" r="14" fill="#E8CBA5" stroke="#8C623E" strokeWidth="4" />

              {/* 表情随找齐状态由紧绷变舒展 */}
              {allFound ? (
                <g>
                  <circle cx="118" cy="142" r="6.5" fill="#25382E" />
                  <circle cx="162" cy="142" r="6.5" fill="#25382E" />
                  <circle cx="140" cy="154" r="6" fill="#5C3A21" />
                  <path
                    d="M126 168 Q140 180 154 168"
                    fill="none"
                    stroke="#25382E"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                </g>
              ) : (
                <g>
                  <path
                    d="M104 128 L127 136 M176 128 L153 136"
                    stroke="#5C3A21"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                  <circle cx="118" cy="145" r="6.5" fill="#25382E" />
                  <circle cx="162" cy="145" r="6.5" fill="#25382E" />
                  <ellipse cx="100" cy="158" rx="11" ry="6" fill="#F08A7E" opacity="0.7" />
                  <ellipse cx="180" cy="158" rx="11" ry="6" fill="#F08A7E" opacity="0.7" />
                  <path
                    d="M126 172 Q140 162 154 172"
                    fill="none"
                    stroke="#5C3A21"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                </g>
              )}

              {/* 小手 */}
              <circle
                cx="74"
                cy="184"
                r="14"
                fill={allFound ? '#F9E5C9' : '#F4B982'}
                stroke="#8C623E"
                strokeWidth="3.5"
              />
              <circle
                cx="206"
                cy="184"
                r="14"
                fill={allFound ? '#F9E5C9' : '#F4B982'}
                stroke="#8C623E"
                strokeWidth="3.5"
              />

              {/* 指向四个身体部位的柔和虚线引线 */}
              {!allFound && (
                <g stroke="#D99B38" strokeWidth="2.5" strokeDasharray="5 5" opacity="0.75">
                  <line x1="74" y1="68" x2="118" y2="128" />
                  <line x1="205" y1="56" x2="155" y2="96" />
                  <line x1="68" y1="215" x2="74" y2="192" />
                  <line x1="208" y1="215" x2="152" y2="186" />
                </g>
              )}
            </svg>

            {/* 4 个可点击侦探热点 */}
            {YELLOW_SIGNALS.map((spot) => {
              const isDone = foundIds.includes(spot.id);
              const isSelected = activeSpot?.id === spot.id;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => handleInspect(spot)}
                  style={{
                    position: 'absolute',
                    left: `${spot.x}%`,
                    top: `${spot.y}%`,
                    transform: 'translate(-50%, -50%)',
                    minWidth: 62,
                    minHeight: 62,
                    padding: '6px 12px',
                    borderRadius: 999,
                    background: isDone ? '#DDF5E6' : '#FFF8DC',
                    border: `3px solid ${
                      isSelected ? '#E07A28' : isDone ? '#4E9F76' : '#EE9F27'
                    }`,
                    boxShadow: isDone
                      ? '0 4px 0 #7AC098'
                      : '0 5px 0 #D88C1E, 0 0 0 6px rgba(240,162,58,0.22)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: 16,
                    fontWeight: 800,
                  }}
                >
                  <span style={{ fontSize: 22 }}>{isDone ? '✅' : '🔍'}</span>
                  <span>{spot.label}</span>
                </button>
              );
            })}
          </div>

          {/* 右侧：侦探发现手账卡 */}
          <div
            style={{
              background: '#FFFFFF',
              border: '2.5px solid var(--birch-border)',
              borderRadius: 28,
              padding: '22px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              minHeight: 280,
              gap: 16,
            }}
          >
            {activeSpot ? (
              <div>
                <div style={{ fontSize: 44, marginBottom: 8 }}>{activeSpot.emoji}</div>
                <h2 style={{ margin: '0 0 10px', fontSize: 23, color: '#8A4E08' }}>
                  {activeSpot.clueTitle}
                </h2>
                <p style={{ margin: 0, fontSize: 18, lineHeight: 1.55 }}>
                  {activeSpot.detectiveTip}
                </p>
              </div>
            ) : (
              <div style={{ margin: 'auto 0', textAlign: 'center', color: 'var(--forest-muted)' }}>
                <div style={{ fontSize: 52, marginBottom: 10 }}>🕵️‍♂️✨</div>
                <p style={{ fontSize: 19, fontWeight: 700, margin: 0 }}>
                  点一点左边小刺猬身上的 4 个放大镜，看看发脾气前身体会发出什么秘密信号！
                </p>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div
                style={{
                  background: '#F4FAF6',
                  borderRadius: 16,
                  padding: '10px 14px',
                  fontSize: 16,
                  fontWeight: 700,
                  color: '#346E4F',
                }}
              >
                🌟 侦探口诀：抓到黄色小火苗，马上喊暂停，就不怕变火山！
              </div>

              {allFound && (
                <button
                  type="button"
                  className="toy-btn variant-green"
                  style={{ width: '100%' }}
                  onClick={() => {
                    sound.playDewdrop();
                    onRewardFinish('scanner', 2);
                  }}
                >
                  💧 领取 2 颗森林露珠回树屋
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
