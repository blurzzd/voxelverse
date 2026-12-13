use tauri::WebviewWindow;

#[cfg(windows)]
use windows::Win32::Foundation::HWND;
#[cfg(windows)]
use windows::Win32::UI::WindowsAndMessaging::{
    SetWindowPos, HWND_BOTTOM, HWND_NOTOPMOST, HWND_TOPMOST, SWP_NOACTIVATE, SWP_NOMOVE,
    SWP_NOSIZE,
};

pub fn apply_window_layer(window: &WebviewWindow, mode: &str) -> Result<(), String> {
    match mode {
        "topmost" => {
            window.set_always_on_top(true).map_err(|e| e.to_string())?;
            #[cfg(windows)]
            {
                if let Ok(hwnd) = window.hwnd() {
                    unsafe {
                        let _ = SetWindowPos(
                            HWND(hwnd.0),
                            HWND_TOPMOST,
                            0,
                            0,
                            0,
                            0,
                            SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE,
                        );
                    }
                }
            }
            Ok(())
        }
        "desktop" => {
            window.set_always_on_top(false).map_err(|e| e.to_string())?;
            #[cfg(windows)]
            {
                if let Ok(hwnd) = window.hwnd() {
                    unsafe {
                        let _ = SetWindowPos(
                            HWND(hwnd.0),
                            HWND_BOTTOM,
                            0,
                            0,
                            0,
                            0,
                            SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE,
                        );
                    }
                }
            }
            Ok(())
        }
        _ => {
            // "normal"
            window.set_always_on_top(false).map_err(|e| e.to_string())?;
            #[cfg(windows)]
            {
                if let Ok(hwnd) = window.hwnd() {
                    unsafe {
                        let _ = SetWindowPos(
                            HWND(hwnd.0),
                            HWND_NOTOPMOST,
                            0,
                            0,
                            0,
                            0,
                            SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE,
                        );
                    }
                }
            }
            Ok(())
        }
    }
}

pub fn apply_click_through(window: &WebviewWindow, locked: bool) -> Result<(), String> {
    window
        .set_ignore_cursor_events(locked)
        .map_err(|e| e.to_string())
}
