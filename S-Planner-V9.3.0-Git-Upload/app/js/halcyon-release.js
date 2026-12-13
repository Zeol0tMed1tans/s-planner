/* S-Planner — release history.
 *
 * Edit this file directly. build-tools/build.mjs copies the newest entry into
 * the bundle and version.json; the full list is loaded by the Release notes view.
 */
(function (global) {
  'use strict';
  global.APP_VERSION = "V9.3.0";
  global.APP_CHANNEL = 'release';
  global.RELEASES = [
{
      "build": "2026-12-13.150",
      "version": "V9.3.0",
      "date": "2026-12-13",
      "channel": "release",
      "title": {
        "en": "V9.3.0: Zero-lag Notes Galaxy, Accurate GPA & Tools, Homework Files & Persistent Vault",
        "zh": "V9.3.0：零延迟星系笔记、精准 GPA 与工具升级、作业附件库与多重持久化防护"
      },
      "notes": {
        "en": [
          "Notes Galaxy overhauled: zero-lag 60fps rendering with all subject labels displayed simultaneously directly above each designated star on phone, foldable, tablet and desktop, plus cleaner Course Hub & Passport in Fast List without auto-generated spam notes.",
          "Fast < 2s cold startup with deferred background prewarming, parallel service-worker caching, monotonic anti-rollback protection, and a calm native live-percentage (0%–100%) update progress sheet that never whites out.",
          "Accurate SHSID GPA weights (fixed C- = 2.3, English S+ = -0.35, missing S+/H+ tiers, TOK+EE unweighted handling, custom per-course offsets, and one-tap Sync from My Grades) plus independent per-subject Overall Grade formulas and an Essay category.",
          "Homework & Calendar upgrades: Timer in main sidebar, Homework file attachments + dedicated Files tab, Custom categories, Correction status auto-synced to Mistake Log, editable completion date, School Holidays calendar, and Next School Day due banner.",
          "Timetable fixes: Odd (A) / Even (B) switcher stays strictly synced with the rendered grid, O/E & folder color picker per lesson, flexible time entry (e.g. 16-00), unified 45-min = 1.0 lesson-hour math, compact side-by-side layout, and full 0%–100% OCR import progress bar with fixed List-mode subject picker.",
          "Study Tools upgrades: Subject filter across Tools, aligned Study Log bar graph with Balanced/Linear scale + daily mini-calendar + inline edit, Periodic Table orbital notation & valence box diagrams for all 118 elements, unified Function Grapher & Table, custom Formula Sheet entries, and Homework-linked Mistake Log.",
          "Data protection: permanent server archive snapshots for pairing codes (recoverable years later), single-device Cloud Sync recommendation, automatic IndexedDB/OPFS Vault mirroring, bindable auto-sync local file, and portable .splanner.json backup/restore.",
          "Mobile UI polish & searchable Complete User Manual in Help."
        ],
        "zh": [
          "星系笔记全面优化：手机、折叠屏、平板与电脑均保持 60fps 流畅渲染，所有科目标签同时清晰悬浮在对应主星正上方不滞后；极速列表升级为课程主页与课程护照，不再刷屏自动占位笔记。",
          "极速 2 秒内冷启动：后台延迟预热、并行离线缓存、单调递增防回退锁，以及平滑精准的 0%–100% 原生风格更新进度面板，更新绝不白屏卡死。",
          "精准 SHSID GPA 权重（修复 C- = 2.3、English S+ = -0.35、补全 S+/H+ 档位、修复 TOK+EE 非加权计算、支持自定义加权偏移与一键从成绩同步），并新增各科独立总评公式与 Essay 类别。",
          "作业与日历升级：左侧栏直达计时器、作业附件上传与专属文件库、自定义作业分类、订正状态自动同步错题本、可编辑完成日期、校历放假标记与下个上学日作业提醒。",
          "课表全面修复：单双周切换与课表渲染严格一致，支持单节单双周与科目文件夹配色选择、灵活时间输入（如 16-00）、统一 45 分钟 = 1.0 课时换算、紧凑并排布局，以及 0%–100% OCR 导入进度条与列表模式科目下拉修复。",
          "学习工具升级：按科目筛选工具、专注记录对齐柱状图（均衡/线性双刻度）+ 每日迷你日历 + 内联编辑、元素周期表全 118 元素轨道排布与价层电子轨道图、函数图像与数值表合二为一、公式本支持自定义公式、错题本支持关联作业。",
          "多重数据保护：服务器永久归档配对码快照（换新设备或多年后仍可完整恢复）、单设备云同步引导、本地 VaultDB/OPFS 自动镜像、可绑定自动同步本地文件及 .splanner.json 一键迁移备份。",
          "移动端界面细节打磨（修复顶部透字与提示条遮挡），并在帮助页内置可搜索的完整使用手册。"
        ]
      }
    },
{
      "build": "2026-12-12.142",
      "version": "V9.2.1",
      "date": "2026-12-12",
      "channel": "release",
      "title": {
        "en": "V9.2.1: Galaxy placement, Rim Glass and layout fixes",
        "zh": "V9.2.1：星图布局、光边玻璃与界面修复"
      },
      "notes": {
        "en": [
          "Place subject stars within the rendered Andromeda field and keep phone labels close to their anchors.",
          "Add a direct Galaxy Fly action with the existing return controls.",
          "Add Rim Glass with an evenly translucent centre and directional edge reflections.",
          "Restore equal spacing around the context rail and readable Fast List text in Bright mode.",
          "Release notes recover from failed history downloads and offer a retry instead of loading indefinitely."
        ],
        "zh": [
          "科目星体跟随实际渲染的仙女座星场，手机标签保持在星体附近。",
          "加入星系飞行快捷入口并保留返回功能。",
          "新增光边玻璃，中心均匀半透明，边缘高光随光线角度变化。",
          "恢复右侧面板两侧对称间距及亮色模式极速列表文字对比度。",
          "版本历史加载失败时显示重试按钮，不再无限等待。"
        ]
      }
    },
    {
      "build": "2026-12-12.138",
      "version": "V9.2.0",
      "date": "2026-12-12",
      "channel": "release",
      "title": {
        "en": "V9.2.0: Full Galaxy Notes on phones, sleek mobile drawer, fixed Blur pill & Today auto-heal",
        "zh": "V9.2.0：手机端完整星系笔记、精简侧边抽屉、修复模糊栏溢出与自动回到今天"
      },
      "notes": {
        "en": [
          "Timetable imports link repeated lessons to one subject, preserve alternating weeks and read bilingual printed grids. A timetable edit updates shared teacher and room details. Clearing lessons asks which entries to remove.",
          "Galaxy uses the desktop Andromeda star field on phones, with spaced subject labels and no connecting lines. Fast List opens without 3D and combines subject and starred filters.",
          "Fixed the Galaxy quick-action bar on phones so the Blur/Glow toggle pill never overflows or clips off the right edge.",
          "The full-screen phone menu has a centred close button. GNOME keeps Notes controls readable while loading and gives longer navigation labels more room.",
          "Added a Finished tab directly inside Homework / To-Do for one-tap access on mobile.",
          "The Update Center previews the running version and its release notes.",
          "Hardened date parsing and background resume handling so mobile devices never drift or snap back to ancient dates, and restored the Today button in the mobile calendar toolbar along with swipe gestures and interactive Today summary pills."
        ],
        "zh": [
          "课表导入可识别双语表格和单双周，同一科目的课时共用资料。编辑课表后教师和教室同步更新，移除前可选择本课时或本科目全部课时。",
          "手机端星图使用与电脑相同的仙女座星场，科目标签自动避让且不显示连线。极速列表无需加载星图，支持按科目和星标组合筛选。",
          "修复了手机端星系快捷栏右侧“模糊/星光”按钮溢出裁切的问题。",
          "手机菜单全屏显示，关闭图标居中。GNOME 下笔记加载时按钮清晰可见，较长的导航标签也有更多空间。",
          "在作业/待办顶部新增“已完成”标签页，手机端一键切换。",
          "移除过时的 V8.7 预览页按钮，改用轻量的更新完成提示。",
          "加固日期解析与后台恢复机制，彻底防止手机端日历意外跳回旧年份；恢复手机端“今天”按钮、支持左右滑动切月与可点击的今日摘要。"
        ]
      }
    },
    {
      "build": "2026-12-11.125",
      "version": "V9.1.0",
      "date": "2026-12-11",
      "channel": "release",
      "title": {
        "en": "V9.1.0 Phronesis: To-Do list, easier task entry, GNOME interface style, sync and data fixes",
        "zh": "V9.1.0 Phronesis：待办清单、更轻松的任务录入、GNOME 界面风格、同步与数据修复"
      },
      "notes": {
        "en": [
          "Codename Phronesis, Aristotle's word for practical wisdom: knowing what to do in a real situation.",
          "Added a To-Do list next to Homework, for things that are not assignments. Quick add can create either one, and a to-do can be moved to Homework later.",
          "Adding homework is quicker. The subject is suggested from the lesson you are in or just had, titles you used before are offered as you type, Return saves, and what you typed is kept as a draft if you close the form.",
          "After adding or deleting a task you can undo it from the message at the bottom of the screen, or with Cmd-Z or Ctrl-Z.",
          "Works better on Android phones: the layout fits small screens, buttons are easier to tap, and you can install the app from About.",
          "When device storage is full or blocked, the app shows a notice instead of losing changes. It also tells you when an upload or a full resync did not succeed.",
          "An import that fails part way leaves your data as it was.",
          "Added an Interface Style setting. GNOME is a flat, plain look; the original S-Planner look stays the default. The choice is saved on each device.",
          "Importing a timetable from a photo is faster: an upright photo takes about 3 seconds instead of 7. The text recogniser now ships with the app, so import also works offline.",
          "Notes no longer keeps the graphics card busy. The galaxy stops drawing when it is hidden, and draws less when nothing moves.",
          "Fixed the New note button overlapping the subject name in the galaxy quick bar. Long subject names now wrap.",
          "Fixed phones sometimes going back to an older version after an update. The app no longer offers an update to the version you already have, or to an older one.",
          "Opening a pairing link now asks before pairing, and shows the code and the server it will sync with.",
          "Fixed a new device overwriting your settings, and two open tabs overwriting each other's changes.",
          "Fixed a failed upload holding up sync, and edits being lost when the device storage is full.",
          "Subjects with the same name are no longer merged on their own. Merge them yourself from the subject list.",
          "Grades: a blank score no longer counts as 0, numeric exam scores count in the weighted average, and the what-if box matches the average above it.",
          "SHSID GPA: unweighted GPA can be a simple average or weighted by credits.",
          "Calculator fixes: 1/2π, log(a,b) as log base a of b, quartiles, and integrals with an open end such as ∫1/√x from 0 to 1.",
          "The Pomodoro timer keeps the right time when the phone is locked or you switch views.",
          "Fixed note content and imported files being able to run code inside the app.",
          "The Back button closes the open dialog first, and the calendar and task lists work with the keyboard.",
          "Release notes are now written in plain language."
        ],
        "zh": [
          "版本代号 Phronesis，取自亚里士多德，意为“实践智慧”：在真实情境中知道该怎么做。",
          "在作业旁边新增待办清单，用来记录不是作业的事情。快速添加可以创建作业或待办，待办之后也可以转为作业。",
          "添加作业更快了。应用会根据正在上或刚上完的课推荐科目，输入时会提示用过的标题，按回车即可保存，关闭表单时已填写的内容会存为草稿。",
          "添加或删除任务后，可以点屏幕底部消息里的“撤销”，或按 Cmd-Z、Ctrl-Z 撤销。",
          "在安卓手机上更好用：布局适合小屏幕，按钮更容易点，还可以在“关于”里安装应用。",
          "设备存储已满或被禁用时，应用会显示提示，而不会丢失改动。上传或完整重新同步没有成功时也会告诉你。",
          "导入中途失败时，你的数据保持原样。",
          "新增“界面风格”设置。GNOME 是简洁平直的外观；默认仍是原来的 S-Planner 外观。每台设备分别保存这个选择。",
          "用照片导入课表更快了：正放的照片约 3 秒完成，原来约 7 秒。文字识别引擎随应用提供，离线也能导入。",
          "笔记不再一直占用显卡。星系隐藏时停止绘制，画面不动时绘制次数也更少。",
          "修复了星系快捷栏里“新建笔记”按钮挡住科目名称的问题。较长的科目名称现在会换行。",
          "修复了手机更新后有时退回旧版本的问题。应用不会再提示更新到当前版本或更旧的版本。",
          "打开配对链接时会先询问，并显示配对码和将要同步的服务器。",
          "修复了新设备覆盖原有设置，以及同时打开两个标签页时互相覆盖改动的问题。",
          "修复了上传失败会卡住同步，以及设备存储空间已满时丢失改动的问题。",
          "同名科目不再自动合并，可以在科目列表里手动合并。",
          "成绩：空白分数不再算作 0 分，加权平均计入数字形式的考试成绩，“如果”估算与上方的平均分一致。",
          "SHSID GPA：非加权 GPA 可以选择简单平均或按学分加权。",
          "计算器修复：1/2π、log(a,b) 表示以 a 为底 b 的对数、四分位数，以及像 0 到 1 的 ∫1/√x 这样端点无界的积分。",
          "手机锁屏或切换页面时，番茄钟仍能准确计时。",
          "修复了笔记内容和导入的文件可以在应用内运行代码的问题。",
          "返回键会先关闭当前对话框，日历和任务列表可以用键盘操作。",
          "更新日志改用简明的说法。"
        ]
      }
    },
    {
      "build": "2026-12-06.111",
      "version": "V9.0",
      "date": "2026-12-06",
      "channel": "release",
      "title": {
        "en": "V9.0: Andromeda galaxy, star fixes, Notes Control Center, better OCR",
        "zh": "V9.0：仙女座星系、恒星显示修复、笔记控制中心、课表 OCR 改进"
      },
      "notes": {
        "en": [
          "Notes Galaxy now shows the Andromeda galaxy (M31) with its companion galaxy M110, drawn with about 300,000 points.",
          "Added optional camera motion blur in Notes Galaxy, which you can turn on or off in Notes Control Center. Zooming now eases in and out.",
          "Added a hidden extra in Notes Control Center: an optional flight into the galaxy core with a black hole.",
          "Fixed stars that were too bright, flickering when zooming out, layers drawing over each other, and subject labels drifting away from their stars.",
          "Subject stars now sit behind the galaxy's dust lanes, and each label points at its star and avoids covering nearby stars.",
          "Fixed the Controls button in the Notes top bar doing nothing because it was hidden behind the galaxy. Notes Control Center now always opens on top.",
          "Fixed empty subjects where you could not create a note. They now show a Create first note prompt.",
          "Added an info bar inside each star system and a quick bar in the galaxy view.",
          "Course Hub notes now show an Auto-sync badge. Added a one-tap Auto-sync switch and a short 4-card guide to how Notes works.",
          "When you delete a subject everywhere, you can now also remove its Course Hub pages that you never edited.",
          "Timetable OCR now reads dark-mode screenshots, copes with shadows and colored cells, straightens photos tilted up to 4.5°, and ignores printed grid lines better. It still runs on your device."
        ],
        "zh": [
          "笔记星系改为显示仙女座星系（M31）和它的伴星系 M110，由约 30 万个点组成。",
          "笔记星系新增可选的镜头动态模糊，缩放也更顺。动态模糊可在笔记控制中心开关。",
          "笔记控制中心里新增一个隐藏彩蛋：可以飞进星系中心看黑洞，默认不开启。",
          "修复了恒星过亮、缩远时闪烁、图层互相遮挡，以及科目标签离开恒星的问题。",
          "科目恒星现在会被星系里的尘埃带遮住一部分，标签带有指向恒星的小箭头，并会避开旁边的恒星。",
          "修复了笔记顶栏的控制按钮被星系挡住、点了没反应的问题。笔记控制中心现在总是显示在最上层。",
          "修复了空科目里无法新建笔记的问题，现在会显示“创建第一篇笔记”的提示。",
          "恒星系内新增信息栏，星系视图新增快捷栏。",
          "课程主页笔记现在会显示“自动同步”标记，可一键开关自动同步，并附有 4 张卡片的笔记用法说明。",
          "把科目从所有地方删除时，可以顺便清理没有改动过的课程主页。",
          "课表 OCR 现在能识别深色模式截图，能处理阴影和彩色格子，会自动摆正倾斜不超过 4.5° 的照片，也更能忽略表格线。识别仍在本机完成。"
        ]
      }
    },
    {
      "build": "2026-12-06.110",
      "version": "V8.9",
      "date": "2026-12-06",
      "channel": "release",
      "title": {
        "en": "V8.9: Andromeda galaxy, labels stay on stars, calmer Liquid Glass",
        "zh": "V8.9：仙女座星系、标签跟住恒星、默认液态玻璃更素净"
      },
      "notes": {
        "en": [
          "Notes Galaxy now shows the Andromeda galaxy (M31) and its companion M110, based on real NASA telescope data, with 3D dust clouds.",
          "The galaxy is saved on your device after the first load, so it opens faster next time.",
          "Fixed subject labels drifting away from their stars. Labels now stay on their stars while you rotate, zoom, or pinch.",
          "Labels for stars that are off screen are now hidden instead of stuck at the edge.",
          "The default Liquid Glass look is now clearer and calmer, closer to iOS 26/27. The rainbow Prism effect only shows if you turn it up yourself.",
          "Fixed reflections on glass cards, tiles, bars, dialogs, and the preview, and updated the looks offered by Surprise me."
        ],
        "zh": [
          "笔记星系改为显示仙女座星系（M31）和伴星系 M110，基于 NASA 望远镜的真实数据，并带有立体尘埃云。",
          "星系第一次加载后会保存在本机，之后打开更快。",
          "修复了科目标签离开恒星的问题。旋转、缩放或双指捏合时，标签都会跟着自己的恒星。",
          "移出屏幕的恒星，其标签现在会隐藏，不再卡在屏幕边缘。",
          "默认的液态玻璃效果更清透、更素净，接近 iOS 26/27。彩虹色的“棱镜”效果只有在你自己调高时才会出现。",
          "修复了玻璃卡片、方块、栏、弹窗和预览上的反光效果，并更新了“随机灵感”给出的样式。"
        ]
      }
    },
    {
      "build": "2026-12-06.109",
      "version": "V8.8",
      "date": "2026-12-06",
      "channel": "release",
      "title": {
        "en": "V8.8: 3D galaxy rebuild, stars match subject colors, Glass Studio fixes",
        "zh": "V8.8：重做 3D 星系、恒星使用科目颜色、玻璃工坊修复"
      },
      "notes": {
        "en": [
          "Rebuilt Notes Galaxy in 3D, with thicker spiral arms, a golden center, 16 star clusters, nebulae, and dark dust clouds. The flat layers and repeating stripes are gone.",
          "Fixed stars flickering while the galaxy rotates.",
          "Each subject star now uses its subject's color. Added emerald, cyan-teal, and amethyst star types.",
          "Removed wrong category names on stars. For example, green Chemistry was labeled as a Humanities orange dwarf star.",
          "Reduced glare when you open a subject, so its star stays sharp.",
          "Subject labels show all their details again on every device: name, color dot, number of notes, mastery %, and due date. Labels follow their stars and no longer stack on top of each other.",
          "Fixed Glass Studio sliders having no visible effect on phones. All 12 sliders now have a wider range, including transparency from 0% to 96%.",
          "Glass settings now apply the same way on every page, popup, notification, the Notes panel, and the Homework summary, which is now 4 separate tiles.",
          "Fixed a blank gap under the top bar on phones."
        ],
        "zh": [
          "重做了 3D 笔记星系：旋臂更厚，中心呈金色，有 16 个星团、星云和暗色尘埃云。去掉了扁平的贴图层和重复的条纹。",
          "修复了星系旋转时恒星闪烁的问题。",
          "每颗科目恒星现在使用该科目的颜色，并新增翡翠色、青蓝色和紫晶色恒星。",
          "去掉了恒星上错误的分类名称，比如绿色的化学之前会显示成人文学科的橙矮星。",
          "打开科目时恒星的眩光减弱了，恒星看起来更清楚。",
          "所有设备上的科目标签重新显示名称、科目色点、笔记数、掌握度和截止日期。标签跟着恒星移动，不再叠在一起。",
          "修复了手机上玻璃工坊的滑杆调了没有变化的问题。12 个滑杆的可调范围都变大了，透明度可在 0% 到 96% 之间调整。",
          "玻璃设置现在在所有页面、弹窗、通知、笔记面板和作业概览中效果一致，作业概览改为 4 个独立的小方块。",
          "修复了手机顶栏下方出现一大块空白的问题。"
        ]
      }
    },
    {
      "build": "2026-12-06.108",
      "version": "V8.7",
      "date": "2026-12-06",
      "channel": "release",
      "title": {
        "en": "V8.7: Star spacing, subject preview card, Preview mode, foldable fixes",
        "zh": "V8.7：恒星间距、科目预览卡、笔记默认预览、折叠屏修复"
      },
      "notes": {
        "en": [
          "Subject stars in the galaxy are now spread further apart, so their labels no longer stack or collide on any device.",
          "Tapping a star, subject label, or subject chip now opens a Subject Preview card (stats, description, planets, and an Enter system button) instead of jumping straight in.",
          "Notes now open in Preview mode instead of Write mode.",
          "On phones, the reading and writing area now uses the whole screen and is nearly twice as large as before.",
          "Fixed the app crashing or breaking its layout when you fold or unfold a foldable phone. The layout now adjusts as you fold, and the galaxy no longer crashes.",
          "The homework reminder popups at startup and other dialogs are see-through glass again.",
          "The + button in Calendar now lets you choose a new homework or a new event.",
          "Added more light detail to the galaxy stars and redesigned the release notes and update page."
        ],
        "zh": [
          "星系里的科目恒星之间拉开了距离，各设备上的标签不再挤在一起或重叠。",
          "点击恒星、科目标签或科目入口时，会先弹出科目预览卡（统计、简介、行星和“Enter system”按钮），不再直接跳进去。",
          "笔记现在默认以预览模式打开，而不是编辑模式。",
          "手机上的阅读和书写区域改为占满整个屏幕，面积接近原来的两倍。",
          "修复了折叠屏手机开合时应用崩溃或布局错乱的问题。开合时布局会跟着调整，星系也不会再崩溃。",
          "启动时的作业提醒弹窗和其他对话框恢复为半透明玻璃效果。",
          "日历的 + 按钮现在可以选择新建作业或新建日程。",
          "星系里的恒星增加了更多光芒细节，更新日志和更新页面也重新设计了。"
        ]
      }
    },
    {
      "build": "2026-12-06.107",
      "version": "V8.6.10",
      "date": "2026-12-06",
      "channel": "release",
      "title": {
        "en": "V8.6.10: Realistic stars, labels above every star, new Glass Studio",
        "zh": "V8.6.10：更真实的恒星、标签显示在恒星正上方、新玻璃工坊"
      },
      "notes": {
        "en": [
          "Subject stars in Notes Galaxy now look like stars in telescope photos, with light spikes, a bright center, a colored glow, twinkling, and small jets on pulsars, instead of round dots.",
          "Selection rings around stars are hidden until you select one.",
          "Every subject label is now always visible, directly above its star. Removed the connecting lines and the rule that hid labels behind other things.",
          "Galaxy framing on iPad and phones now makes better use of the free space on screen.",
          "Subject names are only shortened with an ellipsis when they are longer than 15 English characters or 10 Chinese characters.",
          "Redesigned Glass Studio in Settings > Appearance, with a live preview and 6 presets: Clear, Frosted, Deep, Prism, Velvet, and Liquid.",
          "Glass Studio has 12 sliders, including blur, opacity, tint, reflection, light angle, corner radius, and grain.",
          "You can save your own glass looks, which sync across your devices, or get a random one with Surprise me.",
          "Fixed hard-to-read notifications in the galaxy."
        ],
        "zh": [
          "笔记星系里的科目恒星不再是圆点，而是像望远镜照片里的恒星：有光芒、明亮的星核、彩色光晕、闪烁效果，脉冲星还会有小喷流。",
          "恒星周围的选中圈现在只在选中时显示。",
          "所有科目标签都会显示在各自恒星的正上方。去掉了连接线，也不再因为遮挡而隐藏标签。",
          "iPad 和手机上的星系画面能更好地利用屏幕空白处。",
          "科目名称只有超过 15 个英文字符或 10 个汉字时才会显示省略号。",
          "重新设计了“设置 → 外观”里的玻璃工坊：有实时预览、6 种预设（清透、雾面、深邃、棱镜、丝绒、液镜）和 12 个滑杆，包括模糊、不透明度、染色、反光、光线角度、圆角和磨砂纹理等。",
          "可以保存自己调的玻璃样式（会在设备间同步），也可以用“随机灵感”随机生成一个。",
          "修复了星系中通知文字看不清的问题。"
        ]
      }
    },
    {
      "build": "2026-12-06.106",
      "version": "V8.6.9",
      "date": "2026-12-06",
      "channel": "release",
      "title": {
        "en": "V8.6.9: Star brightness, Milky Way detail, steadier labels, glass fixes",
        "zh": "V8.6.9：恒星亮度、银河细节、标签不再抖动、玻璃设置修复"
      },
      "notes": {
        "en": [
          "Fixed the central star in a star system being so bright that it hid the planets. Its surface details are now visible.",
          "Subject stars in the galaxy overview are now brighter and easier to spot, with a glow in the subject's color.",
          "Notes Galaxy now looks more like the Milky Way, with a golden central bar, four spiral arms plus the Orion Spur, dark dust lanes, pink star-forming regions, and 14 star clusters.",
          "Fixed subject and planet labels twitching or drifting onto other stars. Labels now update without delay and sit directly above or below their own star with a thin line.",
          "When the galaxy is seen from the side, labels now alternate above and below instead of stacking in a column.",
          "Liquid Glass now has a curved shine along its edges with a slight rainbow tint.",
          "Fixed glass settings that had no visible effect. Glass depth (Clear, Frosted, Deep) in light and dark mode, all 5 sliders, and Paper vs Glass now work.",
          "Switching between the Classic, Float, Rail, and Solid navigation styles now visibly changes the layout."
        ],
        "zh": [
          "修复了恒星系中心恒星过亮、挡住行星的问题，现在能看清它表面的细节。",
          "银河总览中的科目恒星更亮、更容易找到，并带有科目颜色的光晕。",
          "笔记星系更像真实的银河系：金色的中心棒、四条旋臂加上猎户座支臂、暗色尘埃带、粉色的恒星诞生区和 14 个星团。",
          "修复了科目和行星标签抖动或跑到别的恒星上的问题。标签现在没有延迟，用一条细线贴在自己恒星的正上方或正下方。",
          "从侧面看星系时，标签会上下交错排开，不再竖着叠成一列。",
          "液态玻璃的边缘增加了弧形高光和淡淡的彩虹色。",
          "修复了部分玻璃设置调了没效果的问题。深浅模式下的玻璃厚度（清透、磨砂、厚重）、全部 5 个滑杆、纸感/玻璃切换，以及经典、悬浮、侧栏、纯色四种导航样式现在都能正常切换。"
        ]
      }
    },
    {
      "build": "2026-12-06.105",
      "version": "V8.6.8",
      "date": "2026-12-06",
      "channel": "release",
      "title": {
        "en": "V8.6.8: Faster Notes Galaxy, 3D Milky Way, reflection slider, Countdown fix",
        "zh": "V8.6.8：星系打开更快、3D 银河、反光滑杆、倒计时修复"
      },
      "notes": {
        "en": [
          "Fixed Notes Galaxy timing out on phones. It now opens in under 4.5 seconds on Android phones, iPads, and computers, and in under 1 second once it is saved on your device.",
          "The galaxy is now downloaded ahead of time and saved on your device, with a progress bar while it downloads.",
          "Switching between Galaxy and List view no longer reloads the galaxy.",
          "Restored the original galaxy look and sharpness on iPad, Android, and computers, with white, golden, and blue stars, fading outer arms, and a 3D starry background.",
          "Subject stars are now spread naturally instead of in a square grid. Added 16 star types and 18 planet surface types.",
          "Fixed the camera jumping at the end of the zoom between galaxy levels.",
          "Added a Reflection slider in Settings > Appearance. It works together with Blur, Opacity, Saturation, and Radius on every glass card, bar, button, the Notes panel, and subject chips on Homework cards.",
          "Fixed subject chips on Homework cards being too small and fully transparent.",
          "Adjusted the spacing inside glass elements.",
          "Fixed Countdown still showing remaining days after an event had passed. It now shows Already done."
        ],
        "zh": [
          "修复了手机上笔记星系加载超时的问题。现在 Android 手机、iPad 和电脑都能在 4.5 秒内打开，保存到本机后不到 1 秒。",
          "星系会提前下载并保存在本机，下载时会显示进度条。",
          "在星系视图和列表视图之间切换时，不再重新加载星系。",
          "恢复了 iPad、Android 和电脑上原来的星系画面和清晰度：白色、暖黄色和少量蓝色的恒星，逐渐变淡的外旋臂，以及立体的星空背景。",
          "科目恒星改为自然分布，不再排成方阵。新增 16 种恒星和 18 种行星地貌。",
          "修复了在星系各层之间缩放时，动画结束时镜头跳一下的问题。",
          "在“设置 → 外观”新增反光滑杆，和模糊、透明度、饱和度、圆角一起作用于所有玻璃卡片、栏、按钮、笔记面板和作业卡片上的科目标签。",
          "修复了作业卡片上的科目标签太小、完全透明的问题。",
          "调整了玻璃元素内部的留白。",
          "修复了倒计时在事件过期后仍显示剩余天数的问题，现在会显示“已完成”。"
        ]
      }
    },
    {
      "build": "2026-12-05.104",
      "version": "V8.6.7",
      "date": "2026-12-05",
      "channel": "release",
      "title": {
        "en": "V8.6.7: Faster Notes Galaxy, wheel zoom, glass in both themes, Home cover",
        "zh": "V8.6.7：星系加载更快、滚轮缩放、浅深色玻璃、首页封面"
      },
      "notes": {
        "en": [
          "Notes Galaxy now loads in under 3 seconds on all devices. The Notes code is 3 times smaller, and installing the app makes far fewer requests.",
          "Sync now checks for changes every 2 seconds instead of every 0.1 seconds, which fixed the sync status showing as offline.",
          "The galaxy now has 42,000 stars (22,000 on phones), a rounder center, curved arms, a dark dust lane, and star clusters. The background is darker and the star spikes are smaller and sharper.",
          "Fixed the galaxy animation stopping when the mouse was not moving.",
          "The mouse wheel and trackpad now zoom the galaxy.",
          "Fixed white text on a white background in Notes List view in light mode (All notes, the All filter, and note titles).",
          "Liquid Glass now shows reflections in both light and dark themes, works with Clear, Frosted, Deep and the sliders, and follows your color palette.",
          "Restored the Home cover card with its default artwork. You can again choose built-in artwork or your own photo. Removed the galaxy reference photo from the cover choices.",
          "Option bars across the app now keep their text on one line. Homework Category and Priority, and other pickers with 4 or more options, now use chips that don't cut off text.",
          "On weekends and days without classes, Timetable, Calendar day details, and the Today panel now show next Monday's A/B timetable, labeled MON (Next week)."
        ],
        "zh": [
          "笔记星系现在在所有设备上 3 秒内加载完成。笔记部分的代码缩小到原来的三分之一，安装应用时的请求也少了很多。",
          "同步改为每 2 秒检查一次（原来是每 0.1 秒），修复了同步状态显示离线的问题。",
          "星系的恒星增加到 4.2 万颗（手机上 2.2 万颗），中心更饱满，有弯曲的旋臂、暗色尘埃带和星团。背景更暗，恒星的光芒更细更小。",
          "修复了鼠标不动时星系动画会停下的问题。",
          "鼠标滚轮和触控板现在可以缩放星系。",
          "修复了浅色模式下笔记列表白底白字的问题（All notes、All 筛选按钮和笔记标题）。",
          "液态玻璃在浅色和深色主题下都有反光效果，支持清透、磨砂、厚重和各滑杆，并跟随你的配色。",
          "恢复了首页封面卡片和默认封面图，可以再次选择内置图片或自己的照片。封面选项中去掉了星系参考图。",
          "全应用的选项栏文字都保持在一行内。新建作业的分类、优先级，以及 4 个以上选项的选择器，改成不会截断文字的胶囊按钮。",
          "周末和没课的日子里，课表、日历当日详情和今日栏会显示下周一的 A/B 周课表，并标注“周一（下周）”。"
        ]
      }
    },
    {
      "build": "2026-12-05.103",
      "version": "V8.6.6",
      "date": "2026-12-05",
      "channel": "release",
      "title": {
        "en": "V8.6.6: Update fixes, smaller Notes Galaxy, phone layout fixes",
        "zh": "V8.6.6：更新修复、星系体积减半、手机界面修复"
      },
      "notes": {
        "en": [
          "Fixed updates sometimes leaving an old version (such as V8.0) or a mix of old and new screens. Updating now always loads the new files.",
          "Notes Galaxy is now nearly half the download size and starts downloading in the background on all devices.",
          "Fixed a white flash when Notes loads in light mode.",
          "On phones, all 5 Settings tabs now fit in one bar, and the gaps in the Finished grid are gone.",
          "Fixed text spilling out of option bars on phones, such as Follow system, Automatic, Liquid Glass, Mean of percentages, Percent midpoint, and All time.",
          "Phone checkboxes are smaller (24px), Tools icons are colored again in dark mode, and Notes Controls are better aligned."
        ],
        "zh": [
          "修复了更新后有时回到旧版本（如 V8.0）或新旧界面混在一起的问题。更新时现在总会加载新文件。",
          "笔记星系的下载体积减少了近一半，所有设备都会在后台提前下载。",
          "修复了浅色模式下打开笔记时闪白屏的问题。",
          "修复了手机上的界面问题：设置的 5 个标签放在同一栏，选项栏文字不再溢出（如 Follow system、Automatic、Liquid Glass、Mean of percentages、Percent midpoint、All time），已完成页的卡片不再有空洞。",
          "手机上的勾选框改小了（24px），深色模式下工具图标恢复彩色，笔记控制面板对齐更整齐。"
        ]
      }
    },
    {
      "build": "2026-12-05.102",
      "version": "V8.6.5",
      "date": "2026-12-05",
      "channel": "release",
      "title": {
        "en": "V8.6.5: Notes Galaxy loading fix, Clear all subjects, theme fixes",
        "zh": "V8.6.5：星系加载修复、一键清空科目、主题显示修复"
      },
      "notes": {
        "en": [
          "Fixed Notes Galaxy not loading on versions of the app opened with a share code. It now opens in under 3 seconds on all devices, including older phones.",
          "Added Clear all subjects, with a confirmation step, to the Notes Controls header, the Library side bar, the Galaxy menu, and the Subject window.",
          "Restored the small sync status dot on the cloud icon.",
          "Fixed white text on white buttons and Grades tiles in light mode, and Calendar cells that were too dark to read in dark mode.",
          "Option bars with 2 or 3 choices now stay on one row on phones.",
          "Improved Liquid Glass reflections in all themes, palettes, glass levels, and navigation styles."
        ],
        "zh": [
          "修复了通过分享码打开的版本无法加载笔记星系的问题。现在所有设备（包括旧手机）都能在 3 秒内打开。",
          "在笔记控制栏、文库侧栏、星系菜单和科目弹窗中新增“清空所有科目”，操作前会要求确认。",
          "恢复了同步云图标右上角的状态小圆点。",
          "修复了浅色模式下按钮和成绩卡片白底白字的问题，以及深色模式下日历格子太黑看不清的问题。",
          "手机上只有 2 到 3 个选项的选项栏不再换成两行。",
          "改进了所有外观、配色、玻璃档位和导航样式下的液态玻璃反光。"
        ]
      }
    },
    {
      "build": "2026-12-05.101",
      "version": "V8.6.4",
      "date": "2026-12-05",
      "channel": "release",
      "title": {
        "en": "V8.6.4: Layout fixes for phones, foldables, tablets, and computers",
        "zh": "V8.6.4：手机、折叠屏、平板和电脑界面修复"
      },
      "notes": {
        "en": [
          "Checked 77 screens on computers, tablets, foldable phones (inner and cover screen), and phones, in light and dark mode, every glass and navigation style, and in English and Chinese.",
          "Fixed cards touching each other, buttons in Grades and Settings being cut off or squeezed on narrow phones, cut-off period times in Timetable, and overlapping panels in Notes split view.",
          "Notes Galaxy now opens quickly, also offline, and shows stars as bright points."
        ],
        "zh": [
          "检查了电脑、平板、折叠屏（内屏和外屏）和手机上的 77 个界面，覆盖深浅色模式、各种玻璃和导航样式以及中英文。",
          "修复了卡片之间贴在一起、成绩和设置页按钮在窄屏手机上被截断或挤压、课表节次时间被截断，以及笔记分栏互相遮挡的问题。",
          "笔记星系打开更快，离线也能打开，恒星显示为明亮的光点。"
        ]
      }
    },
    {
      "build": "2026-12-05.100",
      "version": "V8.6.3",
      "date": "2026-12-05",
      "channel": "release",
      "title": {
        "en": "V8.6.3: Faster Notes loading, star-shaped stars, layout fixes",
        "zh": "V8.6.3：笔记加载更快、恒星外观、界面修复"
      },
      "notes": {
        "en": [
          "Notes Galaxy loads faster on computers and older phones because it no longer waits for web fonts to download.",
          "Subject stars now look like stars instead of balls, and the bright glare when switching levels is gone.",
          "Trackpads can now rotate and pinch-zoom the galaxy.",
          "Added Clear all subjects, with a confirmation step, to the Galaxy menu and Notes controls.",
          "Fixed Notes split view being covered by the sidebar and top bar.",
          "Removed the strong glare on the Home cover and added curved reflections to glass.",
          "The empty Today strip now sits on one centered line.",
          "Fixed cut-off period times in Timetable, hard-to-read RAW GPA in dark mode Grades, and uneven card corners.",
          "The Sync cloud icon is now larger and centered."
        ],
        "zh": [
          "笔记星系不再等待网络字体下载，电脑和旧手机上都打开得更快。",
          "科目恒星现在看起来像恒星，不再是圆球；切换层级时的刺眼光球也去掉了。",
          "触控板现在可以双指旋转和捏合缩放星系。",
          "在星系菜单和笔记控制栏中新增“清空所有科目”，操作前会要求确认。",
          "修复了笔记分栏被侧栏和顶栏挡住的问题。",
          "去掉了首页封面刺眼的高光，玻璃增加了弧形反光。",
          "今日栏为空时改为居中显示在一行内。",
          "修复了课表节次时间被截断、深色模式下成绩页 RAW GPA 看不清，以及卡片圆角不一致的问题。",
          "同步云图标变大并居中。"
        ]
      }
    },
    {
      "build": "2026-12-05.99",
      "version": "V8.6.2",
      "date": "2026-12-05",
      "channel": "release",
      "title": {
        "en": "V8.6.2: Milky Way Notes Galaxy, layout fixes, update fix",
        "zh": "V8.6.2：银河风格笔记星系、界面修复、更新修复"
      },
      "notes": {
        "en": [
          "Notes Galaxy now shows a Milky Way style spiral galaxy with dust lanes and glowing stars, and loads in under 3 seconds on phones.",
          "Trackpads can rotate and pinch-zoom the galaxy. Removed the confusing lines to labels, made level changes less jumpy, and the starry background now stays in every mode.",
          "Fixed Library and List overlapping on computers, and hard-to-read text in the light-mode editor.",
          "The Sync cloud icon is now centered and shows its status with a colored ring. Removed the double border around Search.",
          "Improved option bars and dark-mode contrast in Today, Homework, Timetable, Grades, and Settings.",
          "Fixed update prompts so every device installs the latest version."
        ],
        "zh": [
          "笔记星系改为银河风格的旋涡星系，有尘埃带和发光的恒星，手机上 3 秒内加载完成。",
          "触控板可以双指旋转和捏合缩放星系。去掉了容易误导的标签连线，切换层级时不再卡顿，所有模式下都保留星空背景。",
          "修复了电脑上文库和列表互相遮挡，以及浅色模式编辑器文字看不清的问题。",
          "同步云图标改为居中，并用彩色边框显示同步状态。去掉了搜索框的双层边框。",
          "改进了今日、作业、课表、成绩和设置页的选项栏，以及深色模式下的对比度。",
          "修复了更新提示，所有设备都会安装最新版本。"
        ]
      }
    },
    {
      "build": "2026-12-05.98",
      "version": "V8.6.1",
      "date": "2026-12-05",
      "channel": "release",
      "title": {
        "en": "V8.6.1: Lighter galaxy, Homework shortcut, sync button moved",
        "zh": "V8.6.1：星系更省资源、作业入口、同步按钮位置"
      },
      "notes": {
        "en": [
          "Notes Galaxy now uses less processing power, with the same look, subject colors, and star effects.",
          "Removed the confusing lines to labels, and made trackpad rotation and camera movement less jumpy.",
          "The Homework shortcut is now a readable text button.",
          "Narrow Settings buttons no longer break English words in the middle.",
          "Content in completed tasks no longer overlaps.",
          "Moved the sync button into the free space next to the title.",
          "The bottom navigation now updates right away when you change the language or sync."
        ],
        "zh": [
          "笔记星系占用的性能更少，画面、科目颜色和恒星效果不变。",
          "去掉了容易误导的标签连线，触控板旋转和镜头切换不再卡顿。",
          "作业入口改为清楚的文字按钮。",
          "设置页较窄的按钮不再把英文单词拆开。",
          "已完成任务的内容不再互相重叠。",
          "同步按钮移到标题旁边的空白处。",
          "切换语言或同步后，底部导航会马上更新。"
        ]
      }
    },
    {
      "build": "2026-12-05.97",
      "version": "V8.6.1",
      "date": "2026-12-05",
      "channel": "release",
      "title": {
        "en": "V8.6.1: More star and planet styles, subject colors, Homework cards",
        "zh": "V8.6.1：更多恒星和行星样式、科目颜色、作业卡片"
      },
      "notes": {
        "en": [
          "Added 12 star styles and 14 planet surfaces. You can pick a planet look when creating or editing a note.",
          "Custom stars for Notes-only subjects are now kept after saving and reloading.",
          "Removed a visible seam inside the Galaxy search button.",
          "Each subject's star, glow, and orbit now use that subject's color.",
          "The Notes loading screen now matches light and dark mode, and Homework links are easier to read.",
          "All Homework cards now use the same glass design, with a subject color stripe down the whole left side."
        ],
        "zh": [
          "新增 12 种恒星样式和 14 种行星表面。新建或编辑笔记时可以选择行星外观。",
          "笔记专属科目自选的恒星样式，在保存和刷新后会保留。",
          "去掉了星系搜索按钮内部的拼接痕迹。",
          "每个科目的恒星、光晕和轨道都使用该科目的颜色。",
          "笔记加载页会跟随深浅色模式，作业链接更容易看清。",
          "所有作业卡片统一为同一种玻璃样式，左侧有一条贯穿整张卡片的科目色条。"
        ]
      }
    },
    {
      "build": "2026-12-04.96",
      "version": "V8.6.1",
      "date": "2026-12-04",
      "channel": "release",
      "title": {
        "en": "V8.6.1: Notes loading fix, readable Grades",
        "zh": "V8.6.1：笔记加载修复、成绩页更清楚"
      },
      "notes": {
        "en": [
          "Notes now loads its graphics from a single file saved on your device, which fixes Notes failing to load. Your notes, subjects, Working Progress, and sync data are kept.",
          "Fixed hard-to-read highlighted cards in Grades and Finished.",
          "Reorganized the filters and score tiles on phones. On phones, Working Progress sections now stay collapsed until you tap them."
        ],
        "zh": [
          "笔记的图形部分改为从本机保存的单个文件加载，修复了笔记加载失败的问题。你的笔记、科目、工作进度和同步数据都会保留。",
          "修复了成绩页和已完成页高亮卡片看不清的问题。",
          "重新整理了手机上的筛选器和成绩卡片。手机上的工作进度默认折叠，点一下展开。"
        ]
      }
    },
    {
      "build": "2026-12-04.95",
      "version": "V8.6",
      "date": "2026-12-04",
      "channel": "release",
      "title": {
        "en": "V8.6: Layout fixes, Notes loading recovery, three-column progress board",
        "zh": "V8.6：界面修复、笔记加载恢复、三栏进度看板"
      },
      "notes": {
        "en": [
          "Improved bars, text contrast, and cut-off text across the app, and made the selected option in Settings easier to see.",
          "Notes now recovers better when loading fails.",
          "Improved subject colors and label lines, touch and mouse navigation in the galaxy, the scrolling subject list, and the Notes panel on phones.",
          "Fixed Notes windows appearing behind other items, the sidebar on tablets, crowded Settings controls, and Search and Sync buttons that were hard to tap.",
          "Fixed planet labels ending up in the wrong place after an animation, and reminders appearing in the wrong place or not closing.",
          "Working Progress cards no longer fade out.",
          "Working Progress is now a board with three columns. Drag cards with the mouse on a computer, or swipe between columns on a phone. Planet labels use the matching colors.",
          "Your synced data and existing app links are kept."
        ],
        "zh": [
          "改进了全应用的栏、文字对比度和文字截断，设置页的选中项更容易看出。",
          "笔记加载失败时能更好地恢复。",
          "改进了科目颜色和标签连线、星系的触控和鼠标操作、可滚动的科目列表，以及手机上的笔记面板。",
          "修复了笔记弹窗被其他内容挡住、平板侧栏布局、设置控件太挤，以及搜索和同步按钮不好点的问题。",
          "修复了动画结束后行星标签位置不对，以及提醒显示位置错误或无法关闭的问题。",
          "工作进度卡片不再变淡，文字一直清楚。",
          "工作进度改为三栏看板。电脑上可以用鼠标拖动卡片，手机上可以左右滑动切换栏。行星标签使用对应的颜色。",
          "已同步的数据和原有的应用链接都会保留。"
        ]
      }
    },
    {
      "build": "2026-12-04.94",
      "version": "V8.5",
      "date": "2026-12-04",
      "channel": "release",
      "title": {
        "en": "V8.5: Notes galaxy fills the screen, collapsible controls, layout fixes",
        "zh": "V8.5：星系铺满屏幕、可收起控制面板、界面修复"
      },
      "notes": {
        "en": [
          "Notes Galaxy now fills the screen behind the glass panels, with a controls panel you can collapse.",
          "Subject stars are clearer, and you can see progress for each subject and each planet.",
          "You can rotate and zoom with touch or mouse. The galaxy runs faster on phones, and Notes switches to List view automatically if the galaxy fails to load.",
          "Fixed bar sizes, sidebars on tablets and computers, colored homework markers, rounded corners, and spacing."
        ],
        "zh": [
          "笔记星系改为铺满屏幕，显示在玻璃面板后面，控制面板可以收起。",
          "科目恒星更清楚，可以看到每个科目和每颗行星的进度。",
          "可以用触控或鼠标旋转、缩放。手机上的星系运行更快，星系加载失败时会自动切换到列表视图。",
          "修正了栏的尺寸、平板和电脑的侧栏、作业彩色标记、圆角和间距。"
        ]
      }
    },
    {
      "build": "2026-12-03.93",
      "version": "V8.2.1",
      "date": "2026-12-03",
      "channel": "release",
      "title": {
        "en": "V8.2.1: Notes galaxy loading fix",
        "zh": "V8.2.1：星系加载修复"
      },
      "notes": {
        "en": [
          "Fixed the Notes galaxy not loading because its 3D files were left out of the app. 3D planets, status badges, and loading from your device work again."
        ],
        "zh": [
          "修复了笔记星系因 3D 文件没有打包进应用而无法加载的问题。3D 行星、进度标记和本地加载恢复正常。"
        ]
      }
    },
    {
      "build": "2026-12-03.92",
      "version": "V8.2.1",
      "date": "2026-12-03",
      "channel": "release",
      "title": {
        "en": "V8.2.1: Notes loading recovery, lighter glass",
        "zh": "V8.2.1：笔记加载恢复、更明亮的玻璃"
      },
      "notes": {
        "en": [
          "Notes now shows a way to recover when loading fails, and its top bar is now as tall as the other bars.",
          "Notes uses dark reflective glass. Other pages use lighter see-through glass.",
          "Borders are rounded the same way everywhere, homework in Calendar has rounded corners, and spacing is a little wider."
        ],
        "zh": [
          "笔记加载失败时会显示恢复入口，顶栏高度也和其他栏一致了。",
          "笔记使用深色反光玻璃，其他页面使用更明亮的半透明玻璃。",
          "各处边框的圆角统一，日历中的作业改为圆角，排版间距略微加大。"
        ]
      }
    },
    {
      "build": "2026-12-03.91",
      "version": "V8.2.1",
      "date": "2026-12-03",
      "channel": "release",
      "title": {
        "en": "V8.2.1: Progress badges on planet labels",
        "zh": "V8.2.1：行星标签显示进度"
      },
      "notes": {
        "en": [
          "Every 3D planet label now shows a colored Not started, Working progress, or Completed badge, which updates as soon as you change progress.",
          "The progress board uses the same status colors and higher-contrast glass."
        ],
        "zh": [
          "每颗 3D 行星的标签都会显示彩色的“未开始”“进行中”或“已完成”标记，修改进度后马上更新。",
          "进度看板使用相同的状态颜色，玻璃对比度更高。"
        ]
      }
    },
    {
      "build": "2026-12-03.90",
      "version": "V8.2.1",
      "date": "2026-12-03",
      "channel": "release",
      "title": {
        "en": "V8.2.1: Shared subjects, Working Progress board",
        "zh": "V8.2.1：科目统一、工作进度看板"
      },
      "notes": {
        "en": [
          "A subject is now the same subject in both Planner and Notes.",
          "Added Notes-only subject groups, merging of old duplicate subjects, selecting several subjects at once, deleting a subject from Notes only, and deleting it everywhere after a confirmation.",
          "Added a Working Progress status for notes, which syncs, and a progress board grouped by status.",
          "The galaxy background now has square corners, the glass uses more of the theme color, planets have more colors, and stars are dimmer."
        ],
        "zh": [
          "同一个科目在规划器和笔记里现在是同一个科目。",
          "新增笔记专属科目组、合并旧的重复科目、多选和全选科目、只从笔记中删除科目，以及确认后从所有地方删除。",
          "笔记新增工作进度状态（会同步），以及按状态分组的进度看板。",
          "星系背景改为直角，玻璃更多使用主题色，行星颜色更多样，恒星亮度调低。"
        ]
      }
    },
    {
      "build": "2026-12-03.89",
      "version": "V8.2.1",
      "date": "2026-12-03",
      "channel": "release",
      "title": {
        "en": "V8.2.1: Notes fixes for phones held sideways",
        "zh": "V8.2.1：手机横屏时的笔记修复"
      },
      "notes": {
        "en": [
          "On phones held sideways, the glass side bar now floats over the page instead of taking up a column.",
          "Smaller toolbars leave more room for the galaxy, and labels no longer cover the controls on short screens.",
          "Dialog text is now readable over glass in both themes."
        ],
        "zh": [
          "手机横屏时，玻璃侧栏改为悬浮在页面上，不再占用一整列。",
          "工具栏更紧凑，给星系留出更多高度；屏幕较矮时标签也不会挡住控件。",
          "弹窗文字在深浅两种主题的玻璃上都能看清。"
        ]
      }
    },
    {
      "build": "2026-12-03.88",
      "version": "V8.2.1",
      "date": "2026-12-03",
      "channel": "release",
      "title": {
        "en": "V8.2.1: Matching glass side bars",
        "zh": "V8.2.1：统一玻璃侧栏"
      },
      "notes": {
        "en": [
          "The Notes side bar and the Planner sidebar on computers now look like the other bars, with the same theme color, floating rounded shape, and glass effect, in light and dark mode."
        ],
        "zh": [
          "笔记侧栏和电脑端规划器侧栏现在和其他栏样式一致：相同的主题底色、悬浮圆角外形和玻璃效果，深浅色模式都一样。"
        ]
      }
    },
    {
      "build": "2026-12-03.87",
      "version": "V8.2.1",
      "date": "2026-12-03",
      "channel": "release",
      "title": {
        "en": "V8.2.1: Notes fixes for narrow screens",
        "zh": "V8.2.1：窄屏笔记修复"
      },
      "notes": {
        "en": [
          "Subject rows in scrolling Notes windows keep their height, so their buttons no longer spill into the next subject.",
          "Notes windows now stay above Planner notifications.",
          "On 320px-wide screens, the Notes bar shows its whole title and controls, and galaxy labels are smaller and spaced so text and tap targets don't overlap."
        ],
        "zh": [
          "在可滚动的笔记弹窗中，科目行保持原有高度，按钮不会再跑到下一个科目里。",
          "笔记弹窗现在总在规划器通知的上方。",
          "在 320px 宽的屏幕上，笔记顶栏能显示完整标题和控件，星系标签更小并留出间距，文字和点按区域不再重叠。"
        ]
      }
    },
    {
      "build": "2026-12-03.86",
      "version": "V8.2.1",
      "date": "2026-12-03",
      "channel": "release",
      "title": {
        "en": "V8.2.1: Orbit galaxy in every theme, attachments, 67 effect, GPA fixes",
        "zh": "V8.2.1：各主题显示星系、附件、67 彩蛋、GPA 修复"
      },
      "notes": {
        "en": [
          "The Orbit galaxy now shows in every theme, with glass controls, a dark glass editor, and floating bars that match the theme.",
          "Top and bottom bars share the theme background, dialogs stay centered and fit on screen, and Today cards have rounded corners on every device.",
          "Improved spacing and fixed content overflowing on phones, foldables, tablets, and laptops.",
          "Creating, editing, copying, and exporting notes now keeps attachments intact, and library exports include the attachments.",
          "Uploaded background images are resized and saved.",
          "Checked A/B week labels, next-week previews on weekends, date calculations, and swapping A and B weeks.",
          "The sync server now tidies its stored data in the background and saves it in a way that can't be left half-written.",
          "The old welcome screen no longer appears when the app starts.",
          "The 67 effect, which can be undone, now has colorful glowing numbers, a flipping trigger, burst animations, and a limit of 80 items with a live count on the STOP button.",
          "Liquid Glass is now an appearance mode for the whole app, with matching color palettes and rounded 3D surfaces.",
          "The SHSID GPA estimator now rejects invalid and unnamed rows more accurately, and says clearly that its reference rules may not be exact."
        ],
        "zh": [
          "Orbit 星系现在在所有主题下都会显示，配有玻璃控件、深色玻璃编辑器，以及跟随主题的悬浮栏。",
          "顶栏和底栏使用相同的主题背景，弹窗居中且不超出屏幕，今日卡片在所有设备上都是圆角。",
          "改进了手机、折叠屏、平板和笔记本上的间距，修复了内容溢出。",
          "新建、编辑、复制和导出笔记时附件不会损坏，导出整个文库时会包含附件。",
          "上传的背景图会自动缩小并保存。",
          "检查并确认了 A/B 周标签、周末的下周预览、日期计算以及 A/B 周互换。",
          "同步服务器现在在后台整理存储的数据，并且保存时不会只写入一半。",
          "启动应用时不再出现旧版欢迎页。",
          "可撤销的 67 彩蛋新增彩色发光数字、翻转触发按钮和爆开动画，最多 80 个，STOP 按钮上实时显示数量。",
          "液态玻璃成为全应用的外观模式，带有协调的配色和圆角立体效果。",
          "SHSID GPA 估算器能更准确地排除无效和没有名称的课程，并明确提示参考规则可能不准确。"
        ]
      }
    },
    {
      "build": "2026-11-30.77",
      "version": "V8.2.0",
      "date": "2026-11-30",
      "channel": "release",
      "title": {
        "en": "V8.2.0: Notes follows your theme, exact A/B weeks, safer sync",
        "zh": "V8.2.0：笔记跟随主题、A/B 周计算准确、同步更可靠"
      },
      "notes": {
        "en": [
          "Notes now follows the planner's light/dark theme, glass, color, and motion settings in both the galaxy and the editor.",
          "Installed copies of the app now get Notes updates reliably.",
          "Attachments now save the actual file, sync between your devices, download safely, and stay intact after reloading and exporting.",
          "Fixed deleting the last flashcard not being saved.",
          "A/B weeks are now worked out correctly for any date, counting from Monday. Weekend previews of next week are clearly labeled, and you can swap A and B weeks after confirming.",
          "The sync server now saves changes one at a time and only sends them to your other devices once they are stored. Failed saves are undone, and waiting saves finish before the server shuts down."
        ],
        "zh": [
          "笔记的星系和编辑器现在跟随规划器的深浅色主题、玻璃、颜色和动画设置。",
          "已安装的应用现在能正常收到笔记的更新。",
          "附件现在保存真实文件，可以在设备间同步和安全下载，刷新和导出后也保持完整。",
          "修复了删除最后一张闪卡后没有保存的问题。",
          "A/B 周现在以周一为起点准确计算，任何日期都适用。周末的下周预览会清楚标出，确认后也可以手动对调 A/B 周。",
          "同步服务器现在逐条保存更改，保存成功后才发送到你的其他设备。保存失败会撤回，服务器关闭前会先完成待保存的更改。"
        ]
      }
    },
    {
      "build": "2026-11-29.76",
      "version": "V8.1.47",
      "date": "2026-11-29",
      "channel": "release",
      "title": {
        "en": "V8.1.47: Orbit Notes galaxy built into S-Planner",
        "zh": "V8.1.47：Orbit 笔记星系接入 S-Planner"
      },
      "notes": {
        "en": [
          "The Orbit Notes galaxy now runs inside S-Planner with its original look, planets, navigation, editor, glow, and starfield.",
          "All 3D files load from your device, so Notes works offline.",
          "S-Planner loads your notes into the galaxy and saves every change back, keeping note and subject IDs and sync, and protecting subjects that belong to the Planner.",
          "A single dark glass workspace removes duplicated controls but keeps all navigation, editing, and motion controls."
        ],
        "zh": [
          "Orbit 笔记星系现在直接在 S-Planner 中运行，保留原有的画面、行星、导航、编辑器、光晕和星空。",
          "所有 3D 文件都从本机加载，笔记可以离线使用。",
          "S-Planner 会把你的笔记载入星系，并把每次保存写回去，保留笔记和科目的 ID 与同步，同时保护属于规划器的科目。",
          "统一的深色玻璃工作区去掉了重复的控件，导航、编辑和动画控制都保留。"
        ]
      }
    },
    {
      "build": "2026-11-29.75",
      "version": "V8.1.46",
      "date": "2026-11-29",
      "channel": "release",
      "title": {
        "en": "V8.1.46: Notes as a galaxy of solar systems",
        "zh": "V8.1.46：笔记变成由恒星系组成的星系"
      },
      "notes": {
        "en": [
          "Notes is now a set of solar systems: a glowing center, a star for each subject with orbit lines, and a planet for each note.",
          "Tap a subject star to filter the library, or tap a note planet to open the note.",
          "The galaxy has over 2,000 stars and dust points, nebula glow, and planets with atmospheres and optional rings and moons.",
          "Orbit motion, selection animation, camera zoom and reset, and the glass workspace are kept. Reduced motion, keyboard controls, and accurate tapping still work."
        ],
        "zh": [
          "笔记改为由多个恒星系组成：中间是发光的中心，每个科目是一颗带轨道线的恒星，每篇笔记是一颗行星。",
          "点科目恒星可以筛选文库，点笔记行星可以直接打开笔记。",
          "星系里有两千多颗恒星和尘埃点、星云光晕，行星带大气层，还可能有行星环和卫星。",
          "保留了轨道运动、选中动画、镜头缩放和重置，以及玻璃工作区。减少动态效果、键盘操作和准确点按都可以照常使用。"
        ]
      }
    },
    {
      "build": "2026-11-29.74",
      "version": "V8.1.45",
      "date": "2026-11-29",
      "channel": "release",
      "title": {
        "en": "V8.1.45: New Notes animations",
        "zh": "V8.1.45：重做笔记动画"
      },
      "notes": {
        "en": [
          "Rebuilt the Notes animations: points appear one after another, float gently, spring slightly when selected, and the current note preview fades in.",
          "Rotation now starts slowly after you stop interacting and stops right away when you touch it. Zoom, selection, and camera reset now glide instead of jumping.",
          "With Reduce motion turned on, the scene has no background motion and everything still works. Opening a point and the shared background are unchanged."
        ],
        "zh": [
          "重做了笔记动画：点会依次出现、轻轻浮动，选中时有弹性效果，当前笔记的预览会淡入。",
          "停止操作后旋转会慢慢开始，一碰就马上停下。缩放、选中和视角重置改为平滑移动，不再突然跳变。",
          "开启减少动态效果后，场景没有背景动画，但所有操作都能用。打开点和共用背景保持不变。"
        ]
      }
    },
    {
      "build": "2026-11-29.73",
      "version": "V8.1.44",
      "date": "2026-11-29",
      "channel": "release",
      "title": {
        "en": "V8.1.44: One Notes workspace, 3D note orbs",
        "zh": "V8.1.44：统一的笔记工作区、3D 笔记球"
      },
      "notes": {
        "en": [
          "Rebuilt Notes as one workspace with compact tools, floating subject filters, and one glass preview. Removed the stacked white panels and the large banner at the top.",
          "Each note is now a lit 3D orb with a soft glow and a larger tap area. Rotate, zoom, open, reset, and keyboard controls still work.",
          "Notes and the planner top bar now share the same see-through background, so there is no hard line between them."
        ],
        "zh": [
          "笔记重做为一个整体工作区：紧凑的工具、悬浮的科目筛选和一个玻璃预览。去掉了层层叠叠的白色面板和顶部的大横幅。",
          "每篇笔记现在是一个有光照的 3D 小球，带柔和光晕，点按区域更大。旋转、缩放、打开、重置和键盘操作都保留。",
          "笔记和规划器顶栏现在共用同一个半透明背景，两者之间不再有明显的分界线。"
        ]
      }
    },
    {
      "build": "2026-11-28.72",
      "version": "V8.1.43",
      "date": "2026-11-28",
      "channel": "release",
      "title": {
        "en": "V8.1.43: 3D point cloud for Notes, neutral selected text",
        "zh": "V8.1.43：笔记 3D 点云、选中文字改为中性色"
      },
      "notes": {
        "en": [
          "The default Notes view is now a 3D cloud with one glowing point per note, and one glass preview replaces the crowded cards.",
          "In the 3D view, drag to rotate, scroll or pinch to zoom, tap a point to open its note, reset the view, or use the keyboard.",
          "Selected navigation items can still have a blue background, but their text and icons are no longer blue.",
          "Glass sidebars now use neutral text, and solid sidebars keep light text. Count badges follow the same rule.",
          "The 3D view uses the Three.js library, falls back to the normal notes list when needed, and supports reduced motion."
        ],
        "zh": [
          "笔记默认视图改为 3D 点云，每篇笔记是一个发光的点。可以拖动旋转、滚轮或双指缩放、点按打开笔记、重置视角，也可以用键盘操作。原来挤在一起的卡片改为一个玻璃预览。",
          "导航选中项的背景可以是蓝色，但文字和图标不再是蓝色。玻璃侧栏使用中性色文字，实心侧栏保持浅色文字，数量标记也一样。",
          "3D 视图使用 Three.js 库，必要时会退回普通笔记列表，并支持减少动态效果。"
        ]
      }
    },
    {
      "build": "2026-11-28.71",
      "version": "V8.1.42",
      "date": "2026-11-28",
      "channel": "release",
      "title": {
        "en": "V8.1.42: 3D Notes by default, readable selected items",
        "zh": "V8.1.42：默认 3D 笔记库、选中项看得清"
      },
      "notes": {
        "en": [
          "The 3D library is now the default Notes view. Drag to browse, tap a card to open that note, or use ← Notes to go back to the normal library. Search still shows results as a list.",
          "Fixed selected items in solid and dark sidebars being nearly invisible, such as Homework on phones. Selected labels, icons, and count badges now stay light on a see-through highlight.",
          "Includes the V8.1.41 Notes changes: the 3D card library, Liquid Glass, keyboard controls, reduced motion support, and a single create button in the top bar."
        ],
        "zh": [
          "3D 笔记库现在是笔记的默认视图。拖动浏览，点卡片打开对应笔记，也可以点“← Notes”回到普通笔记库。搜索结果仍以列表显示。",
          "修复了深色和实心侧栏中选中项几乎看不见的问题（比如手机上的 Homework）。选中的文字、图标和数量标记现在是浅色，配半透明高亮。",
          "包含 V8.1.41 的笔记更新：3D 卡片库、液态玻璃、键盘操作、减少动态效果支持，以及顶栏的新建按钮。"
        ]
      }
    },
    {
      "build": "2026-11-28.70",
      "version": "V8.1.41",
      "date": "2026-11-28",
      "channel": "release",
      "title": {
        "en": "V8.1.41: Readable selected item, 3D notes library, new note button",
        "zh": "V8.1.41：选中项改为高亮、3D 笔记库、新建笔记按钮"
      },
      "notes": {
        "en": [
          "Fixed selected navigation items turning into an unreadable black bar. They now use a see-through highlight in your accent color on every device.",
          "Added a 3D library to Notes: a slowly rotating ring of glass cards, one per note. Drag to spin it and tap a card to open it.",
          "The 3D library works on phones, tablets, and computers and follows your Liquid Glass theme.",
          "A + button for new notes now appears in the top bar while Notes is open, and only there.",
          "Includes earlier fixes: the bar background clipped to its rounded shape, calendar +N rows that grow with their content, adjustable see-through glass, and the new Tools icon."
        ],
        "zh": [
          "修复了导航选中项变成黑色块、看不清文字的问题。现在所有设备上都是半透明的主题色高亮。",
          "笔记新增 3D 笔记库：一圈缓慢旋转的玻璃卡片，每篇笔记一张。可以拖动转圈，点卡片打开。手机、平板和电脑都能用，并跟随液态玻璃主题。",
          "打开笔记时顶栏会出现一个新建笔记的 + 按钮，其他页面不显示。",
          "包含之前的修复：栏背景按圆角裁切、日历 +N 行随内容变高、可调的高透明玻璃，以及新的工具图标。"
        ]
      }
    },
    {
      "build": "2026-11-28.69",
      "version": "V8.1.40",
      "date": "2026-11-28",
      "channel": "release",
      "title": {
        "en": "V8.1.40: New Tools icon, bottom bar rounded like the top bar",
        "zh": "V8.1.40：新工具图标、底栏圆角与顶栏一致"
      },
      "notes": {
        "en": [
          "Tools now has its own four-point spark icon on every device, different from the Timetable grid icon.",
          "Fixed the bottom bar's rounded corners not showing on some devices. They now match the top bar on every device and navigation style.",
          "Includes V8.1.38: the rounded bar background, calendar +N rows that grow with their content, and Liquid Glass in Notes."
        ],
        "zh": [
          "工具在所有设备上使用自己的四角星图标，和课表的网格图标区分开。",
          "修复了部分设备上底栏圆角不显示的问题。现在所有设备和导航样式下，底栏圆角都和顶栏一致。",
          "包含 V8.1.38 的修复：栏背景按圆角显示、日历 +N 行随内容变高，以及笔记的液态玻璃。"
        ]
      }
    },
    {
      "build": "2026-11-28.68",
      "version": "V8.1.39",
      "date": "2026-11-28",
      "channel": "release",
      "title": {
        "en": "V8.1.39: New Tools icon, bottom bar matches the top bar",
        "zh": "V8.1.39：新工具图标、底栏与顶栏一致"
      },
      "notes": {
        "en": [
          "Tools now has its own four-point spark icon on every device instead of sharing the Timetable grid icon.",
          "The bottom bar now has the same rounded corners and see-through blurred glass as the top bar: slightly rounded, not a capsule.",
          "Includes V8.1.38: the rounded bar background, calendar +N rows that grow with their content, and Liquid Glass in Notes."
        ],
        "zh": [
          "工具在所有设备上换成自己的四角星图标，不再和课表共用网格图标。",
          "底栏的圆角和半透明模糊玻璃与顶栏一致：适度圆角，而不是完整的胶囊形。",
          "包含 V8.1.38 的修复：栏背景按圆角显示、日历 +N 行随内容变高，以及笔记的液态玻璃。"
        ]
      }
    },
    {
      "build": "2026-11-28.67",
      "version": "V8.1.38",
      "date": "2026-11-28",
      "channel": "release",
      "title": {
        "en": "V8.1.38: Rounded phone bar fix, new Tools icon",
        "zh": "V8.1.38：手机底栏圆角修复、新工具图标"
      },
      "notes": {
        "en": [
          "Fixed the phone bottom bar never looking rounded. Its background was drawn with square corners on top of the rounded shape; it is now cut to the rounded shape in every navigation style.",
          "The Tools icon is now the same simple grid icon on phones, computers, and iPad. The wrench icon is gone.",
          "Notes uses Liquid Glass with a soft shine, and long note titles no longer overflow on narrow screens, including 320px.",
          "Includes earlier fixes: six tabs in the bottom bar with no More tab, calendar +N rows that grow with their content, adjustable see-through glass, and the Timetable tab keeps its name."
        ],
        "zh": [
          "修复了手机底栏一直不显示圆角的问题。原因是背景在圆角上又画了一层直角，现在所有导航样式下背景都会按圆角裁切。",
          "工具图标在手机、电脑和 iPad 上统一为一个简洁的网格图标，去掉了扳手图标。",
          "笔记使用带柔和光泽的液态玻璃，窄屏（包括 320px）上长标题不再溢出。",
          "包含之前的修复：底栏六个直接入口、没有 More，日历 +N 行随内容变高，可调的高透明玻璃，课表标签保持原名。"
        ]
      }
    },
    {
      "build": "2026-11-28.66",
      "version": "V8.1.37",
      "date": "2026-11-28",
      "channel": "release",
      "title": {
        "en": "V8.1.37: Glass look restored, calendar counters fixed, Study button moved",
        "zh": "V8.1.37：恢复玻璃效果、修复日历计数、移动复习按钮"
      },
      "notes": {
        "en": [
          "Restored the see-through glass look on cards, tiles, search, selected items and Notes. You can adjust it in Appearance.",
          "Notes now uses the same see-through background as the rest of the planner instead of a white page.",
          "Fixed the phone calendar cutting off +N counters: rows now grow to fit their content.",
          "Moved the Study button off the planner's top bar into the Notes action row, next to Create. Create stays where it was.",
          "The bottom bar is now a rounded glass pill on every navigation style, with a grid icon for Tools, six direct tabs and no More menu."
        ],
        "zh": [
          "卡片、磁贴、搜索框、选中项和 Notes 恢复了半透明的玻璃效果，可以在外观设置里调节。",
          "Notes 现在和规划器其他页面使用同样的透明背景，不再是一张白色页面。",
          "修复了手机日历把 +N 计数截掉的问题，日历行高现在会随内容变高。",
          "复习按钮从规划器顶栏移到了 Notes 自己的操作栏，放在新建旁边，新建按钮位置不变。",
          "所有导航样式的底栏都改为圆角玻璃胶囊，Tools 使用网格图标，六个入口可直接点击，没有 More 菜单。"
        ]
      }
    },
    {
      "build": "2026-11-28.65",
      "version": "V8.1.36",
      "date": "2026-11-28",
      "channel": "release",
      "title": {
        "en": "V8.1.36: Notes bar removed on phones, more transparent glass",
        "zh": "V8.1.36：手机端去掉 Notes 独立导航栏、玻璃更透明"
      },
      "notes": {
        "en": [
          "On phones, Notes no longer has its own navigation bar. While Notes is open, Create and Study appear on the planner's top bar.",
          "The default glass is more transparent (the old default looked like frosted plastic). The Appearance sliders still adjust it everywhere, including Notes.",
          "The Timetable tab keeps its name and is not renamed to Plan.",
          "Also includes earlier fixes: six direct tabs with no More menu, the welcome animation not replaying, text wrapping at whole words, and duplicate subjects merging on every sync."
        ],
        "zh": [
          "手机上的 Notes 不再有自己的导航栏。打开 Notes 时，新建和复习按钮显示在规划器的顶栏上。",
          "默认玻璃效果更透明了（之前的默认值看起来像磨砂塑料）。外观设置里的滑块仍可调节所有页面，包括 Notes。",
          "Timetable 选项卡保留原名，不会改成 Plan。",
          "包含之前的修复：六个直接入口、没有 More 菜单，启动动画不再重播，文字按完整单词换行，每次同步都会合并同名科目。"
        ]
      }
    },
    {
      "build": "2026-11-28.64",
      "version": "V8.1.35",
      "date": "2026-11-28",
      "channel": "release",
      "title": {
        "en": "V8.1.35: Text wrapping fixed, clear-subjects button on the Subjects card",
        "zh": "V8.1.35：修复文字换行、科目卡片新增清空按钮"
      },
      "notes": {
        "en": [
          "Fixed text breaking after one or two letters per line across the app. Words now stay whole, and only very long strings with no spaces wrap mid-word. This applies to the planner and Notes on all devices.",
          "Added a trash button to the Subjects card header that clears the whole subject list, on every platform. The link at the bottom of the list is still there.",
          "Also includes V8.1.34: the rounded glass bottom bar on every navigation style, six direct tabs with no More menu, and the Appearance glass settings applying to Notes."
        ],
        "zh": [
          "修复了全应用文字一两个字就换行的问题。现在单词保持完整，只有没有空格的超长字符串才会在中间换行。规划器和 Notes 在所有设备上都已修复。",
          "科目卡片标题栏新增垃圾桶按钮，可以清空整个科目列表，各平台都有。列表底部的链接仍然保留。",
          "包含 V8.1.34：所有导航样式都使用圆角玻璃底栏，六个直接入口、没有 More 菜单，外观里的玻璃设置对 Notes 生效。"
        ]
      }
    },
    {
      "build": "2026-11-28.63",
      "version": "V8.1.34",
      "date": "2026-11-28",
      "channel": "release",
      "title": {
        "en": "V8.1.34: Rounded bottom bar on every navigation style",
        "zh": "V8.1.34：所有导航样式都使用圆角底栏"
      },
      "notes": {
        "en": [
          "The rounded glass bottom bar now shows on phones with every navigation style, not only Float. Phones whose setting had switched to Classic or Rail were stuck with a flat bar.",
          "Also includes V8.1.32 and V8.1.33: six direct tabs with no More menu, glass Notes with one continuous background, the Appearance glass settings applying to Notes, and calendar spacing fixes."
        ],
        "zh": [
          "圆角玻璃底栏现在在手机的所有导航样式下都会显示，不只是 Float。之前导航设置变成 Classic 或 Rail 的手机只能显示平底栏。",
          "包含 V8.1.32 和 V8.1.33：六个直接入口、没有 More 菜单，Notes 改为玻璃样式并使用连续背景，外观玻璃设置对 Notes 生效，日历间距修复。"
        ]
      }
    },
    {
      "build": "2026-11-28.62",
      "version": "V8.1.33",
      "date": "2026-11-28",
      "channel": "release",
      "title": {
        "en": "V8.1.33: Appearance glass settings now apply to Notes",
        "zh": "V8.1.33：外观玻璃设置对 Notes 生效"
      },
      "notes": {
        "en": [
          "The glass settings in Appearance (blur, opacity, saturation) now also apply to Notes on every device. Changes show up right away, as they do in the planner.",
          "Also includes V8.1.32: the rounded glass bottom bar with six direct tabs and no More menu, glass Notes with one continuous background, calendar spacing fixes, and softer text on the Today cover."
        ],
        "zh": [
          "外观里的玻璃设置（模糊、不透明度、饱和度）现在在所有设备上也会作用于 Notes，调节后立刻生效，和规划器一样。",
          "包含 V8.1.32：圆角玻璃底栏、六个直接入口、没有 More 菜单，Notes 改为玻璃样式并使用连续背景，日历间距修复，Today 封面文字更柔和。"
        ]
      }
    },
    {
      "build": "2026-11-28.61",
      "version": "V8.1.32",
      "date": "2026-11-28",
      "channel": "release",
      "title": {
        "en": "V8.1.32: Rounded glass bottom bar, glass Notes, calendar spacing",
        "zh": "V8.1.32：圆角玻璃底栏、Notes 玻璃样式、日历间距"
      },
      "notes": {
        "en": [
          "The bottom bar is now a fully rounded pill with a more visible glass effect, and the Tools tab uses a grid icon. The More menu is still gone.",
          "Notes now uses glass on every panel, card, list row, dialog and editor, with one continuous background and no white blocks.",
          "Calendar cells have more spacing, with smaller entries.",
          "The Today cover has softer, easier-to-read text and glass count badges.",
          "Also includes earlier fixes: six direct tabs with no More menu, the welcome animation not replaying, duplicate subjects merging on every sync, and the start-up sync warning."
        ],
        "zh": [
          "底栏改为完整圆角的胶囊，玻璃效果更明显，Tools 使用网格图标。More 菜单仍然取消。",
          "Notes 的面板、卡片、列表行、弹窗和编辑器全部改为玻璃样式，背景连成一片，不再有白色色块。",
          "日历格子之间留出了间距，条目变小了。",
          "Today 封面的文字更柔和、更容易读，计数标签也改为玻璃样式。",
          "包含之前的修复：六个直接入口、没有 More 菜单，启动动画不再重播，每次同步都会合并同名科目，启动时同步失败会提示。"
        ]
      }
    },
    {
      "build": "2026-11-28.60",
      "version": "V8.1.31",
      "date": "2026-11-28",
      "channel": "release",
      "title": {
        "en": "V8.1.31: Rounded glass bottom bar back, More menu removed",
        "zh": "V8.1.31：恢复圆角玻璃底栏、取消 More 菜单"
      },
      "notes": {
        "en": [
          "The phone bottom bar is back to the original rounded glass pill.",
          "Removed the More menu: Grades and Tools are now tabs on the bottom bar, so nothing opens a pop-up.",
          "Fixed the bar's centering, width and corner rounding so the pill shape displays correctly.",
          "Also includes the V8.1.28 and V8.1.29 fixes: the welcome animation no longer replays at random, calendar +N counters are not cut off, the home homework list is a short three-row summary, and Notes uses one consistent glass style."
        ],
        "zh": [
          "手机底栏恢复为最初的圆角玻璃胶囊。",
          "取消了 More 菜单：Grades 和 Tools 直接放在底栏上，点击后不会再弹出浮层。",
          "修正了底栏的居中、宽度和圆角，胶囊形状能正确显示。",
          "包含 V8.1.28 和 V8.1.29 的修复：启动动画不再随机重播，日历 +N 计数不会被截掉，首页作业列表改为三行摘要，Notes 统一使用一种玻璃样式。"
        ]
      }
    },
    {
      "build": "2026-11-28.59",
      "version": "V8.1.30",
      "date": "2026-11-28",
      "channel": "release",
      "title": {
        "en": "V8.1.30: Fixed the flat bottom bar not applying",
        "zh": "V8.1.30：修复平底栏不生效的问题"
      },
      "notes": {
        "en": [
          "Fixed the bottom bar not switching to the flat style: an old rounded-bar style kept overriding it. The bar is now full width with square corners, flush with the screen edge, with readable labels.",
          "The More menu still opens as a glass panel.",
          "Also includes the V8.1.28 fixes: the welcome animation no longer replays at random, calendar +N counters are not cut off, the home homework list is a short three-row summary, and Notes uses one consistent glass style."
        ],
        "zh": [
          "修复了底栏一直没有变成平底样式的问题：一条旧的圆角样式一直把它覆盖掉。现在底栏是全宽、直角、贴着屏幕边缘的，标签清晰可读。",
          "More 菜单仍然以玻璃面板打开。",
          "包含 V8.1.28 的修复：启动动画不再随机重播，日历 +N 计数不会被截掉，首页作业列表改为三行摘要，Notes 统一使用一种玻璃样式。"
        ]
      }
    },
    {
      "build": "2026-11-28.58",
      "version": "V8.1.29",
      "date": "2026-11-28",
      "channel": "release",
      "title": {
        "en": "V8.1.29: Original flat bottom bar restored",
        "zh": "V8.1.29：恢复最初的平底栏"
      },
      "notes": {
        "en": [
          "The phone bottom bar is back to the original layout from before the floating pill: full width, flush with the screen edge, with readable labels and a normal-sized tap area.",
          "The More menu still opens as a glass panel with a soft animation.",
          "Also includes the V8.1.28 fixes: the welcome animation no longer replays at random, calendar +N counters are not cut off, the home homework list is a short three-row summary, and Notes uses one consistent glass style."
        ],
        "zh": [
          "手机底栏恢复为浮动胶囊之前的最初样子：全宽、贴着屏幕边缘，标签清晰，点击区域大小正常。",
          "More 菜单仍然以玻璃面板打开，带一段柔和的动画。",
          "包含 V8.1.28 的修复：启动动画不再随机重播，日历 +N 计数不会被截掉，首页作业列表改为三行摘要，Notes 统一使用一种玻璃样式。"
        ]
      }
    },
    {
      "build": "2026-11-28.57",
      "version": "V8.1.28",
      "date": "2026-11-28",
      "channel": "release",
      "title": {
        "en": "V8.1.28: Welcome animation fix, glass More menu, calendar counters",
        "zh": "V8.1.28：修复启动动画重播、More 菜单改为玻璃面板、日历计数"
      },
      "notes": {
        "en": [
          "The phone bottom bar is back to the floating layout, with adjusted text size and spacing.",
          "The More menu now opens as a glass panel instead of a white block over the calendar.",
          "Fixed the V8 welcome animation replaying on random launches, including after force-quitting during the animation or skipping the name prompt.",
          "Notes now uses one consistent glass style on every panel, card, list row and the editor, matching the rest of the app.",
          "Calendar cells keep the +N counter visible, and phone calendar cells are less crowded.",
          "The home homework list is now a short three-row summary."
        ],
        "zh": [
          "手机底栏恢复为浮动样式，只调整了字号和间距。",
          "More 菜单改为玻璃面板，不再是压在日历上的白色方块。",
          "修复了 V8 启动动画在随机启动时重播的问题，动画中途强制退出或跳过取名后也不会再出现。",
          "Notes 的面板、卡片、列表行和编辑器统一使用同一种玻璃样式，和应用其他页面一致。",
          "日历格子里的 +N 计数始终可见，手机上的日历格子不再那么拥挤。",
          "首页作业列表改为三行摘要。"
        ]
      }
    },
    {
      "build": "2026-11-27.56",
      "version": "V8.1.27",
      "date": "2026-11-27",
      "channel": "release",
      "title": {
        "en": "V8.1.27: Calendar counter fix, interactive 67 easter egg, no duplicate subjects",
        "zh": "V8.1.27：日历计数修复、67 彩蛋可互动、防止重复科目"
      },
      "notes": {
        "en": [
          "Fixed calendar cells cutting off the \"+N more\" counter. On phones, cells show two entries plus the counter.",
          "Added a little more space between icons and labels in the bottom bar.",
          "The 67 easter egg is interactive: tap a floating 67 and it splits in two, up to 80. The Stop 67 button always stays on top.",
          "In Notes, list rows, dialogs, the colour palette, the reader bar, text fields and the dimmed overlay now use the planner's glass style.",
          "You can no longer create the same subject twice: saving a subject whose name or Chinese name already exists is blocked with a message.",
          "Each subject row has a quick toggle to show or hide it in Notes."
        ],
        "zh": [
          "修复了日历格子把“+N 更多”计数截掉的问题。手机上每格显示两条内容加计数。",
          "底栏图标和文字之间多留了一点空间。",
          "67 彩蛋可以互动了：点一下漂浮的 67，它会分成两个，最多 80 个。“停止 67”按钮始终显示在最上层。",
          "Notes 里的列表行、弹窗、配色面板、阅读工具栏、输入框和半透明遮罩都改为规划器的玻璃样式。",
          "不会再误建重复科目：保存的科目名称或中文名已存在时，会提示并阻止保存。",
          "每个科目行新增开关，可以快速在 Notes 中显示或隐藏该科目。"
        ]
      }
    },
    {
      "build": "2026-11-27.55",
      "version": "V8.1.26",
      "date": "2026-11-27",
      "channel": "release",
      "title": {
        "en": "V8.1.26: Duplicate subjects merge after sync, Notes inside planner, custom colours",
        "zh": "V8.1.26：同步后合并重复科目、Notes 融入规划器、自定义颜色"
      },
      "notes": {
        "en": [
          "Duplicate subjects are now matched by any of their names (English name, Chinese name or older title) and merged right after every sync, not only at launch. Lessons and homework move to the remaining subject.",
          "On phones, Notes no longer shows a second app bar; its navigation is a small toolbar inside the tool.",
          "Notes now shows the planner's background through its glass, including the editor's page, toolbar and panels.",
          "A custom colour now tints the background and surfaces in shades of that colour, like the built-in themes, instead of adding a flat grey layer.",
          "Text in phone settings rows now uses the full row width instead of being squeezed next to the control."
        ],
        "zh": [
          "重复科目现在按任意名称识别（英文名、中文名或旧版标题），并且每次同步后立即合并，不只在启动时。课表和作业会转到保留下来的科目。",
          "手机上的 Notes 不再显示第二个应用顶栏，导航改为工具内的小工具条。",
          "Notes 的玻璃会透出规划器的背景，编辑器的页面、工具栏和面板也一样。",
          "自定义颜色现在会用这个颜色的不同深浅来给背景和各层界面着色，和内置主题一样，不再只是加一层灰色。",
          "手机设置里每一行的文字现在占满整行，不会再被旁边的开关挤成几个词一行。"
        ]
      }
    },
    {
      "build": "2026-11-27.54",
      "version": "V8.1.25",
      "date": "2026-11-27",
      "channel": "release",
      "title": {
        "en": "V8.1.25: Update check every minute, all addresses on the same version",
        "zh": "V8.1.25：每分钟检查更新、所有地址版本一致"
      },
      "notes": {
        "en": [
          "The app now checks for updates every 60 seconds while open and whenever you return to it, so a home-screen app or browser tab left open for days still sees a new version within a minute.",
          "Choosing Later still hides the update prompt for 12 hours.",
          "All three app addresses (main, backup, and the original address used by the oldest installs) now serve the same version, so every installed device can update online without reinstalling."
        ],
        "zh": [
          "应用打开时每 60 秒检查一次更新，切回应用时也会立刻检查。主屏幕应用或开了好几天的浏览器标签页也能在一分钟内看到新版本。",
          "选择“稍后”后，12 小时内仍不会再提示。",
          "三个应用地址（主站、备用站，以及最早安装的设备使用的原始地址）现在都是同一个版本，所有已安装的设备都能在线更新，不用重装。"
        ]
      }
    },
    {
      "build": "2026-11-27.53",
      "version": "V8.1.24",
      "date": "2026-11-27",
      "channel": "release",
      "title": {
        "en": "V8.1.24: Full-width phone bar, homework on the home page, glass Notes editor",
        "zh": "V8.1.24：手机全宽底栏、首页显示作业、Notes 编辑器玻璃样式"
      },
      "notes": {
        "en": [
          "The phone bottom bar is back to a full-width bar with correctly sized labels. Labels are no longer squeezed or cut off.",
          "The phone home page now shows due and overdue homework right under the greeting.",
          "The Notes editor and reader now use the planner's glass style for the page, toolbar and panels.",
          "Includes the V8.1.23 fixes: duplicate subject merging, blank subject cleanup, removal of leftover subject pages in Notes, and the start-up sync warning."
        ],
        "zh": [
          "手机底栏恢复为全宽样式，标签字号合适，不再被挤压或截断。",
          "手机首页在问候语下方直接显示今天到期和已逾期的作业。",
          "Notes 的编辑器和阅读器的页面、工具栏和面板都改为规划器的玻璃样式。",
          "包含 V8.1.23 的修复：合并同名科目、清理空白科目、清理 Notes 中遗留的科目页、启动时同步失败提示。"
        ]
      }
    },
    {
      "build": "2026-11-27.52",
      "version": "V8.1.23",
      "date": "2026-11-27",
      "channel": "release",
      "title": {
        "en": "V8.1.23: Duplicate subjects merged, Notes matches the planner, sync at start-up",
        "zh": "V8.1.23：合并重复科目、Notes 与规划器统一、启动即同步"
      },
      "notes": {
        "en": [
          "Subjects with the same name (any capitalisation, with or without the Chinese name) are now merged at every launch. The most recently edited one is kept, and its lessons and homework move over.",
          "Leftover subject pages in Notes are removed the same way; their notes move to No subject.",
          "Notes no longer shows the separate Folio name. It uses the planner's glass look and accent colour and follows the planner's theme, including switching between light and dark with the system when the theme is set to Auto.",
          "Notes now only reads lessons and subjects from the planner. Homework and grades stay on the planner's own pages.",
          "Removing a subject in Notes only hides it in Notes. The subject, its lessons and its homework stay everywhere else, and adding or editing still syncs.",
          "Paired devices now sync as soon as the app opens. If that first sync can't reach the server, the app tells you that you're seeing the copy saved on this device, and keeps retrying."
        ],
        "zh": [
          "同名科目（不分大小写，有没有中文名都算）现在每次启动都会自动合并。保留最近编辑的那一个，课表和作业会转过去。",
          "Notes 里遗留的科目页也会同样清理，里面的笔记会移到“未分配科目”。",
          "Notes 不再显示单独的 Folio 名称，使用规划器的玻璃样式和主题色，跟随规划器主题；主题设为自动时，也会随系统切换浅色和深色。",
          "Notes 现在只从规划器读取课程和科目，作业和成绩留在规划器自己的页面里。",
          "在 Notes 里删除科目只会在 Notes 中隐藏它。这个科目、它的课程和作业在其他地方都不受影响，添加和编辑照常同步。",
          "已配对的设备打开应用后会立即同步。如果第一次同步连不上服务器，应用会提示你当前看到的是本机保存的内容，并自动重试。"
        ]
      }
    },
    {
      "build": "2026-11-25.51",
      "version": "V8.1.22",
      "date": "2026-11-25",
      "channel": "release",
      "title": {
        "en": "V8.1.22: Compact phone week view, text wrapping, Bokeh background removed",
        "zh": "V8.1.22：手机周视图更紧凑、长文字换行、移除 Bokeh 背景"
      },
      "notes": {
        "en": [
          "The phone week view now shows the seven dates in one compact row, with the selected day's details below it, instead of seven full day columns stacked.",
          "Long homework titles and subject names now wrap on narrow screens, and homework filters are easier to reach.",
          "Removed the blur effect from each homework card on phones to reduce lag.",
          "Removed the white-circle Bokeh background from the options. If you were using it, it is replaced with a version without the circles.",
          "Installed phone apps now pick up the new planner version correctly."
        ],
        "zh": [
          "手机周视图改为一行紧凑的七天日期，选中那天的详情显示在下方，不再把七整列日程上下叠在一起。",
          "长作业标题和长科目名在窄屏上会正常换行，作业筛选也更容易找到。",
          "手机上的作业卡片去掉了每行单独的模糊效果，减少卡顿。",
          "白色圆斑的 Bokeh 背景已从选项中移除。正在使用它的设备会换成没有圆斑的版本。",
          "已安装到手机上的应用现在能正确获取新版规划器。"
        ]
      }
    },
    {
      "build": "2026-11-20.50",
      "version": "V8.1.21",
      "date": "2026-11-20",
      "channel": "release",
      "title": {
        "en": "V8.1.21: Blank subjects fixed, easier timetable import, clear subject list",
        "zh": "V8.1.21：修复空白科目、课表导入更简单、一键清空科目"
      },
      "notes": {
        "en": [
          "Fixed lots of blank subjects appearing: timetable import no longer creates a subject from an empty cell, and extra spaces are trimmed from subject names.",
          "Existing blank subjects are removed at launch, or given a name if a lesson or homework still uses them.",
          "Timetable import no longer requires ticking OK on every row. You can still fix cells in the review grid, and any row with a subject name is imported.",
          "Added a button in Subjects that clears the whole subject list. It deletes subjects and timetable lessons but keeps all homework and grades, and saves a backup first so you can undo it.",
          "Deleting a subject now saves a backup first, as importing and clearing already did."
        ],
        "zh": [
          "修复了出现大量空白科目的问题：课表导入不再把空单元格变成科目，科目名前后多余的空格会被去掉。",
          "已有的空白科目会在启动时删除；如果还有课程或作业在用，会给它起一个名字。",
          "课表导入不用再逐行点确认。核对表格仍可用来修改单元格，填了科目名的行都会直接导入。",
          "科目工具新增清空整个科目列表的按钮。它会删除科目和课表课程，但保留所有作业和成绩，并且会先备份，可以撤销。",
          "删除科目前现在也会先备份，和导入、清空一样。"
        ]
      }
    },
    {
      "build": "2026-11-19.49",
      "version": "V8.1.20",
      "date": "2026-11-19",
      "channel": "release",
      "title": {
        "en": "V8.1.20: Subject and timetable details stay in sync",
        "zh": "V8.1.20：科目和课表信息保持一致"
      },
      "notes": {
        "en": [
          "Fixed subject and timetable details getting out of sync: changing a subject's teacher or room now updates every lesson of that subject, including A/B week lessons.",
          "Lessons you changed on purpose, like a different room for one period, keep their change when you edit the subject.",
          "When you edit a lesson's teacher or room, you can now choose to change only that lesson or every lesson of the subject in all weeks."
        ],
        "zh": [
          "修复了科目和课表信息对不上的问题：在科目里修改老师或教室后，这门课在课表里的所有课程都会更新，包括单双周课程。",
          "你单独改过的某一节（比如某节课换了教室）在修改科目时会保留原样。",
          "在课表里修改某节课的老师或教室时，可以选择只改这一节，或者改这门课所有周次的全部课程。"
        ]
      }
    },
    {
      "build": "2026-11-18.48",
      "version": "V8.1.19",
      "date": "2026-11-18",
      "channel": "release",
      "title": {
        "en": "V8.1.19: Fixed the iPad blank page when offline",
        "zh": "V8.1.19：修复 iPad 离线时页面空白"
      },
      "notes": {
        "en": [
          "Fixed the iPad error \"FetchEvent respondWith(): Returned response is null\", which left a blank page when there was no network and nothing saved offline. The app now shows an offline page with a Retry button instead.",
          "To get this fix on a home-screen app, fully close it (swipe it away) and reopen it while you're online."
        ],
        "zh": [
          "修复了 iPad 报错“FetchEvent respondWith(): Returned response is null”：没有网络、又没有离线缓存时，页面会变成空白。现在会显示一个带重试按钮的离线页面。",
          "主屏幕应用要拿到这个修复：在联网时把应用完全关掉（上滑划掉），再重新打开。"
        ]
      }
    },
    {
      "build": "2026-11-18.47",
      "version": "V8.1.18",
      "date": "2026-11-18",
      "channel": "release",
      "title": {
        "en": "V8.1.18: Gentler start-up recovery, longer loading screen",
        "zh": "V8.1.18：启动恢复更稳妥、加载画面时间更长"
      },
      "notes": {
        "en": [
          "Fixed the start-up recovery from V8.1.17 clearing the offline copy during slow but working loads, which made home-screen apps download everything again on each launch.",
          "Start-up recovery now waits 15 seconds, only acts after the page has finished loading, and clears the offline copy at most once per version.",
          "On slow connections the loading screen now stays up for up to 20 seconds instead of 6, so you see a spinner instead of a blank screen.",
          "Both sync servers were checked after a server restart; pairing and synced data are intact."
        ],
        "zh": [
          "修复了 V8.1.17 的启动恢复功能在网络慢但正常加载时误清离线缓存的问题，这会让主屏幕应用每次启动都重新下载。",
          "启动恢复现在会等 15 秒，只在页面加载完成后才处理，每个版本最多清一次离线缓存。",
          "网络慢时，启动画面最长显示 20 秒（之前是 6 秒），你会看到加载动画而不是空白屏幕。",
          "服务器重启后检查了两个同步服务器，配对和同步数据都完好。"
        ]
      }
    },
    {
      "build": "2026-11-17.46",
      "version": "V8.1.17",
      "date": "2026-11-17",
      "channel": "release",
      "title": {
        "en": "V8.1.17: iPad black screen fix, letter grades for exams, A+ at 95.5%",
        "zh": "V8.1.17：修复 iPad 黑屏、考试可填等级、A+ 改为 95.5%"
      },
      "notes": {
        "en": [
          "Fixed the black screen some iPads showed at launch. If the app fails to load, it now clears its offline copy (never your data) and reloads once.",
          "If it still fails, a safe-mode screen offers Reload, Clear caches and Export my data buttons.",
          "Midterm and final exams can now be entered as a number or a letter grade, chosen per record. Other work takes numbers, with an optional letter label.",
          "A+ now starts at 95.5%. All grade scales, badges and conversions use the new cutoff.",
          "When a number average includes letter-only grades, the app now asks what value to count them as: the middle of the range, the lower or upper bound, your own number, or the value of the letter average.",
          "The GPA Calculator now accepts letter grades, and you can choose which average is shown first on the Grades page.",
          "The 67 easter egg moved to the bottom of Calendar and Settings. It now makes rainbow 67s bounce across the screen, turns numbers into 67 and shows variations of \"six seven\". The red Stop 67 button at the top undoes all of it."
        ],
        "zh": [
          "修复了部分 iPad 启动黑屏的问题。如果界面加载失败，应用会清除离线缓存（不会动你的数据）并自动重新加载一次。",
          "如果还是失败，会显示安全模式页面，提供重新加载、清除缓存和导出数据三个按钮。",
          "期中和期末成绩现在可以填分数或等级，每条记录单独选择。其他作业填分数，可以另加一个等级标记。",
          "A+ 的分数线改为 95.5%，所有成绩标尺、标记和换算都已同步。",
          "分数平均里有只填了等级的成绩时，应用会问你按多少分计算：区间中间值、下限、上限、自己填一个数，或者用等级平均对应的分数。",
          "GPA 计算器可以直接输入等级，成绩页可以选择优先显示哪种平均。",
          "67 彩蛋移到了 Calendar 和设置页底部。现在会有彩虹色的 67 在屏幕上弹来弹去，数字变成 67，还会出现各种写法的 six seven。点顶部红色的“停止 67”按钮即可全部还原。"
        ]
      }
    },
    {
      "build": "2026-11-16.45",
      "version": "V8.1.16",
      "date": "2026-11-16",
      "channel": "release",
      "title": {
        "en": "V8.1.16: SHSID GPA calculator rebuilt, 67 easter egg",
        "zh": "V8.1.16：按上中国际课程重做 GPA 计算器、67 彩蛋"
      },
      "notes": {
        "en": [
          "Rebuilt the GPA Calculator for SHSID Grades 7 to 12: real course lists, S/S+/H/H+ levels per subject, AP, A-Level and IB tracks, IB scores from 1 to 7, TOK/EE points, and credit-weighted semester averages.",
          "Levels are filtered by grade and subject, so options that don't exist, such as AP in Grade 8 or H+ for a course that doesn't offer it, are not shown.",
          "Added the 67 easter egg: a small trigger in the GPA Calculator with an explanation before it starts, a Stop 67 button, and an Appearance setting to bring the trigger back if you delete it. It doesn't change any planner data.",
          "Tested sync for a device that comes back after two days offline: it catches up from the server without losing records or bringing back deleted ones."
        ],
        "zh": [
          "按上中国际 7 到 12 年级重做了 GPA 计算器：真实的课程组合、每科可选的 S、S+、H、H+ 班型，AP、A-Level 和 IB 路线，IB 1 到 7 分，TOK/EE 加分，以及按学分加权的学期平均。",
          "班型按年级和科目筛选，不存在的选项不会出现，比如 8 年级的 AP，或者没有开设 H+ 的课程的 H+。",
          "新增 67 彩蛋：GPA 计算器里有一个小入口，开启前会先说明，有“停止 67”按钮；入口删掉后可以在外观设置里找回。不会修改任何规划器数据。",
          "测试了一台设备离线两天后重新上线的情况：它能从服务器同步到最新内容，不会丢数据，也不会让已删除的内容重新出现。"
        ]
      }
    },
    {
      "build": "2026-11-05.41",
      "version": "V8.1.15",
      "date": "2026-11-05",
      "channel": "release",
      "title": {
        "en": "V8.1.15: Fixed missing update notices",
        "zh": "V8.1.15：修复收不到更新提示的问题"
      },
      "notes": {
        "en": [
          "Fixed the app sometimes saying no update was available when there was one, caused by a mix of old and new cached files.",
          "The version number shown now matches the code actually running, including in the slow-network version.",
          "Installing an update still backs up your data first and only clears cached files.",
          "Includes the V8.1.14 timetable changes: the A/B week switch and recovery, A/B week import, and weekly switching after you set the current week."
        ],
        "zh": [
          "修复了新旧缓存文件混在一起时，应用误报“已是最新版本”、导致无法更新的问题。",
          "显示的版本号现在和实际运行的代码一致，弱网版本也一样。",
          "安装更新前仍会先备份数据，只清除缓存文件，不动课表和其他记录。",
          "包含 V8.1.14 的课表改动：单双周切换和恢复、单双周导入，以及手动设定本周后每周自动切换。"
        ]
      }
    },
    {
      "build": "2026-11-05.40",
      "version": "V8.1.14",
      "date": "2026-11-05",
      "channel": "release",
      "title": {
        "en": "V8.1.14: A/B week switch back, A/B week import, old lessons recovered",
        "zh": "V8.1.14：恢复单双周切换、支持单双周导入、找回旧课程"
      },
      "notes": {
        "en": [
          "The A/B week switch is always shown on Timetable. Once you set the current week, it switches automatically every Monday.",
          "Timetable import keeps A/B week lessons and turns on weekly switching. Files with only A/B lessons open with an A/B week preview.",
          "Every-week lessons and A/B week lessons can now share the same period.",
          "If you already have A/B lessons, the switch comes back automatically.",
          "A one-time recovery brings back older A/B lessons still in this device's backups, without overwriting current lessons or restoring deleted ones. Damaged data files are left as they are."
        ],
        "zh": [
          "课表顶部始终显示单双周切换。手动设定本周是 A 周还是 B 周后，之后每周一会自动切换。",
          "课表导入会保留单双周课程，并自动开启每周切换。只有单双周课程的文件会直接打开对应的周预览。",
          "每周都有的课和单双周课现在可以放在同一节。",
          "已有单双周课程的话，切换按钮会自动恢复。",
          "更新时会做一次恢复，找回本机备份里还在的旧单双周课程，不会覆盖现有课程，也不会恢复已删除的内容。损坏的数据文件保持原样。"
        ]
      }
    },
    {
      "build": "2026-11-03.39",
      "version": "V8.1.13",
      "date": "2026-11-03",
      "channel": "release",
      "title": {
        "en": "V8.1.13: N and T keys type normally, typing kept during refresh",
        "zh": "V8.1.13：N 和 T 键正常输入、刷新时保留输入内容"
      },
      "notes": {
        "en": [
          "N and T now type normally in search boxes, note titles, the note editor, Markdown and Chinese input instead of triggering shortcuts. The shortcuts still work when you're not typing.",
          "Your cursor position and unsaved text in search boxes and editors now stay put when the app refreshes in the background, on phone, iPad and computer, including in Notes.",
          "Fixed a delayed title selection replacing the first character you typed.",
          "Fixed a delayed homework search redrawing a different page."
        ],
        "zh": [
          "在搜索框、笔记标题、笔记编辑器、Markdown 和中文输入法里，N 和 T 现在会正常打字，不再触发快捷键。不在输入时快捷键照常可用。",
          "应用在后台刷新时，搜索框和编辑器里的光标位置和还没保存的文字都会保留，手机、iPad 和电脑都一样，Notes 里也是。",
          "修复了标题延迟全选时把你输入的第一个字替换掉的问题。",
          "修复了作业搜索延迟返回时把别的页面重新绘制的问题。"
        ]
      }
    },
    {
      "build": "2026-11-03.38",
      "version": "V8.1.12",
      "date": "2026-11-03",
      "channel": "release",
      "title": {
        "en": "V8.1.12: More compact Notes home page, larger note dots",
        "zh": "V8.1.12：Notes 首页更紧凑、笔记圆点更好点"
      },
      "notes": {
        "en": [
          "The Notes home page now shows four recent notes, a search that looks inside note text, and compact subject cards. Each coloured dot still opens its note, without a long page of cards.",
          "Note dots on phones and tablets are larger and easier to tap.",
          "On narrow screens, subject names and buttons no longer squeeze into each other.",
          "Phone homework search keeps the keyboard open after a refresh, without taking focus from other fields."
        ],
        "zh": [
          "Notes 首页改为紧凑布局：最近四篇笔记、可以搜正文内容的搜索框，以及紧凑的科目卡片。每个彩色圆点仍然能打开对应的笔记，不用再翻一长页卡片。",
          "手机和平板上的笔记圆点点击区域更大，更容易点中。",
          "窄屏上科目名称和按钮不再互相挤在一起。",
          "手机作业搜索在刷新后保留键盘，也不会抢走其他输入框的焦点。"
        ]
      }
    },
    {
      "build": "2026-11-02.37",
      "version": "V8.1.11",
      "date": "2026-11-02",
      "channel": "release",
      "title": {
        "en": "V8.1.11: School PDF timetable import, Notes fixes, phone homework",
        "zh": "V8.1.11：学校 PDF 课表导入、Notes 修复、手机作业页"
      },
      "notes": {
        "en": [
          "School timetable PDFs now import from their table cells, keeping all 38 lesson rows and A/B week options, and you can review everything before it is saved.",
          "Photos and scans are read with OCR on your device, and you must confirm any text it isn't sure about.",
          "Fixed problems in Notes with creating notes, fast typing, managing subjects, uploads, search, saving, and exporting documents and images, on phone, iPad and computer.",
          "Fixed autofocus jumping away from a field you had already selected.",
          "On phones, homework courses stay expanded with a simple or detailed view, and advanced filters stay open while you choose."
        ],
        "zh": [
          "学校 PDF 课表现在按表格单元格导入，保留全部 38 节课和单双周课程，保存前可以先核对。",
          "照片和扫描件用本机 OCR 识别，识别不确定的文字必须由你确认。",
          "修复了 Notes 在新建笔记、快速输入、管理科目、上传、搜索、保存以及导出文档和图片时的问题，手机、iPad 和电脑都已修复。",
          "修复了自动聚焦把你已经选中的输入框抢走的问题。",
          "手机作业页的课程保持展开，可以切换简略或详细显示，选择高级筛选时不会自动收起。"
        ]
      }
    },
    {
      "build": "2026-11-02.36",
      "version": "V8.1.10",
      "date": "2026-11-02",
      "channel": "release",
      "title": {
        "en": "V8.1.10: Recovery of missing data, restore point before updating",
        "zh": "V8.1.10：找回丢失数据、更新前创建还原点"
      },
      "notes": {
        "en": [
          "If this device's data is missing or was left empty, the app now restores it from backups on the device, without bringing back things you deleted on purpose.",
          "Update now saves pending changes and creates a restore point before updating.",
          "A failed rescue copy no longer deletes older backups.",
          "Sync recovery now downloads everything before uploading, so an empty device can't overwrite your data with its empty state.",
          "Restored the original web app identity and the transfer of data from older desktop versions.",
          "Recovery can only bring back data that still exists in a backup on the device, a backup file or the paired server's copy."
        ],
        "zh": [
          "本机数据丢失或意外变空时，应用会从本机备份中恢复，不会把你主动删除的内容找回来。",
          "点击立即更新时，会先保存还没写入的修改，并创建更新前的还原点。",
          "救援副本保存失败时不会再删除旧备份。",
          "同步恢复现在先下载全部数据再上传，空设备不会先把空数据传上去覆盖你的内容。",
          "恢复了网页应用原来的身份，以及从旧版电脑端迁移数据的功能。",
          "能找回的数据仅限本机备份、备份文件或配对服务器上仍然存在的内容。"
        ]
      }
    },
    {
      "build": "2026-11-02.35",
      "version": "V8.1.9",
      "date": "2026-11-02",
      "channel": "release",
      "title": {
        "en": "V8.1.9: iPad home-screen app keeps the right address",
        "zh": "V8.1.9：iPad 主屏幕应用保留正确地址"
      },
      "notes": {
        "en": [
          "Adding the app to the home screen now keeps the correct main or backup address in its start link, shortcuts and icons, even after the access code in the link has been used.",
          "Update keeps the full current address and your data. Existing desktop and Android versions keep working."
        ],
        "zh": [
          "添加到主屏幕时，应用的启动地址、快捷方式和图标现在会保留正确的主站或备用站地址，即使链接里的访问码已经用过。",
          "立即更新会保留当前完整地址和本机数据。现有电脑和 Android 版本照常可用。"
        ]
      }
    },
    {
      "build": "2026-11-02.34",
      "version": "V8.1.8",
      "date": "2026-11-02",
      "channel": "release",
      "title": {
        "en": "V8.1.8: Fixed the incomplete-link page on iPad, updates keep your address",
        "zh": "V8.1.8：修复 iPad 链接不完整页面、更新保留地址"
      },
      "notes": {
        "en": [
          "Fixed iPad and home-screen launches stopping at an \"incomplete link\" page after the access login expired or when starting from the offline copy.",
          "Update now keeps the full current address and all your data, and can download the new version even after the old login has expired.",
          "Newly installed web apps keep the correct main or backup address in their start link, shortcuts and icons. Existing desktop and Android versions keep working."
        ],
        "zh": [
          "修复了 iPad 和主屏幕应用在访问凭证过期或从离线缓存启动时，停在“链接不完整”页面的问题。",
          "立即更新会保留当前网址的完整参数和所有本机数据，旧凭证过期后也能下载新版本。",
          "新安装的网页应用会在启动地址、快捷方式和图标里保留正确的主站或备用站地址。现有电脑和 Android 版本照常可用。"
        ]
      }
    },
    {
      "build": "2026-11-02.33",
      "version": "V8.1.7",
      "date": "2026-11-02",
      "channel": "release",
      "title": {
        "en": "V8.1.7: Sync fixes, phone layout no longer affects iPad and computer",
        "zh": "V8.1.7：同步修复、手机布局不再影响 iPad 和电脑"
      },
      "notes": {
        "en": [
          "Phone compact mode now applies only on the phone, so it no longer hides the side panel on a computer or iPad.",
          "Shared theme and colour changes now apply right away without reloading.",
          "Pairing and recovery now download existing records before filling in missing ones, and large Notes libraries sync fully instead of skipping records.",
          "Planner, homework and Notes changes now go through one sync queue, and manual sync waits until it has actually finished.",
          "Android now uses the same sync server as computer and iPad, without moving its saved data.",
          "If the main sync server goes down, the app uses the backup for the rest of the session, switches back when the main one recovers, and merges changes made in between."
        ],
        "zh": [
          "手机紧凑布局现在只在手机上生效，不会再让电脑或 iPad 的侧栏消失。",
          "共享的主题和配色修改现在立即生效，不用刷新。",
          "配对和恢复时会先下载已有记录再补上缺少的，大型 Notes 笔记库会完整同步，不再跳过 500 条之后的数据。",
          "课表、作业和 Notes 的修改现在走同一个同步队列，手动同步会等到真正完成。",
          "Android 现在和电脑、iPad 使用同一个同步服务器，本机已保存的数据不变。",
          "主同步服务器出问题时，应用会在本次使用期间改用备用服务器，主服务器恢复后自动切回，并合并期间的修改。"
        ]
      }
    },
    {
      "build": "2026-11-01.32",
      "version": "V8.1.6",
      "date": "2026-11-01",
      "channel": "release",
      "title": {
        "en": "V8.1.6: Notes loads faster",
        "zh": "V8.1.6：Notes 加载更快"
      },
      "notes": {
        "en": [
          "Notes loads faster on slow connections: its main file is now 296 KB instead of 466 KB, about 64 KB to download.",
          "Notes features and planner data work the same as before."
        ],
        "zh": [
          "Notes 在慢网络下打开更快：主文件从 466 KB 减到 296 KB，实际下载约 64 KB。",
          "Notes 的功能和规划器数据都和之前一样。"
        ]
      }
    },
    {
      "build": "2026-11-01.31",
      "version": "V8.1.5",
      "date": "2026-11-01",
      "channel": "release",
      "title": {
        "en": "V8.1.5: Notes subject library, hiding a subject keeps its notes",
        "zh": "V8.1.5：Notes 科目文库、隐藏科目保留笔记"
      },
      "notes": {
        "en": [
          "Notes is now a subject library: each note has its own coloured dot, with readable titles, short text previews and compact subject buttons, on phone, iPad and computer.",
          "Hiding a subject now only removes its page in Notes. Notes, review cards and attachments are kept, and the subject, timetable, calendar and homework don't change.",
          "You can bring back a hidden subject and its notes from subject management in Notes or the Show in Notes option in the subject form. Subjects without notes can still be written in."
        ],
        "zh": [
          "Notes 改为科目文库：每篇笔记有一个固定的彩色圆点，标题和正文摘要清楚易读，科目按钮更紧凑，手机、iPad 和电脑都一样。",
          "隐藏科目现在只会收起它在 Notes 里的页面。笔记、复习卡和附件都保留，科目、课表、日历和作业不受影响。",
          "可以在 Notes 的科目管理里，或科目表单的“在 Notes 中显示”选项里，恢复隐藏的科目和全部笔记。没有笔记的科目也可以直接开始写。"
        ]
      }
    },
    {
      "build": "2026-11-01.30",
      "version": "V8.1.4",
      "date": "2026-11-01",
      "channel": "release",
      "title": {
        "en": "V8.1.4: Full periodic table, calculator and download fixes",
        "zh": "V8.1.4：完整元素周期表、计算器和下载修复"
      },
      "notes": {
        "en": [
          "The periodic table now has the standard 18 columns with all 118 elements, separate rows for lanthanides and actinides, search highlighting that stays in place, and sideways scrolling on touch screens.",
          "Typing in the calculator no longer triggers page shortcuts.",
          "Downloaded files keep their names instead of opening as text inside the app.",
          "The phone top bar background now fits its rounded shape, buttons respond faster, and iPad landscape columns start at the same height."
        ],
        "zh": [
          "元素周期表改为标准 18 列，包含全部 118 种元素，镧系和锕系单独成行，搜索高亮时位置不变，触屏上可以左右滑动查看。",
          "在计算器里用键盘输入不会再触发页面快捷键。",
          "下载的文件保留原文件名，不会再把文本内容直接显示在应用里。",
          "手机顶栏背景现在贴合圆角形状，按钮反应更快，iPad 横屏时两栏从同一高度开始。"
        ]
      }
    },
    {
      "build": "2026-11-01.29",
      "version": "V8.1.3",
      "date": "2026-11-01",
      "channel": "release",
      "title": {
        "en": "V8.1.3: Sync no longer stalls while the server starts",
        "zh": "V8.1.3：服务器启动时同步不再卡住"
      },
      "notes": {
        "en": [
          "Fixed pairing and sync waiting while the sync server ran its start-up backup.",
          "Backups are still kept for 14 days, and pairing data is unchanged."
        ],
        "zh": [
          "修复了同步服务器启动时做备份，导致配对和同步要等待的问题。",
          "备份仍保留 14 天，配对数据不变。"
        ]
      }
    },
    {
      "build": "2026-11-01.28",
      "version": "V8.1.2",
      "date": "2026-11-01",
      "channel": "release",
      "title": {
        "en": "V8.1.2: Edits sync during pairing",
        "zh": "V8.1.2：配对期间的修改也能同步"
      },
      "notes": {
        "en": [
          "Edits made while two devices are pairing now sync right away instead of waiting for the next check.",
          "Pairing codes and existing data are unchanged."
        ],
        "zh": [
          "两台设备配对过程中做的修改现在会立即同步，不用等下一次检查。",
          "配对码和已有数据不变。"
        ]
      }
    },
    {
      "build": "2026-11-01.27",
      "version": "V8.1.1",
      "date": "2026-11-01",
      "channel": "release",
      "title": {
        "en": "V8.1.1: Faster sync through the backup server",
        "zh": "V8.1.1：备用服务器同步更快"
      },
      "notes": {
        "en": [
          "Changes from your other devices now show up without waiting for start-up or a full sync to finish. Your own changes still upload in order without conflicts.",
          "Sync through the backup server is faster during pairing and right after launch. Pairing codes, data and server addresses are unchanged."
        ],
        "zh": [
          "其他设备的修改现在不用等启动或全量同步结束就能显示。你自己的修改仍按顺序上传，不会冲突。",
          "通过备用服务器同步时，配对期间和刚启动时更快。配对码、数据和服务器地址都不变。"
        ]
      }
    },
    {
      "build": "2026-11-01.26",
      "version": "V8.1.0",
      "date": "2026-11-01",
      "channel": "release",
      "title": {
        "en": "V8.1.0: New Notes editor, phone settings layout, Class notes moved into Notes",
        "zh": "V8.1.0：新 Notes 编辑器、手机设置布局、课堂笔记并入 Notes"
      },
      "notes": {
        "en": [
          "Settings has a new layout designed for phones, and the top bar now floats as a glass bar.",
          "Fixed layout issues in English and Chinese on phone, iPad and computer, for every navigation style.",
          "Notes now open in a visual editor, so you don't need to write Markdown. Markdown, tables, charts, pasting formatted text and export are still available.",
          "Each subject can clear and restore its own notes without affecting the course, timetable, calendar or homework.",
          "Removed the duplicate Class notes tool. Its notes and old links now open in Notes."
        ],
        "zh": [
          "设置页改为适合手机的新布局，顶栏改为悬浮的玻璃样式。",
          "修复了中英文界面在手机、iPad 和电脑上各种导航样式下的布局问题。",
          "笔记默认用可视化编辑器打开，不需要会写 Markdown。Markdown、表格、图表、带格式粘贴和导出仍然可用。",
          "每个科目可以单独清空和恢复自己的笔记，不影响课程、课表、日历和作业。",
          "移除了重复的课堂笔记工具，原来的笔记和旧链接都转到 Notes。"
        ]
      }
    },
    {
      "build": "2026-11-01.25",
      "version": "V8.0.1",
      "date": "2026-11-01",
      "channel": "release",
      "title": {
        "en": "V8.0.1: Graphite dark mode, eight new backgrounds",
        "zh": "V8.0.1：深色模式改为石墨灰、新增八款背景"
      },
      "notes": {
        "en": [
          "Dark mode now uses a neutral dark grey with higher text contrast.",
          "Glass surfaces now pick up a light tint of your accent colour, without white edges.",
          "Added eight backgrounds: Spectral, Glacier, Nocturne, Monet, Opal, Prairie, Citrus and Terra.",
          "The update check at launch still lets you choose Update now or Later, and you can still check manually.",
          "Added a new animation when an update finishes."
        ],
        "zh": [
          "深色模式改为中性的深灰色，文字对比度更高。",
          "玻璃表面会带一点主题色，没有白色边线。",
          "新增八款背景：光谱、冰川、夜曲、莫奈、欧泊、原野、柑橘、大地。",
          "启动时检查更新仍可选择立即更新或稍后，也可以手动检查。",
          "更新完成后会播放一段新动画。"
        ]
      }
    },
    {
      "build": "2026-11-01.24",
      "version": "V8.0",
      "date": "2026-11-01",
      "channel": "release",
      "title": {
        "en": "V8.0: Glass design, greeting and font options, more export formats",
        "zh": "V8.0：玻璃界面、问候和字体选项、更多导出格式"
      },
      "notes": {
        "en": [
          "New glass design that adapts to your screen size, with floating rounded navigation, adjustable glass settings, clearer text on phones and a round notification dot.",
          "Greetings come in four formats, with six fonts and adjustable size and alignment.",
          "Improved the dot index of notes.",
          "Notes can be exported as Markdown, DOCX, RTF (opens in Pages) and PDF.",
          "Data from the older version stays readable. The first launch makes a backup before moving it, and there is a separate way to recover it after reinstalling.",
          "The main and backup sync servers use the same queue of changes, which are saved on your device first."
        ],
        "zh": [
          "新的玻璃界面会根据屏幕大小调整，包括浮动的圆角导航、可调节的玻璃参数、手机上更清楚的文字和圆形提醒点。",
          "问候语有四种格式，六种字体，字号和对齐方式都可以调。",
          "改进了笔记的圆点目录。",
          "笔记可以导出为 Markdown、DOCX、RTF（可用 Pages 打开）和 PDF。",
          "旧版本的数据仍可读取。首次启动会在迁移前自动备份，重装后也有单独的恢复方式。",
          "主同步服务器和备用服务器使用同一个修改队列，修改会先保存在本机。"
        ]
      }
    },
    {
      "build": "2026-10-31.23",
      "version": "V7.1",
      "date": "2026-10-31",
      "channel": "release",
      "title": {
        "en": "V7.1: Weak-network version, automatic switch to a working sync server",
        "zh": "V7.1：弱网版本、自动切换到可用的同步服务器"
      },
      "notes": {
        "en": [
          "Added a smaller version of the app for weak networks.",
          "Sync requests now time out instead of hanging, and the app switches to a sync server it can reach. Your pairing code and data stay the same.",
          "Backup connections now check for changes at regular intervals instead of holding one long connection that could block a second device.",
          "The desktop and Android apps now include the backup addresses and can connect through the backup connections."
        ],
        "zh": [
          "新增一个体积更小、适合弱网的应用版本。",
          "同步请求现在会超时，不会一直卡住，应用会自动切换到能连上的同步服务器。配对码和本机数据不变。",
          "备用连接改为定时检查更新，不再保持一条长连接，避免挡住另一台设备。",
          "电脑和 Android 应用加入了备用地址，可以通过备用连接同步。"
        ]
      }
    },
    {
      "build": "2026-10-31.22",
      "version": "V7.1",
      "date": "2026-10-31",
      "channel": "release",
      "title": {
        "en": "V7.1: More reliable sync server start-up",
        "zh": "V7.1：同步服务器启动更可靠"
      },
      "notes": {
        "en": [
          "Fixed the sync server shutting down during an update before it had started accepting connections.",
          "The sync server now records why it shut down."
        ],
        "zh": [
          "修复了同步服务器在更新部署时还没开始接受连接就被关闭的问题。",
          "同步服务器现在会记录关闭的原因。"
        ]
      }
    },
    {
      "build": "2026-10-31.21",
      "version": "V7.1",
      "date": "2026-10-31",
      "channel": "release",
      "title": {
        "en": "V7.1: Clearer glass, whole-page colour presets, new backgrounds, greetings",
        "zh": "V7.1：默认高透玻璃、整页配色预设、新背景、自定义问候"
      },
      "notes": {
        "en": [
          "Glass panels are now more see-through by default, and the white edge lines are gone.",
          "Blur, transparency, colour strength and corner roundness are now one set of settings shared by S-Planner and Folio.",
          "Colour presets now change the page background, cards, buttons and status colours, not just the accent colour.",
          "Added six new generated background images. The default background now has shapes behind the glass so you can see the blur. Custom images still work.",
          "On phones: bigger buttons, clearer text, shorter bottom-bar labels, a tidier calendar and calculator, and better line wrapping.",
          "Fixed pop-up messages overlapping the floating button on phones.",
          "The greeting can use handwritten or classic lettering and show a random phrase each time you open the app. You can edit the phrase list and use {name} for your name.",
          "You can change your name in General or Appearance settings.",
          "Adjusted the update animation and other interface animations. Reduce Motion is still respected."
        ],
        "zh": [
          "玻璃面板默认更透明，并去掉了白色边线。",
          "模糊、透明度、色彩浓度和圆角现在是同一组设置，S-Planner 和 Folio 共用。",
          "配色预设现在会改变页面背景、卡片、按钮和状态颜色，而不只是主题色。",
          "新增六张生成式背景图。默认背景在玻璃后面加了图形，能看出模糊效果。仍可使用自定义图片。",
          "手机端：按钮更大、文字更清楚，底栏标签更短，日历和计算器排版更紧凑，换行也更自然。",
          "修复了手机上提示条与悬浮按钮重叠的问题。",
          "问候语可选手写体或经典字体，每次打开随机显示一句。语句列表可以编辑，用 {name} 代表你的称呼。",
          "称呼可以在“通用”或“外观”设置中修改。",
          "调整了更新动画和界面动画，仍支持“减少动态效果”。"
        ]
      }
    },
    {
      "build": "2026-10-31.20",
      "version": "V7.0",
      "date": "2026-10-31",
      "channel": "release",
      "title": {
        "en": "V7.0: Small edits upload faster during sync",
        "zh": "V7.0：同步进行时小改动上传更快"
      },
      "notes": {
        "en": [
          "Small edits now upload right away, even while the app is still downloading changes from another device.",
          "Quickly creating and deleting items no longer waits behind a slow sync. If two devices edit the same item, the latest edit still wins."
        ],
        "zh": [
          "小改动现在会立刻上传，即使应用正在下载其他设备的更改。",
          "连续新建和删除不再被慢的同步拖住。两台设备改同一项时，仍以最后一次修改为准。"
        ]
      }
    },
    {
      "build": "2026-10-31.19",
      "version": "V7.0",
      "date": "2026-10-31",
      "channel": "release",
      "title": {
        "en": "V7.0: Edits made during a sync are sent right after it",
        "zh": "V7.0：同步中做的修改会在下一轮立刻发送"
      },
      "notes": {
        "en": [
          "Edits you make while a sync is running are now sent in the very next sync, so quickly creating and deleting items no longer waits for the backup timer."
        ],
        "zh": [
          "同步进行中做的修改现在会在下一轮同步中立刻发送，连续新建和删除不用再等备用计时器。"
        ]
      }
    },
    {
      "build": "2026-10-31.18",
      "version": "V7.0",
      "date": "2026-10-31",
      "channel": "release",
      "title": {
        "en": "V7.0: Changes from other devices are no longer missed during a sync",
        "zh": "V7.0：同步中不再漏掉其他设备的更改"
      },
      "notes": {
        "en": [
          "Fixed changes from your other devices being missed while a sync was running. They are now downloaded right after the current sync instead of at the next check.",
          "Your edits are sent within a fraction of a second, and the app checks for changes every half second as a backup. Offline edits are still saved and sent later."
        ],
        "zh": [
          "修复了同步进行时漏掉其他设备更改的问题。现在会在这一轮结束后马上下载，不再等到下一次检查。",
          "你的修改会在不到一秒内发出，应用每半秒检查一次更改作为备用。离线时的修改仍会保存，联网后再发送。"
        ]
      }
    },
    {
      "build": "2026-10-31.17",
      "version": "V7.0",
      "date": "2026-10-31",
      "channel": "release",
      "title": {
        "en": "V7.0: Dot Index for notes, shared sync, document tools, more file types",
        "zh": "V7.0：笔记点阵目录、统一同步、文档工具、更多文件格式"
      },
      "notes": {
        "en": [
          "Added the Dot Index: every subject and note appears as a coloured dot with its title and a short excerpt, ordered by most recently edited.",
          "Glow effects and entrance animations in the Dot Index never move what you are about to click.",
          "Notes, review cards, timetable and homework now sync through one shared connection.",
          "Folio inside the planner now follows the planner's language, colours, glass settings and sync status.",
          "The document editor adds table, spreadsheet and chart builders with live preview, link and image dialogs, draft recovery and export.",
          "Every + menu now lets you either write a new note or upload a file.",
          "You can upload Markdown, plain text, HTML, CSV, JSON, images, PDF, Office files, and Pages, Keynote and Numbers files. Images show in the reader; other files that can't be previewed are kept as they are and can be downloaded.",
          "Glass now has adjustable blur, transparency, colour strength and corner roundness, plus matching colour presets and new generated backgrounds.",
          "The calendar and the update screen show a daily greeting with a name you can set.",
          "Notes is now in the bottom bar on phones.",
          "Fixed layout, text size, accessibility and touch issues on desktop, phone, small screens, landscape and iPad."
        ],
        "zh": [
          "新增点阵目录：每个科目和每篇笔记显示为一个彩色圆点，带标题和摘要，按最近编辑排序。",
          "点阵目录里的光晕和入场动画不会移动你要点的位置。",
          "笔记、复习卡片、课表和作业现在通过同一个连接同步。",
          "计划器里的 Folio 现在跟随计划器的语言、配色、玻璃设置和同步状态。",
          "文档编辑器新增表格、电子表格和图表工具，可实时预览，并有链接和图片窗口、草稿恢复和导出。",
          "每个“＋”菜单都可以选择新写笔记或上传文件。",
          "可以上传 Markdown、纯文本、HTML、CSV、JSON、图片、PDF、Office 文件，以及 Pages、Keynote、Numbers 文件。图片可在阅读器中查看，无法预览的文件原样保存，可以下载。",
          "玻璃效果可调节模糊、透明度、色彩浓度和圆角，并新增配套配色和生成式背景。",
          "日历和更新页面会显示每日问候，称呼可以自己设置。",
          "手机底栏加入了“笔记”。",
          "修复了桌面、手机、小屏、横屏和 iPad 上的布局、字号、无障碍和触控问题。"
        ]
      }
    },
    {
      "build": "2026-10-31.16",
      "version": "V6.2.1",
      "date": "2026-10-31",
      "channel": "release",
      "title": {
        "en": "V6.2.1: Updates keep working after a server move",
        "zh": "V6.2.1：更换同步服务器后仍能正常更新"
      },
      "notes": {
        "en": [
          "This build includes the Word-style notes editor and Note Atlas, with draft recovery and Markdown files.",
          "The update check now tries three locations in turn, each with a time limit, so installed apps can follow the sync server to a new address without reinstalling.",
          "The update check now always gets the latest version instead of an old cached copy.",
          "The sync server keeps its rooms, aliases, files and backups in one folder, so it can be moved in one go."
        ],
        "zh": [
          "本版本包含 Word 风格的笔记编辑器和笔记地图，支持草稿恢复，笔记以 Markdown 保存。",
          "检查更新时会依次尝试三个地址，每个都有时间限制。同步服务器换地址后，已安装的应用不用重装也能更新。",
          "检查更新时总会拿到最新版本，不会读到旧的缓存。",
          "同步服务器的房间、别名、文件和备份都放在同一个文件夹里，可以一次整体搬走。"
        ]
      }
    },
    {
      "build": "2026-10-30.15",
      "version": "V6.2",
      "date": "2026-10-30",
      "channel": "release",
      "title": {
        "en": "V6.2: Word-style note editor, find and replace, export, draft recovery",
        "zh": "V6.2：Word 风格笔记编辑器、查找替换、导出、草稿恢复"
      },
      "notes": {
        "en": [
          "Notes now open in a document editor instead of the small pop-up: Home, Insert, Review and View tabs, a page-style writing area, fonts and styles, undo and redo, and a reading preview.",
          "Find and replace keeps the capitalisation of the rest of your text. Spellcheck uses your device's built-in checker.",
          "You can change zoom and page width, and export the current draft as Markdown or HTML, or print it to PDF.",
          "Unsaved edits are kept as a local draft so you can recover them.",
          "Underlined text now stays underlined in notes, preview and exports. Notes are still saved as Markdown.",
          "The notes list shows a preview of each note's text and a clearer New note button.",
          "Fixed display and touch issues in Atlas, in dark mode, on phone, iPad and landscape, and in the editor inside the planner."
        ],
        "zh": [
          "笔记现在在文档编辑器中打开，取代原来的小窗口：有“开始”“插入”“审阅”“视图”选项卡、页面式书写区、字体和样式、撤销重做，以及阅读预览。",
          "查找替换不会改动其他文字的大小写。拼写检查使用设备自带的功能。",
          "可以调整缩放和页面宽度，并把当前草稿导出为 Markdown 或 HTML，或打印成 PDF。",
          "未保存的修改会存为本地草稿，可以恢复。",
          "下划线在笔记、预览和导出中都能保留。笔记仍以 Markdown 保存。",
          "笔记列表会显示正文预览，“新建笔记”按钮更明显。",
          "修复了笔记地图、暗色模式、手机、iPad、横屏以及计划器内嵌编辑器中的显示和触控问题。"
        ]
      }
    },
    {
      "build": "2026-10-30.14",
      "version": "V6.1",
      "date": "2026-10-30",
      "channel": "release",
      "title": {
        "en": "V6.1: Note Atlas replaces the galaxy, one tap opens a note",
        "zh": "V6.1：笔记地图取代星系，点一次即可打开笔记"
      },
      "notes": {
        "en": [
          "Replaced the 3D galaxy with Note Atlas, a flat map where each note is one coloured dot, grouped by subject.",
          "Hover to see a title, and click or tap once to open a note. Drag to move around, scroll or pinch to zoom, and use Fit all notes to see everything again.",
          "Note Atlas works with the keyboard and respects Reduce Motion.",
          "Glass and Folio paper are now two complete interface styles, with correct light and dark colours on the map, in the reader and in dialogs.",
          "Fixed overlapping controls, overlapping labels and notes opening by accident on phones in landscape, iPad in portrait and touch screens."
        ],
        "zh": [
          "3D 星系换成了笔记地图：一张平面图，每篇笔记是一个彩色圆点，按科目分组。",
          "悬停可看标题，单击或轻点一次即可打开笔记。拖动可移动，滚轮或双指可缩放，点“适应全部”可以看到所有笔记。",
          "笔记地图支持键盘操作，并遵循“减少动态效果”设置。",
          "玻璃和 Folio 纸张现在是两套完整的界面风格，地图、阅读器和弹窗的明暗配色都已修正。",
          "修复了手机横屏、iPad 竖屏和触屏上的控件重叠、标签重叠以及误触打开笔记的问题。"
        ]
      }
    },
    {
      "build": "2026-10-30.13",
      "version": "V6.0",
      "date": "2026-10-30",
      "channel": "release",
      "title": {
        "en": "V6.0: Brighter galaxy centre, click a subject to see its notes",
        "zh": "V6.0：星系中心更亮，点科目即可查看它的笔记"
      },
      "notes": {
        "en": [
          "The galaxy's dust now glows where it overlaps, so it looks like a cloudy band instead of scattered dots.",
          "The centre of the galaxy is now its brightest part instead of an empty hole.",
          "Click a subject star to zoom in: the rest of the galaxy dims and that subject's notes circle around it, each labelled and linked to the star. Click a note to open it, or press Stars to go back.",
          "You can still drag to rotate, scroll or pinch to zoom, double-click to reset, and hover to highlight a subject without clicking."
        ],
        "zh": [
          "星系的尘埃在重叠处会变亮，看起来是一条云带，而不是零散的点。",
          "星系中心现在是最亮的地方，不再是一个空洞。",
          "点击科目的中心星会放大进入：其余部分变暗，这个科目的笔记围绕它排列，每篇都有名字和连线。点笔记即可打开，按 Stars 返回。",
          "仍可拖动旋转、滚轮或双指缩放、双击复位，悬停即可高亮一个科目。"
        ]
      }
    },
    {
      "build": "2026-10-30.12",
      "version": "V5.3",
      "date": "2026-10-30",
      "channel": "release",
      "title": {
        "en": "V5.3: File upload button, formatting bar, spreadsheets and charts in notes",
        "zh": "V5.3：文件上传按钮、格式栏、笔记内表格计算和图表"
      },
      "notes": {
        "en": [
          "Added a paperclip button in the reader bar to pick files (.md, .pptx, .docx, .pdf). Before, files could only be dragged in, so phones couldn't add them.",
          "Markdown files open as notes. Other files upload to the server and a copy is kept on your device.",
          "Added a formatting bar above the note: heading, bold, italic, highlight, code, three list types, quote, table, spreadsheet, chart and link. Each button inserts plain Markdown.",
          "Notes can contain spreadsheets. Cells starting with = can use SUM, AVG, MIN, MAX or COUNT over a range, or basic maths on other cells. Formulas can't run any other code.",
          "Notes can contain bar or line charts made from the same kind of data. Charts show in the reader and in exported HTML.",
          "Notes can be exported as Markdown, as HTML with its styles included, or printed to PDF.",
          "Removed the \"due\" count from the notes home. It counted flashcards, not notes, and looked broken."
        ],
        "zh": [
          "阅读栏新增回形针按钮，可选择文件（.md、.pptx、.docx、.pdf）。以前只能拖放，手机上没法添加文件。",
          "Markdown 文件会直接打开为笔记，其他文件上传到服务器，同时在本机保留一份。",
          "笔记上方新增格式栏：标题、加粗、斜体、高亮、代码、三种列表、引用、表格、电子表格、图表和链接。每个按钮插入的都是普通 Markdown。",
          "笔记里可以放电子表格。以 = 开头的单元格可以对区域用 SUM、AVG、MIN、MAX、COUNT，或对其他单元格做四则运算。公式不能运行其他代码。",
          "可以用同样的数据在笔记里画柱状图或折线图，阅读时和导出的 HTML 里都能看到。",
          "笔记可导出为 Markdown、带样式的 HTML，或打印成 PDF。",
          "去掉了笔记首页的 due 计数。它统计的是抽认卡而不是笔记，看起来像出错了。"
        ]
      }
    },
    {
      "build": "2026-10-30.11",
      "version": "V5.2",
      "date": "2026-10-30",
      "channel": "release",
      "title": {
        "en": "V5.2: Nebula notes home, 16 subject colours, clearer back button",
        "zh": "V5.2：星云笔记首页、16 种科目颜色、更明显的返回按钮"
      },
      "notes": {
        "en": [
          "The notes home is now a nebula: each subject is a bright star with its notes around it, placed along bands of light. Different subjects are never linked to each other.",
          "Added a darker, more realistic night-sky background with a nebula, the Milky Way and stars of different brightness and colour.",
          "Notes now show as soft coloured points. The bright centre and cross-shaped flare only appear when you hover over or select a note.",
          "Hovering a note lights it up and shows its subject's links. On phones, the star under your finger lights up as you drag; tap once to light the whole subject with all names, then tap any of its notes to open it.",
          "Added a Stars button in the reader bar to go back to the map, replacing the small icon.",
          "Subjects now have 16 colours instead of 8, so colours repeat less.",
          "Subject colours now always match the planner, even with note import turned off, and update everywhere at once: sidebar, filters, legend, map and cards."
        ],
        "zh": [
          "笔记首页现在是一片星云：每个科目是一颗亮星，笔记围绕着它，沿着几条光带分布。不同科目之间不会连线。",
          "新增更暗、更接近真实夜空的背景，有星云、银河和亮度、颜色各不相同的星星。",
          "笔记显示为柔和的彩色光点，只有悬停或选中时才出现亮心和十字星芒。",
          "悬停时笔记会亮起并显示同科目的连线。手机上手指拖到哪颗星，哪颗就亮；点一下会点亮整个科目并显示所有名字，再点其中任意笔记即可打开。",
          "阅读栏新增 Stars 按钮用于返回地图，取代原来的小图标。",
          "科目颜色从 8 种增加到 16 种，重复更少。",
          "科目颜色现在始终与计划器一致，即使关闭了笔记导入也一样，并且侧栏、筛选、图例、地图和卡片会同时更新。"
        ]
      }
    },
    {
      "build": "2026-10-30.10",
      "version": "V5.1",
      "date": "2026-10-30",
      "channel": "release",
      "title": {
        "en": "V5.1: Galaxy back in a window, darker sky, visible subject colours",
        "zh": "V5.1：星系回到窗口中、天空更暗、科目颜色更清楚"
      },
      "notes": {
        "en": [
          "The galaxy is shown in a large rounded window again, like the other cards, instead of filling the whole page.",
          "The sky is now black, with a faint Milky Way and about 300 stars. Removed the blue-purple tint in the corners.",
          "Removed the latitude, longitude and ring lines from the sphere. Its shape now comes from the dots alone.",
          "Fixed grey, olive and very dark subject colours disappearing into the background. Dark colours are now brightened and greys get a slight blue tint."
        ],
        "zh": [
          "星系重新显示在一个大的圆角窗口里，和其他卡片一样，不再铺满整个页面。",
          "天空改为黑色，有一条淡淡的银河和三百多颗星星，去掉了四角的蓝紫色。",
          "球体上去掉了经线、纬线和圆环，形状只由圆点构成。",
          "修复了灰色、橄榄绿和很深的科目颜色与背景混在一起看不见的问题。深色会自动调亮，灰色会带一点冷色。"
        ]
      }
    },
    {
      "build": "2026-10-30.9",
      "version": "V5.0",
      "date": "2026-10-30",
      "channel": "release",
      "title": {
        "en": "V5.0: Notes as stars, hover or tap to highlight subjects, more spacing",
        "zh": "V5.0：笔记显示为星星、悬停或点按高亮科目、页面间距加大"
      },
      "notes": {
        "en": [
          "Each note is now a star coloured by its subject, with a glow around it.",
          "On a computer, hovering over a star lights it up, shows its name and draws lines to notes with the same subject or tag.",
          "On phones and iPad, the star under your finger lights up as you drag. Tap once to light its whole group with names and lines, then tap any lit star to open that note. Tapping a star in another subject moves the highlight there.",
          "Added space between the tab bar, header, legend and globe.",
          "Drag to rotate, Shift-drag to stretch, scroll or pinch to zoom, double-click to reset."
        ],
        "zh": [
          "每篇笔记现在是一颗星，颜色取决于科目，周围有光晕。",
          "在电脑上，鼠标移到星星上它就会亮起，显示名字，并连线到同科目或同标签的笔记。",
          "手机和 iPad 上，手指拖到哪颗星，哪颗就亮。点一下会点亮整组并显示名字和连线，再点组里任意一颗亮着的星即可打开笔记。点别的科目的星，高亮会移到那一组。",
          "标签栏、标题、图例和球体之间加了间距。",
          "拖动旋转，按住 Shift 拖动拉伸，滚轮或双指缩放，双击复位。"
        ]
      }
    },
    {
      "build": "2026-10-30.8",
      "version": "V4.0",
      "date": "2026-10-30",
      "channel": "release",
      "title": {
        "en": "V4.0: Galaxy notes home, stronger glass, simpler sidebar",
        "zh": "V4.0：星系笔记首页、玻璃效果加强、侧栏简化"
      },
      "notes": {
        "en": [
          "The notes home now fills the content area with a space scene: a nebula, twinkling stars and a ring of dust around a sphere made of your notes.",
          "Drag to rotate, Shift-drag to stretch, scroll or pinch to zoom, double-click to reset.",
          "Hover over a dot to see its title. Tap it to highlight notes with the same subject or tag, with lines between them.",
          "The sphere grows with your notes: a few notes make a faint cloud, forty make a solid ball.",
          "Glass panels now have more blur, a brighter top edge, a soft glow and a shadow at the bottom.",
          "Removed the custom colour card from Settings > Appearance. The rest of that page is unchanged.",
          "The notes sidebar is narrower and has no background or border, so it looks like part of the note list instead of a second sidebar.",
          "The app logo is now a small constellation instead of the letter F, which looked like a failing grade."
        ],
        "zh": [
          "笔记首页现在铺满内容区，显示一片星空：星云、闪烁的星星，以及环绕笔记球体的尘埃环。",
          "拖动旋转，按住 Shift 拖动拉伸，滚轮或双指缩放，双击复位。",
          "悬停圆点可看标题。点一下会高亮同科目或同标签的笔记，并在它们之间连线。",
          "球体随笔记数量变大：几篇笔记是一层薄雾，四十篇就是一个实心球。",
          "玻璃面板的模糊更强，顶部边缘更亮，并加了柔光和底部阴影。",
          "删除了“设置 > 外观”中的自定义颜色卡片，该页其他内容不变。",
          "笔记侧栏变窄，并去掉了背景和边框，看起来是笔记列表的一部分，而不是第二个侧栏。",
          "应用图标改成一个小星座，不再是字母 F（F 看起来像不及格）。"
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
        "en": "V3.9: Notes home as a rotating globe, new logo",
        "zh": "V3.9：笔记首页变成旋转的球体、新图标"
      },
      "notes": {
        "en": [
          "The notes home is now a slowly rotating sphere of dots, with notes grouped by subject. Drag to spin it; it keeps turning briefly after you let go.",
          "Tap a dot to highlight notes with the same subject or tag, with curved lines between them and their names shown nearby. Tap the same dot again to open the note.",
          "The header now has an icon, and the counts are shown as small labels.",
          "The logo is now a small constellation instead of the letter F, which looked like a failing grade. It changed in the app, the sidebar and the browser tab icon."
        ],
        "zh": [
          "笔记首页现在是一个缓慢旋转的点状球体，笔记按科目分组。可以拖动转动，松手后还会继续转一会儿。",
          "点一个圆点会高亮同科目或同标签的笔记，用弧线相连，并在旁边显示名字。再点同一个点即可打开笔记。",
          "标题栏加了图标，数量改为小标签显示。",
          "图标改成一个小星座，不再是字母 F（F 看起来像不及格）。应用内、侧栏和浏览器标签页图标都已更换。"
        ]
      }
    },
    {
      "build": "2026-10-30.6",
      "version": "V3.8",
      "date": "2026-10-30",
      "channel": "release",
      "title": {
        "en": "V3.8: Notes inside the planner, two looks, planner data in notes, guide",
        "zh": "V3.8：笔记内置到计划器、两种界面、课表作业进入笔记、使用指南"
      },
      "notes": {
        "en": [
          "Notes is now its own view, second in the sidebar after Calendar. It opens inside the planner instead of a separate page, and the two don't change each other's look.",
          "The notes home shows each note as a dot grouped by subject, with lines between related notes. Tap a dot to highlight notes with the same subject or tag; tap again to open it. The legend filters to one subject.",
          "Choose between two looks in Settings > Appearance > Notes interface: glass (the default, matching the planner) or Folio paper. Both have dark mode.",
          "Your subjects, timetable and open homework appear as one course note per subject plus a This week note, updated as the planner changes. Once you edit one, the planner stops changing it.",
          "Added a guide, opened with ? or from Settings. It shows the right keys for Windows or Mac and has separate sections for phone and iPad.",
          "Pasting from Apple Notes or a web page now keeps headings, bold text, lists, checklists and tables.",
          "New notes can start from a template: Lecture, Cornell, Revision sheet or Quotes.",
          "In the editor, Enter continues a list, ⌘B and ⌘I make the selection bold or italic, and Tab indents.",
          "A note now reaches your other device in under a second. Notes and planner data stay separate when syncing."
        ],
        "zh": [
          "笔记现在是一个独立视图，在侧栏中排在日历后面。它直接在计划器里打开，不再跳到另一个页面，两边的样式互不影响。",
          "笔记首页把每篇笔记显示为圆点，按科目分组，相关笔记之间有连线。点一个圆点会高亮同科目或同标签的笔记，再点一次打开。图例可以只显示一个科目。",
          "在“设置 > 外观 > 笔记界面”中可选两种样式：玻璃（默认，与计划器一致）或 Folio 纸张。两种都支持暗色模式。",
          "你的科目、课表和未完成作业会变成每科一篇课程笔记，外加一篇“本周”笔记，随计划器更新。你编辑过的笔记，计划器就不再改动。",
          "新增使用指南，按 ? 或从设置中打开。它会按 Windows 或 Mac 显示对应按键，手机和 iPad 各有单独章节。",
          "从 Apple 备忘录或网页粘贴时，会保留标题、加粗、列表、清单和表格。",
          "新建笔记可以使用模板：课堂、康奈尔、复习单或摘录。",
          "编辑器中回车会继续列表，⌘B、⌘I 可加粗或倾斜选中文字，Tab 缩进。",
          "笔记现在不到一秒就能同步到另一台设备。同步时笔记和计划器数据互不混合。"
        ]
      }
    },
    {
      "build": "2026-10-30.5",
      "version": "V3.7",
      "date": "2026-10-30",
      "channel": "release",
      "title": {
        "en": "V3.7: Folio rebuilt, large file uploads, flashcard review, search",
        "zh": "V3.7：重做 Folio、大文件上传、卡片复习、搜索"
      },
      "notes": {
        "en": [
          "Folio has been rebuilt with three fixed panes: subjects on the left, notes in the middle and the open note on the right, so the layout no longer jumps when you switch notes.",
          "New look: warm paper colours, one amber accent, serif text for reading and sans-serif text for buttons.",
          "Drop .md, .pptx, .docx or .pdf files anywhere. Markdown opens as an editable note; other files upload to the server and a copy is kept for offline use.",
          "Files can be up to 200 MB each, with up to 2 GB per sync room. Large files are stored separately, so they can't fill up the space your planner data uses.",
          "Flashcards: write \"Q: ...\" then \"A: ...\", or \"term :: definition\", in any note to make a card. Rate each card again, hard, good or easy, and the app schedules when you see it next. Cards also show inside the note.",
          "Added a command palette (Ctrl/⌘K), search across all note text, [[Note title]] links, tags, stars, an outline built from headings, tickable checklists and reading time.",
          "Notes now show tables, code, quotes and nested lists.",
          "Folio uses the planner's sync code and device list, up to 20 devices. Notes are stored separately from planner data.",
          "Changes reach your other device in about a third of a second, and any change that was missed is picked up within a second.",
          "Works on phone, iPad and desktop. On narrow screens the subject list becomes a bottom bar, one pane shows at a time, and dialogs open from the bottom. Nothing scrolls sideways."
        ],
        "zh": [
          "Folio 重新做了，分成三个固定窗格：左边科目、中间笔记列表、右边当前笔记，切换笔记时版面不会跳动。",
          "新外观：暖色纸张、一个琥珀色强调色，阅读文字用衬线字体，按钮用无衬线字体。",
          "可以把 .md、.pptx、.docx、.pdf 文件拖到任意位置。Markdown 会变成可编辑的笔记，其他文件上传到服务器，并在本机保留一份供离线使用。",
          "单个文件最大 200 MB，每个同步房间最多 2 GB。大文件单独存放，不会占用计划器数据的空间。",
          "抽认卡：在任意笔记里写“Q: …”和“A: …”，或“术语 :: 定义”，就会生成卡片。复习时选“重来、困难、良好、简单”，应用会安排下次复习的时间。卡片也会显示在笔记中。",
          "新增命令面板（Ctrl/⌘K）、全文搜索、[[笔记标题]] 链接、标签、星标、按标题生成的目录、可勾选的清单和阅读时长。",
          "笔记可以显示表格、代码、引用和多级列表。",
          "Folio 使用计划器的同步码和设备列表，最多 20 台设备。笔记与计划器数据分开存放。",
          "修改大约 0.3 秒就能到达另一台设备，漏掉的更改也会在一秒内补上。",
          "手机、iPad 和电脑都能用。窄屏时科目栏变成底部栏，一次只显示一个窗格，弹窗从底部弹出，页面不会左右滚动。"
        ]
      }
    },
    {
      "build": "2026-10-30.4",
      "version": "V3.6",
      "date": "2026-10-30",
      "channel": "release",
      "title": {
        "en": "V3.6: Folio now appears in the sidebar",
        "zh": "V3.6：Folio 出现在侧栏中"
      },
      "notes": {
        "en": [
          "Fixed Folio not showing in the sidebar on existing installs. It is now pinned once after the update, next to Countdown. If you unpin it, it stays unpinned.",
          "You can open it from the sidebar or from Tools > Folio."
        ],
        "zh": [
          "修复了已安装的应用侧栏里看不到 Folio 的问题。更新后会自动置顶一次，显示在 Countdown 旁边。取消置顶后会保持你的选择。",
          "可以从侧栏打开，也可以在“工具 > Folio”中打开。"
        ]
      }
    },
    {
      "build": "2026-10-30.3",
      "version": "V3.5",
      "date": "2026-10-30",
      "channel": "release",
      "title": {
        "en": "V3.5: Fixed Folio opening the planner instead",
        "zh": "V3.5：修复打开 Folio 却显示计划器的问题"
      },
      "notes": {
        "en": [
          "Fixed opening Folio loading the planner instead. Folio now loads from the network when you are online and from the saved copy when offline.",
          "Devices pick up this fix with the next update instead of keeping the old behaviour."
        ],
        "zh": [
          "修复了打开 Folio 时却加载计划器的问题。现在联网时从网络加载 Folio，离线时使用本机保存的副本。",
          "设备会在下次更新时拿到这个修复，不会继续沿用旧的行为。"
        ]
      }
    },
    {
      "build": "2026-10-30.2",
      "version": "V3.4",
      "date": "2026-10-30",
      "channel": "release",
      "title": {
        "en": "V3.4: Folio and the planner share one sync code",
        "zh": "V3.4：Folio 与计划器共用一个同步码"
      },
      "notes": {
        "en": [
          "Folio now uses the same sync code and device list as S-Planner. Pair once and both apps sync, with no second code or pairing step.",
          "Notes are stored separately from planner data inside the same sync room.",
          "Pairing in Folio also pairs the planner, and unpairing removes both. The sync label now says \"with S-Planner\"."
        ],
        "zh": [
          "Folio 现在和 S-Planner 使用同一个同步码和设备列表。配对一次，两个应用都会同步，不需要第二个码，也不用再配对。",
          "笔记和计划器数据在同一个同步房间里分开存放。",
          "在 Folio 里配对也会同时配对计划器，解除配对会同时解除两边。同步标签显示“with S-Planner”。"
        ]
      }
    },
    {
      "build": "2026-10-30.1",
      "version": "V3.3",
      "date": "2026-10-30",
      "channel": "release",
      "title": {
        "en": "V3.3: Added Folio, a notes library tool",
        "zh": "V3.3：新增 Folio 笔记库工具"
      },
      "notes": {
        "en": [
          "Added Folio, a separate notes app inside S-Planner's tools, with its own look, storage and sync room. The planner itself is unchanged.",
          "Organise notes by subject, write in Markdown, and drag in .md, .pptx and .docx files. Markdown shows with headings, lists, tables and code; PowerPoint and Word files are kept unchanged for download.",
          "Study sprint: write \"Q: ... / A: ...\" lines and Folio quizzes you one card at a time.",
          "Syncs with a pairing code in its own room, up to 20 devices, checking for changes every second.",
          "You can paste Markdown, pin notes, and search by title, tag and subject."
        ],
        "zh": [
          "新增 Folio：放在 S-Planner 工具里的独立笔记应用，有自己的外观、存储和同步房间。计划器本身没有变化。",
          "可以按科目整理笔记、用 Markdown 书写，并拖入 .md、.pptx、.docx 文件。Markdown 会显示标题、列表、表格和代码，PPT 和 Word 文件原样保存，可以下载。",
          "学习冲刺：在笔记里写“Q: … / A: …”，Folio 会一张一张地考你。",
          "使用配对码在独立房间同步，最多 20 台设备，每秒检查一次更改。",
          "可以直接粘贴 Markdown、置顶笔记，并按标题、标签和科目搜索。"
        ]
      }
    },
    {
      "build": "2026-10-29.1",
      "version": "V3.2",
      "date": "2026-10-29",
      "channel": "release",
      "title": {
        "en": "V3.2: Fixed sync getting stuck, faster sync, phone layout fixes",
        "zh": "V3.2：修复同步卡住、同步更快、手机排版调整"
      },
      "notes": {
        "en": [
          "Fixed sync stopping for the rest of the session after one request hung on a bad connection. Each request now gives up after 9 seconds, and a stuck sync is released automatically.",
          "Changes now reach the server in under a second, and changes from imports or restores no longer wait for your next edit.",
          "The app checks for changes every second while open and every 5 seconds in the background. After errors it retries sooner than before, so a bad minute no longer slows sync for long.",
          "When you open the app it checks for changes every second for ten seconds, so a device that was closed or offline catches up quickly.",
          "An edit now shows up on your other device in about half a second, without pressing sync.",
          "On phones, subject names in the weekly load rows no longer get squeezed by the numbers, tab bar buttons are taller, and cards have more spacing."
        ],
        "zh": [
          "修复了网络不好时一次请求卡住，之后整个使用过程都不再同步的问题。现在每个请求 9 秒后放弃，卡住的同步会自动恢复。",
          "修改不到一秒就会到达服务器，导入或恢复的数据也不用等到你下一次编辑才上传。",
          "应用打开时每秒检查一次更改，在后台时每 5 秒一次。出错后重试更快，网络短暂不好不会让同步长时间变慢。",
          "打开应用后的十秒内每秒检查一次，关闭过或离线过的设备能很快跟上。",
          "现在一台设备上的修改大约半秒就出现在另一台上，不用手动同步。",
          "手机上，每周课时一栏的科目名不再被数字挤压，标签栏按钮更高，卡片间距更宽。"
        ]
      }
    },
    {
      "build": "2026-10-28.2",
      "version": "V3.1",
      "date": "2026-10-28",
      "channel": "release",
      "title": {
        "en": "V3.1: Timetable import now reads the school PDF correctly",
        "zh": "V3.1：课表导入能正确读取学校的 PDF"
      },
      "notes": {
        "en": [
          "Fixed most timetable cells importing empty or half-filled because the teacher and room lines were cut off.",
          "Fixed Monday picking up the weekday header and the student's name.",
          "A lesson whose subject name wraps onto two lines is no longer split into two, one of them without a teacher.",
          "When a slot has two courses, the one with the Chinese name now comes first, since that is the school's main name.",
          "On the school's timetable PDF, all 37 lessons now import with teacher and room, including names like \"Kaili Madison Mc Grew\" and rooms like \"中兴楼 404\". Before, under 20% were recognised."
        ],
        "zh": [
          "修复了大部分课表格子导入后为空或不完整的问题，原因是老师和教室那两行被截掉了。",
          "修复了周一误把星期表头和学生姓名算进去的问题。",
          "科目名分两行显示的课，不会再被拆成两节，其中一节没有老师。",
          "同一格有两门课时，中文名的那门排在前面，因为那是学校使用的正式名称。",
          "用学校的课表 PDF 测试，37 节课全部带老师和教室导入，“Kaili Madison Mc Grew”和“中兴楼 404”这类名称也完整保留。之前识别率不到 20%。"
        ]
      }
    },
    {
      "build": "2026-10-28.1",
      "version": "V3.0",
      "date": "2026-10-28",
      "channel": "release",
      "title": {
        "en": "V3.0: Real school period times, 课时 counted per period",
        "zh": "V3.0：使用学校真实节次时间，课时按节计算"
      },
      "notes": {
        "en": [
          "The default timetable now uses the school's period times: 1 08:30–09:30, 2 09:40–10:20, 3 10:30–11:10, 4 11:20–12:05, 5 13:15–14:10, 6 14:20–15:00, 7 15:10–15:50.",
          "Existing timetables are updated once, and only if they still use the old default times.",
          "课时 now depends on the period, not the clock: periods 1 and 5 are long and count as 1.5, all others count as 1.0. Totals now always end in .0 or .5 instead of numbers like 5.4.",
          "For example, five normal lessons count as 5.0, and four lessons including one long period count as 4.5.",
          "Periods from old data or imports without a value are counted from their length, rounded to the nearest half."
        ],
        "zh": [
          "默认课表改为学校的真实时间：1 08:30–09:30、2 09:40–10:20、3 10:30–11:10、4 11:20–12:05、5 13:15–14:10、6 14:20–15:00、7 15:10–15:50。",
          "已有课表只会更新一次，而且只在仍使用旧默认时间时才更新。",
          "课时现在由节次决定，不再按分钟换算：第 1、5 节是长课，算 1.5，其余每节算 1.0。总数只会以 .0 或 .5 结尾，不会再出现 5.4 这样的数。",
          "例如 5 节普通课算 5.0，4 节课中含一节长课算 4.5。",
          "旧数据或导入的节次如果没有设定课时，会按时长计算并四舍五入到 0.5。"
        ]
      }
    },
    {
      "build": "2026-10-27.5",
      "version": "V2.9",
      "date": "2026-10-27",
      "channel": "release",
      "title": {
        "en": "V2.9: Fixed 课时 totals being too high, added a total row",
        "zh": "V2.9：修复课时总数偏高，新增合计行"
      },
      "notes": {
        "en": [
          "Fixed 课时 totals being too high. Lesson length now comes from the period the lesson is in, as shown on your timetable, not from times printed in the imported PDF.",
          "Added a Total row under the chart so you can add up and check the numbers for each subject.",
          "Subjects are now sorted by 课时, then number of lessons, then name."
        ],
        "zh": [
          "修复了课时总数偏高的问题。每节课的时长现在按它所在的节次计算（以屏幕上的课表为准），不再用导入 PDF 里印的时间。",
          "图表下方新增“合计”行，可以把各科数字加起来核对。",
          "科目现在按课时排序，其次按节数，最后按名称。"
        ]
      }
    },
    {
      "build": "2026-10-27.4",
      "version": "V2.8",
      "date": "2026-10-27",
      "channel": "release",
      "title": {
        "en": "V2.8: Correct weekly 课时, better PDF import, paste import",
        "zh": "V2.8：每周课时计算正确、PDF 识别改进、粘贴导入"
      },
      "notes": {
        "en": [
          "课时 is back in the chart, with 1 课时 = 40 minutes. It now counts only the current week (A or B) instead of adding all weeks and halving, which gave numbers that didn't match the timetable.",
          "PDF import now works when the timetable only fills part of the page, such as a grid in the middle of an A4 sheet.",
          "Fixed the period number and time (for example \"1\" and \"08:00–08:40\") ending up in Monday's first cell.",
          "You can now paste a timetable: one lesson per line (\"Mon 1 Maths | Mr Chen | B12\"), or a grid copied from Excel. This works no matter how the PDF was made.",
          "Titles such as Dr now mark the start of a teacher's name, so \"Chemistry Dr Whitfield\" gives subject Chemistry and teacher Dr Whitfield."
        ],
        "zh": [
          "图表重新显示课时，1 课时 = 40 分钟。现在只统计当前这一周（A 周或 B 周），不再把所有周加起来再除以二，那样算出的数和课表对不上。",
          "课表只占页面一部分时（例如 A4 纸中间的一张表），PDF 导入现在也能识别。",
          "修复了节次和时间（例如“1”和“08:00–08:40”）混进周一第一格的问题。",
          "现在可以粘贴课表：每行一节课（“周一 1 数学 | 陈老师 | B12”），或直接从 Excel 复制整张表。和 PDF 怎么生成的无关。",
          "Dr 这类称谓会被当作老师名字的开头，“Chemistry Dr Whitfield”会识别为科目 Chemistry、老师 Dr Whitfield。"
        ]
      }
    },
    {
      "build": "2026-10-27.3",
      "version": "V2.7",
      "date": "2026-10-27",
      "channel": "release",
      "title": {
        "en": "V2.7: Fixed weekly hours, fixed PDF import being blocked",
        "zh": "V2.7：修复每周小时数、修复 PDF 无法导入"
      },
      "notes": {
        "en": [
          "Fixed the weekly chart showing too many hours. It divided minutes by 40 instead of 60, so seven 45-minute lessons showed as 7.1 hours; they now show 5.3.",
          "Fixed PDF import refusing everything with \"Tick OK on every row\". Filled cells now count as confirmed, and empty cells no longer block the import.",
          "The chart's footnote now describes clock hours instead of 课时."
        ],
        "zh": [
          "修复了每周图表小时数偏多的问题。之前把分钟数除以 40 而不是 60，7 节 45 分钟的课显示为 7.1 小时，现在显示 5.3 小时。",
          "修复了 PDF 导入一直提示“请为每一行勾选确认”而无法导入的问题。现在填了内容的格子算作已确认，空格子也不会阻止导入。",
          "图表下方的说明改为按实际小时描述，不再写课时。"
        ]
      }
    },
    {
      "build": "2026-10-27.2",
      "version": "V2.6",
      "date": "2026-10-27",
      "channel": "release",
      "title": {
        "en": "V2.6: Timetable import recognises more layouts, rooms and teachers",
        "zh": "V2.6：课表导入能识别更多排版、教室和老师"
      },
      "notes": {
        "en": [
          "Fixed the importer returning nothing when it couldn't find weekday labels near the top of the page. It now looks further down and accepts labels like \"MON 8:00\".",
          "If there is still no weekday header, the importer splits the page into Monday to Friday columns, which you can correct in the grid.",
          "Rows are now found even when the period numbers aren't in the left column.",
          "Two-digit room codes like C04 and B12 are now recognised as rooms instead of notes, as are named rooms like Lab 204, Hall 3 and 教室.",
          "Fixed \"Chemistry Dr Whitfield\" on one line being read entirely as the teacher. Subject, teacher and room now go into the right fields."
        ],
        "zh": [
          "修复了在页面上方找不到星期标签时导入结果为空的问题。现在会往下多找一些，并能识别“MON 8:00”这样的标签。",
          "如果仍找不到星期表头，会把页面分成周一到周五五列，你可以在表格里改正。",
          "节次数字不在最左列时，也能正确分出每一行。",
          "C04、B12 这类两位数教室编号现在会识别为教室，不再被当成备注。Lab 204、Hall 3、教室这类名称也能识别。",
          "修复了“Chemistry Dr Whitfield”写在一行时整行被当成老师的问题。科目、老师和教室现在会填到正确的位置。"
        ]
      }
    },
    {
      "build": "2026-10-27.1",
      "version": "V2.5",
      "date": "2026-10-27",
      "channel": "release",
      "title": {
        "en": "V2.5: Grid timetable importer, week selector, better teacher detection",
        "zh": "V2.5：表格式课表导入、周次选择、老师识别改进"
      },
      "notes": {
        "en": [
          "The timetable importer is now a grid with periods down the side and days across. Type a subject in any cell (it suggests your courses and names found in the PDF), with teacher and room fields below it.",
          "The old list view is still available under List.",
          "A week selector in the toolbar sets which week you are editing (every week, week A or week B), so alternating courses share one cell.",
          "PDF import now recognises teacher names like \"Mr Chen\", \"DR KAILI MADISON\", \"J. Smith\" and \"陈老师\", and splits \"Maths Mr Chen\" written on one line.",
          "Lines the importer can't sort are now kept in the lesson note for you to see instead of being thrown away.",
          "The grid scrolls sideways with the header kept in place, and fits on phones and iPad."
        ],
        "zh": [
          "课表导入改成表格：节次竖排、星期横排。在任意格子输入科目（会根据你已有的课程和 PDF 里找到的名称提示），老师和教室填在下面。",
          "原来的列表视图仍可在“列表”中使用。",
          "工具栏新增周次选择（每周、A 周、B 周），决定正在编辑哪一周，单双周交替的课可以放在同一格。",
          "PDF 导入现在能识别 “Mr Chen”“DR KAILI MADISON”“J. Smith”“陈老师” 这样的老师名，并能拆开写在一行的 “Maths Mr Chen”。",
          "无法归类的文字会保留在课程备注里给你看，不再直接丢掉。",
          "表格可以左右滚动，表头固定，在手机和 iPad 上也能正常显示。"
        ]
      }
    },
    {
      "build": "2026-10-26.1",
      "version": "V2.4",
      "date": "2026-10-26",
      "channel": "release",
      "title": {
        "en": "V2.4: Fixed dialogs opening far down the page, A/B week fix",
        "zh": "V2.4：修复弹窗出现在页面下方、A/B 周显示问题"
      },
      "notes": {
        "en": [
          "Fixed every dialog opening far down the page so you had to scroll to find it. Dialogs are centred on screen again.",
          "Fixed a day sometimes showing two lessons in the same slot. Week letters now match whether written as a or A, and an every-week lesson is hidden when a week A or B lesson is in the same slot."
        ],
        "zh": [
          "修复了所有弹窗都出现在页面很下方、要滚动很久才能看到的问题。弹窗重新显示在屏幕中央。",
          "修复了同一天同一节有时显示两节课的问题。周次字母不再区分大小写（a 和 A 视为相同），同一格已有 A 周或 B 周的课时，会隐藏“每周”的那节。"
        ]
      }
    },
    {
      "build": "2026-10-25.9",
      "version": "V2.3",
      "date": "2026-10-26",
      "channel": "release",
      "title": {
        "en": "V2.3: Fixed week A and B showing together, tomorrow's classes on homework",
        "zh": "V2.3：修复 A、B 周同时显示，作业页新增明天的课"
      },
      "notes": {
        "en": [
          "Fixed week A and week B lessons both showing on the same day when A/B rotation was turned off. Each day now shows only its own week, which also fixes the From today's classes list.",
          "Added a Tomorrow's classes row to the homework page. Tap a class to create homework for that subject, due tomorrow.",
          "Dialogs now open in the centre of the screen on all devices, including New task on touch screens. On small screens, long dialogs scroll inside.",
          "The phone header is now almost opaque, so content behind it no longer shows through."
        ],
        "zh": [
          "修复了关闭 A/B 轮换时，同一天同时显示 A 周和 B 周课程的问题。现在每天只显示当周的课，“来自今天的课”也随之修正。",
          "作业页新增“明天的课”一栏。点一节课即可新建该科目、明天截止的作业。",
          "所有设备上的弹窗现在都显示在屏幕中央，包括触屏上的“新建任务”。小屏幕上较长的弹窗可在内部滚动。",
          "手机顶栏改为几乎不透明，后面的内容不再透出来。"
        ]
      }
    },
    {
      "build": "2026-10-25.8",
      "version": "V2.2",
      "date": "2026-10-25",
      "channel": "release",
      "title": {
        "en": "V2.2: Phone top bar fix",
        "zh": "V2.2：修复手机顶栏"
      },
      "notes": {
        "en": [
          "On phones, the Month, Week and Agenda row could scroll through a gap above the top bar and get cut in half. The top bar now sits against the top of the screen, with only its bottom corners rounded.",
          "On computers and iPad the top bar still floats."
        ],
        "zh": [
          "手机上，「月 / 周 / 日程」那一行会从顶栏上方的缝隙里滚过，文字被切掉一半。现在手机顶栏贴住屏幕顶部，只有下面两个角是圆的。",
          "电脑和 iPad 上的顶栏仍然悬浮显示。"
        ]
      }
    },
    {
      "build": "2026-10-25.7",
      "version": "V2.1",
      "date": "2026-10-25",
      "channel": "release",
      "title": {
        "en": "V2.1: Bar overlap fixes, bars back on phones, updates wait for you",
        "zh": "V2.1：修复栏位重叠、手机栏位消失，更新等你确认"
      },
      "notes": {
        "en": [
          "Fixed pages starting too high, which put the top bar over the top of the content on computers, iPad and phones.",
          "On phones, the bottom bar no longer covers the last card when you scroll to the end.",
          "Fixed the top bar and the bottom tab bar disappearing on phones.",
          "Updates now wait for you. Before, the app could switch to a new version each time it opened, and the update prompt only appeared afterwards. Now it only changes when you tap Update now."
        ],
        "zh": [
          "修复了页面整体偏上、顶栏压住页面内容的问题，电脑、iPad 和手机上都已修好。",
          "手机上滚到底时，底栏不再盖住最后一张卡片。",
          "修复了手机上顶栏和底部标签栏消失的问题。",
          "更新现在会等你确认。以前每次打开应用都可能被悄悄换成新版本，更新提示反而在之后才出现。现在只有点「立即更新」才会更新。"
        ]
      }
    },
    {
      "build": "2026-10-25.6",
      "version": "V2.0",
      "date": "2026-10-25",
      "channel": "release",
      "title": {
        "en": "V2.0: New glass look, colour fixes, two new covers, AI helper removed",
        "zh": "V2.0：新玻璃外观、修复颜色、两张新封面、移除 AI 助手"
      },
      "notes": {
        "en": [
          "Redesigned the app around a translucent glass look. The sidebar, top bar, tab bar, cards and dialogs all use the same glass style.",
          "Fixed the grey, washed-out colours inside cards. Only the panels are see-through now; chips, tiles, dividers and input fields inside them use solid colours.",
          "The accent colour is now used to mark things that matter, not as a background tint.",
          "Added two covers: Holo, a rainbow sheen like oil on water, and Ember, a warm glow on a dark background. Removed the Reef and Nebula covers.",
          "Covers are still made from your two accent colours, so changing the colour scheme changes the cover too.",
          "Removed the AI study helper and the summariser, which never worked. The AI group is gone from Tools.",
          "This version also includes the recent update dialog, timetable column fixes and sync repair."
        ],
        "zh": [
          "界面改成了半透明玻璃风格，侧栏、顶栏、标签栏、卡片和弹窗使用同一种玻璃效果。",
          "修复了卡片里颜色发灰、发白的问题。现在只有面板是半透明的，面板里的标签、磁贴、分隔线和输入框都是实色。",
          "强调色现在只用来标出重要内容，不再铺成底色。",
          "新增两张封面：「全息」，像水面油膜一样的彩色光泽；「余烬」，暗色背景上的一团暖光。删除了 Reef 和 Nebula 两张封面。",
          "封面仍然由你的两个强调色生成，换配色时封面也会跟着变。",
          "删除了 AI 学习助手和摘要工具，这两个功能一直没能正常使用。工具页里的 AI 分组也去掉了。",
          "这个版本也包含了最近的更新确认弹窗、课表列宽修复和同步修复。"
        ]
      }
    },
    {
      "build": "2026-10-25.5",
      "version": "V1.7.5",
      "date": "2026-10-25",
      "channel": "release",
      "title": {
        "en": "V1.7.5: Update dialog, weekly hours label fix",
        "zh": "V1.7.5：更新弹窗、修正每周课时标签"
      },
      "notes": {
        "en": [
          "When a new version is found at start-up, the app now shows a dialog with Update now and Later. It replaces the small bar at the bottom, which was easy to miss.",
          "If you choose Later, the next launch will not ask again. Nothing installs until you choose.",
          "If another dialog is already open, the notice shows as the bottom bar instead, so it does not cover a form you are filling in.",
          "The update check now runs at start-up even when automatic checking is turned off.",
          "Fixed the weekly periods card showing numbers like \"1.1 periods\". That number is hours per week, and the label now says hours, for example \"1 lesson, 1.1 hours\"."
        ],
        "zh": [
          "启动时发现新版本，现在会弹出带「立即更新」和「稍后」的对话框，取代了底部那条容易被忽略的提示条。",
          "选「稍后」后，下次启动不会再提示。你不选择就不会安装。",
          "如果当时已经开着别的弹窗，提示会改为显示在底部条里，不会盖住你正在填写的表单。",
          "即使关闭了自动检查，启动时也会检查更新。",
          "修复了每周课时卡片显示「1.1 节」这类数字的问题。这个数字其实是每周小时数，现在标签写的是小时，例如「1 节，1.1 小时」。"
        ]
      }
    },
    {
      "build": "2026-10-25.4",
      "version": "V1.7.4",
      "date": "2026-10-25",
      "channel": "release",
      "title": {
        "en": "V1.7.4: Floating glass is the default, timetable text fixes",
        "zh": "V1.7.4：默认改为悬浮玻璃，修复课表文字截断"
      },
      "notes": {
        "en": [
          "Floating glass is now the default look. Before, the app started with the older Paper + Classic look by mistake.",
          "Existing devices switch to it once, but only if they still use the old default. A look you picked yourself stays as it is.",
          "Fixed the top corners of the floating top bar being cut off by the top of the screen.",
          "Timetable: subject names in Weekly periods are no longer cut off with \"…\". The column is wider and names can use two lines.",
          "Timetable: fixed the lesson count being cut off as \"1 lessor\"."
        ],
        "zh": [
          "悬浮玻璃现在是默认外观。以前应用一直误用旧的「纸面 + 经典」外观启动。",
          "已有设备会切换一次，但只限仍在用旧默认外观的设备。你自己选过的外观不会变。",
          "修复了悬浮顶栏上面两个圆角被屏幕顶边切掉的问题。",
          "课表：「每周课时」里的科目名不再被截断成省略号。这一列变宽了，名字可以显示两行。",
          "课表：修复了课时数被截成「1 lessor」的问题。"
        ]
      }
    },
    {
      "build": "2026-10-25.3",
      "version": "V1.7.3",
      "date": "2026-10-25",
      "channel": "release",
      "title": {
        "en": "V1.7.3: Periods and lessons now sync after pairing",
        "zh": "V1.7.3：配对后节次和课程能正常同步"
      },
      "notes": {
        "en": [
          "Fixed periods and lessons that were created before pairing a device never reaching your other devices.",
          "Pairing now uploads all of the device's data once, and paired devices check everything once per session, so both sides end up with the same data no matter which device paired first."
        ],
        "zh": [
          "修复了在配对之前就建好的节次和课程，一直不会同步到其他设备的问题。",
          "现在配对时会把这台设备的全部数据上传一次，已配对的设备每次使用时也会完整核对一次。不管哪台先配对，两边的数据最后都会一致。"
        ]
      }
    },
    {
      "build": "2026-10-25.2",
      "version": "V1.7.2",
      "date": "2026-10-25",
      "channel": "release",
      "title": {
        "en": "V1.7.2: Due-today reminder counts fixed",
        "zh": "V1.7.2：修正「今天截止」提醒的数量"
      },
      "notes": {
        "en": [
          "Fixed the reminder counting homework due tomorrow as due today.",
          "The reminder now shows today and tomorrow separately on one line, for example \"2 due today, 2 due tomorrow\", with correct wording for a single task and correct Chinese word order."
        ],
        "zh": [
          "修复了提醒把明天到期的作业也算成「今天截止」的问题。",
          "提醒现在在同一行里分别显示今天和明天的数量，只有一项作业时的说法和中文语序也都正确了。"
        ]
      }
    },
    {
      "build": "2026-10-25.1",
      "version": "V1.7.1",
      "date": "2026-10-25",
      "channel": "release",
      "title": {
        "en": "V1.7.1: Update tick fix, updates on every device, date field icons",
        "zh": "V1.7.1：修复更新页对勾、所有设备都能收到更新、日期框图标"
      },
      "notes": {
        "en": [
          "Fixed the green tick on the update screen, which showed as a white slash across the green dot.",
          "Every device is now told about updates, even with automatic checking turned off. Before, those devices stayed on old versions, which could also make sync look broken. Nothing installs until you tap.",
          "Date and time fields no longer cut their calendar icon in half.",
          "Added tests for timetable sync: periods and lessons created and edited on one device arrive on the other, and the start-up duplicate cleanup does not delete anything from a normal timetable."
        ],
        "zh": [
          "修复了更新页面的绿色对勾显示成一条白色斜线划过绿点的问题。",
          "即使关闭了自动检查，每台设备现在也会收到更新提示。以前这些设备会一直停在旧版本，还会让同步看起来出了问题。你不点就不会安装。",
          "日期和时间输入框不再把日历图标切掉一半。",
          "为课表同步加了测试：在一台设备上新建并修改的节次和课程能到另一台设备；启动时的重复清理不会删掉正常课表里的任何内容。"
        ]
      }
    },
    {
      "build": "2026-10-24.1",
      "version": "V1.7",
      "date": "2026-10-24",
      "channel": "release",
      "title": {
        "en": "V1.7: Form dialog layout fixes, updates wait for your approval",
        "zh": "V1.7：修复表单弹窗布局，更新需要你确认"
      },
      "notes": {
        "en": [
          "Fixed form dialogs leaving the right half empty. Rows with two fields, like Subject and Due time, now use the whole width of the dialog.",
          "The \"Set the deadline to the next lesson automatically\" note now sits under the row instead of being squeezed into the Due time column.",
          "Priority options are no longer cut off. \"Urgent + Important\" is shortened to \"Urgent + Imp\" so all five options fit.",
          "On phones, controls with four or five options now wrap to a second row instead of cutting off labels like \"Midterm / Final\".",
          "The update animation now shows a proper progress ring instead of a loose arc above the app icon.",
          "Updates no longer install by themselves while you are using the app. The app asks Update now or Later, and nothing changes until you choose. Your data stays the same either way."
        ],
        "zh": [
          "修复了表单弹窗右半边空白的问题。「科目 / 截止时间」这类两栏一行的输入现在会占满弹窗宽度。",
          "「自动设为下一次上课时间」的说明改为放在那一行下方，不再挤在很窄的截止时间列里。",
          "优先级选项不再被截断。标签缩短为「Urgent + Imp」，五个选项都能完整显示。",
          "手机上有四、五个选项的切换控件，放不下时会换到第二行，不再截断「Midterm / Final」这样的标签。",
          "更新动画现在是一个正常的进度环，不再是浮在图标上方的一段弧线。",
          "更新不会再在你使用中途自己安装。应用会问你「立即更新」还是「稍后」，你选之前什么都不变，两种情况下数据都不受影响。"
        ]
      }
    },
    {
      "build": "2026-10-22.7",
      "version": "V1.6.2",
      "date": "2026-10-22",
      "channel": "release",
      "title": {
        "en": "V1.6.2: Calendar layout restored",
        "zh": "V1.6.2：日历布局还原"
      },
      "notes": {
        "en": [
          "Undid the previous calendar change: the calendar is back to its original width, homework titles stay on one line, and the text size is unchanged.",
          "On iPad, calendar cells now have less padding, so about 13% more of each homework title is visible."
        ],
        "zh": [
          "撤回了上一版对日历的改动：日历恢复原来的宽度，作业标题仍然单行显示，字号不变。",
          "iPad 上日历格子的内边距变小了，每条作业标题能多显示约 13%。"
        ]
      }
    },
    {
      "build": "2026-10-22.6",
      "version": "V1.6.1",
      "date": "2026-10-22",
      "channel": "release",
      "title": {
        "en": "V1.6.1: Homework titles on the iPad calendar",
        "zh": "V1.6.1：iPad 日历显示作业标题"
      },
      "notes": {
        "en": [
          "On iPad, homework titles in the month calendar now wrap to two lines instead of being cut off after about ten characters.",
          "In iPad portrait, the calendar no longer switches to the dots-only view meant for phones, so homework titles now show.",
          "On iPad, the day panel next to the calendar is a little narrower, which gives each calendar column more room for titles."
        ],
        "zh": [
          "iPad 上，月历里的作业标题现在可以换到两行显示，不会在十个字左右就被截断。",
          "iPad 竖屏时，日历不再切换成手机用的「只显示圆点」模式，能看到作业标题了。",
          "iPad 上日历旁边的当日面板窄了一点，日历每一列能放下更多标题文字。"
        ]
      }
    },
    {
      "build": "2026-10-22.5",
      "version": "V1.6",
      "date": "2026-10-22",
      "channel": "release",
      "title": {
        "en": "V1.6: Install on iPad, no zoom on text fields, tablet layout",
        "zh": "V1.6：可安装到 iPad、输入框不再放大、平板布局"
      },
      "notes": {
        "en": [
          "You can now install S-Planner on iPad and iPhone: open it in Safari, tap Share, then Add to Home Screen. It opens from the Home Screen with its own icon and works offline.",
          "Unlike a Safari tab, the installed app's data is not cleared after a week without opening it. While you are in Safari, Settings > About shows the install steps.",
          "Tapping a text field in Safari no longer zooms the page in.",
          "iPad has its own layout. In portrait, the tab bar floats as a rounded bar near the bottom of the screen. In landscape you get the computer layout, with sidebar, calendar and day panel side by side.",
          "Removed the grey flash when you tap things in Safari. The installed app no longer bounces when you scroll past the edge, which used to pull the tab bar away from the bottom.",
          "The title row no longer slides under the clock, and the last row of content is no longer hidden behind the tab bar."
        ],
        "zh": [
          "现在可以把 S-Planner 装到 iPad 和 iPhone 上：在 Safari 里打开，点「分享」，再点「添加到主屏幕」。装好后从主屏幕打开，有自己的图标，离线也能用。",
          "和 Safari 标签页不同，装好的应用一周不打开也不会被清掉数据。还在 Safari 里时，「设置 › 关于」会显示安装步骤。",
          "在 Safari 里点输入框，页面不会再被放大。",
          "iPad 有了自己的布局：竖屏时标签栏是浮在屏幕底部的圆角条；横屏时和电脑一样，侧栏、日历和当日面板并排显示。",
          "去掉了 Safari 里点按时的灰色闪烁。装好的应用滑到边缘时不再回弹，底部标签栏也不会被带离屏幕底边。",
          "标题行不会再钻到时钟下面，最后一行内容也不会被标签栏挡住。"
        ]
      }
    },
    {
      "build": "2026-10-22.3",
      "version": "V1.5",
      "date": "2026-10-22",
      "channel": "release",
      "title": {
        "en": "V1.5: Settings and timetable layout fixes, new app icon",
        "zh": "V1.5：设置和课表布局修复、新应用图标"
      },
      "notes": {
        "en": [
          "Fixed the collapsed \"Advanced: use your own sync server\" panel in Settings > Data showing its fields on top of other text.",
          "Fixed the delete button in the timetable's lesson-times editor dropping onto its own line. Start time, end time and delete now stay on one row.",
          "On phones, \"due today\" and the expand arrow are no longer squeezed together.",
          "Fixed the Chinese period label, which read \"第几节 1\" instead of \"第 1 节\".",
          "New app icon: a lined planner page with a blue bookmark ribbon on a dark tile. It is used for the Windows, Android and browser icons and the logo inside the app."
        ],
        "zh": [
          "修复了「设置 › 数据」里折叠起来的「高级：使用自建的同步服务器」面板，仍把输入框显示在其他文字上面的问题。",
          "修复了课表「上课时间」编辑器里删除按钮掉到下一行的问题。开始时间、结束时间和删除按钮现在在同一行。",
          "手机上「今天截止」和展开箭头不再挤在一起。",
          "修正了中文节次标签：原来显示「第几节 1」，现在显示「第 1 节」。",
          "新应用图标：深色底板上一张带横线的计划纸，配一条蓝色书签丝带。Windows、安卓、浏览器图标和应用内标志都换成了它。"
        ]
      }
    },
    {
      "build": "2026-10-22.2",
      "version": "V1.4",
      "date": "2026-10-22",
      "channel": "release",
      "title": {
        "en": "V1.4: Phone updates fixed, homework first, fewer stacked notices",
        "zh": "V1.4：修复手机更新、当日面板先显示作业、提示不再堆叠"
      },
      "notes": {
        "en": [
          "Fixed phones not receiving updates. A leftover \"Restoring V4.1\" screen took over every launch and ended in \"V4.1 could not load\". It is now turned off, so the app starts normally and phones get updates again.",
          "Calendar: the day panel under the month grid now lists your homework and events first, and the timetable after them.",
          "Fixed notices piling up on phones and covering the screen and the new-task button. At most two notices show at once (three on computers), and the oldest one goes away when a new one arrives."
        ],
        "zh": [
          "修复了手机收不到更新的问题。一个遗留的「正在恢复 V4.1…」页面会在每次启动时出现，最后显示「V4.1 无法加载」。现在已停用，应用能正常启动，手机也能收到更新了。",
          "日历：月历下方的当日面板现在先列作业和日程，课表放在后面。",
          "修复了手机上多条提示叠在一起、挡住屏幕和「新建」按钮的问题。现在最多同时显示两条（电脑上三条），有新提示时最旧的一条会消失。"
        ]
      }
    },
    {
      "build": "2026-10-22.1",
      "version": "V1.3",
      "date": "2026-10-22",
      "channel": "release",
      "title": {
        "en": "V1.3: New icon, class hours fix, duplicate lessons, Design picker on phones",
        "zh": "V1.3：新图标、修复课时、删除重复课程、手机可选设计方案"
      },
      "notes": {
        "en": [
          "New app icon: a line drawing of a ruled planner page with rings and a pen. It stays clear at every size.",
          "Fixed phones showing 0.25 class hours (课时) because of an old cached version. Phones now show the correct numbers: 1 课时 is 40 minutes and a 60-minute block counts as 1.5.",
          "Duplicate lessons are now removed at start-up. If two lessons are on the same day and period, and are not an A/B week pair, the hidden copy is deleted, so lessons no longer sit on top of each other.",
          "The calendar Design picker now shows on phones in Settings > Appearance, the same as on computers."
        ],
        "zh": [
          "新应用图标：线条画的计划本，带横线、线圈和一支笔，各种尺寸下都清楚。",
          "修复了手机因缓存旧版本而把课时显示成 0.25 的问题。现在显示正确数字：1 课时为 40 分钟，60 分钟的课计 1.5 课时。",
          "启动时会自动删除重复的课：如果两节课在同一天同一节，又不是单双周轮换，会删掉被隐藏的那一节，两节课不会再叠在一起。",
          "日历「设计方案」现在在手机的「设置 › 外观」里也能看到，和电脑上一样。"
        ]
      }
    },
    {
      "build": "2026-10-21.12",
      "version": "V1.2",
      "date": "2026-10-21",
      "channel": "release",
      "title": {
        "en": "V1.2: Weekly periods count fixed, new app icon",
        "zh": "V1.2：修正每周课时、新应用图标"
      },
      "notes": {
        "en": [
          "Weekly periods (课时) are now counted per week. With A/B weeks the two-week total is halved; before, the numbers were about double.",
          "New app icon: a four-point star with two light arcs on a glass tile, matching the glass style of the app."
        ],
        "zh": [
          "每周课时现在按每周计算。单双周轮换时，两周的总数会减半；以前的数字大约是实际的两倍。",
          "新应用图标：玻璃质感方块上的一颗四角星和两道光弧，和应用的玻璃风格一致。"
        ]
      }
    },
    {
      "build": "2026-10-21.11",
      "version": "V1.1",
      "date": "2026-10-21",
      "channel": "release",
      "title": {
        "en": "V1.1: Weekly periods in class hours, new icon, easier timetable import",
        "zh": "V1.1：每周课时按课时计算、新图标、课表导入更简单"
      },
      "notes": {
        "en": [
          "Weekly periods are now counted in class hours (课时): 1 课时 is 40 minutes, a double period is 2 and a 60-minute block is 1.5. The number of lessons is still shown next to it.",
          "Fixed lessons without period times being counted as full periods. They are now marked instead of being counted.",
          "Fixed the A/B week selector changing the weekly total. It now only labels the view.",
          "Redesigned the app icon in the same glass style as the app.",
          "Text is easier to read, the palette picker uses cards, and switching colours is animated.",
          "Timetable import is simpler: rows are ticked for you, and there are Check all and Clear all buttons.",
          "Added instructions for importing the One System PDF."
        ],
        "zh": [
          "每周课时改为按「课时」计算，不再按节数：1 课时为 40 分钟，两连堂计 2 课时，60 分钟的课计 1.5 课时。旁边仍会显示节数。",
          "修复了没有节次时间的课被当成整节课计算的问题，现在这些课会被标出来，不再计入。",
          "修复了单双周选择器会改变每周总数的问题，现在它只用来标注视图。",
          "应用图标重新设计，和界面使用同一种玻璃风格。",
          "文字更容易看清；配色选择改成卡片，切换配色时有动画。",
          "课表导入更简单：会自动勾选行，并有「全部勾选」和「全部取消」按钮。",
          "新增 One System PDF 的导入说明。"
        ]
      }
    },
    {
      "title": {
        "en": "V1.0: First release, PDF timetable import, better search, auto deadlines",
        "zh": "V1.0：第一个正式版、PDF 课表导入、搜索改进、自动截止日期"
      },
      "build": "2026-10-21.10",
      "version": "V1.0",
      "date": "2026-10-21",
      "channel": "release",
      "notes": {
        "en": [
          "First release. All earlier builds are now labelled Test System Vx.x.",
          "Faint text is darker, so labels, chips, tiles and timetable captions are easier to read.",
          "A short update animation plays after each update. You can replay it from About.",
          "Added new artwork for the page, cover and side bar, made from your colour palette. Text on top of it stays readable.",
          "Search: press Enter to search, results are grouped, and you can move through them with the keyboard. It now also finds teachers, rooms, notes, tools and timetable entries.",
          "Timetable import reads your school PDF on your device, lets you check every cell, and only saves rows you confirm.",
          "Optional automatic homework deadlines: the due date is set to the next time that class actually meets, including A/B weeks.",
          "Teachers are shown in the timetable, can be searched, and are kept when subjects sync.",
          "When importing, you can link to an existing course or create a new one, choose which name to keep, and move the old homework and grades over.",
          "Device renaming, the file transfer station and file downloads now work right after pairing."
        ],
        "zh": [
          "第一个正式版本。之前所有构建统一标记为测试系统 Vx.x。",
          "浅色文字加深了，标签、胶囊、磁贴和课表说明更容易看清。",
          "每次更新后会播放一段简短的动画，可以在「关于」里重新播放。",
          "新增页面、封面和侧栏的插画，由你的配色生成，上面的文字仍然清楚可读。",
          "搜索：按回车搜索，结果分组显示，可以用键盘切换。现在也能搜到老师、教室、笔记、工具和课表。",
          "课表导入会在本机读取学校的 PDF，让你逐格核对，只保存你确认过的行。",
          "可选的作业自动截止：截止时间设为这门课下一次真正上课的时间，支持单双周。",
          "老师会显示在课表里，可以搜索，科目同步时也会保留。",
          "导入时可以关联已有课程或新建课程，选择保留哪个名称，并把原来的作业和成绩一起迁移过去。",
          "设备重命名、文件中转站和文件下载在配对后就能直接使用。"
        ]
      }
    },
    {
      "version": "Test System V4.1",
      "build": "2026-10-20.4",
      "date": "2026-10-20",
      "title": {
        "en": "Test System V4.1: Due today and tomorrow counts on the home cover",
        "zh": "测试系统 V4.1：首页封面显示今天和明天到期数量"
      },
      "notes": {
        "en": [
          "The home cover now shows how many items are due today and how many are due tomorrow, instead of \"Nothing due today\".",
          "These counts now also show on phones. They used to be hidden on narrow screens.",
          "A day with nothing due shows 0 in a lighter colour, so real deadlines stand out."
        ],
        "zh": [
          "首页封面不再显示「今天没有到期的作业」，而是显示今天到期几项、明天到期几项。",
          "这两个数字现在在手机上也会显示，以前在窄屏上是隐藏的。",
          "某天没有作业时显示 0，颜色更淡，真正的截止日期更显眼。"
        ]
      }
    },
    {
      "version": "Test System V4.0",
      "build": "2026-10-20.3",
      "date": "2026-10-20",
      "title": {
        "en": "Test System V4.0: Device list, new pairing codes, Help screen, Grades fixes",
        "zh": "测试系统 V4.0：设备列表、新配对码、帮助页、成绩页修复"
      },
      "notes": {
        "en": [
          "The app is now called S-Planner everywhere: window title, icon label, About, install banner and report card.",
          "Added a Help screen that explains what each screen is for, how marks are calculated, how pairing two devices works and where your data is stored.",
          "There are no accounts. You do not sign in; a pairing code is all you need.",
          "The sync card now shows the pairing code, how many of the 20 device slots are used, which devices they are, when each was last seen, and which one you are using.",
          "Unpairing now asks you to confirm and says that nothing will be deleted.",
          "Added buttons to rename this device, remove another device, copy the pairing link, sync now, upload everything again and resync everything.",
          "Pairing codes now look like xxxx-xxxx-xxxx, made of random lowercase letters without the app name. Old codes are converted on first launch and keep working, so a phone that has not updated still reaches the same data.",
          "Each pairing code allows up to 20 devices, checked by the server. A 21st device is refused with a clear message.",
          "The sync server now saves data before confirming it, repairs data that was only half written, and keeps a daily backup of each pairing code's data for 14 days to restore missing files. Transferred files get the same protection.",
          "Added three looks, Crystal, Frost and Smoke, each in clear, frosted or deep glass.",
          "You can turn off software updates. When they are off, nothing downloads in the background, and Check now shows what is available before you install it.",
          "Fixed the > button on a subject in Grades, which never opened. It now expands the subject to show category averages, recent items and two buttons.",
          "Fixed the colour on the Total average and Raw GPA score tiles stopping one pixel short of the edge.",
          "Fixed the calendar top bar having square corners. It is now rounded like the cards below it.",
          "Fixed the settings tabs on phones wrapping onto two rows or getting cut off. They now fit in one row of five.",
          "The device list now shows the type of device (Phone, Tablet, Computer) instead of an operating system name."
        ],
        "zh": [
          "应用在所有地方都叫 S-Planner：窗口标题、图标名称、关于页、安装提示和成绩单。",
          "新增「帮助」页：说明每个页面的用途、分数怎么算、两台设备配对后会怎样，以及数据存在哪里。",
          "应用没有任何账号，不需要登录，有配对码就够了。",
          "同步卡片现在会显示配对码、20 个名额里已用几个、分别是哪些设备、各自最近在线时间，以及哪一台是你手上这台。",
          "解绑前会先问「是否确认解绑？」，并说明不会删除任何数据。",
          "新增按钮：重命名本设备、移除其他设备、复制配对链接、立即同步、重新上传全部数据、完整重新同步。",
          "配对码改为 xxxx-xxxx-xxxx 格式，由随机小写字母组成，不含产品名。旧配对码会在首次启动时转换，并且仍然可用，所以还没更新的手机也能连到同一份数据。",
          "每个配对码最多 20 台设备，由服务器检查。第 21 台会被拒绝，并给出明确提示。",
          "同步服务器现在先保存数据再确认，会修复只写了一半的数据，并为每个配对码的数据每天备份一次、保留 14 天，文件丢失时用来恢复。中转的文件也有同样的保护。",
          "新增三种外观：水晶、磨砂、烟灰，每种都有清透、雾面、深色三档玻璃。",
          "可以关闭自动更新。关闭后不会在后台下载任何东西；点「立即检查」会先告诉你有哪个新版本，再由你决定是否安装。",
          "修复了成绩页科目旁的 > 按钮点不开的问题。现在点开会显示各类别平均分、最近条目和两个按钮。",
          "修复了总分和 Raw GPA 分数磁贴的底色差一像素没铺满的问题。",
          "修复了日历顶栏是方角的问题，现在和下方卡片一样是圆角。",
          "修复了手机上设置标签折成两行或被截断的问题，现在五个标签排在一行。",
          "设备列表现在显示设备类型（手机、平板、电脑），不再显示系统名称。"
        ]
      }
    },
    {
      "version": "Test System V3.3",
      "build": "2026-10-20.2",
      "date": "2026-10-20",
      "title": {
        "en": "Test System V3.3: Design picker, your own artwork, glass look, phone fixes",
        "zh": "测试系统 V3.3：设计方案、自定义图片、玻璃外观、手机修复"
      },
      "notes": {
        "en": [
          "Added a Design picker in Settings with six looks: Art classic, Floating glass, Deep glass, Solid bar, Icon rail and Plain paper. Each one sets the bar, surface and artwork together.",
          "Art classic has a soft colour wash with blurred circles behind the left bar, a bright cover, and a picture behind the right column.",
          "The left bar, home cover, right column and page background can each use your own photo or one of seven built-in artworks. Built-in artworks use your two colours and change when you change the palette.",
          "Glass panels now look more like glass, with a pastel background behind them, blur, a light top edge, a soft inner glow and a darker bottom edge.",
          "All of this works on phones too. The left-bar picture appears on the top bar and tab bar, since phones have no left bar.",
          "The blurred circles no longer overlap and fade out softly at the edges.",
          "Fixed sidebar and page background pictures not showing at all.",
          "Fixed the phone tab bar moving 12px off the screen after choosing a design with artwork.",
          "Fixed the year wrapping onto a second line in the date on the calendar's right-hand card."
        ],
        "zh": [
          "设置里新增「设计方案」，共六种外观：经典图文、悬浮玻璃、深色玻璃、实色侧栏、图标窄栏、纯纸面。选一种就会同时设好侧栏、背景和图案。",
          "经典图文的左侧栏后面是柔和的底色和模糊光斑，封面色彩鲜明，右栏后面也有图。",
          "左栏、首页封面、右栏和页面背景都可以放你自己的照片，或七种内置图案之一。内置图案用你的两种颜色生成，换配色时会跟着变。",
          "玻璃面板更像玻璃了：后面有柔和的浅色背景，带模糊效果、浅色顶边、内侧柔光和较深的底边。",
          "这些在手机上同样有效。因为手机没有左栏，左栏的图片会显示在顶栏和底栏上。",
          "模糊光斑不再互相重叠，边缘会柔和地淡出。",
          "修复了侧栏和页面背景图片完全不显示的问题。",
          "修复了选择带图案的设计后，手机底栏偏出屏幕 12px 的问题。",
          "修复了日历右侧卡片里的日期把年份挤到第二行的问题。"
        ]
      }
    },
    {
      "version": "Test System V3.2",
      "build": "2026-10-19.8",
      "date": "2026-10-19",
      "title": {
        "en": "Test System V3.2: Faster loading, file transfer station, cover fixes",
        "zh": "测试系统 V3.2：加载更快、文件中转站、封面修复"
      },
      "notes": {
        "en": [
          "The app now downloads about four times less data when it opens: about 220 KB instead of 930 KB. After the first visit, files are kept and not downloaded again until the next version.",
          "New tool: File transfer station. Add a file on your laptop, then open the app on your phone and download it. Any file type, up to 200 MB per file, no account needed.",
          "Transferred files belong only to your pairing code and are never listed publicly.",
          "On phones, month cells show dots again instead of bars. The dots are now 6px with a soft shadow, so they are easier to see.",
          "Fixed the home cover showing plain grey. Built-in covers show their two-colour gradient again.",
          "Fixed two-colour palettes: gradients that used the second colour were not showing.",
          "Card icons now sit next to the title instead of above it, so card headers take up less space."
        ],
        "zh": [
          "打开应用时下载的数据少了约四分之三：约 220 KB，以前是 930 KB。第一次打开后文件会保存在本地，到下一个版本之前不用再下载。",
          "新工具：文件中转站。在电脑上添加一个文件，在手机上打开应用就能下载。支持任意文件类型，单个文件最大 200 MB，不需要账号。",
          "中转的文件只属于你的配对码，不会被公开列出。",
          "手机上月历格子恢复显示圆点，不再是色条。圆点改为 6px 并加了淡淡的阴影，更容易看清。",
          "修复了首页封面显示成一片灰色的问题，内置封面重新显示双色渐变。",
          "修复了双色配色：用到第二种颜色的渐变之前都不显示。",
          "卡片图标移到标题旁边，不再单独占一行，卡片顶部更紧凑。"
        ]
      }
    },
    {
      "version": "Test System V3.1",
      "build": "2026-10-19.7",
      "date": "2026-10-19",
      "title": {
        "en": "Test System V3.1: See-through glass, update prompt, cover shortcut",
        "zh": "测试系统 V3.1：透明玻璃、更新询问、封面快捷入口"
      },
      "notes": {
        "en": [
          "Glass panels are now see-through enough to show the colour behind them, with a light edge and a sheen.",
          "This also works on phones, including behind the calendar and day panel.",
          "New versions are offered with Update now or Later, including ones already downloaded for offline use. The app no longer reloads while you are working.",
          "An empty dashed strip on the home screen lets you add a cover picture with one tap.",
          "The completion tick is bigger: 23px, or 26px on phones.",
          "The pictures section moved to the top of Appearance, above the colour card.",
          "Month cells on phones keep showing dots."
        ],
        "zh": [
          "玻璃面板现在足够透明，能看到后面的颜色，并带有高光边缘和光泽。",
          "手机上同样有效，日历和当日面板后面也有这层颜色。",
          "有新版本时会询问「立即更新」还是「稍后」，已经为离线使用下载好的版本也一样。你操作时应用不会再自动重新加载。",
          "首页有一条虚线空位，点一下就能添加封面图片。",
          "完成勾变大了：电脑上 23px，手机上 26px。",
          "图片设置移到「外观」页最上面，在配色卡片之前。",
          "手机上月历格子继续显示圆点。"
        ]
      }
    },
    {
      "version": "Test System V3.0",
      "build": "2026-10-19.6",
      "date": "2026-10-19",
      "title": {
        "en": "Test System V3.0: Colour palettes, layout styles, your own photos, fixes",
        "zh": "测试系统 V3.0：配色、外壳样式、自己的照片、问题修复"
      },
      "notes": {
        "en": [
          "Choose from 14 colour palettes, 8 single colours and 6 two-colour ones like blue into yellow, or pick any colour from the wheel or with a hex code.",
          "Buttons can use a gradient. Picking a two-colour palette turns gradients on automatically.",
          "Four layout styles, which mostly change the left bar: Classic, Rail, Floating and Filled.",
          "Glass panels are now see-through enough to show the colour behind them, with a light edge, an inner rim and a sheen.",
          "New versions are offered with Update now or Later, including ones already downloaded for offline use. The app no longer reloads while you are working.",
          "If you choose Later, the update notice stays hidden for 12 hours.",
          "An empty dashed strip on the home screen lets you add a cover picture with one tap.",
          "You can add your own photos in three places: behind the left bar, as the home cover, and behind the page.",
          "Each picture has a strength slider, so you can fade a busy photo into a light texture.",
          "You can add a picture to a subject. Drag the marker to the part you want to keep in view.",
          "Notifications are now glass cards whose text wraps instead of running off the screen.",
          "Fixed the app name in the top-left corner showing inside a grey box with a border.",
          "Fixed the page title being cut off as \"Calen…\" on phones. The search box now makes room for it.",
          "Fixed the whole page sometimes being pushed off screen on laptops.",
          "Fixed the date in the phone header wrapping onto four lines and spilling out of the bar.",
          "Fixed the Points tile in Grades showing a dash instead of your points."
        ],
        "zh": [
          "可以选 14 套配色：8 套单色，6 套双色（比如蓝到黄），也可以用色盘或十六进制代码选任意颜色。",
          "按钮可以用渐变色。选双色配色时会自动打开渐变。",
          "四种布局样式，主要改变左侧栏：经典、图标栏、悬浮、填充。",
          "玻璃面板现在足够透明，能看到后面的颜色，并带有高光边缘、内圈和光泽。",
          "有新版本时会询问「立即更新」还是「稍后」，已经为离线使用下载好的版本也一样。你操作时应用不会再自动重新加载。",
          "选「稍后」后，十二小时内不会再提示更新。",
          "首页有一条虚线空位，点一下就能添加封面图片。",
          "你自己的照片可以放在三个位置：左侧栏后面、首页封面、页面背景。",
          "每张图片都有强度滑块，太花的照片可以调淡成一层纹理。",
          "科目也可以配图。把标记拖到你想保留在画面里的位置即可。",
          "通知改为玻璃卡片，文字会自动换行，不再超出屏幕。",
          "修复了左上角的应用名称显示在一个带边框的灰色方块里的问题。",
          "修复了手机上页面标题被截成「Calen…」的问题，现在搜索框会让出位置。",
          "修复了电脑上整个页面有时被挤出屏幕的问题。",
          "修复了手机标题栏里的日期折成四行并超出标题栏的问题。",
          "修复了成绩页「Points」磁贴显示破折号、不显示实际分数的问题。"
        ]
      }
    },
    {
      "version": "Test System V2.0",
      "build": "2026-10-19.3",
      "date": "2026-10-19",
      "title": {
        "en": "Test System V2.0: New design, Timetable view, three new tools",
        "zh": "测试系统 V2.0：新界面、课表视图、三个新工具"
      },
      "notes": {
        "en": [
          "Redesigned the interface with a paper-and-ink style, thin dividing lines, one accent colour and serif numbers for scores.",
          "New app icon using the same gradient as the app.",
          "On phones, the calendar shows events in a day list that uses the screen width, so they are no longer cut off.",
          "New Timetable view: A/B weeks, the current and next class, and hours per subject.",
          "Added three tools: a function grapher, a mistake log and an essay outliner.",
          "Fixed problems with arrows, filters, dialogs and option switches across the app.",
          "Fixed counts like \"1 tasks\". Counts now read correctly in English and Chinese.",
          "Upgrading no longer risks your data: the old data file is copied first, and an unreadable file is kept instead of being replaced.",
          "Settings > Data now shows data health: number of records, snapshots, size and the last upgrade.",
          "Sync is private: each pairing code has its own space, weak codes are refused, and the sync server supports more than 500 devices.",
          "Added this release log to the app, with every version since V1.0.",
          "Updating the installed app takes one tap. You do not need to reinstall, and your data stays as it is."
        ],
        "zh": [
          "界面重新设计：纸和墨水的风格、细分隔线、一种强调色，分数用衬线数字。",
          "新应用图标，和界面使用同一套渐变色。",
          "手机上的日历用整行的日程列表显示事件，不会再被截断。",
          "新增「课表」视图：单双周、当前和下一节课、每科的周课时。",
          "新增三个工具：函数绘图、错题本、作文提纲。",
          "修复了箭头、筛选、弹窗和切换控件的各种问题。",
          "修复了「1 tasks」这类错误，中英文的数量表达都已修正。",
          "升级不会丢数据：会先复制旧的数据文件；文件读不出来时会保留原件，不会被覆盖。",
          "「设置 > 数据」新增数据状态：记录数、快照、占用空间和上次升级时间。",
          "同步是私密的：每个配对码有独立空间，太弱的配对码会被拒绝，同步服务器可支持 500 台以上设备。",
          "应用内新增更新日志，包含从 V1.0 起的每个版本。",
          "点一下就能更新已安装的应用，不用重装，数据也不受影响。"
        ]
      }
    },
    {
      "version": "Test System V1.9",
      "build": "2026-10-07.10",
      "date": "2026-10-08",
      "title": {
        "en": "Test System V1.9: New visual style, Update tool",
        "zh": "测试系统 V1.9：新视觉风格、更新工具"
      },
      "notes": {
        "en": [
          "New visual style with layered shading, a grid of tiles and larger headings.",
          "Added an Update tool that checks for updates, explains what changed and installs with one tap."
        ],
        "zh": [
          "新的视觉风格：分层的光影、格子式布局和更大的标题字。",
          "新增「更新」工具，可以检查更新、说明改了什么，并一键安装。"
        ]
      }
    },
    {
      "version": "Test System V1.8",
      "build": "2026-10-07.9",
      "date": "2026-10-08",
      "title": {
        "en": "Test System V1.8: Build number in Settings, Check for updates button",
        "zh": "测试系统 V1.8：设置显示版本号、检查更新按钮"
      },
      "notes": {
        "en": [
          "Settings shows the exact version this device is running.",
          "Added a Check for updates button."
        ],
        "zh": [
          "设置里会显示这台设备当前运行的具体版本。",
          "新增手动「检查更新」按钮。"
        ]
      }
    },
    {
      "version": "Test System V1.7",
      "build": "2026-10-07.8",
      "date": "2026-10-07",
      "title": {
        "en": "Test System V1.7: New app icon, updates apply on next open",
        "zh": "测试系统 V1.7：新应用图标、更新在下次打开时生效"
      },
      "notes": {
        "en": [
          "New app icon for Windows, Android and the browser tab.",
          "Added a build number so new changes show up the next time you open the app."
        ],
        "zh": [
          "新的应用图标，用于 Windows、安卓和浏览器标签页。",
          "新增构建编号，发布的改动会在下次打开应用时生效。"
        ]
      }
    },
    {
      "version": "Test System V1.6",
      "build": "2026-10-07.7",
      "date": "2026-10-07",
      "title": {
        "en": "Test System V1.6: Project category, GPA calculator",
        "zh": "测试系统 V1.6：项目类别、GPA 计算器"
      },
      "notes": {
        "en": [
          "Added a fourth grade category, Project, with its own averages.",
          "Added the Raw GPA score and an SHSID GPA calculator."
        ],
        "zh": [
          "新增第四个类别「项目」，单独计算平均分。",
          "新增 Raw GPA 分数和上海中学国际部（SHSID）GPA 计算器。"
        ]
      }
    },
    {
      "version": "Test System V1.5",
      "build": "2026-10-07.6",
      "date": "2026-10-07",
      "title": {
        "en": "Test System V1.5: Reorder and pin tools",
        "zh": "测试系统 V1.5：工具排序和置顶"
      },
      "notes": {
        "en": [
          "You can drag tools into any order and pin the ones you use most.",
          "Your tool layout syncs to all your devices."
        ],
        "zh": [
          "工具可以拖动排序，常用的工具可以置顶。",
          "工具布局会同步到你的所有设备。"
        ]
      }
    },
    {
      "version": "Test System V1.4",
      "build": "2026-10-07.5",
      "date": "2026-10-07",
      "title": {
        "en": "Test System V1.4: Study tools, scientific calculator, AI helper",
        "zh": "测试系统 V1.4：学习工具、科学计算器、AI 助手"
      },
      "notes": {
        "en": [
          "Added study tools: timers, flashcards, formula sheets and more.",
          "Added a scientific calculator and an AI study helper."
        ],
        "zh": [
          "新增学习工具：计时器、单词卡、公式表等。",
          "新增科学计算器和 AI 学习助手。"
        ]
      }
    },
    {
      "version": "Test System V1.3",
      "build": "2026-10-07.4",
      "date": "2026-10-07",
      "title": {
        "en": "Test System V1.3: Separate averages, letter grades, English and Chinese",
        "zh": "测试系统 V1.3：分类平均分、字母等级、中英双语"
      },
      "notes": {
        "en": [
          "Homework, Test / ICTA and Exam are now averaged separately.",
          "Letter grades follow the half-point rule.",
          "The interface is available in English and Chinese."
        ],
        "zh": [
          "作业、测验 / ICTA 和考试分开计算平均分。",
          "字母等级按半分规则判定。",
          "界面支持中文和英文。"
        ]
      }
    },
    {
      "version": "Test System V1.2",
      "build": "2026-10-07.3",
      "date": "2026-10-07",
      "title": {
        "en": "Test System V1.2: Finished homework section, scores and dates",
        "zh": "测试系统 V1.2：已完成作业、分数和日期"
      },
      "notes": {
        "en": [
          "Ticking off homework moves it to a Finished section.",
          "You can record a score and see when homework was assigned and completed."
        ],
        "zh": [
          "勾选完成的作业会移到「已完成」区。",
          "可以录入分数，并查看布置日期和完成日期。"
        ]
      }
    },
    {
      "version": "Test System V1.1",
      "build": "2026-10-07.2",
      "date": "2026-10-07",
      "title": {
        "en": "Test System V1.1: Colour tags, labels, urgency, custom subject colours",
        "zh": "测试系统 V1.1：颜色标签、标签、紧急程度、自定义科目颜色"
      },
      "notes": {
        "en": [
          "Each task can have a colour tag, labels and an urgency level.",
          "More subject colours, plus a picker for choosing your own."
        ],
        "zh": [
          "每条作业可以加颜色标签、自定义标签和紧急程度。",
          "科目颜色更多了，也可以自己选颜色。"
        ]
      }
    }
  ];
  global.__RELEASES_PARTIAL = false;
})(window);
