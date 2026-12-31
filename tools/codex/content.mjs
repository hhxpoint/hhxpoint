export const profile = {
  handle: 'hhxpoint',
  cn: '卷积',
  en: 'Accumulation',
  tagline: ['把想法做成能运行、能演示、', '有文档的完整项目。'],
};

export const cards = [
  {
    id: 'dusk',
    title: '一路向晚 · Toward Dusk',
    line: '手绘动画电影风格的无尽跑酷，全部由代码绘制',
    chips: ['three.js', 'WebGL', '微信小游戏'],
    url: 'https://github.com/hhxpoint/toward-dusk',
  },
  {
    id: 'gather',
    title: 'Gather · 文献工作台',
    line: '本地优先的文献阅读、批注、翻译与 AI 伴读',
    chips: ['TypeScript', 'SQLite', 'PDF'],
    url: 'https://github.com/hhxpoint/gather',
  },
  {
    id: 'pixelsound',
    title: 'Pixelsound · 影像音频工作室',
    line: '本地优先的图像精修、批量转换与音频转码',
    chips: ['Electron', 'React', 'FFmpeg'],
    url: 'https://github.com/hhxpoint/pixelsound',
  },
  {
    id: 'jepa',
    title: 'solved-jepa',
    line: '追踪「JEPA 已被解决」：时间线、证据与崩塌前沿',
    chips: ['Python', '论文追踪', '复现'],
    url: 'https://github.com/hhxpoint/solved-jepa',
  },
  {
    id: 'radar',
    title: 'AI 顶会文献库',
    line: '录用名单、Best / Oral 标签与 PDF 直链，每日更新',
    chips: ['Python', 'Actions', '每日更新'],
    url: 'https://github.com/hhxpoint/ai-paper-library',
  },
  {
    id: 'agent3d',
    title: '3d-agent',
    line: 'prompt → 参数化 3D 场景 → 校验模型 → Blender 渲染',
    chips: ['Rust', 'Blender', 'Cycles'],
    url: 'https://github.com/hhxpoint/3d-agent',
  },
];

export const indexGroups = [
  {
    name: '手绘代码世界',
    latin: 'Imagines pictae',
    rows: [
      ['petit-prince-starlight', '手绘 3D 星球寓言，Web / 微信小游戏 / 桌面', 'TypeScript · three.js'],
      ['pelican-back-on-the-road', '手绘海岸跑酷，Web / Windows / 微信小游戏', 'JavaScript · three.js'],
      ['healing', '可玩的手绘山谷，拾光点灯把天色推晚', 'JavaScript · three.js'],
      ['browser-games', '五子棋 / Soul Shooter / 中国象棋合集', 'Canvas · FastAPI'],
    ],
  },
  {
    name: '桌面 · 本地优先',
    latin: 'Instrumenta localia',
    rows: [
      ['termscope', 'Windows 终端与进程驾驶舱：ConPTY、进程监控', 'Rust · Tauri'],
      ['elegantdesktop', '超轻量原生桌面套件：Dock、Launchpad、灵动岛', 'Rust'],
      ['algo-studio', '本地优先的算法刷题客户端，题解自动同步', 'TypeScript · Electron'],
      ['tokenpanel', '检索本机 AI 客户端并量化全部 token 用量', 'Python'],
      ['hhx-disk', 'C 盘扫描清理：NTFS $MFT 扫描 + 白名单', 'C# · WPF'],
      ['kaggle', 'Kaggle 中文桌面伴侣：赛题中文化、一键提交', 'Python'],
    ],
  },
  {
    name: 'AI 情报 · 知识工程',
    latin: 'Specula cottidiana',
    rows: [
      ['ai-paper-radar', '每天精读 5 篇有观点的论文：观点、争议与局限', 'Python · arXiv'],
      ['ai-venue-radar', '追踪 20 个研究方向的热度、基线与复现路线', 'HTML · Actions'],
      ['embodied-ai-radar', '具身智能 / VLA / 机器人学习前沿日报', 'Python'],
      ['trend-radar', '每日 GitHub 趋势：什么在火、为什么火', 'JavaScript'],
      ['code-to-anything', 'code 即中间表示：code2video / code23d / code2music', 'JavaScript'],
      ['code-design-atlas', '每天剖析一个高 star 项目的架构精华', 'HTML'],
    ],
  },
  {
    name: '开源 · 研究',
    latin: 'Aperta et studia',
    rows: [
      ['pointcode', '多模型 AI 编程助手 CLI：Provider、插件、主题', 'TypeScript'],
      ['code-to-mv', '代码渲染的像素风 MV：分析管线 + 零依赖渲染器', 'JavaScript'],
      ['awesome-gpt-6.3astra', 'GPT-6.3 Astra 作品画廊：动图预览 + 源码', 'Python'],
      ['awesome-minimax-m4', 'MiniMax M4 视觉笔记：54 个代码渲染作品', 'CSS'],
    ],
  },
];

export const archiveRows = [
  ['online-judge', 'AcOJ 在线判题：Next.js + Supabase 前端与 Python 评测机', 'Next.js · Flask'],
  ['rag-cooking-kg', '图谱 + BM25 两路召回的烹饪知识图谱 RAG，可追溯生成', 'Python · NetworkX · D3'],
  ['answer', '小火苗：关系空间、悄悄话、时光相册、纪念日与语音信箱', '微信小程序 · Node.js'],
  ['attendance-system', '职工考勤系统：打卡、请假审批、统计与公告日志', 'Java · Spring Boot'],
  ['ml-coursework', 'PCA/LDA 人脸识别、猫狗分类、BirdCLEF 课程项目', 'Python · TensorFlow'],
  ['travel-agent', 'LangChain + RAG + ChromaDB 的旅游攻略助手', 'Python · Flask'],
  ['livekit-live-demo', '多人直播 / 连麦示例：Token 签发、屏幕共享与聊天', 'Go · WebRTC'],
  ['asset-management-system', '固定资产全流程：分类、入库、领用、归还、报废', 'Java · Servlet · MySQL'],
  ['tanghulu-adventure', '三车道无尽跑酷微信小游戏：换道、跳跃、滑铲', 'Canvas 2D'],
  ['course-video-distillation', '课程视频的多模态知识蒸馏笔记：语音转写 + 关键帧', 'Python'],
  ['agent-skills-hub', '精选 AI Agent 技能汇总，每日同步上游技能库', 'Python'],
  ['ai-garment-lab', 'AI × 服装：从图像 / 3D 逆向恢复缝纫版片与缝合信息', 'Python · XPBD'],
];

export const stack = [
  { label: '语言', latin: 'Linguae', items: ['Python', 'TypeScript', 'Java', 'Go', 'Rust', 'C++', 'SQL'] },
  { label: '前端', latin: 'Frons', items: ['Next.js', 'React', 'Tailwind', 'three.js', '微信小程序'] },
  { label: '后端', latin: 'Dorsum', items: ['Node.js', 'Flask', 'Spring Boot', 'FastAPI', 'SQLite / MySQL'] },
  { label: 'AI · 数据', latin: 'Cognitio', items: ['LangChain', 'ChromaDB', 'PyTorch', 'RAG / 知识图谱'] },
  { label: '基建', latin: 'Machina', items: ['Docker', 'Cloudflare', 'GitHub Actions', 'Blender'] },
];

export const about = {
  lines: [
    '独立开发者 / 计算机专业学生。',
    '喜欢把想法做成能运行、能演示、有文档的完整项目：',
    '微信小程序、RAG / 知识图谱、在线判题、Web 全栈，',
    '代码渲染的手绘世界，以及每天自动更新的 AI 情报雷达。',
  ],
  motto: '先画圆，再落笔',
  gloss: 'circinus ante calamum',
};

export const sections = {
  works: { tabula: 'TABULA II', title: '精选作品', latin: 'opera selecta', folio: 'f. 4.' },
  index: { tabula: 'TABULA III', title: '项目索引', latin: 'index operum', folio: 'f. 5.' },
};
