import React from 'react';
import { COLORS, FONT_HAND } from '../theme';

export type ClipKind = 'night' | 'ramen' | 'ramen-blur' | 'shiba' | 'disco';

export const ClipArtwork: React.FC<{
  kind: ClipKind;
  frame: number;
  flash?: number;
  zoomImpact?: number;
  saturation?: number;
}> = ({ kind, frame, flash = 0, zoomImpact = 0, saturation = 100 }) => {
  const pulse = zoomImpact > 0 ? 1 + Math.sin(frame * 0.45) * 0.06 * (zoomImpact / 60) : 1;
  const flashOp = flash > 0 ? Math.max(0, Math.sin(frame * 0.6)) * 0.32 * (flash / 70) : 0;

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        filter: `saturate(${saturation}%)`,
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          transform: `scale(${pulse})`,
          transformOrigin: '50% 50%',
        }}
      >
        {kind === 'night' && <NightCity frame={frame} />}
        {kind === 'ramen' && <RamenArt frame={frame} blurry={false} />}
        {kind === 'ramen-blur' && <RamenArt frame={frame} blurry={true} />}
        {kind === 'shiba' && <ShibaArt frame={frame} />}
        {kind === 'disco' && <DiscoArt frame={frame} />}
      </div>
      {flashOp > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: '#FFFFFF',
            opacity: flashOp,
            pointerEvents: 'none',
          }}
        />
      )}
    </div>
  );
};

const NightCity: React.FC<{ frame: number }> = ({ frame }) => {
  const buildings = [
    { x: 6, w: 28, h: 120 },
    { x: 30, w: 34, h: 158 },
    { x: 60, w: 30, h: 138 },
    { x: 88, w: 36, h: 170 },
    { x: 122, w: 28, h: 125 },
    { x: 146, w: 34, h: 150 },
    { x: 176, w: 30, h: 135 },
  ];
  return (
    <svg viewBox="0 0 210 340" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#26244C" />
          <stop offset="100%" stopColor="#4F5288" />
        </linearGradient>
      </defs>
      <rect width="210" height="340" fill="url(#nightSky)" />
      {/* 闪烁星星 */}
      {[
        [32, 60],
        [75, 42],
        [156, 52],
        [118, 92],
        [52, 110],
        [176, 118],
      ].map(([cx, cy], i) => (
        <circle
          key={i}
          cx={cx}
          cy={cy}
          r={1.8 + Math.sin(frame * 0.25 + i * 1.4) * 0.9}
          fill="#FFF8D0"
          opacity={0.7 + Math.sin(frame * 0.2 + i) * 0.3}
        />
      ))}
      {/* 弯月 */}
      <path
        d="M150 56 A26 26 0 1 0 176 92 A20 20 0 1 1 150 56 Z"
        fill="#F8D848"
        stroke={COLORS.ink}
        strokeWidth="2.4"
      />
      {/* 建筑剪影与黄灯 */}
      {buildings.map((b, i) => (
        <g key={i}>
          <rect
            x={b.x}
            y={340 - b.h}
            width={b.w}
            height={b.h}
            fill={i % 2 === 0 ? '#2D2C56' : '#3A3A6A'}
            stroke={COLORS.ink}
            strokeWidth="2"
          />
          {Array.from({ length: 5 }, (_, row) =>
            [0, 1].map((col) => (
              <rect
                key={`${row}-${col}`}
                x={b.x + 6 + col * 11}
                y={340 - b.h + 14 + row * 20}
                width="6"
                height="9"
                rx="1"
                fill={(row + col + i) % 3 === 0 ? '#F8D848' : '#58588A'}
                opacity={(row + i) % 2 === 0 ? 0.95 : 0.65}
              />
            )),
          )}
        </g>
      ))}
    </svg>
  );
};

const RamenArt: React.FC<{ frame: number; blurry: boolean }> = ({ frame, blurry }) => {
  const lift = Math.sin(frame * 0.14) * 6;
  const spin = (frame * 12) % 360;
  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', background: blurry ? '#8E8A82' : COLORS.ramenBg }}>
      <svg
        viewBox="0 0 210 340"
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid slice"
        style={{ filter: blurry ? 'blur(7px) grayscale(0.85) brightness(0.85)' : 'none' }}
      >
        <rect width="210" height="340" fill="#F7E3A1" />
        {/* 木桌 */}
        <rect x="0" y="232" width="210" height="108" fill="#E3BC78" stroke={COLORS.ink} strokeWidth="2.5" />
        {/* 蓝色暖帘 */}
        <rect x="18" y="0" width="54" height="58" fill="#3B4E8A" stroke={COLORS.ink} strokeWidth="2.4" />
        <rect x="78" y="0" width="54" height="58" fill="#3B4E8A" stroke={COLORS.ink} strokeWidth="2.4" />
        <rect x="138" y="0" width="54" height="58" fill="#3B4E8A" stroke={COLORS.ink} strokeWidth="2.4" />
        <circle cx="45" cy="30" r="6" fill="#FAF8F3" />
        <text x="105" y="38" textAnchor="middle" fill="#FAF8F3" fontSize="24" fontWeight="700" fontFamily={FONT_HAND}>
          拉 面
        </text>
        <circle cx="165" cy="30" r="6" fill="#FAF8F3" />
        {/* 热气 */}
        {[72, 105, 136].map((x, i) => (
          <path
            key={i}
            d={`M${x} 164 Q${x - 8} 140 ${x + 4} 118 Q${x + 12} 98 ${x} 82`}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.7"
          />
        ))}
        {/* 拉面碗 */}
        <path d="M24 198 Q105 292 186 198 Z" fill="#FFFFFF" stroke={COLORS.ink} strokeWidth="3" />
        <ellipse cx="105" cy="198" rx="81" ry="26" fill="#E9B85C" stroke={COLORS.ink} strokeWidth="3" />
        {/* 碗花纹 */}
        <path d="M40 218 Q105 246 170 218" fill="none" stroke="#D9504A" strokeWidth="6" strokeDasharray="8 6" />
        {/* 溏心蛋、海苔、鸣门卷 */}
        <ellipse cx="70" cy="200" rx="18" ry="11" fill="#FFFFFF" stroke={COLORS.ink} strokeWidth="2" />
        <circle cx="70" cy="200" r="6" fill="#F29E38" />
        <rect x="122" y="168" width="22" height="28" fill="#2A382E" stroke={COLORS.ink} strokeWidth="2" />
        <ellipse cx="144" cy="203" rx="14" ry="9" fill="#FFFFFF" stroke={COLORS.ink} strokeWidth="2" />
        <circle cx="144" cy="203" r="4" fill="#F08AA0" />
        {/* 筷子夹面 */}
        <g transform={`translate(0, ${lift})`}>
          {[96, 102, 108, 114].map((x) => (
            <line key={x} x1={x} y1="128" x2={x - 3} y2="196" stroke="#F7E6A6" strokeWidth="4.5" strokeLinecap="round" />
          ))}
          <line x1="94" y1="130" x2="215" y2="56" stroke="#7A4C2A" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="94" y1="138" x2="215" y2="72" stroke="#7A4C2A" strokeWidth="5.5" strokeLinecap="round" />
        </g>
      </svg>
      {blurry && (
        <svg viewBox="0 0 210 340" width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
          {/* 对焦框 */}
          <g fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round">
            <path d="M22 88 V62 H48" />
            <path d="M188 88 V62 H162" />
            <path d="M22 204 V230 H48" />
            <path d="M188 204 V230 H162" />
          </g>
          <circle cx="105" cy="130" r="20" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="5" />
          <path
            d="M105 110 A20 20 0 0 1 125 130"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="5"
            strokeLinecap="round"
            transform={`rotate(${spin} 105 130)`}
          />
          <text
            x="105"
            y="186"
            textAnchor="middle"
            fill="#FFFFFF"
            stroke={COLORS.ink}
            strokeWidth="4"
            paintOrder="stroke"
            fontSize="24"
            fontWeight="800"
            fontFamily={FONT_HAND}
          >
            对焦中...
          </text>
        </svg>
      )}
    </div>
  );
};

const ShibaArt: React.FC<{ frame: number }> = ({ frame }) => {
  const nod = Math.sin(frame * 0.2) * 3;
  const heartY = Math.sin(frame * 0.22) * 5;
  return (
    <svg viewBox="0 0 210 340" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
      <rect width="210" height="340" fill={COLORS.mintSoft} />
      {/* 飘浮爱心 */}
      <path
        d={`M156 ${88 + heartY} C156 ${78 + heartY} 142 ${78 + heartY} 142 ${88 + heartY} C142 ${98 + heartY} 156 ${108 + heartY} 156 ${108 + heartY} C156 ${108 + heartY} 170 ${98 + heartY} 170 ${88 + heartY} C170 ${78 + heartY} 156 ${78 + heartY} 156 ${88 + heartY} Z`}
        fill="#E96A98"
        stroke={COLORS.ink}
        strokeWidth="2.4"
      />
      {/* 身体 */}
      <path d="M32 340 V256 Q32 216 105 216 Q178 216 178 256 V340 Z" fill="#D57D43" stroke={COLORS.ink} strokeWidth="3" />
      <ellipse cx="105" cy="290" rx="46" ry="52" fill="#FFFFFF" />
      {/* 红色项圈与金铃铛 */}
      <path d="M58 228 Q105 244 152 228" fill="none" stroke="#E05A5A" strokeWidth="10" strokeLinecap="round" />
      <circle cx="105" cy="240" r="8" fill={COLORS.yellow} stroke={COLORS.ink} strokeWidth="2.2" />
      {/* 柴犬头部 */}
      <g transform={`translate(0, ${nod})`}>
        <polygon points="50,152 62,92 94,132" fill="#D57D43" stroke={COLORS.ink} strokeWidth="3" strokeLinejoin="round" />
        <polygon points="160,152 148,92 116,132" fill="#D57D43" stroke={COLORS.ink} strokeWidth="3" strokeLinejoin="round" />
        <ellipse cx="105" cy="176" rx="58" ry="50" fill="#D57D43" stroke={COLORS.ink} strokeWidth="3" />
        <path d="M52 184 Q78 164 105 174 Q132 164 158 184 Q154 224 105 224 Q56 224 52 184 Z" fill="#FFFFFF" />
        {/* 眉毛白点与笑眼 */}
        <circle cx="84" cy="152" r="4.5" fill="#FFFFFF" />
        <circle cx="126" cy="152" r="4.5" fill="#FFFFFF" />
        <path d="M76 168 Q84 160 92 168" fill="none" stroke={COLORS.ink} strokeWidth="3" strokeLinecap="round" />
        <path d="M118 168 Q126 160 134 168" fill="none" stroke={COLORS.ink} strokeWidth="3" strokeLinecap="round" />
        <ellipse cx="70" cy="186" rx="10" ry="6" fill="#FFB3C1" opacity="0.7" />
        <ellipse cx="140" cy="186" rx="10" ry="6" fill="#FFB3C1" opacity="0.7" />
        <ellipse cx="105" cy="182" rx="6" ry="4.5" fill={COLORS.ink} />
        <path d="M97 192 Q105 200 113 192" fill="none" stroke={COLORS.ink} strokeWidth="2.6" strokeLinecap="round" />
      </g>
    </svg>
  );
};

const DiscoArt: React.FC<{ frame: number }> = ({ frame }) => {
  const danceY = Math.abs(Math.sin(frame * 0.35)) * -12;
  const tilt = Math.sin(frame * 0.35) * 6;
  const beamAngle = Math.sin(frame * 0.12) * 18;
  return (
    <svg viewBox="0 0 210 340" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="discoSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7C56B5" />
          <stop offset="65%" stopColor="#B86CA8" />
          <stop offset="100%" stopColor="#3B3A66" />
        </linearGradient>
      </defs>
      <rect width="210" height="340" fill="url(#discoSky)" />
      {/* 灯光光束 */}
      <g transform={`rotate(${beamAngle} 105 64)`} opacity="0.28">
        <polygon points="105,64 10,250 66,250" fill="#FFD6FF" />
        <polygon points="105,64 144,250 200,250" fill="#A0E7FF" />
      </g>
      {/* 迪斯科球 */}
      <line x1="105" y1="0" x2="105" y2="42" stroke={COLORS.ink} strokeWidth="2.5" />
      <circle cx="105" cy="64" r="22" fill="#E6E4F2" stroke={COLORS.ink} strokeWidth="2.6" />
      <path d="M84 64 H126 M105 42 V86 M91 48 Q105 64 91 80 M119 48 Q105 64 119 80" fill="none" stroke={COLORS.ink} strokeWidth="1.5" />
      {/* 发光格纹地板 */}
      <rect x="0" y="220" width="210" height="120" fill="#2A2B52" />
      {Array.from({ length: 4 }, (_, r) =>
        Array.from({ length: 6 }, (_, c) => {
          const lit = (r + c + Math.floor(frame / 6)) % 3 === 0;
          return (
            <rect
              key={`${r}-${c}`}
              x={c * 36 - 2}
              y={224 + r * 28}
              width="34"
              height="26"
              fill={lit ? '#6AC6E8' : (r + c) % 2 === 0 ? '#4B4C82' : '#353766'}
              opacity={0.85}
            />
          );
        }),
      )}
      {/* 舞台上的小克蹦迪 */}
      <g transform={`translate(105, ${192 + danceY}) rotate(${tilt})`}>
        <path d="M-38 2 Q-54 -14 -48 -28" fill="none" stroke={COLORS.ink} strokeWidth="10" strokeLinecap="round" />
        <path d="M-38 2 Q-54 -14 -48 -28" fill="none" stroke={COLORS.claude} strokeWidth="6" strokeLinecap="round" />
        <path d="M38 2 Q54 -14 48 -28" fill="none" stroke={COLORS.ink} strokeWidth="10" strokeLinecap="round" />
        <path d="M38 2 Q54 -14 48 -28" fill="none" stroke={COLORS.claude} strokeWidth="6" strokeLinecap="round" />
        <rect x="-24" y="28" width="10" height="16" rx="3" fill={COLORS.claudeDark} stroke={COLORS.ink} strokeWidth="2.4" />
        <rect x="14" y="28" width="10" height="16" rx="3" fill={COLORS.claudeDark} stroke={COLORS.ink} strokeWidth="2.4" />
        <rect x="-38" y="-26" width="76" height="54" rx="6" fill={COLORS.claude} stroke={COLORS.ink} strokeWidth="2.8" />
        <path d="M-20 0 Q-14 -8 -8 0 M8 0 Q14 -8 20 0" fill="none" stroke={COLORS.ink} strokeWidth="2.8" strokeLinecap="round" />
      </g>
      {/* 四角星闪光 */}
      {[
        [44, 118],
        [164, 128],
        [62, 232],
      ].map(([sx, sy], i) => (
        <path
          key={i}
          d={`M${sx} ${sy - 9} L${sx + 3} ${sy - 3} L${sx + 9} ${sy} L${sx + 3} ${sy + 3} L${sx} ${sy + 9} L${sx - 3} ${sy + 3} L${sx - 9} ${sy} L${sx - 3} ${sy - 3} Z`}
          fill={i % 2 === 0 ? '#FFFFFF' : COLORS.yellow}
          stroke={COLORS.ink}
          strokeWidth="1.4"
          opacity={0.5 + 0.5 * Math.sin(frame * 0.3 + i * 2)}
        />
      ))}
    </svg>
  );
};
