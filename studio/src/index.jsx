import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Video, FPS} from './Video.jsx';

const Root = () => (
  <Composition
    id="Konten" component={Video} width={1080} height={1920} fps={FPS} durationInFrames={FPS}
    defaultProps={{gaya: 'manusia-bola', adegan: [], waktu: [], total: 1, audio: null}}
    calculateMetadata={({props}) => ({durationInFrames: Math.max(1, Math.round(props.total * FPS))})}
  />
);
registerRoot(Root);
