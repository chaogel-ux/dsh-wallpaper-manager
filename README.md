# DeepSeek Harness 壁纸管理器

给 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)(DSH)Web UI 换壁纸的插件:在设置面板里直接选择本地图片作为界面背景,并实时调节面板不透明度与深浅色遮罩。

## 功能

- 🖼️ **自定义壁纸** — 输入本地图片绝对路径一键应用,支持 `png / jpg / jpeg / webp / gif / bmp`(单文件 ≤ 20MB)
- 🎚️ **三档参数实时调节** — 面板不透明度、深色遮罩、浅色遮罩,拖动即生效
- 🌗 **深浅主题联动** — 切换主题时自动切换对应遮罩
- ⏸️ **启用/停用开关** — 一键关闭壁纸效果,恢复默认界面
- 💾 **设置持久化** — 壁纸与参数保存在 `~/.dsh/wallpaper-cache.json`,重启不丢失、端口变化不受影响

## 安装

需要先装好 [DeepSeek Harness CLI](https://www.deepseek.com/harness/)(`dsh` 命令)。

```bash
# 从 GitHub 安装
dsh plugin --profile web add "https://github.com/chaogel-ux/dsh-wallpaper-manager"

# 或从本地目录安装
dsh plugin --profile web add "link:C:/path/to/dsh-wallpaper-manager"
```

安装完成后**重启 dsh**(桌面版需完全退出再打开),进入 **设置 → 插件配置** 即可看到「壁纸管理器」卡片。

## 使用

1. 打开 **设置 → 插件配置**,展开「**壁纸管理器**」卡片
2. 在输入框填入图片**绝对路径**(如 `C:\Users\me\Pictures\wallpaper.jpg`),点击「**应用壁纸**」
3. 拖动滑杆实时调节效果:
   - **面板不透明度** — 面板的透明程度,越低壁纸越透(5-100%,默认 80)
   - **深色遮罩** — 深色主题下壁纸的压暗程度(0-100%,默认 55)
   - **浅色遮罩** — 浅色主题下壁纸的压亮程度(0-100%,默认 42)
4. 不想要壁纸了,取消「**启用壁纸**」勾选,或点「**还原默认**」

## 参数速查

| 参数 | 范围 | 默认 | 作用 |
| --- | --- | --- | --- |
| 面板不透明度 | 5–100 | 80 | 越低壁纸透得越明显 |
| 深色遮罩 | 0–100 | 55 | 深色主题下壁纸压暗程度 |
| 浅色遮罩 | 0–100 | 42 | 浅色主题下壁纸压亮程度 |

## 文件结构

```
dsh-wallpaper-manager/
├── package.json          # 插件 manifest(含 dsh.client 声明)
├── cordis.patch.yml      # 注册到 web profile 的 browser roster
└── lib/
    ├── index.js          # host 端:API 路由 + 图片读取与缓存
    └── client.js         # client 端:设置面板卡片 + 背景渲染
```

## 技术说明

- 背景渲染参考了 DSH 皮肤插件的做法:注入 `<style>` 覆盖 `--dsw-alias-*` 配色 token(面板半透明化),再在 `body` 上叠加壁纸背景
- 卡片注册在官方 **`settings.plugin.item`** 槽位(设置 → 插件配置),无需安装第三方 UI 基座
- 壁纸以 base64 内嵌于运行时代码,随服务加载,无需额外静态资源托管

## 许可

[MIT](LICENSE)
