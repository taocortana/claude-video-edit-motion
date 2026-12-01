import React from 'react';
import { COLORS, FONT_HAND } from '../theme';

export type Expression = 'sparkle' | 'happy' | 'squint' | 'normal' | 'wink';
export type GlassesMode = 'none' | 'forehead' | 'eyes';

interface MascotProps {
  x: number;
  y: number;
  scale?: number;
  expression?: Expression;
  glasses?: GlassesMode;
  bubble?: string;
  /** 世界坐标系中的长手臂终点，传入时自动伸出伸缩手臂 */
  reachTo?: { x: number; y: number } | null;
  holdingScissors?: boolean;
  celebrating?: boolean;
  dust?: boolean;
  bob?: number;
}

export const Mascot: React.FC<MascotProps> = ({
  x,
  y,
  scale = 1,
  expression = 'normal',
  glasses = 'none',
  bubble,
  reachTo,
  holdingScissors = false,
  celebrating = false,
  dust = false,
  bob = 0,
}) => {
  const W = 82;
  const H = 60;
  const anchorX = x + (W * scale) / 2 - 4;
  const anchorY = y + bob + 26 * scale;

  // 计算伸长手臂的几何
  let armEl: React.ReactNode = null;
  if (reachTo) {
    const dx = reachTo.x - anchorX;
    const dy = reachTo.y - anchorY;
    const len = Math.hypot(dx, dy);
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    armEl = (
      <div
        style={{
          position: 'absolute',
          left: anchorX,
          top: anchorY - 5,
          width: len,
          height: 11,
          background: COLORS.claude,
          border: `2.4px solid ${COLORS.ink}`,
          borderRadius: 6,
          transformOrigin: '0 50%',
          transform: `rotate(${angle}deg)`,
          zIndex: 38,
          pointerEvents: 'none',
        }}
      >
        {/* 手端圆点 */}
        <div
          style={{
            position: 'absolute',
            right: -6,
            top: -3,
            width: 12,
            height: 12,
            borderRadius: '50%',
            background: COLORS.claude,
            border: `2.4px solid ${COLORS.ink}`,
          }}
        />
        {holdingScissors && (
          <svg
            width="36"
            height="36"
            viewBox="0 0 36 36"
            style={{ position: 'absolute', right: -28, top: -15 }}
          >
            <path d="M8 18 L30 9 M8 18 L30 27" stroke={COLORS.ink} strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="8" cy="13" r="4.5" fill="#F5C74B" stroke={COLORS.ink} strokeWidth="2.2" />
            <circle cx="8" cy="23" r="4.5" fill="#F5C74B" stroke={COLORS.ink} strokeWidth="2.2" />
          </svg>
        )}
      </div>
    );
  }

  return (
    <>
      {armEl}
      <div
        style={{
          position: 'absolute',
          left: x - (W * scale) / 2,
          top: y + bob,
          width: W * scale,
          height: (H + 16) * scale,
          zIndex: 40,
          pointerEvents: 'none',
        }}
      >
        {/* 气泡对话框 */}
        {bubble && (
          <div
            style={{
              position: 'absolute',
              bottom: '104%',
              left: '50%',
              transform: 'translateX(-50%)',
              background: '#FFFFFF',
              border: `2.5px solid ${COLORS.ink}`,
              borderRadius: 14,
              padding: '5px 14px',
              whiteSpace: 'nowrap',
              fontFamily: FONT_HAND,
              fontSize: 18,
              fontWeight: 700,
              color: COLORS.ink,
              boxShadow: '2px 3px 0 rgba(0,0,0,0.12)',
            }}
          >
            {bubble}
            <div
              style={{
                position: 'absolute',
                left: '50%',
                bottom: -8,
                width: 12,
                height: 12,
                background: '#FFFFFF',
                borderRight: `2.5px solid ${COLORS.ink}`,
                borderBottom: `2.5px solid ${COLORS.ink}`,
                transform: 'translateX(-50%) rotate(45deg)',
              }}
            />
          </div>
        )}

        {/* 奔跑白烟尘 */}
        {dust && (
          <svg
            width="130"
            height="42"
            viewBox="0 0 130 42"
            style={{ position: 'absolute', left: -24, bottom: -8 }}
          >
            <g fill="#FFFFFF" stroke={COLORS.ink} strokeWidth="2">
              <circle cx="20" cy="24" r="12" />
              <circle cx="34" cy="20" r="14" />
              <circle cx="96" cy="22" r="13" />
              <circle cx="110" cy="26" r="10" />
            </g>
          </svg>
        )}

        <svg
          width={W * scale}
          height={(H + 20) * scale}
          viewBox="-18 -14 118 96"
          style={{ overflow: 'visible' }}
        >
          {/* 左短手臂 */}
          {celebrating ? (
            <path
              d="M2 24 Q-14 8 -10 -4"
              fill="none"
              stroke={COLORS.ink}
              strokeWidth="12"
              strokeLinecap="round"
            />
          ) : (
            <rect
              x="-10"
              y="24"
              width="12"
              height="12"
              rx="4"
              fill={COLORS.claude}
              stroke={COLORS.ink}
              strokeWidth="2.6"
            />
          )}
          {celebrating && (
            <path
              d="M2 24 Q-14 8 -10 -4"
              fill="none"
              stroke={COLORS.claude}
              strokeWidth="7"
              strokeLinecap="round"
            />
          )}

          {/* 右短手臂（伸长时由外层绘制） */}
          {!reachTo &&
            (celebrating ? (
              <>
                <path
                  d="M80 24 Q96 8 92 -4"
                  fill="none"
                  stroke={COLORS.ink}
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                <path
                  d="M80 24 Q96 8 92 -4"
                  fill="none"
                  stroke={COLORS.claude}
                  strokeWidth="7"
                  strokeLinecap="round"
                />
              </>
            ) : (
              <rect
                x="80"
                y="24"
                width="12"
                height="12"
                rx="4"
                fill={COLORS.claude}
                stroke={COLORS.ink}
                strokeWidth="2.6"
              />
            ))}

          {/* 两条小短腿 */}
          <rect x="14" y="56" width="12" height="16" rx="3" fill={COLORS.claudeDark} stroke={COLORS.ink} strokeWidth="2.6" />
          <rect x="56" y="56" width="12" height="16" rx="3" fill={COLORS.claudeDark} stroke={COLORS.ink} strokeWidth="2.6" />

          {/* 身体方块 */}
          <rect
            x="0"
            y="0"
            width="82"
            height="58"
            rx="7"
            fill={COLORS.claude}
            stroke={COLORS.ink}
            strokeWidth="2.8"
          />

          {/* 腮红 */}
          <ellipse cx="14" cy="34" rx="6" ry="3.5" fill="#FF9AA2" opacity="0.7" />
          <ellipse cx="68" cy="34" rx="6" ry="3.5" fill="#FF9AA2" opacity="0.7" />

          {/* 眼睛表情 */}
          {expression === 'sparkle' && (
            <g fill={COLORS.yellow} stroke={COLORS.ink} strokeWidth="1.8">
              <path d="M27 16 L30 23 L37 26 L30 29 L27 36 L24 29 L17 26 L24 23 Z" />
              <path d="M55 16 L58 23 L65 26 L58 29 L55 36 L52 29 L45 26 L52 23 Z" />
            </g>
          )}
          {expression === 'happy' && (
            <g fill="none" stroke={COLORS.ink} strokeWidth="3" strokeLinecap="round">
              <path d="M21 28 Q27 19 33 28" />
              <path d="M49 28 Q55 19 61 28" />
            </g>
          )}
          {expression === 'squint' && (
            <g stroke={COLORS.ink} strokeWidth="3.2" strokeLinecap="round">
              <line x1="20" y1="24" x2="34" y2="27" />
              <line x1="62" y1="24" x2="48" y2="27" />
            </g>
          )}
          {expression === 'normal' && (
            <g fill={COLORS.ink}>
              <rect x="24" y="18" width="6" height="13" rx="3" />
              <rect x="52" y="18" width="6" height="13" rx="3" />
              <circle cx="26" cy="21" r="1.4" fill="#FFF" />
              <circle cx="54" cy="21" r="1.4" fill="#FFF" />
            </g>
          )}
          {expression === 'wink' && (
            <g>
              <rect x="24" y="18" width="6" height="13" rx="3" fill={COLORS.ink} />
              <circle cx="26" cy="21" r="1.4" fill="#FFF" />
              <path d="M49 26 Q55 19 61 26" fill="none" stroke={COLORS.ink} strokeWidth="3" strokeLinecap="round" />
            </g>
          )}

          {/* 墨镜 */}
          {glasses === 'forehead' && (
            <g transform="translate(14, -6) rotate(-3)">
              <rect x="0" y="0" width="23" height="12" rx="3" fill={COLORS.ink} />
              <rect x="31" y="0" width="23" height="12" rx="3" fill={COLORS.ink} />
              <line x1="23" y1="5" x2="31" y2="5" stroke={COLORS.ink} strokeWidth="3" />
              <line x1="4" y1="3" x2="10" y2="9" stroke="#FFF" strokeWidth="1.6" opacity="0.6" />
              <line x1="35" y1="3" x2="41" y2="9" stroke="#FFF" strokeWidth="1.6" opacity="0.6" />
            </g>
          )}
          {glasses === 'eyes' && (
            <g transform="translate(13, 17)">
              <rect x="0" y="0" width="24" height="14" rx="4" fill={COLORS.ink} />
              <rect x="32" y="0" width="24" height="14" rx="4" fill={COLORS.ink} />
              <line x1="24" y1="5" x2="32" y2="5" stroke={COLORS.ink} strokeWidth="3" />
              <line x1="5" y1="3" x2="11" y2="10" stroke="#FFF" strokeWidth="1.8" opacity="0.6" />
              <line x1="37" y1="3" x2="43" y2="10" stroke="#FFF" strokeWidth="1.8" opacity="0.6" />
            </g>
          )}

          {/* 收工闪光 */}
          {expression === 'wink' && (
            <path
              d="M92 2 L95 9 L102 12 L95 15 L92 22 L89 15 L82 12 L89 9 Z"
              fill="#FFFFFF"
              stroke={COLORS.ink}
              strokeWidth="1.8"
            />
          )}
        </svg>
      </div>
    </>
  );
};
