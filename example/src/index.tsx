/* @refresh reload */
import { render } from 'solid-js/web';

import {
  registerBar,
  registerCoreExtra,
  registerFiller,
  registerLine,
  registerPolarArea,
} from '@amad3v/solid-chart';

import App from './App.tsx';

// Register only what the charts in this app use, once, before the first chart is drawn.
registerCoreExtra();
registerBar();
registerLine();
registerPolarArea();
registerFiller();

const root = document.getElementById('root');

if (!root) throw new Error('Missing #root element in index.html');

render(() => <App />, root);
