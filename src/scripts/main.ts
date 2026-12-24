import { initCopyButtons } from './copy';
import { initHome } from './home';
import { initNav } from './nav';
import { initOfflineBar } from './offline';
import { initScenes } from './scenes';
import { initOpening } from './stage';
import { registerServiceWorker } from './sw-register';
import { initToday } from './today';

initToday();
initHome();
initOpening();
initNav();
initCopyButtons();
initScenes();
initOfflineBar();
registerServiceWorker();
