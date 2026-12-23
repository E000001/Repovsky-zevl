// Po npm ci zapne git hooky z .githooks (kontrola hlasů před commitem). Mimo git nebo s vlastním nastavením nedělá nic.
import { spawnSync } from 'child_process';
import { existsSync } from 'fs';
const git = (...a) => spawnSync('git', a, { encoding: 'utf8' });
if (existsSync('.git') && !git('config', '--get', 'core.hooksPath').stdout?.trim()) git('config', 'core.hooksPath', '.githooks');
