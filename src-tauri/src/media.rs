use base64::Engine;
use serde::{Deserialize, Serialize};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};
use tauri::{AppHandle, Emitter};
use tokio::sync::mpsc;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ColorPalette {
    pub primary: String,
    pub secondary: String,
    pub glow: String,
    pub accent_rgb: [u8; 3],
}

impl Default for ColorPalette {
    fn default() -> Self {
        Self {
            primary: "#818cf8".to_string(),
            secondary: "#22d3ee".to_string(),
            glow: "rgba(129, 140, 248, 0.72)".to_string(),
            accent_rgb: [129, 140, 248],
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MediaSessionInfo {
    pub id: String,
    pub display_name: String,
    pub is_playing: bool,
    pub title: String,
    pub artist: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MediaStatePayload {
    pub has_session: bool,
    pub source_id: String,
    pub source_name: String,
    pub selected_source_id: Option<String>,
    pub sessions: Vec<MediaSessionInfo>,
    pub title: String,
    pub artist: String,
    pub album: String,
    pub is_playing: bool,
    pub playback_status: String,
    pub playback_rate: f64,
    pub position_ms: u64,
    pub duration_ms: u64,
    pub album_art_data_url: Option<String>,
    pub palette: ColorPalette,
    pub track_signature: String,
}

impl Default for MediaStatePayload {
    fn default() -> Self {
        Self {
            has_session: false,
            source_id: String::new(),
            source_name: String::new(),
            selected_source_id: None,
            sessions: Vec::new(),
            title: String::new(),
            artist: String::new(),
            album: String::new(),
            is_playing: false,
            playback_status: "Closed".to_string(),
            playback_rate: 1.0,
            position_ms: 0,
            duration_ms: 0,
            album_art_data_url: None,
            palette: ColorPalette::default(),
            track_signature: String::new(),
        }
    }
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct MediaPositionPayload {
    pub position_ms: u64,
    pub duration_ms: u64,
    pub is_playing: bool,
    pub playback_rate: f64,
}

#[derive(Debug)]
pub enum MediaCommand {
    SelectSource(Option<String>),
    PlayPause,
    NextTrack,
    PreviousTrack,
    Refresh,
}

pub struct MediaEngineHandle {
    pub tx: mpsc::UnboundedSender<MediaCommand>,
    pub latest_state: Arc<Mutex<MediaStatePayload>>,
}

impl MediaEngineHandle {
    pub fn get_state(&self) -> MediaStatePayload {
        self.latest_state
            .lock()
            .map(|s| s.clone())
            .unwrap_or_default()
    }
}

pub fn format_source_name(app_id: &str) -> String {
    let lower = app_id.to_lowercase();
    if lower.contains("spotify") {
        "Spotify".to_string()
    } else if lower.contains("applemusic") || lower.contains("apple.music") {
        "Apple Music".to_string()
    } else if lower.contains("chrome") {
        "Google Chrome".to_string()
    } else if lower.contains("msedge") || lower.contains("edge") {
        "Microsoft Edge".to_string()
    } else if lower.contains("firefox") {
        "Firefox".to_string()
    } else if lower.contains("brave") {
        "Brave".to_string()
    } else if lower.contains("opera") {
        "Opera".to_string()
    } else if lower.contains("vlc") {
        "VLC Media Player".to_string()
    } else if lower.contains("foobar") {
        "foobar2000".to_string()
    } else if lower.contains("tidal") {
        "TIDAL".to_string()
    } else if lower.contains("zunemusic") || lower.contains("mediaplayer") {
        "Windows Media Player".to_string()
    } else if lower.contains("ytmusic") || lower.contains("youtube") {
        "YouTube Music".to_string()
    } else {
        // Strip path / .exe / package suffix cleanly
        let clean = app_id
            .rsplit(['\\', '/', '!'])
            .next()
            .unwrap_or(app_id)
            .trim_end_matches(".exe")
            .trim_end_matches(".EXE");
        if clean.is_empty() {
            "Media Player".to_string()
        } else {
            clean.to_string()
        }
    }
}

fn rgb_to_hex(r: u8, g: u8, b: u8) -> String {
    format!("#{:02x}{:02x}{:02x}", r, g, b)
}

fn extract_palette(image_bytes: &[u8]) -> ColorPalette {
    let Ok(img) = image::load_from_memory(image_bytes) else {
        return ColorPalette::default();
    };
    let small = img.thumbnail_exact(24, 24).to_rgb8();

    let mut best_primary: (f32, [u8; 3]) = (-1.0, [129, 140, 248]);
    let mut best_secondary: (f32, [u8; 3]) = (-1.0, [34, 211, 238]);
    let mut r_sum: u64 = 0;
    let mut g_sum: u64 = 0;
    let mut b_sum: u64 = 0;
    let mut count: u64 = 0;

    for px in small.pixels() {
        let [r, g, b] = px.0;
        r_sum += r as u64;
        g_sum += g as u64;
        b_sum += b as u64;
        count += 1;

        let rf = r as f32 / 255.0;
        let gf = g as f32 / 255.0;
        let bf = b as f32 / 255.0;
        let max = rf.max(gf).max(bf);
        let min = rf.min(gf).min(bf);
        let l = (max + min) * 0.5;
        let sat = if (max - min).abs() < 0.001 {
            0.0
        } else {
            (max - min) / (1.0 - (2.0 * l - 1.0).abs())
        };

        // Favor saturated, moderately bright colors so text glow pops over dark or light wallpapers
        let lum_score = 1.0 - (l - 0.58).abs() * 1.6;
        let score = sat * 1.4 + lum_score.max(0.0);

        if score > best_primary.0 && l > 0.22 && l < 0.88 {
            // Check color distance before demoting primary to secondary
            let dr = (r as i32 - best_primary.1[0] as i32).abs();
            let dg = (g as i32 - best_primary.1[1] as i32).abs();
            let db = (b as i32 - best_primary.1[2] as i32).abs();
            if dr + dg + db > 95 && best_primary.0 > best_secondary.0 {
                best_secondary = best_primary;
            }
            best_primary = (score, [r, g, b]);
        } else if score > best_secondary.0 && l > 0.22 && l < 0.88 {
            let dr = (r as i32 - best_primary.1[0] as i32).abs();
            let dg = (g as i32 - best_primary.1[1] as i32).abs();
            let db = (b as i32 - best_primary.1[2] as i32).abs();
            if dr + dg + db > 95 {
                best_secondary = (score, [r, g, b]);
            }
        }
    }

    let primary = if best_primary.0 > 0.25 {
        best_primary.1
    } else if count > 0 {
        [
            ((r_sum / count).max(90).min(235)) as u8,
            ((g_sum / count).max(90).min(235)) as u8,
            ((b_sum / count).max(110).min(245)) as u8,
        ]
    } else {
        [129, 140, 248]
    };

    let secondary = if best_secondary.0 > 0.2 {
        best_secondary.1
    } else {
        [
            primary[2].saturating_add(24),
            primary[0].saturating_add(16),
            primary[1].saturating_add(36),
        ]
    };

    ColorPalette {
        primary: rgb_to_hex(primary[0], primary[1], primary[2]),
        secondary: rgb_to_hex(secondary[0], secondary[1], secondary[2]),
        glow: format!("rgba({}, {}, {}, 0.78)", primary[0], primary[1], primary[2]),
        accent_rgb: primary,
    }
}

fn encode_thumbnail(bytes: &[u8]) -> (Option<String>, ColorPalette) {
    if bytes.is_empty() {
        return (None, ColorPalette::default());
    }
    let mime = if bytes.starts_with(&[0x89, 0x50, 0x4E, 0x47]) {
        "image/png"
    } else if bytes.starts_with(&[0xFF, 0xD8]) {
        "image/jpeg"
    } else if bytes.starts_with(b"RIFF") {
        "image/webp"
    } else {
        "image/png"
    };
    let palette = extract_palette(bytes);
    let b64 = base64::engine::general_purpose::STANDARD.encode(bytes);
    (Some(format!("data:{};base64,{}", mime, b64)), palette)
}

pub fn start_media_engine(app: AppHandle) -> MediaEngineHandle {
    let (tx, rx) = mpsc::unbounded_channel::<MediaCommand>();
    let latest_state = Arc::new(Mutex::new(MediaStatePayload::default()));
    let state_clone = Arc::clone(&latest_state);

    #[cfg(windows)]
    {
        std::thread::spawn(move || {
            windows_gsmtc::run_loop(app, rx, state_clone);
        });
    }

    #[cfg(not(windows))]
    {
        let _ = (app, rx, state_clone);
    }

    MediaEngineHandle { tx, latest_state }
}

#[cfg(windows)]
mod windows_gsmtc {
    use super::*;
    use crate::store::make_track_signature;
    use std::sync::mpsc as std_mpsc;
    use windows::Foundation::{EventRegistrationToken, TypedEventHandler};
    use windows::Media::Control::{
        GlobalSystemMediaTransportControlsSession as Session,
        GlobalSystemMediaTransportControlsSessionManager as SessionManager,
        GlobalSystemMediaTransportControlsSessionPlaybackStatus as PlaybackStatus,
        MediaPropertiesChangedEventArgs, PlaybackInfoChangedEventArgs, SessionsChangedEventArgs,
        TimelinePropertiesChangedEventArgs,
    };
    use windows::Storage::Streams::DataReader;
    use windows::Win32::System::Com::{CoInitializeEx, COINIT_MULTITHREADED};

    #[derive(Debug)]
    enum InternalSignal {
        SessionsChanged,
        MediaPropertiesChanged,
        PlaybackInfoChanged,
        TimelineChanged,
    }

    struct ActiveBindings {
        session: Session,
        source_id: String,
        media_token: Option<EventRegistrationToken>,
        playback_token: Option<EventRegistrationToken>,
        timeline_token: Option<EventRegistrationToken>,
    }

    impl ActiveBindings {
        fn unbind(&mut self) {
            if let Some(tok) = self.media_token.take() {
                let _ = self.session.RemoveMediaPropertiesChanged(tok);
            }
            if let Some(tok) = self.playback_token.take() {
                let _ = self.session.RemovePlaybackInfoChanged(tok);
            }
            if let Some(tok) = self.timeline_token.take() {
                let _ = self.session.RemoveTimelinePropertiesChanged(tok);
            }
        }
    }

    struct TimelineClock {
        anchor_pos_ms: u64,
        anchor_instant: Instant,
        duration_ms: u64,
        is_playing: bool,
        playback_rate: f64,
        last_track_key: String,
        last_reported_pos_ms: u64,
        last_reported_updated_ticks: i64,
    }

    fn current_utc_filetime_ticks() -> i64 {
        use std::time::{SystemTime, UNIX_EPOCH};
        // Seconds between 1601-01-01 (Windows FILETIME epoch) and 1970-01-01 (Unix epoch)
        const EPOCH_DIFF_SECS: u64 = 11_644_473_600;
        let unix_dur = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default();
        let total_secs = unix_dur.as_secs() + EPOCH_DIFF_SECS;
        (total_secs as i64) * 10_000_000 + (unix_dur.subsec_nanos() as i64) / 100
    }

    impl TimelineClock {
        fn new() -> Self {
            Self {
                anchor_pos_ms: 0,
                anchor_instant: Instant::now(),
                duration_ms: 0,
                is_playing: false,
                playback_rate: 1.0,
                last_track_key: String::new(),
                last_reported_pos_ms: u64::MAX,
                last_reported_updated_ticks: 0,
            }
        }

        fn interpolated_ms(&self) -> u64 {
            if !self.is_playing {
                return self.anchor_pos_ms;
            }
            let elapsed_ms =
                self.anchor_instant.elapsed().as_secs_f64() * 1000.0 * self.playback_rate;
            let raw = self.anchor_pos_ms as f64 + elapsed_ms;
            let clamped = if self.duration_ms > 0 {
                raw.min(self.duration_ms as f64)
            } else {
                raw
            };
            clamped.max(0.0).round() as u64
        }

        fn update_from_session(
            &mut self,
            session: &Session,
            track_key: &str,
            is_playing: bool,
            rate: f64,
        ) {
            let safe_rate = if rate > 0.05 && rate <= 4.0 { rate } else { 1.0 };
            let track_changed = track_key != self.last_track_key;
            let was_playing = self.is_playing;

            if let Ok(tl) = session.GetTimelineProperties() {
                let pos_ticks = tl.Position().map(|t| t.Duration).unwrap_or(0).max(0);
                let end_ticks = tl.EndTime().map(|t| t.Duration).unwrap_or(0).max(0);
                let updated_ticks = tl.LastUpdatedTime().map(|d| d.UniversalTime).unwrap_or(0);
                let pos_ms = (pos_ticks / 10_000) as u64;
                let end_ms = (end_ticks / 10_000) as u64;

                self.duration_ms = end_ms;

                let os_timeline_changed = track_changed
                    || pos_ms != self.last_reported_pos_ms
                    || (updated_ticks != 0 && updated_ticks != self.last_reported_updated_ticks);

                if os_timeline_changed {
                    self.last_track_key = track_key.to_string();
                    self.last_reported_pos_ms = pos_ms;
                    self.last_reported_updated_ticks = updated_ticks;

                    // Compensate for the age of GSMTC's LastUpdatedTime when playing
                    let mut effective_pos = pos_ms as f64;
                    if is_playing && updated_ticks > 0 {
                        let now_ticks = current_utc_filetime_ticks();
                        let age_ms = (now_ticks - updated_ticks) as f64 / 10_000.0;
                        // Only apply age compensation if sane (0ms..15min)
                        if age_ms > 0.0 && age_ms < 900_000.0 {
                            effective_pos += age_ms * safe_rate;
                        }
                    }
                    if end_ms > 0 {
                        effective_pos = effective_pos.min(end_ms as f64);
                    }

                    self.anchor_pos_ms = effective_pos.max(0.0).round() as u64;
                    self.anchor_instant = Instant::now();
                } else if was_playing != is_playing || (self.playback_rate - safe_rate).abs() > 0.01
                {
                    // Stale OS position, but playback paused/resumed or rate changed:
                    // preserve our smooth interpolated position instead of snapping back!
                    self.anchor_pos_ms = self.interpolated_ms();
                    self.anchor_instant = Instant::now();
                }

                self.is_playing = is_playing;
                self.playback_rate = safe_rate;
            } else {
                if was_playing != is_playing {
                    self.anchor_pos_ms = self.interpolated_ms();
                    self.anchor_instant = Instant::now();
                }
                self.is_playing = is_playing;
                self.playback_rate = safe_rate;
            }
        }
    }

    fn read_thumbnail_bytes(session: &Session) -> Option<Vec<u8>> {
        let props = session.TryGetMediaPropertiesAsync().ok()?.get().ok()?;
        let thumb_ref = props.Thumbnail().ok()?;
        let stream = thumb_ref.OpenReadAsync().ok()?.get().ok()?;
        let size = stream.Size().ok()?;
        if size == 0 || size > 15_000_000 {
            return None;
        }
        let reader = DataReader::CreateDataReader(&stream).ok()?;
        let loaded = reader.LoadAsync(size as u32).ok()?.get().ok()?;
        let mut buf = vec![0u8; loaded as usize];
        reader.ReadBytes(&mut buf).ok()?;
        Some(buf)
    }

    fn status_to_string(status: PlaybackStatus) -> (&'static str, bool) {
        match status {
            PlaybackStatus::Playing => ("Playing", true),
            PlaybackStatus::Paused => ("Paused", false),
            PlaybackStatus::Stopped => ("Stopped", false),
            PlaybackStatus::Changing => ("Changing", false),
            PlaybackStatus::Opened => ("Opened", false),
            _ => ("Closed", false),
        }
    }

    fn list_sessions(manager: &SessionManager) -> Vec<(Session, MediaSessionInfo)> {
        let mut out = Vec::new();
        if let Ok(sessions) = manager.GetSessions() {
            let count = sessions.Size().unwrap_or(0);
            for i in 0..count {
                if let Ok(s) = sessions.GetAt(i) {
                    let id = s
                        .SourceAppUserModelId()
                        .map(|h| h.to_string_lossy())
                        .unwrap_or_default();
                    let is_playing = s
                        .GetPlaybackInfo()
                        .and_then(|p| p.PlaybackStatus())
                        .map(|st| st == PlaybackStatus::Playing)
                        .unwrap_or(false);
                    let (title, artist) = s
                        .TryGetMediaPropertiesAsync()
                        .ok()
                        .and_then(|op| op.get().ok())
                        .map(|p| {
                            (
                                p.Title().map(|h| h.to_string_lossy()).unwrap_or_default(),
                                p.Artist().map(|h| h.to_string_lossy()).unwrap_or_default(),
                            )
                        })
                        .unwrap_or_default();

                    let info = MediaSessionInfo {
                        display_name: format_source_name(&id),
                        id,
                        is_playing,
                        title,
                        artist,
                    };
                    out.push((s, info));
                }
            }
        }
        out
    }

    fn choose_session<'a>(
        manager: &SessionManager,
        sessions: &'a [(Session, MediaSessionInfo)],
        selected_source: &Option<String>,
    ) -> Option<(Session, String)> {
        if let Some(target_id) = selected_source {
            if let Some((s, info)) = sessions.iter().find(|(_, i)| &i.id == target_id) {
                return Some((s.clone(), info.id.clone()));
            }
        }
        // Auto-follow: prefer any actively playing session, then Windows' current session, then first available
        if let Some((s, info)) = sessions.iter().find(|(_, i)| i.is_playing) {
            return Some((s.clone(), info.id.clone()));
        }
        if let Ok(curr) = manager.GetCurrentSession() {
            let id = curr
                .SourceAppUserModelId()
                .map(|h| h.to_string_lossy())
                .unwrap_or_default();
            return Some((curr, id));
        }
        sessions.first().map(|(s, i)| (s.clone(), i.id.clone()))
    }

    fn bind_session(
        session: Session,
        source_id: String,
        sig_tx: &std_mpsc::Sender<InternalSignal>,
    ) -> ActiveBindings {
        let tx1 = sig_tx.clone();
        let media_token = session
            .MediaPropertiesChanged(&TypedEventHandler::<Session, MediaPropertiesChangedEventArgs>::new(
                move |_, _| {
                    let _ = tx1.send(InternalSignal::MediaPropertiesChanged);
                    Ok(())
                },
            ))
            .ok();

        let tx2 = sig_tx.clone();
        let playback_token = session
            .PlaybackInfoChanged(&TypedEventHandler::<Session, PlaybackInfoChangedEventArgs>::new(
                move |_, _| {
                    let _ = tx2.send(InternalSignal::PlaybackInfoChanged);
                    Ok(())
                },
            ))
            .ok();

        let tx3 = sig_tx.clone();
        let timeline_token = session
            .TimelinePropertiesChanged(&TypedEventHandler::<Session, TimelinePropertiesChangedEventArgs>::new(
                move |_, _| {
                    let _ = tx3.send(InternalSignal::TimelineChanged);
                    Ok(())
                },
            ))
            .ok();

        ActiveBindings {
            session,
            source_id,
            media_token,
            playback_token,
            timeline_token,
        }
    }

    pub fn run_loop(
        app: AppHandle,
        mut cmd_rx: mpsc::UnboundedReceiver<MediaCommand>,
        latest_state: Arc<Mutex<MediaStatePayload>>,
    ) {
        unsafe {
            let _ = CoInitializeEx(None, COINIT_MULTITHREADED);
        }

        let manager = loop {
            match SessionManager::RequestAsync().and_then(|op| op.get()) {
                Ok(m) => break m,
                Err(_) => std::thread::sleep(Duration::from_secs(2)),
            }
        };

        let (sig_tx, sig_rx) = std_mpsc::channel::<InternalSignal>();
        let sig_tx_sessions = sig_tx.clone();
        let _sessions_token = manager.SessionsChanged(
            &TypedEventHandler::<SessionManager, SessionsChangedEventArgs>::new(move |_, _| {
                let _ = sig_tx_sessions.send(InternalSignal::SessionsChanged);
                Ok(())
            }),
        );

        let mut selected_source: Option<String> = None;
        let mut active: Option<ActiveBindings> = None;
        let mut clock = TimelineClock::new();
        let mut last_art_key = String::new();
        let mut cached_art: (Option<String>, ColorPalette) = (None, ColorPalette::default());
        let mut last_full_sync = Instant::now() - Duration::from_secs(10);
        let mut last_tick_emit = Instant::now();

        let rebuild_and_emit = |active_ref: &mut Option<ActiveBindings>,
                                    clock_ref: &mut TimelineClock,
                                    selected_ref: &Option<String>,
                                    last_art_key_ref: &mut String,
                                    cached_art_ref: &mut (Option<String>, ColorPalette),
                                    force_rebind: bool,
                                    refresh_art: bool| {
            let sessions_vec = list_sessions(&manager);
            let session_infos: Vec<MediaSessionInfo> =
                sessions_vec.iter().map(|(_, i)| i.clone()).collect();

            let chosen = choose_session(&manager, &sessions_vec, selected_ref);
            let need_rebind = force_rebind
                || match (&active_ref, &chosen) {
                    (Some(a), Some((_, id))) => &a.source_id != id,
                    (None, Some(_)) => true,
                    (Some(_), None) => true,
                    (None, None) => false,
                };

            if need_rebind {
                if let Some(mut old) = active_ref.take() {
                    old.unbind();
                }
                if let Some((sess, id)) = chosen {
                    *active_ref = Some(bind_session(sess, id, &sig_tx));
                }
            }

            let payload = if let Some(bound) = active_ref.as_ref() {
                let (title, artist, album) = bound
                    .session
                    .TryGetMediaPropertiesAsync()
                    .ok()
                    .and_then(|op| op.get().ok())
                    .map(|p| {
                        (
                            p.Title().map(|h| h.to_string_lossy()).unwrap_or_default(),
                            p.Artist().map(|h| h.to_string_lossy()).unwrap_or_default(),
                            p.AlbumTitle().map(|h| h.to_string_lossy()).unwrap_or_default(),
                        )
                    })
                    .unwrap_or_default();

                let (status_str, is_playing, rate) = bound
                    .session
                    .GetPlaybackInfo()
                    .map(|info| {
                        let st = info
                            .PlaybackStatus()
                            .unwrap_or(PlaybackStatus::Closed);
                        let (s, playing) = status_to_string(st);
                        let r = info
                            .PlaybackRate()
                            .ok()
                            .and_then(|v| v.Value().ok())
                            .unwrap_or(1.0);
                        (s, playing, r)
                    })
                    .unwrap_or(("Closed", false, 1.0));

                let art_key = format!("{}|{}|{}|{}", bound.source_id, title, artist, album);
                clock_ref.update_from_session(&bound.session, &art_key, is_playing, rate);

                if refresh_art || art_key != *last_art_key_ref {
                    *last_art_key_ref = art_key;
                    *cached_art_ref = read_thumbnail_bytes(&bound.session)
                        .map(|bytes| encode_thumbnail(&bytes))
                        .unwrap_or_else(|| (None, ColorPalette::default()));
                }

                let track_signature = make_track_signature(&title, &artist, clock_ref.duration_ms);

                MediaStatePayload {
                    has_session: true,
                    source_id: bound.source_id.clone(),
                    source_name: format_source_name(&bound.source_id),
                    selected_source_id: selected_ref.clone(),
                    sessions: session_infos,
                    title,
                    artist,
                    album,
                    is_playing,
                    playback_status: status_str.to_string(),
                    playback_rate: clock_ref.playback_rate,
                    position_ms: clock_ref.interpolated_ms(),
                    duration_ms: clock_ref.duration_ms,
                    album_art_data_url: cached_art_ref.0.clone(),
                    palette: cached_art_ref.1.clone(),
                    track_signature,
                }
            } else {
                clock_ref.is_playing = false;
                clock_ref.anchor_pos_ms = 0;
                clock_ref.duration_ms = 0;
                MediaStatePayload {
                    selected_source_id: selected_ref.clone(),
                    sessions: session_infos,
                    ..MediaStatePayload::default()
                }
            };

            if let Ok(mut guard) = latest_state.lock() {
                *guard = payload.clone();
            }
            let _ = app.emit("media-state", &payload);
        };

        // Initial state sync
        rebuild_and_emit(
            &mut active,
            &mut clock,
            &selected_source,
            &mut last_art_key,
            &mut cached_art,
            true,
            true,
        );

        loop {
            let mut need_full_sync = false;
            let mut force_rebind = false;
            let mut refresh_art = false;

            // Drain commands from frontend
            while let Ok(cmd) = cmd_rx.try_recv() {
                match cmd {
                    MediaCommand::SelectSource(src) => {
                        selected_source = src;
                        need_full_sync = true;
                        force_rebind = true;
                        refresh_art = true;
                    }
                    MediaCommand::PlayPause => {
                        if let Some(a) = &active {
                            let _ = a.session.TryTogglePlayPauseAsync();
                        }
                    }
                    MediaCommand::NextTrack => {
                        if let Some(a) = &active {
                            let _ = a.session.TrySkipNextAsync();
                        }
                    }
                    MediaCommand::PreviousTrack => {
                        if let Some(a) = &active {
                            let _ = a.session.TrySkipPreviousAsync();
                        }
                    }
                    MediaCommand::Refresh => {
                        need_full_sync = true;
                        refresh_art = true;
                    }
                }
            }

            // Drain GSMTC events
            while let Ok(sig) = sig_rx.try_recv() {
                match sig {
                    InternalSignal::SessionsChanged => {
                        need_full_sync = true;
                        force_rebind = true;
                    }
                    InternalSignal::MediaPropertiesChanged => {
                        need_full_sync = true;
                        refresh_art = true;
                    }
                    InternalSignal::PlaybackInfoChanged => {
                        need_full_sync = true;
                    }
                    InternalSignal::TimelineChanged => {
                        if let Some(a) = &active {
                            let current_key = last_art_key.clone();
                            clock.update_from_session(
                                &a.session,
                                &current_key,
                                clock.is_playing,
                                clock.playback_rate,
                            );
                            let pos_payload = MediaPositionPayload {
                                position_ms: clock.interpolated_ms(),
                                duration_ms: clock.duration_ms,
                                is_playing: clock.is_playing,
                                playback_rate: clock.playback_rate,
                            };
                            let _ = app.emit("media-position", &pos_payload);
                        }
                    }
                }
            }

            // Safety-net periodic resync every 1.5s in case a browser (Chrome/Edge) misses a session event
            if last_full_sync.elapsed() >= Duration::from_millis(1500) {
                need_full_sync = true;
            }

            if need_full_sync {
                last_full_sync = Instant::now();
                rebuild_and_emit(
                    &mut active,
                    &mut clock,
                    &selected_source,
                    &mut last_art_key,
                    &mut cached_art,
                    force_rebind,
                    refresh_art,
                );
            }

            // High-precision 20ms timeline interpolation emit while playing
            if clock.is_playing && last_tick_emit.elapsed() >= Duration::from_millis(20) {
                last_tick_emit = Instant::now();
                let pos_payload = MediaPositionPayload {
                    position_ms: clock.interpolated_ms(),
                    duration_ms: clock.duration_ms,
                    is_playing: true,
                    playback_rate: clock.playback_rate,
                };
                let _ = app.emit("media-position", &pos_payload);
            }

            std::thread::sleep(Duration::from_millis(16));
        }
    }
}
