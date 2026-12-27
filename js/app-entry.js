// Register feature services before starting the application.
import './app-core.js';
import './shared/helpers.js';
import './shared/dialogs.js';
import './core/storage.js';
import './core/events.js';
import './core/preferences.js';
import './features/settings.js';
import './features/catalogue.js';
import './features/analysis.js';
import './features/regulatory.js';
import './features/products.js';
import './features/routine.js';
import './features/ingredient-detail.js';
import './features/export.js';
import './features/mobile-stack.js';
import { boot } from './bootstrap.js';
import './app-pwa.js';
import './features/motion.js';

boot(window.SG);
