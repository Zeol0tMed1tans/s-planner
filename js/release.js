/* S-Planner — release history.
 *
 * GENERATED FILE. Edit build-tools/release-notes.json and re-run
 * `node build-tools/stamp-html.js`; do not hand-edit this.
 */
(function (global) {
  'use strict';
  global.APP_VERSION = "V9.0";
  global.APP_CHANNEL = 'release';
  global.RELEASES = [
    {
      "build": "2026-12-06.111",
      "version": "V9.0",
      "date": "2026-12-06",
      "channel": "release",
      "title": {
        "en": "Horizon V9.0 — Next-Gen Andromeda Motion-Blur Engine, Unified HDR Dust-Occluded Stars, Smooth Zoom, Notes Control Center & Upgraded On-Device OCR",
        "zh": "视界 V9.0 —— 仙女座动态模糊引擎、单通道 HDR 尘埃遮挡恒星、丝滑缩放、笔记控制中心与新一代离线 OCR"
      },
      "notes": {
        "en": [
          "Upgraded Notes Galaxy to the full 300,040-point Andromeda M31 + M110 Motion-Blur WebGL2 engine (6,400 M110 companion stars, outer spiral-arm feathering, weak gravitational lensing, triple-buffered STREAM_DRAW depth sorting, toggleable 11-tap cinematic camera motion blur, silky exponential smooth zoom, and an optional M31 Core Flight + Schwarzschild Black Hole Easter Egg tucked cleanly inside Notes Control Center).",
          "Eliminated star glare, zoom-out flicker, layer fighting, and label drift completely: subject stars now render inside the SAME RGBA16F HDR pass with real galactic dust-lane extinction, perspective-scaled anti-aliased pinpoint optics, order-independent additive blending, and laser-locked directional star-caret tags that avoid overlapping neighboring stars.",
          "Fixed the Notes topbar Controls button stacking bug so Notes Control Center always opens cleanly above the Galaxy, added an embedded Star System HUD + Empty-System 'Create first note' prompt + Galaxy Quick Bar, clarified Course Hub notes with an Auto-sync badge, a 1-tap Auto-sync toggle, a 4-card 'How Notes Works' guide, and optional cleanup of unmodified Course Hub shells on Delete-for-all.",
          "Upgraded on-device Timetable OCR with auto dark-mode screenshot inversion, O(N) integral-image local shadow/colored-cell illumination normalization, 3×3 glyph unsharp sharpening, fine auto-deskew (±4.5°), exact-width printed-rule erasure, and adaptive PSM 11/6 dual-pass recognition — authored by Sam Jiang."
        ],
        "zh": [
          "升级笔记星系至完整 300,040 点仙女座 M31 + M110 动态模糊 WebGL2 引擎（6,400 颗 M110 伴星系恒星、外旋臂羽化与弱引力透镜、三缓冲 STREAM_DRAW 深度排序、可开关 11 采样电影级动态模糊、丝滑指数阻尼缩放，并在控制中心中优雅收纳可选的「飞向星核 · 黑洞彩蛋」，日常笔记依然纯粹高效）。",
          "彻底修复恒星过亮、缩远旋转闪烁、图层打架与标签偏移：科目恒星现与仙女座同处单一 RGBA16F HDR 通道，支持真实银盘尘埃带消光、三维透视抗锯齿点光源与零顺序冲突叠加，科目标签新增发光方向尖角并自动避让邻星，0px 死锁紧跟每颗恒星。",
          "彻底修复笔记顶栏控制按钮点击无反应（堆叠层级遮挡）与空恒星系无法新建笔记的问题：新增嵌入式恒星系底栏 HUD、空科目「创建第一篇笔记」引导卡片与星系快捷条；为课程主页新增「自动同步」角标、一键开关、4 格用法速览与完全删除时自动清理未修改课程主页空壳的选项。",
          "全面升级离线课表 OCR：支持深色模式截图自动反相、O(N) 积分图局部光照/彩色单元格底色归一化、3×3 笔画锐化、±4.5° 自动纠偏、精准线宽格线擦除与 PSM 11/6 双通道自适应识别——视界 V9.0 由 Sam Jiang 打造。"
        ]
      }
    },
    {
      "build": "2026-12-06.110",
      "version": "V8.9",
      "date": "2026-12-06",
      "channel": "release",
      "title": {
        "en": "Lumen V8.9 — 1:1 Andromeda M31 Volumetric Galaxy, Pixel-Locked Star Labels & Authentic Apple iOS 26/27 Liquid Glass Reflection",
        "zh": "流光 V8.9 —— 1:1 仙女座 M31 立体星系引擎、0px 紧跟科目标签与原汁原味 iOS 26/27 液态玻璃反光"
      },
      "notes": {
        "en": [
          "Ported the 1:1 WebGL2 Spitzer/Herschel Andromeda M31 + M110 galaxy engine into Notes Galaxy (real NASA FITS volumetric dust & light data, O(N) back-to-front bucket-sorted premultiplied alpha dust absorption, 3D noiseMap fine dust filaments, anisotropic differential-rotation clouds, RGBA16F HDR accumulation & persistent IndexedDB/Cache Storage caching for instant zero-error loading).",
          "Eliminated Galaxy label drift completely: subject labels now project directly from fresh world/camera matrices onto canvas coordinates using compositor-centered translate3d() with zero stale width caching, zero wall-pinning of off-screen stars, and zero lerp lag—staying mathematically pixel-locked to every subject star at 60 FPS across orbit, zoom, pinch, and rotation.",
          "Refined default Liquid Glass back to authentic, serene Apple iOS 26/27 optical crystal (0% loud neon prism by default, keeping iridescent 'Prism' exclusively at the user-chosen extremes) and fixed full-surface curved-glass specular reflection across cards, tiles, bars, dialogs & preview (crisp angled window glint + curved top meniscus glare + pure-white specular rim bevel, plus refined tasteful 'Surprise me' looks).",
          "Official V8.9 release crafted and authored by Sam Jiang, verified under full multi-device regression across Desktop, Phone, Foldable Phone, and iPad."
        ],
        "zh": [
          "1:1 完整移植仙女座 M31 + M110 实测 WebGL2 星系引擎至笔记星系：采用 NASA Spitzer/Herschel 真实 FITS 尘埃与星光数据、O(N) 由远及近桶排序预乘透明立体尘埃遮挡、3D noiseMap 精细尘埃丝与各向异性切向云团、RGBA16F 半浮点 HDR 累加，并内置 IndexedDB + Cache Storage 持久化缓存实现零卡顿秒开。",
          "彻底根治科目标签无法跟随恒星的问题：每帧同步更新世界与相机矩阵并直接投射到画布像素坐标，改用合成层居中 translate3d() 零缓存零拖尾锚定，移出屏幕自动隐藏绝不卡边，无论高速旋转、缩放还是自转都能 60 FPS 像素级牢牢紧跟恒星。",
          "回归纯粹克制的苹果 iOS 26/27 原生液态玻璃默认质感（默认 0% 炫彩，将虹彩棱镜保留在自由化极值区间），并修复玻璃卡片/组件的全表面真实曲面光学反光（锐利斜向窗面反光带、顶部曲面半月眩光与纯白高光倒角，以及克制雅致的「随机灵感」配色）。",
          "V8.9 正式版（作者：Sam Jiang），已通过桌面、手机、折叠屏与 iPad 全设备严苛实测。"
        ]
      }
    },
    {
      "build": "2026-12-06.109",
      "version": "V8.8",
      "date": "2026-12-06",
      "channel": "release",
      "title": {
        "en": "Lumen V8.8 — True 3D Volumetric Galaxy, Universal High-Amplitude Glass Studio, Restored Tight Shell Layout & Color-Matched Stars",
        "zh": "流光 V8.8 —— 统一 3D 立体尘埃银河、全站高幅度液态玻璃光学引擎、精准顶栏间距与色星合一"
      },
      "notes": {
        "en": [
          "Rebuilt the 3D Notes Galaxy into a unified 3D volumetric particle + procedural FBM dust architecture (zero flat pancake planes, zero repeating texture stripes!): plump 3D golden galactic bulge/bar, thick 3D spiral arms, 16 3D globular clusters, unique per-particle luminous nebulae & dark Great Rift molecular clouds, and energy-conserving anti-aliased stars that eliminate rotation flickering.",
          "Matched every subject star to its real Planner subject color (with new Emerald plasma, Cyan-teal giant & Amethyst star classes), removed fake hardcoded category prefixes (no more 'Humanities · Orange dwarf star' on green Chemistry!), and added close-up glare attenuation + calmer bloom so clicking a subject reveals a razor-sharp colored star without blinding glare.",
          "Restored full-context subject labels (name, subject color dot, notes count, mastery %, due) across EVERY device with zero-lag 60 FPS GPU translate3d() star tracking and smart non-stacking placement.",
          "Rebuilt Pro Glass Studio with a universal JS optical compiler (zero WebView-dropped calc() tokens!), expanded freedom across all 12 sliders (true 0%–96% transparency, dramatic reflection/light angle/prism/tint/depth/grain amplitude), and applied the exact same live glass identically across every page, popup, toast, Notes panel, and airy separate 1×4 Homework KPI tiles—plus fixed the mobile topbar blank gap across all views."
        ],
        "zh": [
          "全面重构 3D 笔记星系为统一立体粒子 + 程序化 3D FBM 尘埃云架构（彻底移除扁平纸片平面与重复叠加贴图条纹）：饱满 3D 银心核球与棒旋结构、厚实立体旋臂、16 团 3D 球状星团、每颗独立生成的立体星云与暗尘埃带，并引入能量守恒抗锯齿着色器彻底消除旋转星点闪烁。",
          "实现科目颜色与恒星色星合一（新增翡翠等离子星、青蓝巨星、紫晶星等谱型），彻底移除强行绑定的假分类前缀（不再出现绿色化学显示「Humanities · Orange dwarf star」），并加入近景散光动态衰减与克制辉光，点击科目聚焦恒星时清晰锐利无杂光。",
          "在手机、折叠屏、iPad 与桌面端全面恢复完整科目标签信息（名称、科目色点、笔记数、掌握度与截止提醒），采用同步 GPU translate3d() 实现 60 FPS 零延迟紧跟恒星与智能防重叠排布。",
          "以纯 JS 通用光学编译器重写「液态玻璃工坊」（彻底修复移动端 WebView 忽略 calc() 导致反光/棱镜无变化的 Bug），大幅拓宽 12 项滑杆自由度与变化幅度（支持真正 0%–96% 自由透明度），全站所有页面、弹窗、笔记及疏朗独立的 1×4 作业玻璃卡片完全同步响应，并彻底修复手机端顶栏下方大段空白错位问题。"
        ]
      }
    },
    {
      "build": "2026-12-06.108",
      "version": "V8.7",
      "date": "2026-12-06",
      "channel": "release",
      "title": {
        "en": "Lumen V8.7 — Final Flagship Edition: Spacious Galaxy Stars, Subject Preview Flow, Preview-First Spacious Notes & Fold-Phone Stability",
        "zh": "流光 V8.7 —— 旗舰收官版：疏朗星系星距、科目预览浮卡、笔记默认预览与手机大屏书写、折叠屏稳态适配"
      },
      "notes": {
        "en": [
          "Redesigned Galaxy subject star spacing with 64-pass anisotropic 3D + screen-plane Poisson repulsion so stars keep an organic, natural scatter with generous distance between every pair—no more stacked or colliding labels across Desktop, iPad, Fold, or Phone.",
          "Restored clean Subject Preview flow: tapping any star, subject label, or subject chip ALWAYS pops out a luminous Subject Preview card (stats, description, planet strip, and Enter system button) instead of jumping directly inside.",
          "Set Notes pages to open in Preview mode by default (not Write) and expanded mobile reading & writing space to a full-screen edge-to-edge canvas—nearly 2x larger on phones.",
          "Fixed foldable phone fold/unfold UI crashes: unified the 760px responsive shell across CSS & JS, added live fold/unfold re-layout + Folio inset resync, guarded transient 0x0 hinge frames so Three.js/WebGL never NaN-crashes, restored translucent Liquid Glass across all startup HW reminder popups & dialogs, upgraded Calendar's + button to choose Homework or Event, and added final Milky Way chromatic diffraction detail plus an upgraded V8.7 Release Notes & Updating page."
        ],
        "zh": [
          "重构星系科目星距算法（64 轮各向异性 3D + 倾角投影排斥），保持自然微随机分布的同时拉开所有恒星间距，彻底解决科目标签堆叠挤压问题。",
          "恢复并优化科目预览流程：点击任意恒星、标签或科目入口都会先弹出高质感科目预览卡（展示详情、进度与笔记行星），再点击「Enter system」进入星系，不再直接误跳。",
          "笔记页面默认打开即进入「预览（Preview）」模式而非编辑模式，并为手机端打造全屏紧凑化阅读与书写画布，可视读写空间扩大近一倍。",
          "彻底修复折叠屏手机开合切换导致的界面崩溃与错乱：统一 760px 响应式外壳、新增开合实时重排与笔记视口同步、拦截折叠瞬间 0×0 异常帧防止 WebGL 崩溃；恢复启动作业提醒弹窗与所有对话框的真实半透明液态玻璃质感；升级日历右上角 + 按钮支持选择新建作业或新建日程，并带来最终版银河星芒细节与全新 V8.7 更新页。"
        ]
      }
    },
    {
      "build": "2026-12-06.107",
      "version": "V8.6.10",
      "date": "2026-12-06",
      "channel": "release",
      "title": {
        "en": "Lumen V8.6.10 — Real Astronomical Galaxy Stars, Clean Above-Star Labels (All Visible, 15 EN / 10 ZH Limit), Free Glass Studio & UI Overhaul",
        "zh": "流光 V8.6.10 —— 真实星芒恒星特效、清晰正上方全显科目标签、自由玻璃工坊与旗舰级界面焕新"
      },
      "notes": {
        "en": [
          "Replaced round glowing dots in Notes Galaxy with real Hubble/JWST-style astronomical stars: crisp 512px 4+4 diffraction starburst spikes, intense pinpoint stellar nuclei, delicate tinted aureoles, live multi-frequency twinkling scintillation, miniature pulsar relativistic jets, and rest-hidden selection rings.",
          "Simplified and perfected Galaxy subject labels: removed line stems and occlusion hiding so EVERY subject stays 100% visible at the same time directly above its own star at 60 FPS, improved iPad/phone free-area framing, and enforced exact truncation only when names exceed 15 English characters or 10 Chinese characters.",
          "Launched the redesigned Glass Studio in Settings -> Appearance: interactive live optical preview stage with live readout, 6 curated material presets (Clear, Frosted, Deep, Prism, Velvet, Liquid), 12 free fine-tune sliders across 3 optical groups (Blur, Opacity, Saturation, Brightness, Colour tint, Reflection, Light angle 0-360 deg, Prism edge glow, Border thickness, Corner radius, Depth & shadow, Frost grain), custom saved looks (synced across devices), Surprise me randomizer, and high-contrast Galaxy toasts."
        ],
        "zh": [
          "彻底告别银河中的圆形亮点，为每个科目恒星打造真实哈勃/韦伯级恒星特效：高清 512px 4+4 十字与斜向衍射星芒、锐利炽热星核、细腻色晕、多频动态闪烁、脉冲星双极喷流，并隐藏静止状态的人工圆环。",
          "化繁为简优化科目标签：移除连接细线与遮挡隐藏逻辑，确保所有科目始终 100% 同屏清晰可见并紧贴各自恒星正上方 60 FPS 跟随；优化 iPad 与手机可用视口构图，并严格仅在超过 15 个英文字符或 10 个汉字时才显示省略号。",
          "在「设置 → 外观」全新重制「液态玻璃工坊」：实时光学预览台与参数读数、6 款材质预设（清透/雾面/深邃/棱镜/丝绒/液镜）、3 大光学分区共 12 项自由滑杆（模糊/不透明/饱和/亮度/染色/反射/0-360°光线角度/棱镜光边/描边厚度/圆角/立体浮影/微磨砂纹理）、支持保存自定义玻璃配方（云同步）、随机灵感与星图高对比提示条修复。"
        ]
      }
    },
    {
      "build": "2026-12-06.106",
      "version": "V8.6.9",
      "date": "2026-12-06",
      "channel": "release",
      "title": {
        "en": "Lumen V8.6.9 — Balanced Star Brightness, Authentic Barred-Spiral Milky Way, Real-Time Zero-Twitch Label Binding & iOS 27 Liquid Glass",
        "zh": "流光 V8.6.9 —— 恒星亮度双景平衡、真实棒旋银河细节、零抽搐实时星标绑定与 iOS 27 级液态玻璃反射"
      },
      "notes": {
        "en": [
          "Fixed opposite star brightness extremes: calmed central stars inside Star System view with crisp visible granulation, sunspots, limb darkening, and distance-attenuated corona (no blinding glare hiding planets), while elevating subject stars in the Galaxy overview into bright, unmistakable 1st-magnitude beacons with vivid subject-tinted halos and crisp diffraction spikes.",
          "Upgraded the Notes Galaxy into an authentic barred-spiral Milky Way (SBbc) featuring an angled 28-deg golden central bar and nuclear bulge, two primary logarithmic spiral arms + two secondary arms + local Orion Spur, feathery Great Rift dark equatorial dust lanes, pinpoint H-II rose star-forming knots, and 14 3D globular clusters.",
          "Rebuilt subject & planet label binding at 60 FPS with zero throttling and zero layout thrash: labels stay real-time bound directly above or below their own star with a crisp tinted anchor stem (zero twitching, never drifting onto another star, and alternating cleanly above/below in flat edge-on views instead of stacking vertically).",
          "Upgraded Liquid Glass reflection to an iOS 27 optical specular rim aesthetic (curved meniscus glint + subtle chromatic prism edge dispersion) and fixed CSS specificity blockers so Dark/Light Glass depths (Clear/Frosted/Deep), all 5 live sliders, Paper vs Glass, and Classic/Float/Rail/Solid nav layouts all change visibly and reliably."
        ],
        "zh": [
          "双向校准星系与恒星系统亮度：进入科目星系后恒星辉光柔和克制，清晰呈现表面米粒组织、太阳黑子与临边昏暗，不再刺眼遮挡行星；在银河总览中大幅提升各科目恒星核心与色光星芒亮度，告别过暗难以辨认。",
          "重塑更接近真实银河系的棒旋星系（SBbc）细节：新增 28° 金色中心银棒与核球、两条主对数旋臂 + 两条次旋臂 + 猎户座本地支臂、赤道暗尘埃大裂谷、玫瑰色 H-II 恒星诞生区与 14 个 3D 球状星团。",
          "彻底重构 60 FPS 零抽搐实时星标绑定：移除 240ms 延迟与大范围排斥偏移，每个科目名称通过细光锚线紧贴自己恒星的正下方或正上方，杜绝抽搐抖动、告别标签漂移到别的星系，并在平视银河截面时优雅上下错落、不再垂直堆叠成柱。",
          "升级类 iOS 27 光学液态玻璃反射（曲面弯月高光边缘 + 细腻棱镜色散光边），并修复样式优先级冲突，确保深浅模式下清透/磨砂/厚重玻璃深度、全部 5 项滑杆、纸感/玻璃切换以及经典/悬浮/侧栏/纯色导航均实时生效、清晰可换。"
        ]
      }
    },
    {
      "build": "2026-12-06.105",
      "version": "V8.6.8",
      "date": "2026-12-06",
      "channel": "release",
      "title": {
        "en": "Lumen V8.6.8 — Ultra-fast App-Storage Notes Galaxy on all devices, reference-grade 3D Milky Way, zero-jump transitions, Reflective Glass & Countdown fix",
        "zh": "流光 V8.6.8 —— 全设备应用存储极速星图、原版画质 3D 银河与无跳变转场、可调反射液态玻璃与倒计时修复"
      },
      "notes": {
        "en": [
          "Eliminated mobile Galaxy timeouts and made Notes Galaxy open in <4.5s (and <1s once cached) on Android phones, iPads, and desktops: added persistent App Storage pre-caching (IndexedDB + Cache Storage) via GalaxyCache.warm() with live streaming byte progress, minified galaxy.html, and a zero-reload persistent Galaxy stage across Galaxy <-> List switches.",
          "Restored original reference visual richness + bloom + Retina sharpness on iPad, Android, and desktop with realistic white, warm golden-yellow & subtle blue stars/stardust, soft fading outer spiral arcs, a multi-depth 3D parallax starfield backdrop, organic non-grid Poisson-spaced subject stars (never a square grid), 16 star classes & 18 procedural planet biomes, and zero-jump camera handovers across every layer transition.",
          "Added a 5th live Glass Reflection slider in Settings -> Appearance wired together with Blur, Opacity, Saturation, and Radius across every glass card, bar, button, Folio pane, and Homework card subject glass chip (fixing small/transparent subject pills), tightened glass padding to a clean density sweet spot, and fixed Countdown to show Already done instead of positive remaining days after an event date passes."
        ],
        "zh": [
          "彻底解决手机端星图加载超时并实现 Android 手机、iPad 与桌面端全设备极速打开（缓存后 <1 秒）：新增基于 IndexedDB 与 Cache Storage 的应用存储提前预加载、实时下载进度条、压缩 galaxy.html，并在星图与列表切换时常驻 WebGL 舞台零重载秒切。",
          "全面恢复 iPad、Android 与桌面端的原版高精度星图画质、辉光与 Retina 清晰度：采用更真实的白/暖黄/点缀蓝星尘色彩、自然渐隐外旋臂、多层 3D 视差星空背景、保证安全间距的自然离散科目星系排布（告别方阵感）、16 种恒星与 18 种程序化行星地貌，并彻底消除进出层动画结束时的镜头缩放跳变。",
          "在「设置 → 外观」新增第 5 个「玻璃光泽反射」滑杆，并与模糊、透明、饱和、圆角同步联动全应用卡片、顶栏、按钮、笔记面板及作业卡片科目玻璃标签（修复科目玻璃过小无效果问题）；精调玻璃留白至舒适甜点密度，并修复倒计时到期后继续显示正数天数的问题（过期后清晰显示「已完成」）。"
        ]
      }
    },
    {
      "build": "2026-12-05.104",
      "version": "V8.6.7",
      "date": "2026-12-05",
      "channel": "release",
      "title": {
        "en": "Lumen V8.6.7 — Instant Notes Galaxy on all devices, wheel zoom, reflective Light & Dark glass, Home Cover restore & MON (Next week)",
        "zh": "流光 V8.6.7 —— 全设备极速星图与滚轮缩放、浅/深色反射液态玻璃、恢复自定义首页封面与下周 A/B 课表自动预览"
      },
      "notes": {
        "en": [
          "Rebuilt Notes Galaxy for instant <3s loading on all devices and a realistic 3D Milky Way profile: removed 770 KB of dead Three.js from folio.js (3x smaller), eliminated the 34-request Service Worker install storm, calmed WorkBuddy sync polling from 100ms to 2000ms (restoring live sync health), enabled immutable caching + request deduplication, upgraded to 42,000 3D stars (22,000 mobile) with a plump triaxial bulge, warped logarithmic arms, dark dust rift, spherical halo & globular clusters, darkened the shiny backdrop to deep velvet cosmos, sharpened and toned down star diffraction spikes, kept animation smoothly running even when the mouse is idle, and switched wheel scroll to smooth zoom.",
          "Fixed invisible white-on-white Light-mode text in Notes List view (All notes, All filter pill, and every note title) and upgraded Liquid Glass with genuine diagonal specular reflections, caustic rim lighting, live Clear/Frosted/Deep & slider support, and full palette-synced colors across BOTH Light & Dark themes and all UI styles.",
          "Restored the Home Cover display card (rich built-in default Liquid artwork + full live customization with built-in artworks & custom photos, removing the galaxy reference photo from cover presets), enforced strict 1-row / 1-line text on every slide bar app-wide while converting Homework Add Category/Priority and 4+ option pickers to unclipped Liquid Glass pill chips, and added automatic A/B next-week preview labeled MON (Next week) on weekends and no-class days across Timetable, Calendar Day Detail, and Today rail."
        ],
        "zh": [
          "全面重构笔记星图以实现全设备极速秒开与更真实立体的 3D 银河轮廓：移除 folio.js 中 770 KB 冗余 Three.js（体积直降 3 倍）、消除 Service Worker 34 路安装并发风暴、将托管同步轮询调优至 2000ms 恢复同步在线、启用星图长期缓存与并发去重；将恒星密度提升至 4.2 万颗（移动端 2.2 万颗）并重塑饱满 3D 银心核球、对数旋臂、暗尘埃带、球状银晕与球状星团，压暗过亮背景为深邃暗空，将星芒改为更克制尖锐的星针效果，彻底修复鼠标静止时动画卡停的问题，并将滚轮/触控板改为顺滑缩放。",
          "修复浅色模式笔记列表页白底白字（All notes、All 筛选胶囊与全部笔记标题），全面升级浅色与深色双主题的反射液态玻璃（真实斜向镜面高光、折射边缘与 Clear/Frosted/Deep 及滑杆联动），并让全部滑块与控件严格跟随 11 套配色与自定义色。",
          "恢复首页封面展示卡片的默认精美液态艺术图与完整自定义能力（移除银河参考图作为封面预设），全应用 2-3 项滑块严格保持单行单排文字，将新建作业分类/优先级与 4+ 项选择器升级为无截断玻璃胶囊组，并在周六、周日及当日无课时全视图自动预览下周正确 A/B 课表并清晰标示为「周一（下周）」。"
        ]
      }
    },
    {
      "build": "2026-12-05.103",
      "version": "V8.6.6",
      "date": "2026-12-05",
      "channel": "release",
      "title": {
        "en": "Lumen V8.6.6 — Rock-solid updates, 2x lighter <3s Notes Galaxy & full Phone UI repair",
        "zh": "流光 V8.6.6 —— 彻底修复版本回退混杂、星图引擎减半秒开与手机端全面精修"
      },
      "notes": {
        "en": [
          "Hardened Service Worker and Update.install() so update reloads (?u=) always bypass stale caches, scope shell reads to the current SHELL_CACHE, fetch fresh assets during SW install, stamp APP_VERSION in build.js, and eliminate any V8.0 fallback or mixed old+new cached UI.",
          "Deduplicated Three.js inside galaxy-engine.js (cutting bundle size nearly in half), added background pre-fetch for galaxy.html & galaxy-engine.js on all devices plus early modulepreload, and fixed Light-mode Notes loading so it always shows a deep starry cosmos instead of a white flash.",
          "Fixed major phone UI defects: restored all 5 Settings tabs on one clean bar (no offscreen overflow), fixed text spilling out of sliding pills (Follow system, Automatic, Liquid Glass, Mean of percentages, Percent midpoint, All time), fixed Finished hero grid holes, resized oversized phone checkboxes to 24px, restored colored dark-mode Tool icons, and polished Notes Controls alignment."
        ],
        "zh": [
          "全面加固 Service Worker 与更新安装流程：带 ?u= 的更新重载强制绕过旧缓存、读写严格限定在当前 SHELL_CACHE、安装时禁用陈旧 HTTP 缓存、同步写入 APP_VERSION 并移除 V8.0 回退，彻底杜绝回退旧版或新旧界面混杂。",
          "消除 galaxy-engine.js 内重复打包的两份 Three.js（体积直降近半），全设备后台预取星图文件并加入 modulepreload，同时修复浅色模式下笔记加载闪白背景的问题，全程保持深空星海。",
          "全面修复手机端严重界面问题：恢复设置顶部 5 个标签完整同排显示、修复全部滑块文字溢出白底（Follow system/Automatic/Liquid Glass 等）、修复已完成页卡片空洞、缩小过大的手机勾选框、恢复暗色工具彩标，并优化笔记控制面板对齐。"
        ]
      }
    },
    {
      "build": "2026-12-05.102",
      "version": "V8.6.5",
      "date": "2026-12-05",
      "channel": "release",
      "title": {
        "en": "Lumen V8.6.5 — <3s Notes Galaxy everywhere, Liquid Glass & all-appearance fixes",
        "zh": "流光 V8.6.5 —— 全设备 3 秒星图、液态玻璃与全外观深度修复"
      },
      "notes": {
        "en": [
          "Fixed the root Service Worker navigate-mode crash on sharecode-protected hosts, propagated sharecode to both galaxy.html and galaxy-engine.js, added cache-first Galaxy loading + Brotli-11 compression + Three.js tree-shaking so Notes Galaxy opens in <3s on all devices including low-end phones.",
          "Added Clear all subjects across the Notes Controls header, Library rail, Galaxy menu, and Subject modal; restored the live Sync status corner dot alongside the centered cloud icon and border ring.",
          "Fixed Light-mode white-on-white buttons and Grades tiles, eliminated Dark-mode pitch-black Calendar cells, fixed 2-row phone sliding bars so 2-3 item bars stay on one clean row, and upgraded Liquid Glass reflections across all appearances, palettes, glass levels, and nav styles."
        ],
        "zh": [
          "彻底修复带 sharecode 托管环境下 Service Worker 导航请求崩溃导致全设备无法加载笔记星图的根因；为 galaxy.html 与 galaxy-engine.js 补全 sharecode、优先缓存、Brotli-11 压缩与 Three.js 精简打包，实现全设备与低端机 3 秒内打开。",
          "在笔记控制栏、文库侧栏、星图菜单及科目弹窗均加入安全确认的一键清空科目；恢复同步云图标右上角实时状态圆点并保留居中大图标与状态光环。",
          "修复浅色模式白字白底按钮与成绩卡片、消除暗色日历纯黑低可读性、修复手机端 2-3 项分段滑块换行成两行的问题，并全面升级所有外观/配色/玻璃档位与导航样式的液态玻璃高光反射。"
        ]
      }
    },
    {
      "build": "2026-12-05.101",
      "version": "V8.6.4",
      "date": "2026-12-05",
      "channel": "release",
      "title": {
        "en": "Lumen V8.6.4 — 77-route multi-device & fold-phone UI perfection",
        "zh": "流光 V8.6.4 —— 全设备与折叠屏 77 项界面精修"
      },
      "notes": {
        "en": [
          "Completed a 77-route multi-device UI audit across Desktop (1440/1280), Tablet (1024), Fold-phone inner (717) & cover (344), and Phone (390/360) in dark/light, glass/solid, float/rail/solid nav, and EN/ZH.",
          "Fixed all card-to-card sticking gaps, segmented/button-group vertical clipping and narrow-phone 5-button squeezing (Grades & Settings), Timetable period clipping, Notes split-view overlap, and instant offline-safe Milky Way Galaxy boot with shiny point-source stars."
        ],
        "zh": [
          "完成覆盖桌面（1440/1280）、平板（1024）、折叠屏展开（717）与外屏（344）、手机（390/360）及深浅主题、玻璃/实色、导航样式与中英文的 77 项界面矩阵巡检。",
          "修复全部卡片间距紧贴、成绩与设置分段按钮纵向截断及窄屏挤压、课表节次截断、笔记分栏遮挡，并确保银河星图以闪耀恒星形态秒开。"
        ]
      }
    },
    {
      "build": "2026-12-05.100",
      "version": "V8.6.3",
      "date": "2026-12-05",
      "channel": "release",
      "title": {
        "en": "Lumen V8.6.3 — instant Milky Way Notes, shiny stars & UI polish",
        "zh": "流光 V8.6.3 —— 银河笔记秒开、闪耀恒星与全面界面精修"
      },
      "notes": {
        "en": [
          "Removed render-blocking Google Fonts from Notes Galaxy and switched to instant non-blocking boot so Notes loads fast on both desktop and low-end phones, with high-quality Milky Way artwork, real shiny point-source subject stars (not balls), no transition light-ball glare, full trackpad 2D orbit/pinch-zoom, and Clear all subjects in both the Galaxy menu and Notes controls.",
          "Fixed Notes classic split-view overlap under the fixed sidebar/topbar with translucent glass over the persistent starfield, removed blinding hero cover glare, added curved specular glass reflections, aligned empty Today strip onto one symmetrical line, fixed Timetable period clipping, fixed dark-mode Grades RAW GPA contrast & uniform card corners, and enlarged/centered the Sync cloud icon."
        ],
        "zh": [
          "移除笔记星图阻塞加载的 Google Fonts 外链并改为即时异步启动，确保手机与电脑均可在极短时间内打开高质量银河星图；主体星改为真实闪耀恒星（不再是圆球），移除层级切换诡异光球，完善触控板双指旋转/捏合缩放，并在星图菜单与文库控制栏加入安全确认的一键清空科目。",
          "修复笔记列表分栏被侧栏/顶栏遮挡并保留星空背景与玻璃高光反射；消除主页封面刺眼高光；今日空状态改为单行对称；修复课表节次时间截断；修复暗色模式成绩页 RAW GPA 黑字不可读与圆角不统一；放大并居中同步云图标。"
        ]
      }
    },
    {
      "build": "2026-12-05.99",
      "version": "V8.6.2",
      "date": "2026-12-05",
      "channel": "release",
      "title": {
        "en": "Lumen V8.6.2 — Milky Way Galaxy overhaul & full UI polish",
        "zh": "流光 V8.6.2 —— 银河星图全面重构与界面精修"
      },
      "notes": {
        "en": [
          "Overhauled Notes Galaxy with a barred-spiral Milky Way, volumetric dust lanes, luminous glowing stars, fast <3s mobile loading, full trackpad orbit/pinch-zoom, zero misleading leader lines, smooth level transitions, and a persistent starfield in every mode.",
          "Fixed desktop Library/List overlap, light-mode editor readability, centered the Sync cloud icon with a status border ring, removed the double Search border, and polished Today/Homework, Timetable, Grades, Settings segmented bars, and dark-mode contrast.",
          "Fixed update prompts so devices always see and install the exact latest version."
        ],
        "zh": [
          "重构笔记银河星图：真实棒旋银河与尘埃带、真实发光恒星、低端手机3秒内流畅加载、完整触控板双指旋转与捏合缩放、移除杂乱连线、消除层级切换卡顿，并在所有模式下保留星空背景。",
          "修复桌面端笔记列表遮挡与浅色编辑器可读性；同步云图标居中并改用边框状态光环；移除双层搜索框；统一分段滑块与作业/课表/暗色模式对比度。",
          "修复版本更新提示，确保手机与桌面端始终准确更新到最新版本。"
        ]
      }
    },
    {
      "build": "2026-12-05.98",
      "version": "V8.6.1",
      "date": "2026-12-05",
      "channel": "release",
      "title": {
        "en": "Lumen V8.6.1 — focused Galaxy and layout fixes",
        "zh": "流光 V8.6.1 —— 星系与布局针对性修复"
      },
      "notes": {
        "en": [
          "Reduce Galaxy rendering and label-layout cost while preserving its spiral artwork, subject colours and star effects. Remove misleading leader lines and smooth trackpad rotation and camera transitions.",
          "Make the Homework shortcut a readable text action, prevent narrow settings buttons from breaking English words, and keep completed-task content separated.",
          "Move the sync control into the open title space and refresh the bottom navigation when the selected language changes."
        ],
        "zh": [
          "降低星系渲染与标签布局开销，保留螺旋星系艺术、科目颜色与恒星效果；移除误导性连线，优化触控板旋转与镜头切换。",
          "作业入口改为清晰的文字操作，避免窄屏按钮拆分英文单词，并保持已完成任务内容互不重叠。",
          "同步控件移至标题旁的空余区域，语言切换或同步后底部导航会立即更新。"
        ]
      }
    },
    {
      "build": "2026-12-05.97",
      "version": "V8.6.1",
      "date": "2026-12-05",
      "channel": "release",
      "title": {
        "en": "Lumen V8.6.1 — expanded galaxy choices and refined controls",
        "zh": "流光 V8.6.1 —— 更多星系选择与精致控件"
      },
      "notes": {
        "en": [
          "Choose from twelve star styles and fourteen procedural planet surfaces. Planet looks are available when creating or editing a note, and custom Notes-owned subject stars survive saving and reloads.",
          "Keep the responsive layout, readable Grades and reliable Notes delivery fixes, and remove the nested background seam from the Galaxy search control.",
          "Match every subject star, glow and orbit tint to its assigned subject colour. Use themed light/dark Notes loading cards, readable Homework links, and one layered-glass Homework card design with full-height subject stripes everywhere."
        ],
        "zh": [
          "新增十二种恒星样式与十四种程序化行星表面。新建或编辑笔记时可选择行星外观，笔记专属科目的恒星选择可在保存和刷新后保留。",
          "保留响应式布局、清晰成绩与可靠笔记加载修复，并移除星系搜索按钮内部重复背景造成的拼接痕迹。",
          "每个科目的恒星、光晕与轨道颜色均跟随科目指定颜色。笔记加载页适配明暗外观；作业链接清晰可读，所有作业卡片统一为带贯穿科目色条的分层液态玻璃样式。"
        ]
      }
    },
    {
      "build": "2026-12-04.96",
      "version": "V8.6.1",
      "date": "2026-12-04",
      "channel": "release",
      "title": {
        "en": "Lumen V8.6.1 — reliable Notes delivery and readable Grades",
        "zh": "流光 V8.6.1 —— 可靠笔记加载与清晰成绩页面"
      },
      "notes": {
        "en": [
          "Bundle the Notes graphics engine into one local cached module, avoiding a fragile chain of module requests. Preserve existing notes, subjects, Working Progress and synchronization data.",
          "Restore readable Grades and Finished accent cards, reorganize phone filters and score tiles, and keep phone Working Progress sections collapsed until tapped."
        ],
        "zh": [
          "将笔记图形引擎打包为单个本地缓存模块，避免多文件模块请求链导致加载失败。保留现有笔记、科目、工作进度与同步数据。",
          "修复成绩与已完成页面的高亮卡片对比度，整理手机筛选器和成绩卡片；手机工作进度默认折叠，点按即可展开。"
        ]
      }
    },
    {
      "build": "2026-12-04.95",
      "version": "V8.6",
      "date": "2026-12-04",
      "channel": "release",
      "title": {
        "en": "Lumen V8.6 — comprehensive UI and reliability fixes",
        "zh": "流光 V8.6 —— 全面界面与可靠性修复"
      },
      "notes": {
        "en": [
          "Refine shared surfaces, normal-height full-width bars, text contrast and truncation, Settings selection, Notes loading recovery, subject colors and label connectors, touch/mouse galaxy navigation, the scrollable subject list, and the contained phone note panel.",
          "Fix Notes modal layering, tablet/sidebar geometry, compact Settings controls, Search/Sync hit areas, final-frame planet-label placement, and reminder placement and dismissal. Keep Working Progress cards fully readable without fading.",
          "Use the three-section Working Progress board with desktop mouse drag-and-drop, phone column scrolling, and matching colored planet labels. Preserve shared synchronized data and existing deployment identities."
        ],
        "zh": [
          "改进共享表面、全宽标准高度栏、文字对比度与截断、设置选中态、笔记加载恢复、科目颜色与标注连线、触控与鼠标星系导航、可滚动科目列表及手机笔记面板。",
          "修复笔记弹窗层级、平板侧栏布局、紧凑设置控件、搜索与同步点击区域、最终画面的行星标签位置，以及提醒的位置与关闭操作。工作进度卡片不再淡出，文字始终清晰。",
          "工作进度分为三栏，电脑支持鼠标拖动，手机支持横向滑动，行星显示对应的彩色状态。保留共享同步数据与既有部署身份。"
        ]
      }
    },
    {
      "build": "2026-12-04.94",
      "version": "V8.5",
      "date": "2026-12-04",
      "channel": "release",
      "title": {
        "en": "Lumen V8.5 — an unobstructed, responsive galaxy",
        "zh": "流光 V8.5 —— 无遮挡的响应式星系"
      },
      "notes": {
        "en": [
          "Make the Notes galaxy a full-screen starfield behind themed glass, with a collapsible controls panel, clearer subject stars, aggregate and per-planet progress, touch/mouse orbit and zoom, faster mobile rendering, and automatic List recovery. Fix bar sizing, tablet/desktop sidebars, colored task indicators, rounded surfaces, and layout spacing."
        ],
        "zh": [
          "笔记星系改为全屏星空背景与主题玻璃，提供可收起控制面板、清晰科目恒星、汇总及行星进度、触控与鼠标旋转缩放、更流畅的移动端渲染和自动列表恢复。修正栏尺寸、平板与电脑侧栏、彩色作业标记、圆角与排版间距。"
        ]
      }
    },
    {
      "build": "2026-12-03.93",
      "version": "V8.2.1",
      "date": "2026-12-03",
      "channel": "release",
      "title": {
        "en": "Lumen V8.2.1 — reliable galaxy module delivery",
        "zh": "流光 V8.2.1 —— 星系模块稳定加载"
      },
      "notes": {
        "en": [
          "Fix the Notes galaxy's local Three.js module path so production packaging includes the engine; restore actual 3D planets, status badges, and local loading."
        ],
        "zh": [
          "修正笔记星系本地 Three.js 模块路径，确保生产打包包含引擎；恢复实际 3D 行星、进度标记与本地加载。"
        ]
      }
    },
    {
      "build": "2026-12-03.92",
      "version": "V8.2.1",
      "date": "2026-12-03",
      "channel": "release",
      "title": {
        "en": "Lumen V8.2.1 — reliable Notes and clearer glass",
        "zh": "流光 V8.2.1 —— 可靠笔记加载与清透玻璃"
      },
      "notes": {
        "en": [
          "Notes gains a visible loading recovery path, a full-height upper bar, and reflective obsidian glass. Ordinary pages use lighter translucent glass, with consistent rounded borders, fully rounded calendar homework, and more comfortable spacing."
        ],
        "zh": [
          "笔记新增可见的加载恢复路径与完整高度顶栏，采用反射黑曜石玻璃。普通页面使用更明亮的半透明玻璃，统一圆角描边、完整日历作业圆角，并增加排版间距。"
        ]
      }
    },
    {
      "build": "2026-12-03.91",
      "version": "V8.2.1",
      "date": "2026-12-03",
      "channel": "release",
      "title": {
        "en": "Lumen V8.2.1 — Working Progress in every planet label",
        "zh": "流光 V8.2.1 —— 每颗行星的进度标签"
      },
      "notes": {
        "en": [
          "Every 3D planet label now includes a colored Not started, Working progress, or Completed badge, updating immediately when progress changes. The progress board uses matching status colors and high-contrast glass."
        ],
        "zh": [
          "每颗 3D 行星标签现在都有彩色的未开始、进行中或已完成标记，进度变化时立即更新。进度看板使用匹配的状态配色与高对比度玻璃。"
        ]
      }
    },
    {
      "build": "2026-12-03.90",
      "version": "V8.2.1",
      "date": "2026-12-03",
      "channel": "release",
      "title": {
        "en": "Lumen V8.2.1 — unified subjects and Working Progress",
        "zh": "流光 V8.2.1 —— 统一科目与工作进度"
      },
      "notes": {
        "en": [
          "Shared subjects keep one identity across Planner and Notes, with explicit Notes-only groups, legacy duplicate consolidation, batch selection, Notes-only deletion, and strictly confirmed global deletion.",
          "Notes gains a synced Working Progress selector and grouped progress board, a square galaxy backdrop, richer themed glass, varied planet palettes, and dimmer stars."
        ],
        "zh": [
          "共享科目在规划器和笔记中保持同一身份，支持明确的笔记独立组、旧重复项合并、多选/全选、仅笔记删除以及严格确认的完全删除。",
          "笔记新增同步的工作进度选择与分组看板、直角星系背景、更丰富的主题玻璃质感、多样行星配色与更低恒星亮度。"
        ]
      }
    },
    {
      "build": "2026-12-03.89",
      "version": "V8.2.1",
      "date": "2026-12-03",
      "channel": "release",
      "title": {
        "en": "Lumen V8.2.1 — usable short-landscape Notes",
        "zh": "流光 V8.2.1 —— 横屏短视口笔记可用性"
      },
      "notes": {
        "en": [
          "Short phone-landscape layouts keep the glass side rail floating without consuming a full layout column. Compact toolbars preserve usable galaxy height, short-viewport label collision handling keeps controls reachable, and theme-aware dialog text stays readable over glass."
        ],
        "zh": [
          "手机横屏短视口中，液态玻璃侧栏悬浮显示而不再占据完整布局列。紧凑工具栏保留可用星系高度，短视口标签防碰撞处理确保控件可及，弹窗文字随主题保持清晰可读。"
        ]
      }
    },
    {
      "build": "2026-12-03.88",
      "version": "V8.2.1",
      "date": "2026-12-03",
      "channel": "release",
      "title": {
        "en": "Lumen V8.2.1 — unified glass side rails",
        "zh": "流光 V8.2.1 —— 统一液态玻璃侧栏"
      },
      "notes": {
        "en": [
          "The internal Notes side rail and desktop Planner sidebar now share the other bars' theme base color, floating rounded shape, Liquid Glass reflections, blur and dimensional depth in both light and dark modes."
        ],
        "zh": [
          "笔记内部侧栏与电脑规划器侧栏现在与其他栏使用一致的主题底色、悬浮圆润外形、液态玻璃反射、模糊和立体层次，明暗模式均生效。"
        ]
      }
    },
    {
      "build": "2026-12-03.87",
      "version": "V8.2.1",
      "date": "2026-12-03",
      "channel": "release",
      "title": {
        "en": "Lumen V8.2.1 — precise narrow-screen Notes interactions",
        "zh": "流光 V8.2.1 —— 窄屏笔记交互精确修正"
      },
      "notes": {
        "en": [
          "Notes subject rows retain their full content height inside scrolling dialogs, so action buttons never spill into the next subject. Notes dialogs also stay above Planner notifications.",
          "The 320px Notes bar keeps its complete title and visible controls. Compact galaxy labels and collision spacing keep text and pointer targets separate on narrow screens."
        ],
        "zh": [
          "笔记科目行在滚动弹窗中保持完整内容高度，操作按钮不再溢入下一科目；笔记弹窗始终位于规划器通知之上。",
          "320px 笔记顶栏保留完整标题与可见控件。紧凑星系标签及碰撞间距让窄屏文字和点按目标互不重叠。"
        ]
      }
    },
    {
      "build": "2026-12-03.86",
      "version": "V8.2.1",
      "date": "2026-12-03",
      "channel": "release",
      "title": {
        "en": "Lumen V8.2.1 — Orbit glass, resilient layouts, complete Notes",
        "zh": "流光 V8.2.1 —— 星系液态玻璃、可靠布局与完整笔记"
      },
      "notes": {
        "en": [
          "The supplied Orbit galaxy remains visible in every theme, with dimensional liquid-glass controls, a dark-glass editor, and theme-matched floating bars with large reflections and depth.",
          "Floating top and bottom bars share their theme background, dialogs stay centered and bounded, Today cards are rounded on every device, and responsive spacing and overflow handling are strengthened across phone, foldable, tablet and laptop layouts.",
          "Notes creation, editing, duplication and export preserve real attachment bytes; complete library exports embed those bytes, while high-quality user artwork uploads are resized and persisted.",
          "A/B week labels, weekend next-week previews, arbitrary-date arithmetic and confirmed inversion are verified. The relay now compacts rooms asynchronously with an fsync'd atomic snapshot, and legacy welcome veils stay out of cold starts.",
          "The reversible 67 effect gains colorful light numbers, a flipping trigger, animated split bursts and an enforced 80-item cap with a live STOP counter.",
          "Liquid Glass is an app-wide appearance mode with coordinated palettes and rounded 3D surfaces. The SHSID GPA estimator rejects invalid and unnamed rows more accurately and clearly states that its reference rules may still be inaccurate."
        ],
        "zh": [
          "随附的 Orbit 星系在所有主题中始终保留，加入立体液态玻璃控件、深色玻璃编辑器，以及与主题匹配、具有大面积反射和层次感的悬浮栏。",
          "顶部与底部悬浮栏使用一致主题背景，弹窗居中且受限，Today 卡片全端圆润；手机、折叠屏、平板与电脑的间距和溢出处理全面加强。",
          "笔记新建、编辑、复制与导出均保留真实附件字节，完整文库导出内嵌附件；用户上传的高清背景图会压缩并持久保存。",
          "单双周标签、周末下周预览、任意日期计算与确认后互换均通过验证。中继现在以异步方式和 fsync 原子快照压缩房间，冷启动不再出现旧版欢迎页。",
          "可逆 67 彩蛋加入彩色发光数字、翻转触发器、分裂爆发动画与 80 个上限，STOP 实时显示数量。",
          "液态玻璃成为全应用外观模式，提供协调配色与圆润 3D 表面。SHSID GPA 估算器更严格地排除无效和未命名课程，并明确说明参考规则仍可能不准确。"
        ]
      }
    },
    {
      "build": "2026-11-30.77",
      "version": "V8.2.0",
      "date": "2026-11-30",
      "channel": "release",
      "title": {
        "en": "Lumen V8.2.0 — theme-aware Notes, exact A/B weeks, durable sync",
        "zh": "流光 V8.2.0 —— 主题联动 Notes、精确 A/B 周与可靠同步"
      },
      "notes": {
        "en": [
          "Notes now follows the planner's live light/dark theme, glass, colour and motion settings throughout the galaxy and editor, with cache-safe updates on installed devices.",
          "Attachments save real bytes, sync through the existing relay, download safely and remain intact through reload and export; final flashcard deletion is preserved.",
          "A/B weeks now use exact local Monday arithmetic for any date, clearly label weekend next-week previews, and support confirmed manual inversion.",
          "Relay writes are atomic and serialized, broadcast only after durable storage, roll back failed writes and drain pending commits during shutdown."
        ],
        "zh": [
          "Notes 星系与编辑器现在完整跟随规划器的明暗主题、液态玻璃、颜色和动态效果设置，并确保已安装设备及时获取更新。",
          "附件现在保存真实文件数据，通过现有中继同步，支持安全下载，并在重载和导出后保持完整；最后一张闪卡的删除也会正确保存。",
          "A/B 周采用本地周一锚点的精确周计算，支持任意日期，周末清晰标注下周预览，并可在确认后手动对调。",
          "中继写入采用原子快照与串行提交，仅在持久化成功后广播；写入失败会回滚，关闭前会完成队列中的写入。"
        ]
      }
    },
    {
      "build": "2026-11-29.76",
      "version": "V8.1.47",
      "date": "2026-11-29",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.47 — the supplied Orbit Notes engine, integrated",
        "zh": "流光 V8.1.47 —— 直接集成 Orbit Notes 星系引擎"
      },
      "notes": {
        "en": [
          "The supplied Orbit Notes HTML now runs inside S-Planner with its actual shaders, planet factories, navigation, editor, bloom and starfield—not a visual rewrite. Three.js and all addons load locally for offline use.",
          "Following the reference integration guide, S-Planner supplies the initial database and applies every save back to Folio with stable note/subject IDs, shared sync and planner-owned subject protection.",
          "The unified dark-glass workspace removes duplicate chrome while preserving the reference's full navigation, editing and motion controls."
        ],
        "zh": [
          "随附的 Orbit Notes HTML 现在直接运行于 S-Planner 内，使用其实际着色器、行星工厂、导航、编辑器、泛光和星空，而非视觉仿写。Three.js 与全部扩展均从本地加载，支持离线使用。",
          "按照参考文件的集成说明，S-Planner 提供初始数据库，并将每次保存同步回 Folio，保留笔记与科目 ID、共用同步，同时保护 Planner 科目。",
          "统一深色玻璃工作区去掉重复界面，同时保留参考实现的完整导航、编辑与动画控制。"
        ]
      }
    },
    {
      "build": "2026-11-29.75",
      "version": "V8.1.46",
      "date": "2026-11-29",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.46 — Notes becomes a living galaxy",
        "zh": "流光 V8.1.46 —— Notes 成为流动星系"
      },
      "notes": {
        "en": [
          "Notes is rebuilt into usable solar systems: a central glowing hub, subject stars with orbit lines, and one procedurally textured planet per note. Subject stars filter the library; note planets open directly.",
          "More than two thousand stars and dust points, nebula glow, atmospheres, optional rings and moons create a rich galaxy without heavy geometry or confusing decoration.",
          "Smooth orbital motion, spring selection, camera zoom/reset and the unified glass workspace remain. Reduced-motion, keyboard controls and exact hit targets are preserved."
        ],
        "zh": [
          "Notes 重建为真正可用的恒星系统：中央发光恒星、带轨道线的科目恒星，以及每篇笔记一颗程序纹理行星。点击科目恒星筛选文库，点击笔记行星直接打开。",
          "超过两千颗恒星与尘埃点、星云光辉、大气层、可选行星环和卫星构成丰富星系，不依赖繁重几何，也不会让装饰干扰操作。",
          "保留平滑轨道运动、弹性选中、相机缩放／重置和连贯玻璃工作区；减少动态效果、键盘操作与准确点按均可用。"
        ]
      }
    },
    {
      "build": "2026-11-29.74",
      "version": "V8.1.45",
      "date": "2026-11-29",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.45 — Notes motion, rebuilt",
        "zh": "流光 V8.1.45 —— 重建 Notes 动画系统"
      },
      "notes": {
        "en": [
          "Notes motion is rebuilt around one delta-time animation loop: staggered point entry, gentle independent floating, spring-based selection and a softly animated current-note preview.",
          "Rotation now eases in after idle and eases out immediately during interaction. Zoom, selection guidance and camera reset glide instead of jumping.",
          "Reduced-motion users get an instant, fully usable scene without ambient motion; exact point opening and the immersive unified background are preserved."
        ],
        "zh": [
          "Notes 动画由统一的逐帧时间系统驱动：点阵错峰入场、轻微独立浮动、弹性选中，以及柔和的当前笔记预览过渡。",
          "旋转会在空闲时缓慢渐入，并在操作时立即平顺停下；缩放、选中引导和视角重置改为平滑过渡，不再突然跳变。",
          "减少动态效果模式下没有环境动画，但场景与全部手动操作保持可用；准确点按与连贯背景均保留。"
        ]
      }
    },
    {
      "build": "2026-11-29.73",
      "version": "V8.1.44",
      "date": "2026-11-29",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.44 — one immersive Notes space",
        "zh": "流光 V8.1.44 —— 完整连贯的沉浸式 Notes"
      },
      "notes": {
        "en": [
          "Notes is rebuilt as a continuous immersive workspace: compact tools, floating subject filters, a single glass preview and no stacked white panels or oversized marketing hero.",
          "Every note is now a lit three-dimensional orb with a soft halo, clearer depth and a larger accurate hit target. Rotation, zoom, exact opening, reset and keyboard controls remain.",
          "Notes and the planner top bar now share the same transparent ambient background, removing the hard visual cut between them."
        ],
        "zh": [
          "Notes 重建为完整连贯的沉浸式工作区：紧凑工具、悬浮科目筛选、单个玻璃预览，不再堆叠白色面板，也不再占据大块宣传标题。",
          "每篇笔记现为具有真实光照的立体球点，配有柔和光晕、清晰纵深和更大的准确点按区域；保留旋转、缩放、打开、重置和键盘操作。",
          "Notes 与规划器顶栏现在共用透明环境背景，去掉独立底色和分界线，消除两者之间的切割感。"
        ]
      }
    },
    {
      "build": "2026-11-28.72",
      "version": "V8.1.43",
      "date": "2026-11-28",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.43 — a true 3D point cloud, neutral selection text",
        "zh": "流光 V8.1.43 —— 真 3D 点阵笔记库，中性色选中文字"
      },
      "notes": {
        "en": [
          "The default Notes view is now a sparse real-time 3D point cloud: one glowing point per note, with drag rotation, wheel/pinch zoom, exact note opening, reset, keyboard controls and a single glass preview instead of dense cards.",
          "Selected navigation backgrounds may be blue, but their text and icons no longer are. Glass sidebars use neutral foregrounds and solid sidebars retain light foregrounds, including count badges.",
          "The renderer uses the maintained Three.js and OrbitControls libraries, with a standard-library fallback and reduced-motion support."
        ],
        "zh": [
          "Notes 默认视图现为稀疏的实时 3D 点云：每篇笔记一个发光点，支持拖动旋转、滚轮／双指缩放、准确点按打开、视角重置和键盘操作；密集卡片改为单个液态玻璃预览。",
          "导航选中底色可以是蓝色，但文字和图标不再使用蓝色。玻璃侧栏改用中性色前景，实心侧栏保持浅色前景，数量徽标同步修复。",
          "渲染采用维护中的 Three.js 与 OrbitControls，并提供普通笔记库回退和减少动态效果支持。"
        ]
      }
    },
    {
      "build": "2026-11-28.71",
      "version": "V8.1.42",
      "date": "2026-11-28",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.42 — 3D by default, readable selection everywhere",
        "zh": "流光 V8.1.42 —— 默认 3D 笔记库，选中态全端清晰"
      },
      "notes": {
        "en": [
          "The 3D library is now the default Notes display. Drag to browse, tap a card to open the exact note, or use ← Notes to return to the standard library. Search still switches to instant list results.",
          "Solid and dark sidebars now keep selected labels, icons and count badges light on a translucent highlight, fixing the nearly invisible dark Homework selection shown in the phone screenshots.",
          "Includes the complete V8.1.41 Notes upgrade: real-time depth-sorted 3D cards, liquid glass, keyboard controls, reduced-motion support and the single top-bar create button."
        ],
        "zh": [
          "3D 笔记库现在是 Notes 的默认显示。拖动浏览、点击卡片打开对应笔记，也可通过「← Notes」返回普通笔记库；搜索仍会切换到即时列表结果。",
          "深色与实心侧栏的选中文字、图标和数量徽标现统一为浅色，并搭配半透明高光，修复手机截图中 Homework 选中后几乎看不见的问题。",
          "包含完整 V8.1.41 Notes 升级：实时纵深排序 3D 卡片、液态玻璃、键盘控制、减少动态效果支持，以及顶栏单一新建键。"
        ]
      }
    },
    {
      "build": "2026-11-28.70",
      "version": "V8.1.41",
      "date": "2026-11-28",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.41 — selection is a highlight, and a real-time 3D library",
        "zh": "流光 V8.1.41 —— 选中仅强调高光，实时 3D 笔记库"
      },
      "notes": {
        "en": [
          "A selected nav item is now a soft accent HIGHLIGHT, never a black slab: the old var(--text) background made the selected row black and unreadable. It is a translucent, accent-tinted glass highlight on every platform.",
          "Notes gets a real-time 3D library: a slowly rotating ring of glass cards (one per note) that you can drag to spin and tap to open. It uses CSS 3D transforms + requestAnimationFrame, so it is smooth on phones, tablets and desktops, and follows the planner's liquid-glass theme.",
          "One quiet '+' sits on the top bar while Notes is open (and nowhere else), so note creation is one tap away without crowding the bar.",
          "All previous fixes included: the clipped pill background, the calendar +N rows, high-transparency adjustable glass, and the unique Tools spark icon."
        ],
        "zh": [
          "选中的导航项现在是柔和的强调高光，不再是黑色块：旧规则把选中行变成黑色且难以辨认。现在全平台都是半透明主题色的玻璃高光。",
          "Notes 新增实时 3D 笔记库：缓缓旋转的玻璃卡片环（每篇笔记一张），可拖动旋转、点击打开。使用 CSS 3D 变换 + requestAnimationFrame，手机、平板、电脑都流畅，并跟随规划器的液态玻璃主题。",
          "打开 Notes 时顶栏只有一个安静的「+」（其他页面不显示），新建笔记一键可达且不拥挤。",
          "包含此前全部修复：背景层裁成胶囊、日历 +N 行随内容增长、高透可调玻璃、Tools 独特星芒图标。"
        ]
      }
    },
    {
      "build": "2026-11-28.69",
      "version": "V8.1.40",
      "date": "2026-11-28",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.40 — the right icon, the right rounding, everywhere",
        "zh": "流光 V8.1.40 —— 图标与圆润，全端一致"
      },
      "notes": {
        "en": [
          "Tools now has its own four-point spark icon on every platform, distinct from the Timetable grid. The bottom bar's rounding matches the top bar — a moderate 22px pill — and the override now carries the same selector specificity as the float rule it replaces, so it actually wins on every device and every nav variant.",
          "Includes V8.1.38: the painted background layers are clipped to the pill, the calendar +N rows grow with their content, and Notes is fully integrated liquid glass."
        ],
        "zh": [
          "Tools 在全平台使用与 Timetable 网格不同的四角星芒图标。底栏圆润度与顶栏一致（22px 适度圆角），并且覆盖规则的选择器优先级已与浮动胶囊规则相同——所有设备、所有导航变体都真正生效。",
          "包含 V8.1.38：背景层裁成胶囊所以圆润可见，日历 +N 行随内容增长，Notes 全面整合液态玻璃。"
        ]
      }
    },
    {
      "build": "2026-11-28.68",
      "version": "V8.1.39",
      "date": "2026-11-28",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.39 — a unique Tools mark, and a bar that matches the top",
        "zh": "流光 V8.1.39 —— Tools 独特星芒，底栏与顶栏同圆润"
      },
      "notes": {
        "en": [
          "Tools now has its own four-point spark icon on every platform — no longer sharing the Timetable grid. The bottom bar's rounding matches the top bar (a moderate pill, not a full capsule), with the same translucent, blurred glass.",
          "Includes V8.1.38: the painted background layers are clipped to the pill so the rounding is actually visible, the calendar +N rows grow with their content, and Notes is fully integrated liquid glass."
        ],
        "zh": [
          "Tools 在全平台换成独特的四角星芒图标——不再与 Timetable 共用网格。底栏圆润度与顶栏一致（适度圆角，不是全胶囊），同样是半透明模糊玻璃。",
          "包含 V8.1.38：背景层被裁成胶囊所以圆润真正可见，日历 +N 行随内容增长，Notes 全面整合液态玻璃。"
        ]
      }
    },
    {
      "build": "2026-11-28.67",
      "version": "V8.1.38",
      "date": "2026-11-28",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.38 — the pill actually rounds now",
        "zh": "流光 V8.1.38 —— 胶囊这次真的圆了"
      },
      "notes": {
        "en": [
          "Found why the phone bar never looked rounded: its painted background layers drew SQUARE corners over the rounded pill because the bar was overflow:visible. Those layers are now clipped to the pill, on every nav variant — so the rounded liquid-glass shape is finally visible on every phone.",
          "The Tools icon is one clean, unique grid mark on EVERY platform (phone, desktop, iPad) — the wrench is gone for good.",
          "Notes stays fully integrated liquid glass with the reflective sheen, and the narrow-screen checks (320px included) show no overflow with long note titles.",
          "All previous fixes included: six direct tabs and no More, the calendar +N rows grow with their content, high-transparency adjustable glass, and the Timetable tab keeps its name."
        ],
        "zh": [
          "找到手机底栏从未圆润的真凶：绘制背景的伪元素在圆角胶囊上又画了直角背景，而底栏是 overflow:visible 没有裁掉。现在这些背景层被裁成胶囊形状，所有导航变体都生效——圆润的液态玻璃终于在每台手机上可见。",
          "Tools 图标在全平台（手机、电脑、iPad）统一为一个干净独特的网格标记，扳手图标彻底移除。",
          "Notes 保持全面整合的液态玻璃与柔反射光泽，窄屏（含 320px）长标题实测无溢出。",
          "包含此前全部修复：六个直接入口无 More、日历 +N 行随内容增长、高透可调玻璃、Timetable 保持原名。"
        ]
      }
    },
    {
      "build": "2026-11-28.66",
      "version": "V8.1.37",
      "date": "2026-11-28",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.37 — high-transparency glass, everywhere",
        "zh": "流光 V8.1.37 —— 高透反射玻璃，处处生效"
      },
      "notes": {
        "en": [
          "Liquid glass is restored and adjustable everywhere: cards, tiles, search, selected states and Notes all use high-transparency, softly reflective glass driven by the Appearance tokens. Notes is a transparent, integrated surface — not a white page and not a separate app.",
          "The phone calendar no longer amputates +N counters: the fixed 48px row height is replaced by rows that grow with their content, so dots and counts are always fully visible.",
          "Notes actions are off the planner's top bar: Study now lives in the tool's own action row next to Create, and Create stays where it was.",
          "The bottom bar is a fully rounded liquid-glass pill on every nav variant, with the grid Tools icon, six direct destinations and no More sheet."
        ],
        "zh": [
          "液态玻璃已恢复且全局可调：卡片、磁贴、搜索框、选中态和 Notes 全部使用高透、柔反射的玻璃，并跟随外观参数。Notes 是透明的整合界面——不再是白色页面，也不再是独立应用。",
          "手机日历不再截断 +N 计数：固定的 48px 行高改为随内容增长，圆点和计数始终完整显示。",
          "Notes 操作不再占用规划器顶栏：复习按钮放在工具自己的操作区（新建旁边），新建保持原位。",
          "底栏在所有导航变体上都是全圆角液态玻璃胶囊，Tools 使用网格图标，六个直接入口、无 More 弹层。"
        ]
      }
    },
    {
      "build": "2026-11-28.65",
      "version": "V8.1.36",
      "date": "2026-11-28",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.36 — Notes finally lives inside the planner",
        "zh": "流光 V8.1.36 —— Notes 真正住进规划器"
      },
      "notes": {
        "en": [
          "Notes is no longer a second app on a phone: its own rail is gone. Create and Study now live on the planner's own top bar while the tool is open, so there is one shell, one bar, one home — not a separate app stacked underneath it.",
          "The glass default is more transparent (the earlier recipe read as frosted plastic), and the Appearance sliders still let the user dial it up or down on every surface, Notes included.",
          "The Timetable tab keeps its original name (no 'Plan' rename). All previous fixes included: six direct tabs and no More, the welcome animation never replays, the text wraps whole words, duplicate-subject merging on every sync."
        ],
        "zh": [
          "Notes 在手机上不再是第二个应用：它自己的导航条已移除。新建和复习现在位于规划器自己的顶栏上（进入 Notes 时出现），只有一个外壳、一个顶栏、一个首页——不再叠着一个独立应用。",
          "玻璃默认更透明（此前的配方读起来像磨砂塑料），外观滑块仍然可以在所有表面上自由调节，Notes 同样生效。",
          "Timetable 选项保持原名（不再被改成 Plan）。包含此前全部修复：六个直接入口无 More、启动动画不重播、文字按完整单词断行、每次同步即合并同名科目。"
        ]
      }
    },
    {
      "build": "2026-11-28.64",
      "version": "V8.1.35",
      "date": "2026-11-28",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.35 — text wraps like a human, and the reset is one tap away",
        "zh": "流光 V8.1.35 —— 文字正常断行，一键清空触手可及"
      },
      "notes": {
        "en": [
          "Fixed the bizarre single-character-per-line formatting across the whole app: text was set to overflow-wrap:anywhere, which splits words at arbitrary points. It is now break-word everywhere — words stay whole, and only a genuinely unbroken long token ever wraps. This applies to the planner and to Notes, on every device.",
          "The one-tap 'clear the whole subject list' now also sits on the Subjects card header (a trash icon), on every platform — not just as a link at the bottom of the list.",
          "Includes V8.1.34: the rounded glass pill on every nav variant, six direct tabs and no More, and the Appearance glass controls reaching Notes."
        ],
        "zh": [
          "修复全应用「一个字就换行」的诡异排版：此前文字被设为 overflow-wrap:anywhere，会在任意位置把词拆开。现在统一为 break-word——单词保持完整，只有真正无法断开的长串才会换行。规划器与 Notes 在所有设备上都生效。",
          "「一键清空科目列表」现在也放在科目卡片头部（垃圾桶图标），全端一致——不再只是列表底部的一个链接。",
          "包含 V8.1.34：所有导航变体都圆润的玻璃胶囊、六个直接入口无 More、外观玻璃参数对 Notes 生效。"
        ]
      }
    },
    {
      "build": "2026-11-28.63",
      "version": "V8.1.34",
      "date": "2026-11-28",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.34 — the pill rounds on every device",
        "zh": "流光 V8.1.34 —— 每台设备都圆润"
      },
      "notes": {
        "en": [
          "The rounded liquid-glass pill now applies to EVERY navigation variant on a phone, not only the 'float' one. A device whose nav setting drifted to classic or rail used to keep a flat, unrounded bar no matter what — this catches all of them, with the same blur, translucency and accent tint.",
          "Includes V8.1.32–33: six direct tabs and no More, 100% liquid-glass Notes with a continuous backdrop, the Appearance glass controls reaching Notes, and the calendar spacing fixes."
        ],
        "zh": [
          "圆润液态玻璃胶囊现在对手机上的所有导航变体生效，不再只有 float 一种。导航设置漂移到 classic 或 rail 的设备此前无论如何都只有一条生硬的平底栏——现在全部统一为同样的模糊、半透明、主题着色玻璃胶囊。",
          "包含 V8.1.32–33：六个直接入口无 More、Notes 100% 液态玻璃与连续背景、外观玻璃参数对 Notes 生效、日历间距修复。"
        ]
      }
    },
    {
      "build": "2026-11-28.62",
      "version": "V8.1.33",
      "date": "2026-11-28",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.33 — the glass settings now reach Notes too",
        "zh": "流光 V8.1.33 —— 玻璃设置对 Notes 同样生效"
      },
      "notes": {
        "en": [
          "The Appearance glass controls (blur, opacity, saturation) now apply to Notes as well as the rest of the app: Notes reads the same live --blur-glass / --lg-sat / --lg-fill tokens, on every device and every ratio. Changing the sliders changes the notes surfaces immediately, exactly like the planner's own panels.",
          "Includes V8.1.32: the full-rounded glass pill with six direct tabs and no More, 100% liquid-glass Notes with a continuous ambient backdrop, calendar spacing fixes, and the softer TODAY cover."
        ],
        "zh": [
          "外观里的玻璃参数（模糊、不透明度、饱和度）现在对 Notes 同样生效：Notes 读取与规划器相同的实时 --blur-glass / --lg-sat / --lg-fill 变量，在所有设备和比例上生效。调节滑块会立刻改变笔记的玻璃质感，和规划器自己的面板完全一致。",
          "包含 V8.1.32：全圆角玻璃胶囊、六个直接入口无 More、Notes 100% 液态玻璃与连续背景、日历间距修复、更柔和的 TODAY 封面。"
        ]
      }
    },
    {
      "build": "2026-11-28.61",
      "version": "V8.1.32",
      "date": "2026-11-28",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.32 — a full glass pill, and 100% glass Notes",
        "zh": "流光 V8.1.32 —— 全圆角玻璃胶囊，Notes 100% 液态玻璃"
      },
      "notes": {
        "en": [
          "The bottom bar is now a true full-rounded pill with a visibly glassy body (stronger blur, translucent accent tint), and the Tools tab uses a clean grid icon. The More sheet stays gone.",
          "Notes is 100% liquid glass now: one continuous ambient backdrop (no cut between sections), and every panel, card, list row, dialog and editor surface is translucent, strongly blurred and accent-tinted — no white slabs anywhere.",
          "Calendar cells get real spacing (chips are smaller with proper padding), and the TODAY cover has softer, more readable text and glassy chips.",
          "All previous fixes included: six direct tabs, no More; the welcome animation never replays; duplicate-subject merging on every sync; the start-up sync warning."
        ],
        "zh": [
          "底栏现在是真正的全圆角胶囊，玻璃质感明显（更强模糊、半透明主题色），Tools 换成干净的网格图标。More 弹层保持取消。",
          "Notes 已 100% 液态玻璃：连续的环境背景（区块之间不再有切割感），所有面板、卡片、列表行、弹窗和编辑器表面都是半透明、强模糊、主题着色的玻璃——没有任何白色背板。",
          "日历格子有了真正的间距（条目更小、内边距正常），TODAY 封面文字更柔和易读、计数胶囊也是玻璃的。",
          "包含此前全部修复：六个直接入口、无 More；启动动画不再重播；每次同步即合并同名科目；启动同步失败提示。"
        ]
      }
    },
    {
      "build": "2026-11-28.60",
      "version": "V8.1.31",
      "date": "2026-11-28",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.31 — the glass pill, with no More menu",
        "zh": "流光 V8.1.31 —— 圆润玻璃胶囊，没有 More"
      },
      "notes": {
        "en": [
          "The phone bottom bar is the original rounded liquid-glass pill you liked — and the More sheet is gone: Grades and Tools are now direct tabs on the bar, so everything is one tap away and nothing opens a popover. The bar's geometry (centering, width, radius) is reset in one place so the pill actually looks like the pill again.",
          "Also includes the V8.1.28–29 fixes: the welcome animation no longer replays randomly, calendar +N counters are never clipped, the home homework strip is a compact three-row summary, and Notes uses one coherent glass system."
        ],
        "zh": [
          "手机底部栏恢复为你喜欢的最初那个圆润液态玻璃胶囊——并且 More 弹层彻底取消：Grades 和 Tools 直接摆在底栏上，所有功能一键直达，不再弹任何浮层。栏的居中、宽度、圆角在一处统一复位，胶囊这次真的还是胶囊。",
          "同时包含 V8.1.28–29 的修复：启动动画不再随机重播，日历 +N 计数器不再被裁掉，首页作业条为紧凑三行摘要，Notes 使用一套连贯的玻璃系统。"
        ]
      }
    },
    {
      "build": "2026-11-28.59",
      "version": "V8.1.30",
      "date": "2026-11-28",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.30 — the flat bar, actually flat this time",
        "zh": "流光 V8.1.30 —— 这次平底栏是真的平了"
      },
      "notes": {
        "en": [
          "Found why the bottom bar never actually changed: an older mobile pill rule carried border-radius:22px !important and silently overrode every restore. The flat bar now resets that too — full width, square corners, flush with the screen edge, labels readable, and the More popover stays a glass sheet.",
          "Everything from V8.1.28 is included: the welcome animation no longer replays randomly, calendar +N counters are never clipped, the home homework strip is a compact three-row summary, and Notes uses one coherent glass system."
        ],
        "zh": [
          "找到了底栏一直没变的真正原因：一条旧的移动端胶囊规则带着 border-radius:22px !important，把每次恢复都暗中压掉了。现在连这条也一并重置——全宽、直角、贴屏幕边缘、标签清晰，More 弹层保留玻璃面板。",
          "包含 V8.1.28 的全部修复：启动动画不再随机重播，日历 +N 计数器不再被裁掉，首页作业条为紧凑三行摘要，Notes 使用一套连贯的玻璃系统。"
        ]
      }
    },
    {
      "build": "2026-11-28.58",
      "version": "V8.1.29",
      "date": "2026-11-28",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.29 — the original flat bar, restored",
        "zh": "流光 V8.1.29 —— 恢复最初的全宽平底栏"
      },
      "notes": {
        "en": [
          "The phone bottom bar is restored to the ORIGINAL pre-pill layout: a full-width flat bar flush with the screen edge, with readable labels and a proper tap area. The More popover stays a glass sheet with a soft entrance.",
          "Includes the V8.1.28 fixes: the welcome animation no longer replays on random launches, calendar +N counters are never clipped, the home homework strip is a compact three-row summary, and Notes uses one coherent glass system."
        ],
        "zh": [
          "手机底部栏恢复为浮动胶囊出现之前的最初布局：全宽平底、贴合屏幕边缘，标签清晰、触控区域正常。More 弹层保留玻璃面板与柔和入场动画。",
          "包含 V8.1.28 的修复：启动动画不再随机重播，日历 +N 计数器不再被裁掉，首页作业条改为紧凑三行摘要，Notes 使用一套连贯的玻璃系统。"
        ]
      }
    },
    {
      "build": "2026-11-28.57",
      "version": "V8.1.28",
      "date": "2026-11-28",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.28 — the bar you know, the bugs you reported",
        "zh": "流光 V8.1.28 —— 熟悉的底栏，修掉你点名的 bug"
      },
      "notes": {
        "en": [
          "The phone bottom bar is back to the floating layout you know, with only the type and spacing tuned. The More popover is now a proper glass sheet with a soft entrance instead of a white slab over the calendar.",
          "The V8 welcome animation can no longer replay on a random launch: the build is marked as celebrated the instant the veil is shown, so force-quitting mid-animation (or skipping the name prompt) never brings it back on the next cold start.",
          "Notes now has ONE coherent glass system instead of stacked per-surface overrides with different alphas — every panel, card, list row and the editor share the same translucent, accent-tinted recipe, aligned with the rest of the app.",
          "Calendar cells keep the +N counter visible, phone cells are less dense, and the home homework strip is a compact three-row summary."
        ],
        "zh": [
          "手机底部栏恢复为你熟悉的浮动布局，只微调字号与间距。More 弹层改为带柔和入场动画的玻璃面板，不再是压在日历上的白块。",
          "V8 启动动画不会再随机重播：动画一展示就落盘标记，即使中途划掉应用或跳过取名步骤，下次冷启动也不会再弹。",
          "Notes 现在是一套连贯的玻璃系统，不再叠加多层不同透明度的覆盖——所有面板、卡片、列表行和编辑器共享同一套半透明着色配方，与其他页面对齐。",
          "日历格子的 +N 计数器始终可见，手机格子更清爽，首页作业条改为紧凑三行摘要。"
        ]
      }
    },
    {
      "build": "2026-11-27.56",
      "version": "V8.1.27",
      "date": "2026-11-27",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.27 — the details round",
        "zh": "流光 V8.1.27 —— 细节打磨"
      },
      "notes": {
        "en": [
          "Calendar cells no longer clip the '+N more' counter: it now sits outside the clipped chip list, and phone cells show two chips plus the counter instead of cutting the counter off. The bottom bar gets a little more air between icon and label.",
          "The 67 easter egg is interactive: tap any floating 67 and it splits into two (capped at 80). The STOP key always stays above everything.",
          "Notes gains another glass layer — list rows, dialogs, palette, reader bar, inputs and the overlay scrim all share the planner's blurred, accent-tinted material.",
          "Subjects can no longer be created twice by accident: saving a subject whose name (or Chinese alias) already exists is blocked with a clear message. Each subject row now also carries a quick show/hide-in-Notes toggle."
        ],
        "zh": [
          "日历格子的「+N 更多」不再被裁掉：它现在位于被裁剪的条目列表之外，手机端格子显示两条加计数器。底部栏图标与标签之间多一点呼吸空间。",
          "67 彩蛋可以互动了：点任何一个漂浮的 67，它立刻分裂成两个（上限 80 个）。「停止 67」永远在最上层。",
          "Notes 再加一层玻璃——列表行、弹窗、配色面板、阅读器工具栏、输入框和遮罩全部使用规划器的模糊着色材质。",
          "同名科目无法被误建第二次：保存时若名称（或中文别名）已存在会被明确阻止。每个科目行新增「在 Notes 中显示/隐藏」快捷开关。"
        ]
      }
    },
    {
      "build": "2026-11-27.55",
      "version": "V8.1.26",
      "date": "2026-11-27",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.26 — subjects merge the moment they arrive",
        "zh": "流光 V8.1.26 —— 重复科目即时合并，Notes 真正融入"
      },
      "notes": {
        "en": [
          "Duplicate-subject repair now matches on ANY of a card's names (English name, Chinese alias, legacy title) and runs not only at launch but immediately after every sync merge — a same-named card arriving from another device dies on the spot, and every lesson/homework reference moves with it.",
          "Notes finally reads as a tool inside S-Planner: no second app bar on a phone (the internal nav is a compact chip toolbar inside the tool), a transparent shell so the planner's ambient background shows through real glass, and the editor's document page, ribbon and panels are all liquid glass.",
          "A custom colour now gets a complete tinted environment (ground, surfaces, secondary surfaces) derived from its own hex instead of a flat grey filter — it looks as considered as the built-in presets.",
          "Phone settings rows wrap their text to the full row width instead of squeezing it into two-word columns beside a control."
        ],
        "zh": [
          "同名科目去重现在匹配卡片上的任意名称（英文名、中文别名、旧 title 字段），并且不再只在启动时执行——每次同步合并后立即运行，从别的设备同步来的同名卡当场被合并，课表与作业引用一并迁移。",
          "Notes 真正成为规划器内的工具：手机端不再有第二个应用顶栏（内部导航变为工具内的紧凑工具条），外壳透明让规划器背景透出真实玻璃质感，编辑器的文档页、工具栏与面板全部液态玻璃化。",
          "自定义颜色现在拥有完整的色调环境（地面、表面、次级表面都从所选颜色派生），不再是一层平淡的灰色滤镜——与内置预设一样讲究。",
          "手机设置行的文字现在占满整行宽度，不再被控件挤成两三个词一行的碎片。"
        ]
      }
    },
    {
      "build": "2026-11-27.54",
      "version": "V8.1.25",
      "date": "2026-11-27",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.25 — updates that find you",
        "zh": "流光 V8.1.25 —— 更新主动找到你"
      },
      "notes": {
        "en": [
          "The update check is no longer a one-shot boot event. The app now re-checks every 60 seconds while you use it and the instant it returns to the foreground — a phone home-screen app or a browser tab that stays open for days still hears about a new build within a minute. Snoozing an update still holds for 12 hours, so this never nags.",
          "All three serving hosts (the current main and backup, and the original sandbox your oldest installs read) now carry the same build, so every installed device can update online with no reinstall."
        ],
        "zh": [
          "更新检查不再只在启动时发生一次。应用使用中每 60 秒复查一次、回到前台的瞬间立即复查——主屏幕应用或长期开着的浏览器标签页也能在一分钟内收到新版本提示。「稍后」仍有 12 小时保护，不会反复打扰。",
          "三个服务地址（现役主站、备站、以及最老安装包读取的原始沙盒）现已同步为同一构建，所有已安装设备都能在线更新，无需重装。"
        ]
      }
    },
    {
      "build": "2026-11-27.53",
      "version": "V8.1.24",
      "date": "2026-11-27",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.24 — the phone bar, readable again",
        "zh": "流光 V8.1.24 —— 手机底栏回归，作业上首页"
      },
      "notes": {
        "en": [
          "Phone bottom bar restored to a clean full-width bar with proper label sizing — no more floating pill squeezing and clipping labels.",
          "The phone home page now shows due and overdue homework right under the greeting, so the day's work is the first thing you see.",
          "Notes' editor and reader are liquid glass too now, not a paper island: the document page, ribbon, toolbar and panels all use the planner's glass language.",
          "Duplicate-subject merging, the blank-subject cleanup, the Notes subject prune and the start-up sync warning from V8.1.23 are included."
        ],
        "zh": [
          "手机底部栏恢复为全宽整洁样式，标签用合适的字号显示——不再有挤成一团、被裁切的悬浮胶囊。",
          "手机首页现在直接在问候语下方显示今日到期与逾期的作业，当天要做的事第一眼就能看到。",
          "Notes 的编辑器与阅读器也全面液态玻璃化：文档页、工具栏、面板全部使用规划器的玻璃语言。",
          "包含 V8.1.23 的同名科目合并、空白科目清理、Notes 孤儿科目页清理与启动同步失败提示。"
        ]
      }
    },
    {
      "build": "2026-11-27.52",
      "version": "V8.1.23",
      "date": "2026-11-27",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.23 — one subject, one card; Notes becomes a true tool",
        "zh": "流光 V8.1.23 —— 科目唯一，Notes 真正融入规划器"
      },
      "notes": {
        "en": [
          "Duplicate subjects are gone for good: identical names (any case, with or without the Chinese alias) are merged on every launch — the most recently edited card wins, every lesson and homework reference moves with it, and the leftover duplicate disappears. Orphaned subject pages inside Notes are pruned the same way, with their notes kept safe in 'no subject'.",
          "Notes now looks and behaves like a tool inside S-Planner: no separate Folio branding, the same liquid-glass surfaces, the planner's own accent colour, and it follows the planner's theme instantly — including a live system light/dark switch when the theme is 'auto'.",
          "The Notes bridge now carries lessons and subjects only; homework and grades live in the planner's own pages. Removing a subject inside Notes only hides its notes presence — the subject, its lessons and its homework are untouched everywhere else, and adding/editing stays in sync.",
          "Sync at start-up is explicit: a paired device pulls and pushes the moment the shell opens, and if that first round cannot reach the server the app tells you at start that you are looking at the on-device copy, then retries on its own."
        ],
        "zh": [
          "同名科目彻底去重：每次启动自动合并同名卡片（大小写、中英文别名均识别），保留最近编辑的那张，课表与作业引用自动迁移，多余卡片消失；Notes 中遗留的孤儿科目页同步清理，已有笔记安全归入「未分配科目」。",
          "Notes 现在就是规划器里的一个工具：去掉独立 Folio 品牌、同样的液态玻璃质感、跟随规划器主题色，主题即时联动——系统浅色/深色切换时（主题为 auto）Notes 也立即跟随。",
          "Notes 桥接只承载课程与科目；作业和成绩留在规划器自己的页面。在 Notes 中删除某个科目只会隐藏它的笔记入口——该科目在课表、作业和其他页面完全不受影响，添加与编辑仍然同步。",
          "启动同步变得明确：已配对设备在打开应用的瞬间立即拉取+推送；若首次连接失败，启动时会明确提示你当前看到的是本机副本，并自动重试。"
        ]
      }
    },
    {
      "build": "2026-11-25.51",
      "version": "V8.1.22",
      "date": "2026-11-25",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.22 — a faster, clearer phone planner",
        "zh": "流光 V8.1.22 —— 更清晰、更顺手的手机规划体验"
      },
      "notes": {
        "en": [
          "Phone week view now keeps all seven dates in one compact selector; the selected day's details appear once below instead of stacking seven full day columns.",
          "Long homework titles and subject names wrap safely on narrow screens, and homework filters are easier to reach. Mobile homework cards no longer pay for a blur layer on every row.",
          "Retired the white-circle Bokeh artwork from the choices. Existing saved themes remain compatible and render with a circle-free replacement.",
          "Updated the Service Worker shell cache so installed phones receive the new planner shell cleanly."
        ],
        "zh": [
          "手机周视图改为紧凑的七日选择条；所选日期的详细内容只在下方显示一次，不再把七个完整日历栏纵向堆叠。",
          "长作业标题和长科目名称会在窄屏安全换行，作业筛选项更容易找到；手机作业卡片不再为每一行单独启用模糊层。",
          "白色圆斑 Bokeh 背景已从可选项中移除。旧主题设置仍然兼容，并会改用不含圆斑的替代效果。",
          "更新了 Service Worker 外壳缓存版本，确保已安装的手机应用能正确获取新版规划器外壳。"
        ]
      }
    },
    {
      "build": "2026-11-20.50",
      "version": "V8.1.21",
      "date": "2026-11-20",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.21 — subjects, clean and in sync",
        "zh": "流光 V8.1.21 —— 科目整洁、处处同步"
      },
      "notes": {
        "en": [
          "Fixed the swarm of blank subjects: the timetable importer no longer creates a nameless subject from a whitespace-only cell (existing blank subjects are removed on launch, or named once if something still references them), and subject names are trimmed before any record is written.",
          "Timetable import no longer demands ticking OK on every row — the review grid stays for fixing cells, but anything with a subject name imports directly.",
          "Subjects tool gains a one-tap 'clear the whole subject list' button (with a clear warning); it wipes subjects and timetable lessons while keeping every homework and grade, and it snapshots first so the wipe itself is reversible.",
          "Deleting a subject now snapshots your data first, like imports and wipes already did."
        ],
        "zh": [
          "修复空白科目大量出现的问题：课表导入不再把纯空白的单元格变成无名科目（启动时自动清理已有的空白科目，仍被引用的会被一次性命名），写入前统一修剪科目名。",
          "课表导入不再需要逐行点确认——核对网格仍可用于修正，但只要填了科目名即可直接导入。",
          "科目工具新增「一键清空科目列表」按钮（带明确警告）：清空科目与课表课程，作业与成绩全部保留，操作前自动快照可回退。",
          "删除科目现在和导入、清空一样，先自动备份再执行。"
        ]
      }
    },
    {
      "build": "2026-11-19.49",
      "version": "V8.1.20",
      "date": "2026-11-19",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.20 — subject and timetable always agree",
        "zh": "流光 V8.1.20 —— 科目与课表信息永远一致"
      },
      "notes": {
        "en": [
          "Fixed the drift between the Subjects tool and the timetable: editing a subject's teacher or room now pushes the new values into every timetable lesson of that subject — including A/B week lessons — while genuine one-off overrides (a different room for one period) are preserved.",
          "Editing a timetable lesson's teacher/room now offers an explicit choice: keep the change on this lesson only, or apply it to every lesson of the subject (all weeks) so the whole card stays identical."
        ],
        "zh": [
          "修复科目工具与课表信息不一致的问题：在科目中修改老师或教室后，该科目所有课表课程（含单双周课程）都会同步更新；某一节的刻意单独设置（如体育课在体育馆）会被保留。",
          "在课表中修改某节课的老师/教室时，新增明确选择：只改这一节，或应用到该科目的所有相同课程（全部周次），整张课表与科目卡片保持一致。"
        ]
      }
    },
    {
      "build": "2026-11-18.48",
      "version": "V8.1.19",
      "date": "2026-11-18",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.19 — the service worker can never strand you",
        "zh": "流光 V8.1.19 —— Service Worker 永远不会让你卡在空白页"
      },
      "notes": {
        "en": [
          "Fixed the iPad error \"FetchEvent respondWith(): Returned response is null\": when the network was unreachable AND the caches were empty, the service worker handed the browser nothing and the page died. The worker now always answers — documents get a built-in offline page with a retry button, assets get a clean 504.",
          "To pick the fix up on an installed home-screen app: close it fully (swipe away) and reopen once the network is reachable — the updated worker then installs and takes over."
        ],
        "zh": [
          "修复 iPad 报错「FetchEvent respondWith(): Returned response is null」：当网络不可达且缓存为空时，Service Worker 会把空响应交给浏览器导致页面直接死亡。现在 Worker 保证永远有应答——页面请求返回内置离线页（带重试按钮），资源请求返回干净的 504。",
          "已安装的主屏幕应用要获得此修复：在网络可用时彻底关闭应用（上滑划掉）再重新打开，更新后的 Worker 会随即安装并接管。"
        ]
      }
    },
    {
      "build": "2026-11-18.47",
      "version": "V8.1.18",
      "date": "2026-11-18",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.18 — a gentler watchdog",
        "zh": "流光 V8.1.18 —— 更温和的启动守护"
      },
      "notes": {
        "en": [
          "The boot watchdog from V8.1.17 could clear caches during a slow-but-healthy load on a weak network, and on a home-screen app that meant the offline shell was rebuilt from scratch on every cold start. It now waits 15 seconds, only acts after the page has fully finished loading, and clears caches at most once per build — a slow network is never interrupted mid-download.",
          "The start-up splash now stays up for 20 seconds on slow connections instead of vanishing at 6, so a weak network shows a spinner instead of a blank screen.",
          "Both sync relays were verified healthy after the platform's sandbox restart; pairing and sync data were intact (thousands of resident rows preserved on disk)."
        ],
        "zh": [
          "V8.1.17 的启动看门狗在弱网下可能把「加载慢但正常」误判为故障并清缓存，主屏幕应用每次冷启动都要重建离线外壳。现在它等待 15 秒、只在页面彻底加载完成后才介入、每个版本最多清一次缓存——慢网络再也不会被打断。",
          "启动画面在慢网络下从 6 秒延长到 20 秒，弱网时看到的是加载动画而不是空白。",
          "平台沙箱重启后两个同步中继均已验证健康，配对与同步数据完好（磁盘保留了数千条常驻记录）。"
        ]
      }
    },
    {
      "build": "2026-11-17.46",
      "version": "V8.1.17",
      "date": "2026-11-17",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.17 — grades your way, and a black-screen safety net",
        "zh": "流光 V8.1.17 —— 成绩随你算，黑屏有兜底"
      },
      "notes": {
        "en": [
          "Fixed the reported iPad black screen with a two-stage boot watchdog: if the shell ever fails to paint, the app clears only the service worker and caches (never your data), reloads once, and — if that is still not enough — shows a safe-mode panel with Reload, Clear-caches and Export-my-data buttons. Data is never touched.",
          "Midterm and final exams now accept a NUMBER or a LETTER — you choose per record. Other work accepts numbers with an optional letter badge.",
          "A+ now starts at 95.5% across the whole planner scale. Every scale table, badge and conversion follows the new boundary.",
          "Mixed averages got smarter: when a number average includes letter-only grades, the app asks what numeric value they should count as — band midpoints, lower/upper bounds, your own value, or one-click 'use the letter-average value'. GPA Calculator accepts letter input too, and you can pick which average headlines the Grades page.",
          "The 67 easter egg moved to the bottom of Calendar and Settings, and went full chaos: rainbow 67s bounce across the screen, numbers turn into 67, and six seven / SIXSEVEN / SIX七 take over — all reversible from the huge red STOP 67 key at the top."
        ],
        "zh": [
          "修复 iPad 启动黑屏：新增两段式启动看门狗——界面若未能加载，应用只会清除 Service Worker 和缓存（绝不触碰你的数据）并自动重载一次；若仍失败，则显示安全模式面板，提供重新加载、清除缓存、导出数据三个按钮。用户数据自始至终不被修改。",
          "期中 / 期末成绩现在可以输入数字或等级，每条记录自选；其他作业保留数字输入，并可附加等级标记。",
          "A+ 的分数线调整为 95.5%，全系统所有标尺、徽标与换算同步更新。",
          "混合平均更聪明：数字平均遇到纯等级成绩时，会询问你按什么数值计入——档中位值、下限、上限、自定义数值，或一键「取等级平均分数值」。GPA 计算器也支持直接输入字母成绩；成绩页可选择以数字平均或等级平均为主显示。",
          "67 彩蛋移至 Calendar 和设置页底部，并全面放飞：彩虹 67 在屏幕上弹跳、数字全部变成 67、six seven / SIXSEVEN / SIX七 轮番出没——点顶部巨大的红色「停止 67」立即还原。"
        ]
      }
    },
    {
      "build": "2026-11-16.45",
      "version": "V8.1.16",
      "date": "2026-11-16",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.16 — a true SHSID GPA calculator",
        "zh": "流光 V8.1.16 —— 真正的上中国际 GPA 计算器"
      },
      "notes": {
        "en": [
          "GPA Calculator is rebuilt around SHSID Grades 7–12: real course schedules, subject-specific S/S+/H/H+ availability, AP, A-Level and IB tracks, IB 1–7 scores, TOK/EE matrix handling and credit-weighted semester averages.",
          "Class levels are filtered by grade and subject, so impossible choices such as AP in Grade 8 or H+ in a course that does not offer it never appear.",
          "Added the reversible 67 easter egg: a small trigger in GPA Calculator, a clear explanation before activation, an unmistakable STOP 67 key and an Appearance setting to recover a deleted trigger. No planner data is changed.",
          "Sync reliability was regression-tested for the real offline gap case: one device edits while another is away for two days, then the returning device converges from server history without losing or resurrecting records."
        ],
        "zh": [
          "GPA 计算器已围绕上中国际 7–12 年级重做：真实课程组合、按科目区分的 S／S+／H／H+ 班型、AP、A-Level 与 IB 路径、IB 1–7 分、TOK／EE 矩阵以及按学分加权的学期平均。",
          "班型严格按年级和科目过滤，8 年级不会出现 AP，未开设 H+ 或 S+ 的科目也不会凭空显示这些选项。",
          "加入可逆的 67 彩蛋：GPA 计算器内的小入口、启动前明确说明、非常显眼的「停止 67」按键，以及可在 Appearance 中找回入口的设置。课程、作业、笔记和成绩数据均不会被修改。",
          "同步可靠性新增真实离线场景回归：一台设备离线两天后重新上线，会从服务器历史安全追上最新修改，不丢数据，也不会复活旧版本。"
        ]
      }
    },
    {
      "build": "2026-11-05.41",
      "version": "V8.1.15",
      "date": "2026-11-05",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.15 — updates that actually arrive",
        "zh": "流光 V8.1.15 —— 更新，真正送达"
      },
      "notes": {
        "en": [
          "Fixed a mixed-cache state where an old application bundle could pair with a newer build stamp and incorrectly report that no update existed.",
          "The running version now belongs to the executable shell, and the weak-network bundle carries its own matching build stamp. Installing still protects local records with snapshots before clearing only caches.",
          "Includes every V8.1.14 timetable improvement: restored A/B-week controls and snapshot recovery, alternating-week import, and automatic weekly rotation after a manual switch."
        ],
        "zh": [
          "修复旧代码包与新构建号被缓存混合后，应用误报「已是最新」并阻止更新的问题。",
          "当前版本现在以实际运行的代码包为准，弱网整合包也携带匹配构建号。安装更新仍会先创建数据快照，只清理缓存，不触碰课表和其他记录。",
          "包含 V8.1.14 的全部课表改进：单双周按钮与快照恢复、单双周导入，以及手动校准后每周自动轮换。"
        ]
      }
    },
    {
      "build": "2026-11-05.40",
      "version": "V8.1.14",
      "date": "2026-11-05",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.14 — A/B weeks, restored",
        "zh": "流光 V8.1.14 —— 单／双周，完整归来"
      },
      "notes": {
        "en": [
          "Odd/even week controls are always visible on Timetable. Manually setting the current A or B week calibrates the rotation, then every following Monday alternates automatically.",
          "Timetable import preserves A/B lessons, enables rotation automatically, and opens A/B-only files on a real alternating-week preview. Every-week and alternating lessons can safely share a slot.",
          "Existing A/B rows restore the controls automatically. A one-time, non-destructive recovery also restores older A/B lessons still present in local or safety snapshots, without overwriting current lessons or reviving deleted records. Damaged main files remain untouched."
        ],
        "zh": [
          "课表顶部始终显示单／双周切换。手动校准本周 A／B 后，之后每周一自动交替，不会变成永久手动模式。",
          "课表导入完整保留单双周课程并自动启用轮换；仅含单双周的文件会直接打开对应周预览。每周课程与单双周课程可安全共用同一时段。",
          "现有 A／B 课程会自动恢复切换控件；对于本机或安全快照中仍存在的旧单双周课程，更新会进行一次非破坏性恢复，不覆盖现有课程，也不复活已删除记录。损坏的主数据文件保持原样。"
        ]
      }
    },
    {
      "build": "2026-11-03.39",
      "version": "V8.1.13",
      "date": "2026-11-03",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.13 — every keystroke stays yours",
        "zh": "流光 V8.1.13 —— 每一次输入，都准确如初"
      },
      "notes": {
        "en": [
          "N and T now type normally in search fields, note titles, rich text, Markdown and IME composition instead of triggering page shortcuts. Outside text entry, the original shortcuts remain available.",
          "Search and editor focus, caret position and uncommitted text now survive asynchronous refreshes across phone, iPad and desktop, including Notes shadow roots.",
          "Delayed title selection no longer replaces the first character, and delayed homework search cannot redraw a different page."
        ],
        "zh": [
          "在搜索框、笔记标题、富文本、Markdown 和中文输入法组合输入时，N／T 现在会正常输入，不再触发页面快捷键；非输入状态下仍保留原快捷键。",
          "手机、iPad 和电脑端的搜索与编辑焦点、光标位置及尚未提交的文本，现在都能跨异步刷新完整保留，包括 Notes 的 Shadow DOM。",
          "延迟标题全选不再覆盖首字符，作业搜索的延迟回调也不会再重绘其他页面。"
        ]
      }
    },
    {
      "build": "2026-11-03.38",
      "version": "V8.1.12",
      "date": "2026-11-03",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.12 — a calmer, more compact Notes library",
        "zh": "流光 V8.1.12 —— 更清晰、更紧凑的 Notes 文库"
      },
      "notes": {
        "en": [
          "Notes now opens as an editorial library with four recent notes, direct body search and compact subject cards. Every colored dot still opens its exact note, and every note remains reachable without a long page of cards.",
          "Phone and tablet note dots now have 44px touch targets; narrow screens keep subject actions readable without clipping. Phone homework search also retains its keyboard focus across refreshes without stealing focus from another control.",
          "Writing, uploads, subject hiding and restoration, exports, local snapshots, sync and update recovery remain protected by the full regression suite."
        ],
        "zh": [
          "Notes 首页改为紧凑型编辑文库：最近四篇、正文搜索与科目索引一目了然。每篇笔记仍对应可直接打开的彩点，所有笔记均可进入，不再连续铺开长页面。",
          "手机和平板的笔记彩点均采用 44 px 触控区域；窄屏科目名称与操作按钮不再互相挤压。手机作业搜索刷新后保留键盘焦点，也不会抢走其他控件的焦点。",
          "写作、上传、科目隐藏与恢复、导出、本机快照、同步及更新恢复均通过完整回归检查。"
        ]
      }
    },
    {
      "build": "2026-11-02.37",
      "version": "V8.1.11",
      "date": "2026-11-02",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.11 — school timetables and Notes, carefully finished",
        "zh": "流光 V8.1.11 —— 学校课表与 Notes，细致完善"
      },
      "notes": {
        "en": [
          "Structured school PDFs now import from their real table cells, preserving 38 lesson rows and A/B-week alternatives for review before anything is written. Photos and scans use on-device OCR with layout analysis; uncertain text always requires your confirmation.",
          "Notes creation, fast typing, subject management, uploads, search, saving and document/image exports received end-to-end fixes across phone, iPad and desktop. Autofocus no longer steals an already selected field.",
          "Phone homework keeps courses expanded with simple/detailed display choices, and advanced filters stay open while you choose. Existing update snapshots, full-sync recovery and local-data protections remain in place."
        ],
        "zh": [
          "结构化学校 PDF 现在按真实表格逐格导入，保留 38 个课节与 A／B 周双课程，并在写入前供你核对。照片与扫描件使用本机 OCR 和版面分析，识别不确定的文字必须由你确认。",
          "Notes 的新建、快速输入、科目管理、上传、搜索、保存及文档／图片导出已完成三端端到端修复；自动聚焦不会再抢走你已选择的输入框。",
          "手机作业课程保持展开，可切换详／简信息，高级筛选选择时不再意外收起。现有更新快照、全量同步恢复与本机数据保护继续保留。"
        ]
      }
    },
    {
      "build": "2026-11-02.36",
      "version": "V8.1.10",
      "date": "2026-11-02",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.10 — emergency data recovery and protection",
        "zh": "流光 V8.1.10 —— 紧急数据找回与多重保护"
      },
      "notes": {
        "en": [
          "Missing or interrupted empty local data now recovers from useful on-device snapshots without reviving deliberate deletions. Update now flushes pending writes and creates a pre-update restore point; rescue failures no longer delete older snapshots.",
          "Full sync recovery pulls every page before any upload, preventing an empty device from pushing its empty state first. The original Web App identity and legacy desktop migration are restored. Recovery remains limited to data present in a device snapshot, backup or paired server copy."
        ],
        "zh": [
          "本机主数据缺失或异常留空时，会自动从有效快照恢复，同时避免复活用户主动删除的内容。立即更新会先保存待写入修改并创建更新前快照；救援副本写入失败也不会再删除旧快照。",
          "全量同步恢复会先逐页拉取，不再先上传空设备状态；同时恢复 Web App 原身份与电脑旧数据迁移保护。实际找回范围仍以本机快照、备份或配对服务器中仍存在的副本为准。"
        ]
      }
    },
    {
      "build": "2026-11-02.35",
      "version": "V8.1.9",
      "date": "2026-11-02",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.9 — your complete iPad entry",
        "zh": "流光 V8.1.9 —— iPad 完整入口，始终保留"
      },
      "notes": {
        "en": [
          "The Web App installation manifest is now assembled on the device, so its start address, shortcuts and icons retain the correct primary or backup entry even when the gateway consumes the access parameter.",
          "Update now continues to preserve the complete current address and local records; existing desktop and Android entry points remain compatible."
        ],
        "zh": [
          "Web App 的安装清单改为在本机生成，即使网关已消费访问参数，启动地址、快捷方式与图标仍会保留正确的主站或备用站入口。",
          "「立即更新」继续保留当前完整地址与本机记录；现有电脑和 Android 入口保持兼容。"
        ]
      }
    },
    {
      "build": "2026-11-02.34",
      "version": "V8.1.8",
      "date": "2026-11-02",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.8 — updates that stay with you",
        "zh": "流光 V8.1.8 —— 每一端，更新不掉线"
      },
      "notes": {
        "en": [
          "iPad and home-screen launches retain their complete shared entry, including after an expired access cookie or a cache-only start, instead of stopping at an incomplete-link page.",
          "Update now preserves every current URL parameter and all local records. The Service Worker can fetch the new shell with the same public access parameter, even when the previous cookie has expired.",
          "Newly installed Web Apps receive a manifest whose start URL, shortcuts and icons retain the correct primary or backup entry; existing desktop and Android entry points remain compatible."
        ],
        "zh": [
          "iPad 与主屏幕应用现在会保留完整分享入口，即使访问凭证过期或仅从缓存启动，也不会再停在「链接不完整」页面。",
          "「立即更新」保留当前网址的全部参数与本机记录。Service Worker 可携带同一公开访问参数获取新外壳，不再受旧凭证过期影响。",
          "新安装的 Web App 会在启动地址、快捷方式与图标中保留正确的主站或备用站入口；现有电脑与 Android 入口保持兼容。"
        ]
      }
    },
    {
      "build": "2026-11-02.33",
      "version": "V8.1.7",
      "date": "2026-11-02",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.7 — in step, on every screen",
        "zh": "流光 V8.1.7 —— 每一端，始终同步"
      },
      "notes": {
        "en": [
          "Phone compact mode now stays on the phone, so it can no longer remove the desktop or iPad context rail. Shared theme and colour changes apply immediately instead of appearing after a reload.",
          "Pairing, launch recovery and relay migration now pull before filling missing records, preserve original revisions, and walk every page of large Notes libraries without skipping records.",
          "Planner, homework and Notes changes share one reliable outbox; manual sync waits for the real queue. Android joins the same current relay as desktop and iPad without changing its existing local data origin.",
          "Primary/backup failover is session-sticky, automatically returns to the primary after recovery, and merges writes made during the outage. Ten isolated device pairs passed concurrent consistency and privacy checks on each relay."
        ],
        "zh": [
          "手机紧凑布局现在仅保留在手机上，不会再让电脑或 iPad 的右侧栏消失；共享主题与配色变更立即生效，无需刷新。",
          "配对、启动恢复与中继迁移均先拉取再补齐缺失记录，保留原始版本号；大型 Notes 文库逐页完整同步，不再跳过 500 条之后的数据。",
          "课表、作业与 Notes 共用可靠的发送队列，手动同步会等待真实完成。安卓在不改变原有本机数据存储的前提下迁入与电脑、iPad 相同的当前中继。",
          "主备切换保持整会话一致，主站恢复后自动回切并合并中断期间的修改；两个中继分别通过 10 组独立设备配对的并发一致性与隐私检查。"
        ]
      }
    },
    {
      "build": "2026-11-01.32",
      "version": "V8.1.6",
      "date": "2026-11-01",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.6 — Notes, without the wait",
        "zh": "流光 V8.1.6 —— 笔记，无需久等"
      },
      "notes": {
        "en": [
          "A production-minified Notes bundle and stronger Brotli compression reduce the core script from 466 KB to 296 KB, with a roughly 64 KB compressed payload for much faster cold loading on slow connections.",
          "The subject library, visual writer, exports, attachments, review cards and every Planner record keep their existing behaviour and data format.",
          "Production sync checks now wait for initial reconciliation and record arrival inside the receiving device, while refusing to count a record that never arrived as a successful deletion."
        ],
        "zh": [
          "Notes 核心脚本通过正式压缩构建从 466 KB 降至 296 KB，Brotli 传输约 64 KB，慢网络下首次打开更快。",
          "科目文库、可视化写作、导出、附件、复习卡及全部计划器数据保持原有行为与数据格式。",
          "线上同步验收会先等待初始对账，并在接收页面内记录到达时间；未到达的记录不再被误判为删除成功。"
        ]
      }
    },
    {
      "build": "2026-11-01.31",
      "version": "V8.1.5",
      "date": "2026-11-01",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.5 — every subject, exactly where you want it",
        "zh": "流光 V8.1.5 —— 每一科，都恰到好处"
      },
      "notes": {
        "en": [
          "Notes becomes a calm subject library: one stable coloured point for every note, readable titles and clean prose excerpts, compact subject actions and an uncluttered writing path on phone, iPad and desktop.",
          "Hiding a subject now removes only its Notes page. Every note, review card and attachment remains intact, and the planner subject, timetable, calendar and homework are never changed.",
          "Restore the same subject and all of its notes from Notes subject management or the Show in Notes choice in the main subject form; empty subjects remain available for writing.",
          "The visual writer and all 41 tools passed functional checks, with bilingual light/dark layouts and every appearance option exercised across phone, iPad and desktop viewports."
        ],
        "zh": [
          "Notes 重做为清晰的科目文库：每篇笔记对应一个稳定的彩色点，标题与正文摘要自然易读，科目操作紧凑，手机、平板与电脑都能直接开始书写。",
          "隐藏科目现在只会收起它的 Notes 页面。所有笔记、复习卡和附件完整保留，计划器科目、课表、日历和作业完全不受影响。",
          "可在 Notes 科目管理或主科目表单的「在 Notes 中显示」恢复同一科目及全部笔记；没有笔记的科目也保留清晰的写作入口。",
          "可视化写作页与全部 41 个工具均通过功能检查，并完成中英文、明暗主题及手机、平板、电脑的全部外观组合回归。"
        ]
      }
    },
    {
      "build": "2026-11-01.30",
      "version": "V8.1.4",
      "date": "2026-11-01",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.4 — every tool, thoughtfully finished",
        "zh": "流光 V8.1.4 —— 每个工具，都认真打磨"
      },
      "notes": {
        "en": [
          "A true 18-column periodic table with all 118 elements, separate lanthanide and actinide rows, stable search highlighting and touch-friendly horizontal scrolling.",
          "Calculator keyboard entry no longer triggers page shortcuts; file downloads preserve their names instead of opening text in the app.",
          "The phone upper bar clips cleanly to its floating rounded shape, controls feel more immediate, and iPad landscape columns start at the same height.",
          "All 41 tools were exercised with real result assertions, alongside bilingual light/dark layouts and phone, iPad and desktop appearance checks."
        ],
        "zh": [
          "真实 18 列元素周期表完整呈现 118 种元素，镧系与锕系独立排列，搜索保持位置稳定，触控横向浏览更自然。",
          "计算器键盘输入不再误触页面快捷键；文件下载保留原文件名，不再用文本内容替换应用页面。",
          "手机顶栏背景完整裁切进悬浮圆角，控件反馈更利落，iPad 横屏两栏起始高度一致。",
          "全部 41 个工具均进行结果断言验证，并完成中英文、明暗主题及手机、平板、电脑的外观检查。"
        ]
      }
    },
    {
      "build": "2026-11-01.29",
      "version": "V8.1.3",
      "date": "2026-11-01",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.3 — sync without startup stalls",
        "zh": "流光 V8.1.3 —— 启动备份不再阻塞同步"
      },
      "notes": {
        "en": [
          "Room backup reads and gzip compression now run asynchronously, preventing startup maintenance from blocking pairing and live sync requests.",
          "Durability, 14-day backup retention, ordered writes and all existing pairing data remain intact."
        ],
        "zh": [
          "房间备份读取与 gzip 压缩改为异步执行，避免启动维护任务阻塞配对和实时同步请求。",
          "数据持久化、14 天备份保留、上传顺序及现有配对数据均保持不变。"
        ]
      }
    },
    {
      "build": "2026-11-01.28",
      "version": "V8.1.2",
      "date": "2026-11-01",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.2 — connected from the start",
        "zh": "流光 V8.1.2 —— 从配对开始保持连接"
      },
      "notes": {
        "en": [
          "Realtime subscription now opens before the initial full upload, closing the pairing-window blind spot where new edits previously waited for another poll.",
          "The existing subscription is kept open after reconciliation, with ordered local writes, revision-safe merges and unchanged pairing codes and data."
        ],
        "zh": [
          "实时订阅提前到首次全量上传之前建立，消除配对初始化期间新编辑只能等待后续拉取的盲区。",
          "全量同步完成后保持同一连接，本地上传顺序、版本合并、配对码与数据均保持不变。"
        ]
      }
    },
    {
      "build": "2026-11-01.27",
      "version": "V8.1.1",
      "date": "2026-11-01",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1.1 — realtime without the queue",
        "zh": "流光 V8.1.1 —— 实时同步，不再排队"
      },
      "notes": {
        "en": [
          "Realtime remote-change reads are now independent of slow startup and reconciliation cycles, while local uploads remain ordered and conflict-safe.",
          "Improves backup-relay latency during pairing and cold starts without changing pairing codes, local records or the primary/backup addresses."
        ],
        "zh": [
          "远端变更通知现在可独立触发读取，不再等待缓慢的启动与全量同步周期；本地上传仍保持顺序与冲突安全。",
          "改善备用中继在配对与冷启动时的同步延迟，配对码、本地记录及主备地址均保持不变。"
        ]
      }
    },
    {
      "build": "2026-11-01.26",
      "version": "V8.1.0",
      "date": "2026-11-01",
      "channel": "release",
      "title": {
        "en": "Lumen V8.1 — writing, naturally",
        "zh": "流光 V8.1 —— 自然书写，清晰相伴"
      },
      "notes": {
        "en": [
          "A phone-first settings layout, a fully floating liquid-glass upper bar and complete bilingual, phone, iPad and desktop appearance polish, including every navigation format.",
          "Notes now open in a visual writing surface with no Markdown notation required, while advanced Markdown, visual tables and charts, rich paste and portable export remain available.",
          "Each subject can clear and restore only its own notes without touching the course, timetable, calendar or homework. The duplicate Class notes tool is retired; old records and links move into unified Notes."
        ],
        "zh": [
          "重做手机优先设置布局与完全悬浮的液态玻璃顶栏，全面润色中英文及手机、iPad、电脑端的所有导航格式。",
          "笔记默认采用无需阅读 Markdown 记号的可视化写作页，同时保留高级 Markdown、可视表格与图表、富文本粘贴及便携导出。",
          "每个科目可单独清空并恢复笔记，不影响课程、课表、日历或作业。下线重复的课堂笔记工具，历史记录与旧链接统一进入新版 Notes。"
        ]
      }
    },
    {
      "build": "2026-11-01.25",
      "version": "V8.0.1",
      "date": "2026-11-01",
      "channel": "release",
      "title": {
        "en": "Lumen V8.0.1 — spectral clarity",
        "zh": "流光 V8.0.1 —— 光谱与层次"
      },
      "notes": {
        "en": [
          "Dark mode moves to neutral graphite with stronger text contrast, while every glass surface gains subtle accent-driven colour refraction without luminous white rims.",
          "Eight new generative artworks join the library: Spectral, Glacier, Nocturne, Monet, Opal, Prairie, Citrus and Terra.",
          "Startup update checks keep an explicit Update now / Later choice, manual checks stay available, and the completion ceremony gains a new spectral Lumen animation."
        ],
        "zh": [
          "深色模式改为中性石墨色并提高文字对比度；玻璃加入由主题色驱动的轻量彩色折射，不使用白色高光线。",
          "新增光谱、冰川、夜曲、莫奈、欧泊、原野、柑橘、大地八组生成式背景。",
          "启动检查更新保留立即更新／稍后选择，支持手动检查，并加入全新的 Lumen 光谱更新完成动画。"
        ]
      }
    },
    {
      "build": "2026-11-01.24",
      "version": "V8.0",
      "date": "2026-11-01",
      "channel": "release",
      "title": {
        "en": "Lumen V8.0 — clarity through glass",
        "zh": "流光 V8.0 —— 清透，自有秩序"
      },
      "notes": {
        "en": [
          "A responsive liquid-glass shell with floating rounded navigation, true material controls, clearer phone typography and a circular notification dot.",
          "Four greeting formats, six font families, editable size and alignment, a refined dot index, and real Markdown, DOCX, Pages-compatible RTF and PDF export paths.",
          "Legacy-origin data stays readable, with first-launch migration backups and a separate recovery path for reinstalling. Primary and backup relays share the same local-first outbox."
        ],
        "zh": [
          "全新响应式液态玻璃外壳：浮动圆角导航、真实材质参数、更清晰的手机排版与真正的圆点提示。",
          "问候支持四种格式、六组字体、字号与对齐自定义；优化点阵目录，并提供 Markdown、DOCX、Pages 兼容 RTF 与 PDF 导出。",
          "保留旧来源数据，首次启动自动创建迁移备份，重装后可恢复。主备中继共用本地优先同步队列。"
        ]
      }
    },
    {
      "build": "2026-10-31.23",
      "version": "V7.1",
      "date": "2026-10-31",
      "channel": "release",
      "title": {
        "en": "Halcyon V7.1 — connection recovery",
        "zh": "澄境 V7.1 —— 连接恢复"
      },
      "notes": {
        "en": [
          "Adds a compressed weak-network entry, bounded relay requests and automatic failover to a reachable sync server while preserving the pairing code and local records.",
          "Emergency tunnels use compatibility polling instead of a long-lived stream that could block a second device. Desktop and Android shells include backup addresses and a tunnel-compatible network identity."
        ],
        "zh": [
          "新增压缩的弱网入口、同步请求超时与中继自动切换；保留原配对码和本机记录，并优先连接可用服务器。",
          "备用通道改用兼容性轮询，避免长连接阻塞另一台设备。电脑与安卓外壳加入备用地址和通道兼容的网络标识。"
        ]
      }
    },
    {
      "build": "2026-10-31.22",
      "version": "V7.1",
      "date": "2026-10-31",
      "channel": "release",
      "title": {
        "en": "Halcyon V7.1 — resilient startup",
        "zh": "澄境 V7.1 —— 更可靠的启动"
      },
      "notes": {
        "en": [
          "Deploy-time SIGTERM and SIGINT are deferred until the relay is listening, instead of silently terminating the process before the port opens.",
          "Shutdown reasons are logged, aliases load after the port is bound, and existing graceful-close behaviour remains intact."
        ],
        "zh": [
          "部署期间的 SIGTERM 与 SIGINT 会延迟到中继完成监听后处理，避免进程在端口开放前无声退出。",
          "关闭原因现在会写入日志，别名在端口绑定后加载，原有优雅关闭行为保持不变。"
        ]
      }
    },
    {
      "build": "2026-10-31.21",
      "version": "V7.1",
      "date": "2026-10-31",
      "channel": "release",
      "title": {
        "en": "Halcyon V7.1 — clarity in motion",
        "zh": "澄境 V7.1 —— 清晰，自然流动"
      },
      "notes": {
        "en": [
          "High-transparency glass is now the default, without white rim lines. Blur, opacity, saturation and corner radius use one live material model shared by S-Planner and Folio.",
          "Presets now recolour the page ground, cards, secondary surfaces, buttons and semantic states as complete palettes rather than a simple accent filter.",
          "Six new generative artworks join the existing collection, with a structured default backdrop that makes glass blur and refraction visible. Custom images remain supported.",
          "Phone controls gain larger touch targets and clearer type, shorter bottom-bar labels, better calendar and calculator density, natural text wrapping and no toast/FAB collisions.",
          "Greetings can use handwritten or classic lettering, a per-launch random phrase and an editable phrase library with {name} placeholders. The name is editable in General or Appearance.",
          "The release celebration and interface motion are refined with reduced-motion support. Notes keeps its readable Dot Index and unified sync."
        ],
        "zh": [
          "默认改为高透玻璃并移除白色边线。模糊、透明度、饱和度与圆角统一为实时材质模型，由 S-Planner 与 Folio 共享。",
          "配色预设现在同时改变页面底色、卡片、次级表面、按钮与语义色，是完整调色板，而不是只换主色的滤镜。",
          "新增六组生成式背景，默认背景包含有层次的形状，让玻璃的模糊与折射真正可见。仍支持自定义图片。",
          "手机端增加触控区域与文字清晰度，缩短底栏标签，优化日历和计算器密度、自然换行，并修复提示条与悬浮按钮冲突。",
          "问候支持花体与经典字体、每次启动随机语句、可编辑语句库及 {name} 占位符。称呼可在通用或外观设置中修改。",
          "更新完成动画与全局动效进一步优化，并保留减少动态效果支持。Notes 继续采用清晰的点阵目录与统一同步。"
        ]
      }
    },
    {
      "build": "2026-10-31.20",
      "version": "V7.0",
      "date": "2026-10-31",
      "channel": "release",
      "title": {
        "en": "Halcyon V7.0 — sub-second urgent writes",
        "zh": "澄境 V7.0 —— 紧急写入亚秒上传"
      },
      "notes": {
        "en": [
          "Small local edits can now upload in parallel with an earlier pull. Revision-idempotent writes preserve last-write-wins safety while rapid create/delete sequences no longer queue behind a slow cycle.",
          "Offline edits, realtime wakeups, fallback polling and self-healing reconciliation continue through the existing paths."
        ],
        "zh": [
          "小批量本地编辑现在可与较早的拉取并行上传。写入按版本号幂等处理，保持最后写入优先，同时连续创建／删除不再被慢周期阻塞。",
          "离线编辑、实时唤醒、备用轮询与自动修复对账继续沿用原有安全路径。"
        ]
      }
    },
    {
      "build": "2026-10-31.19",
      "version": "V7.0",
      "date": "2026-10-31",
      "channel": "release",
      "title": {
        "en": "Halcyon V7.0 — immediate local changes",
        "zh": "澄境 V7.0 —— 本地变更立即接力"
      },
      "notes": {
        "en": [
          "Local edits made during an in-flight sync now queue for the very next cycle, so rapid create/delete sequences no longer wait for the fallback timer.",
          "The realtime event queue, 30 ms edit flush, 500 ms fallback poll and offline reconciliation remain intact."
        ],
        "zh": [
          "同步进行中产生的本地编辑现在会排队到下一轮立即处理，连续创建／删除不再等待备用计时器。",
          "实时事件队列、30 ms 上传、500 ms 备用轮询与离线对账机制保持不变。"
        ]
      }
    },
    {
      "build": "2026-10-31.18",
      "version": "V7.0",
      "date": "2026-10-31",
      "channel": "release",
      "title": {
        "en": "Halcyon V7.0 — realtime sync, refined",
        "zh": "澄境 V7.0 —— 更可靠的实时同步"
      },
      "notes": {
        "en": [
          "Realtime server events received during an active sync are now queued for an immediate follow-up pull instead of being lost until the next poll.",
          "Local edits flush after 30 ms, with a 500 ms fallback poll and the existing offline queue, tombstones and self-healing reconciliation."
        ],
        "zh": [
          "同步进行中收到的服务器实时事件现在会排队，并在当前轮结束后立即补拉，不再等到下一次轮询。",
          "本地编辑在 30 ms 后进入上传队列，配合 500 ms 备用轮询、离线队列、删除标记与自动修复对账。"
        ]
      }
    },
    {
      "build": "2026-10-31.17",
      "version": "V7.0",
      "date": "2026-10-31",
      "channel": "release",
      "title": {
        "en": "Halcyon V7.0 — a calmer way to see everything",
        "zh": "澄境 V7.0 —— 清晰看见每一科、每一篇"
      },
      "notes": {
        "en": [
          "The new Dot Index presents every subject and every note with a stable coloured point, readable titles, excerpts and recent-edit order. Subtle light and entrance motion never moves a click target.",
          "Notes, reviews, timetable and homework now use one Store and one sync outbox. Embedded Folio follows the planner's language, colours, material and sync state instead of maintaining a second connection.",
          "The document workspace adds visual table, spreadsheet and chart builders, live previews, link and image dialogs, local recovery and portable export. All plus menus offer both writing and upload.",
          "Upload Markdown, plain text, HTML, CSV, JSON, images, PDF and Office files, plus Pages, Keynote and Numbers attachments. Images render in the reader; unsupported formats remain unchanged and downloadable.",
          "Halcyon glass adds adjustable blur, opacity, saturation and radius, coordinated palettes and new generative artworks. The calendar and update celebration include a personalised daily greeting.",
          "Notes joins the planner's phone lower bar. Desktop, phone, small screens, landscape and iPad receive dedicated layout, typography, accessibility and interaction fixes."
        ],
        "zh": [
          "全新点阵目录清晰呈现每个科目和每篇笔记：固定的彩色点、完整标题、摘要与最近编辑顺序。光晕和入场动效不会移动点击目标。",
          "笔记、复习卡片、课表和作业现在共用一个 Store 与同一个同步队列。嵌入式 Folio 直接遵循计划器的语言、配色、材质和同步状态，不再另建连接。",
          "文档工作区新增可视化表格、电子表格与图表构建器、实时预览、链接与图片弹窗，并保留本地恢复和便携导出。所有「＋」菜单都可选择写作或上传。",
          "支持上传 Markdown、纯文本、HTML、CSV、JSON、图片、PDF、Office，以及 Pages、Keynote、Numbers 附件。图片可直接预览；无法解析的格式保持原样并可下载。",
          "澄境玻璃支持调节模糊、不透明度、饱和度与圆角，新增协调配色和生成式背景。日历与更新完成页加入可自定义称呼的每日问候。",
          "Notes 已加入手机底部导航。桌面、手机、小屏、横屏与 iPad 均获得独立的布局、字体、无障碍与交互修复。"
        ]
      }
    },
    {
      "build": "2026-10-31.16",
      "version": "V6.2.1",
      "date": "2026-10-31",
      "channel": "release",
      "title": {
        "en": "Nova V6.2.1 — a movable home for your planner",
        "zh": "新星 V6.2.1 —— 可迁移的计划器之家"
      },
      "notes": {
        "en": [
          "The complete Word-style notes workspace and Note Atlas are included, with local draft recovery and safe portable Markdown.",
          "Updates now try /api/version, version.json and js/build.js with bounded requests, so installed apps can move to a new relay without reinstalling.",
          "Public version assets support cross-origin checks and no-cache responses. The relay remains dependency-free and its rooms, aliases, files and backups can be moved as one portable data directory."
        ],
        "zh": [
          "包含完整的 Word 风格笔记工作区与 Note Atlas，支持本地恢复草稿和安全可移植的 Markdown。",
          "更新检查会依次尝试 /api/version、version.json 和 js/build.js，并限制请求时长，已安装应用迁移到新中继时无需重装。",
          "公开版本文件支持跨域检查与禁缓存响应。中继仍无运行时依赖，房间、别名、文件和备份可作为一个完整数据目录整体迁移。"
        ]
      }
    },
    {
      "build": "2026-10-30.15",
      "version": "V6.2",
      "date": "2026-10-30",
      "channel": "release",
      "title": {
        "en": "Nova V6.2 — a Word-class writing room for every note",
        "zh": "新星 V6.2 —— 为每篇笔记打造 Word 级写作空间"
      },
      "notes": {
        "en": [
          "A real document workspace replaces the small editor: Home, Insert, Review and View ribbons, a page-like writing surface, typography controls, styles, undo and redo, and a clean reading preview.",
          "Find and replace is case-preserving, spellcheck is native, zoom and page width are adjustable, and Markdown, HTML and print/PDF export all work on the current draft.",
          "Edits are protected by a local recovery draft. Underline now round-trips through notes, preview and export while the file format stays safe, portable Markdown.",
          "The library shows useful text previews and a clearer new-note action; Atlas, dark mode, phone, iPad, landscape and the embedded planner editor receive matching visual and interaction fixes."
        ],
        "zh": [
          "小型编辑弹窗升级为真正的文档工作区：开始、插入、审阅、视图功能区，页面式书写界面，字体与段落样式、撤销重做，以及清爽的阅读预览。",
          "查找替换保留其他文字的大小写，原生拼写检查、缩放与页面宽度均可调整，当前草稿可直接导出 Markdown、HTML 或打印为 PDF。",
          "本地恢复草稿防止意外丢失修改。下划线可在笔记、预览和导出之间完整往返，文件仍保持安全、可移植的 Markdown。",
          "笔记列表增加实用正文预览与更明显的新建按钮；星图、暗色模式、手机、iPad、横屏及内嵌编辑器同步获得视觉和交互修复。"
        ]
      }
    },
    {
      "build": "2026-10-30.14",
      "version": "V6.1",
      "date": "2026-10-30",
      "channel": "release",
      "title": {
        "en": "Nova V6.1 — Note Atlas, a calmer way to open your notes",
        "zh": "新星 V6.1 —— 笔记地图，更清爽地打开每一篇笔记"
      },
      "notes": {
        "en": [
          "The galaxy is gone. Note Atlas is a quiet point-cloud map where every note is exactly one coloured dot, grouped by subject — no hubs, camera flights or second-click rules.",
          "Hover for a title, click or tap once to read, drag to pan, scroll or pinch to zoom around the pointer, and use Fit all notes to return. Keyboard and reduced-motion support are built in.",
          "Liquid glass and Folio paper are polished as two real interface choices, with correct light and dark surfaces on the map, in the reader and in dialogs.",
          "Phone landscape, iPad portrait and touch input get dedicated fixes for control overlap, label collisions and accidental synthetic clicks."
        ],
        "zh": [
          "星系已经移除。笔记地图是一张安静的点阵图：每篇笔记都恰好对应一个彩色圆点，并按学科分组——没有中心星、飞行转场，也不需要点两次。",
          "悬停查看标题，单击或轻点一次即可阅读；拖动平移，滚轮或双指围绕指针缩放，「适应全部」随时复位。键盘与减少动态效果也已支持。",
          "液态玻璃与 Folio 纸张成为两套真正完整的界面选择，地图、阅读器和弹窗都有正确的明暗配色。",
          "针对手机横屏、iPad 竖屏和触控输入，修复了控件重叠、标签碰撞以及合成点击造成的误跳笔记。"
        ]
      }
    },
    {
      "build": "2026-10-30.13",
      "version": "V6.0",
      "date": "2026-10-30",
      "channel": "release",
      "title": {
        "en": "Nova V6.0 — a Milky Way you can walk into",
        "zh": "新星 V6.0 —— 可以走进去的银河"
      },
      "notes": {
        "en": [
          "The dust is drawn additively now — light on light. That single change is the difference between a scatter of points and the cloudy band of a real galaxy: where points overlap they build up into glow instead of staying separate specks.",
          "A warm nucleus sits on top of the dust, so the middle of the galaxy is the brightest thing in it rather than an empty hole.",
          "Click a subject hub and you fly in: the galaxy darkens and the system resolves — the star at the centre with its name above it, and its notes on elliptical orbits around it, each a dot with its name and a line back to the star. Click any of them to open the note; press Stars to come back out.",
          "The whole thing is still drag to spin, scroll or pinch to magnify, double-click to reset, and hover to light a system without clicking."
        ],
        "zh": [
          "尘埃现在用叠加方式绘制——光叠光。就这一处改动，把「一堆散点」变成了真正星系的云带：点重叠的地方会累加成光，而不是各自保持为一个孤立的小点。",
          "尘埃之上叠了一个暖色的星系核，所以银河的中心是全图最亮的地方，而不是一个空洞。",
          "点一个科目的中心星，就会飞进去：银河变暗，那个星系浮现出来——恒星在正中、名字在上方，笔记沿着椭圆轨道绕着它，每个都是带名字的点，并有连线回到恒星。点其中任何一个就打开笔记；按 Stars 退出来。",
          "整体仍然可以拖动旋转、滚轮或双指放大、双击复位，悬停时不用点就能点亮一个星系。"
        ]
      }
    },
    {
      "build": "2026-10-30.12",
      "version": "V5.3",
      "date": "2026-10-30",
      "channel": "release",
      "title": {
        "en": "Nova V5.3 — a writing tool, a spreadsheet, and a way in for files",
        "zh": "新星 V5.3 —— 能写字、能算表、能收文件"
      },
      "notes": {
        "en": [
          "Files finally have a way in. There is a paperclip button in the reader bar with a real file picker — .md, .pptx, .docx, .pdf — because drag-and-drop alone meant a phone could not add a file at all. Markdown opens as a note; the rest upload to the server and keep a local copy.",
          "A formatting bar above the body: heading, bold, italic, highlight, code, three list kinds, quote, table, spreadsheet, chart, link. Every button inserts plain Markdown, so nothing is locked into a format.",
          "Spreadsheets inside a note. A fenced sheet block is CSV whose cells may start with \"=\" and use SUM, AVG, MIN, MAX or COUNT over a range, or ordinary arithmetic over cell references — SUM(B2:B3) gives 42. The parser is hand-written, so a note can never execute anything.",
          "Charts from the same data: a fenced chart block draws bars or a line as inline SVG. Both render in the reader and in the exported HTML.",
          "Export: Markdown, standalone HTML with the styles baked in, or a print window for PDF.",
          "The \"due\" count is gone from the notes home — notes have no due dates, and the number was about flashcards, which made it read as a broken counter."
        ],
        "zh": [
          "文件终于有了入口。阅读栏里有一个回形针按钮，打开真正的文件选择器——.md / .pptx / .docx / .pdf——因为只有拖放意味着手机上根本没法加文件。Markdown 直接打开成笔记，其余上传到服务器并在本机留一份。",
          "正文上方加了格式栏：标题、加粗、斜体、高亮、代码、三种列表、引用、表格、表格计算、图表、链接。每个按钮插入的都是纯 Markdown，不会被锁进某种格式。",
          "笔记里可以放电子表格。代码块里的 sheet 就是 CSV，单元格可以用「=」开头，支持 SUM / AVG / MIN / MAX / COUNT 对区域计算，也支持对单元格引用的四则运算——SUM(B2:B3) 得到 42。解析器是手写的，笔记永远不可能执行任何东西。",
          "用同一份数据画图：代码块里的 chart 以内联 SVG 画柱状图或折线图。阅读时渲染，导出的 HTML 里也渲染。",
          "导出：Markdown、把样式内嵌进去的独立 HTML，或者一个打印窗口用来存 PDF。",
          "笔记首页的「due」计数去掉了——笔记没有到期日，那个数字其实是抽认卡的，看起来像坏掉的计数器。"
        ]
      }
    },
    {
      "build": "2026-10-30.11",
      "version": "V5.2",
      "date": "2026-10-30",
      "channel": "release",
      "title": {
        "en": "Nova V5.2 — a nebula of your notes",
        "zh": "新星 V5.2 —— 你的笔记星云"
      },
      "notes": {
        "en": [
          "The home is a star-forming nebula now: one hot core with six filaments of light winding out of it, and each subject is a star system riding a filament — a bright hub with its notes orbiting it. Nothing connects across subjects, ever.",
          "A real sky behind it: a pre-rendered astrophotograph made of a nebula with dark dust lanes, a granular Milky Way rifted by dust, and stars on a power law — a few bright ones with halos, hundreds almost invisible, in the colours stars actually come in.",
          "Notes are soft points of colour, not stars. They only get the hot centre and the cross flare when you hover or select them.",
          "Hover lights a star and draws its system's links live. On a phone the star under your finger lights as you drag; one tap lights the whole system with every name, and a second tap on any star in it opens that note.",
          "A proper way back: the “Stars” pill in the reader bar, not a small icon in a row of small icons.",
          "Sixteen subject colours instead of eight, so subjects stop repeating. Subject colour now mirrors from the planner whether or not the note import is on, and every place a subject appears — rail, chips, legend, hub, card — updates together."
        ],
        "zh": [
          "首页现在是一片恒星形成区：一个炽热的核心，六条光丝从中旋出，每个科目都是骑在一条光丝上的星系——一个明亮的中心星，笔记绕着它转。科目之间永远没有连线。",
          "背后是真实的天空：一张预渲染的深空照片，包含带暗尘埃带的星云、被尘埃切开的一条颗粒状银河，以及按幂律分布的星点——少数几颗带光晕的亮星、几百颗几乎看不见的暗星，颜色是恒星真实的颜色。",
          "笔记是柔和的光点，不是星星。只有悬停或选中时，才会出现炽白的核心和十字星芒。",
          "悬停会点亮一颗星并实时画出它所在系统的连线。手机上没有悬停，所以手指下的星会跟着亮；轻点一下点亮整个系统并显示全部名字，再点系统里任何一颗星就打开那条笔记。",
          "一条像样的回路：阅读栏里的「Stars」胶囊按钮，而不是一排小图标里的一个小房子。",
          "科目颜色从 8 种扩到 16 种，不再重复。科目颜色现在无论笔记导入是否开启都会从计划器同步，而且科目出现的每一处——图标栏、筛选条、图例、中心星、卡片——会一起更新。"
        ]
      }
    },
    {
      "build": "2026-10-30.10",
      "version": "V5.1",
      "date": "2026-10-30",
      "channel": "release",
      "title": {
        "en": "Nova V5.1 — a window onto a real sky",
        "zh": "新星 V5.1 —— 一扇通向真实星空的窗"
      },
      "notes": {
        "en": [
          "The galaxy is a large floating window again — inset, rounded like every other card, with a deep shadow — instead of a full-bleed panel that made it feel like a different product.",
          "The sky is black now, the way space is: a faint Milky Way band of dense points across it, and three hundred-odd sharp stars of varying brightness. The blue-purple wash in every corner is gone — that was a gradient, not a sky.",
          "The sphere has no drawn structure at all. No latitude, no longitude, no ring — just enough points and a strong front-to-back falloff, so the roundness comes from the distribution itself.",
          "Star colours are corrected: a grey, olive or near-black subject used to vanish into the background. Dark colours are lifted until they are visible and true greys are given a cool cast, so every subject reads as light."
        ],
        "zh": [
          "星系重新变成一扇大号悬浮窗——内缩、和其它卡片一样的圆角、深投影，而不是让整个页面变成另一种产品的全出血面板。",
          "天空现在是黑的，就像真正的太空：一条淡淡的银河横跨其上，由密集的暗点组成，还有三百多颗亮度不一的锐利星星。每个角落那层蓝紫色渲染已经去掉——那是渐变，不是天空。",
          "球体上没有任何画出来的结构。没有纬线、没有经线、没有环——只有足够的点和强烈的由前到后的衰减，圆润感来自分布本身。",
          "星的颜色做了校正：灰色、橄榄绿或接近黑色的科目原本会消失在背景里。深色会被提亮到可见，真正的灰色会带一点冷调，于是每个科目都能读成光。"
        ]
      }
    },
    {
      "build": "2026-10-30.9",
      "version": "V5.0",
      "date": "2026-10-30",
      "channel": "release",
      "title": {
        "en": "Nova V5.0 — stars you can touch",
        "zh": "新星 V5.0 —— 可以触碰的星"
      },
      "notes": {
        "en": [
          "Every note is a star now: a bright core, a halo, and a cross flare when it matters, coloured by subject. Not a painted dot.",
          "On a computer the star under the pointer lights up as you move — no click. Its name appears, and the links to everything sharing its subject or a tag draw themselves across the sphere in real time.",
          "On a phone or an iPad there is no hover, so the star follows your finger: whatever is under it lights as you drag. Tap once and that star and its whole group light up — every name in the section, every connecting line, drawn on rather than switched on. Tap any lit star in the group and the note opens. Tap a star from another subject and the light moves to that group.",
          "The page has room to breathe: gaps between the tab strip and the header, the header and the legend, the legend and the globe. Nothing is stacked flush any more.",
          "Drag to spin, shift-drag to stretch, scroll or pinch to magnify, double-click to reset."
        ],
        "zh": [
          "现在每条笔记都是一颗星：亮核、光晕，需要时还有十字星芒，颜色由科目决定。不是画上去的点。",
          "在电脑上，指针移到哪里，那颗星就亮起来——不用点。名字会出现，同科目或同标签的连接线会实时在球面上画出来。",
          "手机和 iPad 没有悬停，所以星跟着你的手指：拖到哪里，那里的星就亮。轻点一下，那颗星和它所在的整组都会亮起来——这一节里的每个名字、每条连线，是画出来的而不是瞬间出现。再点组里任何一颗亮的星就打开那条笔记。点别的科目的星，光就移到那一组。",
          "页面有了呼吸：标签栏与标题之间、标题与图例之间、图例与球体之间都留了空隙。不再全部贴在一起。",
          "拖动旋转，Shift+拖动拉伸，滚轮或双指放大，双击复位。"
        ]
      }
    },
    {
      "build": "2026-10-30.8",
      "version": "V4.0",
      "date": "2026-10-30",
      "channel": "release",
      "title": {
        "en": "Nova V4.0 — the notes home is a galaxy",
        "zh": "新星 V4.0 —— 笔记首页是一片星系"
      },
      "notes": {
        "en": [
          "The notes home is now a sky. Full bleed: the whole content area becomes deep space — a nebula wash, a field of twinkling stars, and an orbiting ring of dust around a sphere of your notes. Drag to spin, shift-drag to stretch it, scroll or pinch to magnify, double-click to reset. Hover a dot and it lifts with its title; tap it and everything that shares its subject or a tag lights up with the connections drawn across the surface.",
          "The sphere is built out of your library, so it grows: three notes is a faint haze and three points, forty is a solid ball. Nothing is faked with a fixed amount of decoration.",
          "Liquid glass is richer everywhere: more blur, a light-gathering brightness pass, a stronger lit top edge, a soft bloom under it, and a shadow at the bottom that gives each pane thickness.",
          "The custom-colour card is gone from Settings → Appearance, as asked. Everything else on that tab is unchanged.",
          "One sidebar, not two. The notes rail lost its background and border and narrowed, so it reads as part of the note list rather than a second navigation column bolted onto the planner.",
          "The brand mark is a constellation, not a letter — in a school app an “F” reads as a failing grade."
        ],
        "zh": [
          "笔记首页现在是一片天空。整块内容区全出血变成深空——星云的光晕、一层会闪烁的星、以及环绕笔记球体的一圈尘埃环。拖动旋转，Shift+拖动拉伸，滚轮或双指放大，双击复位。悬停一个点它会放大并显示标题；点一下，同科目或同标签的全部亮起，连接线跨过球面画出来。",
          "球体是用你的笔记堆出来的，所以它会生长：三条笔记是一层薄雾和三个点，四十条就是一个实心球。没有用固定数量的装饰去假装。",
          "液态玻璃整体更厚了：更强的模糊、一层聚光的提亮、更明显的顶部受光边、边缘下的柔光，以及底部的内阴影让每块面板有厚度。",
          "按你的要求，设置 → 外观里的自定义颜色卡片已删除。该页其余部分未改动。",
          "一个侧栏，不是两个。笔记的图标栏去掉了背景和边框并变窄，现在读起来像笔记列表的一部分，而不是硬贴在计划器旁边的第二列导航。",
          "品牌标记是一个小星座，不是字母——在学校应用里「F」看起来像不及格。"
        ]
      }
    },
    {
      "build": "2026-10-30.7",
      "version": "V3.9",
      "date": "2026-10-30",
      "owner": "notes",
      "channel": "release",
      "title": {
        "en": "Nova V3.9 — the notes home is a globe",
        "zh": "新星 V3.9 —— 笔记首页是一颗球"
      },
      "notes": {
        "en": [
          "The notes home is now a sphere of points, drawn on a canvas and turning slowly. Every note sits on its surface, clustered by subject, over a field of fine dust and a faint graticule — so it reads as an object with depth rather than dots on a page. Drag to spin it; it keeps the momentum.",
          "Tap a dot and everything sharing its subject or a tag lights up, the connections are drawn across the surface as bowed arcs, and the names appear around the cluster with hairlines back to their dots. Tap the same dot again to open the note.",
          "The header gained an icon and the counts became pills. The brand mark is no longer a letter — in a school app an “F” reads as a failing grade, so it is a small constellation instead, in the app, the sidebar and the favicon.",
          "Everything else from V3.8 is unchanged: two interfaces (liquid glass by default, Folio paper in Settings → Appearance), the planner bridge, the guide, Apple Notes paste, and sync."
        ],
        "zh": [
          "笔记首页现在是一颗由点构成的球，画在 canvas 上，缓慢自转。每条笔记落在球面上，按科目成簇，底下是一层细密的点尘和淡淡的经纬线——所以它看起来是一个有深度的物体，而不是纸上的散点。拖动可以转动，松手后带惯性。",
          "点一个点，同科目或同标签的全部亮起，连接线以弧线跨过球面画出来，名字带着细引线出现在簇的周围。再点同一个点就打开笔记。",
          "标题栏加了图标，计数改成胶囊标签。品牌标记不再是一个字母——在学校应用里「F」看起来像不及格，所以换成一个小星座，应用内、侧栏和网站图标都换了。",
          "V3.8 的其他一切不变：两套界面（默认液态玻璃，设置 → 外观里可切 Folio 纸感）、计划器桥接、指南、Apple 备忘录粘贴，以及同步。"
        ]
      }
    },
    {
      "build": "2026-10-30.6",
      "version": "V3.8",
      "date": "2026-10-30",
      "channel": "release",
      "title": {
        "en": "Nova V3.8 — notes live in the window",
        "zh": "新星 V3.8 —— 笔记就在这个窗口里"
      },
      "notes": {
        "en": [
          "Notes is now a view of its own, second in the sidebar after Calendar — not a tool, not a link, not a second page. It is mounted into a shadow root inside the content area, so it renders in place: one document, no iframe, no navigation, and neither app can reach the other's styles.",
          "Home is a constellation. Every note is a dot, clustered by subject, with the related pairs already drawn as faint lines. Tap a dot and everything sharing its subject or a tag lights up and connects to it; tap it again to open the note. The legend filters the field to one subject.",
          "Two interfaces, switchable in Settings → Appearance → Notes interface. Liquid glass is the default and matches the rest of this app — same accent, sans type, frosted panes. Folio paper is the warm serif look, unchanged. Dark mode works in both.",
          "Your planner data is already in there. Subjects, timetable and open homework are mirrored into a course-hub note per subject plus a This week note, refreshed as the planner changes. Edit one and it becomes yours — the planner stops touching it.",
          "A real guide, opened with ? or from Settings. It writes the key names for the platform you are on (Ctrl on Windows, ⌘ on a Mac) and has separate sections for a phone and an iPad rather than one paragraph that assumes a desktop.",
          "Paste from Apple Notes and it converts: headings, bold, lists, checklists and tables arrive as Markdown instead of a wall of divs. The same works for anything copied from a web page.",
          "New notes can start from a template — Lecture, Cornell, Revision sheet, Quotes. In the editor, Enter continues a list, ⌘B and ⌘I wrap the selection, and Tab indents.",
          "Sync was verified end to end with two browsers on the real relay, eighteen checks: both directions, subjects, flashcards, a grade given on one device, deletes, the planner bridge, and proof that the two datasets never leak into each other. A note crosses in about 760 ms."
        ],
        "zh": [
          "笔记现在是一个独立视图，在侧栏里排第二，紧跟日历——不是工具、不是链接、也不是另一个页面。它挂载在内容区里的一个 shadow root 中，就地渲染：同一个文档，没有 iframe，没有跳转，两个应用都碰不到对方的样式。",
          "首页是一片星图。每条笔记是一个点，按科目聚成簇，相关的点之间已经画好了淡淡的连线。点一个点，同科目或同标签的点会亮起并连线；再点一次打开笔记。右下角的图例可以把整个场只留一个科目。",
          "两套界面，在「设置 → 外观 → 笔记界面」里切换。液态玻璃是默认，和这个应用其余部分一致——同一个强调色、无衬线字体、磨砂面板。Folio 纸感是暖色衬线的那一套，原样保留。两套都有暗色模式。",
          "计划器里的数据已经在里面了。科目、课表、未完成作业会镜像成每个科目一张「课程」笔记，外加一张「本周」，并随计划器变化刷新。你编辑其中一张，它就归你——计划器不再动它。",
          "一份真正的指南，按 ? 或从设置打开。它会按你所在的平台写键名（Windows 上是 Ctrl，Mac 上是 ⌘），并且手机和 iPad 各有独立章节，而不是一段假设你在用桌面的说明。",
          "从 Apple 备忘录粘贴会自动转换：标题、加粗、列表、清单、表格都变成 Markdown，而不是一堆 div。从网页复制的文字同样适用。",
          "新建笔记可以从模板开始——课堂、康奈尔、复习单、摘录。编辑器里回车会延续列表，⌘B / ⌘I 包裹选中文字，Tab 缩进。",
          "同步用两个浏览器在真实中继上做了端到端验证，共十八项：双向、科目、抽认卡、在一端评分、删除、计划器桥接，以及两个数据集互不泄漏的证明。一条笔记跨设备约 760 毫秒。"
        ]
      }
    },
    {
      "build": "2026-10-30.5",
      "version": "V3.7",
      "date": "2026-10-30",
      "channel": "release",
      "title": {
        "en": "Nova V3.7 — Folio, rebuilt from the ground up",
        "zh": "新星 V3.7 —— Folio 彻底重做"
      },
      "notes": {
        "en": [
          "Folio is a new application. Three fixed panes — subjects on a rail, notes in the middle, the note itself on the right — so the layout never jumps between one note and the next. Warm paper, ink, one amber accent, serif for anything you read and sans for anything you press. It shares nothing with the planner except the sync binding.",
          "Files: drop .md, .pptx, .docx or .pdf anywhere. Markdown opens as a note you can edit; decks and documents are uploaded to the server (200 MB per file, 2 GB per room) and kept as a local copy for offline, so a 30 MB slide deck never touches localStorage and never risks your planner data.",
          "Spaced review: write “Q: …” then “A: …” in any note, or “term :: definition”, and Folio makes a card. Cards are scheduled with an ease factor and four grades (again / hard / good / easy). The same pair also renders as a card inside the note, so writing and revising are one screen.",
          "Command palette on Ctrl/⌘K, full-text search, wikilinks with [[Note title]], tags, stars, an outline generated from headings, tickable task lists inside notes, read time, and a real Markdown renderer (tables, code, quotes, nested lists) written from scratch.",
          "Sync is the planner binding: same code, same room, same device list, twenty devices. Notes live in their own collections so the two datasets never mix. Push is debounced to 120 ms, an SSE stream pulls the moment another device writes, and a one-second sweeper catches anything whose change event was missed. Measured: 308 ms one way, 311 ms back.",
          "Works on phone, iPad and desktop. The rail becomes a bottom bar under 760 px, panes swap one at a time, and dialogs become bottom sheets — no horizontal overflow at any of the three widths."
        ],
        "zh": [
          "Folio 是一个新应用。三块固定窗格——左边科目栏、中间笔记列表、右边笔记本身——所以翻笔记时版式不会跳。暖纸、墨色、一个琥珀强调色，读的字用衬线，按的钮用无衬线。除了同步绑定，它和计划器不共享任何东西。",
          "文件：把 .md / .pptx / .docx / .pdf 拖进任意位置。Markdown 直接变成可编辑的笔记；课件和文档上传到服务器（单文件 200MB，每个房间 2GB），同时在本机留一份副本供离线使用——所以 30MB 的幻灯片永远不会进 localStorage，也就永远不会威胁到你的计划器数据。",
          "间隔复习：在任意笔记里写「Q: …」再写「A: …」，或者「术语 :: 定义」，Folio 就生成一张卡。卡片用难度系数和四档评分（重来 / 困难 / 良好 / 简单）排期。同一对问答在笔记里也会渲染成卡片，写作和复习是同一个屏幕。",
          "Ctrl/⌘K 命令面板、全文搜索、[[笔记标题]] 双链、标签、星标、由标题生成的目录、笔记内可勾选的任务列表、阅读时长，以及从零写的 Markdown 渲染器（表格、代码、引用、嵌套列表）。",
          "同步就是计划器的绑定：同一个码、同一个房间、同一份设备列表、二十台设备。笔记存在自己的集合里，两边数据永不混淆。推送防抖 120ms，SSE 流在别的设备写入的瞬间拉取，每秒扫描一次补上漏掉变更事件的改动。实测：单向 308ms，反向 311ms。",
          "手机、iPad、桌面都能用。760px 以下左栏变成底部标签栏，窗格一次只显示一块，弹窗变成底部抽屉——三个宽度下横向溢出都是 0。"
        ]
      }
    },
    {
      "build": "2026-10-30.4",
      "version": "V3.6",
      "date": "2026-10-30",
      "channel": "release",
      "title": {
        "en": "Nova V3.6 — Folio is on the sidebar",
        "zh": "新星 V3.6 —— Folio 出现在侧栏"
      },
      "notes": {
        "en": [
          "Folio was registered but invisible on an existing install: the sidebar lists pinned tools, and a new tool starts unpinned. It is now pinned once on first run after the update, so it appears next to Countdown and your other pinned tools. Unpin it any time and your choice is kept.",
          "Open it from the sidebar, or from Tools → Folio — notes library."
        ],
        "zh": [
          "Folio 之前注册成功了，但在已有数据上**看不到**：侧栏只列出「置顶」的工具，而新工具默认不置顶。现在更新后首次运行会把它置顶一次，于是它就出现在 Countdown 旁边。之后你随时可以取消置顶，选择会被保留。",
          "可以从侧栏打开，也可以在「工具 → Folio — notes library」里打开。"
        ]
      }
    },
    {
      "build": "2026-10-30.3",
      "version": "V3.5",
      "date": "2026-10-30",
      "channel": "release",
      "title": {
        "en": "Nova V3.5 — Folio actually opens now",
        "zh": "新星 V3.5 —— Folio 真的能打开了"
      },
      "notes": {
        "en": [
          "Fixed why the extension looked like it never arrived. The service worker answered EVERY navigation with the planner’s cached index.html, so opening /folio/index.html loaded the planner instead of Folio. Only the planner shell is cache-first now; any other document goes to the network first with cache as the offline fallback.",
          "The worker version is bumped, so devices pick up the corrected routing instead of keeping the old one."
        ],
        "zh": [
          "修好了「扩展像是没发出来」的原因。Service Worker 之前对**所有**导航请求都返回计划器缓存的 index.html，于是打开 /folio/index.html 时加载的是计划器，而不是 Folio。现在只有计划器外壳走 cache-first，其他文档一律先走网络，离线时才回退缓存。",
          "同时提升了 worker 版本号，设备会拿到修正后的路由，而不是继续用旧的。"
        ]
      }
    },
    {
      "build": "2026-10-30.2",
      "version": "V3.4",
      "date": "2026-10-30",
      "channel": "release",
      "title": {
        "en": "Nova V3.4 — one binding for everything",
        "zh": "新星 V3.4 —— 一次绑定，全部同步"
      },
      "notes": {
        "en": [
          "Folio now uses the SAME sync binding as S-Planner. Bind once and both apps use that room and that device list — no second code, no second pairing dialog. Notes live in their own collections inside the shared room, so your planner data and your notes never touch.",
          "Binding in Folio also binds the planner, and unbinding clears both. The sync chip reads “with S-Planner”.",
          "Verified with two browsers sharing one planner binding: the second device joined the same room automatically and received the note."
        ],
        "zh": [
          "Folio 现在和 S-Planner 使用**同一个同步绑定**。只需绑定一次，两个应用共用同一个房间、同一份设备列表——不需要第二个绑定码，也不会再弹第二次配对窗口。笔记以独立集合存放在共享房间里，计划器数据和笔记互不干扰。",
          "在 Folio 里绑定也会同时绑定计划器；解绑则两边同时清除。同步角标显示「with S-Planner」。",
          "用两个共享同一绑定的浏览器实测：第二台设备自动进入同一房间，并收到了笔记。"
        ]
      }
    },
    {
      "build": "2026-10-30.1",
      "version": "V3.3",
      "date": "2026-10-30",
      "channel": "release",
      "title": {
        "en": "Nova V3.3 — Folio, a notes library inside your planner",
        "zh": "新星 V3.3 —— Folio，计划器里的笔记库"
      },
      "notes": {
        "en": [
          "Folio is a separate notes app living inside S-Planner as an extension tool. It has its own design (ink, warm paper, amber, serif titles), its own storage and its own sync room — nothing about the planner changes.",
          "Subjects, Markdown notes, and drag-and-drop .md / .pptx / .docx files. Markdown renders into a reading view with headings, lists, tables and code; PowerPoint and Word files keep their original bytes for download.",
          "Study sprint: write “Q: … / A: …” lines and Folio turns a note into a self-test, one card at a time.",
          "Binding-code sync on a separate room, at most 20 devices, polling every second. Paste Markdown straight in, pin notes, search across titles, tags and subjects.",
          "Two-device verified: a note written on one device appeared on the other with its title and body intact."
        ],
        "zh": [
          "Folio 是一个独立的笔记应用，作为扩展工具住在 S-Planner 里。它有自己的设计（墨底、暖纸、琥珀色、衬线标题）、自己的存储和自己的同步房间——计划器本身没有任何改动。",
          "支持科目管理、Markdown 笔记，以及拖入 .md / .pptx / .docx。Markdown 会渲染成带标题、列表、表格、代码的阅读视图；PPT 和 Word 文件保留原始字节，可随时下载。",
          "学习冲刺：在笔记里写「Q: … / A: …」，Folio 会把它变成一卡一答的自测。",
          "绑定码同步使用独立房间，最多 20 台设备，每秒轮询。支持直接粘贴 Markdown、置顶笔记、按标题/标签/科目搜索。",
          "双设备实测：一边写的笔记，另一边能收到，标题和正文都完整。"
        ]
      }
    },
    {
      "build": "2026-10-29.1",
      "version": "V3.2",
      "date": "2026-10-29",
      "channel": "release",
      "title": {
        "en": "Nova V3.2 — sync that cannot get stuck, and a roomier phone",
        "zh": "新星 V3.2 —— 不会再卡死的同步，更宽松的手机排版"
      },
      "notes": {
        "en": [
          "Sync could stop dead for a whole session. The cycle refuses to start while one is “busy”, and busy was only cleared when the request settled — with no timeout on any sync request. One hung fetch (a flaky network, a half-open socket) and every later sync was silently skipped. Every request now has a 9-second deadline, and a watchdog frees the lock if a cycle somehow overruns.",
          "Changes go to the server in under a second: the write debounce is 80 ms instead of 250 ms, and a sweeper pushes anything still dirty once a second — so an edit whose change event was missed (an import, a restore) no longer waits for the next unrelated edit.",
          "Polling is 1 second while the app is visible and 5 while it is hidden, and the retry backoff caps at 3 doublings instead of 6 — a bad minute can no longer slow sync to a crawl.",
          "Opening a device runs ten quick cycles, one a second, so a copy that was closed or offline catches up within ten seconds instead of waiting for its first scheduled poll.",
          "Verified with two live browsers on a real relay: an edit on one appeared on the other in 510 ms, and the reverse direction in 511 ms, with no manual sync.",
          "Phone formatting: the weekly-load rows get the widths that actually fit (the name column was fighting the numbers for space), the tab bar buttons are 52px tall, and cards breathe a little more."
        ],
        "zh": [
          "同步可能整个会话都停摆。cycle 在一个周期「忙」时拒绝启动，而「忙」只有在请求落定后才清除——所有同步请求都没有超时。一次卡住的 fetch（网络抖动、半开连接）之后，所有同步都被静默跳过。现在每个请求 9 秒截止，另有看门狗在周期超时后强制释放锁。",
          "改动一秒内到达服务器：写入防抖从 250ms 降到 80ms，并有一秒一次的扫描把仍标记为脏的数据推上去——即使某次变更事件漏掉了（导入、恢复），也不用等下一次无关的编辑。",
          "可见时 1 秒轮询、隐藏时 5 秒；重试退避上限从 6 次降到 3 次——糟糕的一分钟不会再把同步拖到龟速。",
          "打开设备时连跑 10 个快速周期（每秒一次），关着或离线的副本会在十秒内追上，而不是等第一次计划轮询。",
          "用两个真实浏览器 + 真实中继验证：一边编辑，另一边 510 毫秒内出现；反向 511 毫秒，全程无手动同步。",
          "手机排版：每周课时行改用真正放得下的宽度（科目名原本在和数字抢空间），标签栏按钮高 52px，卡片留白也宽松一些。"
        ]
      }
    },
    {
      "build": "2026-10-28.2",
      "version": "V3.1",
      "date": "2026-10-28",
      "channel": "release",
      "title": {
        "en": "Nova V3.1 — the importer reads a real school sheet",
        "zh": "新星 V3.1 —— 导入器认得真实课表纸了"
      },
      "notes": {
        "en": [
          "Rows are now anchored on the TIME column instead of the period number. In a real sheet the number shares a baseline with the second line of the cell, so it sits near the BOTTOM of its own cell — a band centred on it cut off the teacher and room lines, which is why most cells came back empty or half parsed.",
          "The first row no longer swallows the header: its band is bounded by the row gap rather than the top of the text, so Monday stops inheriting the weekday row and the student name.",
          "One lesson arriving as two rows is merged back. A cell whose subject wraps (“美术限选 (限 1)” then “Arts (限 1)”) used to split on the room, leaving half a lesson with no teacher. Same day, same period, one side missing a teacher or room ⇒ merge.",
          "Where a slot still holds two courses, the Chinese-named row is put first, because that is the school’s primary name and the importer keeps the first row per slot.",
          "Measured on the actual PDF: 37 lessons extracted, every single one with a teacher and a room, Tuesday exactly 7 periods, “Kaili Madison Mc Grew” and “中兴楼 404” intact. Before this build it recognised under 20%."
        ],
        "zh": [
          "行现在以「时间列」为锚点，而不是节次数字。真实课表里数字和第二行科目共用基线，所以它位于自己格子的**底部**——以它为中心的区段会切掉老师和教室那两行，这就是大多数格子解析为空或残缺的原因。",
          "第一行不再吞掉表头：它的上边界按行间距收，而不是取文字最顶端，于是周一不再把星期表头和学生姓名算进去。",
          "同一节课被拆成两行时会合并回去。科目换行的格子（「美术限选 (限 1)」+「Arts (限 1)」）原本会在教室处被切断，一半课没有老师。同一天、同一节、其中一边缺老师或教室 ⇒ 合并。",
          "一格仍有两门课时，把中文名的行排在前面——那是学校的主名称，而导入只保留每格第一行。",
          "用真实 PDF 实测：解析出 37 节课，**每一节都有老师和教室**，周二正好 7 节，「Kaili Madison Mc Grew」和「中兴楼 404」完整保留。上一版连 20% 都识别不到。"
        ]
      }
    },
    {
      "build": "2026-10-28.1",
      "version": "V3.0",
      "date": "2026-10-28",
      "channel": "release",
      "title": {
        "en": "Nova V3.0 — the real timetable, and 课时 that can only end in .0 or .5",
        "zh": "新星 V3.0 —— 真实课表时间，课时只会是 .0 或 .5"
      },
      "notes": {
        "en": [
          "The default timetable is now the school’s actual one, read from the PDF: 1 08:30–09:30, 2 09:40–10:20, 3 10:30–11:10, 4 11:20–12:05, 5 13:15–14:10, 6 14:20–15:00, 7 15:10–15:50. Existing installs are moved over once, and only if their periods still match the old factory default.",
          "课时 is now a property of the period, not a division of the clock. Periods 1 and 5 are the long blocks and are worth 1.5; every other period is worth 1.0. That is the rule, so the chart can only ever print .0 or .5 — the 5.4s and 5.1s were coming from dividing real minutes by 40, which no timetable produces.",
          "Verified against the real periods: five normal lessons read 5.0, four lessons with one long block read 4.5, total 9.5. Nothing else is possible now.",
          "Periods carried by old data or by an import fall back to the clock rounded to the nearest half, so a period without a credit still counts sensibly."
        ],
        "zh": [
          "默认课表时间已改成学校的真实时间，直接从 PDF 读出：1 08:30–09:30、2 09:40–10:20、3 10:30–11:10、4 11:20–12:05、5 13:15–14:10、6 14:20–15:00、7 15:10–15:50。已有数据会迁移一次，且只在节次仍等于旧出厂默认时才迁移。",
          "课时现在是「节次」的属性，不是拿时钟去除。第 1 节和第 5 节是长课，算 1.5；其余每节算 1.0。规则就是这样，所以图表只可能显示 .0 或 .5——之前的 5.4、5.1 是拿真实分钟除以 40 得来的，任何课表都算不出这种数。",
          "用真实节次验证：5 节普通课 = 5.0，4 节里含一节长课 = 4.5，合计 9.5。现在不可能出现别的结果。",
          "旧数据或导入来的节次如果没有 credits，会退回按时钟计算并四舍五入到 0.5，仍然合理。"
        ]
      }
    },
    {
      "build": "2026-10-27.5",
      "version": "V2.9",
      "date": "2026-10-27",
      "channel": "release",
      "title": {
        "en": "Nova V2.9 — 课时 you can check against the timetable",
        "zh": "新星 V2.9 —— 课时终于能对着课表核对"
      },
      "notes": {
        "en": [
          "The 课时 totals were inflated by the lessons themselves. The length of a lesson was taken from the times printed on the lesson (which come from the PDF), not from the period it sits in — so four lessons could add up to 5.4 课时. The period is the source of truth now: it is what the timetable on screen shows.",
          "Proof on a clean timetable: five 45-minute lessons read 5.6 课时, four read 4.5, total 10.1. Before the fix the same rows could produce anything.",
          "Added a Total row under the chart, so the per-subject numbers can be added up and checked rather than taken on trust.",
          "Sorting follows 课时, then lesson count, then name — so a subject with more lessons now ranks above one with fewer, which it could not do while the totals were wrong."
        ],
        "zh": [
          "课时总量被「课本身」放大了。一节课的长度取自课程行上打印的时间（那是从 PDF 来的），而不是它所在的节次——所以 4 节课能算出 5.4 课时。现在以节次为准：那才是屏幕上这张课表显示的东西。",
          "在一份干净的课表上验证：5 节 45 分钟 = 5.6 课时，4 节 = 4.5，合计 10.1。修之前同样的行可以算出任何数字。",
          "图表下方加了「合计」行，每个科目的数字可以相加核对，而不是只能相信。",
          "排序按课时、再按节数、最后按名称——节数多的科目现在会排在节数少的前面，而这在总量算错时是做不到的。"
        ]
      }
    },
    {
      "build": "2026-10-27.4",
      "version": "V2.8",
      "date": "2026-10-27",
      "channel": "release",
      "title": {
        "en": "Nova V2.8 — 课时 that add up, and recognition measured from the text",
        "zh": "新星 V2.8 —— 算得对的课时，按文字区域识别"
      },
      "notes": {
        "en": [
          "课时 is back, and it is correct. 1 课时 = 40 minutes. The chart now counts only the week you are in (A or B) instead of adding every row and halving the total — that halving is why the numbers could never be reconciled with the timetable on screen. Seven 45-minute lessons now read 7.9 课时.",
          "PDF recognition measures the TEXT REGION, not the page. Every threshold used to be a fraction of the page size, so a grid sitting in the middle of an A4 sheet failed every test. The parser now computes the bounding box of the text and works entirely inside it — which is what makes it fit a real school timetable sheet.",
          "Header search is narrower relative to the text (top 30%), the period gutter and time gutter are relative to the text box, and row bands end at the bottom of the text rather than at the paper edge.",
          "The first day column no longer swallows the period gutter, so “1” and “08:00–08:40” stop leaking into Monday’s first cell.",
          "Paste is now a first-class way in: paste one lesson per line (“Mon 1 Maths | Mr Chen | B12”) or copy the grid straight out of Excel, tab separated. It does not depend on how the PDF was generated.",
          "Titles anchor the teacher name, so “Chemistry Dr Whitfield” gives subject Chemistry and teacher Dr Whitfield."
        ],
        "zh": [
          "课时回来了，而且算对了。1 课时 = 40 分钟。图表现在只统计你当前所在的周（A 或 B），不再把所有行加起来再除以二——那个除二就是数字永远对不上的原因。7 节 45 分钟的课现在显示 7.9 课时。",
          "PDF 识别改为按「文字实际占据的区域」测量，而不是整张纸。所有阈值原本都是页面尺寸的比例，所以当课表只占 A4 中间一块时，每一项判断都会失败。现在先算出文字的包围盒，所有几何判断都在盒内进行——这才是适配真实学校课表纸的关键。",
          "表头搜索范围改为文字区域的顶部 30%；节次栏与时间栏也按文字盒计算；行区段结束于文字底部而不是纸张边缘。",
          "第一个星期列不再吞掉左侧的节次栏，所以「1」和「08:00–08:40」不会再混进周一第一格。",
          "粘贴成为一等公民：每行一节课（「周一 1 数学 | 陈老师 | B12」），或直接从 Excel 复制整张表（Tab 分隔）。不依赖 PDF 是怎么生成的。",
          "称谓现在作为老师名字的锚点，「Chemistry Dr Whitfield」会得到科目 Chemistry、老师 Dr Whitfield。"
        ]
      }
    },
    {
      "build": "2026-10-27.3",
      "version": "V2.7",
      "date": "2026-10-27",
      "channel": "release",
      "title": {
        "en": "Nova V2.7 — real hours, and a grid you can actually import from",
        "zh": "新星 V2.7 —— 真实小时数，表格真的能导入了"
      },
      "notes": {
        "en": [
          "Fixed the impossible hours. The weekly chart divided total minutes by 40 — the length of one 课时 — and then labelled the result “hours”, so seven 45-minute lessons printed as “7.1 hours”. It now divides by 60, so that row reads 5.3 hours.",
          "Fixed “I can’t import my PDF”. Parsed rows arrived unconfirmed, and the grid has no per-row tick box, so the Import button refused everything with “Tick OK on every row” — a dead end. A filled cell now counts as confirmed, and empty cells no longer block the import.",
          "The chart footnote now describes real clock time instead of 课时."
        ],
        "zh": [
          "修好了不可能的小时数。每周课时图把总分钟数除以 40（一节课时的长度），却把结果标成「小时」，于是 7 节 45 分钟的课显示成「7.1 hours」。现在除以 60，那一行会显示 5.3 小时。",
          "修好了「PDF 导入不了」。解析出来的行都是「未确认」状态，而表格视图没有逐行勾选框，于是导入按钮一直拒绝，提示「请为每一行勾选确认」——死循环。现在填了科目的格子就算确认，空白格也不会再阻塞导入。",
          "图表下方的说明改为描述真实时长，不再讲「课时」。"
        ]
      }
    },
    {
      "build": "2026-10-27.2",
      "version": "V2.6",
      "date": "2026-10-27",
      "channel": "release",
      "title": {
        "en": "Nova V2.6 — the importer stops giving up",
        "zh": "新星 V2.6 —— 导入器不再轻易放弃"
      },
      "notes": {
        "en": [
          "The importer was throwing away whole pages. If it could not find at least three weekday labels in the top 28% of the page, it returned nothing at all — which is why an unfamiliar timetable produced “almost nothing recognised”. It now searches the top 45%, accepts longer labels like “MON 8:00”, and if it still finds no header it splits the body into five columns and calls them Monday to Friday, which you can correct in the grid in a click.",
          "Same for the period column: if the period numbers are not in the left gutter, rows are grouped by baseline instead of leaving every cell outside its band.",
          "Room codes with two digits now count as rooms. C04 and B12 never matched before (the pattern demanded three digits) and were being filed as “notes”. Named rooms (Lab 204, Hall 3, 教室) are recognised too.",
          "“Chemistry Dr Whitfield” written on one line used to be captured whole as the teacher, leaving the room line as the subject. The title is now split out wherever it sits, so the subject, the teacher and the room all land in the right field.",
          "Added a parser test with three synthetic layouts — with a header, without a header, and with long labels — asserting the subject, teacher and room of every lesson."
        ],
        "zh": [
          "导入器会把整页丢掉。如果在页面顶部 28% 内找不到至少三个星期标签，它就什么都不返回——这就是不熟悉的排版「几乎什么都识别不出来」的原因。现在搜索顶部 45%，接受「MON 8:00」这种更长的标签；如果仍然找不到表头，就把正文切成五列当作周一到周五，你在表格里点一下就能改。",
          "节次列同理：如果节次数字不在左侧栏，就按基线聚类成行，而不是让所有格子都落在区段之外。",
          "两位数的教室编号现在算教室。C04、B12 之前匹配不上（规则要求三位以上），被塞进了「备注」。Lab 204、Hall 3、教室 这类命名房间也能识别。",
          "「Chemistry Dr Whitfield」写在一行时，以前整行被当成老师，结果把教室那行当成了科目。现在无论称谓在哪个位置都会拆开，科目、老师、教室各归其位。",
          "新增解析测试：三种合成排版——有表头、无表头、长标签——逐条断言每节课的科目、老师、教室。"
        ]
      }
    },
    {
      "build": "2026-10-27.1",
      "version": "V2.5",
      "date": "2026-10-27",
      "channel": "release",
      "title": {
        "en": "Nova V2.5 — the timetable importer is a timetable now",
        "zh": "新星 V2.5 —— 课表导入就是一张课表"
      },
      "notes": {
        "en": [
          "The importer is a grid, not a row list. Periods run down, days run across, and every cell is edited in place: type the subject (it autocompletes from your existing courses and anything the PDF found), and teacher and room open right under it. No more “Day = Tuesday, Period = 3” translation. The old list view is still there under List for awkward cases.",
          "A week selector sits in the toolbar and decides which week the grid is editing (every week / odd A / even B), so two alternating courses live in the same cell position instead of being scattered across rows.",
          "PDF teacher detection widened. It used to accept only 2–4 Chinese characters or “Capitalised Capitalised”, so “Mr Chen”, “DR KAILI MADISON”, “J. Smith” and “陈老师” were all dropped — and a dropped line was simply lost. It now understands titles, all-caps names, initials and Chinese titles, and splits “Maths Mr Chen” written on one line.",
          "Nothing is thrown away any more: lines the parser cannot classify are kept in the lesson note and shown to you, instead of being silently discarded.",
          "Grid is horizontally scrollable with a sticky header, and collapses cleanly on phones and iPad."
        ],
        "zh": [
          "导入界面现在是一张表格，不是一串行。节次竖排、星期横排，每个格子直接编辑：输入科目（会从你已有的课程和 PDF 里扫到的名称自动补全），老师和教室就在下面展开。不用再翻译「星期=周二，节次=3」了。原来的列表视图仍在「列表」按钮里，留给特殊情况。",
          "工具栏多了一个周次选择器，决定表格正在编辑哪一周（每周 / 单周 A / 双周 B），这样两门交替的课落在同一格里，而不是散落在不同的行。",
          "PDF 老师识别放宽了。以前只认 2–4 个汉字或「首字母大写 首字母大写」，所以 “Mr Chen”“DR KAILI MADISON”“J. Smith”“陈老师” 全被丢掉——而被丢掉的行就直接消失了。现在支持称谓、全大写、缩写和中文称谓，还能把写在一行的 “Maths Mr Chen” 拆开。",
          "不再丢弃任何内容：解析器无法归类的行会保留在课程备注里显示给你，而不是被悄悄扔掉。",
          "表格可横向滚动、表头吸顶，在手机和 iPad 上都能正常收缩。"
        ]
      }
    },
    {
      "build": "2026-10-26.1",
      "version": "V2.4",
      "date": "2026-10-26",
      "channel": "release",
      "title": {
        "en": "Nova V2.4 — dialogs back where they belong",
        "zh": "新星 V2.4 —— 弹窗回到该在的位置"
      },
      "notes": {
        "en": [
          "Every dialog opened far down the page, needing a long scroll to reach it. Cause: the glass bevel rule set position:relative on .dlg to give its ::before a positioned ancestor — but .dlg is position:fixed with top:50% left:50%, so overriding it dropped the dialog into the document flow at 50% of the page height. Only .card gets that rule now; a fixed element is already a positioned ancestor, so the bevel still works.",
          "Week filter hardened further: the comparison is case-insensitive (imported timetables can carry “a” where the app writes “A”), and an “all” row is dropped whenever an explicit A/B row occupies the same slot — that was the second way a day could still show two lessons."
        ],
        "zh": [
          "所有弹窗都弹在页面很下面，要滚很久才能看到。原因：玻璃斜面规则为了给 ::before 一个定位祖先，给 .dlg 设了 position:relative —— 但 .dlg 是 position:fixed 且 top:50% left:50%，覆盖后弹窗掉进文档流，跑到页面一半高度处。现在这条规则只作用于 .card；fixed 元素本身就是定位祖先，斜面照常工作。",
          "周次过滤再加固：比较改为大小写不敏感（导入的课表可能写小写 a），并且当同一格已有明确的 A/B 行时，会丢弃 “all” 行——这是同一天仍可能显示两节课的第二种原因。"
        ]
      }
    },
    {
      "build": "2026-10-25.9",
      "version": "V2.3",
      "date": "2026-10-26",
      "channel": "release",
      "title": {
        "en": "Nova V2.3 — one week at a time, and tomorrow on the homework page",
        "zh": "新星 V2.3 —— 一次只看一周，作业页加上明天的课"
      },
      "notes": {
        "en": [
          "Fixed the week-A-and-B bug. The week type was only calculated when the A/B rotation setting was on; with it off the filter short-circuited and a timetable holding A and B rows showed BOTH on the same day — which is what “From today’s classes” was reading. The week type is now worked out whenever any A/B row exists, so a day only ever shows its own week. Verified: 26 Oct returns the A lesson only, 2 Nov returns the B lesson only.",
          "New “Tomorrow’s classes” strip on the homework page: a horizontally scrolling row of tomorrow’s lessons, each one a button that opens a new task already bound to that subject and dated tomorrow.",
          "Every dialog is centred on every platform now. They used to drop to a bottom sheet on touch layouts, which is why “new task” opened in the wrong place. Height is capped on small screens and the body scrolls inside.",
          "The phone header is nearly opaque so the row beneath it no longer ghosts through the glass."
        ],
        "zh": [
          "修好了「A 周和 B 周同时出现」。周次原本只在 A/B 轮换开关打开时才计算，关着时过滤条件短路，一份含 A、B 行的课表会在同一天把两周都显示出来——「来自今天的课」读到的就是这个。现在只要存在 A/B 行就会计算周次，一天只显示它自己那一周。实测：10 月 26 日只返回 A 周那节课，11 月 2 日只返回 B 周那节。",
          "作业页新增「明天的课」横条：一排可横向滚动的明日课程，每个都是按钮，点一下直接新建已绑定该科目、日期为明天的作业。",
          "所有弹窗现在在每个平台都居中。以前触屏布局会降级成底部抽屉，这就是「新建任务」弹在错误位置的原因。小屏上限制了高度，内容在内部滚动。",
          "手机顶栏改为近乎不透明，下面那一行不再透过玻璃显影。"
        ]
      }
    },
    {
      "build": "2026-10-25.8",
      "version": "V2.2",
      "date": "2026-10-25",
      "channel": "release",
      "title": {
        "en": "Nova V2.2 — the phone header sits still",
        "zh": "新星 V2.2 —— 手机顶栏不再漏字"
      },
      "notes": {
        "en": [
          "The phone top bar floated 8px below the screen edge, and the Month / Week / Agenda row scrolled through that gap with its letters sliced in half — which is what made the rounded corner look broken. On a phone the bar now docks to the top edge and rounds on the bottom only. PC and iPad keep the fully floating bar.",
          "Nothing else changed: the bottom bar, the scroll clearance and the update flow from V2.1 are untouched."
        ],
        "zh": [
          "手机顶栏原本悬浮在离屏幕边缘 8px 的位置，而「月 / 周 / 日程」那一行会从这条缝里滚过，字母被切掉一半——圆角看起来坏掉就是这个原因。现在手机上顶栏贴住顶部，只圆下面两个角。PC 和 iPad 仍然是完整悬浮的。",
          "其他没动：V2.1 的底栏、滚动留白、更新流程都保持不变。"
        ]
      }
    },
    {
      "build": "2026-10-25.7",
      "version": "V2.1",
      "date": "2026-10-25",
      "channel": "release",
      "title": {
        "en": "Nova V2.1 — the floating shell actually floats",
        "zh": "新星 V2.1 —— 悬浮外壳真的悬浮了"
      },
      "notes": {
        "en": [
          "The bars were inset visually but the layout still reserved only the bar height, so every page started 14px too high and the top bar sat on its own content. The inset is now part of the grid, and a scroll test confirms 0px overlap on desktop, iPad and phone.",
          "The bottom bar no longer covers the last card: at the end of the scroll the final card now clears the floating tab bar by 68px on a phone.",
          "Found why the bars disappeared on the phone: the new glass recipe set position:relative on every pane, which overrode position:fixed on the tab bar and position:sticky on the top bar. Removed.",
          "Updates finally wait for you. The service worker was serving the document network-first, so every launch silently replaced the running app and the prompt could only arrive afterwards. The installed shell is now cache-first and changes only when you tap Update now."
        ],
        "zh": [
          "两条栏在视觉上内缩了，但布局仍然只预留了栏本身的高度，所以每个页面都向上错了 14px，顶栏压在自己的内容上。现在内缩计入网格，滚动测试确认桌面、iPad、手机三端重叠均为 0px。",
          "底栏不再盖住最后一张卡片：滚到底时，最后一张卡片在手机上距离悬浮标签栏还有 68px。",
          "找到手机端「两条栏消失」的原因：新的玻璃配方给每个面板设了 position:relative，覆盖了标签栏的 fixed 和顶栏的 sticky。已移除。",
          "更新终于会等你。Service Worker 之前对文档用 network-first，所以每次启动都在悄悄替换正在运行的应用，提示只能事后出现。现在已安装的外壳走 cache-first，只有你点「立即更新」才会变。"
        ]
      }
    },
    {
      "build": "2026-10-25.6",
      "version": "V2.0",
      "date": "2026-10-25",
      "channel": "release",
      "title": {
        "en": "Nova V2.0 “Prism” — liquid glass, rebuilt from the optics up",
        "zh": "新星 V2.0「棱镜」—— 从光学原理重建的液态玻璃"
      },
      "notes": {
        "en": [
          "V2 is called Prism. It is the same planner underneath, with the shell rebuilt around liquid glass.",
          "Liquid glass, done properly. I studied the WebGL reference (liquid-glass.ybouane.com) and rebuilt its optical model in CSS: a specular top edge, a fresnel ring just inside the border, a warm-over-cool chromatic fringe on the rim, a 1px bevel that catches light top-left and falls away bottom-right, and a fill that thickens toward the top like light pooling in glass. One token block drives every pane, so the sidebar, top bar, tab bar, cards and dialogs all refract the same way. I did not ship the WebGL library itself: it needs every glass element to be a direct child of its own positioned root, injects a canvas per element, and opens one WebGL context each — browsers cap those at about sixteen, and this screen has forty cards that scroll.",
          "The colours are fixed. The old glass theme made the surface colour itself 46% white, so every chip, tile, divider and input inside a card inherited that transparency and the whole screen turned to grey mud. That was the real reason liquid glass looked bad. Glass now belongs to the container only: panes are translucent, and everything drawn on them is a solid tint of the surface with a whisper of accent. Accent is used for meaning, never as a wash.",
          "Two new covers, and the two weakest are gone. “Holo” turns two conic gradients against each other for an oil-on-water sheet; “Ember” burns a warm core through a dark field. Reef and nebula were the second- and third-to-last and have been removed. Every cover is still mixed from your two accent colours, so changing the scheme repaints the artwork with it.",
          "The AI study helper is gone, along with the summariser beside it. Neither ever worked, and a tool that cannot do its job is worse than no tool. The AI group is gone from Tools.",
          "Under the hood: the update dialog, the timetable column fixes and the sync repair from the last few days are all in this build."
        ],
        "zh": [
          "V2 叫「棱镜」。底子还是同一个计划器，外壳围绕液态玻璃重建。",
          "液态玻璃这次是真做了。我研究了那个 WebGL 参考实现（liquid-glass.ybouane.com），把它的光学模型用 CSS 重建出来：顶部镜面高光、边框内侧的菲涅尔环、上暖下冷的色散边缘、一道左上受光右下衰减的 1px 斜面，以及像光在玻璃里聚集一样向上加厚的填充。所有面板共用一套 token，所以侧栏、顶栏、标签栏、卡片和弹窗的折射方式完全一致。我没有直接引入那个 WebGL 库：它要求每个玻璃元素都是独立定位根节点的直接子元素、每个元素注入一个 canvas、每个实例开一个 WebGL 上下文——浏览器上限大约十六个，而这个界面有四十张会滚动的卡片。",
          "颜色修好了。旧的玻璃主题把 surface 本身设成 46% 白，于是卡片里的每个 chip、磁贴、分隔线和输入框都继承了那层透明，整屏变成灰泥——这才是液态玻璃难看的真正原因。现在玻璃只属于容器：面板半透明，画在面板上的东西是实色的 surface 加一点点 accent。强调色只用来表达含义，不再当底色。",
          "新增两张封面，最弱的两张删掉了。「全息」让两个锥形渐变反向旋转，像水面上的油膜；「余烬」在暗场里烧出一团暖核。reef 和 nebula 就是倒数第二和倒数第三张，已移除。所有封面仍然由你的两个强调色混合而成，换配色时画面会跟着换。",
          "AI 学习助手删掉了，旁边那个摘要工具一起删了。两个都从来没真正能用，一个做不到自己该做的事的工具，比没有更糟。工具页里的 AI 分组也一并去掉。",
          "底层：更新确认弹窗、课表列宽修复、同步补传，这些天的改动都在这个版本里。"
        ]
      }
    },
    {
      "build": "2026-10-25.5",
      "version": "V1.7.5",
      "date": "2026-10-25",
      "channel": "release",
      "title": {
        "en": "Nova V1.7.5 — updates ask first, and hours are hours",
        "zh": "新星 V1.7.5 —— 更新先问你，小时就是小时"
      },
      "notes": {
        "en": [
          "When a new build is found on start-up, the app now opens a real dialog with two answers: “Update now” or “Later”. It replaces the thin bar at the bottom, which was easy to miss. “Later” snoozes it so the next launch does not nag; nothing installs until you choose.",
          "If a dialog is already open when the check finishes, the notice stays as the bar instead of stacking on top — a modal over a half-filled form is how a “save” gets lost.",
          "The start-up check always runs now (it was skipped entirely when “check automatically” was off), so every device is asked.",
          "Fixed the impossible “1.1 periods”. That number is HOURS per week, not a count of periods — the label was wrong. It reads “1 lesson · 1.1 hours” (中文：1 节 · 1.1 小时). A period count can only be a whole number, which is why 7.1 looked broken."
        ],
        "zh": [
          "启动时发现新版本，现在会弹出一个真正的弹窗，两个明确选项：「立即更新」或「稍后」。它取代了底部那条细窄的提示条——那条很容易被忽略。「稍后」会记住你的选择，下次启动不再打扰；你不选就什么都不装。",
          "如果检查完成时已经有别的弹窗开着，提示会退回成底部条，而不是叠一个模态在上面——盖在填了一半的表单上，正是「保存丢失」的典型原因。",
          "启动检查现在总会执行（以前关掉「自动检查」就完全不检查），所以每台设备都会被问到。",
          "修好了那个不可能的「1.1 periods」。那个数字是**每周小时数**，不是节数——标签写错了。现在显示为「1 lesson · 1.1 hours」（中文：1 节 · 1.1 小时）。节数只可能是整数，所以 7.1 看起来才像坏了。"
        ]
      }
    },
    {
      "build": "2026-10-25.4",
      "version": "V1.7.4",
      "date": "2026-10-25",
      "channel": "release",
      "title": {
        "en": "Nova V1.7.4 — floating glass is the default, and the timetable reads clean",
        "zh": "新星 V1.7.4 —— 默认悬浮玻璃，课表不再截字"
      },
      "notes": {
        "en": [
          "Floating glass is now the actual default. The floating, translucent shell existed as a style, but the app shipped on “paper + classic”: a square white strip across the top and a tab bar welded to the bottom edge. You never saw the design that was intended. Existing devices are moved over once, and only if their appearance still matches the old default — a look you chose yourself is left alone.",
          "Fixed the artefact that came with it: the floating top bar kept a 16px radius on all four corners while sticking at y=0, so its top corners were sliced off against the screen edge. It now holds an 8px gap when stuck.",
          "Timetable: subject names in “Weekly periods” were capped at 150px and ellipsised (“Advanced Mathemati…”). The column is wider and names may take two lines.",
          "Timetable: the lesson count was clipped to “1 lessor” by a fixed 24px column — it now sizes to its content and reads “1 lesson · 1.1 periods”."
        ],
        "zh": [
          "悬浮玻璃现在是真正的默认外观。这套悬浮、半透明的外壳一直都存在，但应用出厂用的是「纸面 + 经典」：顶部一条方形白条，底部标签栏死死贴在屏幕边缘。你从来没看到过本来想要的那个设计。已有设备会一次性迁移过来，而且只在它的外观仍等于旧默认时才迁移——你自己挑过的样式不动。",
          "修好了随之而来的那个瑕疵：悬浮顶栏四角都是 16px 圆角，却固定吸附在 y=0，于是上面两个圆角被屏幕边缘切掉。现在吸顶时保留 8px 间距。",
          "课表：「每周课时」里的科目名原本被限制在 150px 并省略（「Advanced Mathemati…」）。列变宽了，并且允许显示两行。",
          "课表：课时数被固定 24px 的列挤成「1 lessor」——现在按内容自适应，显示为「1 lesson · 1.1 periods」。"
        ]
      }
    },
    {
      "build": "2026-10-25.3",
      "version": "V1.7.3",
      "date": "2026-10-25",
      "channel": "release",
      "title": {
        "en": "Nova V1.7.3 — periods and lessons always reach the other device",
        "zh": "新星 V1.7.3 —— 节次和课程一定会同步过去"
      },
      "notes": {
        "en": [
          "Found why periods could stay on one device forever. Rows that existed BEFORE a device was paired were never marked as changed. When that device then joined a room that already had data, it only uploaded its *changed* rows — so its periods and lessons were never sent, and the other device never saw them. It looked exactly like “periods never sync”.",
          "Pairing now uploads the device’s complete data set, and an already-paired device reconciles once per session. Both directions converge no matter which device paired first.",
          "Verified with a real two-browser test: a period that existed before pairing now arrives on the other device, and an edit still propagates normally."
        ],
        "zh": [
          "找到节次为什么可能永远留在一台设备上了。在**配对之前**就存在的行，从来没有被标记为“已改动”。当这台设备加入一个**已有数据**的房间时，它只上传“改动过”的行——于是它的节次和课程从来没被发出去，另一台也就永远看不到。看起来就是「节次从不同步」。",
          "现在配对时会把这台设备的**全部数据**上传一次；已配对的设备每个会话也会做一次完整对账。不管哪台先配对，两边都会收敛。",
          "用真实双浏览器验证过：配对前就存在的节次现在能到达另一台设备，修改也照常传播。"
        ]
      }
    },
    {
      "build": "2026-10-25.2",
      "version": "V1.7.2",
      "date": "2026-10-25",
      "channel": "release",
      "title": {
        "en": "Nova V1.7.2 — “due today” means today",
        "zh": "新星 V1.7.2 —— 「今天截止」就是今天"
      },
      "notes": {
        "en": [
          "The reminder toast was counting everything inside the lead window (today plus the next day by default) and then labelling the whole pile “due today”. Two tasks due tomorrow were announced as due today. Each bucket now counts its own day.",
          "Today and tomorrow are shown together in one line — “2 due today · 2 due tomorrow” — and the wording follows the dictionary, so a single task reads “1 task due today” and Chinese keeps its own word order."
        ],
        "zh": [
          "提醒提示原本把「提前提醒范围」内的所有作业都算进去（默认是今天加明天），然后统一标成「今天截止」。两件明天到期的作业被说成今天到期。现在每一档只统计自己那一天。",
          "今天和明天现在会同时显示在一行——「2 今天截止 · 2 明天截止」；措辞交给词典处理，所以单条会写成「1 项作业今天截止」，中文语序也正确。"
        ]
      }
    },
    {
      "build": "2026-10-25.1",
      "version": "V1.7.1",
      "date": "2026-10-25",
      "channel": "release",
      "title": {
        "en": "Nova V1.7.1 — the tick, and updates on every device",
        "zh": "新星 V1.7.1 —— 对勾修好了，每台设备都能看到更新"
      },
      "notes": {
        "en": [
          "Fixed the green tick on the update screen for real this time. The rule that sized the app mark (.upd__orb svg) never matched the mark — the mark is text — so the only <svg> it hit was the 12px checkmark inside the badge, which it stretched to 46px. That is why it drew as a white diagonal slashing across the green dot. The size is now scoped to the badge.",
          "Updates are now offered on every device. The automatic check was being skipped entirely when “check for new versions automatically” was off, so those devices were never told a build existed and stayed on old code indefinitely — which also makes them look like sync is broken, because they are running months-old sync logic. The check always runs now; nothing installs without a click.",
          "Date and time fields no longer clip their calendar glyph in half.",
          "Added real test coverage for timetable sync (it had none): a period and a lesson created on one device, then edited, both arrive on the other; and the launch-time duplicate repair is asserted to delete nothing from a valid timetable."
        ],
        "zh": [
          "这次真正修好了更新页面上那个绿色对勾。原本用来控制图标尺寸的规则（.upd__orb svg）根本没匹配到图标——图标是文字——它唯一命中的是徽章里 12px 的对勾，把它拉到了 46px。所以它画成一条白色斜线划过绿色圆点。现在尺寸只作用于徽章。",
          "每台设备现在都会收到更新提示。以前只要关掉「自动检查新版本」，连检查都不做，那些设备就永远不知道有新版本、一直停在旧代码上——这也会让同步看起来是坏的，因为它跑的是几个月前的同步逻辑。现在检查总会执行，但你不点就不会安装。",
          "日期和时间输入框不再把日历图标切掉一半。",
          "给课表同步补上了真正的测试覆盖（之前完全没有）：在一台设备上新建节次和课程、再修改，另一台都能收到；并断言启动时的重复清理不会从一份正常的课表里删掉任何东西。"
        ]
      }
    },
    {
      "build": "2026-10-24.1",
      "version": "V1.7",
      "date": "2026-10-24",
      "channel": "release",
      "title": {
        "en": "Nova V1.7 — forms that use the whole dialog, and updates you approve",
        "zh": "新星 V1.7 —— 表单铺满整张弹窗，更新由你决定"
      },
      "notes": {
        "en": [
          "Fixed the empty half in every form dialog. A row of two fields (Subject / Due time, Assigned / Due) was being placed as a single cell inside the dialog’s own two-column grid, so each field collapsed to about a quarter of the width and the right half sat blank. Rows now span the full dialog.",
          "The “Set the deadline to the next lesson automatically” note was nested inside the narrow Due-time column, so it wrapped into a tall sliver beside 250px of empty space. It is now a full-width bar under the row, where it belongs.",
          "Priority was printing “Urgent + I…” because five options cannot fit 510px at the old size. The label is shortened to “Urgent + Imp” and that control uses tighter spacing, so all five read in full.",
          "On phones, four- and five-way segmented controls were ellipsising their labels (“Midterm / Final” lost 19px). They now wrap to a second row instead of truncating.",
          "The update ring drew a single detached arc floating above the app mark — it had only two of its four borders coloured. It is a full faint ring with one bright head now, which reads as a progress ring.",
          "Updates no longer install themselves. The service worker used to activate a new build the moment it finished downloading, mid-session, without asking. It now waits, and the app offers “Update now” or “Later” — nothing changes until you choose. Your data is untouched either way."
        ],
        "zh": [
          "修好了所有表单弹窗里空掉的右半边。「科目 / 截止时间」「布置 / 截止」这样的两列一行，被当成弹窗自身两列网格里的一个格子，于是每个输入框只剩四分之一宽，右边整片空白。现在一行会占满整个弹窗宽度。",
          "「自动设为下一次上课时间」原本嵌在很窄的「截止时间」列里，被挤成一条又高又窄的卡片，旁边空出 250px。现在它是那一行下方的一条通栏，本来就该这样。",
          "优先级原本显示成「Urgent + I…」——五个选项在 510px 里放不下。标签缩短为「Urgent + Imp」，并收紧了间距，现在五个都能完整显示。",
          "手机上四、五段的切换控件原本会把标签截断（「Midterm / Final」被切掉 19px）。现在改为换行到第二行，不再截断。",
          "更新动画的圆环原本只画了上下两条边，看起来像一条脱离图标的弧线。现在是完整的浅色圆环加一段高亮，读起来才是进度环。",
          "更新不再自己装上了。以前 Service Worker 一装完就立刻接管，会在你用到一半时把应用换掉，也不问你。现在它会等待，应用给出「立即更新 / 稍后」，你不点就什么都不变。两种情况下你的数据都不会动。"
        ]
      }
    },
    {
      "build": "2026-10-22.7",
      "version": "V1.6.2",
      "date": "2026-10-22",
      "channel": "release",
      "title": {
        "en": "Nova V1.6.2 — calendar layout restored",
        "zh": "新星 V1.6.2 —— 日历布局还原"
      },
      "notes": {
        "en": [
          "Reverted the previous attempt: the calendar keeps its original width, homework stays on one line, and the type size is unchanged.",
          "The only change left is on iPad, and it is inside the cell: the padding that was eating a third of each column now goes to the title instead, so about 13% more of every homework name is visible without moving anything else."
        ],
        "zh": [
          "撤回了上一次的做法：日历保持原本的宽度，作业仍然单行显示，字号也没有改动。",
          "唯一保留的改动在 iPad 上，而且发生在格子内部：原本占掉每列三分之一的内边距，现在让给了标题，所以在其他任何东西都不动的前提下，每条作业能多显示约 13%。"
        ]
      }
    },
    {
      "build": "2026-10-22.6",
      "version": "V1.6.1",
      "date": "2026-10-22",
      "channel": "release",
      "title": {
        "en": "Nova V1.6.1 — homework fits on the iPad calendar",
        "zh": "新星 V1.6.1 —— iPad 日历里的作业不再被截断"
      },
      "notes": {
        "en": [
          "On iPad the month grid now shows homework in full. Each cell was one line wide, so a title was cut after about ten characters and looked like it had failed to load; titles now wrap to two lines.",
          "In iPad portrait the calendar had been dropping to its dots-only compact mode — the one built for a 47px phone column — even though an iPad cell is 108px wide. Compact mode now depends on the cell actually being narrow, so titles appear on iPad at all.",
          "The day panel beside the calendar gives up 28px on iPad, which widens each of the seven columns, and the extra room goes straight into the titles."
        ],
        "zh": [
          "iPad 上，月历现在能完整显示作业。以前每个格子只放得下一行，标题到十个字左右就被截断，看起来像没加载出来；现在标题会换行到两行。",
          "iPad 竖屏时，日历原本会退化成「只显示圆点」的紧凑模式——那是为手机上 47px 宽的格子做的——可 iPad 的格子有 108px 宽。现在紧凑模式只在格子确实很窄时才启用，所以 iPad 上终于能看到标题了。",
          "日历旁边的当日面板在 iPad 上让出 28px，七列每列都变宽一些，多出来的宽度直接用在了标题上。"
        ]
      }
    },
    {
      "build": "2026-10-22.5",
      "version": "V1.6",
      "date": "2026-10-22",
      "channel": "release",
      "title": {
        "en": "Nova V1.6 — native-feeling on iPad",
        "zh": "新星 V1.6 —— iPad 原生体验"
      },
      "notes": {
        "en": [
          "S-Planner now installs on iPad (and iPhone) as a real app: open it in Safari, tap Share, then “Add to Home Screen”. It launches full screen from your Home Screen with its own icon, works offline, and — unlike a Safari tab — is not cleared after a week of not being opened. Settings > About shows the exact steps while you are still in Safari.",
          "Fixed the biggest Safari annoyance: tapping any text field used to zoom the whole page in and never zoom back out, because the fields were smaller than 16px. Every field is now 16px on touch devices, so the layout stays put while you type.",
          "iPad now gets a tablet shell instead of a stretched phone: in portrait the tab bar floats as a rounded bar above the home indicator, the way iPadOS does it. In landscape you get the full desktop layout — sidebar, calendar and day panel side by side.",
          "Removed the grey flash Safari paints over everything you tap, and stopped the whole page rubber-banding when it is installed, which used to make the tab bar visibly detach from the bottom edge.",
          "The status bar and home-indicator insets are now respected, so the title row never slides under the clock and the last row of content is never trapped behind the bar.",
          "Checked every screen at five iPad sizes — mini, 10.9\", 11\" and both orientations — for overlapping text, clipped labels and stray scrollbars: none found."
        ],
        "zh": [
          "S-Planner 现在可以装到 iPad（和 iPhone）上当一个真正的应用用：在 Safari 里打开，点「分享」，再点「添加到主屏幕」。它会从主屏幕全屏启动、有自己的图标、离线也能用；而且和 Safari 标签页不同，一周没打开也不会被清掉数据。还在 Safari 里时，「设置 › 关于」会直接显示这几个步骤。",
          "修好了 Safari 最烦人的一点：以前点任何一个输入框，整页都会被放大，而且不会自己缩回去——因为输入框字号小于 16px。现在触屏设备上所有输入框都是 16px，打字时版式不会乱跳。",
          "iPad 不再是一台被拉大的手机：竖屏时标签栏变成悬浮的圆角条，浮在 Home 指示条上方，和 iPadOS 的做法一致；横屏则直接是完整桌面布局——侧栏、日历、当日面板并排。",
          "去掉了 Safari 点按控件时那层灰色闪屏；安装后整页也不会再橡皮筋回弹——以前这回弹会让底部标签栏看起来从屏幕边缘脱落。",
          "现在会正确留出状态栏和 Home 指示条的高度：标题行不会钻到时钟下面，最后一行内容也不会被压在标签栏背后。",
          "在五种 iPad 尺寸上逐屏检查——mini、10.9 英寸、11 英寸，横竖屏各一遍——看有没有文字重叠、标签被裁掉或多余滚动条：一处都没有。"
        ]
      }
    },
    {
      "build": "2026-10-22.3",
      "version": "V1.5",
      "date": "2026-10-22",
      "channel": "release",
      "title": {
        "en": "Nova V1.5 — layout repairs and a new mark",
        "zh": "新星 V1.5 —— 排版修复与新图标"
      },
      "notes": {
        "en": [
          "Fixed a real collision in Settings > Data: the collapsed “Advanced — use your own sync server” panel was still painting its URL and pairing-code fields on top of the summary text. A CSS rule was overriding the browser's own “hide when closed” behaviour. Closed means closed now.",
          "Fixed the timetable's lesson-times editor: the delete button used to drop onto a line of its own under the first time field, which looked broken. Start time, end time and delete now sit on one clean row at every width.",
          "Gave the deadline label room to breathe: “due today” and the expand chevron were 4px apart on a phone and read as one smudge. They are properly separated now.",
          "Corrected the Chinese period label — it said “第几节 1” (“which period 1”); it now reads “第 1 节”.",
          "New app icon: a ruled planner page with a cobalt bookmark ribbon at the spine, on a deep ink tile lit from behind. Redrawn from scratch at every size — Windows .ico, Android adaptive foreground and five launcher densities, the browser favicon, and the in-app logo — all from one geometry, so they can never drift apart."
        ],
        "zh": [
          "修好了「设置 › 数据」里一处真实的文字重叠：折叠状态的「高级 —— 使用自建的同步服务器」面板，仍把自己的网址和配对码输入框画在摘要文字上面。原因是某条样式覆盖了浏览器自带的「折叠即隐藏」行为。现在折叠就是真的折叠。",
          "修好了课表「上课时间」编辑器：删除按钮原本会掉到第一个时间输入框下面单独占一行，看起来像坏了。现在开始时间、结束时间、删除按钮在任何宽度下都排在同一行。",
          "给截止标签留出了呼吸空间：手机上「今天截止」和展开箭头只隔 4px，糊成一团；现在两者清晰分开。",
          "修正了中文节次标签——原本显示「第几节 1」，现在正确显示「第 1 节」。",
          "全新应用图标：一张带横线的计划纸，书脊处垂下一条钴蓝书签丝带，衬在深墨色、背后透光的底板上。从零重绘，覆盖 Windows .ico、安卓自适应前景与五档启动图标、浏览器 favicon 以及应用内标志——全部来自同一套几何，永不跑偏。"
        ]
      }
    },
    {
      "build": "2026-10-22.2",
      "version": "V1.4",
      "date": "2026-10-22",
      "channel": "release",
      "title": {
        "en": "Nova V1.4 — the phone finally catches up",
        "zh": "新星 V1.4 —— 手机终于跟上了"
      },
      "notes": {
        "en": [
          "Fixed the real reason the phone never received updates. A leftover one-shot 'restore V4.1' helper was hijacking every launch on any build other than a single old version, parking the app on a 'Restoring V4.1…' screen that always ended in 'V4.1 could not load.' That helper is now permanently disabled, so the app boots normally and the phone actually receives this update.",
          "Calendar: the day panel under the month grid now lists your homework and events first, and the timetable below it. Before, lessons came first and your homework — the thing you actually have to do — was buried at the bottom.",
          "Fixed the phone's overlapping UI. On launch several notices used to stack on top of each other and blanket the lower half of the screen, covering the content and the new-task button. At most two notices now show at once (three on desktop) and the oldest steps aside for the newest, so nothing piles up.",
          "Checked every screen on both desktop and a 390×844 phone: no clipped text, no overlapping panels, no stray scrollbars, and the Settings switches and sliders all respond and read clearly once the notices clear."
        ],
        "zh": [
          "修好了手机一直收不到更新的真正原因：一个一次性的「恢复 V4.1」遗留助手，会在每次启动时劫持页面——只要构建号不是那一个旧版本，就停在「正在恢复 V4.1…」并最终显示「V4.1 无法加载」。这个助手已被永久停用，应用现在能正常启动，手机也能真正收到本次更新。",
          "日历：月历下方的那一天面板，现在先列作业和日程，课表放在下面。之前课表排在最前，你真正要做的作业被埋在最后。",
          "修好了手机版 UI 重叠。启动时几条提示会叠在一起，糊住屏幕下半部分，盖住内容和「新建」按钮。现在最多同时显示两条（电脑端三条），旧的那条会给新的让位，不再堆叠。",
          "已在电脑和 390×844 手机上逐一检查每个界面：没有文字被截断、面板重叠或多余滚动条；提示消失后，设置里的开关和滑块都能正常响应、显示清晰。"
        ]
      }
    },
    {
      "build": "2026-10-22.1",
      "version": "V1.3",
      "date": "2026-10-22",
      "channel": "release",
      "title": {
        "en": "Nova V1.3 — fix pack",
        "zh": "新星 V1.3 —— 修复包"
      },
      "notes": {
        "en": [
          "Polished app icon: a thin line-art planner page (ruled lines + wire-o rings) with a slim tapered pen resting on it, on the layered glass squircle. The previous mark read as a thick, disconnected blob; this one is clean at every size from the 48px launcher to the 512px store tile.",
          "Class-hours (课时) were already correct — 1 课时 = 40 minutes, a 60-minute block = 1.5 — but an old build cached on your phone showed 0.25. This build bumps the stamp, so the phone throws away its stale cache and reloads the correct numbers on the very next open.",
          "Duplicate classes are now removed automatically at launch: if two lessons share the same day and period (not an A/B rotation), the hidden duplicate is deleted, so two English lessons can no longer sit on top of each other.",
          "The calendar Design picker (设计方案) really loads on the phone now. It was in the code but never reached a cached phone build; this update makes it appear in Settings > Appearance on mobile, exactly as on the desktop."
        ],
        "zh": [
          "图标打磨：分层玻璃圆角方块上，是一枚细线稿的记事本（横线 + 线圈环）和一支斜斜停在纸上的纤细钢笔。之前的标志看起来是一块又粗又断开的色块；现在从 48px 启动图标到 512px 商店大图都干净利落。",
          "课时本身一直是对的——1 课时 = 40 分钟，60 分钟的大课计 1.5 课时——但手机上缓存的旧版本显示成了 0.25。本次更新提升了构建标记，手机会丢弃陈旧缓存，下一次打开就重载出正确数字。",
          "重复课表现在会在启动时自动清除：如果两个课处在同一天、同一节（不是 A/B 单双周），那个被隐藏的重复项会被删除，两节英语再也不会重叠在一起。",
          "日历「设计方案」现在真的能在手机上加载了。代码里一直都有，但没进过手机缓存的旧版本；本次更新让它在手机「设置 › 外观」中出现，和电脑端一模一样。"
        ]
      }
    },
    {
      "build": "2026-10-21.12",
      "version": "V1.2",
      "date": "2026-10-21",
      "channel": "release",
      "title": {
        "en": "Nova V1.2",
        "zh": "新星 V1.2"
      },
      "notes": {
        "en": [
          "Weekly periods (课时) are now per week: on an A/B rotation the two-week cycle is halved, because a subject that meets in both weeks meets every week. The numbers were roughly double before.",
          "New app icon: a NOVA BURST — a four-point star with two light arcs — on the layered glass squircle. Completely different from the previous marks.",
          "Same glass language throughout: inner pane, dot texture, specular sweep, lit rim and a lit edge on the mark itself."
        ],
        "zh": [
          "每周课时改为「每周」口径：单双周轮换时按两周周期折半，因为两周都上的课等于每周都上。此前的数字大约翻倍。",
          "全新应用图标：NOVA BURST——四角星与两道光环，置于分层玻璃圆角方块上，与此前的设计完全不同。",
          "同一套玻璃语言：内层面板、点阵纹理、高光带、亮边，以及标志自身的受光边缘。"
        ]
      }
    },
    {
      "build": "2026-10-21.11",
      "version": "V1.1",
      "date": "2026-10-21",
      "channel": "release",
      "title": {
        "en": "Nova V1.1",
        "zh": "新星 V1.1"
      },
      "notes": {
        "en": [
          "Weekly periods are now measured in 课时, not lessons: 1 课时 = 40 minutes, a double period is 2, a 60-minute block is 1.5. The lesson count stays next to it.",
          "Fixed two bugs in that card: lessons without usable period times were counted as full periods, and the A/B week selector filtered the weekly total instead of only labelling it. Lessons with no period times are now flagged instead of silently counted.",
          "The app icon is redesigned: a layered glass squircle with an inner pane, a fine dot texture, a specular streak across the mark and a lit rim — the same language as the interface.",
          "General pass: text legibility, palette picker cards, animated palette changes, a simpler timetable import (auto-ticked rows, check all / clear all) and One System PDF instructions."
        ],
        "zh": [
          "每周课时改为按「课时」计算，不再按节数：1 课时 = 40 分钟，两连堂计 2 课时，60 分钟计 1.5 课时；旁边仍显示节数。",
          "修复该卡片两个问题：没有可用节次时间的课曾被按整节课计算；单双周选择器过去会过滤每周总量，现在只用于标注视图。缺少节次时间的课现在会被标记，而不是被静默计入。",
          "应用图标重新设计：分层玻璃圆角方块，内含内层面板、细密点阵纹理、横过标志的高光带与亮边——与界面同一套语言。",
          "总体优化：字体可读性、配色卡片、配色切换动画、更简便的课表导入（自动勾选、全部勾选/取消）以及 One System PDF 导入说明。"
        ]
      }
    },
    {
      "title": {
        "en": "Nova",
        "zh": "新星"
      },
      "build": "2026-10-21.10",
      "version": "V1.0",
      "date": "2026-10-21",
      "channel": "release",
      "notes": {
        "en": [
          "Font legibility: faint text is now dim text — labels, chips, tiles and timetable captions were a whisper, they are readable now.",
          "The first release, Nova. Every earlier build is now labelled Test System Vx.x.",
          "A short iOS-style update animation plays after every update and can be replayed from About.",
          "New artwork presets for the page, cover and rail, all drawn from your palette and all behind glass with text contrast protected.",
          "Search has an explicit Enter check, a wider index (teachers, rooms, notes, tools, timetable), grouped results and keyboard navigation.",
          "Timetable import reads the school PDF on-device, shows every cell for review, and never writes a row you did not confirm.",
          "Optional automatic homework deadlines: due at the next time this lesson is actually held, honouring A/B weeks.",
          "Teachers are first-class: shown, searched, and carried into subject sync.",
          "When importing, choose to sync to an existing course or create a new one, which name is used, and move the old homework and grades with it.",
          "Devices, the file transfer station and file downloads now work without a paired-code dead end."
        ],
        "zh": [
          "字体可见性：弱显文字改为常规暗度——标签、胶囊、磁贴与课表说明不再是细语，全部清晰可读。",
          "第一个正式版本「新星 Nova」。此前所有构建统一标记为测试系统 Vx.x。",
          "每次更新后播放简短的 iOS 风格完成动画，并可在「关于」中重播。",
          "新增页面、封面与侧栏插画预设，全部由配色生成，置于玻璃之后并保护文字对比度。",
          "搜索新增明确的回车校验、更宽索引（老师、教室、笔记、工具、课表）、分组结果与键盘导航。",
          "课表导入在本机读取学校 PDF，逐格核对后才写入，未确认的行绝不保存。",
          "可选作业自动截止：按这门课下一次真实上课时间计算，支持 A/B 周。",
          "老师成为一等字段：课表显示、可搜索，并在科目同步时保留。",
          "导入时可同步现有课程或新建，并选择使用哪一侧名称，同时迁移原有作业与成绩。",
          "设备重命名、文件中转站与文件下载在配对后立即可用。"
        ]
      }
    },
    {
      "version": "Test System V4.1",
      "build": "2026-10-20.4",
      "date": "2026-10-20",
      "title": {
        "en": "Test System Distributive Test Version V1.1",
        "zh": "测试系统 分发测试版 V1.1"
      },
      "notes": {
        "en": [
          "The home cover no longer says 'Nothing due today'. It shows two counts instead: what is due today and what is due tomorrow — so opening the app answers 'what is coming', not just 'is today empty'.",
          "Those counts now appear on the phone too. They used to be hidden below 980px, which is exactly where a one-glance answer matters most.",
          "A day with nothing due shows a 0 and is drawn quieter, so a real deadline still stands out."
        ],
        "zh": [
          "首页封面不再显示「今天没有到期的作业」，而是显示两个数字：今天到期几项、明天到期几项——打开应用就能看到「接下来有什么」，而不只是「今天有没有」。",
          "这两个数字在手机上也显示了。以前在 980px 以下会被隐藏，而那正是最需要一眼看清的地方。",
          "某天没有作业时显示 0，并且颜色更淡，真正的截止日期依然最醒目。"
        ]
      }
    },
    {
      "version": "Test System V4.0",
      "build": "2026-10-20.3",
      "date": "2026-10-20",
      "title": {
        "en": "Test System Distributive Test Version V1.0",
        "zh": "测试系统 分发测试版 V1.0"
      },
      "notes": {
        "en": [
          "The app is called S-Planner everywhere — window title, icon label, About, install banner and the report card.",
          "New Help screen: what each screen is for, how the marks are worked out, how linking two devices behaves, and where the data actually lives.",
          "No accounts anywhere. There is nothing to sign in to; a pairing code is the whole of it.",
          "The sync card now answers the real question: the pairing code, how many devices are on it out of 20, which machines they are, when each was last seen, and which one you are holding.",
          "Unpairing asks first — 是否确认解绑 / Unpair this device? — and says plainly that nothing is deleted. There are buttons to rename this device, remove another one, copy the pairing link, sync now, upload everything again and full resync.",
          "A pairing code is now xxxx-xxxx-xxxx of random lowercase letters, with no product name in it. Codes created before this build are moved to the new format on first launch, and the server keeps the old code as an alias forever, so a phone that has not updated yet still reaches the same room and the same data.",
          "Twenty devices per code, enforced by the server, not the screen. The twenty-first is refused with a clear message.",
          "The relay writes to disk before it answers, repairs a half-written last line, keeps fourteen daily gzip copies of every room and restores from them if a file goes missing. Files and the transfer station live in the same protected room.",
          "Three new looks and a glass depth control: Crystal, Frost, Smoke, each in clear, frosted or deep glass.",
          "Software updates can be switched off. When off, nothing is fetched in the background, and Check now tells you what is available before you install it.",
          "Fixed: the > button on a subject in Grades never opened. It now expands the subject in place — category averages, recent items, and two buttons.",
          "Fixed: the colour on Total average and Raw GPA score stopped one pixel short of the edge. The tiles are filled edge to edge now.",
          "Fixed: the calendar top bar was a square strip. It is rounded to match the cards under it.",
          "Fixed: the settings tabs on a phone wrapped onto two rows and were truncated before that. They are one row of five now.",
          "Fixed: the device list named one vendor’s operating systems. It names the kind of machine instead — Phone, Tablet, Computer — and a device is never just a first name."
        ],
        "zh": [
          "应用在全部位置都叫 S-Planner：窗口标题、图标名称、关于页、安装提示、成绩单。",
          "新增「帮助」页：每个页面是做什么的、分数怎么算、两台设备配对之后是什么行为、数据到底存在哪里。",
          "全应用不再有任何账号。没有需要登录的东西，配对码就是全部。",
          "同步卡片现在回答真正的问题：配对码、20 个名额里已用几个、分别是哪些设备、各自最近在线时间、哪一台是你手上这台。",
          "解绑会先问一句「是否确认解绑？」，并明确说明不会删除任何数据。另有重命名本设备、移除其他设备、复制配对链接、立即同步、重新上传全部、完整重同步等按钮。",
          "配对码改为 xxxx-xxxx-xxxx，全部为随机小写字母，不含产品名。旧版本创建的配对码会在首次启动时迁移到新格式，服务器永久保留旧码作为别名，所以还没更新的手机仍然能连到同一个房间、同一份数据。",
          "每个配对码最多 20 台设备，由服务器强制，不是界面限制。第 21 台会被明确拒绝。",
          "中转服务器先落盘再回复，自动修复写了一半的最后一行，每天为每个房间保留一份 gzip 快照（共 14 天），文件丢失时自动恢复。文件与中转站数据在同一个受保护的房间里。",
          "新增三种外观与玻璃厚度控制：水晶、磨砂、烟灰，每种都有清透／雾面／深色三档。",
          "可以关闭自动更新。关闭后不在后台获取任何东西；「立即检查」会先告诉你有哪个新版本，再由你决定是否安装。",
          "修复：成绩页「按科目」的 > 按钮从来打不开。现在会在原地展开——各类别平均分、最近条目，以及两个按钮。",
          "修复：总分与 RAW GPA 的底色差一像素没有铺满。现在颜色是齐边的。",
          "修复：日历顶栏原来是一条方角白条，现在与下方卡片一样是圆角。",
          "修复：手机上的设置标签会折成两行，更早的时候还会被截断。现在是一行五个。",
          "修复：设备列表显示的是某个厂商的系统名。现在显示设备类型——手机、平板、电脑——设备名也不会只是一个名字。"
        ]
      }
    },
    {
      "version": "Test System V3.3",
      "build": "2026-10-20.2",
      "date": "2026-10-20",
      "title": {
        "en": "Test System Glass you can actually see",
        "zh": "测试系统 看得见的玻璃"
      },
      "notes": {
        "en": [
          "New Design picker in Settings: six whole looks — Art classic, Floating glass, Deep glass, Solid bar, Icon rail, Plain paper. One tap sets the bar, the surface and the artwork together.",
          "Art classic is the look from the original screenshot: a soft wash behind the left bar with out-of-focus circles, a vivid cover, and a picture behind the right column.",
          "The left bar, the home cover, the right column and the page background can each take a photograph or one of seven built-in artworks — and every built-in artwork is painted from your two colours, so changing the palette repaints all of it.",
          "Glass now reads as glass: a pastel wallpaper behind the panes, a heavy blur that keeps the colour alive, a lit top edge, a soft inner glow and a darker bottom edge for thickness.",
          "All of it reaches the phone. The left-bar picture carries onto the top bar and the tab bar, because a phone has no left bar to put it in.",
          "Bokeh circles are placed so none of them overlap, with a long soft fall-off, like out-of-focus light rather than discs.",
          "Fixed: the sidebar and page pictures never appeared at all (the CSS was testing for an attribute value the code never wrote).",
          "Fixed: the phone tab bar shifted 12px off-screen once a design with artwork was applied.",
          "Fixed: the date in the calendar's right-hand card wrapped its year onto a second line."
        ],
        "zh": [
          "设置里新增「设计方案」：六种整体风格——经典图文、悬浮玻璃、深色玻璃、实色侧栏、图标窄栏、纯纸面。一次点击同时设定侧栏、表面和图案。",
          "经典图文就是最初截图里的样子：左侧栏后面有柔和的底色和虚焦光斑，封面鲜艳，右栏后面也有图。",
          "左栏、首页封面、右栏、页面背景都可以放自己的照片或七种内置图案——每个内置图案都是用你的两种颜色画出来的，换配色就全部重画。",
          "玻璃现在真的像玻璃：后面有柔和的渐变底色，重模糊把颜色留住，顶部高光、内侧柔光、底部暗边做出厚度。",
          "这些在手机上同样生效：左栏的图会延伸到顶栏和底栏，因为手机没有左栏。",
          "光斑位置经过计算，互不重叠，边缘很长很软，像虚焦的光而不是圆片。",
          "修复：侧栏和页面背景的图片此前完全不显示（CSS 检查的属性值代码从来没有写过）。",
          "修复：应用带图案的设计后，手机底栏会向右偏出 12px。",
          "修复：日历右侧卡片里的日期把年份挤到了第二行。"
        ]
      }
    },
    {
      "version": "Test System V3.2",
      "build": "2026-10-19.8",
      "date": "2026-10-19",
      "title": {
        "en": "Test System Light enough to open",
        "zh": "测试系统 打开就快"
      },
      "notes": {
        "en": [
          "The app now loads about four times lighter. Every script and stylesheet is compressed on the way out — 930 KB of text arrives as roughly 220 KB — and a second visit downloads nothing at all, because the files are cached for good under their build number.",
          "New tool: File transfer station (文件中转站). Drop a file on the laptop, open the app on the phone, download it. Any file type, up to 200 MB each, no speed limit and no account. Files belong to your pairing code alone and are never listed publicly.",
          "The month cells keep dots on the phone, now 6px with a soft shadow so they read at arm's length. The bars looked like a barcode.",
          "The home cover was painting flat grey: after the rename it was still reading a variable that no longer existed. Every built-in cover now shows its real two-colour gradient with a glass sheen on top.",
          "Two-colour palettes actually work now. The second colour was never published to the stylesheet, so every gradient that used it was silently thrown away.",
          "Card headers put their icon beside the title instead of above it — the whole app was double-height at the top of every card.",
          "Everything from V3.1 stays: fourteen palettes, four shell forms, three picture slots, built-in covers, update-later, subject artwork."
        ],
        "zh": [
          "打开快了大约四倍。所有脚本和样式表现在都会压缩传输——93 万字节的文本实际只传约 22 万字节；第二次打开完全不下载，因为这些文件按版本号永久缓存。",
          "新工具：文件中转站。在电脑上拖一个文件进去，手机打开就能下载。任意类型，单个最大 200 MB，不限速、不需要账号。文件只属于你的配对代码，不会公开列出。",
          "手机端月历恢复圆点，改成 6px 并加了柔和阴影，一臂距离也看得清。之前的色条像条形码。",
          "首页封面之前是一片灰：改名之后它还在读一个已经不存在的变量。现在每张内置封面都会显示真正的双色渐变，上面加一层玻璃高光。",
          "双色配色现在真的生效了。第二个颜色从来没有写进样式表，所以用到它的渐变全被静默丢弃。",
          "卡片标题的图标移到文字旁边，不再单独占一行——之前每张卡片顶部都高出一截。",
          "V3.1 的内容全部保留：十四套配色、四种外壳、三个图片位、内置封面、稍后更新、科目图片。"
        ]
      }
    },
    {
      "version": "Test System V3.1",
      "build": "2026-10-19.7",
      "date": "2026-10-19",
      "title": {
        "en": "Test System Glass you can see through",
        "zh": "测试系统 看得见的玻璃"
      },
      "notes": {
        "en": [
          "Glass now looks like glass: the page behind it carries real colour, the panes are translucent enough to show it, and each one has a lit edge and a sheen down the face.",
          "The same surface works on the phone, where the calendar and the day panel sit on the coloured ground too.",
          "A newer build is offered with Update now / Later — including one the offline worker has already downloaded. Nothing reloads while you are working.",
          "An empty dashed strip on the home screen adds a cover picture in one tap, so the feature is findable before you go looking for it.",
          "The completion tick is bigger (23px, 26px on a phone) — it was a speck inside its box.",
          "Pictures moved to the top of Appearance, above the long colour card.",
          "The month cells keep their dots on the phone. They were right.",
          "Everything from V3.0 stays: fourteen palettes, four shell forms, three picture slots, subject artwork."
        ],
        "zh": [
          "玻璃现在真的像玻璃：页面背后有真实的颜色，面板足够透明能透出来，每块面板都有高光边缘和一层向下淡出的光泽。",
          "手机端同样生效，日历和当日面板也坐在这层颜色上。",
          "新版本以「立即更新 / 稍后」询问——包括离线缓存已经下载好的那种。你操作时不会自动重载。",
          "首页有一条虚线空位，一键加封面图，不用先去设置里翻。",
          "完成勾变大了（电脑 23px，手机 26px）——原来在框里只有一个小点。",
          "「你自己的图片」移到外观页最上面，不再压在长长的配色卡下面。",
          "手机端月历格保留圆点显示。原来那样是对的。",
          "V3.0 的全部保留：十四套配色、四种左侧栏形态、三个图片位置、科目配图。"
        ]
      }
    },
    {
      "version": "Test System V3.0",
      "build": "2026-10-19.6",
      "date": "2026-10-19",
      "title": {
        "en": "Test System Your own look",
        "zh": "测试系统 你的样子"
      },
      "notes": {
        "en": [
          "Colour is yours: fourteen palettes — eight single hues, and six duotones such as blue into yellow — or any colour at all from the wheel or a hex code.",
          "Buttons can run as a gradient, and picking a duotone switches gradients on by itself.",
          "Four shapes for the shell, and the left bar is the one that changes most: Classic, Rail, Floating, Filled.",
          "Glass is glass now: the panes are translucent enough to show the colour behind them, with a lit edge, an inner rim and a sheen down the face.",
          "A newer build is offered with Update now / Later — including one the offline worker already downloaded. Nothing reloads under your hands.",
          "An empty dashed strip on the home screen adds a cover picture in one tap, so the feature is findable before you go looking for it.",
          "Your own photographs in three places: behind the left bar, as a cover on the home screen, and behind the page. The app draws none of them.",
          "Each picture has a strength slider, so a busy photograph can be turned down until it is only a texture.",
          "Attach a picture to a subject too. Drag the marker to the face, and that is what stays in frame.",
          "Notifications are rebuilt as liquid-glass cards that wrap instead of spilling off the screen.",
          "Updates are offered, not forced: Update now, or Later, and it stays quiet for twelve hours.",
          "Fixed: the brand block in the top-left corner was painted with the browser's default button chrome — a grey box inside a border.",
          "Fixed: the page title was clipped to \"Calen…\" on a phone. The search box now gives up the room.",
          "Fixed: on a laptop the whole page could be pushed below the fold into a zero-width column.",
          "Fixed: the phone header wrapped the date onto four lines and spilled out of the bar.",
          "Fixed: the Grades points tile showed a dash instead of the real points.",
          "Everything from V2.0 stays: the timetable, the tools, the release log, and one-tap updates."
        ],
        "zh": [
          "配色交给你：十四套预设——八套单色，六套双色（比如蓝到黄），也可以用色盘或十六进制取任意颜色。",
          "按钮可改为渐变；选双色预设会自动切到渐变。",
          "左侧栏四种形态，变化最大的就是它：经典、图标栏、悬浮、填充。",
          "「玻璃」真的像玻璃了：面板足够透明，能看到背后的颜色，带高光边缘、内圈和一层向下淡出的光泽。",
          "新版本会以「立即更新 / 稍后」的形式询问——包括离线缓存已经下载好的那种。不会再在你操作时自动重载。",
          "首页有一条虚线空位，一键就能加封面图，不用先去设置里翻。",
          "你自己的照片可以放在三个位置：左侧栏背后、首页封面、页面背景。应用不生成任何一张。",
          "每张图都有强度滑块，太花的照片可以调淡成一层纹理。",
          "科目也可以配图。把标记拖到脸上，取景就停在那里。",
          "通知改为液态玻璃卡片，会自动换行，不再溢出屏幕。",
          "更新改为「询问」而非强制：立即更新，或稍后，十二小时内不再打扰。",
          "修复：左上角品牌块被浏览器默认按钮样式画成了一个灰底加边框的方块。",
          "修复：手机端标题被截成「Calen…」，现在由搜索框让出宽度。",
          "修复：电脑端整页可能被推到屏幕外，挤进一个零宽列。",
          "修复：手机端标题栏把日期折成四行并溢出标题栏。",
          "修复：成绩页「POINTS」显示为破折号而不是实际分数。",
          "V2.0 的全部功能保留：课表、工具、更新日志与一键更新。"
        ]
      }
    },
    {
      "version": "Test System V2.0",
      "build": "2026-10-19.3",
      "date": "2026-10-19",
      "title": {
        "en": "Test System Atlas",
        "zh": "测试系统 地图集"
      },
      "notes": {
        "en": [
          "The whole interface is rebuilt: paper and ink, hairline rules, one accent, serif score numerals.",
          "A new icon, drawn from the same gradient as the app itself.",
          "Phones: the calendar shows every event in a full-width day list, never truncated.",
          "A new Timetable view: week A/B, what is on now and next, hours per subject.",
          "Three new tools: a function grapher, a mistake log and an essay outliner.",
          "Every arrow, filter, dialog and segmented control was audited and fixed.",
          "No more '1 tasks' — counts now read correctly in English and Chinese.",
          "An upgrade cannot lose data: the old file is copied first, and an unreadable file is rescued, never replaced.",
          "Settings > Data now reports data health: records, snapshots, size and the last upgrade.",
          "Sync is private by design: one code is one room, weak codes are refused, and the relay holds 500+ devices.",
          "This release log, built into the app, with every version from V1.0.",
          "One tap updates the installed app — no reinstall, and your data is untouched."
        ],
        "zh": [
          "整体界面重做：纸与墨、细线分隔、单一强调色、衬线分数数字。",
          "全新图标，与界面共用同一套渐变。",
          "手机端日历：事件改为整行日视图，不再被截断。",
          "全新「课表」：单双周、当前与下一节、每科周课时。",
          "三个新工具：函数绘图、错题本、作文提纲。",
          "所有箭头、筛选、弹窗与分段控件逐一审查并修复。",
          "不再出现「1 tasks」这类错误：中英文数量表达都已修正。",
          "升级不会丢数据：先复制旧文件；文件损坏时保留原件，绝不覆盖为空。",
          "设置 > 数据 新增「数据健康」：记录数、快照、占用、上次升级。",
          "同步默认私密：一个配对码一个房间，过短配对码被拒绝，服务器可承载 500+ 设备。",
          "内置完整更新日志，从 V1.0 起每一个版本。",
          "一键更新已安装的应用——无需重装，数据完全不动。"
        ]
      }
    },
    {
      "version": "Test System V1.9",
      "build": "2026-10-07.10",
      "date": "2026-10-08",
      "title": {
        "en": "Test System Aurora",
        "zh": "测试系统 极光"
      },
      "notes": {
        "en": [
          "A new visual language: layered light, a bento grid, a display type scale.",
          "A dedicated Update tool that checks, explains and installs in one tap."
        ],
        "zh": [
          "全新视觉语言：层次光影、便当格栅、展示级字号。",
          "独立的「更新」工具，一键检查、说明并安装。"
        ]
      }
    },
    {
      "version": "Test System V1.8",
      "build": "2026-10-07.9",
      "date": "2026-10-08",
      "title": {
        "en": "Test System See the build",
        "zh": "测试系统 看得见的版本"
      },
      "notes": {
        "en": [
          "Settings shows the exact build this device is running.",
          "A manual “Check for updates” button."
        ],
        "zh": [
          "设置里显示当前设备运行的具体版本。",
          "新增手动「检查更新」按钮。"
        ]
      }
    },
    {
      "version": "Test System V1.7",
      "build": "2026-10-07.8",
      "date": "2026-10-07",
      "title": {
        "en": "Test System Always current",
        "zh": "测试系统 始终最新"
      },
      "notes": {
        "en": [
          "A new app icon for Windows, Android and the browser tab.",
          "A build stamp so a published change lands on the next load."
        ],
        "zh": [
          "全新的应用图标，覆盖 Windows、安卓和浏览器标签。",
          "构建标记，让发布后的改动在下一次打开即生效。"
        ]
      }
    },
    {
      "version": "Test System V1.6",
      "build": "2026-10-07.7",
      "date": "2026-10-07",
      "title": {
        "en": "Test System Projects and GPA",
        "zh": "测试系统 项目与 GPA"
      },
      "notes": {
        "en": [
          "A fourth category: Project, with its own averages.",
          "RAW GPA SCORE and an SHSID GPA calculator."
        ],
        "zh": [
          "新增第四类「项目」，单独计算平均分。",
          "RAW GPA SCORE 与上海中学国际部 GPA 计算器。"
        ]
      }
    },
    {
      "version": "Test System V1.5",
      "build": "2026-10-07.6",
      "date": "2026-10-07",
      "title": {
        "en": "Test System Your layout",
        "zh": "测试系统 你的布局"
      },
      "notes": {
        "en": [
          "Drag tools into any order, pin the ones you use most.",
          "The layout syncs to every device."
        ],
        "zh": [
          "工具可拖动排序，常用工具可置顶。",
          "布局会同步到所有设备。"
        ]
      }
    },
    {
      "version": "Test System V1.4",
      "build": "2026-10-07.5",
      "date": "2026-10-07",
      "title": {
        "en": "Test System Tools",
        "zh": "测试系统 工具箱"
      },
      "notes": {
        "en": [
          "A toolbox of study tools: timers, flashcards, formulas and more.",
          "A scientific calculator and an AI study helper."
        ],
        "zh": [
          "学习工具箱：计时器、单词卡、公式表等。",
          "科学计算器与 AI 学习助手。"
        ]
      }
    },
    {
      "version": "Test System V1.3",
      "build": "2026-10-07.4",
      "date": "2026-10-07",
      "title": {
        "en": "Test System Real grades",
        "zh": "测试系统 真正的成绩单"
      },
      "notes": {
        "en": [
          "Homework, Test / ICTA and Exam are averaged separately.",
          "Letter bands with the half-point rule, and a bilingual interface."
        ],
        "zh": [
          "作业、测验 / ICTA、考试分开计算平均分。",
          "字母等级按半分规则判定，界面中英双语。"
        ]
      }
    },
    {
      "version": "Test System V1.2",
      "build": "2026-10-07.3",
      "date": "2026-10-07",
      "title": {
        "en": "Test System Finished homework",
        "zh": "测试系统 已完成作业"
      },
      "notes": {
        "en": [
          "Tick work off and it moves to a Finished section.",
          "Record the score, and see assigned and completed dates."
        ],
        "zh": [
          "勾选完成后自动进入「已完成」区。",
          "可录入分数，并查看布置日期与完成日期。"
        ]
      }
    },
    {
      "version": "Test System V1.1",
      "build": "2026-10-07.2",
      "date": "2026-10-07",
      "title": {
        "en": "Test System Colour and order",
        "zh": "测试系统 颜色与条理"
      },
      "notes": {
        "en": [
          "Colour tags, labels and urgency levels on every task.",
          "A richer subject palette, with a custom colour picker."
        ],
        "zh": [
          "每条作业可加颜色标签、自定义标签和紧急程度。",
          "更丰富的科目配色，并支持自定义取色。"
        ]
      }
    }
  ];
})(window);
