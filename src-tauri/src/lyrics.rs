use crate::store::{make_track_signature, LyricFetchResult, StoreState};
use reqwest::Client;
use serde::Deserialize;
use std::time::Duration;

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct LrclibRecord {
    synced_lyrics: Option<String>,
    plain_lyrics: Option<String>,
    instrumental: Option<bool>,
    duration: Option<f64>,
}

fn clean_query_title(raw: &str) -> String {
    // Strip common YouTube / browser suffixes like "(Official Video)", "[Lyrics]", etc.
    let mut cleaned = raw.to_string();
    for marker in [
        "(Official Video)",
        "(Official Music Video)",
        "(Official Audio)",
        "(Lyrics)",
        "[Official Video]",
        "[Official Audio]",
        "[Lyrics]",
        "- Topic",
    ] {
        cleaned = cleaned.replace(marker, "");
    }
    cleaned.trim().to_string()
}

pub async fn fetch_lyrics_for_track(
    store: &StoreState,
    title: &str,
    artist: &str,
    album: &str,
    duration_ms: u64,
) -> Result<LyricFetchResult, String> {
    let signature = make_track_signature(title, artist, duration_ms);

    // 1. Check user-imported custom subtitles first
    if let Some(custom) = store.get_custom_lyrics(&signature) {
        return Ok(LyricFetchResult {
            source: "custom".to_string(),
            format: custom.format,
            synced_lyrics: Some(custom.content),
            plain_lyrics: None,
            instrumental: false,
            track_signature: signature,
            file_name: Some(custom.file_name),
        });
    }

    // 2. Check local cache
    if let Some(cached) = store.get_cached_lyrics(&signature) {
        return Ok(cached);
    }

    let cleaned_title = clean_query_title(title);
    let cleaned_artist = clean_query_title(artist);
    if cleaned_title.is_empty() {
        return Ok(LyricFetchResult {
            source: "none".to_string(),
            format: "lrc".to_string(),
            synced_lyrics: None,
            plain_lyrics: None,
            instrumental: false,
            track_signature: signature,
            file_name: None,
        });
    }

    let client = Client::builder()
        .timeout(Duration::from_secs(8))
        .user_agent("VoxelVerse/1.0.0 (Windows Desktop Lyrics Visualizer)")
        .build()
        .map_err(|e| e.to_string())?;

    // 3. Primary lookup: LRCLIB exact /api/get
    let duration_secs = (duration_ms as f64 / 1000.0).round() as u64;
    let mut query_params: Vec<(&str, String)> = vec![
        ("track_name", cleaned_title.clone()),
        ("artist_name", cleaned_artist.clone()),
    ];
    if !album.trim().is_empty() {
        query_params.push(("album_name", album.trim().to_string()));
    }
    if duration_secs > 0 {
        query_params.push(("duration", duration_secs.to_string()));
    }

    if let Ok(resp) = client
        .get("https://lrclib.net/api/get")
        .query(&query_params)
        .send()
        .await
    {
        if resp.status().is_success() {
            if let Ok(rec) = resp.json::<LrclibRecord>().await {
                if rec.synced_lyrics.is_some()
                    || rec.plain_lyrics.is_some()
                    || rec.instrumental.unwrap_or(false)
                {
                    let res = LyricFetchResult {
                        source: "lrclib".to_string(),
                        format: if rec.synced_lyrics.is_some() {
                            "lrc".to_string()
                        } else {
                            "plain".to_string()
                        },
                        synced_lyrics: rec.synced_lyrics,
                        plain_lyrics: rec.plain_lyrics,
                        instrumental: rec.instrumental.unwrap_or(false),
                        track_signature: signature.clone(),
                        file_name: None,
                    };
                    store.cache_lyrics(signature, res.clone());
                    return Ok(res);
                }
            }
        }
    }

    // 4. Fallback: LRCLIB fuzzy /api/search
    let search_q = if cleaned_artist.is_empty() {
        cleaned_title.clone()
    } else {
        format!("{} {}", cleaned_artist, cleaned_title)
    };

    if let Ok(resp) = client
        .get("https://lrclib.net/api/search")
        .query(&[("q", search_q)])
        .send()
        .await
    {
        if resp.status().is_success() {
            if let Ok(records) = resp.json::<Vec<LrclibRecord>>().await {
                let target_dur = duration_ms as f64 / 1000.0;
                // Prefer records with synced_lyrics and closest duration
                let best = records.into_iter().min_by(|a, b| {
                    let a_synced = a.synced_lyrics.as_ref().map(|s| !s.trim().is_empty()).unwrap_or(false);
                    let b_synced = b.synced_lyrics.as_ref().map(|s| !s.trim().is_empty()).unwrap_or(false);
                    match (a_synced, b_synced) {
                        (true, false) => std::cmp::Ordering::Less,
                        (false, true) => std::cmp::Ordering::Greater,
                        _ => {
                            let da = a.duration.map(|d| (d - target_dur).abs()).unwrap_or(999.0);
                            let db = b.duration.map(|d| (d - target_dur).abs()).unwrap_or(999.0);
                            da.partial_cmp(&db).unwrap_or(std::cmp::Ordering::Equal)
                        }
                    }
                });

                if let Some(rec) = best {
                    let res = LyricFetchResult {
                        source: "lrclib-search".to_string(),
                        format: if rec.synced_lyrics.is_some() {
                            "lrc".to_string()
                        } else {
                            "plain".to_string()
                        },
                        synced_lyrics: rec.synced_lyrics,
                        plain_lyrics: rec.plain_lyrics,
                        instrumental: rec.instrumental.unwrap_or(false),
                        track_signature: signature.clone(),
                        file_name: None,
                    };
                    store.cache_lyrics(signature, res.clone());
                    return Ok(res);
                }
            }
        }
    }

    Ok(LyricFetchResult {
        source: "none".to_string(),
        format: "lrc".to_string(),
        synced_lyrics: None,
        plain_lyrics: None,
        instrumental: false,
        track_signature: signature,
        file_name: None,
    })
}
