import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

/**
 * Bootstraps the Angular application.
 * - App: The root standalone component that initializes the app.
 * - appConfig: Global configuration including routing, HTTP, and zone settings.
 *
 * Any errors that occur during application startup are caught and logged to the console.
 */
bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
