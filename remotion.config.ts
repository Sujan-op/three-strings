import {Config} from '@remotion/cli/config';
import {override} from './tools/webpack.mjs';
Config.overrideWebpackConfig(override);
