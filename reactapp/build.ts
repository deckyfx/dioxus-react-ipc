/**
 * Build script for bundling React app with Dioxus integration
 *
 * Uses the @deckyfx/dioxus-react-bridge build utility for a simple, configurable build process.
 *
 * Note: Tailwind CSS v4 is handled automatically via @import in CSS files.
 * No need for separate Tailwind CLI processing.
 */

import { buildForDioxus } from '@deckyfx/dioxus-react-bridge/build';

await buildForDioxus({
  // Entry point for your React app
  entrypoint: './src/index.tsx',

  // Output directory
  outdir: './dist',

  // Output filename
  outputFilename: 'bundle.js',

  // Path to Dioxus assets directory (auto-copies after build)
  dioxusAssetsPath: '../assets/react',

  // Enable minification for production
  minify: true,

  // Note: Tailwind CSS v4 doesn't need separate processing
  // It's automatically handled via @import "tailwindcss" in App.css
  // The build utility will bundle it with the CSS loader

  // Custom loaders (optional - these are defaults)
  loaders: {
    '.css': 'text',
    '.svg': 'file',
    '.png': 'file',
    '.jpg': 'file',
    '.jpeg': 'file',
    '.woff': 'file',
    '.woff2': 'file',
    '.ttf': 'file',
  },

  // Show verbose output
  verbose: true,
});
