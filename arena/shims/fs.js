// The judge reads two files. In the browser they come along with it.
import costs from '../../scripts/round2/v3-costs.json';
export default { readFileSync: (url) => { if (!String(url).endsWith('v3-costs.json')) throw new Error(`Nothing to read at ${url}`); return JSON.stringify(costs); } };
