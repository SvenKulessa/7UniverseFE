use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct OptimizeTagVersion {
    pub version: &'static str,
    pub tag: &'static str,
    pub target_subsystem: &'static str,
    pub system_prompt_optimizer: &'static str,
    pub constraints: Vec<&'static str>,
}

/// Task 3: Erste 3 /optimize-Tag-Versionen (System-Prompt-Optimierer)
pub fn get_optimize_tag_versions() -> [OptimizeTagVersion; 3] {
    [
        OptimizeTagVersion {
            version: "v1.0.0-io-zero",
            tag: "/optimize:ZERO_FRAME_IO",
            target_subsystem: "W3C-Game + Valkey 8 Edge-Worker",
            system_prompt_optimizer: "Eliminiere synchrones Disk-/DB-I/O im 60-FPS Render-Loop. Halte alle W3C-Canvas/WebGL Game-Frames für exakt 60s unter u7:game:frame:<hash> in Valkey 8 (allkeys-lru, 70% RAM). Nutze tokio::select! für non-blocking WebSocket-Deltas unter spawn_limit=64.",
            constraints: vec![
                "NO_CLIENT_FRAME_HANGS",
                "VALKEY_FRAME_TTL=60s",
                "TOKIO_SPAWN_LIMIT=64",
            ],
        },
        OptimizeTagVersion {
            version: "v2.0.0-jamba-gate",
            tag: "/optimize:JAMBA_MOE_GATE",
            target_subsystem: "Jamba Hybrid Mamba-SSM (1M Context) + ChatGPT Beta Bridge",
            system_prompt_optimizer: "Route Echtzeit-Spielereignisse strikt am LLM vorbei. Aktiviere Jamba-MoE (75% linearer Mamba-SSM Scan, 25% Top-2 MoE) ausschließlich für RAG-Retrieval, Finanz-Simulator und Visual Intelligence. Delegiere ausschließlich Urkunden- und Growth-API-Reasoning an ChatGPT Beta.",
            constraints: vec![
                "MOE_EXPERTS=25%",
                "SLOW_TASKS_ONLY",
                "CHATGPT_BETA_REASONING_ONLY",
            ],
        },
        OptimizeTagVersion {
            version: "v3.0.0-ssr-pippi-shield",
            tag: "/optimize:SSR_DEEP_PROTECT",
            target_subsystem: "SSR Visual Embedded + Pippi Promo + Deep File Protection + Skill Upload",
            system_prompt_optimizer: "Kapsele alle SSR Visual Embedded Graphic Styles (Hero Buddy, Price Curve, Globe+Shooting Stars, Sven Kulessa Signatur) deterministisch in Rust mit Grok-Imagine-Prompts. Erzwinge Deep File Protection (SHA-256 + NETWORK=DENY) für jeden Agent Skill Upload (SKILL.md/JSON) und bewahre Pippi Promo-Metadaten (Schlawiner, DEMO_ONLY, PUBLICATION=HOLD).",
            constraints: vec![
                "DEEP_FILE_PROTECTION=STRICT",
                "SKILL_UPLOAD_SANDBOX=UNTRUSTED_DATA",
                "PIPPI_PROMO_CODE=Schlawiner",
                "PUBLICATION=HOLD",
            ],
        },
    ]
}
