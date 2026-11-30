mod assets;

use assets::*;
use std::cell::RefCell;

#[cfg(not(test))]
mod ffi {
    #[link(wasm_import_module = "e")]
    extern "C" {
        pub fn _s(ptr: *const u8, len: usize);
        pub fn _h(el_id: i32, ptr: *const u8, len: usize);
        pub fn _x(el_id: i32, ptr: *const u8, len: usize);
        pub fn _l(el_id: i32, mode: i32, ptr: *const u8, len: usize);
        pub fn _y(el_id: i32, prop: i32, ptr: *const u8, len: usize);
        pub fn _m(kind: i32) -> f32;
        pub fn _a(kind: i32, p1: f32, p2: i32) -> i32;
        pub fn _b(kind: i32, a: f32, b: f32, c: i32) -> i32;
        pub fn _w(timer_id: i32, ms: i32);
        pub fn _d(cmd_ptr: *const f32, cmd_len: usize, str_ptr: *const u8, str_len: usize);
    }
}

#[cfg(test)]
mod ffi {
    use std::cell::RefCell;
    use std::collections::{HashMap, HashSet};

    #[derive(Default)]
    pub struct MockHost {
        pub css: String,
        pub doc_title: String,
        pub html: HashMap<i32, String>,
        pub text: HashMap<i32, String>,
        pub classes: HashMap<i32, HashSet<String>>,
        pub transforms: HashMap<i32, String>,
        pub opacities: HashMap<i32, String>,
        pub hidden: HashMap<i32, bool>,
        pub sound_enabled: bool,
        pub audio_calls: Vec<(i32, f32, i32)>,
        pub clipboard_copies: u32,
        pub flying_clones: u32,
        pub best_score: i32,
        pub raf_running: bool,
        pub draw_frames: u32,
        pub draw_ops: u32,
    }

    thread_local! {
        pub static MOCK: RefCell<MockHost> = RefCell::new(MockHost::default());
    }

    pub fn reset_mock() {
        MOCK.with(|m| *m.borrow_mut() = MockHost::default());
    }

    unsafe fn slice_str(ptr: *const u8, len: usize) -> String {
        if ptr.is_null() || len == 0 {
            return String::new();
        }
        let bytes = std::slice::from_raw_parts(ptr, len);
        String::from_utf8_lossy(bytes).into_owned()
    }

    pub unsafe fn _s(ptr: *const u8, len: usize) {
        let s = slice_str(ptr, len);
        MOCK.with(|m| m.borrow_mut().css = s);
    }
    pub unsafe fn _h(el_id: i32, ptr: *const u8, len: usize) {
        let s = slice_str(ptr, len);
        MOCK.with(|m| {
            m.borrow_mut().html.insert(el_id, s);
        });
    }
    pub unsafe fn _x(el_id: i32, ptr: *const u8, len: usize) {
        let s = slice_str(ptr, len);
        MOCK.with(|m| {
            m.borrow_mut().text.insert(el_id, s);
        });
    }
    pub unsafe fn _l(el_id: i32, mode: i32, ptr: *const u8, len: usize) {
        let c = slice_str(ptr, len);
        MOCK.with(|m| {
            let mut mh = m.borrow_mut();
            let set = mh.classes.entry(el_id).or_insert_with(HashSet::new);
            if mode == 0 {
                set.insert(c);
            } else {
                set.remove(&c);
            }
        });
    }
    pub unsafe fn _y(el_id: i32, prop: i32, ptr: *const u8, len: usize) {
        MOCK.with(|m| {
            let mut mh = m.borrow_mut();
            match prop {
                0 => {
                    mh.transforms.insert(el_id, slice_str(ptr, len));
                }
                1 => {
                    mh.opacities.insert(el_id, slice_str(ptr, len));
                }
                2 => {
                    mh.hidden.insert(el_id, len == 1);
                }
                5 => {
                    mh.doc_title = slice_str(ptr, len);
                }
                _ => {}
            }
        });
    }
    pub unsafe fn _m(kind: i32) -> f32 {
        match kind {
            3 => 520.0,
            4 => 844.0,
            5 => 390.0,
            6 => 2.0,
            7 => 2026.0,
            _ => 360.0,
        }
    }
    pub unsafe fn _a(kind: i32, p1: f32, p2: i32) -> i32 {
        MOCK.with(|m| {
            let mut mh = m.borrow_mut();
            if kind == 8 {
                return if mh.sound_enabled { 1 } else { 0 };
            }
            if kind == 7 {
                mh.sound_enabled = !mh.sound_enabled;
                if mh.sound_enabled {
                    mh.audio_calls.push((2, 0.0, 0));
                }
                return if mh.sound_enabled { 1 } else { 0 };
            }
            if mh.sound_enabled {
                mh.audio_calls.push((kind, p1, p2));
                1
            } else {
                0
            }
        })
    }
    pub unsafe fn _b(kind: i32, _a: f32, _b: f32, c: i32) -> i32 {
        MOCK.with(|m| {
            let mut mh = m.borrow_mut();
            match kind {
                0 => mh.clipboard_copies += 1,
                1 => mh.flying_clones += 1,
                3 => return mh.best_score,
                4 => mh.best_score = c,
                6 => mh.raf_running = c != 0,
                _ => {}
            }
            0
        })
    }
    pub unsafe fn _w(_timer_id: i32, _ms: i32) {}
    pub unsafe fn _d(cmd_ptr: *const f32, cmd_len: usize, str_ptr: *const u8, str_len: usize) {
        let cmds = if cmd_len == 0 {
            &[][..]
        } else {
            std::slice::from_raw_parts(cmd_ptr, cmd_len)
        };
        let sb = if str_len == 0 {
            &[][..]
        } else {
            std::slice::from_raw_parts(str_ptr, str_len)
        };
        let mut i = 0;
        let mut ops = 0u32;
        while i < cmds.len() {
            let op = cmds[i] as i32;
            i += 1;
            ops += 1;
            let step = match op {
                1 | 2 | 4 | 5 | 12 | 13 => 0,
                3 | 6 | 7 => 2,
                9 => 3,
                8 | 10 | 14 | 15 | 20 | 21 => 4,
                16 | 17 | 18 => 1,
                19 => 5,
                22 => {
                    let so = cmds[i + 2] as usize;
                    let sn = cmds[i + 3] as usize;
                    assert!(so + sn <= sb.len(), "OP_FILL_TEXT string slice out of bounds");
                    4
                }
                23 => {
                    let so = cmds[i + 6] as usize;
                    let sn = cmds[i + 7] as usize;
                    assert!(so + sn <= sb.len(), "OP_PILL_TAG string slice out of bounds");
                    8
                }
                _ => panic!("Unknown canvas opcode {}", op),
            };
            for k in 0..step {
                assert!(!cmds[i + k].is_nan(), "NaN in canvas command stream");
            }
            i += step;
        }
        assert_eq!(i, cmds.len(), "Canvas command buffer length mismatch");
        MOCK.with(|m| {
            let mut mh = m.borrow_mut();
            mh.draw_frames += 1;
            mh.draw_ops += ops;
        });
    }
}

use ffi::{_a, _b, _d, _h, _l, _m, _s, _w, _x, _y};

const EL_ROOT: i32 = 0;
const EL_STAGE: i32 = 3;
const EL_RIG: i32 = 4;
const EL_CARD: i32 = 5;
const EL_BTN_FLIP: i32 = 7;
const EL_DRAWER: i32 = 8;
const EL_DRAWER_HEAD: i32 = 9;
const EL_DRAWER_LIST: i32 = 11;
const EL_YEAR: i32 = 12;
const EL_TOAST: i32 = 13;
const EL_GAME_MOUNT: i32 = 14;
const EL_HUD_TIME: i32 = 17;
const EL_HUD_SCORE: i32 = 18;
const EL_HUD_BEST: i32 = 19;
const EL_BTN_SOUND: i32 = 20;
const EL_HUD_COMBO: i32 = 21;
const EL_HUD_COMBO_NUM: i32 = 22;
const EL_BANNER: i32 = 23;
const EL_RESULT: i32 = 24;
const EL_RES_RANK: i32 = 25;
const EL_RES_TITLE: i32 = 26;
const EL_RES_SCORE: i32 = 27;
const EL_RES_HITS: i32 = 28;
const EL_RES_MAX_COMBO: i32 = 29;
const EL_RES_BEST: i32 = 30;
const EL_BTN_SOUND_PROF: i32 = 34;
const EL_BODY: i32 = 99;

// Canvas Command Opcodes
const OP_SAVE: f32 = 1.0;
const OP_RESTORE: f32 = 2.0;
const OP_SKY_BG: f32 = 3.0;
const OP_BEGIN_PATH: f32 = 4.0;
const OP_CLOSE_PATH: f32 = 5.0;
const OP_MOVE_TO: f32 = 6.0;
const OP_LINE_TO: f32 = 7.0;
const OP_QUAD_TO: f32 = 8.0;
const OP_ARC: f32 = 9.0;
const OP_ELLIPSE: f32 = 10.0;
const OP_FILL: f32 = 12.0;
const OP_STROKE: f32 = 13.0;
const OP_FILL_RGBA: f32 = 14.0;
const OP_STROKE_RGBA: f32 = 15.0;
const OP_LINE_WIDTH: f32 = 16.0;
const OP_LINE_JOIN_CAP: f32 = 17.0;
const OP_GLOBAL_ALPHA: f32 = 18.0;
const OP_SHADOW: f32 = 19.0;
const OP_CARD_GRAD: f32 = 20.0;
const OP_FONT: f32 = 21.0;
const OP_FILL_TEXT: f32 = 22.0;
const OP_PILL_TAG: f32 = 23.0;

fn clampf(v: f32, lo: f32, hi: f32) -> f32 {
    if v < lo {
        lo
    } else if v > hi {
        hi
    } else {
        v
    }
}

fn host_style(css: &str) {
    unsafe { _s(css.as_ptr(), css.len()) };
}
fn host_html(el: i32, s: &str) {
    unsafe { _h(el, s.as_ptr(), s.len()) };
}
fn host_text(el: i32, s: &str) {
    unsafe { _x(el, s.as_ptr(), s.len()) };
}
fn host_cls_add(el: i32, c: &str) {
    unsafe { _l(el, 0, c.as_ptr(), c.len()) };
}
fn host_cls_rem(el: i32, c: &str) {
    unsafe { _l(el, 1, c.as_ptr(), c.len()) };
}
fn host_transform(el: i32, s: &str) {
    unsafe { _y(el, 0, s.as_ptr(), s.len()) };
}
fn host_opacity(el: i32, s: &str) {
    unsafe { _y(el, 1, s.as_ptr(), s.len()) };
}
fn host_hidden(el: i32, hidden: bool) {
    unsafe { _y(el, 2, std::ptr::null(), if hidden { 1 } else { 0 }) };
}
fn host_aria_pressed(el: i32, pressed: bool) {
    let s = if pressed { "true" } else { "false" };
    unsafe { _y(el, 3, s.as_ptr(), s.len()) };
}
fn host_aria_hidden(el: i32, hidden: bool) {
    let s = if hidden { "true" } else { "false" };
    unsafe { _y(el, 4, s.as_ptr(), s.len()) };
}
fn host_doc_title(s: &str) {
    unsafe { _y(0, 5, s.as_ptr(), s.len()) };
}

const MAN_PROFILE: [(f32, f32); 26] = [
    (0.0, 0.0),
    (0.016, 0.19),
    (0.042, 0.278),
    (0.076, 0.312),
    (0.106, 0.364),
    (0.132, 0.358),
    (0.156, 0.315),
    (0.18, 0.235),
    (0.202, 0.188),
    (0.225, 0.232),
    (0.248, 0.365),
    (0.268, 0.76),
    (0.292, 0.848),
    (0.345, 0.9),
    (0.425, 0.962),
    (0.52, 1.0),
    (0.6, 0.985),
    (0.69, 0.95),
    (0.735, 0.895),
    (0.768, 0.855),
    (0.798, 0.758),
    (0.85, 0.722),
    (0.91, 0.66),
    (0.955, 0.548),
    (0.982, 0.38),
    (1.0, 0.09),
];

fn silhouette_half_width_norm(u: f32) -> f32 {
    if u <= 0.0 {
        return MAN_PROFILE[0].1;
    }
    if u >= 1.0 {
        return MAN_PROFILE[MAN_PROFILE.len() - 1].1;
    }
    let mut i = 1;
    while i < MAN_PROFILE.len() {
        let (u1, w1) = MAN_PROFILE[i];
        if u <= u1 {
            let (u0, w0) = MAN_PROFILE[i - 1];
            let denom = (u1 - u0).max(0.0001);
            let t = (u - u0) / denom;
            return w0 + (w1 - w0) * t;
        }
        i += 1;
    }
    0.5
}

#[derive(Clone, Copy)]
struct RankSpec {
    id: u8,
    pts: i32,
    time_bonus: f32,
    hw: f32,
    hh: f32,
    move_amp: f32,
    move_speed: f32,
    max_life: f32,
}

const RANKS: [RankSpec; 5] = [
    RankSpec {
        id: 0,
        pts: 100,
        time_bonus: 0.0,
        hw: 0.45,
        hh: 0.74,
        move_amp: 0.42,
        move_speed: 0.85,
        max_life: 12.0,
    },
    RankSpec {
        id: 1,
        pts: 250,
        time_bonus: 0.0,
        hw: 0.43,
        hh: 0.72,
        move_amp: 0.85,
        move_speed: 1.15,
        max_life: 10.8,
    },
    RankSpec {
        id: 2,
        pts: 500,
        time_bonus: 1.0,
        hw: 0.41,
        hh: 0.69,
        move_amp: 1.18,
        move_speed: 1.48,
        max_life: 9.5,
    },
    RankSpec {
        id: 3,
        pts: 850,
        time_bonus: 2.0,
        hw: 0.39,
        hh: 0.66,
        move_amp: 1.42,
        move_speed: 1.85,
        max_life: 8.2,
    },
    RankSpec {
        id: 4,
        pts: 1500,
        time_bonus: 3.0,
        hw: 0.37,
        hh: 0.64,
        move_amp: 1.68,
        move_speed: 2.25,
        max_life: 7.2,
    },
];

fn rank_title(id: u8) -> String {
    match id {
        0 => dec(&E_RK_KAKARI.0, E_RK_KAKARI.1),
        1 => dec(&E_RK_KACHO.0, E_RK_KACHO.1),
        2 => dec(&E_RK_BUCHO.0, E_RK_BUCHO.1),
        3 => dec(&E_RK_SENMU.0, E_RK_SENMU.1),
        _ => dec(&E_RK_SHACHO.0, E_RK_SHACHO.1),
    }
}

struct Rng {
    s: u64,
}

impl Rng {
    fn new(seed: u64) -> Self {
        Self {
            s: if seed == 0 { 0x9E37_79B9_7F4A_7C15 } else { seed },
        }
    }
    fn next_u32(&mut self) -> u32 {
        let mut x = self.s;
        x ^= x << 13;
        x ^= x >> 7;
        x ^= x << 17;
        self.s = x;
        (x >> 16) as u32
    }
    fn f32(&mut self) -> f32 {
        (self.next_u32() as f32) / (u32::MAX as f32)
    }
}

#[derive(Clone, Copy)]
struct Sample {
    x: f32,
    y: f32,
    t: f64,
}

struct DragState {
    pointer_id: i32,
    cat_idx: i32,
    max_dist: f32,
    start_x: f32,
    start_y: f32,
    start_time: f64,
    samples: Vec<Sample>,
}

#[derive(Clone)]
struct StuckCard {
    dx: f32,
    dy: f32,
    slit_angle: f32,
    dir_x: f32,
    dir_y: f32,
    penetrate: f32,
    age: f32,
}

struct Target {
    spec: RankSpec,
    base_x: f32,
    x: f32,
    y: f32,
    z: f32,
    hw: f32,
    hh: f32,
    phase: f32,
    move_amp: f32,
    move_speed: f32,
    age: f32,
    max_life: f32,
    recoil_z: f32,
    recoil_vel_z: f32,
    recoil_tilt: f32,
    recoil_vel_tilt: f32,
    retire_countdown: Option<f32>,
    retiring: bool,
    retire_anim: f32,
    stuck_cards: Vec<StuckCard>,
}

struct FlyingCard {
    x: f32,
    y: f32,
    z: f32,
    prev_x: f32,
    prev_y: f32,
    prev_z: f32,
    vx: f32,
    vy: f32,
    vz: f32,
    angle: f32,
    spin_speed: f32,
    trail: Vec<(f32, f32, f32)>,
}

struct Particle {
    x: f32,
    y: f32,
    z: f32,
    vx: f32,
    vy: f32,
    vz: f32,
    color_kind: u8, // 0: black, 1: yellow, 2: white
    life: f32,
    max_life: f32,
}

struct Popup {
    x: f32,
    y: f32,
    z: f32,
    text: String,
    is_gold: bool,
    life: f32,
    max_life: f32,
}

struct DrawBuf {
    cmds: Vec<f32>,
    strs: Vec<u8>,
}

impl DrawBuf {
    fn new() -> Self {
        Self {
            cmds: Vec::with_capacity(4096),
            strs: Vec::with_capacity(512),
        }
    }
    fn clear(&mut self) {
        self.cmds.clear();
        self.strs.clear();
    }
    fn push_str(&mut self, s: &str) -> (f32, f32) {
        let off = self.strs.len();
        self.strs.extend_from_slice(s.as_bytes());
        (off as f32, s.len() as f32)
    }
    fn flush(&self) {
        unsafe {
            _d(
                self.cmds.as_ptr(),
                self.cmds.len(),
                self.strs.as_ptr(),
                self.strs.len(),
            );
        }
    }
}

#[derive(Clone, Copy)]
struct ProjPt {
    sx: f32,
    sy: f32,
    scale: f32,
}

struct App {
    rng: Rng,
    active_cat: i32,
    is_flipped: bool,
    is_game_mode: bool,
    overlay_mounted: bool,
    result_open: bool,
    endless_mode: bool,
    profile_flicks: u32,
    drag: Option<DragState>,

    // Game state
    running: bool,
    last_frame_ms: f64,
    time_left: f32,
    score: i32,
    best_score: i32,
    combo: i32,
    max_combo: i32,
    hits: i32,
    spawn_timer: f32,
    camera_lerp: f32,
    aim_preview: Option<(f32, f32)>,
    width: f32,
    height: f32,

    cards: Vec<FlyingCard>,
    targets: Vec<Target>,
    particles: Vec<Particle>,
    popups: Vec<Popup>,
    draw_buf: DrawBuf,

    // Cached short class tokens
    cls_mode: String,
    cls_flip: String,
    cls_drag: String,
    cls_resp: String,
    cls_fslide: String,
    cls_open: String,
    cls_act: String,
    cls_vis: String,
}

impl App {
    fn new(seed_ms: f64) -> Self {
        let seed_bits = (seed_ms * 1000.0) as u64 ^ 0xD1B5_4A32_D192_ED03;
        let best = unsafe { _b(3, 0.0, 0.0, 0) };
        Self {
            rng: Rng::new(seed_bits),
            active_cat: -1,
            is_flipped: false,
            is_game_mode: false,
            overlay_mounted: false,
            result_open: false,
            endless_mode: false,
            profile_flicks: 0,
            drag: None,
            running: false,
            last_frame_ms: 0.0,
            time_left: DEFAULT_DURATION,
            score: 0,
            best_score: best,
            combo: 0,
            max_combo: 0,
            hits: 0,
            spawn_timer: 0.0,
            camera_lerp: 0.0,
            aim_preview: None,
            width: 1.0,
            height: 1.0,
            cards: Vec::new(),
            targets: Vec::new(),
            particles: Vec::new(),
            popups: Vec::new(),
            draw_buf: DrawBuf::new(),
            cls_mode: dec(&E_CLS_MODE.0, E_CLS_MODE.1),
            cls_flip: dec(&E_CLS_FLIP.0, E_CLS_FLIP.1),
            cls_drag: dec(&E_CLS_DRAG.0, E_CLS_DRAG.1),
            cls_resp: dec(&E_CLS_RESP.0, E_CLS_RESP.1),
            cls_fslide: dec(&E_CLS_FSLIDE.0, E_CLS_FSLIDE.1),
            cls_open: dec(&E_CLS_OPEN.0, E_CLS_OPEN.1),
            cls_act: dec(&E_CLS_ACT.0, E_CLS_ACT.1),
            cls_vis: dec(&E_CLS_VIS.0, E_CLS_VIS.1),
        }
    }

    fn boot(&mut self) {
        let css = dec(&E_CSS.0, E_CSS.1);
        host_style(&css);

        let html_str = dec(&E_PROFILE_HTML.0, E_PROFILE_HTML.1);
        host_html(EL_ROOT, &html_str);

        let doc_title = dec(&E_DOC_TITLE.0, E_DOC_TITLE.1);
        host_doc_title(&doc_title);

        let yr = unsafe { _m(7) } as i32;
        host_text(EL_YEAR, &format!("{}", yr));
        let snd_on = unsafe { _a(8, 0.0, 0) } != 0;
        self.sync_sound_ui(snd_on);
        self.close_category_links(false);
    }

    fn sync_sound_ui(&self, snd_on: bool) {
        let icon = if snd_on {
            dec(&E_SND_ON.0, E_SND_ON.1)
        } else {
            dec(&E_SND_OFF.0, E_SND_OFF.1)
        };
        host_text(EL_BTN_SOUND_PROF, &icon);
        if self.overlay_mounted {
            host_text(EL_BTN_SOUND, &icon);
        }
    }

    fn update_cat_buttons_ui(&self) {
        for idx in 0..CAT_COUNT {
            let el = 40 + (idx as i32);
            let active = self.active_cat == (idx as i32);
            if active {
                host_cls_add(el, &self.cls_act);
            } else {
                host_cls_rem(el, &self.cls_act);
            }
            host_aria_pressed(el, active);
        }
    }

    fn close_category_links(&mut self, play_sfx: bool) {
        self.active_cat = -1;
        self.update_cat_buttons_ui();
        host_cls_rem(EL_DRAWER, &self.cls_open);
        host_aria_hidden(EL_DRAWER, true);
        if play_sfx {
            unsafe { _a(2, 0.0, 0) };
        }
    }

    fn select_category(&mut self, cat_idx: i32) {
        if self.is_game_mode || cat_idx < 0 || (cat_idx as usize) >= CAT_COUNT {
            return;
        }
        if self.active_cat == cat_idx {
            self.close_category_links(true);
            return;
        }

        unsafe { _a(2, 0.0, 0) };
        self.active_cat = cat_idx;
        self.update_cat_buttons_ui();

        let u = cat_idx as usize;
        let head = dec(CAT_HEADS[u].0, CAT_HEADS[u].1);
        let links_html = dec(CAT_HTMLS[u].0, CAT_HTMLS[u].1);
        host_text(EL_DRAWER_HEAD, &head);
        host_html(EL_DRAWER_LIST, &links_html);

        host_cls_add(EL_DRAWER, &self.cls_open);
        host_aria_hidden(EL_DRAWER, false);
    }

    fn set_flipped(&mut self, next: bool, animate_slide: bool) {
        self.is_flipped = next;
        host_cls_rem(EL_CARD, &self.cls_drag);
        host_cls_rem(EL_CARD, &self.cls_resp);
        host_transform(EL_CARD, "");
        if self.is_flipped {
            host_cls_add(EL_CARD, &self.cls_flip);
        } else {
            host_cls_rem(EL_CARD, &self.cls_flip);
        }

        if animate_slide && !self.is_game_mode {
            host_cls_rem(EL_RIG, &self.cls_fslide);
            let _ = unsafe { _m(0) };
            host_cls_add(EL_RIG, &self.cls_fslide);
            unsafe { _w(0, 560) };
        }

        if !self.is_flipped {
            self.close_category_links(false);
        }

        let btn_html = if self.is_flipped {
            dec(&E_BTN_FRONT.0, E_BTN_FRONT.1)
        } else {
            dec(&E_BTN_BACK.0, E_BTN_BACK.1)
        };
        host_html(EL_BTN_FLIP, &btn_html);
    }

    fn toggle_flip(&mut self) {
        if self.is_game_mode {
            return;
        }
        unsafe { _a(1, 0.0, 0) };
        let target = !self.is_flipped;
        self.set_flipped(target, true);
    }

    fn show_toast(&self, msg: &str) {
        host_text(EL_TOAST, msg);
        host_hidden(EL_TOAST, false);
        unsafe { _w(1, 2200) };
    }

    fn copy_profile_url(&mut self, from_pull: bool) {
        unsafe { _a(3, 0.0, 0) };
        if from_pull {
            let base_rot = if self.is_flipped && !self.is_game_mode {
                "rotateY(180deg) "
            } else {
                ""
            };
            host_cls_rem(EL_CARD, &self.cls_drag);
            host_cls_add(EL_CARD, &self.cls_resp);
            host_transform(
                EL_CARD,
                &format!("{}translate3d(0, 26px, 24px) scale(1.03)", base_rot),
            );
            unsafe {
                _w(2, 140);
                _w(3, 380);
            }
        }
        unsafe { _b(0, 0.0, 0.0, 0) };
        let msg = dec(&E_TOAST_COPY.0, E_TOAST_COPY.1);
        self.show_toast(&msg);
    }

    fn respawn_hand_card(&mut self) {
        host_cls_rem(EL_CARD, &self.cls_drag);
        host_cls_rem(EL_CARD, &self.cls_resp);
        let base_rot = if self.is_flipped && !self.is_game_mode {
            "rotateY(180deg) "
        } else {
            ""
        };
        host_transform(
            EL_CARD,
            &format!("{}translate3d(0, 48px, -20px) scale(0.92)", base_rot),
        );
        host_opacity(EL_CARD, "0");

        let _ = unsafe { _m(1) };

        host_cls_add(EL_CARD, &self.cls_resp);
        host_transform(EL_CARD, "");
        host_opacity(EL_CARD, "1");
        unsafe { _w(3, 350) };
    }

    fn position_card_for_game(&self) {
        host_transform(EL_STAGE, "");
        let stage_bot = unsafe { _m(3) };
        let win_h = unsafe { _m(4) };
        let delta_y = (win_h - 10.0) - stage_bot;
        host_transform(EL_STAGE, &format!("translate3d(0, {:.1}px, 0)", delta_y));
    }

    fn enter_game_mode(&mut self, endless: bool) {
        if self.is_game_mode {
            self.start_game(endless);
            return;
        }

        self.is_game_mode = true;
        self.profile_flicks = 0;

        self.close_category_links(false);
        if self.is_flipped {
            self.set_flipped(false, false);
        }
        unsafe { _b(2, 0.0, 0.0, 0) };

        // Dynamically decrypt & mount game HUD + banner + result modal into DOM!
        if !self.overlay_mounted {
            let g_html = dec(&E_GAME_HTML.0, E_GAME_HTML.1);
            host_html(EL_GAME_MOUNT, &g_html);
            self.overlay_mounted = true;
            let snd_on = unsafe { _a(8, 0.0, 0) } != 0;
            self.sync_sound_ui(snd_on);
            let _ = unsafe { _m(2) };
        }

        host_cls_add(EL_BODY, &self.cls_mode);
        self.position_card_for_game();
        unsafe { _a(6, 0.0, 0) };

        host_cls_add(EL_BANNER, &self.cls_vis);
        unsafe { _w(4, 2000) };

        self.start_game(endless);
    }

    fn exit_game_mode(&mut self) {
        if !self.is_game_mode {
            return;
        }
        self.is_game_mode = false;
        self.result_open = false;
        self.running = false;
        unsafe { _b(6, 0.0, 0.0, 0) };

        if self.overlay_mounted {
            host_hidden(EL_RESULT, true);
            host_cls_rem(EL_BANNER, &self.cls_vis);
        }

        host_transform(EL_STAGE, "");
        host_transform(EL_CARD, "");
        host_cls_rem(EL_BODY, &self.cls_mode);

        // Unmount secret overlay HTML after fade-out completes
        unsafe { _w(5, 480) };
    }

    fn resize_canvas(&mut self) {
        let w = unsafe { _m(5) }.max(1.0);
        let h = unsafe { _m(4) }.max(1.0);
        let dpr = clampf(unsafe { _m(6) }, 1.0, 2.0);
        self.width = w;
        self.height = h;
        unsafe { _b(5, w, h, (dpr * 1000.0) as i32) };
    }

    fn start_game(&mut self, endless: bool) {
        self.resize_canvas();
        self.endless_mode = endless;
        self.time_left = DEFAULT_DURATION;
        self.score = 0;
        self.combo = 0;
        self.max_combo = 0;
        self.hits = 0;
        self.cards.clear();
        self.targets.clear();
        self.particles.clear();
        self.popups.clear();
        self.spawn_timer = 0.0;
        self.camera_lerp = 0.0;
        self.result_open = false;
        if self.overlay_mounted {
            host_hidden(EL_RESULT, true);
        }

        self.spawn_target(Some(0), Some(-1.45), Some(5.5));
        self.spawn_target(Some(1), Some(1.45), Some(6.8));
        self.spawn_target(Some(2), Some(0.0), Some(8.6));

        self.update_hud();

        if !self.running {
            self.running = true;
            self.last_frame_ms = 0.0;
            unsafe { _b(6, 0.0, 0.0, 1) };
        }
    }

    fn spawn_target(&mut self, forced_rank: Option<u8>, forced_x: Option<f32>, forced_z: Option<f32>) {
        let r_id = match forced_rank {
            Some(id) => id,
            None => {
                let roll = self.rng.f32();
                if roll < 0.13 {
                    4
                } else if roll < 0.30 {
                    3
                } else if roll < 0.54 {
                    2
                } else if roll < 0.80 {
                    1
                } else {
                    0
                }
            }
        };
        let spec = RANKS[(r_id as usize).min(4)];
        let depth_min = if r_id == 4 {
            7.2
        } else if r_id == 3 {
            6.4
        } else {
            5.0
        };
        let z = match forced_z {
            Some(fz) => fz,
            None => depth_min + self.rng.f32() * 4.4,
        };
        let max_spread = (1.15 + z * 0.17).min(2.5);
        let base_x = match forced_x {
            Some(fx) => fx,
            None => (self.rng.f32() * 2.0 - 1.0) * max_spread,
        };

        let pole_height = 0.30;
        let base_y = spec.hh + pole_height;
        let move_amp = if forced_x.is_some() && forced_rank == Some(0) {
            0.25
        } else {
            spec.move_amp
        };

        self.targets.push(Target {
            spec,
            base_x,
            x: base_x,
            y: base_y,
            z,
            hw: spec.hw,
            hh: spec.hh,
            phase: self.rng.f32() * std::f32::consts::PI * 2.0,
            move_amp,
            move_speed: spec.move_speed,
            age: 0.0,
            max_life: spec.max_life,
            recoil_z: 0.0,
            recoil_vel_z: 0.0,
            recoil_tilt: 0.0,
            recoil_vel_tilt: 0.0,
            retire_countdown: None,
            retiring: false,
            retire_anim: 0.0,
            stuck_cards: Vec::new(),
        });
    }

    fn compute_launch_vel(dx: f32, upward_dy: f32, speed: f32) -> (f32, f32, f32) {
        let norm_up = upward_dy.max(30.0);
        let lateral_ratio = clampf(dx / norm_up, -1.15, 1.15);
        let power = clampf((speed - 0.18) / 1.4, 0.0, 1.0);

        let vz = 13.5 + power * 7.5;
        let vx_world = lateral_ratio * vz * 0.44;
        let elev_boost = (upward_dy / 240.0).min(1.1);
        let vy_world = 1.18 + elev_boost * 0.84 + power * 0.2;
        (vx_world, vy_world, vz)
    }

    fn throw_card(&mut self, dx: f32, upward_dy: f32, speed: f32) {
        if !self.running || self.result_open {
            return;
        }
        let (vx, vy, vz) = Self::compute_launch_vel(dx, upward_dy, speed);
        let spin_dir = if dx >= 0.0 { 1.0 } else { -1.0 };
        self.cards.push(FlyingCard {
            x: 0.0,
            y: 0.72,
            z: 1.35,
            prev_x: 0.0,
            prev_y: 0.72,
            prev_z: 1.35,
            vx,
            vy,
            vz,
            angle: 0.0,
            spin_speed: spin_dir * (18.0 + speed * 8.0),
            trail: Vec::with_capacity(7),
        });
    }

    fn save_best(&mut self, val: i32) {
        if val > self.best_score {
            self.best_score = val;
            unsafe { _b(4, 0.0, 0.0, self.best_score) };
        }
    }

    fn update_hud(&self) {
        if !self.overlay_mounted {
            return;
        }
        host_text(EL_HUD_SCORE, &format!("{}", self.score));
        host_text(EL_HUD_BEST, &format!("{}", self.best_score));
        if self.endless_mode {
            let f = dec(&E_FREE.0, E_FREE.1);
            host_text(EL_HUD_TIME, &f);
        } else {
            host_text(EL_HUD_TIME, &format!("{:.1}", self.time_left.max(0.0)));
        }
        if self.combo >= 2 {
            host_hidden(EL_HUD_COMBO, false);
            host_text(EL_HUD_COMBO_NUM, &format!("{}", self.combo));
        } else {
            host_hidden(EL_HUD_COMBO, true);
        }
    }

    fn finish_round(&mut self) {
        let sc = self.score;
        self.save_best(sc);
        self.update_hud();
        self.result_open = true;

        let (rk, title) = if self.score >= 5500 {
            ("S", dec(&E_RES_S.0, E_RES_S.1))
        } else if self.score >= 3200 {
            ("A", dec(&E_RES_A.0, E_RES_A.1))
        } else if self.score >= 1500 {
            ("B", dec(&E_RES_B.0, E_RES_B.1))
        } else {
            ("C", dec(&E_RES_C.0, E_RES_C.1))
        };

        let unit = dec(&E_HITS_UNIT.0, E_HITS_UNIT.1);
        host_text(EL_RES_RANK, rk);
        host_text(EL_RES_TITLE, &title);
        host_text(EL_RES_SCORE, &format!("{}", self.score));
        host_text(EL_RES_HITS, &format!("{}{}", self.hits, unit));
        host_text(EL_RES_MAX_COMBO, &format!("{}", self.max_combo));
        host_text(EL_RES_BEST, &format!("{}", self.best_score));
        host_hidden(EL_RESULT, false);
    }

    fn project(&self, x: f32, y: f32, z: f32) -> ProjPt {
        let cam_y = 1.48;
        let pitch = 0.095 * self.camera_lerp;
        let cos_p = pitch.cos();
        let sin_p = pitch.sin();

        let cy = y - cam_y;
        let cz = z.max(0.2);

        let ry = cy * cos_p + cz * sin_p;
        let rz = (-cy * sin_p + cz * cos_p).max(0.2);

        let fov = self.width.min(self.height) * 0.92;
        let scale = fov / rz;
        let horizon_y = self.height * (0.5 - 0.13 * self.camera_lerp);

        ProjPt {
            sx: self.width * 0.5 + x * scale,
            sy: horizon_y - ry * scale,
            scale,
        }
    }

    fn tick_game(&mut self, now_ms: f64) {
        if !self.running {
            return;
        }
        let dt = if self.last_frame_ms <= 0.0 {
            0.016
        } else {
            clampf(((now_ms - self.last_frame_ms) / 1000.0) as f32, 0.001, 0.05)
        };
        self.last_frame_ms = now_ms;

        self.camera_lerp += (1.0 - self.camera_lerp) * (dt * 5.0).min(1.0);

        if !self.endless_mode && !self.result_open {
            self.time_left -= dt;
            if self.time_left <= 0.0 {
                self.time_left = 0.0;
                self.finish_round();
            }
        }

        if !self.result_open {
            self.spawn_timer -= dt;
            let active_cnt = self.targets.iter().filter(|t| !t.retiring).count();
            if active_cnt < 3 || (self.spawn_timer <= 0.0 && active_cnt < 5) {
                self.spawn_target(None, None, None);
                self.spawn_timer = 1.05;
            }
        }

        // Update targets
        let mut ti = self.targets.len();
        while ti > 0 {
            ti -= 1;
            let mut remove = false;
            {
                let t = &mut self.targets[ti];
                t.age += dt;

                let acc_z = -58.0 * t.recoil_z - 9.5 * t.recoil_vel_z;
                t.recoil_vel_z += acc_z * dt;
                t.recoil_z += t.recoil_vel_z * dt;

                let acc_tilt = -75.0 * t.recoil_tilt - 8.5 * t.recoil_vel_tilt;
                t.recoil_vel_tilt += acc_tilt * dt;
                t.recoil_tilt += t.recoil_vel_tilt * dt;

                for sc in &mut t.stuck_cards {
                    sc.age += dt;
                }

                if let Some(rem) = t.retire_countdown {
                    let next_rem = rem - dt;
                    if next_rem <= 0.0 {
                        t.retire_countdown = None;
                        t.retiring = true;
                    } else {
                        t.retire_countdown = Some(next_rem);
                    }
                }

                let max_bound = (1.15 + t.z * 0.19).min(2.6);
                t.x = clampf(
                    t.base_x + (t.age * t.move_speed + t.phase).sin() * t.move_amp,
                    -max_bound,
                    max_bound,
                );

                if t.age >= t.max_life {
                    t.retiring = true;
                }
                if t.retiring {
                    t.retire_anim += dt * 3.2;
                    if t.retire_anim >= 1.0 {
                        remove = true;
                    }
                }
            }
            if remove {
                self.targets.remove(ti);
            }
        }

        // Update flying cards & swept collision
        let gravity = 4.6;
        let mut ci = self.cards.len();
        while ci > 0 {
            ci -= 1;
            let (card_vx, card_vy, card_vz, hit_info, missed);
            {
                let c = &mut self.cards[ci];
                c.prev_x = c.x;
                c.prev_y = c.y;
                c.prev_z = c.z;
                c.trail.push((c.x, c.y, c.z));
                if c.trail.len() > 6 {
                    c.trail.remove(0);
                }

                c.vy -= gravity * 0.52 * dt;
                c.x += c.vx * dt;
                c.y += c.vy * dt;
                c.z += c.vz * dt;
                c.angle += c.spin_speed * dt;

                card_vx = c.vx;
                card_vy = c.vy;
                card_vz = c.vz;

                let mut best: Option<(usize, f32, f32, f32, bool, f32)> = None;
                for (j, t) in self.targets.iter().enumerate() {
                    if t.retiring {
                        continue;
                    }
                    if c.prev_z <= t.z && c.z >= t.z {
                        let frac = (t.z - c.prev_z) / (c.z - c.prev_z).max(0.0001);
                        let ix = c.prev_x + (c.x - c.prev_x) * frac;
                        let iy = c.prev_y + (c.y - c.prev_y) * frac;
                        let dx = ix - t.x;
                        let dy = iy - t.y;

                        let u = (t.hh - dy) / (2.0 * t.hh);
                        if u >= -0.05 && u <= 1.03 {
                            let clamped_u = clampf(u, 0.02, 0.98);
                            let profile_hw = t.hw * silhouette_half_width_norm(clamped_u);
                            let is_head = u <= 0.21;
                            if dx.abs() <= profile_hw + 0.095 {
                                let take = match best {
                                    None => true,
                                    Some((_, _, _, _, _, bf)) => frac < bf,
                                };
                                if take {
                                    best = Some((j, dx, dy, clamped_u, is_head, frac));
                                }
                            }
                        }
                    }
                }
                hit_info = best;
                missed = c.y <= 0.0 || c.z > 17.5;
            }

            if let Some((t_idx, dx, dy, u_norm, is_head, _)) = hit_info {
                self.on_card_hit(card_vx, card_vy, card_vz, t_idx, dx, dy, u_norm, is_head);
                self.cards.remove(ci);
                continue;
            }

            if missed {
                if !self.result_open && self.combo > 0 {
                    self.combo = 0;
                }
                self.cards.remove(ci);
            }
        }

        // Particles
        let mut pi = self.particles.len();
        while pi > 0 {
            pi -= 1;
            let p = &mut self.particles[pi];
            p.life -= dt;
            if p.life <= 0.0 {
                self.particles.remove(pi);
                continue;
            }
            p.vy -= 5.5 * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.z += p.vz * dt;
        }

        // Popups
        let mut ppi = self.popups.len();
        while ppi > 0 {
            ppi -= 1;
            let pop = &mut self.popups[ppi];
            pop.life -= dt;
            pop.y += dt * 0.65;
            if pop.life <= 0.0 {
                self.popups.remove(ppi);
            }
        }

        self.update_hud();
        self.render_canvas();
    }

    #[allow(clippy::too_many_arguments)]
    fn on_card_hit(
        &mut self,
        card_vx: f32,
        card_vy: f32,
        card_vz: f32,
        t_idx: usize,
        local_x: f32,
        local_y: f32,
        u_norm: f32,
        is_headshot: bool,
    ) {
        self.hits += 1;
        self.combo += 1;
        if self.combo > self.max_combo {
            self.max_combo = self.combo;
        }

        let spec = self.targets[t_idx].spec;
        let shot_bonus = if is_headshot { 1.4 } else { 1.0 };
        let combo_mult = 1.0 + ((self.combo - 1).min(8) as f32) * 0.2;
        let earned = ((spec.pts as f32) * shot_bonus * combo_mult).round() as i32;
        self.score += earned;
        let sc_now = self.score;
        self.save_best(sc_now);

        let r_title = rank_title(spec.id);
        let mut label = if spec.id == 4 {
            if is_headshot {
                dec(&E_HIT_SHACHO_HS.0, E_HIT_SHACHO_HS.1)
            } else {
                dec(&E_HIT_SHACHO.0, E_HIT_SHACHO.1)
            }
        } else if spec.id == 3 {
            if is_headshot {
                dec(&E_HIT_SENMU_HS.0, E_HIT_SENMU_HS.1)
            } else {
                dec(&E_HIT_SENMU.0, E_HIT_SENMU.1)
            }
        } else if is_headshot {
            format!("{}{}", r_title, dec(&E_HIT_HEAD.0, E_HIT_HEAD.1))
        } else {
            format!("{}{}", r_title, dec(&E_HIT_NORM.0, E_HIT_NORM.1))
        };

        if !self.endless_mode && spec.time_bonus > 0.0 && !self.result_open {
            self.time_left = (self.time_left + spec.time_bonus).min(45.0);
            label.push_str(&format!(" +{:.0}s", spec.time_bonus));
        }

        let is_high = spec.id == 4 || spec.id == 3 || is_headshot;
        unsafe { _a(5, self.combo as f32, if is_high { 1 } else { 0 }) };

        let rand_slit = self.rng.f32();
        let rand_pen = self.rng.f32();

        let (tx, ty, tz, thh, clamped_x, clamped_y);
        {
            let target = &mut self.targets[t_idx];
            let max_lx = (target.hw * silhouette_half_width_norm(u_norm) * 0.72).max(0.04);
            clamped_x = clampf(local_x, -max_lx, max_lx);
            clamped_y = clampf(local_y, -target.hh * 0.88, target.hh * 0.88);

            let slit_angle = clampf(-card_vx * 0.045 + (rand_slit - 0.5) * 0.42, -0.58, 0.58);
            let dir_x = clampf((-card_vx / card_vz.max(8.0)) * 0.9, -0.5, 0.5);
            let dir_y = clampf((-card_vy / card_vz.max(8.0)) * 0.5 + 0.08, -0.35, 0.35);

            target.stuck_cards.push(StuckCard {
                dx: clamped_x,
                dy: clamped_y,
                slit_angle,
                dir_x,
                dir_y,
                penetrate: 0.4 + rand_pen * 0.14,
                age: 0.0,
            });

            target.recoil_vel_z = 2.6;
            target.recoil_vel_tilt = (if clamped_x >= 0.0 { 1.0 } else { -1.0 }) * 1.15;
            if target.retire_countdown.is_none() && !target.retiring {
                target.retire_countdown = Some(0.85);
            }

            tx = target.x;
            ty = target.y;
            tz = target.z;
            thh = target.hh;
        }

        let p_count = if spec.id == 4 { 20 } else { 12 };
        for k in 0..p_count {
            let ang =
                (std::f32::consts::PI * 2.0 * (k as f32)) / (p_count as f32) + self.rng.f32() * 0.35;
            let spd = 1.1 + self.rng.f32() * 2.5;
            let vz_r = -1.1 - self.rng.f32() * 1.5;
            let life_r = 0.42 + self.rng.f32() * 0.22;
            let ck = if k % 3 == 0 {
                0
            } else if k % 2 == 0 {
                1
            } else {
                2
            };
            self.particles.push(Particle {
                x: tx + clamped_x,
                y: ty + clamped_y,
                z: tz - 0.05,
                vx: ang.cos() * spd,
                vy: ang.sin() * spd + 0.9,
                vz: vz_r,
                color_kind: ck,
                life: life_r,
                max_life: 0.64,
            });
        }

        self.popups.push(Popup {
            x: tx,
            y: ty + thh + 0.22,
            z: tz,
            text: format!("+{} {}", earned, label),
            is_gold: spec.id == 4 || is_headshot,
            life: 1.0,
            max_life: 1.0,
        });
    }

    fn render_canvas(&mut self) {
        let mut db = std::mem::replace(&mut self.draw_buf, DrawBuf::new());
        db.clear();

        let w = self.width;
        let h = self.height;

        // Sky backdrop
        db.cmds.extend_from_slice(&[OP_SKY_BG, w, h]);

        // Range floor grid
        self.emit_floor(&mut db);

        // Aim arc
        if let Some((dx, upward)) = self.aim_preview {
            self.emit_aim_arc(&mut db, dx, upward);
        }

        // Painter's sort back-to-front (targets = 0, cards = 1)
        let mut order: Vec<(u8, usize, f32)> =
            Vec::with_capacity(self.targets.len() + self.cards.len());
        for (i, t) in self.targets.iter().enumerate() {
            order.push((0, i, t.z));
        }
        for (i, c) in self.cards.iter().enumerate() {
            order.push((1, i, c.z));
        }
        order.sort_by(|a, b| b.2.partial_cmp(&a.2).unwrap_or(std::cmp::Ordering::Equal));

        for (kind, idx, _) in order {
            if kind == 0 {
                self.emit_target(&mut db, idx);
            } else {
                self.emit_flying_card(&mut db, idx);
            }
        }

        // Particles
        for p in &self.particles {
            let pt = self.project(p.x, p.y, p.z);
            let r = (0.045 * pt.scale).max(2.0);
            let alpha = (p.life / p.max_life).max(0.0);
            db.cmds.extend_from_slice(&[OP_GLOBAL_ALPHA, alpha]);
            match p.color_kind {
                0 => db.cmds.extend_from_slice(&[OP_FILL_RGBA, 17.0, 17.0, 17.0, 1.0]),
                1 => db.cmds.extend_from_slice(&[OP_FILL_RGBA, 255.0, 212.0, 0.0, 1.0]),
                _ => db.cmds.extend_from_slice(&[OP_FILL_RGBA, 255.0, 255.0, 255.0, 1.0]),
            }
            db.cmds
                .extend_from_slice(&[OP_BEGIN_PATH, OP_ARC, pt.sx, pt.sy, r, OP_FILL]);
        }
        db.cmds.extend_from_slice(&[OP_GLOBAL_ALPHA, 1.0]);

        // Floating popups
        db.cmds.extend_from_slice(&[OP_FONT, 800.0, 15.0, 0.0, 0.0]);
        for pop in &self.popups {
            let pt = self.project(pop.x, pop.y, pop.z);
            let alpha = clampf((pop.life / pop.max_life) * 1.4, 0.0, 1.0);
            let (so, sl) = db.push_str(&pop.text);
            db.cmds.extend_from_slice(&[
                OP_GLOBAL_ALPHA,
                alpha,
                OP_FILL_RGBA,
                0.0,
                0.0,
                0.0,
                0.65,
                OP_FILL_TEXT,
                pt.sx + 1.0,
                pt.sy + 2.0,
                so,
                sl,
            ]);
            if pop.is_gold {
                db.cmds.extend_from_slice(&[OP_FILL_RGBA, 255.0, 212.0, 0.0, 1.0]);
            } else {
                db.cmds.extend_from_slice(&[OP_FILL_RGBA, 255.0, 255.0, 255.0, 1.0]);
            }
            db.cmds
                .extend_from_slice(&[OP_FILL_TEXT, pt.sx, pt.sy, so, sl]);
        }
        db.cmds.extend_from_slice(&[OP_GLOBAL_ALPHA, 1.0]);

        db.flush();
        self.draw_buf = db;
    }

    fn emit_floor(&self, db: &mut DrawBuf) {
        db.cmds.extend_from_slice(&[
            OP_SAVE,
            OP_STROKE_RGBA,
            255.0,
            255.0,
            255.0,
            0.07,
            OP_LINE_WIDTH,
            1.0,
        ]);
        let mut x = -4;
        while x <= 4 {
            let near = self.project(x as f32, 0.0, 1.1);
            let far = self.project(x as f32, 0.0, 18.0);
            db.cmds.extend_from_slice(&[
                OP_BEGIN_PATH,
                OP_MOVE_TO,
                near.sx,
                near.sy,
                OP_LINE_TO,
                far.sx,
                far.sy,
                OP_STROKE,
            ]);
            x += 1;
        }

        let mut z = 2;
        while z <= 18 {
            let left = self.project(-4.0, 0.0, z as f32);
            let right = self.project(4.0, 0.0, z as f32);
            let a = if z % 4 == 0 { 0.13 } else { 0.05 };
            db.cmds.extend_from_slice(&[
                OP_STROKE_RGBA,
                255.0,
                255.0,
                255.0,
                a,
                OP_BEGIN_PATH,
                OP_MOVE_TO,
                left.sx,
                left.sy,
                OP_LINE_TO,
                right.sx,
                right.sy,
                OP_STROKE,
            ]);
            if z == 6 || z == 10 || z == 14 {
                let lpt = self.project(-4.25, 0.02, z as f32);
                let (so, sl) = db.push_str(&format!("{}m", z));
                db.cmds.extend_from_slice(&[
                    OP_FILL_RGBA,
                    255.0,
                    255.0,
                    255.0,
                    0.3,
                    OP_FONT,
                    600.0,
                    11.0,
                    1.0,
                    1.0,
                    OP_FILL_TEXT,
                    lpt.sx,
                    lpt.sy,
                    so,
                    sl,
                ]);
            }
            z += 2;
        }
        db.cmds.push(OP_RESTORE);
    }

    fn emit_aim_arc(&self, db: &mut DrawBuf, dx: f32, upward: f32) {
        let (vx, vy, vz) = Self::compute_launch_vel(dx, upward, upward / 150.0);
        db.cmds.push(OP_SAVE);
        for step in 1..=9 {
            let t = (step as f32) * 0.055;
            let px = vx * t;
            let py = 0.72 + vy * t - 0.5 * 4.6 * 0.52 * t * t;
            let pz = 1.35 + vz * t;
            let pt = self.project(px, py, pz);
            let a = 0.65 - (step as f32) * 0.06;
            let r = (5.5 - (step as f32) * 0.4).max(2.2);
            db.cmds.extend_from_slice(&[
                OP_FILL_RGBA,
                255.0,
                212.0,
                0.0,
                a,
                OP_BEGIN_PATH,
                OP_ARC,
                pt.sx,
                pt.sy,
                r,
                OP_FILL,
            ]);
        }
        db.cmds.push(OP_RESTORE);
    }

    fn emit_target(&self, db: &mut DrawBuf, idx: usize) {
        let t = &self.targets[idx];
        let scale_anim = if t.retiring {
            (1.0 - t.retire_anim).max(0.0)
        } else {
            (t.age * 5.0).min(1.0)
        };
        let eff_z = t.z + t.recoil_z;
        let eff_x = t.x + t.recoil_tilt * 0.14;
        let center = self.project(eff_x, t.y, eff_z);
        let floor_pt = self.project(t.x, 0.0, eff_z);
        let w = t.hw * 2.0 * center.scale * scale_anim;
        let h = t.hh * 2.0 * center.scale * scale_anim;
        if w <= 4.0 || h <= 6.0 {
            return;
        }

        let spec = t.spec;
        let cx = center.sx;
        let y_top = center.sy - h * 0.5;
        let y_bot = center.sy + h * 0.5;
        let body_hw = w * 0.5;

        db.cmds.push(OP_SAVE);

        // 1. Floor ground shadow
        db.cmds.extend_from_slice(&[
            OP_FILL_RGBA,
            0.0,
            0.0,
            0.0,
            0.42,
            OP_BEGIN_PATH,
            OP_ELLIPSE,
            floor_pt.sx,
            floor_pt.sy,
            w * 0.5,
            (w * 0.12).max(3.0),
            OP_FILL,
        ]);

        // 2. Thick Black Vertical Mounting Post
        let pole_w = (w * 0.095).max(4.0);
        db.cmds.extend_from_slice(&[
            OP_STROKE_RGBA,
            255.0,
            255.0,
            255.0,
            0.28,
            OP_LINE_WIDTH,
            pole_w + 2.5,
            OP_BEGIN_PATH,
            OP_MOVE_TO,
            floor_pt.sx,
            floor_pt.sy,
            OP_LINE_TO,
            cx,
            y_bot - 2.0,
            OP_STROKE,
            OP_STROKE_RGBA,
            17.0,
            17.0,
            17.0,
            1.0,
            OP_LINE_WIDTH,
            pole_w,
            OP_BEGIN_PATH,
            OP_MOVE_TO,
            floor_pt.sx,
            floor_pt.sy,
            OP_LINE_TO,
            cx,
            y_bot - 2.0,
            OP_STROKE,
        ]);

        // 3. Smooth Anatomical Shooting-Range Man-Target Silhouette
        let mut cpts: Vec<(f32, f32)> = Vec::with_capacity(51);
        for &(u, wn) in &MAN_PROFILE {
            cpts.push((cx + wn * body_hw, y_top + u * h));
        }
        let mut rev_i = MAN_PROFILE.len() - 1;
        while rev_i >= 1 {
            let (u, wn) = MAN_PROFILE[rev_i];
            cpts.push((cx - wn * body_hw, y_top + u * h));
            rev_i -= 1;
        }

        if spec.id == 4 {
            db.cmds
                .extend_from_slice(&[OP_SHADOW, 255.0, 212.0, 0.0, 0.72, 20.0]);
        } else {
            db.cmds
                .extend_from_slice(&[OP_SHADOW, 255.0, 255.0, 255.0, 0.24, 8.0]);
        }

        let n_pts = cpts.len();
        db.cmds.extend_from_slice(&[
            OP_BEGIN_PATH,
            OP_MOVE_TO,
            (cpts[n_pts - 1].0 + cpts[0].0) * 0.5,
            (cpts[n_pts - 1].1 + cpts[0].1) * 0.5,
        ]);
        for i in 0..n_pts {
            let curr = cpts[i];
            let next = cpts[(i + 1) % n_pts];
            db.cmds.extend_from_slice(&[
                OP_QUAD_TO,
                curr.0,
                curr.1,
                (curr.0 + next.0) * 0.5,
                (curr.1 + next.1) * 0.5,
            ]);
        }
        db.cmds.extend_from_slice(&[
            OP_CLOSE_PATH,
            OP_FILL_RGBA,
            255.0,
            255.0,
            255.0,
            1.0,
            OP_FILL,
            OP_SHADOW,
            0.0,
            0.0,
            0.0,
            0.0,
            0.0,
            OP_LINE_JOIN_CAP,
            1.0,
            OP_STROKE_RGBA,
            17.0,
            17.0,
            17.0,
            1.0,
            OP_LINE_WIDTH,
            (w * 0.082).max(3.4),
            OP_STROKE,
        ]);

        // 4. Vertical Japanese Rank Title down Torso
        let title_str = rank_title(spec.id);
        let chars: Vec<char> = title_str.chars().collect();
        let n_chars = chars.len().max(1);
        let torso_top_y = y_top + h * 0.27;
        let torso_bot_y = y_top + h * 0.92;
        let torso_h = torso_bot_y - torso_top_y;
        let font_size = ((w * 0.44).min((torso_h * 0.76) / (n_chars as f32)))
            .round()
            .max(11.0);
        let step_y = font_size * 1.12;
        let torso_mid_y = torso_top_y + torso_h * 0.48;
        let start_char_y = torso_mid_y - (((n_chars - 1) as f32) * step_y) * 0.5;

        db.cmds.extend_from_slice(&[
            OP_FILL_RGBA,
            17.0,
            17.0,
            17.0,
            1.0,
            OP_FONT,
            900.0,
            font_size,
            2.0,
            0.0,
        ]);
        let mut ch_buf = [0u8; 4];
        for (k, &ch) in chars.iter().enumerate() {
            let cs = ch.encode_utf8(&mut ch_buf);
            let (so, sl) = db.push_str(cs);
            db.cmds.extend_from_slice(&[
                OP_FILL_TEXT,
                cx,
                start_char_y + (k as f32) * step_y,
                so,
                sl,
            ]);
        }

        // 5. Crisp Point Tag above Head
        let pts_txt = format!("{}pt", spec.pts);
        let (pso, psl) = db.push_str(&pts_txt);
        let badge_font = (w * 0.17).round().max(9.0);
        let pad_x = (w * 0.08).max(5.0);
        let gap_y = (h * 0.032).max(4.0);
        let stroke_w = (w * 0.035).max(1.8);
        db.cmds.extend_from_slice(&[
            OP_PILL_TAG,
            cx,
            y_top - gap_y,
            badge_font,
            pad_x,
            stroke_w,
            if spec.id == 4 { 1.0 } else { 0.0 },
            pso,
            psl,
        ]);

        // 6. Realistic 3D Embedded Cards
        for sc in &t.stuck_cards {
            self.emit_embedded_card(db, eff_x + sc.dx, t.y + sc.dy, eff_z, sc, scale_anim);
        }

        db.cmds.push(OP_RESTORE);
    }

    fn emit_embedded_card(
        &self,
        db: &mut DrawBuf,
        hit_x: f32,
        hit_y: f32,
        hit_z: f32,
        sc: &StuckCard,
        scale_anim: f32,
    ) {
        let c_hw = 0.145 * scale_anim;
        let protrude = 0.25 * (1.0 - sc.penetrate * 0.42) * scale_anim;
        if protrude <= 0.01 {
            return;
        }

        let twang = (-sc.age * 14.0).exp() * (sc.age * 76.0).sin() * 0.052 * scale_anim;
        let tx = sc.slit_angle.cos();
        let ty = sc.slit_angle.sin();
        let nx = -ty;
        let ny = tx;

        let z_seam = hit_z - 0.006;
        let e0 = self.project(hit_x - tx * c_hw, hit_y - ty * c_hw, z_seam);
        let e1 = self.project(hit_x + tx * c_hw, hit_y + ty * c_hw, z_seam);

        let slit_hw = c_hw * 1.28;
        let s_l = self.project(hit_x - tx * slit_hw, hit_y - ty * slit_hw, z_seam);
        let s_r = self.project(hit_x + tx * slit_hw, hit_y + ty * slit_hw, z_seam);

        let ox = sc.dir_x * protrude + nx * twang;
        let oy = sc.dir_y * protrude + ny * twang;
        let z_tail = z_seam - protrude;
        let t0 = self.project(hit_x - tx * c_hw + ox, hit_y - ty * c_hw + oy, z_tail);
        let t1 = self.project(hit_x + tx * c_hw + ox, hit_y + ty * c_hw + oy, z_tail);

        let sh0 = self.project(
            hit_x - tx * c_hw + ox * 0.42 + 0.045 * scale_anim,
            hit_y - ty * c_hw - 0.095 * scale_anim,
            hit_z - 0.004,
        );
        let sh1 = self.project(
            hit_x + tx * c_hw + ox * 0.42 + 0.045 * scale_anim,
            hit_y + ty * c_hw - 0.095 * scale_anim,
            hit_z - 0.004,
        );

        db.cmds.push(OP_SAVE);

        // A) Cast shadow onto white board
        db.cmds.extend_from_slice(&[
            OP_FILL_RGBA,
            0.0,
            0.0,
            0.0,
            0.25,
            OP_BEGIN_PATH,
            OP_MOVE_TO,
            e0.sx,
            e0.sy,
            OP_LINE_TO,
            e1.sx,
            e1.sy,
            OP_LINE_TO,
            sh1.sx,
            sh1.sy,
            OP_LINE_TO,
            sh0.sx,
            sh0.sy,
            OP_CLOSE_PATH,
            OP_FILL,
        ]);

        // B) Incision cut slit
        db.cmds.extend_from_slice(&[
            OP_LINE_JOIN_CAP,
            1.0,
            OP_STROKE_RGBA,
            0.0,
            0.0,
            0.0,
            0.28,
            OP_LINE_WIDTH,
            (0.032 * e0.scale).max(2.5),
            OP_BEGIN_PATH,
            OP_MOVE_TO,
            s_l.sx,
            s_l.sy,
            OP_LINE_TO,
            s_r.sx,
            s_r.sy,
            OP_STROKE,
            OP_STROKE_RGBA,
            17.0,
            17.0,
            17.0,
            1.0,
            OP_LINE_WIDTH,
            (0.02 * e0.scale).max(1.6),
            OP_BEGIN_PATH,
            OP_MOVE_TO,
            s_l.sx,
            s_l.sy,
            OP_LINE_TO,
            s_r.sx,
            s_r.sy,
            OP_STROKE,
        ]);

        // C) 3D Protruding Half-Card Quad with AO crease gradient
        let mid_ex = (e0.sx + e1.sx) * 0.5;
        let mid_ey = (e0.sy + e1.sy) * 0.5;
        let mid_tx = (t0.sx + t1.sx) * 0.5;
        let mid_ty = (t0.sy + t1.sy) * 0.5;

        db.cmds.extend_from_slice(&[
            OP_CARD_GRAD,
            mid_ex,
            mid_ey,
            mid_tx,
            mid_ty,
            OP_BEGIN_PATH,
            OP_MOVE_TO,
            e0.sx,
            e0.sy,
            OP_LINE_TO,
            e1.sx,
            e1.sy,
            OP_LINE_TO,
            t1.sx,
            t1.sy,
            OP_LINE_TO,
            t0.sx,
            t0.sy,
            OP_CLOSE_PATH,
            OP_FILL,
        ]);

        // Left black stripe on protruding card
        let bf = 0.14;
        let be_x = e0.sx + (e1.sx - e0.sx) * bf;
        let be_y = e0.sy + (e1.sy - e0.sy) * bf;
        let bt_x = t0.sx + (t1.sx - t0.sx) * bf;
        let bt_y = t0.sy + (t1.sy - t0.sy) * bf;
        db.cmds.extend_from_slice(&[
            OP_FILL_RGBA,
            17.0,
            17.0,
            17.0,
            1.0,
            OP_BEGIN_PATH,
            OP_MOVE_TO,
            e0.sx,
            e0.sy,
            OP_LINE_TO,
            be_x,
            be_y,
            OP_LINE_TO,
            bt_x,
            bt_y,
            OP_LINE_TO,
            t0.sx,
            t0.sy,
            OP_CLOSE_PATH,
            OP_FILL,
        ]);

        // 3 exposed edges + crisp trailing paper edge highlight
        db.cmds.extend_from_slice(&[
            OP_STROKE_RGBA,
            0.0,
            0.0,
            0.0,
            0.22,
            OP_LINE_WIDTH,
            1.0,
            OP_BEGIN_PATH,
            OP_MOVE_TO,
            e0.sx,
            e0.sy,
            OP_LINE_TO,
            t0.sx,
            t0.sy,
            OP_LINE_TO,
            t1.sx,
            t1.sy,
            OP_LINE_TO,
            e1.sx,
            e1.sy,
            OP_STROKE,
            OP_STROKE_RGBA,
            255.0,
            255.0,
            255.0,
            0.55,
            OP_LINE_WIDTH,
            1.0,
            OP_BEGIN_PATH,
            OP_MOVE_TO,
            t0.sx,
            t0.sy,
            OP_LINE_TO,
            t1.sx,
            t1.sy,
            OP_STROKE,
            OP_RESTORE,
        ]);
    }

    fn emit_flying_card(&self, db: &mut DrawBuf, idx: usize) {
        let c = &self.cards[idx];
        if c.trail.len() >= 2 {
            db.cmds.push(OP_SAVE);
            let n = c.trail.len() as f32;
            for i in 1..c.trail.len() {
                let p0 = self.project(c.trail[i - 1].0, c.trail[i - 1].1, c.trail[i - 1].2);
                let p1 = self.project(c.trail[i].0, c.trail[i].1, c.trail[i].2);
                let a = ((i as f32) / n) * 0.34;
                db.cmds.extend_from_slice(&[
                    OP_STROKE_RGBA,
                    255.0,
                    212.0,
                    0.0,
                    a,
                    OP_LINE_WIDTH,
                    (0.16 * p1.scale).max(2.0),
                    OP_BEGIN_PATH,
                    OP_MOVE_TO,
                    p0.sx,
                    p0.sy,
                    OP_LINE_TO,
                    p1.sx,
                    p1.sy,
                    OP_STROKE,
                ]);
            }
            db.cmds.push(OP_RESTORE);
        }

        let fs = self.project(c.x, 0.0, c.z);
        db.cmds.extend_from_slice(&[
            OP_FILL_RGBA,
            0.0,
            0.0,
            0.0,
            0.28,
            OP_BEGIN_PATH,
            OP_ELLIPSE,
            fs.sx,
            fs.sy,
            (0.22 * fs.scale).max(4.0),
            (0.07 * fs.scale).max(1.5),
            OP_FILL,
        ]);

        let hw = 0.22;
        let hd = 0.135;
        let cos_a = c.angle.cos();
        let sin_a = c.angle.sin();
        let corners = [(-hw, -hd), (hw, -hd), (hw, hd), (-hw, hd)];
        let mut pts = [ProjPt {
            sx: 0.0,
            sy: 0.0,
            scale: 1.0,
        }; 4];
        for (i, &(lx, lz)) in corners.iter().enumerate() {
            let rx = lx * cos_a - lz * sin_a;
            let rz = lx * sin_a + lz * cos_a;
            pts[i] = self.project(c.x + rx, c.y, c.z + rz);
        }

        db.cmds.extend_from_slice(&[
            OP_SAVE,
            OP_FILL_RGBA,
            255.0,
            212.0,
            0.0,
            1.0,
            OP_BEGIN_PATH,
            OP_MOVE_TO,
            pts[0].sx,
            pts[0].sy,
            OP_LINE_TO,
            pts[1].sx,
            pts[1].sy,
            OP_LINE_TO,
            pts[2].sx,
            pts[2].sy,
            OP_LINE_TO,
            pts[3].sx,
            pts[3].sy,
            OP_CLOSE_PATH,
            OP_FILL,
            OP_STROKE_RGBA,
            17.0,
            17.0,
            17.0,
            1.0,
            OP_LINE_WIDTH,
            3.0,
            OP_BEGIN_PATH,
            OP_MOVE_TO,
            pts[0].sx,
            pts[0].sy,
            OP_LINE_TO,
            pts[3].sx,
            pts[3].sy,
            OP_STROKE,
            OP_RESTORE,
        ]);
    }

    fn on_pointer(&mut self, kind: i32, target: i32, pid: i32, x: f32, y: f32, cat_idx: i32, t_ms: f64) {
        if self.result_open {
            return;
        }
        match kind {
            // pointerdown
            0 => {
                if self.is_game_mode && target == 1 {
                    let win_h = unsafe { _m(4) };
                    if y < win_h * 0.42 {
                        return;
                    }
                }
                unsafe { _a(0, 0.0, 0) };
                let ci = if self.is_game_mode { -1 } else { cat_idx };
                self.drag = Some(DragState {
                    pointer_id: pid,
                    cat_idx: ci,
                    max_dist: 0.0,
                    start_x: x,
                    start_y: y,
                    start_time: t_ms,
                    samples: vec![Sample { x, y, t: t_ms }],
                });
                host_cls_rem(EL_CARD, &self.cls_resp);
                if ci < 0 {
                    host_cls_add(EL_CARD, &self.cls_drag);
                }
            }
            // pointermove
            1 => {
                let (dx, dy, skip_move) = match &mut self.drag {
                    Some(ds) if ds.pointer_id == pid => {
                        let dx = x - ds.start_x;
                        let dy = y - ds.start_y;
                        let dist = dx.hypot(dy);
                        if dist > ds.max_dist {
                            ds.max_dist = dist;
                        }
                        if ds.cat_idx >= 0 && ds.max_dist >= 8.0 {
                            host_cls_add(EL_CARD, &self.cls_drag);
                        }
                        ds.samples.push(Sample { x, y, t: t_ms });
                        while ds.samples.len() > 2 && t_ms - ds.samples[0].t > 95.0 {
                            ds.samples.remove(0);
                        }
                        (dx, dy, ds.cat_idx >= 0 && ds.max_dist < 8.0)
                    }
                    _ => return,
                };
                if skip_move {
                    return;
                }
                let pull_x = dx * 0.38;
                let pull_y = dy * 0.38;
                let tilt_z = clampf(dx * 0.06, -18.0, 18.0);
                let tilt_x = clampf(-dy * 0.05, -16.0, 16.0);
                let flip_part = if self.is_flipped && !self.is_game_mode {
                    "rotateY(180deg) "
                } else {
                    ""
                };
                host_transform(
                    EL_CARD,
                    &format!(
                        "{}translate3d({:.1}px, {:.1}px, 12px) rotateX({:.1}deg) rotateZ({:.1}deg)",
                        flip_part, pull_x, pull_y, tilt_x, tilt_z
                    ),
                );
                if self.is_game_mode {
                    if dy < -8.0 {
                        self.aim_preview = Some((dx, -dy));
                    } else {
                        self.aim_preview = None;
                    }
                }
            }
            // pointerup
            2 => {
                let ds = match self.drag.take() {
                    Some(d) if d.pointer_id == pid => d,
                    other => {
                        self.drag = other;
                        return;
                    }
                };
                let total_dx = x - ds.start_x;
                let total_dy = y - ds.start_y;
                let total_dist = ds.max_dist.max(total_dx.hypot(total_dy));
                let total_elapsed = (t_ms - ds.start_time).max(1.0);

                let first = ds.samples[0];
                let dt = ((t_ms - first.t) as f32).max(8.0);
                let vx = (x - first.x) / dt;
                let vy = (y - first.y) / dt;
                let speed = vx.hypot(vy);

                host_cls_rem(EL_CARD, &self.cls_drag);
                self.aim_preview = None;

                if !self.is_game_mode {
                    if total_dist < 12.0 && total_elapsed < 700.0 {
                        host_transform(EL_CARD, "");
                        if ds.cat_idx >= 0 {
                            self.select_category(ds.cat_idx);
                        } else {
                            self.toggle_flip();
                        }
                        return;
                    }

                    // Pull downward toward viewer -> Copy URL!
                    if total_dy > 48.0 && total_dy > total_dx.abs() * 1.15 {
                        self.copy_profile_url(true);
                        return;
                    }

                    // Flick upward / sideways -> Throw card!
                    if (speed > 0.42 || (total_dist > 68.0 && speed > 0.24)) && total_dy <= 32.0 {
                        self.profile_flicks += 1;
                        unsafe {
                            _a(4, 1.0 + (self.profile_flicks as f32) * 0.15, 0);
                            _b(1, vx, vy, if self.is_flipped { 1 } else { 0 });
                        }
                        self.respawn_hand_card();
                        if self.profile_flicks >= FLICKS_TO_TRIGGER {
                            self.enter_game_mode(false);
                        }
                        return;
                    }

                    host_transform(EL_CARD, "");
                } else {
                    let upward_dy = -total_dy;
                    if (upward_dy > 18.0 && speed > 0.2) || upward_dy > 48.0 {
                        unsafe { _a(4, (0.8 + speed * 0.35).min(1.6), 0) };
                        self.throw_card(total_dx, upward_dy, speed);
                        self.respawn_hand_card();
                    } else {
                        host_transform(EL_CARD, "");
                    }
                }
            }
            // pointercancel
            _ => {
                if self.drag.is_some() {
                    self.drag = None;
                    host_cls_rem(EL_CARD, &self.cls_drag);
                    host_transform(EL_CARD, "");
                    self.aim_preview = None;
                }
            }
        }
    }

    fn on_timer(&mut self, tid: i32) {
        match tid {
            0 => host_cls_rem(EL_RIG, &self.cls_fslide),
            1 => host_hidden(EL_TOAST, true),
            2 => host_transform(EL_CARD, ""),
            3 => {
                host_cls_rem(EL_CARD, &self.cls_resp);
                host_opacity(EL_CARD, "");
            }
            4 => {
                if self.overlay_mounted {
                    host_cls_rem(EL_BANNER, &self.cls_vis);
                }
            }
            5 => {
                if !self.is_game_mode && self.overlay_mounted {
                    host_html(EL_GAME_MOUNT, "");
                    self.overlay_mounted = false;
                }
            }
            _ => {}
        }
    }

    fn on_ui_cmd(&mut self, cmd: i32, arg: i32) {
        match cmd {
            0 => self.toggle_flip(),
            1 => self.close_category_links(true),
            2 => self.select_category(arg),
            3 => self.exit_game_mode(),
            4 => self.start_game(false),
            5 => self.start_game(true),
            6 => {
                let on = unsafe { _a(7, 0.0, 0) } != 0;
                self.sync_sound_ui(on);
            }
            7 => {
                if self.is_game_mode {
                    self.position_card_for_game();
                    self.resize_canvas();
                }
            }
            _ => {}
        }
    }
}

thread_local! {
    static STATE: RefCell<Option<App>> = RefCell::new(None);
}

fn with_app<F: FnOnce(&mut App)>(f: F) {
    STATE.with(|cell| {
        if let Some(ref mut app) = *cell.borrow_mut() {
            f(app);
        }
    });
}

#[no_mangle]
pub extern "C" fn _i(seed_ms: f64) {
    let mut app = App::new(seed_ms);
    app.boot();
    STATE.with(|cell| {
        *cell.borrow_mut() = Some(app);
    });
}

#[no_mangle]
pub extern "C" fn _p(kind: i32, target: i32, pid: i32, x: f32, y: f32, cat_idx: i32, t_ms: f64) {
    with_app(|app| app.on_pointer(kind, target, pid, x, y, cat_idx, t_ms));
}

#[no_mangle]
pub extern "C" fn _c(cmd: i32, arg: i32) {
    with_app(|app| app.on_ui_cmd(cmd, arg));
}

#[no_mangle]
pub extern "C" fn _t(now_ms: f64) {
    with_app(|app| app.tick_game(now_ms));
}

#[no_mangle]
pub extern "C" fn _k(tid: i32) {
    with_app(|app| app.on_timer(tid));
}

#[cfg(test)]
mod tests {
    use super::*;
    use ffi::{reset_mock, MOCK};

    #[test]
    fn test_boot_defaults_to_muted_and_hides_secret_game_dom() {
        reset_mock();
        _i(1_700_000_000_000.0);

        MOCK.with(|m| {
            let mh = m.borrow();
            assert!(!mh.sound_enabled, "Sound must be muted (OFF) by default");
            assert_eq!(
                mh.text.get(&EL_BTN_SOUND_PROF).map(|s| s.as_str()),
                Some("🔇")
            );
            assert!(mh.audio_calls.is_empty(), "No sound should play on boot");

            let root = mh.html.get(&EL_ROOT).expect("root HTML mounted");
            assert!(root.contains("HOTAKE"));
            assert!(root.contains("a.k.a ifhito"));
            assert!(root.contains("data-k=\"34\""));
            assert!(!root.contains("URLコピー"));
            assert!(!root.contains("名刺投げ"));
            assert!(!mh.html.contains_key(&EL_GAME_MOUNT));
        });
    }

    #[test]
    fn test_sound_toggle_works_on_card_screen_and_syncs_with_game_hud() {
        reset_mock();
        _i(1_700_000_000_000.0);

        // Flip while muted -> zero audio calls
        _c(0, 0);
        MOCK.with(|m| assert!(m.borrow().audio_calls.is_empty()));

        // Toggle sound ON from card screen button (cmd 6)
        _c(6, 0);
        MOCK.with(|m| {
            let mh = m.borrow();
            assert!(mh.sound_enabled);
            assert_eq!(
                mh.text.get(&EL_BTN_SOUND_PROF).map(|s| s.as_str()),
                Some("🔊")
            );
            assert_eq!(mh.audio_calls.len(), 1); // confirmation tone
        });

        // Unlock game mode via 3 flicks -> HUD button should also start as 🔊
        for f in 0..3 {
            let t0 = 1000.0 + (f as f64) * 200.0;
            _p(0, 0, 10 + f, 200.0, 450.0, -1, t0);
            _p(1, 0, 10 + f, 205.0, 360.0, -1, t0 + 25.0);
            _p(2, 0, 10 + f, 210.0, 310.0, -1, t0 + 45.0);
        }
        MOCK.with(|m| {
            let mh = m.borrow();
            assert_eq!(mh.text.get(&EL_BTN_SOUND).map(|s| s.as_str()), Some("🔊"));
        });

        // Mute inside game HUD -> BOTH game HUD and profile card button become 🔇
        _c(6, 0);
        MOCK.with(|m| {
            let mh = m.borrow();
            assert!(!mh.sound_enabled);
            assert_eq!(mh.text.get(&EL_BTN_SOUND).map(|s| s.as_str()), Some("🔇"));
            assert_eq!(
                mh.text.get(&EL_BTN_SOUND_PROF).map(|s| s.as_str()),
                Some("🔇")
            );
        });
    }

    #[test]
    fn test_card_flip_and_category_drawer_lifecycle() {
        reset_mock();
        _i(1_700_000_000_000.0);

        // Tap card -> flip to back
        _p(0, 0, 1, 200.0, 400.0, -1, 100.0);
        _p(2, 0, 1, 201.0, 401.0, -1, 160.0);
        MOCK.with(|m| assert!(m.borrow().classes[&EL_CARD].contains("_s_fl")));

        // Tap category 0 (Hobby) -> open drawer
        _p(0, 0, 2, 120.0, 440.0, 0, 300.0);
        _p(2, 0, 2, 120.0, 440.0, 0, 350.0);
        MOCK.with(|m| {
            let mh = m.borrow();
            assert!(mh.classes[&EL_DRAWER].contains("_s_op"));
            assert_eq!(mh.text.get(&EL_DRAWER_HEAD).map(|s| s.as_str()), Some("HOBBY // 趣味"));
            assert!(mh.html[&EL_DRAWER_LIST].contains("sauna-ikitai.com"));
        });

        // Tap card back body -> flip back to front & auto-close drawer
        _p(0, 0, 3, 200.0, 340.0, -1, 500.0);
        _p(2, 0, 3, 200.0, 340.0, -1, 550.0);
        MOCK.with(|m| {
            let mh = m.borrow();
            assert!(!mh.classes[&EL_CARD].contains("_s_fl"));
            assert!(!mh.classes[&EL_DRAWER].contains("_s_op"));
        });
    }

    #[test]
    fn test_pull_downward_copies_url_and_shows_toast() {
        reset_mock();
        _i(1_700_000_000_000.0);

        _p(0, 0, 5, 200.0, 380.0, -1, 100.0);
        _p(1, 0, 5, 202.0, 450.0, -1, 150.0);
        _p(2, 0, 5, 202.0, 460.0, -1, 190.0);

        MOCK.with(|m| {
            let mh = m.borrow();
            assert_eq!(mh.clipboard_copies, 1);
            assert_eq!(
                mh.text.get(&EL_TOAST).map(|s| s.as_str()),
                Some("🔗 URLをコピーしました！")
            );
            assert_eq!(mh.hidden.get(&EL_TOAST), Some(&false));
        });
    }

    #[test]
    fn test_silhouette_collision_headshot_and_round_completion() {
        reset_mock();
        _i(1_700_000_000_000.0);

        assert!(silhouette_half_width_norm(0.202) < silhouette_half_width_norm(0.52));

        // Unlock game mode
        for f in 0..3 {
            let t0 = 500.0 + (f as f64) * 150.0;
            _p(0, 0, 20 + f, 200.0, 450.0, -1, t0);
            _p(1, 0, 20 + f, 200.0, 350.0, -1, t0 + 20.0);
            _p(2, 0, 20 + f, 200.0, 300.0, -1, t0 + 40.0);
        }

        // Place a deterministic Shacho target right in front and fire a headshot card
        with_app(|app| {
            app.targets.clear();
            app.spawn_target(Some(4), Some(0.0), Some(6.0));
            app.targets[0].move_amp = 0.0;
            let head_y = app.targets[0].y + app.targets[0].hh * 0.8; // u = 0.10 (head zone <= 0.21)
            app.cards.push(FlyingCard {
                x: 0.0,
                y: head_y,
                z: 5.8,
                prev_x: 0.0,
                prev_y: head_y,
                prev_z: 5.8,
                vx: 0.0,
                vy: 0.0,
                vz: 15.0,
                angle: 0.0,
                spin_speed: 20.0,
                trail: Vec::new(),
            });
        });

        _t(1000.0);
        _t(1030.0);

        with_app(|app| {
            assert_eq!(app.hits, 1);
            assert_eq!(app.score, 2100, "Shacho 1500pt * 1.4x headshot = 2100pt");
            assert_eq!(app.targets[0].stuck_cards.len(), 1);
            assert!(app.targets[0].recoil_vel_z > 0.0 || app.targets[0].recoil_z > 0.0);
        });

        // Advance past 33s (30s + 3s Shacho bonus) to trigger round finish
        let mut t_ms = 1030.0;
        for _ in 0..700 {
            t_ms += 50.0;
            _t(t_ms);
        }

        MOCK.with(|m| {
            let mh = m.borrow();
            assert_eq!(mh.hidden.get(&EL_RESULT), Some(&false));
            assert_eq!(mh.text.get(&EL_RES_SCORE).map(|s| s.as_str()), Some("2100"));
            assert!(mh.draw_frames > 700);
        });

        // Exit game mode & verify secret DOM unmounts cleanly
        _c(3, 0);
        _k(5);
        MOCK.with(|m| {
            assert_eq!(m.borrow().html.get(&EL_GAME_MOUNT).map(|s| s.as_str()), Some(""));
        });
    }
}
