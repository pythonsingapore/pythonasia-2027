// Run node art/chinatown.mjs after editing site/chinatown-worker.js.
import {writeFileSync} from 'node:fs';
import drawChinatown from '../site/chinatown-worker.js';
writeFileSync(new URL('../site/chinatown.svg',import.meta.url),drawChinatown());
