mod agent_runner;
mod game_w3c;
mod jamba_moe;
mod optimize_tags;
mod visual_ssr;

use std::sync::Arc;
use axum::{
    extract::{
        ws::{Message, WebSocket, WebSocketUpgrade},
        State,
    },
    response::IntoResponse,
    routing::{get, post},
    Json, Router,
};
use serde::{Deserialize, Serialize};
use tokio::sync::{broadcast, Semaphore};

use crate::agent_runner::{
    inspect_uploaded_agent_skill, load_agent_state_valkey, save_agent_state_valkey,
    AgentRunnerState, SkillUploadInspection,
};
use crate::game_w3c::{run_w3c_edge_frame_loop, W3cEdgeFrame};
use crate::jamba_moe::{route_slow_task, JambaBlockConfig, MoeRoutingDecision, SlowTaskKind};
use crate::optimize_tags::{get_optimize_tag_versions, OptimizeTagVersion};
use crate::visual_ssr::{
    build_w3c_game_ssr_styles, get_ssr_3d_and_hero_buddy_pipeline, EmbeddedGraphicStyle,
    Landing3DAndHeroBuddySsrPipeline,
};

const TOKIO_SPAWN_LIMIT: usize = 64;

#[derive(Clone)]
struct AppState {
    spawn_gate: Arc<Semaphore>,
    frame_tx: broadcast::Sender<W3cEdgeFrame>,
    valkey: Option<redis::aio::ConnectionManager>,
    jamba_cfg: JambaBlockConfig,
}

#[derive(Deserialize)]
struct SlowTaskRequest {
    task: SlowTaskKind,
    payload: String,
}

#[derive(Deserialize)]
struct SkillUploadRequest {
    file_name: String,
    content: String,
}

#[derive(Serialize)]
struct HealthResponse {
    status: &'static str,
    spawn_limit: usize,
    valkey_connected: bool,
    pippi_promo_code: &'static str,
    deep_file_protection: &'static str,
}

async fn health(State(st): State<AppState>) -> Json<HealthResponse> {
    Json(HealthResponse {
        status: "ok",
        spawn_limit: TOKIO_SPAWN_LIMIT,
        valkey_connected: st.valkey.is_some(),
        pippi_promo_code: "Schlawiner",
        deep_file_protection: "STRICT (NETWORK=DENY, CREDENTIALS=DENY)",
    })
}

async fn ws_game_stream(
    ws: WebSocketUpgrade,
    State(st): State<AppState>,
) -> impl IntoResponse {
    ws.on_upgrade(move |socket| handle_w3c_ws(socket, st))
}

async fn handle_w3c_ws(mut socket: WebSocket, st: AppState) {
    let Ok(_permit) = st.spawn_gate.clone().try_acquire_owned() else {
        let _ = socket.send(Message::Text("SPAWN_LIMIT_REACHED".into())).await;
        return;
    };
    let mut rx = st.frame_tx.subscribe();

    loop {
        tokio::select! {
            Ok(frame) = rx.recv() => {
                if let Ok(json) = serde_json::to_string(&frame) {
                    if socket.send(Message::Text(json.into())).await.is_err() {
                        break;
                    }
                }
            }
            incoming = socket.recv() => {
                match incoming {
                    Some(Ok(Message::Close(_))) | None => break,
                    Some(Ok(_)) => {} // Ping/Input wird asynchron verarbeitet ohne Frame-Lock
                    Some(Err(_)) => break,
                }
            }
        }
    }
}

async fn post_jamba_slow_task(
    State(st): State<AppState>,
    Json(req): Json<SlowTaskRequest>,
) -> Json<MoeRoutingDecision> {
    Json(route_slow_task(&st.jamba_cfg, req.task, &req.payload))
}

async fn post_agent_skill_upload(
    Json(req): Json<SkillUploadRequest>,
) -> Json<SkillUploadInspection> {
    Json(inspect_uploaded_agent_skill(&req.file_name, &req.content))
}

async fn get_ssr_styles() -> Json<(Vec<EmbeddedGraphicStyle>, Landing3DAndHeroBuddySsrPipeline)> {
    let styles = build_w3c_game_ssr_styles("AgentRunner", &[52.0, 61.0, 68.0, 79.0, 88.0], 12);
    let pipeline = get_ssr_3d_and_hero_buddy_pipeline();
    Json((styles, pipeline))
}

async fn get_optimize_tags() -> Json<[OptimizeTagVersion; 3]> {
    Json(get_optimize_tag_versions())
}

async fn post_agent_state(
    State(mut st): State<AppState>,
    Json(payload): Json<AgentRunnerState>,
) -> Json<serde_json::Value> {
    if let Some(conn) = st.valkey.as_mut() {
        let saved = save_agent_state_valkey(conn, &payload).await.is_ok();
        let reloaded = load_agent_state_valkey(conn, &payload.runner_id)
            .await
            .ok()
            .flatten();
        return Json(serde_json::json!({ "saved": saved, "state": reloaded }));
    }
    Json(serde_json::json!({ "saved": false, "reason": "VALKEY_OFFLINE_FALLBACK" }))
}

#[tokio::main(flavor = "multi_thread", worker_threads = 4)]
async fn main() {
    tracing_subscriber::fmt::init();

    let valkey_url = std::env::var("VALKEY_URL").unwrap_or_else(|_| "redis://127.0.0.1:6379".into());
    let valkey = match redis::Client::open(valkey_url) {
        Ok(client) => redis::aio::ConnectionManager::new(client).await.ok(),
        Err(_) => None,
    };

    let (frame_tx, _) = broadcast::channel::<W3cEdgeFrame>(128);
    let (shutdown_tx, shutdown_rx) = broadcast::channel::<()>(2);

    let spawn_gate = Arc::new(Semaphore::new(TOKIO_SPAWN_LIMIT));
    let frame_tx_bg = frame_tx.clone();
    let valkey_bg = valkey.clone();

    if let Ok(permit) = spawn_gate.clone().try_acquire_owned() {
        tokio::spawn(async move {
            let _hold = permit;
            run_w3c_edge_frame_loop(frame_tx_bg, valkey_bg, shutdown_rx).await;
        });
    }

    let state = AppState {
        spawn_gate,
        frame_tx,
        valkey,
        jamba_cfg: JambaBlockConfig::default(),
    };

    let app = Router::new()
        .route("/healthz", get(health))
        .route("/ws/w3c-game", get(ws_game_stream))
        .route("/api/jamba/slow-task", post(post_jamba_slow_task))
        .route("/api/skills/upload-inspect", post(post_agent_skill_upload))
        .route("/api/ssr/visual-styles", get(get_ssr_styles))
        .route("/api/optimize/tags", get(get_optimize_tags))
        .route("/api/agent/state", post(post_agent_state))
        .with_state(state);

    let listener = tokio::net::TcpListener::bind("0.0.0.0:8080")
        .await
        .expect("bind 0.0.0.0:8080");
    tracing::info!("AgentRunner Rust-Bridge + W3C Edge-Worker bereit auf :8080");

    axum::serve(listener, app)
        .with_graceful_shutdown(async move {
            let _ = tokio::signal::ctrl_c().await;
            let _ = shutdown_tx.send(());
        })
        .await
        .expect("axum serve");
}
