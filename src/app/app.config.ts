import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideZoneChangeDetection
} from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { routes } from './app.routes';

/**
 * Global Angular application configuration:
 * - Error handling
 * - Zone optimization
 * - Router setup with scroll behavior
 * - HTTP client support
 */
export const appConfig: ApplicationConfig = {
  providers: [
    // Capture and report uncaught global errors
    provideBrowserGlobalErrorListeners(),

    // Optimize change detection by coalescing events
    provideZoneChangeDetection({ eventCoalescing: true }),

    // Configure router with in-memory scrolling
    provideRouter(
      routes,
      withInMemoryScrolling({
        scrollPositionRestoration: 'top',   // Scroll to top on navigation
        anchorScrolling: 'enabled'          // Enable anchor (#id) scrolling
      })
    ),

    // Enable HttpClient across the app
    provideHttpClient()
  ]
};
