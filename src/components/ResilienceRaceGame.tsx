import React, { useEffect, useRef, useState } from 'react';
import { sound } from '../utils/soundEngine';

interface ResilienceRaceGameProps {
  onBackHome: () => void;
  onEarnShield: (amount?: number) => void;
  onRewardFinish: (moduleId: string, dewdrops: number) => void;
}

const TOTAL_STEPS = 10;

// 蜿蜒溪流荷叶棋盘的 11 个坐标点 (0..10)
const BOARD_NODES = [
  { step: 0, x: 10, y: 74, label: '起点', icon: '🏡' },
  { step: 1, x: 24, y: 78, label: '1', icon: '🍀' },
  { step: 2, x: 38, y: 70, label: '2', icon: '🪨' },
  { step: 3, x: 48, y: 50, label: '青苔石', icon: '🌿' },
  { step: 4, x: 34, y: 30, label: '4', icon: '🌼' },
  { step: 5, x: 50, y: 20, label: '顺水叶', icon: '🍃' },
  { step: 6, x: 66, y: 30, label: '6', icon: '🍄' },
  { step: 7, x: 58, y: 54, label: '旋涡湾', icon: '💧' },
  { step: 8, x: 72, y: 74, label: '8', icon: '🌸' },
  { step: 9, x: 84, y: 56, label: '9', icon: '⭐' },
  { step: 10, x: 89, y: 26, label: '松果岛', icon: '🏆' },
];

type ShieldEvent = {
  reasonTitle: string;
  voicePrompt: string;
  bonusAction: 'spring' | 'cheer';
};

export const ResilienceRaceGame: React.FC<ResilienceRaceGameProps> = ({
  onBackHome,
  onEarnShield,
  onRewardFinish,
}) => {
  // 切换模式：'comeback' (经历落后稳住心态反超) 或 'close-second' (差一步惜败练习大度击掌)
  const [matchRound, setMatchRound] = useState<1 | 2>(1);
  const [playerPos, setPlayerPos] = useState(0);
  const [otterPos, setOtterPos] = useState(0);
  const [diceFace, setDiceFace] = useState<number>(1);
  const [rolling, setRolling] = useState(false);
  const [turnCount, setTurnCount] = useState(0);
  const [statusLog, setStatusLog] = useState(
    '点一下木头骰子出发吧！记住：落后时稳住心态按下暂停护盾，才能拿黄金稳稳勋章哟！'
  );

  // 黄色火苗时间冻结护盾弹窗
  const [shieldEvent, setShieldEvent] = useState<ShieldEvent | null>(null);
  const [holdingShield, setHoldingShield] = useState(false);
  const [shieldCharge, setShieldCharge] = useState(0);
  const [shieldsEarned, setShieldsEarned] = useState(0);
  const holdIntervalRef = useRef<number | null>(null);

  // 赛局结束状态
  const [raceResult, setRaceResult] = useState<'none' | 'player-win' | 'otter-win'>('none');
  const [highFived, setHighFived] = useState(false);

  useEffect(() => {
    sound.speak(
      '欢迎来到小水獭松果飞行棋！在这场比赛里，赢棋不是最重要的，遇到滑倒或者被反超时，能按住深呼吸护盾稳住心情，就能赢得最稀有的黄金稳稳勋章！点骰子开始吧！'
    );
    return () => {
      if (holdIntervalRef.current) window.clearInterval(holdIntervalRef.current);
    };
  }, []);

  const resetForRound2 = () => {
    sound.playTap();
    setMatchRound(2);
    setPlayerPos(0);
    setOtterPos(0);
    setTurnCount(0);
    setRaceResult('none');
    setHighFived(false);
    const msg = '第二局挑战开始！这一局小水獭乐乐运气超好，看看就算落后我们能不能保持大玩家风度！';
    setStatusLog(msg);
    sound.speak(msg);
  };

  const handleRollDice = () => {
    if (rolling || shieldEvent || raceResult !== 'none') return;
    setRolling(true);
    sound.playTap();

    const nextTurn = turnCount + 1;
    setTurnCount(nextTurn);

    // 精心编排的微挫折节奏：保证每局都有真实的「滑倒/被反超」安全受挫演练点
    let pRoll = Math.floor(Math.random() * 2) + 2; // 2 or 3
    if (nextTurn === 2) pRoll = 1; // 第2回合故意慢一点制造微挫折契机
    if (matchRound === 2 && nextTurn >= 3) pRoll = 2;

    setTimeout(() => {
      setDiceFace(pRoll);
      setRolling(false);
      sound.playDewdrop();

      let nextP = Math.min(TOTAL_STEPS, playerPos + pRoll);

      // 微挫折触发点 1：第2回合踩到青苔石轻微后滑1步，立刻启动黄色火苗时间冻结！
      if (nextTurn === 2 && nextP >= 3 && nextP < TOTAL_STEPS) {
        const slippedPos = Math.max(1, nextP - 1);
        setPlayerPos(slippedPos);
        const evt: ShieldEvent = {
          reasonTitle: '⚡ 哎呀！踩到滑溜溜的青苔石退后了 1 步！',
          voicePrompt:
            '哎呀，踩到青苔滑退了一步！心里是不是有点急？别拍桌子，快按住黄金暂停护盾做一次深呼吸，把青苔变成弹簧荷叶吧！',
          bonusAction: 'spring',
        };
        setShieldEvent(evt);
        setStatusLog(evt.reasonTitle);
        sound.speak(evt.voicePrompt);
        return;
      }

      setPlayerPos(nextP);

      if (nextP >= TOTAL_STEPS) {
        setRaceResult('player-win');
        const winMsg = '耶！呼呼和你顺利抵达松果岛终点啦！稳扎稳打真开心！';
        setStatusLog(winMsg);
        sound.speak(winMsg);
        return;
      }

      // 小水獭乐乐行动
      setTimeout(() => {
        let oRoll = Math.floor(Math.random() * 2) + 2;
        if (matchRound === 2 && nextTurn >= 3) {
          // 第二局专项练习「差一步惜败也能风度击掌」
          oRoll = Math.max(3, TOTAL_STEPS - otterPos);
        } else if (nextTurn === 3 && otterPos <= nextP) {
          // 第一局第3回合小水獭顺水反超1步，触发第二次抗挫护盾练习
          oRoll = nextP - otterPos + 1;
        } else if (matchRound === 1 && otterPos + oRoll >= TOTAL_STEPS) {
          oRoll = Math.max(1, TOTAL_STEPS - otterPos - 1);
        }

        const nextO = Math.min(TOTAL_STEPS, otterPos + oRoll);
        setOtterPos(nextO);
        sound.playTap();

        if (nextO >= TOTAL_STEPS) {
          setRaceResult('otter-win');
          const closeLossMsg =
            '哇，小水獭乐乐刚刚好快一步到终点啦！虽然差一点点没赢，快试试用大玩家击掌魔法祝贺它吧！';
          setStatusLog(closeLossMsg);
          sound.speak(closeLossMsg);
          return;
        }

        if (nextTurn === 3 && nextO > nextP) {
          const evt: ShieldEvent = {
            reasonTitle: `⚡ 小水獭乘着顺水荷叶反超到第 ${nextO} 格啦！`,
            voicePrompt:
              '小水獭乐乐暂时领先啦！想赢是很正常的，快按住黄金暂停护盾稳住心态，你的大脑马上就要升级咯！',
            bonusAction: 'cheer',
          };
          setShieldEvent(evt);
          setStatusLog(evt.reasonTitle);
          sound.speak(evt.voicePrompt);
        } else {
          setStatusLog(`你掷出了 ${pRoll} 点前进，小水獭乐乐也往前游了 ${oRoll} 格！轮到你掷骰子咯。`);
        }
      }, 650);
    }, 420);
  };

  // 按住深呼吸暂停护盾
  const startHoldShield = () => {
    if (!shieldEvent) return;
    setHoldingShield(true);
    setShieldCharge(15);
    sound.playBreathChord('inhale');

    if (holdIntervalRef.current) window.clearInterval(holdIntervalRef.current);
    holdIntervalRef.current = window.setInterval(() => {
      setShieldCharge((prev) => {
        if (prev >= 100) {
          if (holdIntervalRef.current) window.clearInterval(holdIntervalRef.current);
          return 100;
        }
        return prev + 8;
      });
    }, 130);
  };

  const releaseHoldShield = () => {
    if (!holdingShield || !shieldEvent) return;
    if (holdIntervalRef.current) window.clearInterval(holdIntervalRef.current);
    setHoldingShield(false);

    // 无挫败宽容判定：按住超过 40% 即成功激活护盾并实时发放稳稳勋章
    if (shieldCharge >= 40) {
      sound.playDewdrop();
      setShieldsEarned((s) => s + 1);
      onEarnShield(1);
      setShieldCharge(0);

      if (shieldEvent.bonusAction === 'spring') {
        setPlayerPos((p) => Math.min(TOTAL_STEPS - 1, p + 2));
        const msg =
          '🏅 成功稳住心态！获得 1 枚黄金稳稳勋章，青苔石变成了彩虹弹簧荷叶，帮你向前弹跳了 2 格！';
        setStatusLog(msg);
        sound.speak(msg);
      } else {
        const msg =
          '🏅 太沉稳啦！落后也没有急躁，再获 1 枚黄金稳稳勋章！继续掷骰子追上去吧！';
        setStatusLog(msg);
        sound.speak(msg);
      }
      setShieldEvent(null);
    } else {
      setShieldCharge(0);
      sound.speak('按住金色护盾稍微久一点点，跟着光圈慢慢吸一口气哟！');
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
          <h1 className="screen-title">🎲 小水獭飞行棋（第 {matchRound} 局）</h1>
          <div className="pill-badge">🏅 稳稳勋章：{shieldsEarned}</div>
        </div>

        <div className="voice-prompt-box">
          <span>{statusLog}</span>
          <button
            type="button"
            className="replay-voice-btn"
            onClick={() => sound.speak(statusLog)}
          >
            🔊
          </button>
        </div>

        {/* 森林溪流荷叶棋盘 */}
        <div
          style={{
            flex: 1,
            minHeight: 300,
            borderRadius: 30,
            background: 'linear-gradient(180deg, #E2F3F7 0%, #EAF7EC 100%)',
            border: '3px solid #A8D4C9',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* 荷叶连线轨迹 SVG */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
          >
            <polyline
              fill="none"
              stroke="#8BC4B9"
              strokeWidth="1.4"
              strokeDasharray="2.5 2.5"
              points={BOARD_NODES.map((n) => `${n.x},${n.y}`).join(' ')}
            />
          </svg>

          {/* 棋盘格节点 */}
          {BOARD_NODES.map((node) => {
            const hasPlayer = playerPos === node.step;
            const hasOtter = otterPos === node.step;
            return (
              <div
                key={node.step}
                style={{
                  position: 'absolute',
                  left: `${node.x}%`,
                  top: `${node.y}%`,
                  transform: 'translate(-50%, -50%)',
                  width: node.step === TOTAL_STEPS ? 78 : 64,
                  height: node.step === TOTAL_STEPS ? 78 : 64,
                  borderRadius: '50%',
                  background:
                    node.step === TOTAL_STEPS
                      ? '#FFF3C4'
                      : hasPlayer || hasOtter
                      ? '#FFFFFF'
                      : '#F4FBF7',
                  border: `3px solid ${
                    node.step === TOTAL_STEPS
                      ? '#E5AA38'
                      : hasPlayer
                      ? '#4E9F76'
                      : '#9DCAB2'
                  }`,
                  boxShadow: '0 4px 0 rgba(57, 125, 90, 0.22)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 13,
                  fontWeight: 800,
                }}
              >
                <span style={{ fontSize: 20 }}>{node.icon}</span>
                <span>{node.label}</span>

                {/* 玩家呼呼棋子与小水獭棋子 */}
                {(hasPlayer || hasOtter) && (
                  <div
                    style={{
                      position: 'absolute',
                      top: -22,
                      display: 'flex',
                      gap: 2,
                      background: '#FFFDF6',
                      padding: '2px 7px',
                      borderRadius: 999,
                      border: '2px solid #59A880',
                      fontSize: 18,
                      boxShadow: '0 3px 6px rgba(0,0,0,0.12)',
                    }}
                  >
                    {hasPlayer && <span title="你和呼呼">☁️</span>}
                    {hasOtter && <span title="小水獭乐乐">🦦</span>}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* 底部掷骰子与赛后互动栏 */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 14,
          }}
        >
          <div style={{ display: 'flex', gap: 14, alignItems: 'center', fontSize: 17, fontWeight: 700 }}>
            <span className="pill-badge">☁️ 你和呼呼：第 {playerPos}/10 格</span>
            <span className="pill-badge">🦦 小水獭乐乐：第 {otterPos}/10 格</span>
          </div>

          {raceResult === 'none' && (
            <button
              type="button"
              className="toy-btn variant-amber"
              disabled={rolling}
              onClick={handleRollDice}
              style={{ minWidth: 220, justifyContent: 'center', fontSize: 22 }}
            >
              <span style={{ fontSize: 28 }}>🎲</span>
              <span>{rolling ? '骰子咕噜噜…' : `点我掷骰子（上次 ${diceFace}）`}</span>
            </button>
          )}

          {raceResult === 'player-win' && (
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {matchRound === 1 && (
                <button type="button" className="toy-btn variant-amber" onClick={resetForRound2}>
                  🦦 挑战第 2 局（高手风度赛）
                </button>
              )}
              <button
                type="button"
                className="toy-btn variant-green"
                onClick={() => {
                  sound.playDewdrop();
                  onRewardFinish('race', 2);
                }}
              >
                💧 带着勋章和 2 颗露珠回树屋
              </button>
            </div>
          )}

          {raceResult === 'otter-win' && (
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {!highFived ? (
                <button
                  type="button"
                  className="toy-btn variant-amber"
                  onClick={() => {
                    sound.playDewdrop();
                    setHighFived(true);
                    setShieldsEarned((s) => s + 2);
                    onEarnShield(2);
                    const msg =
                      '啪！你跟小水獭击掌说：「恭喜你赢啦，我的大脑又升级了一点点！」恭喜获得最高荣誉【真正大玩家金勋章】！';
                    setStatusLog(msg);
                    sound.speak(msg);
                  }}
                >
                  🐾 不掀棋盘！和乐乐击掌祝贺（赢双倍金勋章）
                </button>
              ) : (
                <button
                  type="button"
                  className="toy-btn variant-green"
                  onClick={() => {
                    sound.playDewdrop();
                    onRewardFinish('race', 3);
                  }}
                >
                  🏆 领取 3 颗露珠与大玩家金勋章回树屋
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ⚡ 黄色火苗时间冻结 —— 深呼吸暂停护盾实战弹窗 */}
      {shieldEvent && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div
            className="modal-sheet"
            style={{
              background: '#FFFDF5',
              borderColor: '#E9AD40',
              maxWidth: 540,
            }}
          >
            <div style={{ fontSize: 58 }}>{holdingShield ? '🛡️✨' : '⚡🛡️'}</div>
            <h2 style={{ margin: 0, fontSize: 24, color: '#7D4B06' }}>
              {shieldEvent.reasonTitle}
            </h2>
            <p style={{ margin: 0, fontSize: 18, lineHeight: 1.5 }}>
              小火苗冒出来啦！现在<strong>不乱拍屏幕、不放弃</strong>，按住下面的金色护盾深呼吸 2 秒钟，就能赢取<strong>黄金稳稳勋章</strong>！
            </p>

            {/* 蓄力呼吸环 */}
            <div
              style={{
                width: '100%',
                height: 18,
                borderRadius: 999,
                background: '#EFE7D4',
                overflow: 'hidden',
                border: '2px solid #DEC692',
              }}
            >
              <div
                style={{
                  width: `${shieldCharge}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #F4B63F 0%, #59B380 100%)',
                  transition: 'width 0.12s linear',
                }}
              />
            </div>

            <button
              type="button"
              className="toy-btn variant-green"
              style={{ width: '100%', minHeight: 72, fontSize: 22 }}
              onPointerDown={startHoldShield}
              onPointerUp={releaseHoldShield}
              onPointerLeave={releaseHoldShield}
              onPointerCancel={releaseHoldShield}
            >
              {holdingShield
                ? `🌬️ 慢慢吸气稳住…… ${Math.min(100, shieldCharge)}%`
                : '🛡️ 按住我开启「暂停深呼吸护盾」'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
