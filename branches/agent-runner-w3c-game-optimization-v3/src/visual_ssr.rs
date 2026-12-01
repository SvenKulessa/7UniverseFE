use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EmbeddedGraphicStyle {
    pub style_id: &'static str,
    pub label: &'static str,
    pub grok_imagine_prompt: &'static str,
    pub universe7_colors: [&'static str; 7],
    pub ssr_svg_layer: String,
    pub cache_ttl_secs: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Landing3DAndHeroBuddySsrPipeline {
    pub pipeline_id: &'static str,
    pub landing_3d_globe_keyframes: &'static str,
    pub hero_buddy_video_spec: &'static str,
    pub pippi_promo_metadata: PippiPromoEmbed,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PippiPromoEmbed {
    pub agent_id: &'static str,
    pub disclaimer: &'static str,
    pub promo_code: &'static str,
    pub bundle_label: &'static str,
    pub discount_pct: u8,
}

/// Task 2: SSR Visual Embedded Graphic Styles direkt in Rust + Grok Imagine Prompts für W3C-Game & Urkunden
pub fn build_w3c_game_ssr_styles(
    runner_name: &str,
    price_points: &[f32],
    tick: u64,
) -> Vec<EmbeddedGraphicStyle> {
    let palette = [
        "#4ADE80", "#60A5FA", "#F87171", "#F9A8D4", "#F9BF21", "#B794F4", "#67E8F9",
    ];

    let polyline_points: String = price_points
        .iter()
        .enumerate()
        .map(|(i, v)| {
            let x = 24 + (i * 44);
            let y = 140.0 - (v.clamp(0.0, 100.0) * 1.1);
            format!("{x},{y:.1}")
        })
        .collect::<Vec<_>>()
        .join(" ");

    let globe_rot = (tick * 3) % 360;

    vec![
        EmbeddedGraphicStyle {
            style_id: "u7-w3c-globe-shooting-stars",
            label: "W3C-Game: Hero Globe Zero + Shooting Stars + 7Universe Orbit",
            grok_imagine_prompt: "Futuristic deep-space holographic Earth globe surrounded by seven glowing orbital light trails (#4ADE80, #60A5FA, #F87171, #F9A8D4, #F9BF21, #B794F4, #67E8F9) and subtle cyan-gold shooting stars over midnight navy #081229, ultra-sharp glass HUD aesthetic, no copyrighted characters",
            universe7_colors: palette,
            cache_ttl_secs: 60,
            ssr_svg_layer: format!(
                r##"<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 200" data-rot="{globe_rot}"><rect width="400" height="200" fill="#081229"/><circle cx="200" cy="100" r="64" fill="none" stroke="#67E8F9" stroke-width="2"/><circle cx="200" cy="100" r="82" fill="none" stroke="#F9BF21" stroke-dasharray="6 6" stroke-width="1.4"/><path d="M28 38 L120 74 M368 44 L276 82" stroke="#F9A8D4" stroke-width="1.6" stroke-linecap="round"/></svg>"##
            ),
        },
        EmbeddedGraphicStyle {
            style_id: "u7-w3c-price-curve-urkunde",
            label: "W3C-Game & Urkunde: Animierte Kurskurve + Sven Kulessa Signatur",
            grok_imagine_prompt: "Sleek dark holographic fintech certificate card on #081229 backdrop featuring glowing cyan-to-gold ascending price curve trajectory, Universe 7 spectral seal, Hero Buddy armored futuristic runner emblem, and crisp golden handwritten signature 'Sven Kulessa'",
            universe7_colors: palette,
            cache_ttl_secs: 60,
            ssr_svg_layer: format!(
                r##"<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 180"><rect width="420" height="180" rx="16" fill="#081229" stroke="#67E8F9" stroke-opacity="0.45"/><polyline fill="none" stroke="#F9BF21" stroke-width="3" points="{polyline_points}"/><text x="24" y="28" fill="#67E8F9" font-family="monospace" font-size="12">RUNNER: {runner_name} · CODE: Schlawiner</text><text x="24" y="164" fill="#F9BF21" font-family="cursive" font-size="16">Sven Kulessa</text></svg>"##
            ),
        },
        EmbeddedGraphicStyle {
            style_id: "u7-hero-buddy-frame",
            label: "Hero Buddy Video & W3C Sprite Frame (Pippi Promo Embedded)",
            grok_imagine_prompt: "Original futuristic armored cyber-runner Hero Buddy sprinting over neon cyan-gold data track above glowing globe under 7 spectral moons, W3C Canvas sprite sheet ready, #Agentrunner capital-ai.online",
            universe7_colors: palette,
            cache_ttl_secs: 60,
            ssr_svg_layer: format!(
                r##"<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="#081229"/><path d="M160 32 L188 86 L160 132 L132 86 Z" fill="#67E8F9" fill-opacity="0.22" stroke="#F9BF21" stroke-width="2"/><text x="16" y="166" fill="#F9A8D4" font-family="monospace" font-size="10">PIPI FIKTIV · PROMO: Schlawiner (100% / 2W DEMO)</text></svg>"##
            ),
        },
    ]
}

/// SSR-bezogene Pipeline für 3D-Landingpage-Animation & Hero Buddy Videos (PUBLICATION=HOLD)
pub fn get_ssr_3d_and_hero_buddy_pipeline() -> Landing3DAndHeroBuddySsrPipeline {
    Landing3DAndHeroBuddySsrPipeline {
        pipeline_id: "u7-ssr-3d-landing-hero-buddy-v3",
        landing_3d_globe_keyframes: "WGPU / WebGL2 Instanced Orbit @ 60fps -> Valkey 8 Frame Digest Cache (60s TTL)",
        hero_buddy_video_spec: "SmartClip 1080x1080 / 20s MP4 Pre-Render via Vie-SSR Queue (PUBLICATION=HOLD)",
        pippi_promo_metadata: PippiPromoEmbed {
            agent_id: "pippi-agent-fictional",
            disclaimer: "Fiktive Spielmission – keine reale Vermisstenmeldung.",
            promo_code: "Schlawiner",
            bundle_label: "Enterprise Bundle mit Learning Hub Paket (2 Wochen frei)",
            discount_pct: 100,
        },
    }
}

pub fn compute_frame_digest(svg: &str) -> String {
    let mut hasher = Sha256::new();
    hasher.update(svg.as_bytes());
    hex::encode(hasher.finalize())
}
