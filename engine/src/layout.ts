/** This site's layout traits (see layout-traits.mjs). Import `layout` and branch on its traits. */
import config from './data/site.config.json';
import { traitsFor } from './layout-traits.mjs';

export const layout = traitsFor(config.theme.layout);
