# DailyList

**规律的生活 是 生活的规律**

一个 Windows 桌面待办事项应用，集成了桌面宠物悬浮窗、任务提醒、系统托盘等能力。使用 Electron + React + TypeScript 构建。

---

## 功能

### 任务管理

- 添加任务，支持标题、备注、日期、开始/截止时间、提醒时间
- 三级优先级（普通 / 重要 / 紧急），左侧色条直观区分
- 自定义标签，按标签筛选
- 任务置顶、复制、搜索、按日期/状态/优先级过滤
- 快捷模板一键添加常用任务
- 倒计时显示，临近截止自动变红

### 桌面宠物

- 无边框悬浮窗，始终置顶，毛玻璃背景
- 三种形态：Blob / 猫咪 / 小鸡，SVG 绘制 + CSS 动画
- 根据任务状态变化表情：空闲 → 注意 → 焦虑 → 生气 → 开心
- 支持戳一戳交互、双击打开主窗口、右键快捷菜单
- 宠物工坊：自定义颜色、腮红、帽子/蝴蝶结配饰
- 小/中两种尺寸

### 提醒通知

- Windows 原生通知，点击通知打开主窗口
- 可暂停提醒（1 小时 / 到明天），恢复后自动补发
- 系统托盘常驻，托盘菜单快捷操作
- 单实例锁，重复启动自动激活已有窗口

### 其他

- 深色模式
- 数据导入/导出 JSON
- 开机自启
- 近期天数可配置（3/7/14 天）

---

## 技术栈

| 类别 | 技术 |
|------|------|
| 框架 | Electron 31 |
| 前端 | React 18 + TypeScript |
| 构建 | Vite 5 + vite-plugin-electron |
| 样式 | Tailwind CSS 3 |
| 状态管理 | Zustand |
| 图标 | Lucide React |
| 日期 | date-fns |
| ID 生成 | nanoid |
| 打包 | electron-builder (NSIS) |

---

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发模式（浏览器预览）
npm run dev

# 启动桌面开发模式（Electron 窗口）
npm run desktop:dev

# 构建桌面安装包
npm run desktop:build
```

构建产物输出到 `release/` 目录。

---

## 项目结构

```
├── electron/            # Electron 主进程
│   ├── main.ts          # 主窗口、宠物窗口、托盘、IPC、提醒调度
│   ├── preload.ts       # 预加载脚本，暴露 electronAPI
│   ├── reminder.ts      # 提醒检测逻辑
│   └── shared.ts        # 数据持久化（JSON 文件读写）
├── src/
│   ├── main.tsx         # React 入口
│   ├── App.tsx          # 根组件
│   ├── types.ts         # 类型定义
│   ├── components/
│   │   ├── AddTodo.tsx      # 添加任务表单
│   │   ├── TodoItem.tsx     # 任务条目（编辑/操作）
│   │   ├── TodoList.tsx     # 任务列表
│   │   ├── FilterBar.tsx    # 搜索与过滤
│   │   ├── Header.tsx       # 日期导航
│   │   ├── Settings.tsx     # 设置面板
│   │   ├── About.tsx        # 关于弹窗
│   │   ├── ConfirmModal.tsx # 确认弹窗
│   │   └── pet/
│   │       ├── PetWidget.tsx  # 宠物悬浮窗布局
│   │       ├── PetCanvas.tsx  # SVG 宠物渲染（三种形态+表情）
│   │       └── PetWorkshop.tsx# 宠物工坊配置面板
│   ├── store/
│   │   ├── todoStore.ts     # 任务状态（Zustand）
│   │   └── settingsStore.ts # 设置状态（Zustand）
│   └── utils/
│       ├── countdown.ts     # 倒计时计算
│       └── date.ts          # 日期工具
├── resources/           # 图标等静态资源
├── scripts/             # 构建脚本
└── package.json
```

---

## 数据存储

任务和设置以 JSON 文件存储在 Electron `userData` 目录下：

- `daily-list-todos.json` — 任务数据
- `daily-list-settings.json` — 设置数据

支持通过设置面板导出/导入备份。

---

## 许可

MIT
<img width="597" height="838" alt="image" src="https://github.com/user-attachments/assets/ff8e49c3-d9ec-46f6-b7f6-5f1d839d0c24" />
<img width="289" height="399" alt="image" src="https://github.com/user-attachments/assets/e1e07b89-8dc2-4ad4-97d5-226396563f1f" />
