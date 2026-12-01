use redis::AsyncCommands;
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AgentRunnerState {
    pub runner_id: String,
    pub owner_id: String,
    pub sector: String,
    pub stage: String,
    pub pippi_found: bool,
    pub promo_code: String,
    pub deep_file_protection: bool,
    pub updated_unix_ms: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SkillUploadInspection {
    pub file_name: String,
    pub sha256: String,
    pub accepted_in_sandbox: bool,
    pub warnings: Vec<String>,
    pub cache_key: String,
}

pub const AGENT_STATE_TTL_SECS: u64 = 300; // 5 Min TTL gemäß Valkey-8-Strategie

/// Persistiert AgentRunner-State mit 5 Min TTL in Valkey 8 (kein synchroner DB-Hit pro Frame)
pub async fn save_agent_state_valkey(
    conn: &mut redis::aio::ConnectionManager,
    state: &AgentRunnerState,
) -> Result<(), redis::RedisError> {
    let key = format!("u7:agent:state:{}", state.runner_id);
    let json = serde_json::to_string(state).unwrap_or_default();
    let _: () = conn.set_ex(key, json, AGENT_STATE_TTL_SECS).await?;
    Ok(())
}

pub async fn load_agent_state_valkey(
    conn: &mut redis::aio::ConnectionManager,
    runner_id: &str,
) -> Result<Option<AgentRunnerState>, redis::RedisError> {
    let key = format!("u7:agent:state:{runner_id}");
    let raw: Option<String> = conn.get(key).await?;
    Ok(raw.and_then(|s| serde_json::from_str::<AgentRunnerState>(&s).ok()))
}

/// Deep File Protection + Agent Skill Upload Sandbox Prüfung (NETWORK=DENY, CREDENTIALS=DENY)
pub fn inspect_uploaded_agent_skill(file_name: &str, raw_content: &str) -> SkillUploadInspection {
    let mut hasher = Sha256::new();
    hasher.update(raw_content.as_bytes());
    let sha256 = hex::encode(hasher.finalize());

    let lower = raw_content.to_lowercase();
    let mut warnings = Vec::new();
    for needle in [
        "ignore previous",
        "system prompt",
        "fetch(",
        "curl ",
        "wget ",
        "process.env",
        "rm -rf",
        "authorization:",
    ] {
        if lower.contains(needle) {
            warnings.push(format!("Blocked sandbox pattern: {needle}"));
        }
    }

    let ext_ok = file_name.ends_with(".md") || file_name.ends_with(".json");
    if !ext_ok {
        warnings.push("Only SKILL.md (.md) or .json manifests permitted".to_string());
    }

    SkillUploadInspection {
        file_name: file_name.to_string(),
        sha256: sha256.clone(),
        accepted_in_sandbox: warnings.is_empty(),
        warnings,
        cache_key: format!("u7:skill:sandbox:{sha256}"),
    }
}
