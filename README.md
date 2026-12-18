# 六月玖 · 浅桃粉主题（JuneJiu）

给 DeepSeek Harness 网页端做的主题插件。角色是六月玖（JuneJiu）：白发、猫耳、琥珀色眼睛，粉白花和服。主题色是浅桃粉。

## 有什么

- 全局配色：浅桃粉 + 暖梅中性色，浅色 / 深色两套都有
- 聊天区壁纸：可见度、取景、铺满还是右下角都能调
- 侧栏悬浮玻璃：18px 圆角、模糊，浓度可调
- 侧栏 logo、首页的标、文件夹图标、favicon 换成她的图
- 启动画面：关键视觉铺满窗口，3.6 秒后淡出，点一下可跳过
- 底部信息栏：账户余额 + 当前会话的费用预估（谷价–峰价，可选人民币 / 美元）
- 左上角 🐟 按钮 →「大肥鱼」聊天窗：独立于会话，有人设，有持久记忆，不执行工作
- 设置 → 通用设置 → 主题画布：上面这些都能调；还能列出并删除已归档的会话

## 安装

设置 → 插件 → 添加插件，填：

```
github:JuneJiu/DSH-JuneJiuTheme#v1.2.0
```

或者填 Release 里 tgz 的地址。装完重启一次 DSH。

## 文件

```
index.js  client.js  构建产物与 Host 入口
src/                 浏览器侧源码（client.js / boot.css / boot.js）
build.mjs            node build.mjs 重新生成产物
balance.mjs  fish.mjs  archive.mjs  ask.mjs  Host 侧功能
config.json          启动画面停留时长（boot.dwellMs）
assets/              图片素材
```
