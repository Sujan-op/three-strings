import React from 'react';
import {Composition} from 'remotion';
import {Film} from './Film';
import T from './timeline.json';
const frames = Math.ceil(T.duration * 30);
export const Root: React.FC = () => <Composition id="ThreeStrings" component={Film} durationInFrames={frames} fps={30} width={1080} height={1920} />;
