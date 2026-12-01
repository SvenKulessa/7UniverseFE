use redis::AsyncCommands;
use serde::{Deserialize, Serialize};
use tokio::sync::broadcast;
use tokio::time::{interval, Duration};

use crate::visual_ssr::{build_w3c_game_ssr_styles, compute_frame_digest};

pub const VISUAL_FRAME_TTL_SECS: u64 = 60; // 60s TTL für Visual-Frames in Valkey 8

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct W3cEdgeFrame {
    pub tick: u64,
    pub frame_hash: String,
    pub delta_ms: f32,
    pub canvas_webgl_uniforms: [f32; 4], // [orbit_angle, pulse_energy, light_year_progress, curve_peak]
    pub ssr_svg_preview: String,
    pub grok_imagine_prompt: &'static str,
}

/// Edge-Worker Game-Loop:
/// - Berechnet deterministische W3C Canvas/WebGL Uniforms komplett serverseitig im Edge-Worker.
/// - Kein I/O pro Frame gegen Postgres/LLM; Valkey-8 Cache-Update asynchron mit 60s TTL.
/// - Client-Browser empfängt kompakte Frame-Deltas per WebSocket -> 0 Frame-Hänger.
pub async fn run_w3c_edge_frame_loop(
    tx: broadcast::Sender<W3cEdgeFrame>,
    mut valkey_opt: Option<redis::aio::ConnectionManager>,
    mut shutdown_rx: broadcast::Receiver<()>,
) {
    let mut ticker = interval(Duration::from_millis(16)); // ~60 FPS W3C Edge Tick
    ticker.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Skip);
    let mut tick: u64 = 0;

    loop {
        tokio::select! {
            _ = shutdown_rx.recv() => {
                tracing::info!("W3C Edge-Worker Loop sauber beendet.");
                break;
            }
            _ = ticker.tick() => {
                tick = tick.wrapping_add(1);
                let phase = (tick as f32 * 0.04).sin() * 0.5 + 0.5;
                let curve = [42.0, 48.0, 51.0, 63.0, 59.0, 74.0, 82.0 + phase * 10.0];
                let styles = build_w3c_game_ssr_styles("AgentRunner-Edge", &curve, tick);
                let primary = &styles[0];
                let frame_hash = compute_frame_digest(&primary.ssr_svg_layer);

                let frame = W3cEdgeFrame {
                    tick,
                    frame_hash: frame_hash.clone(),
                    delta_ms: 16.67,
                    canvas_webgl_uniforms: [
                        ((tick * 2) % 360) as f32,
                        phase,
                        ((tick % 600) as f32) / 600.0,
                        curve[6],
                    ],
                    ssr_svg_preview: primary.ssr_svg_layer.clone(),
                    grok_imagine_prompt: primary.grok_imagine_prompt,
                };

                // Nur alle 30 Frames (0.5s) asynchron nach Valkey 8 mit 60s TTL schreiben -> zero frame I/O stall
                if tick % 30 == 0 {
                    if let Some(conn) = valkey_opt.as_mut() {
                        let key = format!("u7:game:frame:{frame_hash}");
                        if let Ok(payload) = serde_json::to_string(&frame) {
                            let _: Result<(), _> = conn.set_ex(key, payload, VISUAL_FRAME_TTL_SECS).await;
                        }
                    }
                }

                let _ = tx.send(frame);
            }
        }
    }
}
