import React, { useEffect, useRef, useState } from 'react';
import { sound } from '../utils/soundEngine';
import { HuhuCharacter } from './HuhuCharacter';

interface BedtimeRitualProps {
  onBackHome: () => void;
  onCompleteSleep: () => void;
}

export const BedtimeRitual: React.FC<BedtimeRitualProps> = ({
  onBackHome,
  onCompleteSleep,
}) => {
  // 被子拖动进度 0..100 (拉到 >=72 自动吸附盖好)
  const [quiltProgress, setQuiltProgress] = useState(0);
  const [quiltCovered, setQuiltCovered] = useState(false);
  const [lampTurnedOff, setLampTurnedOff] = useState(false);

  const draggingRef = useRef(false);
  const startYRef = useRef(0);
  const startProgressRef = useRef(0);

  useEffect(() => {
    sound.speak(
      '哈欠——呼呼眼皮打架啦。请用手指按住下面的蓝色云朵被角，往上拉到呼呼下巴帮它盖好被子，再关掉蘑菇小夜灯吧。'
    );
  }, []);

  const finishCoverQuilt = () => {
    setQuiltProgress(100);
    setQuiltCovered(true);
    sound.playDewdrop();
    sound.speak('小被子拉上来盖好啦，好暖和呀！现在轻轻点一下旁边的蘑菇小夜灯，跟呼呼说晚安吧。');
  };

  const handleQuiltPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (quiltCovered) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    startYRef.current = e.clientY;
    startProgressRef.current = quiltProgress;
    sound.playTap();
  };

  const handleQuiltPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || quiltCovered) return;
    const deltaUp = startYRef.current - e.clientY; // 向上滑动为正
    const next = Math.max(0, Math.min(100, startProgressRef.current + (deltaUp / 120) * 100));
    setQuiltProgress(next);
    if (next >= 72) {
      draggingRef.current = false;
      finishCoverQuilt();
    }
  };

  const handleQuiltPointerUp = () => {
    if (!draggingRef.current || quiltCovered) return;
    draggingRef.current = false;
    // 如果小朋友只是轻点了一下被子，也贴心地往上拉一半，点两下也能盖好（零挫败）
    if (quiltProgress < 72) {
      const nudged = quiltProgress + 52;
      if (nudged >= 72) {
        finishCoverQuilt();
      } else {
        setQuiltProgress(nudged);
      }
    }
  };

  const handleTurnOffLamp = () => {
    if (!quiltCovered || lampTurnedOff) return;
    setLampTurnedOff(true);
    sound.playLullaby();
    sound.speak(
      '晚安呼呼……谢谢小朋友今天亲手帮我盖好被子。现在我们也可以轻轻放下平板，去喝口水、让眼睛休息一下啦！'
    );
  };

  return (
    <div className="screen-container">
      <div
        className="screen-card"
        style={{
          background: lampTurnedOff ? '#213342' : '#F4F1E8',
          borderColor: lampTurnedOff ? '#395266' : '#D5CEBC',
          color: lampTurnedOff ? '#EEF5FA' : 'var(--forest-ink)',
          transition: 'all 0.8s ease',
        }}
      >
        <div className="screen-header-row">
          <button
            type="button"
            className="icon-pill-btn"
            onClick={() => {
              sound.playTap();
              sound.stopSpeech();
              if (lampTurnedOff) {
                onCompleteSleep();
              } else {
                onBackHome();
              }
            }}
          >
            🏡 回森林树屋
          </button>
          <h1 className="screen-title">🌙 哄呼呼午睡小仪式</h1>
          <div style={{ width: 110 }} />
        </div>

        <div
          className="voice-prompt-box"
          style={
            lampTurnedOff
              ? { background: '#192936', borderColor: '#395266', color: '#EAF2F8' }
              : undefined
          }
        >
          <span>
            {!quiltCovered &&
              '第一步：按住呼呼脚边的蓝色云朵小被子，用手指往上拉，帮呼呼盖好肚皮！'}
            {quiltCovered &&
              !lampTurnedOff &&
              '第二步：点一下亮着的「蘑菇小夜灯」，听八音盒晚安曲。'}
            {lampTurnedOff &&
              '呼呼已经香香地睡着啦！你今天超级棒，现在可以安心把平板合上休息咯 🌟'}
          </span>
        </div>

        {/* 呼呼木质小睡床（支持真实手指往上拉被子） */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 22,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 32,
              flexWrap: 'wrap',
              justifyContent: 'center',
            }}
          >
            {/* 小睡床框 + 可往上拉动的云朵小棉被 */}
            <div
              style={{
                width: 280,
                height: 270,
                borderRadius: 34,
                background: lampTurnedOff ? '#2B4052' : '#FDFBF4',
                border: `4px solid ${lampTurnedOff ? '#456075' : '#D9C39E'}`,
                position: 'relative',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 0 rgba(0,0,0,0.08)',
              }}
            >
              <div style={{ transform: 'translateY(-14px)' }}>
                <HuhuCharacter
                  mood={quiltCovered ? 'sleep' : 'yawn'}
                  size={215}
                  interactive={false}
                />
              </div>

              {/* 可拖拽的松软云朵棉被层 */}
              <div
                onPointerDown={handleQuiltPointerDown}
                onPointerMove={handleQuiltPointerMove}
                onPointerUp={handleQuiltPointerUp}
                onPointerCancel={handleQuiltPointerUp}
                role="slider"
                aria-label="往上拉动云朵棉被"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(quiltProgress)}
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  bottom: 0,
                  height: `${30 + (quiltProgress / 100) * 32}%`,
                  background: 'linear-gradient(180deg, #B8D9F2 0%, #8CBBE0 100%)',
                  borderTop: '5px solid #FFFFFF',
                  borderRadius: '26px 26px 0 0',
                  touchAction: 'none',
                  cursor: quiltCovered ? 'default' : 'grab',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'flex-start',
                  paddingTop: 10,
                  boxShadow: '0 -4px 12px rgba(45, 78, 104, 0.14)',
                  transition: draggingRef.current ? 'none' : 'height 0.3s ease',
                }}
              >
                <div
                  style={{
                    padding: '4px 14px',
                    borderRadius: 999,
                    background: 'rgba(255,255,255,0.85)',
                    color: '#234B6B',
                    fontSize: 14,
                    fontWeight: 800,
                  }}
                >
                  {quiltCovered ? '☁️ 已盖得暖暖的' : '⬆️ 按住被子往上拉'}
                </div>
              </div>
            </div>

            {/* 蘑菇小夜灯 */}
            <button
              type="button"
              disabled={!quiltCovered || lampTurnedOff}
              onClick={handleTurnOffLamp}
              style={{
                width: 126,
                height: 126,
                borderRadius: '50%',
                background: lampTurnedOff
                  ? '#2B4052'
                  : quiltCovered
                  ? 'radial-gradient(circle, #FFF5C0 0%, #F7C95C 100%)'
                  : '#EAE5D7',
                border: `3px solid ${lampTurnedOff ? '#456075' : '#E2AD3B'}`,
                boxShadow:
                  quiltCovered && !lampTurnedOff
                    ? '0 0 28px rgba(247, 201, 92, 0.7)'
                    : 'none',
                fontSize: 48,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.5s ease',
                opacity: !quiltCovered ? 0.55 : 1,
              }}
            >
              <span>{lampTurnedOff ? '🌙' : '🍄'}</span>
              <span style={{ fontSize: 14, fontWeight: 800, marginTop: 4 }}>
                {lampTurnedOff ? '已关灯' : '点我关夜灯'}
              </span>
            </button>
          </div>

          {lampTurnedOff && (
            <button
              type="button"
              className="toy-btn variant-green"
              onClick={onCompleteSleep}
            >
              🌟 晚安呼呼，下次再见！（完成休息）
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
