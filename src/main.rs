use dioxus::prelude::*;
use deckyfx_dioxus_react_integration::prelude::*;
use deckyfx_dioxus_ipc_bridge::bridge;
use futures_util::stream::StreamExt;
use serde_json::json;
use std::time::Duration;

// Embedded assets using Dioxus asset system
const REACT_BUNDLE: Asset = asset!("/assets/react/bundle.js");

fn main() {
    dioxus::launch(app);
}

fn app() -> Element {
    // Create IPC bridge with custom timeout
    let bridge = IpcBridge::builder()
        .timeout(Duration::from_secs(30))
        .build();

    // Create IPC router with sample routes
    let router = use_signal(|| {
        IpcRouter::builder()
            // 1. Dynamic Asset Loading
            .route("GET", "/assets/:name", Box::new(AssetHandler))

            // 2. Ping-Pong Request/Response
            .route("POST", "/ping", Box::new(PingHandler))
            .route("POST", "/echo", Box::new(EchoHandler))

            // 3. Greeting with path params
            .route("POST", "/greeting/:name", Box::new(GreetingHandler))

            // 4. Counter state management
            .route("POST", "/counter/increment", Box::new(CounterHandler))
            .route("GET", "/counter/value", Box::new(CounterValueHandler))

            .build()
    });

    // Counter state for state management demo (unused - state managed in handler)
    let mut counter = use_signal(|| 0i32);

    // Start router and background tasks - must run once on mount
    use_effect(move || {
        // Start the router's eval loop to listen for messages from JS
        router.read().start();

        // Start background task that emits events every 2 seconds
        // Desktop version uses tokio::time::sleep
        #[cfg(not(target_arch = "wasm32"))]
        spawn(async move {
            let mut count = 0u32;
            loop {
                tokio::time::sleep(Duration::from_secs(2)).await;
                count += 1;

                // Emit heartbeat event to React
                bridge::emit("rust:heartbeat", json!({
                    "timestamp": chrono::Utc::now().to_rfc3339(),
                    "message": format!("Heartbeat #{}", count),
                    "count": count
                }));
            }
        });

        // Web version uses gloo_timers
        #[cfg(target_arch = "wasm32")]
        {
            use gloo_timers::future::TimeoutFuture;

            spawn(async move {
                let mut count = 0u32;
                loop {
                    TimeoutFuture::new(2000).await;
                    count += 1;

                    // Get timestamp using web APIs
                    let timestamp = js_sys::Date::new_0().to_iso_string().as_string().unwrap_or_default();

                    // Emit heartbeat event to React
                    bridge::emit("rust:heartbeat", json!({
                        "timestamp": timestamp,
                        "message": format!("Heartbeat #{}", count),
                        "count": count
                    }));
                }
            });
        }
    });

    // Handle counter increment (unused coroutine - keeping for future use)
    // State is managed directly in the CounterHandler for this demo
    #[allow(unused_variables)]
    let counter_coroutine = use_coroutine(move |mut rx: UnboundedReceiver<String>| async move {
        while let Some(msg) = rx.next().await {
            if msg == "increment" {
                let new_value = counter.read().wrapping_add(1);
                *counter.write() = new_value;
            }
        }
    });

    // Get the bridge initialization script
    let bridge_script = bridge.generate_script();

    rsx! {
        // Inject bridge script before React loads
        script { dangerous_inner_html: "{bridge_script}" }
        ReactContainer {
            bundle: REACT_BUNDLE,
            mount_id: "react-root".to_string()
        }
    }
}

// ========== Helper Functions ==========

/// Get current timestamp in ISO 8601 format
/// Works on both desktop (using chrono) and web (using js_sys)
fn get_timestamp() -> String {
    #[cfg(not(target_arch = "wasm32"))]
    {
        chrono::Utc::now().to_rfc3339()
    }

    #[cfg(target_arch = "wasm32")]
    {
        js_sys::Date::new_0().to_iso_string().as_string().unwrap_or_default()
    }
}

// ========== Route Handlers ==========

/// Handler for dynamic asset loading
/// GET /assets/:name
/// Returns embedded assets based on name parameter using Dioxus asset system
///
/// Assets are loaded on-demand at runtime - no pre-registration needed!
struct AssetHandler;

impl RouteHandler for AssetHandler {
    fn handle(&self, req: &EnrichedRequest) -> Result<IpcResponse, IpcError> {
        let name = req.path_param("name")
            .ok_or_else(|| IpcError::BadRequest("Missing asset name".to_string()))?;

        match name.as_str() {
            "image" => {
                // Load asset on-demand - Dioxus resolves the path at runtime
                let asset = asset!("/assets/sample.png");
                let asset_url = asset.to_string();

                Ok(IpcResponse::ok(json!({
                    "name": "sample.png",
                    "type": "image/png",
                    "width": 104,
                    "height": 104,
                    "data": asset_url,
                    "message": "Embedded image asset loaded on-demand via Dioxus asset system"
                })))
            }
            "text" => {
                // Load text asset on-demand
                let asset = asset!("/assets/sample.txt");

                // For web/WASM: Return URL, browser can fetch it
                // For desktop: Could read file, but URL approach is more consistent
                let asset_url = asset.to_string();

                Ok(IpcResponse::ok(json!({
                    "name": "sample.txt",
                    "type": "text/plain",
                    "data": asset_url,
                    "message": "Embedded text asset URL provided - fetch via browser or desktop webview"
                })))
            }
            _ => {
                Ok(IpcResponse::not_found(&format!("Asset '{}' not found", name)))
            }
        }
    }
}

/// Handler for ping-pong communication
/// POST /ping
/// Returns pong with timestamp
struct PingHandler;

impl RouteHandler for PingHandler {
    fn handle(&self, req: &EnrichedRequest) -> Result<IpcResponse, IpcError> {
        let timestamp = get_timestamp();
        let client_time = req.body
            .as_ref()
            .and_then(|b| match b {
                RequestBody::Json(json) => json.get("timestamp").and_then(|t| t.as_str()),
                _ => None
            })
            .unwrap_or("unknown");

        Ok(IpcResponse::ok(json!({
            "message": "pong",
            "server_timestamp": timestamp,
            "client_timestamp": client_time,
            "round_trip": "calculated_by_client"
        })))
    }
}

/// Handler for echo service
/// POST /echo
/// Echoes back the received message
struct EchoHandler;

impl RouteHandler for EchoHandler {
    fn handle(&self, req: &EnrichedRequest) -> Result<IpcResponse, IpcError> {
        let message = req.body
            .as_ref()
            .and_then(|b| match b {
                RequestBody::Json(json) => json.get("message").and_then(|m| m.as_str()),
                _ => None
            })
            .unwrap_or("(empty message)");

        Ok(IpcResponse::ok(json!({
            "echo": message,
            "length": message.len(),
            "reversed": message.chars().rev().collect::<String>(),
            "uppercase": message.to_uppercase()
        })))
    }
}

/// Handler for personalized greeting
/// POST /greeting/:name
/// Returns personalized greeting with path parameter
struct GreetingHandler;

impl RouteHandler for GreetingHandler {
    fn handle(&self, req: &EnrichedRequest) -> Result<IpcResponse, IpcError> {
        let name = req.path_param("name")
            .ok_or_else(|| IpcError::BadRequest("Missing name parameter".to_string()))?;

        let language = req.query_param("lang").map(|s| s.as_str()).unwrap_or("en");

        let greeting = match language {
            "es" => format!("¡Hola, {}!", name),
            "fr" => format!("Bonjour, {}!", name),
            "de" => format!("Hallo, {}!", name),
            "ja" => format!("こんにちは, {}!", name),
            _ => format!("Hello, {}!", name),
        };

        Ok(IpcResponse::ok(json!({
            "message": greeting,
            "name": name,
            "language": language,
            "timestamp": get_timestamp()
        })))
    }
}

// Shared global counter for demo purposes
// In a real app, you'd use proper state management (e.g., Arc<Mutex<T>>)
static mut GLOBAL_COUNTER: i32 = 0;

/// Handler for counter increment
/// POST /counter/increment
/// Increments server-side counter and emits event
struct CounterHandler;

impl RouteHandler for CounterHandler {
    fn handle(&self, _req: &EnrichedRequest) -> Result<IpcResponse, IpcError> {
        #[allow(static_mut_refs)]
        unsafe {
            GLOBAL_COUNTER += 1;

            // Emit counter update event
            bridge::emit("rust:counter:update", json!({
                "count": GLOBAL_COUNTER,
                "timestamp": get_timestamp()
            }));

            Ok(IpcResponse::ok(json!({
                "count": GLOBAL_COUNTER,
                "message": "Counter incremented"
            })))
        }
    }
}

/// Handler for getting current counter value
/// GET /counter/value
/// Returns current counter value
struct CounterValueHandler;

impl RouteHandler for CounterValueHandler {
    fn handle(&self, _req: &EnrichedRequest) -> Result<IpcResponse, IpcError> {
        #[allow(static_mut_refs)]
        unsafe {
            Ok(IpcResponse::ok(json!({
                "count": GLOBAL_COUNTER
            })))
        }
    }
}
