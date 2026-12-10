import React, { useEffect, useRef, useState } from 'react';
import { WeatherZone } from '../utils/storage';
import { sound } from '../utils/soundEngine';
import { HuhuCharacter, HuhuMood } from './HuhuCharacter';

interface SOSCalmRoomProps {
  onBackHome: () => void;
  onCompleteSOS: (initialZone: WeatherZone, cardTitle?: string) => void;
}

type SOSStep = 'pick-zone' | 'cloud-pop' | 'turtle-melt' | 'dandelion-breath' | 'bridge-cards';

interface CloudPuff {
  id: number;
  x: number;
  y: number;
  size: number;
  popped: boolean;
}

interface BridgeCard {
  id: string;
  emoji: string;
  title: string;
  message: string;
  bg: string;
  border: string;
}

const BRIDGE_CARDS: BridgeCard[] = [
  {
    id: 'pause',
    emoji: '🛑',
    title: '先停一下卡',
    message: '我现在火气还没全消，请让我先安静待 5 分钟，先别讲道理好吗？',
    bg: '#FFF5E4',
    border: '#EBB968',
  },
  {
    id: 'hug',
    emoji: '🫂',
    title: '抱抱充电卡',
    message: '没做好或者输了，我自己也很难受，我现在想要一个安静的抱抱。',
    bg: '#FDEEEB',
    border: '#E59D94',
  },
  {
    id: 'help',
    emoji: '🧩',
    title: '一起帮忙卡',
    message: '刚才那个太难了，等我休息好，你能陪我一起试试看吗？',
    bg: '#EAF4FC',
    border: '#90BEE3',
  },
  {
    id: 'repair',
    emoji: '🌱',
    title: '和好修复卡',
    message: '对不起刚才发脾气了，我现在冷静下来一点了，我们和好吧。',
    bg: '#E8F7EE',
    border: '#8AC9A4',
  },
];

function createInitialClouds(): CloudPuff[] {
  const positions = [
    { x: 16, y: 24, size: 88 },
    { x: 46, y: 18, size: 96 },
    { x: 76, y: 26, size: 86 },
    { x: 28, y: 54, size: 94 },
    { x: 62, y: 50, size: 100 },
    { x: 18, y: 78, size: 90 },
    { x: 50, y: 76, size: 104 },
    { x: 80, y: 72, size: 96 },
  ];
  return positions.map((p, idx) => ({
    id: idx + 1,
    x: p.x,
    y: p.y,
    size: p.size,
    popped: false,
  }));
}

export const SOSCalmRoom: React.FC<SOSCalmRoomProps> = ({ onBackHome, onCompleteSOS }) => {
  const [step, setStep] = useState<SOSStep>('pick-zone');
  const [selectedZone, setSelectedZone] = useState<WeatherZone>('red');

  // Step 2: 软云嘭嘭垫 或 乱画火气揉星星 二选一宣泄状态
  const [releaseMode, setReleaseMode] = useState<'clouds' | 'scribble'>('clouds');
  const [clouds, setClouds] = useState<CloudPuff[]>(createInitialClouds);
  const poppedCount = clouds.filter((c) => c.popped).length;

  const scribbleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const scribbleDrawingRef = useRef(false);
  const [scribbleCount, setScribbleCount] = useState(0);
  const [crumplingStar, setCrumplingStar] = useState(false);

  // Step 3: 小乌龟冰块松拳术
  const [squeezeRounds, setSqueezeRounds] = useState(0);
  const [isHoldingIce, setIsHoldingIce] = useState(false);
  const [iceProgress, setIceProgress] = useState(0); // 0..100
  const [justMelted, setJustMelted] = useState(false);
  const iceTimerRef = useRef<number | null>(null);

  // Step 4: 蒲公英慢呼吸
  const [breathCount, setBreathCount] = useState(0);
  const [breathPhase, setBreathPhase] = useState<'idle' | 'inhale' | 'exhale'>('idle');
  const [seedsFloating, setSeedsFloating] = useState(false);
  const breathTimerRef = useRef<number | null>(null);

  // Step 5: 全屏展示给家长的沟通卡
  const [fullscreenCard, setFullscreenCard] = useState<BridgeCard | null>(null);
  const [loggedCompletion, setLoggedCompletion] = useState(false);

  useEffect(() => {
    sound.speak('欢迎来到呼呼急救屋。你现在感觉像哪种天气呢？点一点告诉呼呼吧。');
    return () => {
      if (iceTimerRef.current) window.clearInterval(iceTimerRef.current);
      if (breathTimerRef.current) window.clearTimeout(breathTimerRef.current);
    };
  }, []);

  // 选择当前情绪天气
  const handleSelectZone = (zone: WeatherZone) => {
    sound.playTap();
    setSelectedZone(zone);
    setClouds(createInitialClouds());
    setStep('cloud-pop');

    const msgMap: Record<WeatherZone, string> = {
      red: '有红色大火气也没关系，呼呼接住你啦！来用力戳破这些软软的乌云团，把火气安全放出来吧！',
      yellow: '急得冒小火苗啦，太正常了！我们先拍拍软云垫，帮手和肚子松一松吧！',
      blue: '心里酸酸委屈的时候，呼呼陪着你。轻轻点开这些云朵泡泡，让心情舒服一点吧。',
      green: '能来急救屋照顾自己的心情真棒！我们一起点点软云朵放松一下吧。',
    };
    sound.speak(msgMap[zone]);
  };

  // Step 2: 戳破乌云团（同频再降频）
  const handlePopCloud = (id: number) => {
    setClouds((prev) => {
      const target = prev.find((c) => c.id === id);
      if (!target || target.popped) return prev;
      const next = prev.map((c) => (c.id === id ? { ...c, popped: true } : c));
      const newCount = next.filter((c) => c.popped).length;
      sound.playCloudPop(newCount / next.length);

      if (newCount === 4) {
        sound.speak('做得好，慢一点点，听，雨滴的声音变温柔啦……');
      }
      if (newCount === next.length) {
        setTimeout(() => {
          setStep('turtle-melt');
          sound.speak(
            '乌云散开啦！现在跟着小乌龟慢慢：按住大冰块，同时握紧你的小拳头三秒钟，再松开手让冰块融化吧！'
          );
        }, 650);
      }
      return next;
    });
  };

  // 乱画火气涂鸦板交互
  const handleScribbleDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (crumplingStar) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    scribbleDrawingRef.current = true;
    const canvas = scribbleCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    ctx.strokeStyle = '#C95B50';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    sound.playTap();
  };

  const handleScribbleMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!scribbleDrawingRef.current || crumplingStar) return;
    const canvas = scribbleCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    ctx.lineTo(x, y);
    ctx.stroke();
    setScribbleCount((c) => c + 1);
  };

  const handleScribbleUp = () => {
    scribbleDrawingRef.current = false;
  };

  const handleCrumpleToStar = () => {
    if (crumplingStar) return;
    setCrumplingStar(true);
    sound.playWarmMelt();
    sound.speak('呼——乱糟糟的火气团揉成一颗闪亮小星星，飞到夜空里去啦！现在我们跟着小乌龟松松小拳头吧！');
    setTimeout(() => {
      setCrumplingStar(false);
      setScribbleCount(0);
      setStep('turtle-melt');
    }, 1300);
  };

  // Step 3: 小乌龟冰块握拳与松开融化（无挫败保护：哪怕提前松手只要超过 35% 也温柔算成功）
  const startHoldIce = () => {
    if (squeezeRounds >= 2) return;
    setJustMelted(false);
    setIsHoldingIce(true);
    setIceProgress(10);
    sound.playIceSqueeze();

    if (iceTimerRef.current) window.clearInterval(iceTimerRef.current);
    iceTimerRef.current = window.setInterval(() => {
      setIceProgress((p) => {
        if (p >= 100) {
          if (iceTimerRef.current) window.clearInterval(iceTimerRef.current);
          return 100;
        }
        return p + 6;
      });
    }, 150);
  };

  const releaseHoldIce = () => {
    if (!isHoldingIce) return;
    if (iceTimerRef.current) window.clearInterval(iceTimerRef.current);
    setIsHoldingIce(false);

    if (iceProgress >= 35) {
      sound.playWarmMelt();
      setJustMelted(true);
      setIceProgress(0);
      const nextRound = squeezeRounds + 1;
      setSqueezeRounds(nextRound);

      if (nextRound === 1) {
        sound.speak('呼——冰块融化啦！甩甩小手，手心是不是软软的？我们再做最后一次吧！');
      } else {
        sound.speak('太舒服啦，小拳头彻底放松了！最后，我们和呼呼一起吹三次蒲公英慢呼吸吧。');
        setTimeout(() => {
          setStep('dandelion-breath');
        }, 1400);
      }
    } else {
      setIceProgress(0);
      sound.speak('按住冰块按钮稍微久一点点，跟着小乌龟一起握紧拳头哟。');
    }
  };

  // Step 4: 蒲公英慢呼吸（支持按住吸气松开呼气，或单击自动引导一次完整呼吸，零失败！）
  const triggerOneGuidedBreath = () => {
    if (breathPhase !== 'idle' || breathCount >= 3) return;
    setBreathPhase('inhale');
    setSeedsFloating(false);
    sound.playBreathChord('inhale');
    sound.speak('鼻子慢慢吸气，呼呼的小肚皮鼓起来……');

    breathTimerRef.current = window.setTimeout(() => {
      setBreathPhase('exhale');
      setSeedsFloating(true);
      sound.playBreathChord('exhale');
      sound.speak('嘴巴轻轻呼气——吹散蒲公英……');

      breathTimerRef.current = window.setTimeout(() => {
        setBreathPhase('idle');
        setBreathCount((prev) => {
          const next = prev + 1;
          if (next >= 3) {
            sound.playDewdrop();
            sound.speak(
              '你看，呼呼变回软乎乎的晴天云朵啦！选一张心声卡给爸爸妈妈看，或者回树屋休息吧。'
            );
            setTimeout(() => {
              setStep('bridge-cards');
            }, 900);
          }
          return next;
        });
      }, 4200);
    }, 3600);
  };

  const handleChooseCard = (card: BridgeCard) => {
    sound.playDewdrop();
    setFullscreenCard(card);
    sound.speak(card.message);
    if (!loggedCompletion) {
      onCompleteSOS(selectedZone, card.title);
      setLoggedCompletion(true);
    }
  };

  const handleFinishWithoutCard = () => {
    sound.playDewdrop();
    if (!loggedCompletion) {
      onCompleteSOS(selectedZone);
      setLoggedCompletion(true);
    }
    onBackHome();
  };

  // 动态计算呼呼在呼吸阶段的安抚情绪过渡
  const currentHuhuMood: HuhuMood =
    breathCount >= 2 ? 'green' : breathCount === 1 ? 'blue' : selectedZone;

  return (
    <div className="screen-container">
      <div className="screen-card">
        {/* 顶部返回与跳过导航 */}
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
            {step === 'pick-zone' && '🔥 呼呼急救屋'}
            {step === 'cloud-pop' &&
              (releaseMode === 'clouds'
                ? `☁️ 第一步：拍拍软云垫 (${poppedCount}/${clouds.length})`
                : '🖍️ 第一步：把火气画出来揉成星星')}
            {step === 'turtle-melt' && `🐢 第二步：小乌龟冰块松拳 (${squeezeRounds}/2)`}
            {step === 'dandelion-breath' && `🌼 第三步：吹蒲公英慢呼吸 (${breathCount}/3)`}
            {step === 'bridge-cards' && '💌 第四步：递给爸妈的心声卡'}
          </h1>

          {step !== 'pick-zone' && step !== 'bridge-cards' ? (
            <button
              type="button"
              className="icon-pill-btn"
              onClick={() => {
                sound.playTap();
                if (step === 'cloud-pop') {
                  setStep('turtle-melt');
                  sound.speak('我们试试小乌龟冰块松拳术吧！按住冰块握紧拳头，再松开融化。');
                } else if (step === 'turtle-melt') {
                  setStep('dandelion-breath');
                  sound.speak('点一下大蒲公英，跟呼呼一起做三次慢呼吸吧。');
                } else {
                  setStep('bridge-cards');
                  sound.speak('选一张想对爸爸妈妈说的心声卡吧。');
                }
              }}
            >
              跳到下一步
            </button>
          ) : (
            <div style={{ width: 110 }} />
          )}
        </div>

        {/* 阶段 1：四色情绪直选（零文字门槛大插画卡） */}
        {step === 'pick-zone' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, flex: 1 }}>
            <div className="voice-prompt-box">
              <span>你现在感觉像哪种天气？点一点最像你的呼呼吧（哪种心情都可以哟）：</span>
              <button
                type="button"
                className="replay-voice-btn"
                onClick={() =>
                  sound.speak('你现在感觉像哪种天气？点一点最像你的呼呼吧，哪种心情都可以哟。')
                }
              >
                🔊
              </button>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                gap: 16,
                flex: 1,
              }}
            >
              {[
                {
                  zone: 'red' as WeatherZone,
                  label: '火山爆发啦',
                  sub: '好生气、想大叫或摔东西',
                  bg: '#FFF0ED',
                  border: '#E7958B',
                  lip: '#CC7368',
                },
                {
                  zone: 'yellow' as WeatherZone,
                  label: '冒小火苗啦',
                  sub: '好着急、没做好、输了不甘心',
                  bg: '#FFF7E4',
                  border: '#ECB963',
                  lip: '#CF993F',
                },
                {
                  zone: 'blue' as WeatherZone,
                  label: '下小雨啦',
                  sub: '好委屈、难过想哭、没力气',
                  bg: '#ECF5FC',
                  border: '#90BFE4',
                  lip: '#6B9EC6',
                },
                {
                  zone: 'green' as WeatherZone,
                  label: '微风静一静',
                  sub: '稍微好一点了，想进来歇一歇',
                  bg: '#EAF7EF',
                  border: '#8ECBA7',
                  lip: '#68AC84',
                },
              ].map((item) => (
                <button
                  key={item.zone}
                  type="button"
                  onClick={() => handleSelectZone(item.zone)}
                  style={{
                    background: item.bg,
                    border: `3px solid ${item.border}`,
                    boxShadow: `0 7px 0 ${item.lip}`,
                    borderRadius: 28,
                    padding: '18px 16px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    textAlign: 'center',
                  }}
                >
                  <HuhuCharacter mood={item.zone} size={125} interactive={false} />
                  <div style={{ fontSize: 22, fontWeight: 800 }}>{item.label}</div>
                  <div style={{ fontSize: 16, color: 'var(--forest-muted)' }}>{item.sub}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 阶段 2：同频再降频 —— 软云嘭嘭垫 或 乱画火气揉星星 */}
        {step === 'cloud-pop' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="icon-pill-btn"
                style={{
                  background: releaseMode === 'clouds' ? '#FFF2D6' : '#FFFFFF',
                  borderColor: releaseMode === 'clouds' ? '#E5A034' : 'var(--birch-border)',
                }}
                onClick={() => {
                  sound.playTap();
                  setReleaseMode('clouds');
                }}
              >
                ☁️ 方式一：拍拍软云垫
              </button>
              <button
                type="button"
                className="icon-pill-btn"
                style={{
                  background: releaseMode === 'scribble' ? '#FFF2D6' : '#FFFFFF',
                  borderColor: releaseMode === 'scribble' ? '#E5A034' : 'var(--birch-border)',
                }}
                onClick={() => {
                  sound.playTap();
                  setReleaseMode('scribble');
                  sound.speak('用手指在画纸上随便乱画，把心里的烦躁全画出来，再把它揉成小星星飞走吧！');
                }}
              >
                🖍️ 方式二：乱画火气揉星星
              </button>
            </div>

            {releaseMode === 'clouds' ? (
              <>
                <div className="voice-prompt-box">
                  <span>
                    用手点点这些软软的乌云果冻团！把想摔东西的力气变成彩虹小雨滴吧：
                  </span>
                  <button
                    type="button"
                    className="replay-voice-btn"
                    onClick={() =>
                      sound.speak('用手点点这些软软的乌云果冻团，把想摔东西的力气变成彩虹小雨滴吧！')
                    }
                  >
                    🔊
                  </button>
                </div>

                <div
                  style={{
                    flex: 1,
                    minHeight: 300,
                    borderRadius: 28,
                    position: 'relative',
                    overflow: 'hidden',
                    border: '2.5px solid #C6DACB',
                    background: `linear-gradient(180deg, ${
                      poppedCount < 4 ? '#DCE6EE' : poppedCount < 7 ? '#E4F0EC' : '#EAF7EE'
                    } 0%, #FDF9F0 100%)`,
                    transition: 'background 0.6s ease',
                  }}
                >
                  {clouds.map((c) => {
                    const floatDuration = 1.6 + (poppedCount / clouds.length) * 2.6;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        disabled={c.popped}
                        onClick={() => handlePopCloud(c.id)}
                        aria-label="戳破软乌云"
                        style={{
                          position: 'absolute',
                          left: `${c.x}%`,
                          top: `${c.y}%`,
                          transform: 'translate(-50%, -50%)',
                          width: c.size,
                          height: c.size * 0.74,
                          borderRadius: 999,
                          background: c.popped
                            ? 'transparent'
                            : poppedCount < 4
                            ? '#9DB2C4'
                            : poppedCount < 6
                            ? '#B5CCE0'
                            : '#CBE5D8',
                          border: c.popped ? 'none' : '3px solid rgba(255,255,255,0.85)',
                          boxShadow: c.popped ? 'none' : '0 8px 16px rgba(37,56,46,0.12)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: c.popped ? 32 : 28,
                          transition: 'all 0.35s ease',
                          animation: c.popped
                            ? 'none'
                            : `gentleSway ${floatDuration}s ease-in-out infinite`,
                        }}
                      >
                        {c.popped ? '💧✨' : '☁️'}
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <div
                  style={{
                    position: 'relative',
                    width: '100%',
                    flex: 1,
                    minHeight: 270,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: crumplingStar ? '#1F3142' : '#FFFDF8',
                    borderRadius: 28,
                    border: '2.5px dashed #D8A99E',
                    overflow: 'hidden',
                    transition: 'background 0.6s ease',
                  }}
                >
                  <canvas
                    ref={scribbleCanvasRef}
                    width={660}
                    height={270}
                    onPointerDown={handleScribbleDown}
                    onPointerMove={handleScribbleMove}
                    onPointerUp={handleScribbleUp}
                    onPointerCancel={handleScribbleUp}
                    style={{
                      width: '100%',
                      height: '100%',
                      touchAction: 'none',
                      transform: crumplingStar
                        ? 'scale(0.03) rotate(520deg)'
                        : 'scale(1) rotate(0deg)',
                      opacity: crumplingStar ? 0 : 1,
                      transition: 'transform 0.9s ease-in, opacity 0.9s ease-in',
                    }}
                  />
                  {scribbleCount === 0 && !crumplingStar && (
                    <div
                      style={{
                        position: 'absolute',
                        pointerEvents: 'none',
                        fontSize: 20,
                        fontWeight: 700,
                        color: '#A6786F',
                      }}
                    >
                      🖍️ 用手指在这里随便乱画一通，把心里的火气全画出来吧！
                    </div>
                  )}
                  {crumplingStar && (
                    <div style={{ position: 'absolute', fontSize: 72 }}>🌟✨</div>
                  )}
                </div>

                <button
                  type="button"
                  className="toy-btn variant-amber"
                  disabled={scribbleCount < 5 || crumplingStar}
                  style={{ opacity: scribbleCount < 5 ? 0.55 : 1 }}
                  onClick={handleCrumpleToStar}
                >
                  ✨ 把乱糟糟的火气团揉成小星星飞走！
                </button>
              </div>
            )}
          </div>
        )}

        {/* 阶段 3：小乌龟冰块松拳术（解除手部紧绷张力） */}
        {step === 'turtle-melt' && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 18,
              flex: 1,
            }}
          >
            <div className="voice-prompt-box" style={{ width: '100%' }}>
              <span>
                按住下面的大冰块按钮不松手，同时<strong>握紧你的小拳头</strong>像小乌龟缩进壳里；等冰晶亮满，松开手甩一甩！
              </span>
              <button
                type="button"
                className="replay-voice-btn"
                onClick={() =>
                  sound.speak(
                    '按住下面的大冰块按钮不松手，同时握紧你的小拳头；等冰晶亮满，松开手让冰块融化吧！'
                  )
                }
              >
                🔊
              </button>
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 16,
                margin: 'auto 0',
              }}
            >
              <div
                style={{
                  width: 220,
                  height: 220,
                  borderRadius: '50%',
                  background: isHoldingIce
                    ? 'radial-gradient(circle, #D8F0FF 0%, #9BD0F5 100%)'
                    : justMelted
                    ? 'radial-gradient(circle, #E7F9EC 0%, #B8E6C9 100%)'
                    : '#F2F8FC',
                  border: `5px solid ${
                    isHoldingIce ? '#5AA9E6' : justMelted ? '#57B07E' : '#B7D4E8'
                  }`,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transform: isHoldingIce ? 'scale(0.92)' : 'scale(1.03)',
                  transition: 'all 0.28s ease',
                  boxShadow: isHoldingIce
                    ? '0 0 0 12px rgba(90, 169, 230, 0.2)'
                    : '0 8px 20px rgba(37, 56, 46, 0.08)',
                }}
              >
                <div style={{ fontSize: 74 }}>
                  {isHoldingIce ? '🐢❄️' : justMelted ? '🐢🌸' : '🐢'}
                </div>
                <div style={{ fontSize: 18, fontWeight: 800, marginTop: 6 }}>
                  {isHoldingIce
                    ? `握紧拳头 ${Math.min(100, iceProgress)}%`
                    : justMelted
                    ? '呼——软绵绵融化啦！'
                    : '准备握冰块'}
                </div>
              </div>

              <button
                type="button"
                className={`toy-btn ${isHoldingIce ? 'variant-blue' : 'variant-amber'}`}
                style={{ minWidth: 290, minHeight: 74, fontSize: 22 }}
                onPointerDown={startHoldIce}
                onPointerUp={releaseHoldIce}
                onPointerLeave={releaseHoldIce}
                onPointerCancel={releaseHoldIce}
              >
                {isHoldingIce ? '❄️ 保持握紧……满了就松手！' : '✊ 按住这里握紧小拳头'}
              </button>
            </div>

            <div style={{ fontSize: 16, color: 'var(--forest-muted)', fontWeight: 600 }}>
              已完成松拳融化：{squeezeRounds} / 2 次
            </div>
          </div>
        )}

        {/* 阶段 4：蒲公英慢呼吸 */}
        {step === 'dandelion-breath' && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
              flex: 1,
            }}
          >
            <div className="voice-prompt-box" style={{ width: '100%' }}>
              <span>
                点一下大蒲公英球，跟着呼呼的小肚皮一起：<strong>鼻子吸气鼓肚皮，嘴巴慢呼气吹绒毛</strong>（做 3 次）：
              </span>
              <button
                type="button"
                className="replay-voice-btn"
                onClick={() =>
                  sound.speak('点一下大蒲公英球，跟着呼呼一起鼻子慢慢吸气，嘴巴轻轻吹散蒲公英吧。')
                }
              >
                🔊
              </button>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 36,
                flexWrap: 'wrap',
                margin: 'auto 0',
              }}
            >
              <HuhuCharacter
                mood={currentHuhuMood}
                size={200}
                interactive={false}
                breathScale={
                  breathPhase === 'inhale' ? 1.18 : breathPhase === 'exhale' ? 0.96 : 1
                }
              />

              <button
                type="button"
                onClick={triggerOneGuidedBreath}
                disabled={breathPhase !== 'idle'}
                style={{
                  width: 220,
                  height: 220,
                  borderRadius: '50%',
                  background:
                    breathPhase === 'inhale'
                      ? 'radial-gradient(circle, #FFF8DC 0%, #FAD678 100%)'
                      : breathPhase === 'exhale'
                      ? 'radial-gradient(circle, #E8F9EE 0%, #9ED8B5 100%)'
                      : 'radial-gradient(circle, #FFFDF5 0%, #E7F3EA 100%)',
                  border: '4px solid #7CC097',
                  boxShadow: '0 8px 0 #5D9F78',
                  transform:
                    breathPhase === 'inhale'
                      ? 'scale(1.16)'
                      : breathPhase === 'exhale'
                      ? 'scale(0.92)'
                      : 'scale(1)',
                  transition: 'transform 3.4s ease-in-out, background 1s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  padding: 16,
                }}
              >
                <span style={{ fontSize: 54 }}>
                  {seedsFloating ? '🌬️✨' : '🌼'}
                </span>
                <span style={{ fontSize: 20, fontWeight: 800, textAlign: 'center' }}>
                  {breathPhase === 'idle' && '点我开始呼吸'}
                  {breathPhase === 'inhale' && '鼻子吸气 1..2..3..'}
                  {breathPhase === 'exhale' && '嘴巴呼——吹蒲公英'}
                </span>
              </button>
            </div>

            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              {[0, 1, 2].map((idx) => (
                <span
                  key={idx}
                  style={{
                    padding: '6px 14px',
                    borderRadius: 999,
                    background: breathCount > idx ? '#D9F3E3' : '#EFECE4',
                    border: `2px solid ${breathCount > idx ? '#6BB88A' : '#D6D1C4'}`,
                    fontWeight: 700,
                  }}
                >
                  {breathCount > idx ? '🌼 已吹散' : `第 ${idx + 1} 朵`}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* 阶段 5：非语言亲子沟通与事后修复心声卡 */}
        {step === 'bridge-cards' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, flex: 1 }}>
            <div className="voice-prompt-box">
              <span>
                呼呼为你骄傲，还送了你一颗森林露珠💧！如果现在不好意思开口说话，可以选一张卡片递给爸爸妈妈看：
              </span>
              <button
                type="button"
                className="replay-voice-btn"
                onClick={() =>
                  sound.speak('如果现在不好意思开口说话，可以点选一张心声卡递给爸爸妈妈看哟。')
                }
              >
                🔊
              </button>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
                gap: 14,
                flex: 1,
              }}
            >
              {BRIDGE_CARDS.map((card) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => handleChooseCard(card)}
                  style={{
                    background: card.bg,
                    border: `3px solid ${card.border}`,
                    boxShadow: `0 6px 0 ${card.border}`,
                    borderRadius: 26,
                    padding: '18px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    textAlign: 'left',
                    gap: 10,
                  }}
                >
                  <div style={{ fontSize: 42 }}>{card.emoji}</div>
                  <div>
                    <div style={{ fontSize: 21, fontWeight: 800, marginBottom: 6 }}>
                      {card.title}
                    </div>
                    <div style={{ fontSize: 16, lineHeight: 1.45, color: 'var(--forest-ink)' }}>
                      “{card.message}”
                    </div>
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--forest-muted)' }}>
                    点我放大给爸妈看
                  </div>
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <button
                type="button"
                className="toy-btn variant-green"
                onClick={handleFinishWithoutCard}
              >
                🌿 我已经舒服多啦，带露珠回树屋
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 全屏递给爸妈看的亲子心声卡 */}
      {fullscreenCard && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div
            className="modal-sheet"
            style={{
              maxWidth: 660,
              background: fullscreenCard.bg,
              borderColor: fullscreenCard.border,
              padding: '34px 30px',
            }}
          >
            <div style={{ fontSize: 76 }}>{fullscreenCard.emoji}</div>
            <div
              style={{
                fontSize: 16,
                fontWeight: 700,
                padding: '6px 14px',
                borderRadius: 999,
                background: 'rgba(255,255,255,0.75)',
              }}
            >
              💌 小朋友和呼呼想对爸爸妈妈说：
            </div>
            <h2 style={{ margin: 0, fontSize: 28 }}>{fullscreenCard.title}</h2>
            <p
              style={{
                margin: 0,
                fontSize: 25,
                fontWeight: 700,
                lineHeight: 1.55,
                background: '#FFFFFF',
                padding: '20px 22px',
                borderRadius: 24,
                border: `2.5px solid ${fullscreenCard.border}`,
              }}
            >
              “{fullscreenCard.message}”
            </p>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center' }}>
              <button
                type="button"
                className="toy-btn"
                onClick={() => sound.speak(fullscreenCard.message)}
              >
                🔊 帮我读给爸爸妈妈听
              </button>
              <button
                type="button"
                className="toy-btn variant-green"
                onClick={() => {
                  setFullscreenCard(null);
                  onBackHome();
                }}
              >
                🏡 爸妈看到啦，回小树屋
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
