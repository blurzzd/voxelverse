use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::fs;
use std::path::PathBuf;
use std::sync::Mutex;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CustomLyricRecord {
    pub content: String,
    pub format: String,
    pub file_name: String,
    pub updated_at: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LyricFetchResult {
    pub source: String, // "custom" | "lrclib" | "lrclib-search" | "none"
    pub format: String, // "lrc" | "srt" | "vtt" | "plain"
    pub synced_lyrics: Option<String>,
    pub plain_lyrics: Option<String>,
    pub instrumental: bool,
    pub track_signature: String,
    pub file_name: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct AppStoreData {
    pub settings: Option<serde_json::Value>,
    pub track_offsets: HashMap<String, i64>,
    pub custom_lyrics: HashMap<String, CustomLyricRecord>,
    pub cached_lyrics: HashMap<String, LyricFetchResult>,
}

pub struct StoreState {
    path: PathBuf,
    data: Mutex<AppStoreData>,
}

impl StoreState {
    pub fn load(app_data_dir: PathBuf) -> Self {
        let _ = fs::create_dir_all(&app_data_dir);
        let path = app_data_dir.join("voxelverse_data.json");
        let data = fs::read_to_string(&path)
            .ok()
            .and_then(|raw| serde_json::from_str::<AppStoreData>(&raw).ok())
            .unwrap_or_default();

        Self {
            path,
            data: Mutex::new(data),
        }
    }

    fn persist_locked(&self, data: &AppStoreData) {
        if let Ok(json) = serde_json::to_string_pretty(data) {
            let tmp = self.path.with_extension("json.tmp");
            if fs::write(&tmp, json).is_ok() {
                let _ = fs::rename(&tmp, &self.path);
            }
        }
    }

    pub fn get_settings(&self) -> Option<serde_json::Value> {
        self.data.lock().ok().and_then(|d| d.settings.clone())
    }

    pub fn save_settings(&self, settings: serde_json::Value) {
        if let Ok(mut d) = self.data.lock() {
            d.settings = Some(settings);
            self.persist_locked(&d);
        }
    }

    pub fn get_track_offset(&self, signature: &str) -> i64 {
        self.data
            .lock()
            .ok()
            .and_then(|d| d.track_offsets.get(signature).copied())
            .unwrap_or(0)
    }

    pub fn set_track_offset(&self, signature: String, offset_ms: i64) {
        let clamped = offset_ms.clamp(-5000, 5000);
        if let Ok(mut d) = self.data.lock() {
            if clamped == 0 {
                d.track_offsets.remove(&signature);
            } else {
                d.track_offsets.insert(signature, clamped);
            }
            self.persist_locked(&d);
        }
    }

    pub fn get_custom_lyrics(&self, signature: &str) -> Option<CustomLyricRecord> {
        self.data
            .lock()
            .ok()
            .and_then(|d| d.custom_lyrics.get(signature).cloned())
    }

    pub fn save_custom_lyrics(&self, signature: String, record: CustomLyricRecord) {
        if let Ok(mut d) = self.data.lock() {
            d.custom_lyrics.insert(signature, record);
            self.persist_locked(&d);
        }
    }

    pub fn clear_custom_lyrics(&self, signature: &str) {
        if let Ok(mut d) = self.data.lock() {
            d.custom_lyrics.remove(signature);
            self.persist_locked(&d);
        }
    }

    pub fn get_cached_lyrics(&self, signature: &str) -> Option<LyricFetchResult> {
        self.data
            .lock()
            .ok()
            .and_then(|d| d.cached_lyrics.get(signature).cloned())
    }

    pub fn cache_lyrics(&self, signature: String, result: LyricFetchResult) {
        if let Ok(mut d) = self.data.lock() {
            // Keep cache bounded at 150 tracks
            if d.cached_lyrics.len() > 150 {
                if let Some(first_key) = d.cached_lyrics.keys().next().cloned() {
                    d.cached_lyrics.remove(&first_key);
                }
            }
            d.cached_lyrics.insert(signature, result);
            self.persist_locked(&d);
        }
    }
}

pub fn make_track_signature(title: &str, artist: &str, duration_ms: u64) -> String {
    let norm = |s: &str| -> String {
        s.to_lowercase()
            .chars()
            .filter(|c| c.is_alphanumeric() || c.is_whitespace())
            .collect::<String>()
            .split_whitespace()
            .collect::<Vec<_>>()
            .join(" ")
    };
    let dur_bucket = (duration_ms / 2000) * 2; // 2-second tolerance bucket
    format!("{}|{}|{}", norm(title), norm(artist), dur_bucket)
}
