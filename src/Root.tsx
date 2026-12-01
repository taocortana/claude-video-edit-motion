import React from 'react';
import { Composition } from 'remotion';
import { ClaudeEditMotion } from './ClaudeEditMotion';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="ClaudeEditMotion"
      component={ClaudeEditMotion}
      durationInFrames={900}
      fps={30}
      width={1280}
      height={720}
    />
  );
};
