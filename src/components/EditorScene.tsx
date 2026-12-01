import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { BEATS, COLORS, FONT_HAND, FONT_MONO, INK_BORDER, INK_SHADOW } from '../theme';
import { ClipArtwork, type ClipKind } from './ClipsArt';
import { Mascot, type Expression, type GlassesMode } from './Mascot';

const TRANSITIONS = [
  { name: '旋转', bg: COLORS.lavender, icon: '🌀' },
  { name: '翻页', bg: '#E3EFE4', icon: '📄' },
  { name: '故障', bg: COLORS.pinkSoft, icon: '⚡' },
  { name: '缩放', bg: COLORS.blueSoft, icon: '🔍' },
  { name: '滑动', bg: COLORS.yellowSoft, icon: '⏩' },
  { name: '溶解', bg: '#ECE8F4', icon: '✨' },
];

const CONFETTI = Array.from({ length: 18 }, (_, i) => ({
  x: 1040 + ((i * 53) % 210) - 90,
  vx: ((i % 7) - 3) * 3.2,
  vy: -5 - (i % 5) * 2.2,
  color: [COLORS.yellow, COLORS.claude, COLORS.teal, '#E96A98', '#8579B8'][i % 5],
  rot: (i * 41) % 360,
}));

export const EditorScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 整体入场
  const uiEnter = spring({ frame: Math.max(0, frame - 42), fps, config: { damping: 18, stiffness: 160 } });

  // 左侧面板 Tab 状态
  const leftTab: 'media' | 'trans' | 'text' =
    frame < BEATS.transStart ? 'media' : frame < BEATS.textStart ? 'trans' : 'text';

  // 镜头运镜：剪辑/调色时平滑局部放大，卡点/收尾拉回全景
  let camScale = 1;
  let camX = 0;
  let camY = 0;
  if (frame >= BEATS.cutStart && frame < BEATS.cutEnd) {
    const p = Math.sin(interpolate(frame, [BEATS.cutStart, BEATS.cutEnd], [0, Math.PI]));
    camScale = 1 + 0.14 * p;
    camX = 65 * p;
    camY = -42 * p;
  } else if (frame >= BEATS.fxStart && frame < BEATS.fxEnd) {
    const p = interpolate(frame, [BEATS.fxStart, BEATS.fxStart + 22, BEATS.fxEnd - 20, BEATS.fxEnd], [0, 1, 1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    camScale = 1 + 0.22 * p;
    camX = -125 * p;
    camY = 30 * p;
  } else if (frame >= BEATS.exportStart && frame < BEATS.exportDone + 14) {
    const p = interpolate(frame, [BEATS.exportStart, BEATS.exportStart + 18, BEATS.exportDone, BEATS.exportDone + 14], [0, 1, 1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    camScale = 1 + 0.14 * p;
    camX = -95 * p;
    camY = 48 * p;
  }

  // 时间轴片段入场进度
  const clipsOnTimeline = frame >= BEATS.dragStart + 20 ? Math.min(4, Math.floor((frame - BEATS.dragStart - 16) / 16) + 1) : 0;
  const audioOnTimeline = frame >= BEATS.dragStart + 44;
  const isSnipped = frame >= BEATS.cutSnip;

  // 转场徽章（空心入网）
  const transCount = frame >= BEATS.transStart + 24 ? Math.min(3, Math.floor((frame - BEATS.transStart - 18) / 22) + 1) : 0;
  const flyingTransP =
    frame >= BEATS.transStart + 18 && frame <= BEATS.transStart + 58
      ? ((frame - BEATS.transStart - 18) % 22) / 22
      : -1;

  // 文字轨道与撤销
  const showTextTrack = frame >= BEATS.textStart + 18 && !(frame >= BEATS.undoStart + 14 && frame < BEATS.undoEnd - 12);
  const showCtrlZ = frame >= BEATS.undoStart && frame < BEATS.undoEnd;

  // 右侧调整滑块数值
  const flashVal = Math.round(
    interpolate(frame, [BEATS.fxStart + 12, BEATS.fxStart + 48], [0, 70], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
  );
  const satVal = Math.round(
    interpolate(
      frame,
      [BEATS.fxStart + 48, BEATS.fxStart + 82, BEATS.fxStart + 104],
      [100, 127, 110],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
    ),
  );
  const zoomVal = Math.round(
    interpolate(frame, [BEATS.fxStart + 92, BEATS.fxStart + 125], [0, 60], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
  );

  // 卡点标记数量（26 个金三角）
  const beatCount =
    frame >= BEATS.beatStart
      ? Math.min(26, Math.floor(interpolate(frame, [BEATS.beatStart, BEATS.beatEnd - 12], [0, 26], { extrapolateRight: 'clamp' })))
      : 0;

  // 导出按钮进度
  const exportPct = Math.round(
    interpolate(frame, [BEATS.exportStart + 16, BEATS.exportDone], [0, 100], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
  );
  const exportFinished = frame >= BEATS.exportDone;

  // 收尾态进度
  const finaleP = spring({ frame: Math.max(0, frame - BEATS.finaleStart), fps, config: { damping: 16, stiffness: 120 } });

  // 时间轴红线 Playhead 位置（x 坐标，范围 96..820）
  let playheadX = 104;
  if (frame < BEATS.cutStart) {
    playheadX = 104;
  } else if (frame < BEATS.cutEnd) {
    playheadX = interpolate(frame, [BEATS.cutStart, BEATS.cutSnip, BEATS.cutEnd], [104, 412, 340]);
  } else if (frame < BEATS.textStart) {
    playheadX = interpolate(frame, [BEATS.transStart, BEATS.transEnd], [340, 420]);
  } else if (frame < BEATS.fxStart) {
    playheadX = interpolate(frame, [BEATS.textStart, BEATS.fxStart], [490, 560]);
  } else if (frame < BEATS.beatStart) {
    playheadX = interpolate(frame, [BEATS.fxStart, BEATS.beatStart], [620, 770]);
  } else if (frame < BEATS.exportStart) {
    playheadX = interpolate(frame, [BEATS.beatStart, BEATS.beatEnd], [104, 790]);
  } else {
    playheadX = 790;
  }

  // 手机屏幕当前画面
  let phoneClip: ClipKind | null = null;
  if (clipsOnTimeline >= 1) {
    if (frame < BEATS.cutStart) phoneClip = 'night';
    else if (frame < BEATS.cutSnip) phoneClip = 'ramen-blur';
    else if (frame < BEATS.textStart) phoneClip = 'ramen';
    else if (frame < BEATS.fxStart) phoneClip = 'shiba';
    else phoneClip = 'disco';
  }

  // 小克位置、表情、伸长手臂目标
  let mx = 190;
  let my = 408;
  let expr: Expression = 'normal';
  let glasses: GlassesMode = 'none';
  let bubble: string | undefined;
  let reachTo: { x: number; y: number } | null = null;
  let holdingScissors = false;
  let celebrating = false;
  let dust = false;

  if (frame < BEATS.dragStart) {
    mx = -120;
  } else if (frame < BEATS.dragEnd) {
    mx = 205;
    my = 398;
    expr = frame < BEATS.dragStart + 46 ? 'sparkle' : 'happy';
    if (frame < BEATS.dragStart + 44) bubble = '开工!';
    if (frame < BEATS.dragStart + 62) {
      const targetIdx = Math.min(3, Math.floor((frame - BEATS.dragStart) / 16));
      const targets = [
        { x: 96, y: 120 },
        { x: 222, y: 120 },
        { x: 96, y: 224 },
        { x: 222, y: 224 },
      ];
      reachTo = targets[targetIdx];
    }
  } else if (frame < BEATS.cutEnd) {
    mx = 212;
    my = 400;
    expr = isSnipped ? 'happy' : 'squint';
    if (!isSnipped) {
      bubble = '这段在发呆 zzz';
      reachTo = { x: 422, y: 492 };
      holdingScissors = true;
    } else {
      reachTo = { x: 162, y: 72 };
    }
  } else if (frame < BEATS.transEnd) {
    mx = 224;
    my = 410;
    expr = 'normal';
  } else if (frame < BEATS.fxStart) {
    mx = 224;
    my = showCtrlZ ? 464 : 410;
    expr = 'normal';
  } else if (frame < BEATS.beatStart) {
    mx = 320;
    my = 472;
    expr = frame < BEATS.fxStart + 44 ? 'squint' : 'happy';
    glasses = frame >= BEATS.fxStart + 44 ? 'eyes' : 'none';
    if (frame < BEATS.fxStart + 48) {
      reachTo = { x: 1020 + (flashVal / 100) * 200, y: 182 };
    } else if (frame < BEATS.fxStart + 92) {
      reachTo = { x: 1020 + ((satVal - 50) / 100) * 200, y: 244 };
    } else {
      reachTo = { x: 1020 + (zoomVal / 100) * 200, y: 306 };
    }
  } else if (frame < BEATS.exportStart) {
    mx = interpolate(frame, [BEATS.beatStart, BEATS.beatEnd], [130, 820]);
    my = 524;
    expr = 'happy';
    glasses = 'forehead';
    dust = true;
  } else if (frame < BEATS.finaleStart) {
    mx = 860;
    my = 468;
    glasses = 'forehead';
    if (!exportFinished) {
      expr = 'sparkle';
      reachTo = { x: 1126, y: 36 };
    } else {
      expr = 'happy';
      celebrating = true;
      dust = true;
    }
  } else {
    mx = 1025;
    my = 492;
    glasses = 'forehead';
    expr = frame >= BEATS.finaleStart + 42 ? 'wink' : 'happy';
    celebrating = frame >= BEATS.finaleStart + 42;
  }

  const bob = dust ? Math.abs(Math.sin(frame * 0.7)) * -14 : Math.sin(frame * 0.16) * 2.5;

  // 时间码格式化 00:00:SS:FF
  const sec = Math.floor(frame / 30);
  const fRem = frame % 30;
  const tc = `00:00:${String(sec).padStart(2, '0')}:${String(fRem).padStart(2, '0')}`;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: COLORS.bg,
        fontFamily: FONT_HAND,
        color: COLORS.ink,
        overflow: 'hidden',
        opacity: uiEnter,
      }}
    >
      {/* 主编辑工作区（带运镜与收尾柔化） */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `scale(${camScale}) translate(${camX}px, ${camY}px)`,
          transformOrigin: '50% 50%',
        }}
      >
        {/* 顶部软件栏 */}
        <div
          style={{
            position: 'absolute',
            left: 14,
            right: 14,
            top: 10,
            height: 48,
            background: COLORS.panel,
            border: INK_BORDER,
            borderRadius: 12,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 16px',
            boxShadow: INK_SHADOW,
            opacity: interpolate(finaleP, [0, 1], [1, 0.35]),
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ display: 'flex', gap: 6 }}>
              <span style={{ width: 11, height: 11, borderRadius: '50%', background: COLORS.red, border: '1.5px solid #231F20' }} />
              <span style={{ width: 11, height: 11, borderRadius: '50%', background: COLORS.yellow, border: '1.5px solid #231F20' }} />
              <span style={{ width: 11, height: 11, borderRadius: '50%', background: COLORS.green, border: '1.5px solid #231F20' }} />
            </div>
            <span style={{ fontSize: 18 }}>🎬</span>
            <span style={{ fontSize: 16, fontWeight: 700 }}>小克剪辑_最终版_打死不改(3).mp4</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                background: COLORS.ink,
                color: '#FAF8F3',
                fontFamily: FONT_MONO,
                fontSize: 17,
                padding: '4px 16px',
                borderRadius: 8,
                letterSpacing: 1,
              }}
            >
              {tc}
            </div>
            <span style={{ fontSize: 13, color: COLORS.muted }}>· 已自动保存</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span
              style={{
                padding: '4px 11px',
                borderRadius: 8,
                border: '2px solid #231F20',
                background: '#FFFFFF',
                fontFamily: FONT_MONO,
                fontSize: 13,
                fontWeight: 700,
              }}
            >
              1080p
            </span>
            <div
              style={{
                width: 146,
                height: 34,
                borderRadius: 9,
                border: '2.2px solid #231F20',
                background: exportFinished ? COLORS.green : frame >= BEATS.exportStart ? '#FFFFFF' : COLORS.teal,
                position: 'relative',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: 16,
                color: exportFinished || frame < BEATS.exportStart ? '#FFFFFF' : COLORS.ink,
              }}
            >
              {frame >= BEATS.exportStart && !exportFinished && (
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: `${exportPct}%`,
                    background: COLORS.yellow,
                  }}
                />
              )}
              <span style={{ position: 'relative', zIndex: 1 }}>
                {exportFinished ? '完成 ✓' : frame >= BEATS.exportStart ? `渲染中 ${exportPct}%` : '↑ 导出'}
              </span>
            </div>
          </div>
        </div>

        {/* 左侧素材/转场/文字面板 */}
        <div
          style={{
            position: 'absolute',
            left: 16,
            top: 68,
            width: 282,
            height: 318,
            background: COLORS.panel,
            border: INK_BORDER,
            borderRadius: 14,
            padding: 12,
            boxShadow: INK_SHADOW,
            opacity: interpolate(finaleP, [0, 1], [1, 0.28]),
          }}
        >
          <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
            {[
              ['media', '素材'],
              ['trans', '转场'],
              ['text', '文字'],
            ].map(([id, label]) => (
              <div
                key={id}
                style={{
                  flex: 1,
                  textAlign: 'center',
                  padding: '5px 0',
                  borderRadius: 8,
                  border: '2px solid #231F20',
                  background: leftTab === id ? COLORS.yellow : '#F1EDE3',
                  fontWeight: 700,
                  fontSize: 14,
                }}
              >
                {label}
              </div>
            ))}
          </div>

          {leftTab === 'media' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {[
                { name: '夜景.mp4', dur: '2.4s', kind: 'night' as ClipKind },
                { name: '拉面.mp4', dur: '4.6s', kind: 'ramen' as ClipKind },
                { name: '柴犬.mov', dur: '2.4s', kind: 'shiba' as ClipKind },
                { name: '小克蹦迪.mp4', dur: '2.8s', kind: 'disco' as ClipKind },
              ].map((c) => (
                <div key={c.name}>
                  <div
                    style={{
                      height: 66,
                      borderRadius: 8,
                      border: '2px solid #231F20',
                      overflow: 'hidden',
                      position: 'relative',
                    }}
                  >
                    <ClipArtwork kind={c.kind} frame={frame} />
                    <span
                      style={{
                        position: 'absolute',
                        right: 4,
                        bottom: 3,
                        background: 'rgba(35,31,32,0.82)',
                        color: '#FFF',
                        fontSize: 10,
                        fontFamily: FONT_MONO,
                        padding: '1px 4px',
                        borderRadius: 4,
                      }}
                    >
                      {c.dur}
                    </span>
                  </div>
                  <div style={{ fontSize: 12, textAlign: 'center', marginTop: 2 }}>{c.name}</div>
                </div>
              ))}
              {[0, 1].map((i) => (
                <div
                  key={i}
                  style={{
                    height: 64,
                    borderRadius: 8,
                    border: '2px dashed #BDB6A8',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#9A9285',
                    fontSize: 11,
                  }}
                >
                  <span style={{ fontSize: 22, lineHeight: 1 }}>+</span>
                  <span>导入素材</span>
                </div>
              ))}
            </div>
          )}

          {leftTab === 'trans' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {TRANSITIONS.map((t) => (
                <div key={t.name} style={{ textAlign: 'center' }}>
                  <div
                    style={{
                      height: 64,
                      borderRadius: 9,
                      border: '2px solid #231F20',
                      background: t.bg,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 26,
                    }}
                  >
                    {t.icon}
                  </div>
                  <div style={{ fontSize: 13, marginTop: 2 }}>{t.name}</div>
                </div>
              ))}
            </div>
          )}

          {leftTab === 'text' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div
                style={{
                  height: 74,
                  borderRadius: 10,
                  border: '2.2px solid #231F20',
                  background: COLORS.yellowSoft,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 28,
                  fontWeight: 900,
                  color: COLORS.yellow,
                  WebkitTextStroke: '1.8px #231F20',
                }}
              >
                前方高能
              </div>
              <div
                style={{
                  height: 74,
                  borderRadius: 10,
                  border: '2.2px solid #231F20',
                  background: COLORS.pinkSoft,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <span
                  style={{
                    background: '#FFFFFF',
                    border: '2px solid #D97A96',
                    borderRadius: 999,
                    padding: '4px 20px',
                    fontSize: 22,
                    fontWeight: 700,
                    color: '#C75276',
                  }}
                >
                  好耶~
                </span>
              </div>
              <div
                style={{
                  height: 74,
                  borderRadius: 10,
                  border: '2.2px solid #231F20',
                  background: '#27233A',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 22,
                  fontWeight: 700,
                  color: '#F5E8FF',
                  textShadow: '0 0 12px #E680FF',
                }}
              >
                霓虹 NEON
              </div>
            </div>
          )}
        </div>

        {/* 右侧调整面板 */}
        <div
          style={{
            position: 'absolute',
            right: 16,
            top: 68,
            width: 266,
            height: 318,
            background: COLORS.panel,
            border: INK_BORDER,
            borderRadius: 14,
            padding: '14px 16px',
            boxShadow: INK_SHADOW,
            opacity: interpolate(finaleP, [0, 1], [1, 0.28]),
          }}
        >
          <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 14 }}>调整 ✦</div>
          {[
            { label: '闪光', val: `${flashVal}%`, pct: flashVal },
            { label: '饱和度', val: `${satVal}%`, pct: Math.min(100, (satVal - 50) * 1.1) },
            { label: '缩放冲击', val: `${zoomVal}%`, pct: zoomVal },
            { label: '速度', val: '1.0x', pct: 50 },
          ].map((sl) => (
            <div key={sl.label} style={{ marginBottom: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15, marginBottom: 7 }}>
                <span>{sl.label}</span>
                <span style={{ fontFamily: FONT_MONO, color: COLORS.muted }}>{sl.val}</span>
              </div>
              <div
                style={{
                  height: 9,
                  borderRadius: 999,
                  border: '2px solid #231F20',
                  background: '#FFFFFF',
                  position: 'relative',
                }}
              >
                <div style={{ width: `${sl.pct}%`, height: '100%', background: COLORS.teal, borderRadius: 999 }} />
                <div
                  style={{
                    position: 'absolute',
                    left: `calc(${sl.pct}% - 9px)`,
                    top: -6,
                    width: 18,
                    height: 18,
                    borderRadius: '50%',
                    background: '#FFFFFF',
                    border: '2.4px solid #231F20',
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* 底部时间轴面板 */}
        <div
          style={{
            position: 'absolute',
            left: 16,
            right: 16,
            top: 400,
            bottom: 14,
            background: COLORS.panel,
            border: INK_BORDER,
            borderRadius: 14,
            boxShadow: INK_SHADOW,
            overflow: 'hidden',
            opacity: interpolate(finaleP, [0, 1], [1, 0.28]),
          }}
        >
          {/* 刻度尺 */}
          <div
            style={{
              height: 36,
              borderBottom: '2px solid #D9D3C7',
              display: 'flex',
              alignItems: 'flex-end',
              paddingLeft: 86,
              fontFamily: FONT_MONO,
              fontSize: 12,
              color: COLORS.muted,
            }}
          >
            {['0:00', '0:02', '0:04', '0:06', '0:08', '0:10', '0:12', '0:14', '0:16'].map((t) => (
              <div key={t} style={{ width: 136, borderLeft: '1.5px solid #B5AEA0', paddingLeft: 4, paddingBottom: 4 }}>
                {t}
              </div>
            ))}
          </div>

          {/* 轨道图标列 */}
          <div style={{ position: 'absolute', left: 16, top: 52, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ width: 38, height: 34, borderRadius: 8, border: '2px solid #231F20', background: COLORS.yellowSoft, display: 'grid', placeItems: 'center', fontWeight: 800 }}>
              T
            </div>
            <div style={{ width: 38, height: 68, borderRadius: 8, border: '2px solid #231F20', background: '#DDF2E8', display: 'grid', placeItems: 'center', fontSize: 18 }}>
              ▶
            </div>
            <div style={{ width: 38, height: 42, borderRadius: 8, border: '2px solid #231F20', background: COLORS.lavender, display: 'grid', placeItems: 'center', fontSize: 18 }}>
              ♪
            </div>
          </div>

          {/* 文字轨道 */}
          {showTextTrack && (
            <div
              style={{
                position: 'absolute',
                left: 446,
                top: 52,
                width: 210,
                height: 32,
                borderRadius: 8,
                border: '2.2px solid #231F20',
                background: COLORS.yellow,
                display: 'flex',
                alignItems: 'center',
                padding: '0 10px',
                fontWeight: 700,
                fontSize: 14,
              }}
            >
              T 前方高能预警
            </div>
          )}

          {/* 视频轨道 */}
          <div style={{ position: 'absolute', left: 86, top: 100, display: 'flex', gap: 4, alignItems: 'center' }}>
            {clipsOnTimeline >= 1 && (
              <TimelineClip label="夜景.mp4" width={186} kind="night" frame={frame} borderColor="#231F20" />
            )}
            {clipsOnTimeline >= 2 &&
              (!isSnipped ? (
                <div style={{ position: 'relative' }}>
                  <TimelineClip label="拉面.mp4" width={310} kind="ramen" frame={frame} borderColor="#231F20" />
                  {/* 待剪掉的模糊发呆片段 */}
                  <div
                    style={{
                      position: 'absolute',
                      left: 122,
                      top: 3,
                      width: 118,
                      height: 62,
                      background: 'repeating-linear-gradient(45deg, rgba(80,76,72,0.8), rgba(80,76,72,0.8) 6px, rgba(110,105,100,0.8) 6px, rgba(110,105,100,0.8) 12px)',
                      border: '2px dashed #E05A5A',
                      borderRadius: 4,
                    }}
                  />
                </div>
              ) : (
                <>
                  <TimelineClip label="拉面.mp4" width={120} kind="ramen" frame={frame} borderColor="#231F20" />
                  <TimelineClip label="" width={68} kind="ramen" frame={frame} borderColor="#231F20" />
                </>
              ))}
            {clipsOnTimeline >= 3 && (
              <TimelineClip label="柴犬.mov" width={184} kind="shiba" frame={frame} borderColor="#231F20" />
            )}
            {clipsOnTimeline >= 4 && (
              <TimelineClip label="小克蹦迪.mp4" width={220} kind="disco" frame={frame} borderColor="#231F20" />
            )}
          </div>

          {/* 三个转场徽章 */}
          {transCount >= 1 && <TransBadge x={262} y={120} icon="🌀" />}
          {transCount >= 2 && <TransBadge x={464} y={120} icon="📄" />}
          {transCount >= 3 && <TransBadge x={652} y={120} icon="⚡" />}

          {/* 音频波形轨 */}
          {audioOnTimeline && (
            <div
              style={{
                position: 'absolute',
                left: 86,
                top: 184,
                width: 970,
                height: 44,
                borderRadius: 9,
                border: '2.2px solid #231F20',
                background: COLORS.lavender,
                display: 'flex',
                alignItems: 'center',
                padding: '0 8px',
                overflow: 'hidden',
              }}
            >
              <span style={{ position: 'absolute', left: 10, top: 2, fontSize: 11, fontFamily: FONT_MONO, color: '#463F66' }}>
                ♪ bgm_小克.wav
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 3, width: '100%', height: 28, marginTop: 8 }}>
                {Array.from({ length: 130 }, (_, i) => {
                  const h = 6 + ((Math.sin(i * 0.7) * 0.5 + 0.5) * 18 + (i % 5) * 2);
                  return (
                    <div
                      key={i}
                      style={{
                        flex: 1,
                        height: Math.min(26, h),
                        background: COLORS.lavenderWave,
                        borderRadius: 2,
                      }}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* 卡点金三角与右侧卡点按钮 */}
          {beatCount > 0 && (
            <>
              <div style={{ position: 'absolute', left: 90, top: 236, display: 'flex', gap: 25 }}>
                {Array.from({ length: beatCount }, (_, i) => (
                  <div
                    key={i}
                    style={{
                      width: 0,
                      height: 0,
                      borderLeft: '6px solid transparent',
                      borderRight: '6px solid transparent',
                      borderTop: `11px solid ${COLORS.yellow}`,
                      filter: 'drop-shadow(0 0 1px #231F20)',
                    }}
                  />
                ))}
              </div>
              <div
                style={{
                  position: 'absolute',
                  right: 18,
                  top: 184,
                  padding: '8px 18px',
                  borderRadius: 10,
                  border: '2.2px solid #231F20',
                  background: COLORS.yellow,
                  fontWeight: 800,
                  fontSize: 16,
                }}
              >
                ▽ 卡点
              </div>
            </>
          )}

          {/* 红色播放头 */}
          <div
            style={{
              position: 'absolute',
              left: playheadX,
              top: 16,
              bottom: 18,
              width: 2.5,
              background: COLORS.red,
              zIndex: 20,
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: -7,
                top: -2,
                width: 16,
                height: 16,
                background: COLORS.red,
                border: '2px solid #231F20',
                clipPath: 'polygon(0 0, 100% 0, 100% 60%, 50% 100%, 0 60%)',
              }}
            />
          </div>
        </div>

        {/* 飞行中的转场图标（抛物线） */}
        {flyingTransP >= 0 && (
          <div
            style={{
              position: 'absolute',
              left: interpolate(flyingTransP, [0, 1], [210, 464]),
              top: interpolate(flyingTransP, [0, 0.5, 1], [190, 110, 510]),
              zIndex: 45,
            }}
          >
            <TransBadge x={0} y={0} icon="🌀" />
          </div>
        )}

        {/* 漫画感弹出文字贴纸 */}
        {frame >= BEATS.transStart + 26 && frame < BEATS.transEnd && (
          <ComicSticker text="空心入网!" x={392} y={294} color="#5FB3A1" />
        )}
        {showCtrlZ && (
          <>
            <ComicSticker text="撤销!" x={252} y={372} color="#5FB3A1" />
            <div
              style={{
                position: 'absolute',
                left: 160,
                top: 526,
                width: 144,
                height: 68,
                borderRadius: 12,
                border: '3px solid #231F20',
                background: '#FFFFFF',
                boxShadow: '0 7px 0 #D8D2C5, 0 9px 0 #231F20',
                display: 'grid',
                placeItems: 'center',
                fontFamily: FONT_MONO,
                fontSize: 30,
                fontWeight: 800,
                zIndex: 35,
              }}
            >
              Ctrl+Z
            </div>
          </>
        )}
        {frame >= BEATS.beatStart + 18 && frame < BEATS.beatEnd && (
          <ComicSticker text="卡点!" x={186} y={400} color="#5FB3A1" />
        )}
        {exportFinished && frame < BEATS.finaleStart + 12 && (
          <>
            <ComicSticker text="叮!" x={928} y={108} color="#79C879" />
            {CONFETTI.map((c, i) => {
              const dt = frame - BEATS.exportDone;
              return (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    left: c.x + c.vx * dt,
                    top: 66 + c.vy * dt + 0.16 * dt * dt,
                    width: 10,
                    height: 6,
                    background: c.color,
                    border: '1px solid #231F20',
                    transform: `rotate(${c.rot + dt * 12}deg)`,
                    zIndex: 55,
                  }}
                />
              );
            })}
          </>
        )}
      </div>

      {/* 中央 iPhone 预览框（独立层，收尾时放大为成片展示） */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: interpolate(finaleP, [0, 1], [68, 118]),
          transform: `translateX(-50%) scale(${interpolate(finaleP, [0, 1], [1, 1.32])})`,
          transformOrigin: '50% 0%',
          zIndex: 48,
        }}
      >
        <div
          style={{
            width: 214,
            height: 318,
            borderRadius: 30,
            background: '#1E1C1D',
            padding: 9,
            boxShadow: '0 14px 36px rgba(35,31,32,0.22)',
            position: 'relative',
          }}
        >
          {/* 灵动岛 */}
          <div
            style={{
              position: 'absolute',
              top: 15,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 48,
              height: 11,
              borderRadius: 999,
              background: '#111',
              zIndex: 10,
            }}
          />
          <div
            style={{
              width: '100%',
              height: '100%',
              borderRadius: 22,
              background: '#141314',
              overflow: 'hidden',
              position: 'relative',
            }}
          >
            {phoneClip && (
              <ClipArtwork
                kind={phoneClip}
                frame={frame}
                flash={frame >= BEATS.fxStart ? flashVal : 0}
                zoomImpact={frame >= BEATS.fxStart ? zoomVal : 0}
                saturation={frame >= BEATS.fxStart ? satVal : 100}
              />
            )}

            {/* 前方高能预警字幕 */}
            {showTextTrack && phoneClip === 'shiba' && (
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  bottom: 62,
                  textAlign: 'center',
                  fontSize: 24,
                  fontWeight: 900,
                  color: COLORS.yellow,
                  WebkitTextStroke: '1.8px #231F20',
                }}
              >
                前方高能预警
              </div>
            )}

            {/* 收尾短视频 Feed 叠加层 */}
            {frame >= BEATS.finaleStart && (
              <>
                {frame >= BEATS.finaleStart + 36 && (
                  <div
                    style={{
                      position: 'absolute',
                      left: 14,
                      top: 96,
                      fontSize: 34,
                      fontWeight: 900,
                      color: COLORS.yellow,
                      WebkitTextStroke: '2.2px #231F20',
                      transform: 'rotate(-5deg)',
                    }}
                  >
                    拿捏了!
                  </div>
                )}
                <div
                  style={{
                    position: 'absolute',
                    right: 8,
                    top: 68,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 10,
                    color: '#FFF',
                    fontSize: 10,
                    fontWeight: 700,
                    textShadow: '0 1px 3px #000',
                  }}
                >
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: COLORS.claude, border: '2px solid #FFF', display: 'grid', placeItems: 'center' }}>
                    ▪▪
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 18 }}>💗</div>
                    <div>10.2w</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 16 }}>💬</div>
                    <div>2333</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 16 }}>↪</div>
                    <div>分享</div>
                  </div>
                </div>
                <div
                  style={{
                    position: 'absolute',
                    left: 10,
                    bottom: 12,
                    color: '#FFF',
                    textShadow: '0 1px 4px rgba(0,0,0,0.8)',
                  }}
                >
                  <div style={{ fontSize: 12, fontWeight: 700 }}>@小克 · Opus 5.5</div>
                  <div style={{ fontSize: 9.5, opacity: 0.9 }}>#AI剪辑 #卡点 #code2video</div>
                </div>
              </>
            )}
          </div>
        </div>
        {/* 手机下方播放控制 */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 14,
            marginTop: 4,
            fontSize: 13,
            color: '#4B463F',
            opacity: interpolate(finaleP, [0, 1], [1, 0]),
          }}
        >
          <span>⏮</span>
          <span>{frame >= BEATS.transStart && frame < BEATS.beatEnd ? '⏸' : '▶'}</span>
          <span>⏭</span>
        </div>
      </div>

      {/* 小克主角 */}
      <Mascot
        x={mx}
        y={my}
        scale={frame >= BEATS.finaleStart ? 1.2 : 1}
        expression={expr}
        glasses={glasses}
        bubble={bubble}
        reachTo={reachTo}
        holdingScissors={holdingScissors}
        celebrating={celebrating}
        dust={dust}
        bob={bob}
      />

      {/* 收尾便签卡片：30 秒剪完，Opus 5.5 — 小克 收工 ✦ */}
      {frame >= BEATS.finaleStart && (
        <div
          style={{
            position: 'absolute',
            left: 42,
            top: 168,
            width: 356,
            height: 318,
            background: '#FFFFFF',
            border: '2.8px solid #231F20',
            borderRadius: 12,
            boxShadow: '4px 6px 0 rgba(35,31,32,0.14)',
            padding: '44px 28px',
            transform: `rotate(-1.2deg) scale(${finaleP})`,
            zIndex: 52,
          }}
        >
          {/* 顶部黄色胶带 */}
          <div
            style={{
              position: 'absolute',
              top: -12,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 108,
              height: 24,
              background: 'rgba(245, 199, 75, 0.85)',
              borderRadius: 3,
            }}
          />
          <div style={{ fontSize: 32, color: '#44403B', marginBottom: 24 }}>30 秒剪完，</div>
          <div style={{ fontSize: 56, fontWeight: 800, color: COLORS.ink, letterSpacing: -1, lineHeight: 1.1 }}>
            {'Opus 5.5'.slice(0, Math.floor(interpolate(frame, [BEATS.finaleStart + 8, BEATS.finaleStart + 34], [0, 8], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })))}
          </div>
          {/* 红色手绘下划线 */}
          <svg width="286" height="20" viewBox="0 0 286 20" style={{ marginTop: 4 }}>
            <path
              d="M4 12 Q140 2 280 11"
              fill="none"
              stroke={COLORS.claude}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray="290"
              strokeDashoffset={interpolate(frame, [BEATS.finaleStart + 32, BEATS.finaleStart + 48], [290, 0], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              })}
            />
          </svg>
          <div
            style={{
              marginTop: 28,
              textAlign: 'right',
              fontSize: 26,
              color: '#44403B',
              opacity: interpolate(frame, [BEATS.finaleStart + 42, BEATS.finaleStart + 54], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              }),
            }}
          >
            — 小克 收工 <span style={{ color: COLORS.yellow, WebkitTextStroke: '1px #231F20' }}>✦</span>
          </div>
        </div>
      )}
    </div>
  );
};

const TimelineClip: React.FC<{
  label: string;
  width: number;
  kind: ClipKind;
  frame: number;
  borderColor: string;
}> = ({ label, width, kind, frame, borderColor }) => (
  <div
    style={{
      width,
      height: 68,
      borderRadius: 8,
      border: `2.4px solid ${borderColor}`,
      overflow: 'hidden',
      position: 'relative',
      display: 'flex',
    }}
  >
    {[0, 1, 2].map((i) => (
      <div key={i} style={{ flex: 1, height: '100%' }}>
        <ClipArtwork kind={kind} frame={frame} />
      </div>
    ))}
    {label && (
      <span
        style={{
          position: 'absolute',
          left: 6,
          top: 4,
          background: 'rgba(255,255,255,0.9)',
          border: '1px solid #231F20',
          borderRadius: 5,
          padding: '0 6px',
          fontSize: 11,
          fontWeight: 700,
        }}
      >
        {label}
      </span>
    )}
  </div>
);

const TransBadge: React.FC<{ x: number; y: number; icon: string }> = ({ x, y, icon }) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width: 28,
      height: 28,
      borderRadius: '50%',
      background: '#FFFFFF',
      border: '2.2px solid #231F20',
      display: 'grid',
      placeItems: 'center',
      fontSize: 14,
      zIndex: 18,
    }}
  >
    {icon}
  </div>
);

const ComicSticker: React.FC<{ text: string; x: number; y: number; color: string }> = ({ text, x, y, color }) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      fontFamily: FONT_HAND,
      fontSize: 38,
      fontWeight: 900,
      color,
      WebkitTextStroke: '2.2px #231F20',
      textShadow: '3px 4px 0 #231F20',
      transform: 'rotate(-6deg)',
      zIndex: 52,
      pointerEvents: 'none',
    }}
  >
    {text}
  </div>
);
