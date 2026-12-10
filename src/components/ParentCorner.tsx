import React, { useMemo, useState } from 'react';
import {
  BraverySun,
  GameProgress,
  PARENT_BRAVERY_TEMPLATES,
  WeatherZone,
} from '../utils/storage';
import { sound } from '../utils/soundEngine';

interface ParentCornerProps {
  progress: GameProgress;
  onSendBraverySun: (sun: BraverySun) => void;
  onBackHome: () => void;
}

const ZONE_LABELS: Record<WeatherZone, string> = {
  red: '🌋 红色火山（生气想摔东西）',
  yellow: '⚡ 黄色火苗（着急受挫）',
  blue: '🌧️ 蓝色小雨（委屈想哭）',
  green: '🌿 绿色微风（想静一静）',
};

export const ParentCorner: React.FC<ParentCornerProps> = ({
  progress,
  onSendBraverySun,
  onBackHome,
}) => {
  // 简单乘法家长锁，防止一二年级小朋友误触自己刷太阳
  const challenge = useMemo(() => {
    const a = 6 + Math.floor(Math.random() * 4); // 6..9
    const b = 7 + Math.floor(Math.random() * 3); // 7..9
    const correct = a * b;
    const options = Array.from(
      new Set([correct, correct + a, correct - b, correct + 4])
    ).sort((x, y) => x - y);
    return { a, b, correct, options };
  }, []);

  const [unlocked, setUnlocked] = useState(false);
  const [wrongHint, setWrongHint] = useState(false);
  const [customPraise, setCustomPraise] = useState('');
  const [justSentTitle, setJustSentTitle] = useState<string | null>(null);

  const handleSendTemplate = (title: string, praiseVoice: string) => {
    sound.playDewdrop();
    onSendBraverySun({
      id: `sun_${Date.now()}`,
      title,
      praiseVoice,
      createdAt: new Date().toLocaleString('zh-CN', {
        month: 'numeric',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    });
    setJustSentTitle(title);
    setTimeout(() => setJustSentTitle(null), 3000);
  };

  const handleSendCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customPraise.trim();
    if (!trimmed) return;
    handleSendTemplate(
      trimmed,
      `爸爸妈妈悄悄告诉呼呼：${trimmed}！呼呼把最亮的一颗勇敢太阳送给你！`
    );
    setCustomPraise('');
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
              onBackHome();
            }}
          >
            🏡 返回孩子主界面
          </button>
          <h1 className="screen-title">🔒 家长悄悄话协同角</h1>
          <div className="pill-badge">纯本地隐私存储</div>
        </div>

        {!unlocked ? (
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 18,
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: 48 }}>🔐</div>
            <h2 style={{ margin: 0, fontSize: 23 }}>
              请爸爸妈妈回答一道乘法口诀进入（防小朋友误触）：
            </h2>
            <div
              style={{
                fontSize: 34,
                fontWeight: 800,
                background: '#FFFFFF',
                padding: '14px 32px',
                borderRadius: 22,
                border: '2.5px solid var(--birch-border)',
              }}
            >
              {challenge.a} × {challenge.b} = ?
            </div>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center' }}>
              {challenge.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  className="toy-btn"
                  style={{ minWidth: 88, justifyContent: 'center', fontSize: 24 }}
                  onClick={() => {
                    if (opt === challenge.correct) {
                      sound.playTap();
                      setUnlocked(true);
                    } else {
                      setWrongHint(true);
                    }
                  }}
                >
                  {opt}
                </button>
              ))}
            </div>
            {wrongHint && (
              <div style={{ color: '#B5443A', fontWeight: 700 }}>
                答案不对哟，请爸爸妈妈来点按吧。
              </div>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, overflowY: 'auto' }}>
            {/* 模块一：现实生活迁移 —— 投递勇敢太阳 */}
            <section
              style={{
                background: '#FFFBF0',
                border: '2.5px solid #EBC66E',
                borderRadius: 26,
                padding: '20px',
              }}
            >
              <h2 style={{ margin: '0 0 6px', fontSize: 21, color: '#704906' }}>
                ☀️ 投递「现实勇敢太阳」（把游戏技能迁移回现实生活）
              </h2>
              <p style={{ margin: '0 0 14px', fontSize: 15, color: '#6E5B3B', lineHeight: 1.5 }}>
                当孩子在现实生活中出现哪怕一丁点进步（例如想摔东西但忍住了、输了比赛比上次快一点平复），请悄悄点一下对应按钮。孩子下次回到树屋首页，呼呼会送出神秘太阳果并语音读出这份表扬！
              </p>

              {justSentTitle && (
                <div
                  style={{
                    background: '#DCF4E5',
                    border: '2px solid #67B887',
                    padding: '10px 16px',
                    borderRadius: 16,
                    fontWeight: 700,
                    color: '#215E3B',
                    marginBottom: 14,
                  }}
                >
                  ✅ 已投递太阳果：「{justSentTitle}」！回到树屋首页即可让孩子开启惊喜。
                </div>
              )}

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                  gap: 10,
                  marginBottom: 14,
                }}
              >
                {PARENT_BRAVERY_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.key}
                    type="button"
                    className="toy-btn variant-amber"
                    style={{ minHeight: 54, padding: '12px 16px', fontSize: 16 }}
                    onClick={() => handleSendTemplate(tpl.title, tpl.praiseVoice)}
                  >
                    <span>☀️</span>
                    <span>{tpl.title}</span>
                  </button>
                ))}
              </div>

              {/* 自定义具体表扬事件 */}
              <form
                onSubmit={handleSendCustom}
                style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}
              >
                <input
                  type="text"
                  value={customPraise}
                  onChange={(e) => setCustomPraise(e.target.value)}
                  placeholder="也可输入今天具体的进步，如：今天拼乐高塌了没有发脾气，自己重新拼好了"
                  style={{
                    flex: 1,
                    minWidth: 240,
                    padding: '12px 16px',
                    borderRadius: 16,
                    border: '2px solid #DEC078',
                    fontSize: 16,
                    fontFamily: 'inherit',
                    userSelect: 'text',
                    WebkitUserSelect: 'text',
                  }}
                />
                <button
                  type="submit"
                  className="toy-btn variant-green"
                  style={{ minHeight: 50, padding: '10px 20px', fontSize: 16 }}
                >
                  🎁 发送专属太阳果
                </button>
              </form>
            </section>

            {/* 模块二：孩子近期的急救屋使用记录与沟通贴士 */}
            <section
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: 16,
              }}
            >
              <div
                style={{
                  background: '#FFFFFF',
                  border: '2px solid var(--birch-border)',
                  borderRadius: 24,
                  padding: '18px',
                }}
              >
                <h3 style={{ margin: '0 0 10px', fontSize: 19 }}>
                  📊 近期「呼呼急救屋」心情记录
                </h3>
                {progress.sosRecords.length === 0 ? (
                  <p style={{ margin: 0, fontSize: 15, color: 'var(--forest-muted)' }}>
                    暂无急救屋使用记录。平时可以先陪孩子一起点进去体验一遍流程，这样真正上头时孩子才知道怎么用。
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {progress.sosRecords.slice(0, 6).map((rec) => (
                      <div
                        key={rec.id}
                        style={{
                          padding: '10px 12px',
                          borderRadius: 14,
                          background: '#F6FAF7',
                          fontSize: 15,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 3,
                        }}
                      >
                        <div style={{ fontWeight: 700 }}>
                          {ZONE_LABELS[rec.initialZone]} ·{' '}
                          <span style={{ fontWeight: 500, color: 'var(--forest-muted)' }}>
                            {rec.timestamp}
                          </span>
                        </div>
                        {rec.bridgeCardTitle && (
                          <div style={{ color: '#397354', fontWeight: 600 }}>
                            选了心声卡：【{rec.bridgeCardTitle}】
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div
                style={{
                  background: '#F3F9F5',
                  border: '2px solid #B7D9C4',
                  borderRadius: 24,
                  padding: '18px',
                }}
              >
                <h3 style={{ margin: '0 0 10px', fontSize: 19 }}>
                  💡 针对「受挫易爆发」孩子的家庭配合小锦囊
                </h3>
                <ul
                  style={{
                    margin: 0,
                    paddingLeft: 20,
                    fontSize: 15,
                    lineHeight: 1.6,
                    color: 'var(--forest-ink)',
                  }}
                >
                  <li>
                    <strong>爆发期少说话</strong>：当孩子已经进入「红色火山区」，大脑听不进道理。只需温和递上急救屋或说一句「我看到你现在很生气，呼呼在等你按暂停」。
                  </li>
                  <li>
                    <strong>捕捉黄色小火苗</strong>：看到孩子擦橡皮开始用力、皱眉时，提前用游戏暗号提醒：「咦？是不是黄色小火苗来啦？要不要先做一次小乌龟冰块松拳？」
                  </li>
                  <li>
                    <strong>接住和好修复卡</strong>：孩子摔东西后往往羞愧难当，若孩子递出「和好修复卡」，先给拥抱接纳情绪，等完全平静后再一起收拾现场。
                  </li>
                </ul>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};
