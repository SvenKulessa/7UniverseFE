use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
pub enum SlowTaskKind {
    RagRetrieval,
    FinanzSimulator,
    VisualIntelligence,
    UrkundenReasoning,
    GrowthApiReasoning,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct JambaBlockConfig {
    pub total_layers: usize,
    pub mamba_ssm_ratio: f32,      // 75% lineare Mamba-SSM Schichten
    pub attention_ratio: f32,      // 25% Transformer Attention Schichten
    pub moe_active_experts: usize, // Top-2 von 8 Experten (25% MoE)
    pub max_context_tokens: usize, // 1_000_000 Langkontext
}

impl Default for JambaBlockConfig {
    fn default() -> Self {
        Self {
            total_layers: 32,
            mamba_ssm_ratio: 0.75,
            attention_ratio: 0.25,
            moe_active_experts: 2,
            max_context_tokens: 1_000_000,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MoeRoutingDecision {
    pub task: SlowTaskKind,
    pub selected_experts: Vec<u8>,
    pub use_mamba_linear_scan: bool,
    pub delegate_chatgpt_beta: bool,
    pub ssm_state_cache_key: String,
}

/// Jamba-MoE Router:
/// - Echtzeit Game-Frames werden NIEMALS über Jamba geroutet (0-I/O Hot-Path in game_w3c.rs).
/// - Nur langsame Tasks (RAG, Finanz-Simulator, Visual Intelligence) nutzen interleaved Mamba-SSM + 25% MoE.
/// - ChatGPT Beta wird ausschließlich bei Transformer-Reasoning (Urkunden, Growth API) zugeschaltet.
pub fn route_slow_task(
    config: &JambaBlockConfig,
    task: SlowTaskKind,
    prompt_payload: &str,
) -> MoeRoutingDecision {
    let mut hasher = Sha256::new();
    hasher.update(prompt_payload.as_bytes());
    let digest = hex::encode(hasher.finalize());

    let expert_a = (digest.as_bytes()[0] % 8) as u8;
    let expert_b = ((expert_a + 3) % 8) as u8;

    let delegate_chatgpt_beta = matches!(
        task,
        SlowTaskKind::UrkundenReasoning | SlowTaskKind::GrowthApiReasoning
    );

    MoeRoutingDecision {
        task,
        selected_experts: vec![expert_a, expert_b]
            .into_iter()
            .take(config.moe_active_experts)
            .collect(),
        use_mamba_linear_scan: !delegate_chatgpt_beta,
        delegate_chatgpt_beta,
        ssm_state_cache_key: format!("u7:jamba:ssm:{}", &digest[..16]),
    }
}

/// Simuliert einen linearen O(N) Mamba-SSM State-Scan über Langkontext-Chunks
pub fn mamba_selective_scan_step(prev_state: &[f32; 8], signal_energy: f32) -> [f32; 8] {
    let mut next = [0.0f32; 8];
    let decay = 0.85f32;
    for (i, val) in prev_state.iter().enumerate() {
        let delta = (signal_energy * ((i as f32 + 1.0) * 0.125)).tanh();
        next[i] = (*val * decay) + (1.0 - decay) * delta;
    }
    next
}
