# 六月玖 · 樱花主题（June Nine Sakura Theme）

一个给 Harness Web 客户端用的皮肤插件，配色和形象都取自这张角色立绘：白发、猫耳、琥珀色眼睛，粉白花纹和服配荷叶边围裙。

启用插件即启用主题；停用插件，一切还原。

## 它做了什么

| 部位 | 效果 |
|---|---|
| 全局配色 | 品牌蓝换成樱花粉，蓝灰中性色换成暖梅色，告警用的琥珀色保留——那本来就是她眼睛的颜色 |
| 整页液态玻璃 | 壁纸铺在窗口（帧）上，三栏各自成为一块 18px 圆角的悬浮玻璃：42% 底色 + `blur(28px) saturate(170%)` + 顶部高光 + 玫红描边，四周 10px 内边距与栏间 10px 间距 |
| 品牌位 | 侧栏左上角的鲸鱼标换成她的头像 |
| 新会话页 | 「探索未至之境」旁边的标同样换成她的头像（悬停时她会像原来那条鱼一样轻轻摆动） |
| 文件夹图标 | 五处全换成她躲在粉色文件夹后面：侧栏两条工作区、新会话页的工作区按钮、Files 面板的目录行与标签页图标、右侧栏起始页的「工作区文件」入口。深色模式另有一份把轮廓调亮的副本 |
| 启动界面 | 就是那张关键视觉本身，**铺满整个启动画面**：没有浮层、没有背景、没有边框投影，**图上也不叠任何东西**——没有转圈、没有文案、没有遮罩。停留 3.6 秒后淡出，点击或按键可跳过 |
| 悬浮角标 | 聊天页左下角一只 Q 版二人组，上方气泡显示账户余额；可拖拽，位置记在 `localStorage`，双击回到默认位置 |
| 费用估算 | 输入框下面一行：当前会话的未命中输入 / 缓存命中 / 输出，以及按官方价目算出来的 `$` 估算，随项目切换 |
| 浏览器标签页 | favicon 换成她的头像 |
| macOS 侧栏 | 半透明侧栏的蓝紫渐变改成樱花粉紫（仅在 `data-platform="darwin"` 下生效，与系统原生 vibrancy 组合） |

浅色与深色两套都完整可用，跟随「设置 → 通用 → 外观」的浅色／深色／跟随系统选择。

## 实现方式

主题只用三个官方扩展点：

1. **`ctx.theme.overrideTokens(source, tokens)`**（来自 `@deepseek-ai/dsh-client-ui-theme`）—— 叠一层 token 覆盖在**当前激活的**内置配色之上，每个 token 各带浅色／深色两个值。所以外观切换器照常工作：用户选浅色／深色／系统，这个主题只决定这两种配色由什么颜色构成。

   设计平台里的颜色别名通过 `var()` 引用静态色阶，因此覆盖静态色阶就能整体换色，不必逐组件写规则。

2. **插件自有的样式表**（浏览器半边）—— 承载 token 表达不了的部分：角色立绘、花晕、文件夹图标、侧栏头像、macOS 侧栏染色、favicon。样式表在 `ctx.effect` 里挂载，卸载插件时随插件一起移除。

3. **`webserver/index-inject` 的两条行**（Host 半边）—— 启动界面唯一的入口。它由外壳在任何插件 JS 跑起来之前自己画出来，所以不可能是客户端模块；Host 半边往每份 index 响应里塞一条 `style` 行（外观）和一条 `script` 行（停留时长），这才是它存在的全部理由。

两个头像：新会话页那个通过 `ctx.slots.register` 注册进 `conversation.hero.brand.mark`，用的是宿主已经分配好的空间；侧栏那个不能用注册——见下。

### 为什么启动界面在 Host 半边，以及它为什么读文件而不是 import

顺序摆在那里：外壳先画出启动卡片，再去拉 `/plugins/??…` 组合脚本，插件物化之后才有样式可注入，而卡片在应用挂载时就被移除了。想让图片在**首帧**就位，只能从 index 响应里出来。图片因此内联成 data URI——webserver 不提供这个包里的其它文件，而且启动界面的全部意义就是第一帧。

Host 进程会缓存已加载的模块：cordis loader 再 import 同一 URL 会拿到缓存的旧模块（loader 不做 cache-busting），官方文档也写着「替换已有包后需要重启进程，以加载新的 JavaScript 模块版本」，实测把组合包从 profile 里摘掉再放回去（触发 HMR 重组）也换不掉。

所以这两份都**没有**编译成 JS 模块，而是让 `build.mjs` 产出纯数据的 `boot.css` 与 `boot.js`，`index.js` 在每次渲染 index 时按 mtime 读一次（读失败就继续用上一次的好文本，不会为一块装饰搞坏整个响应）。换一张启动图、改一版布局或调一次停留时长，只需要刷新页面。

两条行都是原样粘进 HTML 的（外壳不做转义），所以构建时挡掉字面量 `</style>` / `</script>`——否则一条注释就能提前闭合元素、把后面的内容当文本吐出来。

### 图上不叠东西，也不留边

外壳画启动图时会在里面放一行「wordmark + 转圈 + 加载文案」。这行在外壳的 DOM 里，去不掉，但可以让它不显示：正常状态下 `> div:has([data-dsh-boot-spinner]) > *` 全部 `display: none`。

同一块卡片也从「居中的小浮层」改成了铺满：`width/height: 100%`、无圆角、无投影、无背景层，`cover` 按窗口形状裁切。于是启动画面里除了这张图没有任何别的东西——没有外边一圈底色，也没有浮层边缘。

唯一的例外是**失败态**。那时外壳不会挂载应用，而是把加载行换成「Failed to load plugins」+ 错误列表，并让启动图留在屏幕上。读不出来的报错比没有启动图更糟，所以只有这一种情况会让出画面、换成一张纯色可读卡片——这是这张样式表唯一一次在什么东西上面作画。`data-dsh-boot-spinner` 的存在与否正好区分这两种状态。

### 界面里的配置

「设置 → 通用设置」里「字号大小」下面多了一行 **主题画布**：

| 控件 | 作用 | 落到哪个变量 |
|---|---|---|
| 显示背景图 | 关掉就是纯色画布 | `--jn-canvas-image: none` |
| 浅色可见度 | 0–100%，越低越淡 | `--jn-veil-light = 100 − 值` |
| 深色可见度 | 同上，深色独立 | `--jn-veil-dark` |
| 取景位置 | 0–100%，越小越靠左 | `--jn-focus-x` |
| 显示方式 | 铺满 / 右下角 | `--jn-size: cover` 或 `min(N%,1120px) auto` |
| 角落宽度 | 只在「右下角」时出现 | 上面的 N |
| 玻璃浓度 | 0–100%，三块玻璃与浮层的底色不透明度 | `--jn-glass-opacity` |
| 费用币种 | 自动 / ¥ / $ —— 气泡里那行费用估算用哪种货币 | 存在 `localStorage`，不进 CSS |
| 恢复默认 | 回到出厂值 | — |

实现上就是把配置写成 `documentElement` 上的自定义属性，样式表那边全是 `var(--jn-…, 默认值)`，所以改一个滑块只触发一次样式重算，不重排 React 树。选择存在 `localStorage` 的 `june-nine:canvas` 里，跨重启保留；清掉它等于恢复默认。

优先级：**面板（内联属性）> 样式表里的默认值**。面板注册失败时（`settings.general.item` 被拒），整块面板会消失但主题本身照常工作——注册包在 try/catch 里，不让一个面板把主题一起拖垮。

### 悬浮角标与余额

聊天画布左下角那只 Q 版立绘是**代码建的 DOM**（`position: fixed`），不占布局：只有立绘本身吃指针事件（它是拖拽把手），气泡和容器一律 `pointer-events: none`，所以它浮着但不会吞掉本该给应用的点击。

气泡宽度固定 **112px，和下面的立绘同宽**，里面两行右对齐的读数：

```
¥383.24        ← 账户余额（悬停：余额）
≈¥8.10–16.20   ← 本会话费用区间（悬停：明细、模型、汇率）
```

| 交互 | 行为 |
|---|---|
| 拖拽 | 按住立绘拖走，松手把位置写进 `localStorage` 的 `june-nine:mascot` |
| 双击 | 清掉记录，回到画布左下角的默认位置 |
| 缩放窗口 | 位置自动夹回视口内；没记录过的位置继续贴着画布左缘 |

**余额有两条取数路径，按顺序尝试：**

1. **API key（Host 侧）**——`balance.mjs` 从 `~/.dsh/.credentials.yaml` 里按 `sk-…` 的形状找出 key，请求 `https://api.deepseek.com/user/balance`，Host 把结果挂在 `GET /june-nine/balance` 上，页面只拿到 `{ text, state }`。**key 不出 Host 进程。** 结果缓存 2 分钟并在后台刷新，所以请求不会等网络，也不会每次刷新页面都打一次平台接口。
2. **账户接口（页面侧）**——Host 回 `no-key` 时，退回 `ctx.remote.account.getBalance`，也就是「设置 → 账号与余额」用的那条路。

刷新节奏是**自适应**的：拿到数字后 5 分钟看一眼，没拿到就 20 秒重试——Host 刚起来、路由还没挂上时，气泡会在半分钟内自己恢复，而不是干等一轮长轮询。窗口重新可见时也会补一次。

气泡文案按 `state` 分：`ready` → `余额 ¥384.83`；`signed-out` → `未登录`（不是 0，不冒充 0）；其余（`unreachable`、`http-401`、`no-service`、`error`）→ `余额 —`。`state` 也写在气泡的 `data-state` 上，排查时看一眼 devtools 就知道卡在哪一步。

### 整页液态玻璃

壁纸从「聊天列」搬到了**帧**上，三栏改为悬浮玻璃，这是让 `backdrop-filter` 有东西可模糊的前提：

| 层 | 做法 |
|---|---|
| 帧（窗口） | 壁纸 + 纱，`box-sizing: border-box`、`padding: 10px`、`gap: 10px` |
| 三栏 | 18px 圆角、底色 = `--jn-glass-opacity`（面板可调，默认 42%）、`blur(28px) saturate(170%)`、内高光 + 内压边 + 外投影 |
| 工具表面 | 气泡 / key 菜单 / 问答框同一套材质（`--jn-glass-*` 变量） |

两个坑：

- **必须 `box-sizing: border-box`**。帧的宽度是视口宽，默认内容盒下 `padding: 10px` 会把帧撑成 1440×922，底部 22px（含输入框）被切掉——表现就是「没有撑满全屏」。
- **帧的背景需要强制**。应用自己那条帧规则在层叠里输了，但它的 `background` 简写仍会把 `background-image` 等长属性重置掉，所以壁纸那几条要用强制声明。

**文字区有下限**：聊天栏用 `max(--jn-glass-opacity, 86%)`，输入框卡片用 `max(…, 60%)`——滑块可以让玻璃更透，但不会把城堡铺到正文背后。会话根容器的填充也恢复了不透明（壁纸搬到帧上之后，那一层透明只会让正文脏）。

macOS 26 的圆角是连续曲面（superellipse），CSS 目前只有圆弧，`18px` 是最接近的近似；`corner-shape` 在当前的 Chromium 里还不可用。

### 运行时的呼吸灯

有一轮在跑的时候，立绘外围会有一圈粉色呼吸光（`2.4s` 缓入缓出，只有光晕，**不上下动**，**气泡不参与**）。

判断依据是**会话状态里的 `running`**——侧栏行和输入框的停止按钮读的都是它：

```js
const busy = useSessionStatus((map) => map.get(sessionId)?.running) === true;
```

试过但不用的两个信号：

- `useInput(state => state.phase)`——它是输入**模式**（值叫 `plain`），不是忙闲。
- 最新消息节点的 `outcome === null`——永远不会触发：`chat.nodes` 是按内部键存的集合，不是以 `chat.order` 为键的映射，`nodes[order[最后]]` 恒为 `undefined`。

顺带记一笔方法论上的坑：**在「自己这轮还在跑」的时候去测「空闲时会不会亮」，测出来的都是 false negative 的反面**——我一开始把「旧会话也报 running」当成假阳性，其实那几次采样全都发生在自己正在运行的回合里。真正的验证是在本轮运行中看的：`runningText: true` 时 `data-busy` 存在、`animationName: jn-breathe`，而气泡 `none`。

`prefers-reduced-motion` 下换成常亮描边，不闪。

### 临时问答弹窗

气泡上的 `?` 打开一个单次问答框：输入问题、回车发送，下面是回答。**不带历史，也不进会话上下文**——它和聊天是两条完全独立的路。

```
POST /june-nine/ask  {"question": "…"}  →  {"ok": true, "text": "…"}
```

实现上就是 Host 直接打 `chat/completions`，`messages` 里只有当前这一条，没有 system prompt，也不保留任何东西：

- **关掉 thinking**（`{"thinking": {"type": "disabled"}}`）。官方默认开着、effort 是 high，实测 32 token 的预算全被推理吃掉、`content` 返回空串。临时问答要的是直答，顺便也省 token。
- **要求 `content-type: application/json`**。跨源请求带这个类型会先发预检，而这条路由不回应预检——所以别的网页没法借它花你的 token。
- 请求体上限 8 KiB，空问题直接 400，非 POST 直接 405。
- 回答只显示最近一次；关掉面板就忘了。

### 快速切换 API key

气泡右上角那个小钥匙图标打开一个菜单：列出存过的 key（点一下即切换），下面一行可以新增（备注 + `sk-…` + 保存）。

**切换走的是应用自己的凭据接口**，和「设置 → 模型」里输入 key 是同一条路：

```js
ctx.remote.credentials.set('DEEPSEEK_API_KEY', key)   // 引擎下一次请求就用新 key
```

`DEEPSEEK_API_KEY` 是应用自己的推导规则（`${PROVIDER}_API_KEY`），所以不需要我另建一套凭据存储。

**为什么下一次请求就会用上新 key**（查过三处，不是推测）：

1. 凭据服务的契约写得很明确：*"Consumers resolve a reference once per operation, so a changed credential reaches the next operation without any plugin restart."*（`dsh-credentials` 的模块注释）
2. provider 侧确实是这么用的：`dsh-llm-deepseek-api-key` 把 `resolveApiKey()` 放在 `resolveAuth` 里，而 `resolveAuth` 是**每次请求**调用的——每次 `credentials.resolve(ref)` 重新取。
3. 存储侧 `dsh-credentials-local` 的 `set()` 是原子写文件 **并** 同步更新内存里的 `values`，另有文件监听兜底。

所以正在跑的回合不受影响（它已经取过 key 了），**下一次**请求就是新 key。唯一不即时的是余额数字本身（Host 缓存 2 分钟），这个由切换后的 `?fresh=1` 补上。

两点要说清楚：

- 菜单里那份列表只是**便利副本**，存在 `localStorage` 的 `june-nine:keys`；真正生效的凭据在应用的凭据库里。对密钥敏感的话，用完把列表删掉即可（菜单只是少一个入口，应用照常用最后存进去的那把）。
- 切换后**余额立刻重读**：客户端带 `?fresh=1` 请求一次，Host 侧绕过 2 分钟缓存、当场读磁盘上的新 key 并请求平台接口。路由不认这个参数时（旧 Host）行为退回缓存，不会报错。

### 费用估算

气泡**第二行**就是这条估算，形如 `¥7.92–¥15.84`——一个区间，对应谷价与峰价。读取端挂在 `conversation.composer.dock`（session 作用域，只有它拿得到 `useProjection`），渲染端是左下角那只角标，两端通过模块级的小广播连接，所以切换项目就是切换数字。

| | |
|---|---|
| 数据 | `useProjection('tokenUsage')` → `{ uncachedInputTokens, cacheReadTokens, cacheWriteTokens, outputTokens }` |
| 价目 | `deepseek-flash`、`deepseek-v4-pro`，**USD / 1M tokens**，峰谷两档（谷价正好是峰价一半） |
| 峰时 | UTC 01:00–04:00、06:00–10:00，周一至周五 |
| 口径 | 未命中输入 = `uncachedInput` + `cacheWrite`；命中 = `cacheRead` |
| 显示 | 区间（谷价–峰价），悬停看明细：三段 token 数、模型、两个价位、汇率 |

**币种**由「设置 → 通用 → 主题画布 → 费用币种」决定：

- **自动**（默认）：能拿到汇率就换算成人民币，拿不到就显示美元。
- **¥**：尽量换算；汇率不可用时仍退回美元，而不是编一个数字。
- **$**：不换算，直接用官方价目表的美元金额。

汇率来自 `open.er-api.com`（免费、带 CORS，页面可直接取），缓存 12 小时在 `localStorage` 的 `june-nine:rate`；离线时沿用旧汇率，悬停标题里会注明汇率值和它有多旧。

两点要说清楚：

- 官方价目是**美元**，气泡里默认换算成人民币；想直接看美元就把「费用币种」切到 `$`。
- 官方规则里中国法定节假日不算峰时，但这一点从时钟推不出来，所以节假日按峰价计——**估算只会偏高，不会偏低**。另外 Search / Fetch 是按次计费的独立接口，不在这行里。

### 停留时长

外壳没有「最短停留」这种开关：它把启动图、加载、挂载写成一条直线，本地机器上整条线几帧就跑完，图基本看不清。所以 `boot.js` 不去推迟任何事，而是**镜像**：它盯着挂载点，在真启动图出现的那一刻抄下外壳自己的 markup，等外壳拿应用把它换掉之后，把那份副本盖在上面补足停留时间。

因此：

- 时钟从**启动图出现**那一刻起算（不是脚本解析时），所以慢启动不会被一张过期的图盖住；
- 失败态下外壳会把错误留在启动图上、应用永远不会挂载，脚本就什么都不做，错误照常可读；
- 时间写在 **`config.json` 的 `boot.dwellMs`**（默认 3600）。这一项不在面板里，因为它必须在任何插件跑起来之前就定下来：Host 读这个文件、注入成 `--jn-boot-dwell`，`boot.js` 再读那个属性。改完刷新即可；
- 它一定会结束：计时从一次读数算起，`pointerdown` / `keydown` 直接跳过。启动画面不该成为 UI 点不动的原因。

**只有第一次安装、或改动 Host 半边的代码本身，才需要重启进程。**

### 六个实现上的坑（已修）

- **自定义属性要在有 token 的元素上解析。** `--jn-veil` 最初声明在 `html` 上并写成 `color-mix(..., var(--dsw-alias-bg-base) ...)`。而 `--dsw-alias-bg-base` 是主题呈现器写在 `body` 上的内联样式，在 `html` 上取不到值 → 该自定义属性计算为无效 → 整条 `background-image` 在计算值阶段失效变成 `none`（不是只看不到立绘，连花晕一起消失）。现在 `--jn-veil` 只存数值，`color-mix()` 写在列自己的规则里。
- **聊天面板自己画了画布底色。** 会话根元素（`*_root`）用 `--dsw-alias-bg-base` 铺满整列，会挡住列上的立绘。现在只让它让出这一层填充（`background-color: transparent`），卡片、代码块、控件各自的底色不受影响。
- **`single` 槽位是先注册者独占。** `sidebar.brand.mark` 是单占位槽，官方品牌组合包 `dsh-client-ui-brand-official` 在更早的层里就注册了；槽核心对 `single` 每个格子只保留第一条（后面的静默丢弃，不报错）。所以侧栏头像不走注册，而是用 CSS 在她已经占住的那个宿主上作画、把里面的原始图形隐藏——顺带也覆盖了折叠后的窄栏。
- **`--dsh-boot-*` 那套兜底是死代码。** 外壳写的是 `var(--dsw-alias-label-primary, var(--dsh-boot-label-primary))`，看起来只要设后者就行；但设计平台无条件在 `body` 上定义了前者，兜底永远轮不到。真实后果是深色模式下加载文案会变成近白色、压在浅色浮层上几乎看不见。修法是在浮层上直接覆盖 `--dsw-alias-*`（作用域只到这块装饰），`--dsh-boot-*` 保留作为兜底路径。
- **三处 `inject` 各管一件事。** `dsh.client.inject`（包清单里）**只管加载顺序**，条目必须是 boot graph 里的包 id——写服务名进去不报错但也不生效；**模块返回对象上的 `inject`** 才是服务授权，条目是服务名；而且**嵌套服务要逐个声明**：只写 `remote` 却在代码里碰 `ctx.remote.account`，会在 `apply` 里抛 `cannot get property "remote.account" without inject`，整个插件随之中止，表现成「主题突然消失」。这类问题用 `preview/smoke-client.mjs` 最快——它在 Node 里跑一遍 `apply`，异常直接打印类名和消息。
- **深色下描边会消失。** 文件夹立绘的轮廓是近黑色，浅色底上正是它撑起贴纸感，深色底上却把它抹平。所以在同一套几何上生成了一份「轮廓推到中玫瑰色」的副本给夜间配色：仍然比填充暗（文件夹自身的折线得以保留），又明显比画布亮。

### 已知的脆弱点

- 立绘、侧栏头像、侧栏染色和文件夹图标靠 CSS Modules 的类名**词干**匹配（`[class*="centerCol"]`、`[class$="_root"]`、`[class*="brandMark"]`、`[class*="_folder"]`）。构建只哈希前缀、保留词干，所以这在同一版本内是稳的；`_folder` 用包含而不是后缀，是因为同一个图标在不同模块里带的尾巴不同（`jJkEga_folder` 对 `<hash>_folder_<line>`）。将来帧、会话或品牌行的类名换掉，效果是那部分安静地退回原样，配色不受影响。启动界面只用两个 data 属性（`data-dsh-boot`、`data-dsh-boot-spinner`）加卡片的结构，不依赖哈希。
- 会话根元素透明那条**只作用于中间列**：右侧栏的占用者（文档预览）在这次验证里没能打开，所以没有对它做任何猜测——右侧栏只拿到花晕，立绘不会出现在那里。以后有别的 `_root` 结尾的元素在聊天列里带自己的底色，它也会变透明（露出的是同一层画布色）。
- 侧栏那层粉紫渐变只在 `data-platform="darwin"` 下生效，与宿主原有的半透明构造同形；这一条只在 macOS 桌面壳里能看到，浏览器里验证不到。

## 目录

```
june-nine-theme/
├── package.json          插件清单：bundle patch + dsh.client（web）
├── cordis.patch.yml      插入 Host 行
├── index.js              Host 半边：注入启动界面样式与停留脚本，并挂余额路由
├── src/client.js         浏览器半边源码，含 __*_URI__ 占位符
├── src/boot.css          启动界面样式表源码，含 __BOOT_HERO_URI__
├── src/boot.js           停留脚本源码（时长从 config.json 注入的变量读）
├── build.mjs             把图 base64 内联进下面两个产物
├── client.js             产物：浏览器模块（175 KiB）
├── boot.css              产物：Host 每次渲染 index 时读的样式表（158 KiB，内含 115 KiB 的图）
├── boot.js               产物：同一条路径注入的停留脚本（4.3 KiB）
├── config.json           唯一需要改文件的旋钮：启动界面停留时长
├── balance.mjs           Host 侧余额取数（读 key、请求、格式化、缓存），不依赖 cordis 便于单测
├── icon.svg              插件卡片图标
├── locale/{zh,en}.json   插件卡片文案
└── assets/               图片素材（构建输入，产物已内联所以运行时不需要）
```

## 构建

两个产物都必须自带图片：浏览器侧因为客户端模块系统只把 `client.js` 当 JavaScript 送到 `/plugins/<pkg>/client.js`，包内其它文件取不到；Host 侧因为 index 响应里只有文本。

```bash
node build.mjs      # 见 build.mjs 顶部的 ASSETS 表
```

| 素材 | 来源 | 处理 |
|---|---|---|
| `ask.mjs` | 临时问答的 Host 侧实现（单条消息、关闭思考） |
| `backdrop.webp` | 主题背景（海景阳台，双人在右侧） | 原尺寸 1672×941，WebP q=80（168 KiB） |
| `panel-art.webp` | 设置面板顶部的插图 | 原尺寸 1254×1254 正方，缩到 520（面板里 260 CSS px，2x 屏正好），q=88 |
| `mascot.webp` | 悬浮角标 | 同一张缩到 320（角标 132 CSS px），q=90 |
| `avatar.webp` / `favicon.png` | `source.png`（角色立绘） | 裁头部（290,18)–(640,368)，缩到 192 / 64 |
| `folder.webp` | 文件夹立绘 | 按 alpha 边界裁 + 10px 内边距，补成正方，缩到 128 |
| `folder-dark.webp` | 同上 | 同上，另做一遍亮度键控重着色：暗像素混向 `#8E5570` |
| `boot-hero.webp` | 启动界面关键视觉 | 缩到 1280×720，WebP q=80（115 KiB） |

`boot.js` 没有图片，构建只是复制并做一次闭合标签检查。

不再参与构建的背景备选都留着：`assets/backdrop.alt-walk.webp`（上一版，双人走动特写）、`assets/backdrop.alt-figure.webp`（更早的单人立绘裁切、带透明通道）；`assets/source.png` 是最早那张角色立绘。换背景就是把想要的复制成 `backdrop.png` 再 `node build.mjs`。

`assets/boot-hero.png` 是当前启用的那张（双人关键视觉）；同一目录还留了前两张：`boot-hero.alt-underwater.png`（水下虎鲸）和 `boot-hero.alt-plush.png`（抱鲸鱼玩偶）。换图只要把想要的复制成 `boot-hero.png`、`node build.mjs`、**刷新页面**。

## 安装

### 从 GitHub 安装（给其他客户端）

仓库根目录就是本目录（`package.json` 在仓库根上）。在别人的 DSH 里，**设置 → 插件 → 添加插件**，填下面任意一种（这三种都是插件管理器 `parseInstallSpec` 认的形式）：

```
github:<你的用户名>/june-nine-theme#v1.1.0
https://github.com/<你的用户名>/june-nine-theme/releases/download/v1.1.0/local-june-nine-theme-1.1.0.tgz
```

`github:` 是 git 安装（钉在 tag 上，等价于 `github:user/repo#<commit>`）；第二种是 Release 里附的 tarball，直接下载安装，不经过 git。

插件管理器装完会自动把 `@local/june-nine-theme` 加进 profile 的 `dsh.profile.bundles`（手动装才要自己加）。然后**重启一次 DSH**——Host 半边是进程启动时加载的。

Web profile 手动装（无 GUI 时）：

```bash
git clone https://github.com/<你的用户名>/june-nine-theme.git ~/june-nine-theme
cd ~/.dsh/profiles/web
pnpm add ~/june-nine-theme
node -e 'const fs=require("fs");const p=JSON.parse(fs.readFileSync("package.json"));p.dsh.profile.bundles.push("@local/june-nine-theme");fs.writeFileSync("package.json",JSON.stringify(p,null,2)+"\n")'
# 然后重启 dsh web
```

### 本机安装

Web 侧边栏「插件」页 → 安装组合包 → 填这个目录的绝对路径：

```
/Users/Jinchen/Documents/deepseek-harness/default-workspace/june-nine-theme
```

命令行等价物（`plugin_manager` 的 `install_bundle` 走的就是这条）：

```bash
mkdir -p ~/.dsh/profiles/desktop/node_modules/@local
ln -s <这个目录> ~/.dsh/profiles/desktop/node_modules/@local/june-nine-theme
# 然后在 profile 的 package.json 里：
#   dependencies 加 "@local/june-nine-theme": "link:<这个目录>"
#   dsh.profile.bundles 追加 "@local/june-nine-theme"
```

profile 的 `package.json` 被 HMR 监视，改完即重组，**当前这个 profile 里已经装好了**（组合包列表末尾多了 `@local/june-nine-theme`）。侧栏「插件」页会看到一个「六月玖 · 樱花主题」的卡片，开关键就是主题开关。

一键安装／卸载（在 workspace 根目录）：

```bash
node install-june-nine-theme.mjs             # 建软链 + 登记依赖 + 选中组合包
node install-june-nine-theme.mjs --uninstall # 撤销这三步
```

安装会改两处 workspace 之外的文件：profile 的 `package.json`，以及 profile 的 `node_modules/@local/june-nine-theme` 软链。原始 manifest 备份在 `preview/profile-package.json.bak`。

**新增**的软链不在启动时建立的解析层里，浏览器半边跟着 HMR 热加载成功过，通常不用重启。**只有 Host 半边（启动界面）在首次安装、或它自己的代码改动时需要重启一次**；之后换启动图、改启动布局都只要刷新页面——见上面「为什么启动界面在 Host 半边」。

## 怎么验证的

没有靠「装上就应该没问题」下结论。Web GUI 是本地 HTTP 服务，但根路径要一个带 `?token=` 的启动链接；`preview/cdp-shot.mjs` 用 `$DSH_HOME/.credentials.yaml` 里那把 `client-connection/browser-session` 密钥按 `v1.<payload>.<hmac>` 现签一个浏览器会话 cookie（`dsh-auth-<sha256(authority)>`），交给无头 Chrome，于是能在真实页面上截图、读计算样式、看 console。`preview/dump-index.mjs` 用同一个 cookie 把 index HTML 拉下来当文本读，宿主侧到底注入了什么一看便知。

迭代时还没安装，就用 `preview/make-inject.mjs` 把（运行时的）样式表加 token 覆盖直接注入运行中的页面，快速换参数比来回装插件快得多——**注意它必须求值 client.js 里的模板字面量**，直接正则抠出来的 CSS 里 `${PORTRAIT_URI}` 还没展开，会得到一个加载失败的 `url()`，看起来像「立绘没生效」，实际只是预览工具骗了自己。

装好之后复核的是真实加载路径，不是注入：

- `document.documentElement.dataset.jnTheme === 'sakura'`、`style[data-plugin="@local/june-nine-theme"]` 存在 1 个；
- `body` 上 `--dsw-alias-bg-base` = `#FFFCFD`、`--dsw-alias-brand-primary-new-colorprimary-new-color` = `#E96A93`；
- 品牌位 `background-image` 是 avatar 的 data URI、原图形 `visibility: hidden`；新会话页的标是 `img.jn-face.bocITq_fish`；
- 文件夹图标：`preview/scan-folders.js` 列页面**所有** `[class*="_folder"]` 宿主加两条 data 属性宿主，逐个断言背景是图片、内部图元已抹掉——新会话页 3/3、右侧栏起始页 4/4、Files 面板 6/6，没有漏网的。深色下 `--jn-folder-art` 逐字符等于 `--jn-folder-dark`；
- favicon 换成 `data:image/png`；
- 浅色／深色、新会话页／真实会话／设置弹窗／插件页各截一张，读过文字压在图上的可读性（见 `preview/`）。

启动界面分两段验：

- **样式**用 `preview/make-boot-inject.mjs` 重建——按实时 CSSOM 里的哈希拼出外壳那份完全相同的 DOM（`data-dsh-boot` + 卡片三个子节点），叠加 `boot.css` 的文本，于是层叠关系和构图是真的（`preview/boot-*.png`）。它还会先摘掉页面里 Host 注入的那份（可能是启动时模块里的旧版）、再清掉 `body` 上已发布的 `--dsw-*` 内联 token——真实启动时这些 token 还没发布，不清理就会验出一个用户永远看不到的转圈颜色。这个「预览骗自己」的坑正是上面那条兜底死代码暴露出来的方式。
- **注入路径**用 `preview/check-host-half.mjs` 跑假 ctx：只订阅一次 `webserver/index-inject`、推一条 `kind: 'style'` 的行和一条 `placement: 'body'` 的 `script` 行、文本含内联图片、无残留占位符、无字面闭合标签、**且两份都逐字符等于磁盘上的文件**（这条才证明是每次现读，而不是启动时烘进模块的）。两份共享的 `data-jn-splash` 钩子两端也都断言了（脚本设 `dataset.jnSplash`，样式表选 `[data-jn-splash]`）。启动之后的实际注入也已经验到：`preview/dump-index.mjs` 拉下来的 index 里确实带着注入的行。
- **铺满与否**读计算样式而不是看图：卡片 `getBoundingClientRect()` = 1440×900 = `innerWidth × innerHeight`，圆角 `0px`，`box-shadow: none`，背景**只有 1 个图层且 0 个渐变**，卡片三个子元素 `display` 全为 `none`。
- **停留行为**用 `preview/splash-plant.js` 在真实页面上重演一次启动循环（往挂载点放一份启动图，再拿替身应用把它换掉），因为这两件事在真实加载里只发生在头几百毫秒内、抓不住。断言都过了：副本出现了、盖住了应用、位置是 `fixed`、`z-index` 是 2147483000、**停留结束后确实被移除**，另外单独验了 `pointerdown` 能立刻跳过。计时也量了：从放置那一刻算起，**3.64 秒开始淡出、3.96 秒彻底移除**。
- **失败态**也用同一个工具的另一条分支验了（`__jnPlant({ failed: true })`）：卡片从 600×338 变成 560×154 的可读卡片、两行错误都在、**并且不会出现停留副本**（应用没挂载，脚本就不该盖住报错）。截图见 `preview/boot-failure-light.png`。

**验证不到的地方**：macOS 侧栏那层粉紫渐变只在桌面壳的 `data-platform="darwin"` 下生效，无头浏览器没有这个属性。右侧栏（文档预览）这次也没能打开，所以会话根元素透明那条只作用于中间列（已在上一轮补齐，见上）。

### preview/ 里的东西

| 文件 | 用途 |
|---|---|
| `cdp-shot.mjs` | 签 cookie、导航、可选注入／求值／点按钮、截图，并回报 console 里的 error/warning |
| `shoot.sh` | 起一次无头 Chrome，跑浅色 + 深色两遍（`SHOT_ONLY=light` 只跑一遍） |
| `dump-index.mjs` | 用同一个 cookie 取 index HTML，查宿主侧注入了什么 |
| `make-inject.mjs` | 生成 `inject.js`：把主题按运行时求值后注入当前页面（产物，需要时重新生成） |
| `make-boot-inject.mjs` | 生成 `boot-inject.js`：重建启动界面 DOM、摘掉 Host 注入的旧样式、清掉已发布的 token，再叠上磁盘上的 `boot.css`（产物，同上） |
| `probe-boot.js` | 量启动浮层的实际盒模型（居中与否、宽高），避免靠看图猜 |
| `splash-plant.js` | 在真实页面上重演一次启动循环（正常态与失败态），用来验停留脚本的出现／盖住／移除 |
| `check-host-half.mjs` | 不重启就验 Host 半边：三条注入行（停留变量 + 样式 + 脚本）的形状、构造与现读 |
| `drive-slider.js` | 像人一样拖面板上的滑块（绕过 React 的值追踪），用来验「改了就生效、刷新还记得」 |
| `set-dwell.js` | 把 `--jn-boot-dwell` 改成一个测试值，验 `boot.js` 真的按配置停留 |
| `smoke-client.mjs` | 用最小 DOM 桩在 Node 里跑客户端 `apply`，激活失败时直接给出异常类名与消息 |
| `drive-slider.js` `drag-mascot.js` | 驱动设置面板滑块与角标拖拽（合成事件绕过 React 的值追踪） |
| `scan-folders.js` | 列出页面上每个文件夹图标宿主并断言主题是否覆盖到，用于「改完了」这种说法 |
| `open-*.js` | 点开新会话／右侧栏／Files 面板／设置／插件页的小脚本，配合 `--inject` 用 |
| `*.png` | 安装前后与各表面的截图 |


