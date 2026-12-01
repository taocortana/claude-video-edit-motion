import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EditorScene } from './components/EditorScene';
import { OpeningTerminal } from './components/OpeningTerminal';
import { BEATS, COLORS } from './theme';

export const ClaudeEditMotion: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ background: COLORS.bg }}>
      {frame >= 40 && <EditorScene />}
      {frame <= BEATS.terminalEnd && <OpeningTerminal />}
    </AbsoluteFill>
  );
};
