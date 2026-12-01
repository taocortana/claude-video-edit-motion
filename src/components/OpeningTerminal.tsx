import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONT_HAND, FONT_MONO, INK_BORDER, INK_SHADOW } from '../theme';

const LINE1_SEGMENTS = [
  { text: 'const ', color: '#7468C4' },
  { text: '剪辑软件', color: '#45A089' },
  { text: ' = ', color: COLORS.ink },
  { text: '小克', color: COLORS.claude },
  { text: '.写代码()', color: COLORS.ink },
];

const LINE2_SEGMENTS = [
  { text: '剪辑软件', color: '#45A089' },
  { text: '.画出(', color: COLORS.ink },
  { text: '时间轴, 预览, 面板', color: '#D69A28' },
  { text: ')', color: COLORS.ink },
];

function sliceSegments(segments: { text: string; color: string }[], chars: number) {
  let rem = Math.max(0, chars);
  return segments.map((seg, i) => {
    const take = Math.min(seg.text.length, rem);
    rem -= take;
    return (
      <span key={i} style={{ color: seg.color }}>
        {seg.text.slice(0, take)}
      </span>
    );
  });
}

export const OpeningTerminal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 180 } });
  const exitP = interpolate(frame, [34, 46], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const scale = interpolate(enter, [0, 1], [0.92, 1]) * interpolate(exitP, [0, 1], [1, 1.38]);
  const opacity = interpolate(exitP, [0, 0.85, 1], [1, 1, 0]);

  const chars1 = Math.floor(interpolate(frame, [2, 16], [0, 21], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const chars2 = Math.floor(interpolate(frame, [16, 33], [0, 18], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const cursorBlink = Math.floor(frame / 6) % 2 === 0;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: COLORS.bg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity,
        zIndex: 60,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          width: 656,
          background: COLORS.panel,
          border: INK_BORDER,
          borderRadius: 12,
          boxShadow: INK_SHADOW,
          overflow: 'hidden',
          transform: `scale(${scale})`,
        }}
      >
        {/* 顶栏 */}
        <div
          style={{
            height: 36,
            background: '#EFECE3',
            borderBottom: '1.5px solid #D4CEC2',
            display: 'flex',
            alignItems: 'center',
            padding: '0 14px',
            position: 'relative',
          }}
        >
          <div style={{ display: 'flex', gap: 7 }}>
            <span style={{ width: 11, height: 11, borderRadius: '50%', background: '#E05A5A', border: '1.5px solid #231F20' }} />
            <span style={{ width: 11, height: 11, borderRadius: '50%', background: '#F5C74B', border: '1.5px solid #231F20' }} />
            <span style={{ width: 11, height: 11, borderRadius: '50%', background: '#79C879', border: '1.5px solid #231F20' }} />
          </div>
          <div
            style={{
              position: 'absolute',
              left: '50%',
              transform: 'translateX(-50%)',
              fontFamily: FONT_HAND,
              fontSize: 15,
              color: '#6C665E',
            }}
          >
            小克.js — 终端
          </div>
        </div>

        {/* 代码正文 */}
        <div style={{ padding: '22px 24px 26px', fontFamily: FONT_HAND, fontSize: 27, lineHeight: 1.75 }}>
          <div style={{ display: 'flex', gap: 18 }}>
            <span style={{ fontFamily: FONT_MONO, fontSize: 18, color: '#A59E92', width: 18, lineHeight: '46px' }}>1</span>
            <div>
              {sliceSegments(LINE1_SEGMENTS, chars1)}
              {chars2 === 0 && cursorBlink && (
                <span style={{ display: 'inline-block', width: 10, height: 28, background: COLORS.claude, verticalAlign: 'middle', marginLeft: 3 }} />
              )}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 18 }}>
            <span style={{ fontFamily: FONT_MONO, fontSize: 18, color: '#A59E92', width: 18, lineHeight: '46px' }}>2</span>
            <div>
              {sliceSegments(LINE2_SEGMENTS, chars2)}
              {chars2 > 0 && cursorBlink && (
                <span style={{ display: 'inline-block', width: 10, height: 28, background: COLORS.claude, verticalAlign: 'middle', marginLeft: 3 }} />
              )}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 18 }}>
            <span style={{ fontFamily: FONT_MONO, fontSize: 18, color: '#A59E92', width: 18, lineHeight: '46px' }}>3</span>
            <div />
          </div>
        </div>
      </div>
    </div>
  );
};
