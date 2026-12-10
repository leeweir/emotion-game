import React, { useState } from 'react';
import { WeatherZone } from '../utils/storage';

export type HuhuMood = WeatherZone | 'yawn' | 'sleep';

interface HuhuCharacterProps {
  mood: HuhuMood;
  size?: number;
  breathScale?: number;
  onPat?: () => void;
  interactive?: boolean;
}

const MOOD_COLORS: Record<
  HuhuMood,
  { body: string; shadow: string; stroke: string; cheek: string }
> = {
  green: {
    body: '#FFFDF7',
    shadow: '#E9F4EC',
    stroke: '#4E9F76',
    cheek: '#F7B5AD',
  },
  yellow: {
    body: '#FFF3D6',
    shadow: '#FBE0A6',
    stroke: '#E59428',
    cheek: '#F59B6B',
  },
  red: {
    body: '#FFE3DE',
    shadow: '#FAC4BC',
    stroke: '#D6554A',
    cheek: '#E05A50',
  },
  blue: {
    body: '#E8F2FA',
    shadow: '#CEE3F4',
    stroke: '#588FB9',
    cheek: '#9BBFDF',
  },
  yawn: {
    body: '#F7F4EC',
    shadow: '#E4DFD3',
    stroke: '#7D8E9E',
    cheek: '#F3B8B1',
  },
  sleep: {
    body: '#EEF3F8',
    shadow: '#D9E4EE',
    stroke: '#6B8299',
    cheek: '#EAAEB0',
  },
};

export const HuhuCharacter: React.FC<HuhuCharacterProps> = ({
  mood,
  size = 230,
  breathScale = 1,
  onPat,
  interactive = true,
}) => {
  const [bouncing, setBouncing] = useState(false);
  const palette = MOOD_COLORS[mood];

  const handleClick = () => {
    if (!interactive) return;
    setBouncing(true);
    setTimeout(() => setBouncing(false), 260);
    if (onPat) onPat();
  };

  return (
    <div
      className={`huhu-svg-wrap ${bouncing ? 'is-bouncing' : ''}`}
      onClick={handleClick}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label="云朵小兽呼呼"
      onKeyDown={(e) => {
        if (interactive && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          handleClick();
        }
      }}
      style={{
        width: size,
        height: size,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <svg
        viewBox="0 0 260 250"
        width={size}
        height={size}
        style={{
          transform: `scale(${breathScale})`,
          transition: 'transform 0.35s ease-out',
          overflow: 'visible',
        }}
      >
        {/* 地面柔和投影 */}
        <ellipse cx="130" cy="224" rx="74" ry="13" fill="rgba(37, 56, 46, 0.09)" />

        <g className={mood === 'sleep' ? '' : 'huhu-breathe'}>
          {/* 红色火山态顶部热气团 */}
          {mood === 'red' && (
            <g>
              <circle cx="110" cy="36" r="10" fill="#F28C82" opacity="0.7" />
              <circle cx="132" cy="24" r="14" fill="#E06358" opacity="0.75" />
              <circle cx="152" cy="38" r="9" fill="#F28C82" opacity="0.7" />
              <path
                d="M92 48 L82 32 M168 48 L178 32"
                stroke="#D6554A"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
            </g>
          )}

          {/* 黄色冒泡态顶部小火星与闪电预警 */}
          {mood === 'yellow' && (
            <g>
              <path
                d="M128 18 L118 38 L130 38 L122 56"
                fill="none"
                stroke="#F09822"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="88" cy="44" r="5.5" fill="#F5A623" />
              <circle cx="174" cy="42" r="5.5" fill="#F5A623" />
            </g>
          )}

          {/* 绿色/日常头顶嫩绿小叶子 */}
          {(mood === 'green' || mood === 'yawn' || mood === 'blue') && (
            <g
              transform={
                mood === 'blue'
                  ? 'translate(0, 6) rotate(14 130 62)'
                  : 'rotate(0 130 62)'
              }
            >
              <path
                d="M130 65 C130 40, 162 34, 166 53 C168 67, 141 73, 130 65 Z"
                fill={mood === 'blue' ? '#7BA791' : '#4E9F76'}
              />
              <path
                d="M130 65 C125 47, 100 45, 100 58 C100 69, 120 71, 130 65 Z"
                fill={mood === 'blue' ? '#93B9A6' : '#71C498'}
              />
              <path
                d="M130 65 L130 74"
                stroke="#3C805D"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </g>
          )}

          {/* 云朵身体主轮廓（黄/红态带一点炸毛蓬蓬感） */}
          {mood === 'yellow' || mood === 'red' ? (
            <g>
              <path
                d="M62 156 L48 144 L60 126 L50 108 L70 98 L74 78 L96 80 L110 64 L130 74 L150 64 L164 80 L186 78 L190 98 L210 108 L200 126 L212 144 L198 156 L204 176 L184 186 L168 202 L130 198 L92 202 L76 186 L56 176 Z"
                fill={palette.body}
                stroke={palette.stroke}
                strokeWidth="4.5"
                strokeLinejoin="round"
              />
            </g>
          ) : (
            <g>
              {/* 底部柔光阴影层 */}
              <ellipse cx="130" cy="156" rx="74" ry="52" fill={palette.shadow} />
              {/* 圆润蓬松云朵团 */}
              <circle cx="80" cy="148" r="42" fill={palette.body} />
              <circle cx="180" cy="148" r="42" fill={palette.body} />
              <circle cx="102" cy="108" r="43" fill={palette.body} />
              <circle cx="158" cy="108" r="43" fill={palette.body} />
              <circle cx="130" cy="142" r="62" fill={palette.body} />
              {/* 柔和描边勾勒立体感 */}
              <path
                d="M52 174 C34 162, 34 128, 58 116 C56 88, 86 66, 114 72 C124 64, 138 64, 148 72 C176 66, 204 88, 202 116 C226 128, 226 162, 208 174 C194 198, 162 204, 130 202 C98 204, 66 198, 52 174 Z"
                fill={palette.body}
                stroke={palette.stroke}
                strokeWidth="4"
                strokeLinejoin="round"
              />
            </g>
          )}

          {/* 脸颊红晕 */}
          <ellipse cx="83" cy="148" rx="12" ry="7" fill={palette.cheek} opacity="0.65" />
          <ellipse cx="177" cy="148" rx="12" ry="7" fill={palette.cheek} opacity="0.65" />

          {/* 五官表情随情绪切换 */}
          {mood === 'green' && (
            <g>
              <circle cx="104" cy="134" r="8" fill="#25382E" />
              <circle cx="156" cy="134" r="8" fill="#25382E" />
              <circle cx="101" cy="131" r="2.8" fill="#FFFFFF" />
              <circle cx="153" cy="131" r="2.8" fill="#FFFFFF" />
              <path
                d="M117 147 Q130 160 143 147"
                fill="none"
                stroke="#25382E"
                strokeWidth="5"
                strokeLinecap="round"
              />
            </g>
          )}

          {mood === 'yellow' && (
            <g>
              {/* 拧紧的眉毛 + 圆睁着急的眼睛 + 波浪小嘴 + 攥紧的小拳头 */}
              <path
                d="M92 117 L113 125 M168 117 L147 125"
                stroke="#5A3908"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <circle cx="104" cy="136" r="8" fill="#25382E" />
              <circle cx="156" cy="136" r="8" fill="#25382E" />
              <circle cx="102" cy="133" r="2.5" fill="#FFFFFF" />
              <circle cx="154" cy="133" r="2.5" fill="#FFFFFF" />
              <path
                d="M114 156 Q122 149 130 156 Q138 163 146 156"
                fill="none"
                stroke="#5A3908"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              {/* 攥紧的两个小云朵拳头 */}
              <circle cx="62" cy="172" r="13" fill="#FFE4A8" stroke="#E59428" strokeWidth="3.5" />
              <circle cx="198" cy="172" r="13" fill="#FFE4A8" stroke="#E59428" strokeWidth="3.5" />
            </g>
          )}

          {mood === 'red' && (
            <g>
              {/* 紧闭用力的大V眉毛与气呼呼嘴巴 */}
              <path
                d="M89 115 L115 127 M171 115 L145 127"
                stroke="#6E1E16"
                strokeWidth="5.5"
                strokeLinecap="round"
              />
              <path
                d="M95 136 L112 132 L98 143 M165 136 L148 132 L162 143"
                fill="none"
                stroke="#6E1E16"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M112 162 Q130 144 148 162 Z"
                fill="#C94A40"
                stroke="#6E1E16"
                strokeWidth="4"
                strokeLinejoin="round"
              />
              <circle cx="58" cy="168" r="14" fill="#FFC9C2" stroke="#D6554A" strokeWidth="3.5" />
              <circle cx="202" cy="168" r="14" fill="#FFC9C2" stroke="#D6554A" strokeWidth="3.5" />
            </g>
          )}

          {mood === 'blue' && (
            <g>
              {/* 委屈八字眉 + 泪汪汪眼睛 + 小雨滴 */}
              <path
                d="M92 124 L112 117 M168 124 L148 117"
                stroke="#2D4E68"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <circle cx="104" cy="136" r="8" fill="#2D4E68" />
              <circle cx="156" cy="136" r="8" fill="#2D4E68" />
              <circle cx="101" cy="133" r="3" fill="#FFFFFF" />
              <circle cx="153" cy="133" r="3" fill="#FFFFFF" />
              <path
                d="M118 158 Q130 149 142 158"
                fill="none"
                stroke="#2D4E68"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              {/* 脸颊小水珠与云下小雨滴 */}
              <path d="M92 152 C88 158, 92 164, 96 158 Z" fill="#6AA9D9" />
              <path d="M98 212 C95 218, 101 220, 100 212 Z" fill="#7AB4E0" />
              <path d="M130 216 C127 222, 133 224, 132 216 Z" fill="#7AB4E0" />
              <path d="M162 212 C159 218, 165 220, 164 212 Z" fill="#7AB4E0" />
            </g>
          )}

          {mood === 'yawn' && (
            <g>
              <path
                d="M95 135 Q104 128 113 135 M147 135 Q156 128 165 135"
                fill="none"
                stroke="#3C4E5E"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <ellipse cx="130" cy="153" rx="9" ry="12" fill="#D98B84" stroke="#3C4E5E" strokeWidth="3.5" />
            </g>
          )}

          {mood === 'sleep' && (
            <g>
              <path
                d="M95 136 Q104 145 113 136 M147 136 Q156 145 165 136"
                fill="none"
                stroke="#43586B"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <path
                d="M122 152 Q130 157 138 152"
                fill="none"
                stroke="#43586B"
                strokeWidth="4"
                strokeLinecap="round"
              />
              {/* 熟睡小云被与 Zzz */}
              <path
                d="M56 172 Q130 155 204 172 L198 205 Q130 212 62 205 Z"
                fill="#A7CBE8"
                stroke="#6B8299"
                strokeWidth="3.5"
              />
              <text x="182" y="76" fill="#9AC2E4" fontSize="22" fontWeight="800">
                z
              </text>
              <text x="198" y="56" fill="#9AC2E4" fontSize="28" fontWeight="800">
                Z
              </text>
            </g>
          )}
        </g>
      </svg>
    </div>
  );
};
