mod lyrics;
mod media;
mod store;
mod window_layer;

use media::{MediaCommand, MediaEngineHandle, MediaStatePayload};
use std::sync::atomic::{AtomicBool, Ordering};
use std::time::{SystemTime, UNIX_EPOCH};
use store::{CustomLyricRecord, LyricFetchResult, StoreState};
use tauri::menu::{Menu, MenuItem, PredefinedMenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{AppHandle, Emitter, Manager, State};
use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Modifiers, Shortcut, ShortcutState};

pub struct LockState {
    pub click_through: AtomicBool,
}

#[tauri::command]
fn get_media_state(media: State<'_, MediaEngineHandle>) -> MediaStatePayload {
    media.get_state()
}

#[tauri::command]
fn select_media_source(
    source_id: Option<String>,
    media: State<'_, MediaEngineHandle>,
) -> Result<(), String> {
    media
        .tx
        .send(MediaCommand::SelectSource(source_id))
        .map_err(|e| e.to_string())
}

#[tauri::command]
fn media_control(action: String, media: State<'_, MediaEngineHandle>) -> Result<(), String> {
    let cmd = match action.as_str() {
        "play_pause" => MediaCommand::PlayPause,
        "next" => MediaCommand::NextTrack,
        "previous" => MediaCommand::PreviousTrack,
        "refresh" => MediaCommand::Refresh,
        _ => return Err(format!("Unknown media action: {}", action)),
    };
    media.tx.send(cmd).map_err(|e| e.to_string())
}

#[tauri::command]
async fn fetch_lyrics(
    title: String,
    artist: String,
    album: String,
    duration_ms: u64,
    store: State<'_, StoreState>,
) -> Result<LyricFetchResult, String> {
    lyrics::fetch_lyrics_for_track(&store, &title, &artist, &album, duration_ms).await
}

#[tauri::command]
fn get_settings(store: State<'_, StoreState>) -> Option<serde_json::Value> {
    store.get_settings()
}

#[tauri::command]
fn save_settings(settings: serde_json::Value, store: State<'_, StoreState>) {
    store.save_settings(settings);
}

#[tauri::command]
fn get_track_offset(signature: String, store: State<'_, StoreState>) -> i64 {
    store.get_track_offset(&signature)
}

#[tauri::command]
fn set_track_offset(signature: String, offset_ms: i64, store: State<'_, StoreState>) {
    store.set_track_offset(signature, offset_ms);
}

#[tauri::command]
fn save_custom_lyrics(
    signature: String,
    content: String,
    format: String,
    file_name: String,
    store: State<'_, StoreState>,
) {
    let updated_at = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0);
    store.save_custom_lyrics(
        signature,
        CustomLyricRecord {
            content,
            format,
            file_name,
            updated_at,
        },
    );
}

#[tauri::command]
fn clear_custom_lyrics(signature: String, store: State<'_, StoreState>) {
    store.clear_custom_lyrics(&signature);
}

#[tauri::command]
fn set_window_layer(app: AppHandle, mode: String) -> Result<(), String> {
    let win = app
        .get_webview_window("main")
        .ok_or_else(|| "Main window not found".to_string())?;
    window_layer::apply_window_layer(&win, &mode)
}

#[tauri::command]
fn set_click_through(
    app: AppHandle,
    locked: bool,
    lock_state: State<'_, LockState>,
) -> Result<(), String> {
    let win = app
        .get_webview_window("main")
        .ok_or_else(|| "Main window not found".to_string())?;
    window_layer::apply_click_through(&win, locked)?;
    lock_state.click_through.store(locked, Ordering::SeqCst);
    let _ = app.emit("click-through-changed", locked);
    Ok(())
}

#[tauri::command]
fn get_click_through(lock_state: State<'_, LockState>) -> bool {
    lock_state.click_through.load(Ordering::SeqCst)
}

fn toggle_click_through_internal(app: &AppHandle) {
    let lock_state = app.state::<LockState>();
    let next = !lock_state.click_through.load(Ordering::SeqCst);
    if let Some(win) = app.get_webview_window("main") {
        if window_layer::apply_click_through(&win, next).is_ok() {
            lock_state.click_through.store(next, Ordering::SeqCst);
            let _ = app.emit("click-through-changed", next);
        }
    }
}

fn setup_tray(app: &AppHandle) -> Result<(), Box<dyn std::error::Error>> {
    let show_hide = MenuItem::with_id(app, "toggle_visibility", "Show / Hide VoxelVerse", true, None::<&str>)?;
    let toggle_lock = MenuItem::with_id(
        app,
        "toggle_lock",
        "Toggle Click-Through Lock (Ctrl+Shift+L)",
        true,
        None::<&str>,
    )?;
    let sep1 = PredefinedMenuItem::separator(app)?;
    let mode_overlay = MenuItem::with_id(app, "mode_overlay", "Mode: Floating Overlay", true, None::<&str>)?;
    let mode_pill = MenuItem::with_id(app, "mode_pill", "Mode: Compact Pill", true, None::<&str>)?;
    let mode_full = MenuItem::with_id(app, "mode_fullscreen", "Mode: Full-Screen Visualizer", true, None::<&str>)?;
    let sep2 = PredefinedMenuItem::separator(app)?;
    let layer_top = MenuItem::with_id(app, "layer_topmost", "Layer: Always on Top", true, None::<&str>)?;
    let layer_desktop = MenuItem::with_id(app, "layer_desktop", "Layer: Pin to Desktop", true, None::<&str>)?;
    let open_settings = MenuItem::with_id(app, "open_settings", "Open Customization Studio", true, None::<&str>)?;
    let sep3 = PredefinedMenuItem::separator(app)?;
    let quit = MenuItem::with_id(app, "quit", "Quit VoxelVerse", true, None::<&str>)?;

    let menu = Menu::with_items(
        app,
        &[
            &show_hide,
            &toggle_lock,
            &sep1,
            &mode_overlay,
            &mode_pill,
            &mode_full,
            &sep2,
            &layer_top,
            &layer_desktop,
            &open_settings,
            &sep3,
            &quit,
        ],
    )?;

    let mut builder = TrayIconBuilder::with_id("voxelverse-tray")
        .menu(&menu)
        .tooltip("VoxelVerse — Desktop Lyrics Visualizer")
        .show_menu_on_left_click(false)
        .on_menu_event(|app, event| match event.id.as_ref() {
            "toggle_visibility" => {
                if let Some(win) = app.get_webview_window("main") {
                    if win.is_visible().unwrap_or(true) {
                        let _ = win.hide();
                    } else {
                        let _ = win.show();
                        let _ = win.set_focus();
                    }
                }
            }
            "toggle_lock" => {
                toggle_click_through_internal(app);
            }
            "mode_overlay" => {
                let _ = app.emit("tray-display-mode", "overlay");
            }
            "mode_pill" => {
                let _ = app.emit("tray-display-mode", "pill");
            }
            "mode_fullscreen" => {
                let _ = app.emit("tray-display-mode", "fullscreen");
            }
            "layer_topmost" => {
                if let Some(win) = app.get_webview_window("main") {
                    let _ = window_layer::apply_window_layer(&win, "topmost");
                    let _ = app.emit("tray-layer-mode", "topmost");
                }
            }
            "layer_desktop" => {
                if let Some(win) = app.get_webview_window("main") {
                    let _ = window_layer::apply_window_layer(&win, "desktop");
                    let _ = app.emit("tray-layer-mode", "desktop");
                }
            }
            "open_settings" => {
                if let Some(win) = app.get_webview_window("main") {
                    let _ = win.show();
                    let _ = window_layer::apply_click_through(&win, false);
                    app.state::<LockState>()
                        .click_through
                        .store(false, Ordering::SeqCst);
                    let _ = app.emit("click-through-changed", false);
                    let _ = win.set_focus();
                    let _ = app.emit("tray-open-settings", true);
                }
            }
            "quit" => {
                app.exit(0);
            }
            _ => {}
        })
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click {
                button: MouseButton::Left,
                button_state: MouseButtonState::Up,
                ..
            } = event
            {
                let app = tray.app_handle();
                if let Some(win) = app.get_webview_window("main") {
                    let _ = win.show();
                    let _ = win.unminimize();
                    let _ = win.set_focus();
                }
            }
        });

    if let Some(icon) = app.default_window_icon() {
        builder = builder.icon(icon.clone());
    }

    builder.build(app)?;
    Ok(())
}

#[cfg(windows)]
fn ensure_webview2_runtime_path() {
    if std::env::var_os("WEBVIEW2_BROWSER_EXECUTABLE_FOLDER").is_some() {
        return;
    }

    // 1. Check for a local Fixed Version WebView2 runtime folder (e.g., on E: drive)
    let mut local_candidates = Vec::new();
    if let Ok(cwd) = std::env::current_dir() {
        local_candidates.push(cwd.join("webview2-runtime"));
        if let Some(parent) = cwd.parent() {
            local_candidates.push(parent.join("webview2-runtime"));
        }
    }
    if let Ok(exe) = std::env::current_exe() {
        if let Some(dir) = exe.parent() {
            local_candidates.push(dir.join("webview2-runtime"));
        }
    }
    for candidate in local_candidates {
        if candidate.join("msedgewebview2.exe").is_file() && candidate.join("icudtl.dat").is_file() {
            std::env::set_var("WEBVIEW2_BROWSER_EXECUTABLE_FOLDER", candidate);
            return;
        }
    }

    // 2. Fallback to complete EdgeCore installation (must include icudtl.dat)
    let edge_core = std::path::Path::new(r"C:\Program Files (x86)\Microsoft\EdgeCore");
    if let Ok(entries) = std::fs::read_dir(edge_core) {
        let mut versions: Vec<std::path::PathBuf> = entries
            .flatten()
            .map(|e| e.path())
            .filter(|p| p.join("msedgewebview2.exe").is_file() && p.join("icudtl.dat").is_file())
            .collect();
        versions.sort();
        if let Some(latest) = versions.pop() {
            std::env::set_var("WEBVIEW2_BROWSER_EXECUTABLE_FOLDER", latest);
        }
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    #[cfg(windows)]
    ensure_webview2_runtime_path();

    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(|app, shortcut, event| {
                    if event.state() == ShortcutState::Pressed {
                        let lock_shortcut =
                            Shortcut::new(Some(Modifiers::CONTROL | Modifiers::SHIFT), Code::KeyL);
                        if shortcut == &lock_shortcut {
                            toggle_click_through_internal(app);
                        }
                    }
                })
                .build(),
        )
        .setup(|app| {
            let app_data_dir = app
                .path()
                .app_data_dir()
                .unwrap_or_else(|_| std::env::temp_dir().join("voxelverse"));
            let store = StoreState::load(app_data_dir);
            app.manage(store);

            app.manage(LockState {
                click_through: AtomicBool::new(false),
            });

            let media_handle = media::start_media_engine(app.handle().clone());
            app.manage(media_handle);

            let _ = setup_tray(app.handle());

            // Register global Ctrl+Shift+L hotkey for click-through lock toggle
            let lock_shortcut =
                Shortcut::new(Some(Modifiers::CONTROL | Modifiers::SHIFT), Code::KeyL);
            let _ = app.global_shortcut().register(lock_shortcut);

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            get_media_state,
            select_media_source,
            media_control,
            fetch_lyrics,
            get_settings,
            save_settings,
            get_track_offset,
            set_track_offset,
            save_custom_lyrics,
            clear_custom_lyrics,
            set_window_layer,
            set_click_through,
            get_click_through,
        ])
        .run(tauri::generate_context!())
        .expect("error while running VoxelVerse");
}
