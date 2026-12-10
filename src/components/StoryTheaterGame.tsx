import React, { useEffect, useState } from 'react';
import { sound } from '../utils/soundEngine';

interface StoryTheaterGameProps {
  onBackHome: () => void;
  onRewardFinish: (moduleId: string, dewdrops: number) => void;
}

interface StoryScenario {
  id: string;
  emoji: string;
  title: string;
  hero: string;
  situation: string;
  volcanoChoice: string;
  volcanoOutcome: string;
  magicSteps: [string, string, string];
  magicMantra: string;
  sunnyOutcome: string;
}

const SCENARIOS: StoryScenario[] = [
  {
    id: 'blocks',
    emoji: '🧱',
    title: '松果高塔塌掉了！',
    hero: '小刺猬球球',
    situation:
      '球球花了好多时间搭松果高塔，放最后一块松果时，哗啦一下全塌了！球球脸一下子涨得通红，手攥得紧紧的……',
    volcanoChoice: '把剩下的松果全踢飞，大哭大喊「再也不玩了！」',
    volcanoOutcome:
      '球球用力一踢，松果摔裂了，自己的脚趾头也踢得好疼。看着一地碎片，球球心里更难过了，其实它还是好想搭高塔呀。',
    magicSteps: [
      '🛑 第一步暂停：双手离开松果，抱紧旁边的云朵软垫 5 秒钟',
      '🌼 第二步降温：深深吸一口气，再长长呼气吹走头顶的小火苗',
      '💬 第三步魔法咒语：大声念出弹性咒语！',
    ],
    magicMantra: '塌了也没关系！刚才我已经学会怎么搭底座了，歇一分钟会搭得更稳！',
    sunnyOutcome:
      '球球歇了一会儿，邀请呼呼一起把底座加宽，第二次搭出了更漂亮的双层松果城堡！没有摔坏一个松果！',
  },
  {
    id: 'eraser',
    emoji: '✏️',
    title: '讨厌的橡皮擦！',
    hero: '小刺猬球球',
    situation:
      '写字的时候又写歪了一笔，球球用力拿橡皮擦，结果把本子擦皱了一点！球球气得想把铅笔扔到地上……',
    volcanoChoice: '把铅笔和橡皮摔到地上，趴在桌子上大哭',
    volcanoOutcome:
      '铅笔芯摔断了，还得重新削铅笔，擦皱的本子还在那儿，哭完眼睛酸酸的，休息玩耍的时间反而变少了。',
    magicSteps: [
      '🛑 第一步暂停：先把铅笔轻轻放在笔槽里，站起来甩甩酸酸的小手',
      '🐢 第二步松拳：做一次小乌龟冰块握拳再松开，喝一口温水',
      '💬 第三步魔法咒语：对自己和爸妈说出求助咒语！',
    ],
    magicMantra: '这个字有点难，擦皱一点点也没关系，我歇三十秒再慢慢写一笔！',
    sunnyOutcome:
      '手松开以后，球球轻轻写完了那个字，妈妈还夸球球今天保护好了铅笔和本子，真像个沉稳的一年级大孩子！',
  },
  {
    id: 'boardgame',
    emoji: '🎲',
    title: '差一步就赢的飞行棋',
    hero: '小水獭乐乐',
    situation:
      '乐乐和朋友下飞行棋，眼看只差一步就到终点了，结果朋友掷出 6 点先赢了！乐乐觉得好不甘心，手伸向了棋盘……',
    volcanoChoice: '把棋盘推乱，大喊「不算数！你赖皮！」',
    volcanoOutcome:
      '棋子撒了一地，好朋友吓了一跳，难过地说「下次不敢跟你下棋了」。乐乐一个人坐在那儿觉得好孤单。',
    magicSteps: [
      '🛑 第一步暂停：把手藏到背后或拍拍自己的小肚皮',
      '🌼 第二步降温：慢慢呼出一口长气，告诉自己「想赢是很正常的」',
      '💬 第三步魔法咒语：念出运动员弹性咒语！',
    ],
    magicMantra: '输了一局没关系，我的大脑刚刚又升级了一点点！我们再来一局吧！',
    sunnyOutcome:
      '好朋友开心地帮乐乐摆好棋子说「你刚才差点就赢我啦，再来一局！」两个人又度过了超开心的一下午！',
  },
  {
    id: 'timeup',
    emoji: '⏳',
    title: '还想再玩最后亿分钟！',
    hero: '云朵兽呼呼',
    situation:
      '呼呼正玩玩具玩在兴头上，爸爸走过来说：「约定的时间到啦，该去洗澡咯！」呼呼一下子觉得火气往上冒……',
    volcanoChoice: '抱着玩具打滚大叫「我不去！我就要玩！」',
    volcanoOutcome:
      '越哭闹嗓子越疼，时间全花在发脾气上了，爸爸妈妈也皱起眉头，明天反而不能痛痛快快玩这个玩具了。',
    magicSteps: [
      '🛑 第一步暂停：深呼吸一下，给正在玩的玩具找个「睡觉小车站」停好',
      '👋 第二步告别：摸摸玩具说「你先在这儿等我，明天我再来找你玩」',
      '💬 第三步魔法咒语：用商量句式代替发火！',
    ],
    magicMantra: '好的，我帮玩具摆好姿势说声晚安，马上就去洗澡！',
    sunnyOutcome:
      '玩具稳稳停在专属小车站，爸爸竖起大拇指奖励了呼呼一颗勇敢太阳，睡前还多讲了一个好听的森林故事！',
  },
];

export const StoryTheaterGame: React.FC<StoryTheaterGameProps> = ({
  onBackHome,
  onRewardFinish,
}) => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [viewMode, setViewMode] = useState<'situation' | 'volcano' | 'magic'>('situation');
  const [magicStepProgress, setMagicStepProgress] = useState(0); // 0..3
  const [solvedIds, setSolvedIds] = useState<string[]>([]);

  const story = SCENARIOS[selectedIdx];

  useEffect(() => {
    sound.speak(`${SCENARIOS[0].title}。${SCENARIOS[0].situation}`);
  }, []);

  const selectScenario = (idx: number) => {
    sound.playTap();
    setSelectedIdx(idx);
    setViewMode('situation');
    setMagicStepProgress(0);
    sound.speak(`${SCENARIOS[idx].title}。${SCENARIOS[idx].situation}`);
  };

  const handleTryVolcano = () => {
    sound.playTap();
    setViewMode('volcano');
    sound.speak(`${story.volcanoOutcome} 那我们试试旁边的魔法刹车三步卡，看看会有什么新结局吧！`);
  };

  const handleStartMagic = () => {
    sound.playTap();
    setViewMode('magic');
    setMagicStepProgress(1);
    sound.speak(story.magicSteps[0]);
  };

  const handleAdvanceMagicStep = () => {
    const next = magicStepProgress + 1;
    setMagicStepProgress(next);

    if (next === 2) {
      sound.playBreathChord('exhale');
      sound.speak(story.magicSteps[1]);
    } else if (next === 3) {
      sound.playDewdrop();
      sound.speak(`跟我一起念弹性魔法咒语：${story.magicMantra}`);
    } else if (next >= 4) {
      sound.playDewdrop();
      sound.speak(story.sunnyOutcome);
      if (!solvedIds.includes(story.id)) {
        setSolvedIds((prev) => [...prev, story.id]);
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
          <h1 className="screen-title">📖 森林小剧场：如果是你呢？</h1>
          <div className="pill-badge">🌟 已演练 {solvedIds.length} 个故事</div>
        </div>

        {/* 顶部 4 大高频受挫场景切换卡 */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(195px, 1fr))',
            gap: 10,
          }}
        >
          {SCENARIOS.map((item, idx) => {
            const active = idx === selectedIdx;
            const done = solvedIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectScenario(idx)}
                style={{
                  padding: '12px 14px',
                  borderRadius: 18,
                  background: active ? '#FFF5DE' : '#FFFFFF',
                  border: `2.5px solid ${active ? '#E8A53A' : 'var(--birch-border)'}`,
                  boxShadow: active ? '0 4px 0 #CE8D24' : '0 3px 0 #C8DEC9',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: 16,
                  fontWeight: 800,
                  textAlign: 'left',
                }}
              >
                <span style={{ fontSize: 24 }}>{item.emoji}</span>
                <span style={{ flex: 1 }}>{item.title}</span>
                {done && <span>✅</span>}
              </button>
            );
          })}
        </div>

        {/* 故事主舞台 */}
        <div
          style={{
            flex: 1,
            background: '#FFFFFF',
            border: '2.5px solid var(--birch-border)',
            borderRadius: 28,
            padding: '22px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 18,
          }}
        >
          {/* 故事起因 */}
          <div
            style={{
              background: '#FBF8F1',
              border: '2px solid #E5DAC3',
              borderRadius: 22,
              padding: '16px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 14,
            }}
          >
            <div>
              <div style={{ fontSize: 15, fontWeight: 800, color: '#8C6223', marginBottom: 4 }}>
                {story.emoji} {story.hero}遇到了难题：
              </div>
              <div style={{ fontSize: 19, fontWeight: 600, lineHeight: 1.5 }}>
                {story.situation}
              </div>
            </div>
            <button
              type="button"
              className="replay-voice-btn"
              onClick={() => sound.speak(story.situation)}
            >
              🔊
            </button>
          </div>

          {/* 两种平行选择演示区 */}
          {viewMode === 'situation' && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                gap: 16,
                my: 'auto',
              } as React.CSSProperties}
            >
              <button
                type="button"
                className="toy-btn variant-sos"
                style={{ flexDirection: 'column', alignItems: 'flex-start', padding: '20px' }}
                onClick={handleTryVolcano}
              >
                <span style={{ fontSize: 17, opacity: 0.85 }}>🌋 看看如果火山爆发会怎样：</span>
                <span style={{ fontSize: 20 }}>{story.volcanoChoice}</span>
              </button>

              <button
                type="button"
                className="toy-btn variant-green"
                style={{ flexDirection: 'column', alignItems: 'flex-start', padding: '20px' }}
                onClick={handleStartMagic}
              >
                <span style={{ fontSize: 17, opacity: 0.92 }}>🌿 试试森林魔法刹车三步卡：</span>
                <span style={{ fontSize: 20 }}>先暂停 + 慢呼吸 + 念出弹性咒语！</span>
              </button>
            </div>
          )}

          {/* 火山结局温和观察（无批评，引导对比） */}
          {viewMode === 'volcano' && (
            <div
              style={{
                background: '#FFF3F0',
                border: '2.5px solid #E7A199',
                borderRadius: 24,
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
              }}
            >
              <div style={{ fontSize: 20, fontWeight: 800, color: '#8A2D23' }}>
                🌋 火山爆发之后……
              </div>
              <p style={{ margin: 0, fontSize: 19, lineHeight: 1.55 }}>{story.volcanoOutcome}</p>
              <div>
                <button type="button" className="toy-btn variant-green" onClick={handleStartMagic}>
                  🌿 时光倒流！换成「魔法刹车三步卡」试试看
                </button>
              </div>
            </div>
          )}

          {/* 魔法刹车三步互动演练 */}
          {viewMode === 'magic' && (
            <div
              style={{
                background: '#EEF9F2',
                border: '2.5px solid #8CCAA6',
                borderRadius: 24,
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
              }}
            >
              {magicStepProgress <= 3 ? (
                <>
                  <div style={{ fontSize: 19, fontWeight: 800, color: '#2B6E4A' }}>
                    {story.magicSteps[magicStepProgress - 1]}
                  </div>

                  {magicStepProgress === 3 && (
                    <div
                      style={{
                        background: '#FFFFFF',
                        border: '2.5px solid #75BC93',
                        borderRadius: 20,
                        padding: '16px 18px',
                        fontSize: 21,
                        fontWeight: 800,
                        color: '#23593C',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 12,
                      }}
                    >
                      <span>“{story.magicMantra}”</span>
                      <button
                        type="button"
                        className="replay-voice-btn"
                        onClick={() => sound.speak(story.magicMantra)}
                      >
                        🔊
                      </button>
                    </div>
                  )}

                  <div>
                    <button
                      type="button"
                      className="toy-btn variant-green"
                      onClick={handleAdvanceMagicStep}
                    >
                      {magicStepProgress === 1 && '✋ 好，身体暂停好啦，下一步'}
                      {magicStepProgress === 2 && '🌬️ 呼——吹走小火苗啦，下一步'}
                      {magicStepProgress === 3 && '✨ 我念完咒语啦，看看新结局！'}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div style={{ fontSize: 21, fontWeight: 800, color: '#286E48' }}>
                    🌤️ 太棒啦！看看用出魔法后的新结局：
                  </div>
                  <p style={{ margin: 0, fontSize: 19, lineHeight: 1.55 }}>{story.sunnyOutcome}</p>
                  <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                    {selectedIdx < SCENARIOS.length - 1 && (
                      <button
                        type="button"
                        className="toy-btn variant-amber"
                        onClick={() => selectScenario(selectedIdx + 1)}
                      >
                        📖 再看下一个小故事
                      </button>
                    )}
                    <button
                      type="button"
                      className="toy-btn variant-green"
                      onClick={() => {
                        sound.playDewdrop();
                        onRewardFinish('stories', 2);
                      }}
                    >
                      💧 领取 2 颗森林露珠回树屋
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
