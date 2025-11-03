# Dioxus React IPC Example

A complete example demonstrating how to integrate React applications with Dioxus using published crates and npm packages.

This project showcases:
- ✅ Using published crates from crates.io
- ✅ Using published npm package from npmjs.com
- ✅ HTTP-like IPC bridge between React (JavaScript) and Dioxus (Rust)
- ✅ Bidirectional communication with request/response and event patterns
- ✅ Type-safe TypeScript integration
- ✅ Automated build workflow with Tailwind CSS support

## Project Structure

```
dioxus-react-ipc/
├── Cargo.toml              # Rust project using published crates
├── src/
│   └── main.rs             # Dioxus app with IPC routes
├── assets/
│   ├── react/              # React bundle output directory
│   ├── sample.png          # Sample image asset
│   └── sample.txt          # Sample text asset
└── reactapp/               # React application
    ├── package.json        # Dependencies including @deckyfx/dioxus-react-bridge
    ├── build.ts            # Build script using bridge build utility
    ├── src/
    │   ├── index.tsx       # React app entry point
    │   ├── App.tsx         # Main React component
    │   ├── App.css         # Tailwind CSS styles
    │   └── components/     # React components demonstrating IPC
    └── dist/               # Build output directory
```

## Published Packages Used

### Rust Crates (from crates.io)

1. **`deckyfx-dioxus-ipc-bridge`** - HTTP-like IPC bridge for Dioxus
   - Version: 0.1.0
   - Features: Bidirectional JS-Rust communication, routing, events
   - [View on crates.io](https://crates.io/crates/deckyfx-dioxus-ipc-bridge)

2. **`deckyfx-dioxus-react-integration`** - React integration for Dioxus
   - Version: 0.1.0
   - Features: React container component, asset management
   - [View on crates.io](https://crates.io/crates/deckyfx-dioxus-react-integration)

### npm Package

1. **`@deckyfx/dioxus-react-bridge`** - React client for Dioxus IPC
   - Version: 0.2.1
   - Features: TypeScript types, IPC client, build utilities
   - [View on npmjs.com](https://www.npmjs.com/package/@deckyfx/dioxus-react-bridge)
   - **Latest Updates (v0.2.1)**:
     - ✅ Fixed global types import path
     - ✅ Added Tailwind CSS v4 support
     - ✅ Better error handling in build utility

## Getting Started

### Prerequisites

- **Rust** 1.70+ with cargo (for Rust crates)
- **Bun** 1.0+ or Node.js 18+ (for npm package)
- Basic knowledge of Rust and React/TypeScript

---

## 📦 Step-by-Step Guide: Using Published Modules

### Step 1: Create a New Rust Project

```bash
# Create a new Rust binary project
cargo new my-dioxus-react-app
cd my-dioxus-react-app
```

### Step 2: Add Rust Dependencies

Edit `Cargo.toml` and add the published crates:

```toml
[package]
name = "my-dioxus-react-app"
version = "0.1.0"
edition = "2021"

[dependencies]
# Core Dioxus
dioxus = { version = "0.7.0" }

# Published Dioxus-React integration crates
deckyfx-dioxus-ipc-bridge = "0.1"
deckyfx-dioxus-react-integration = { version = "0.1", features = ["asset-registry"] }

# Required dependencies
serde = { version = "1.0", features = ["derive"] }
serde_json = "1.0"
uuid = { version = "1.18", features = ["v4", "js"] }
chrono = "0.4"
tokio = { version = "1", features = ["time"] }
futures-util = "0.3"

# WASM-specific (for web/mobile)
[target.'cfg(target_arch = "wasm32")'.dependencies]
js-sys = "0.3"
gloo-timers = { version = "0.3", features = ["futures"] }

[features]
default = ["desktop"]
desktop = ["dioxus/desktop"]
web = ["dioxus/web"]
mobile = ["dioxus/mobile"]
```

### Step 3: Create Your Rust Application

Create `src/main.rs`:

```rust
use dioxus::prelude::*;
use deckyfx_dioxus_react_integration::prelude::*;
use deckyfx_dioxus_ipc_bridge::bridge;
use serde_json::json;
use std::time::Duration;

// Embed React bundle
const REACT_BUNDLE: Asset = asset!("/assets/react/bundle.js");

fn main() {
    dioxus::launch(app);
}

fn app() -> Element {
    // Create IPC bridge
    let bridge = IpcBridge::builder()
        .timeout(Duration::from_secs(30))
        .build();

    // Create IPC router with routes
    let router = use_signal(|| {
        IpcRouter::builder()
            .route("POST", "/ping", Box::new(PingHandler))
            .route("POST", "/echo", Box::new(EchoHandler))
            .build()
    });

    // Start router
    use_effect(move || {
        router.read().start();
    });

    // Get bridge script
    let bridge_script = bridge.generate_script();

    rsx! {
        script { dangerous_inner_html: "{bridge_script}" }
        ReactContainer {
            bundle: REACT_BUNDLE,
            mount_id: "react-root".to_string()
        }
    }
}

// Example handler
struct PingHandler;
impl RouteHandler for PingHandler {
    fn handle(&self, _req: &EnrichedRequest) -> Result<IpcResponse, IpcError> {
        Ok(IpcResponse::ok(json!({
            "message": "pong",
            "timestamp": chrono::Utc::now().to_rfc3339()
        })))
    }
}

struct EchoHandler;
impl RouteHandler for EchoHandler {
    fn handle(&self, req: &EnrichedRequest) -> Result<IpcResponse, IpcError> {
        let message = req.body
            .as_ref()
            .and_then(|b| match b {
                RequestBody::Json(json) => json.get("message").and_then(|m| m.as_str()),
                _ => None
            })
            .unwrap_or("empty");

        Ok(IpcResponse::ok(json!({ "echo": message })))
    }
}
```

### Step 4: Create React App Folder

```bash
# Create React app directory
mkdir reactapp
cd reactapp

# Initialize with Bun
bun init -y
```

### Step 5: Install React Dependencies

```bash
# Install React and the published npm package
bun add react react-dom @deckyfx/dioxus-react-bridge

# Install dev dependencies
bun add -d @types/react @types/react-dom typescript
```

### Step 6: Configure package.json

Edit `reactapp/package.json`:

```json
{
  "name": "reactapp",
  "type": "module",
  "scripts": {
    "build": "bun run build.ts"
  },
  "dependencies": {
    "@deckyfx/dioxus-react-bridge": "^0.2.1",
    "react": "^19.2.0",
    "react-dom": "^19.2.0"
  },
  "devDependencies": {
    "@types/react": "^19.2.2",
    "@types/react-dom": "^19.2.2",
    "typescript": "^5.9.3"
  }
}
```

### Step 7: Create Build Script

Create `reactapp/build.ts`:

```typescript
import { buildForDioxus } from '@deckyfx/dioxus-react-bridge/build';

await buildForDioxus({
  entrypoint: './src/index.tsx',
  outdir: './dist',
  outputFilename: 'bundle.js',
  dioxusAssetsPath: '../assets/react',
  minify: true,
  verbose: true,
});
```

### Step 8: Create React App

Create `reactapp/src/index.tsx`:

```typescript
import { createRoot } from 'react-dom/client';
import App from './App';

// Import global type definitions
import '@deckyfx/dioxus-react-bridge/global';

const root = document.getElementById('react-root');
if (root) {
  createRoot(root).render(<App />);
}
```

Create `reactapp/src/App.tsx`:

```typescript
import { useState, useEffect } from 'react';

export default function App() {
  const [message, setMessage] = useState('');

  const handlePing = async () => {
    const response = await window.dioxusBridge.request({
      method: 'POST',
      path: '/ping',
    });
    setMessage(JSON.stringify(response.data));
  };

  const handleEcho = async () => {
    const response = await window.dioxusBridge.request({
      method: 'POST',
      path: '/echo',
      body: { message: 'Hello from React!' },
    });
    setMessage(JSON.stringify(response.data));
  };

  return (
    <div style={{ padding: '20px' }}>
      <h1>Dioxus + React IPC Demo</h1>
      <button onClick={handlePing}>Ping Rust</button>
      <button onClick={handleEcho}>Echo Message</button>
      {message && <pre>{message}</pre>}
    </div>
  );
}
```

### Step 9: Build React App

```bash
cd reactapp
bun run build
```

This will:
- Bundle React app with all dependencies
- Copy bundle to `../assets/react/bundle.js`
- Generate optimized production build

### Step 10: Run Your App

```bash
# Go back to project root
cd ..

# Run as desktop app
cargo run --features desktop

# Or run as web app
cargo run --features web
```

---

## 🎯 Quick Start (Clone This Example)

If you want to skip the manual setup:

```bash
# Clone this example repository
git clone <your-repo-url> my-app
cd my-app

# Install Rust dependencies
cargo build

# Install React dependencies
cd reactapp
bun install

# Build React app
bun run build

# Run the app
cd ..
cargo run --features desktop
```

## IPC Routes

The example includes several IPC routes demonstrating different patterns:

### Request/Response Routes

| Method | Route | Description |
|--------|-------|-------------|
| `POST` | `/ping` | Simple ping-pong with timestamps |
| `POST` | `/echo` | Echo service with text transformations |
| `POST` | `/greeting/:name` | Personalized greeting with path params |
| `GET` | `/assets/:name` | Dynamic asset loading (image, text) |
| `POST` | `/counter/increment` | Increment server-side counter |
| `GET` | `/counter/value` | Get current counter value |

### Event Emission

- `rust:heartbeat` - Server emits every 2 seconds with timestamp
- `rust:counter:update` - Emitted when counter value changes

## Usage Examples

### TypeScript Type Safety

```typescript
import '@deckyfx/dioxus-react-bridge/global';

// window.dioxusBridge is now fully typed!
const response = await window.dioxusBridge.request({
  method: 'POST',
  path: '/greeting/Alice',
  queryParams: { lang: 'es' },
});

console.log(response.data); // { message: "¡Hola, Alice!", ... }
```

### Making IPC Requests

```typescript
import { createBridge } from '@deckyfx/dioxus-react-bridge';

const bridge = createBridge();

// Simple request
const pong = await bridge.request({
  method: 'POST',
  path: '/ping',
  body: { timestamp: new Date().toISOString() },
});

// With path parameters
const greeting = await bridge.request({
  method: 'POST',
  path: '/greeting/Bob',
  queryParams: { lang: 'fr' },
});
```

### Listening to Events

```typescript
// Listen for heartbeat events from Rust
bridge.on('rust:heartbeat', (data) => {
  console.log('Heartbeat:', data.message, data.timestamp);
});

// Listen for counter updates
bridge.on('rust:counter:update', (data) => {
  console.log('Counter updated:', data.count);
});
```

### Emitting Events to Rust

```typescript
// Emit events that Rust can listen to
bridge.emit('react:button:click', {
  button: 'submit',
  timestamp: Date.now(),
});
```

## Build Configuration

The `build.ts` uses the published build utility for a streamlined build process:

```typescript
import { buildForDioxus } from '@deckyfx/dioxus-react-bridge/build';

await buildForDioxus({
  entrypoint: './src/index.tsx',
  outdir: './dist',
  outputFilename: 'bundle.js',
  dioxusAssetsPath: '../assets/react',
  minify: true,
  tailwind: {
    input: './src/App.css',
    output: './src/App.processed.css',
    options: '--minify',
  },
  verbose: true,
});
```

## Development Workflow

1. **Start development:**
   ```bash
   # Terminal 1: Watch and rebuild React app
   cd reactapp
   bun run watch

   # Terminal 2: Run Dioxus app
   cd ..
   cargo run
   ```

2. **Make changes** to React components in `reactapp/src/`

3. **React app rebuilds automatically** and copies to `assets/react/`

4. **Restart Dioxus app** to see changes (hot reload coming soon!)

## Features Demonstrated

### ✅ Request/Response Pattern
- Path parameters (`:name`)
- Query parameters (`?lang=es`)
- JSON request/response bodies
- HTTP-like status codes

### ✅ Event-Driven Communication
- Rust → React events (heartbeat)
- React → Rust events (user actions)
- Bi-directional real-time updates

### ✅ Asset Management
- On-demand asset loading via IPC
- Embedded assets with Dioxus asset system
- Dynamic asset URLs

### ✅ State Management
- Server-side state (counter example)
- Event emission on state changes
- Client-side state synchronization

### ✅ Type Safety
- Full TypeScript type definitions
- Compile-time type checking
- IntelliSense support

## Troubleshooting

### Common Issues

**Issue: `Cannot find module '@deckyfx/dioxus-react-bridge/global'`**
- **Solution**: Make sure you're using version `0.2.1` or later of the npm package
- Update: `bun update @deckyfx/dioxus-react-bridge`

**Issue: `window.dioxusBridge is undefined`**
- **Cause**: Bridge script not loaded before React
- **Solution**: Ensure the bridge script is injected before the React bundle in your Rust code:
  ```rust
  rsx! {
      script { dangerous_inner_html: "{bridge_script}" }
      ReactContainer { ... }
  }
  ```

**Issue: Tailwind CSS not processing**
- **For Tailwind v4**: You don't need the `tailwind` config option. Just use `@import "tailwindcss"` in your CSS
- **For Tailwind v3**: Use the `tailwind` option in `buildForDioxus()`

**Issue: IPC requests failing**
- **Check**: Router is started with `router.read().start()` in `use_effect`
- **Check**: Route handlers are properly registered
- **Debug**: Enable verbose mode in build config to see IPC messages

**Issue: Asset not found errors**
- **Check**: React bundle was built and copied to `assets/react/`
- **Check**: Asset paths use `/assets/` prefix in Rust code
- **Rebuild**: Run `cd reactapp && bun run build`

### Version Compatibility

| Package | Version | Notes |
|---------|---------|-------|
| `deckyfx-dioxus-ipc-bridge` | 0.1.0 | Stable |
| `deckyfx-dioxus-ipc-bridge-macros` | 0.1.0 | Stable |
| `deckyfx-dioxus-react-integration` | 0.1.0 | Stable |
| `@deckyfx/dioxus-react-bridge` | 0.2.1+ | Use latest for bug fixes |
| Dioxus | 0.7.0 | Required |
| React | 16.8.0+ | Hooks required |

## Learn More

### Documentation
- **Dioxus Documentation:** https://dioxuslabs.com/
- **IPC Bridge Crate:** https://crates.io/crates/deckyfx-dioxus-ipc-bridge
- **React Integration Crate:** https://crates.io/crates/deckyfx-dioxus-react-integration
- **npm Package:** https://www.npmjs.com/package/@deckyfx/dioxus-react-bridge

### Example Projects
This repository serves as a complete working example. You can:
1. Clone it as a template for your own projects
2. Study the source code to understand integration patterns
3. Use it as a reference for troubleshooting

## License

MIT OR Apache-2.0
