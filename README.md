# EasiLoginer Website

EasiLoginer 的官方静态官网：**点一下，就上课。**

这个仓库只放官网，不包含 EasiLoginer 客户端源码。客户端在 [GitHub](https://github.com/SurinChi/Easiloginer) 和 [Gitee](https://gitee.com/surinchi/Easiloginer)。

## 技术

- 纯 HTML / CSS / 原生 JavaScript，没有构建步骤，没有外部字体和 CDN
- 深色讲台绿视觉，响应式布局，支持 `prefers-reduced-motion`
- 首页、隐私说明、404
- 下载版本号会同时查询 Gitee 与 GitHub Releases API，取版本更高者；同版本优先 Gitee。离线或接口失败时回退到静态的 `0.2.1`
- GitHub Actions 自动部署到 GitHub Pages

## 本地预览

```powershell
python -m http.server 4173
```

然后打开 `http://127.0.0.1:4173/`。

不要直接双击 `index.html`：Gitee / GitHub API 请求和部分浏览器行为需要 HTTP 环境。

## 部署到 GitHub Pages

本目录已经在 `main` 分支上维护；如果换到新的远程仓库，按下面的步骤推送。

1. 在 GitHub 新建公开仓库，推荐名称 **`EasiLoginer-Website`**。
2. 用 VS Code 的源代码管理面板发布这个目录，或手动推送：

   ```powershell
   git remote add origin https://github.com/SurinChi/EasiLoginer-Website.git
   git push -u origin main
   ```

3. 打开仓库 **Settings → Pages**。
4. 在 **Build and deployment → Source** 选择 **GitHub Actions**。
5. 推送到 `main` 后，`.github/workflows/pages.yml` 会自动部署。
6. 站点地址通常是：

   ```text
   https://surinchi.github.io/EasiLoginer-Website/
   ```

   `Settings → Pages` 顶部会显示最终地址。

如果不想用 Actions，也可以在 Pages 里选择 **Deploy from a branch**，分支选 `main`、目录选 `/ (root)`。仓库根目录的 `.nojekyll` 会阻止 Jekyll 处理资源。

## 目录

```text
.
├─ index.html                 首页
├─ privacy.html               隐私说明
├─ 404.html                   自定义 404
├─ site.webmanifest           PWA 元数据
├─ robots.txt
├─ .nojekyll
├─ assets/
│  ├─ css/style.css
│  ├─ js/main.js
│  └─ img/
│     ├─ app-quick-login.png  客户端截图
│     ├─ brand-mark.png       品牌图标
│     ├─ favicon.svg
│     ├─ icon-192.png
│     ├─ icon-512.png
│     ├─ apple-touch-icon.png
│     └─ og.png               社交分享图
└─ .github/workflows/pages.yml
```

## 更新版本号

`main.js` 会在页面加载后同时请求 Gitee 与 GitHub 的最新稳定版，自动更新：

- 页面上的 `v0.2.1` 与下载区背景大字
- 安装版 / 绿色版下载链接
- 更新日志链接
- 静默安装命令里的文件名

选择规则：版本更高者优先；同版本时 Gitee 优先。Gitee 缺少绿色版 ZIP 时，绿色版按钮保持 GitHub 地址。发行版附带 `SHA256SUMS-*.txt` 时，下载区会自动显示“SHA-256 校验文件”链接；没有校验文件时该链接保持隐藏。

静态写死的 `0.2.1` 只是首屏和离线回退。发版后如果希望静态内容也立即跟上，搜索下面这些位置并替换：

- `index.html` 中的 `0.2.1` 和 `v0.2.1`
- `og.png` 里的版本角标（如重新生成）
- 下载链接 `EasiLoginer-Setup-0.2.1.exe` / `EasiLoginer_0.2.1.zip`

下载地址使用固定标签：

```text
Gitee 安装版：
https://gitee.com/surinchi/Easiloginer/releases/download/v0.2.1/EasiLoginer-Setup-0.2.1.exe

GitHub 安装版：
https://github.com/SurinChi/Easiloginer/releases/download/v0.2.1/EasiLoginer-Setup-0.2.1.exe

GitHub 绿色版：
https://github.com/SurinChi/Easiloginer/releases/download/v0.2.1/EasiLoginer_0.2.1.zip
```

当前 Gitee 发行版只上传安装版；绿色版 ZIP 仍只放在 GitHub。

## 设计说明

- **品牌**：沿用 EasiLoginer 的绿色 `EL` 图标；深色背景取“黑板 / 讲台”的意象，浅色下载区像一张纸。
- **文案**：强调“手动触发、本地优先、没有遥测”，不把工具说成后台自动化脚本。
- **动效**：滚动渐入、登录方式切换、指针微光；全部尊重 `prefers-reduced-motion`。
- **无障碍**：跳转链接、可见焦点、语义化标签、键盘可操作的登录方式页签、原生 `<details>` 手风琴。

## 说明

- 页面截图来自客户端仓库的 `docs/screenshots/quick-login.png`（已裁掉底部空白，仅作界面示意）。
- 官网不设置分析 Cookie，不接入第三方统计。页面只在读取最新版本号时直接请求 GitHub API。
- 社交分享图与 `og:url` 按推荐仓库名写死为 `https://surinchi.github.io/EasiLoginer-Website/`；如果仓库名或自定义域名不同，请同步修改 `index.html`、`privacy.html` 的 `og:url` / `og:image` / `twitter:image`，以及 `404.html` 里的仓库名判断。
- 文案与站点代码 © 2026 SurinChi。EasiLoginer 客户端以 GPLv3 发布。
- 与希沃（Seewo）官方无隶属关系。
