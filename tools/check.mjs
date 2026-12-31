// Stills from the middle of every shot (or given frames): node tools/check.mjs [scale] [frame,frame...]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import path from 'path';
import fs from 'fs';
import {override} from './webpack.mjs';
const scale = Number(process.argv[2] ?? 0.35);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('public'), webpackOverride: override});
const chromiumOptions = {gl: process.env.GL || 'swangle'};
const browserExecutable = process.env.BROWSER || null;
const composition = await selectComposition({serveUrl, id: 'ThreeStrings', chromiumOptions, browserExecutable});
const frames = process.argv[3].split(',').map(Number);
const puppeteerInstance = await openBrowser('chrome', {chromiumOptions, browserExecutable});
fs.mkdirSync('out/check', {recursive: true});
for (const f of frames) {
  await renderStill({serveUrl, composition, frame: f, scale, output: `out/check/f${String(f).padStart(5, '0')}.png`, puppeteerInstance, chromiumOptions, browserExecutable});
  console.log('frame', f);
}
await puppeteerInstance.close({silent: true});
