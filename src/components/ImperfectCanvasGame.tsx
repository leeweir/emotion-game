import React, { useEffect, useRef, useState } from 'react';
import { SavedArtwork } from '../utils/storage';
import { sound } from '../utils/soundEngine';

interface ImperfectCanvasGameProps {
  savedArtworks: SavedArtwork[];
  onSaveArtwork: (art: SavedArtwork) => void;
  onBackHome: () => void;
  onRewardFinish: (moduleId: string, dewdrops: number) => void;
}

type BaseOopsType = 'splat' | 'wobble-line' | 'tilted-blocks';

interface BaseOopsSeed {
  kind: BaseOopsType;
  hue: string;
  lobes: { dx: number; dy: number; r: number }[];
  prompt: string;
}

interface Point {
  x: number;
  y: number;
}

type CanvasAction =
  | { type: 'stroke'; color: string; width: number; points: Point[] }
  | { type: 'sticker'; emoji: string; x: number; y: number };

const BRUSH_COLORS = [
  { hex: '#25382E', name: '松墨黑' },
  { hex: '#E06358', name: '浆果红' },
  { hex: '#F0A23A', name: '暖阳橙' },
  { hex: '#4E9F76', name: '森林绿' },
  { hex: '#5C96C4', name: '溪水蓝' },
  { hex: '#9D6BAE', name: '野莓紫' },
];

const STICKERS = ['👀', '😄', '🐰', '👑', '🦋', '🌸', '🌈', '🥕'];

const CANVAS_W = 680;
const CANVAS_H = 340;

function generateRandomOops(kindIndex?: number): BaseOopsSeed {
  const kinds: BaseOopsType[] = ['splat', 'wobble-line', 'tilted-blocks'];
  const kind = kinds[(kindIndex ?? Math.floor(Math.random() * kinds.length)) % kinds.length];
  const splatColors = ['#7C8B99', '#A987A8', '#86A397', '#C2957A', '#7E9BB5'];
  const hue = splatColors[Math.floor(Math.random() * splatColors.length)];

  const lobes = Array.from({ length: 7 }, (_, i) => {
    const angle = (i / 7) * Math.PI * 2 + Math.random() * 0.5;
    const dist = 22 + Math.random() * 34;
    return {
      dx: Math.cos(angle) * dist,
      dy: Math.sin(angle) * dist * 0.85,
      r: 28 + Math.random() * 24,
    };
  });

  const promptMap: Record<BaseOopsType, string> = {
    splat: '哎呀！画纸中间滴了一团不规则的水彩墨点！用画笔或眼睛贴纸把它变成你的专属小怪兽吧！',
    'wobble-line': '哎呀！手一滑划出了一条歪歪扭扭的波浪线！快添几笔或贴上花朵，把它变成神奇风景吧！',
    'tilted-blocks': '哎呀！上面的积木搭歪啦！别推倒它，在周围画上滑梯、翅膀或者小动物吧！',
  };

  return { kind, hue, lobes, prompt: promptMap[kind] };
}

export const ImperfectCanvasGame: React.FC<ImperfectCanvasGameProps> = ({
  savedArtworks,
  onSaveArtwork,
  onBackHome,
  onRewardFinish,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [seedCount, setSeedCount] = useState(0);
  const [oopsSeed, setOopsSeed] = useState<BaseOopsSeed>(() => generateRandomOops(0));
  const [actions, setActions] = useState<CanvasAction[]>([]);

  // 工具选择：画笔颜色 或 贴纸印章
  const [toolMode, setToolMode] = useState<'brush' | 'sticker'>('brush');
  const [brushColor, setBrushColor] = useState<string>(BRUSH_COLORS[0].hex);
  const [activeSticker, setActiveSticker] = useState<string>(STICKERS[0]);

  const [showGallery, setShowGallery] = useState(false);
  const [justSavedToast, setJustSavedToast] = useState(false);

  const isDrawingRef = useRef(false);
  const currentStrokeRef = useRef<Point[]>([]);

  useEffect(() => {
    sound.speak(oopsSeed.prompt);
  }, []);

  // 绘制底层「意外墨点/歪线/歪积木」+ 用户所有笔触与贴纸
  const redrawCanvas = (actionList: CanvasAction[], seed: BaseOopsSeed) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 温暖绘本纸张底色
    ctx.fillStyle = '#FFFDF7';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // 纸张浅浅暗纹边框
    ctx.strokeStyle = '#EDE4D0';
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, CANVAS_W - 20, CANVAS_H - 20);

    // 绘制随机「不完美底稿」
    const cx = CANVAS_W / 2;
    const cy = CANVAS_H / 2 + 6;

    if (seed.kind === 'splat') {
      ctx.fillStyle = seed.hue;
      ctx.beginPath();
      ctx.arc(cx, cy, 48, 0, Math.PI * 2);
      ctx.fill();
      seed.lobes.forEach((l) => {
        ctx.beginPath();
        ctx.arc(cx + l.dx, cy + l.dy, l.r, 0, Math.PI * 2);
        ctx.fill();
      });
      // 两颗小飞溅墨滴
      ctx.beginPath();
      ctx.arc(cx - 88, cy - 52, 10, 0, Math.PI * 2);
      ctx.arc(cx + 94, cy + 48, 8, 0, Math.PI * 2);
      ctx.fill();
    } else if (seed.kind === 'wobble-line') {
      ctx.strokeStyle = seed.hue;
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(110, 210);
      ctx.bezierCurveTo(210, 70, 320, 270, 430, 130);
      ctx.bezierCurveTo(490, 75, 535, 195, 580, 145);
      ctx.stroke();
    } else {
      // 稳底座 + 歪掉的顶块
      ctx.fillStyle = '#E6B87D';
      ctx.strokeStyle = '#B48349';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(cx - 64, cy + 38, 128, 52, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#9BCAA5';
      ctx.strokeStyle = '#62966E';
      ctx.beginPath();
      ctx.roundRect(cx - 48, cy - 16, 96, 54, 10);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.translate(cx + 14, cy - 42);
      ctx.rotate(0.42);
      ctx.fillStyle = '#E68C80';
      ctx.strokeStyle = '#B55B50';
      ctx.beginPath();
      ctx.roundRect(-42, -24, 84, 46, 10);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 绘制孩子的自由笔触与贴纸
    actionList.forEach((act) => {
      if (act.type === 'stroke') {
        if (act.points.length === 0) return;
        ctx.strokeStyle = act.color;
        ctx.fillStyle = act.color;
        ctx.lineWidth = act.width;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        if (act.points.length === 1) {
          ctx.beginPath();
          ctx.arc(act.points[0].x, act.points[0].y, act.width / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.moveTo(act.points[0].x, act.points[0].y);
          for (let i = 1; i < act.points.length; i++) {
            ctx.lineTo(act.points[i].x, act.points[i].y);
          }
          ctx.stroke();
        }
      } else if (act.type === 'sticker') {
        ctx.font = '46px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(act.emoji, act.x, act.y);
      }
    });
  };

  useEffect(() => {
    redrawCanvas(actions, oopsSeed);
  }, [actions, oopsSeed]);

  const toCanvasCoords = (e: React.PointerEvent<HTMLCanvasElement>): Point => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_H,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const pt = toCanvasCoords(e);

    if (toolMode === 'sticker') {
      sound.playTap();
      setActions((prev) => [...prev, { type: 'sticker', emoji: activeSticker, x: pt.x, y: pt.y }]);
      return;
    }

    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    currentStrokeRef.current = [pt];
    setActions((prev) => [
      ...prev,
      { type: 'stroke', color: brushColor, width: 8, points: [pt] },
    ]);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || toolMode !== 'brush') return;
    const pt = toCanvasCoords(e);
    currentStrokeRef.current.push(pt);
    const updatedPoints = [...currentStrokeRef.current];

    setActions((prev) => {
      if (prev.length === 0) return prev;
      const copy = [...prev];
      const last = copy[copy.length - 1];
      if (last.type === 'stroke') {
        copy[copy.length - 1] = { ...last, points: updatedPoints };
      }
      return copy;
    });
  };

  const handlePointerUp = () => {
    if (isDrawingRef.current) {
      isDrawingRef.current = false;
      currentStrokeRef.current = [];
    }
  };

  const handleNewOops = () => {
    sound.playTap();
    const nextIdx = seedCount + 1;
    setSeedCount(nextIdx);
    const nextSeed = generateRandomOops(nextIdx);
    setOopsSeed(nextSeed);
    setActions([]);
    setJustSavedToast(false);
    sound.speak(nextSeed.prompt);
  };

  const handleUndo = () => {
    if (actions.length === 0) return;
    sound.playTap();
    setActions((prev) => prev.slice(0, -1));
  };

  const handleSaveToGallery = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    sound.playDewdrop();
    const dataUrl = canvas.toDataURL('image/png');
    onSaveArtwork({
      id: `art_${Date.now()}`,
      dataUrl,
      title: `魔法改造画 #${savedArtworks.length + 1}`,
      createdAt: new Date().toLocaleString('zh-CN', {
        month: 'numeric',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    });
    setJustSavedToast(true);
    sound.speak('哇！这幅独一无二的魔法改造画已经挂进森林美术馆啦！奖励你两颗森林露珠！');
  };

  return (
    <div className="screen-container">
      <div className="screen-card" style={{ gap: 14, padding: '20px 22px' }}>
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

          <h1 className="screen-title">🎨 墨点变变变画室</h1>

          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="icon-pill-btn"
              onClick={() => {
                sound.playTap();
                setShowGallery((s) => !s);
              }}
            >
              🖼️ 美术馆 ({savedArtworks.length})
            </button>
          </div>
        </div>

        {showGallery ? (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="voice-prompt-box">
              <span>这里收藏着你把「小意外、错墨点」变成的所有奇妙艺术品！</span>
              <button
                type="button"
                className="icon-pill-btn"
                onClick={() => setShowGallery(false)}
              >
                🖌️ 继续画画
              </button>
            </div>

            {savedArtworks.length === 0 ? (
              <div style={{ margin: 'auto', textAlign: 'center', color: 'var(--forest-muted)' }}>
                <div style={{ fontSize: 54 }}>🖼️✨</div>
                <p style={{ fontSize: 19, fontWeight: 700 }}>
                  美术馆还空着呢，快去在墨水点上画两笔挂进来吧！
                </p>
              </div>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                  gap: 16,
                }}
              >
                {savedArtworks.map((art) => (
                  <div
                    key={art.id}
                    style={{
                      background: '#FFFFFF',
                      border: '3px solid #D6C7A9',
                      borderRadius: 22,
                      padding: 12,
                      boxShadow: '0 5px 0 #C7B693',
                    }}
                  >
                    <img
                      src={art.dataUrl}
                      alt={art.title}
                      style={{ width: '100%', borderRadius: 14, display: 'block' }}
                    />
                    <div
                      style={{
                        marginTop: 8,
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: 15,
                        fontWeight: 700,
                      }}
                    >
                      <span>🌟 {art.title}</span>
                      <span style={{ color: 'var(--forest-muted)' }}>{art.createdAt}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <>
            {/* 工具调色盘与五官贴纸栏 */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 10,
                background: '#FFFFFF',
                border: '2px solid var(--birch-border)',
                borderRadius: 20,
                padding: '10px 14px',
              }}
            >
              {/* 水彩画笔颜色 */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 15, fontWeight: 800 }}>🖌️ 画笔：</span>
                {BRUSH_COLORS.map((c) => {
                  const selected = toolMode === 'brush' && brushColor === c.hex;
                  return (
                    <button
                      key={c.hex}
                      type="button"
                      aria-label={c.name}
                      onClick={() => {
                        sound.playTap();
                        setToolMode('brush');
                        setBrushColor(c.hex);
                      }}
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: '50%',
                        background: c.hex,
                        border: selected ? '4px solid #F0A23A' : '3px solid #FFFFFF',
                        boxShadow: selected
                          ? '0 0 0 3px #25382E'
                          : '0 2px 5px rgba(0,0,0,0.18)',
                        transform: selected ? 'scale(1.12)' : 'scale(1)',
                      }}
                    />
                  );
                })}
              </div>

              {/* 魔法贴纸印章（点选后在画布任意位置点一下即可贴上） */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 15, fontWeight: 800 }}>✨ 贴纸：</span>
                {STICKERS.map((emoji) => {
                  const selected = toolMode === 'sticker' && activeSticker === emoji;
                  return (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => {
                        sound.playTap();
                        setToolMode('sticker');
                        setActiveSticker(emoji);
                      }}
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 12,
                        fontSize: 24,
                        background: selected ? '#FFF2D6' : '#F5F8F5',
                        border: `2.5px solid ${selected ? '#E69D32' : '#D5E4D6'}`,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {emoji}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 核心自由手绘画布 (touch-action: none 保证 iPad 手指顺滑绘画不滚屏) */}
            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <canvas
                ref={canvasRef}
                width={CANVAS_W}
                height={CANVAS_H}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                style={{
                  width: '100%',
                  maxWidth: 680,
                  aspectRatio: '2 / 1',
                  borderRadius: 24,
                  border: '3px solid #C9B99B',
                  boxShadow: '0 7px 0 #DFD3BC',
                  touchAction: 'none',
                  cursor: toolMode === 'sticker' ? 'copy' : 'crosshair',
                  background: '#FFFDF7',
                }}
              />
            </div>

            {/* 底部操作与收藏进美术馆 */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button type="button" className="icon-pill-btn" onClick={handleUndo}>
                  ↩️ 退回上一笔
                </button>
                <button type="button" className="icon-pill-btn" onClick={handleNewOops}>
                  🎲 换一滴新墨点
                </button>
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {!justSavedToast ? (
                  <button
                    type="button"
                    className="toy-btn variant-amber"
                    disabled={actions.length === 0}
                    style={{
                      minHeight: 56,
                      padding: '10px 20px',
                      fontSize: 18,
                      opacity: actions.length === 0 ? 0.55 : 1,
                    }}
                    onClick={handleSaveToGallery}
                  >
                    🖼️ 挂进森林美术馆
                  </button>
                ) : (
                  <button
                    type="button"
                    className="toy-btn variant-green"
                    style={{ minHeight: 56, padding: '10px 22px', fontSize: 18 }}
                    onClick={() => onRewardFinish('canvas', 2)}
                  >
                    💧 已收藏！领 2 颗露珠回树屋
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
