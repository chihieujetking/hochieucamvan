<div align="center">

# AI Website Cloner Template

### Clone any website with one command

Give your AI coding agent a URL and watch it recreate the website as a clean Next.js app.

**Best results with [Claude Code](https://docs.anthropic.com/en/docs/claude-code) + Opus 5.5. Also supports Codex, Cursor, and OpenCode.**

[![Use this template](https://img.shields.io/badge/Use_this_template-Create_your_copy-2ea44f?style=for-the-badge&logo=github&logoColor=white)](https://github.com/JCodesMore/ai-website-cloner-template/generate) [![Discord](https://img.shields.io/badge/Join_the_community-Discord-5865F2?style=for-the-badge&logo=discord&logoColor=white)](https://discord.gg/hrTSX5yTpB)

[Quick Start](#quick-start) · [Watch Demo](#demo) · [Supported Platforms](#supported-platforms)

<a href="https://github.com/JCodesMore/ai-website-cloner-template/blob/master/LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT License" /></a> <a href="https://github.com/JCodesMore/ai-website-cloner-template"><img src="https://img.shields.io/github/stars/JCodesMore/ai-website-cloner-template?style=flat" alt="Stars" /></a> <img src="https://img.shields.io/endpoint?url=https://raw.githubusercontent.com/JCodesMore/ai-website-cloner-template/badges/token-badge.json" alt="tokens" />

  <a href="https://trendshift.io/repositories/24302?utm_source=repository-badge&amp;utm_medium=badge&amp;utm_campaign=badge-repository-24302" target="_blank" rel="noopener noreferrer"><img src="https://trendshift.io/api/badge/repositories/24302" alt="JCodesMore%2Fai-website-cloner-template | Trendshift" width="250" height="55" /></a> <a href="https://www.star-history.com/jcodesmore/ai-website-cloner-template/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/badge?repo=JCodesMore/ai-website-cloner-template&amp;theme=dark" /><source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/badge?repo=JCodesMore/ai-website-cloner-template" /><img alt="Star History Global Rank" src="https://api.star-history.com/badge?repo=JCodesMore/ai-website-cloner-template" width="216" height="55" /></picture></a>

<br />
<sub><strong>SPONSORED BY</strong></sub>
<br /><br />
<a href="https://www.swiftproxy.net/?ref=JCodesMore"><img src="docs/assets/sponsors/swiftproxy-banner.webp" alt="Swiftproxy residential proxies for inspecting websites from 195+ locations" width="680" /></a>
<br />
<sub>Inspect and compare websites from any region with rotating or static residential IPs in 195+ locations, over HTTP(S) and SOCKS5. Free testing, plus 10% off with code <code>PROXY90</code>. <a href="https://www.swiftproxy.net/?ref=JCodesMore">Try&nbsp;Swiftproxy&nbsp;→</a></sub>

</div>

---

## Demo

[![Watch the demo](docs/design-references/comparison.png)](https://youtu.be/O669pVZ_qr0)

> Click the image above to watch the full demo on YouTube.

## Quick Start

### 1. Set up your project

**Recommended: ask your agent.** Paste this into Codex, Claude Code, or your coding agent:

```text
Set up https://github.com/JCodesMore/ai-website-cloner-template
as a standalone project in a new folder on my computer.
Ask me where to put it. Clone the repository, remove its origin remote,
install dependencies, and run npm run check. Leave it ready for me
to clone a website.
```

**Or create your own GitHub repository:**

[![Use this template](https://img.shields.io/badge/Use_this_template-Create_your_copy-2ea44f?style=for-the-badge&logo=github&logoColor=white)](https://github.com/JCodesMore/ai-website-cloner-template/generate)

Give it a name and click **Create repository**. Then give your agent the new repository's link and ask it to clone it onto your computer, install dependencies, and run `npm run check`.

### 2. Clone a website

Open the project in your agent with browser access enabled. In Claude Code or Cursor, run:

```text
/clone-website https://example.com
```

Replace the URL with the website you want to recreate. Once it's built, ask your agent for any changes you want.

## Supported Platforms

| Agent                                                         | Status                     |
| ------------------------------------------------------------- | -------------------------- |
| [Claude Code](https://docs.anthropic.com/en/docs/claude-code) | **Recommended** — Opus 5.5 |
| [Codex CLI](https://github.com/openai/codex)                  | Supported                  |
| [OpenCode](https://opencode.ai/)                              | Supported                  |
| [Cursor](https://cursor.com/)                                 | Supported                  |

## Prerequisites

- [Node.js](https://nodejs.org/) 24+
- An AI coding agent (see [Supported Platforms](#supported-platforms))

## Tech Stack

- **Next.js 16** — App Router, React 19, TypeScript strict
- **shadcn/ui** — Base UI primitives + Tailwind CSS v4
- **Tailwind CSS v4** — oklch design tokens
- **Lucide React** — default icons (replaced by extracted SVGs during cloning)

## How It Works

The `/clone-website` skill follows four steps:

1. **Map** — map source URLs to local routes and preserve existing work.
2. **Observe** — inspect desktop/mobile pages, extract real assets and fonts, and exercise alternate states.
3. **Build** — implement editable components and working interactions; delegate independent sections when useful.
4. **Compare** — review source and local pages at matched sizes/states, repair visible differences, and run the production check.

Framer pages and animated sites have focused inspection guidance for responsive variants, media, sticky scenes, and scroll/time-driven motion. Direct HTTP or asset tools handle extraction where practical; browser comparisons establish appearance and behavior. Deliverables include route mappings, run instructions, comparison screenshots, and any remaining gaps.

## Use Cases

- **Platform migration** — rebuild a site you own from WordPress/Webflow/Squarespace into a modern Next.js codebase
- **Lost source code** — your site is live but the repo is gone, the developer left, or the stack is legacy. Get the code back in a modern format
- **Learning** — deconstruct how production sites achieve specific layouts, animations, and responsive behavior by working with real code

## Not Intended For

- **Phishing or impersonation** — this project must not be used for deceptive purposes, impersonation, or any activity that breaks the law.
- **Passing off someone's design as your own** — logos, brand assets, and original copy belong to their owners.
- **Violating terms of service** — some sites explicitly prohibit scraping or reproduction. Check first.

## Project Structure

```
src/
  app/              # Next.js routes
  components/       # React components
    ui/             # shadcn/ui primitives
    sites/<site>/   # Source-specific components and extracted SVGs
  lib/utils.ts      # cn() utility
  types/            # TypeScript interfaces
  hooks/            # Custom React hooks
public/
  sites/<site>/     # Source-specific images, fonts, videos, and other assets
docs/
  research/<site>/  # Page brief, asset map, and inspection evidence
  design-references/ # Screenshots
.agents/skills/
  clone-website/    # Canonical skill and inspection reference
.claude/commands/
  clone-website.md  # Thin Claude Code bridge
AGENTS.md           # Agent instructions (single source of truth)
CLAUDE.md           # Claude Code config (imports AGENTS.md)
```

## Commands

```bash
npm run dev    # Start dev server
npm run build  # Production build
npm run lint   # ESLint check
npm run typecheck # TypeScript check
npm run check  # Run lint + typecheck + build
```

### If using docker

```bash
docker compose up app --build # build and run the app
docker compose up dev --build # run the app in dev mode on port 3001
```

## Agent Support

The project keeps one portable Agent Skill at `.agents/skills/clone-website/`. Codex, Cursor, and OpenCode read it directly. Claude Code uses the small command bridge at `.claude/commands/clone-website.md` so `/clone-website` and its arguments continue to work without exposing a duplicate skill to the other agents.

## Star History

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/JCodesMore/ai-website-cloner-template/charts/star-history-dark.svg" />
  <img alt="Star History Chart" src="https://raw.githubusercontent.com/JCodesMore/ai-website-cloner-template/charts/star-history.svg" />
</picture>

## License

MIT

## Quản trị nội dung

Truy cập `/admin` bằng mật khẩu quản trị trong biến môi trường `ADMIN_PASSWORD`.
Khi chạy local, đặt biến trong `.env.local` rồi khởi động lại server. Dùng mật khẩu ngẫu nhiên dài tối thiểu 12 ký tự.

Mục **Nội dung website** sửa thương hiệu, nội dung trang chủ, thông tin liên hệ, metadata và các nhãn Blog. Có thể tải ảnh đầu trang trực tiếp (tối đa 400 KB) hoặc đặt tệp trong `public/images/` rồi nhập đường dẫn như `/images/ten-anh.webp`.

Mục **Bài viết Blog** cho phép thêm, sửa và xóa bài. Chọn **Lưu thay đổi** để cập nhật nội dung công khai.

Nội dung được lưu trong `.content/site.json`. Có thể đặt `CONTENT_FILE` thành đường dẫn tuyệt đối trên ổ đĩa ghi được và lưu bền vững. Sao lưu tệp này khi chuyển máy chủ. Bản lưu local phù hợp với một tiến trình Node.js. Khi triển khai lên Vercel hoặc chạy nhiều instance, cần thay tầng lưu trữ bằng cơ sở dữ liệu dùng chung.

## Ảnh trong bài Blog

Ảnh tải từ trang quản trị được lưu trong thư mục `blog-media` cạnh tệp `CONTENT_FILE`.
Khi triển khai trên Render, đặt cả hai trên ổ đĩa bền vững bằng cách cấu hình `CONTENT_FILE` trỏ vào ổ đó. Sao lưu tệp nội dung cùng thư mục ảnh.

## Thống kê lượt ghé

Thống kê lưu số lượt ghé theo ngày trong `visits.json`, cạnh `CONTENT_FILE`.
Tuần bắt đầu từ thứ Hai và số liệu dùng múi giờ Việt Nam. Cookie phiên 30 phút giúp tránh cộng lại khi khách chuyển giữa trang chủ và Blog liên tục. Dữ liệu thống kê chỉ lưu tổng theo ngày.

## Các phân hệ CMS

Trong `/admin`, mục Bài viết hỗ trợ bản nháp, công khai, đặt lịch theo giờ Việt Nam và thùng rác. Bài đặt lịch xuất hiện khi có truy cập sau thời điểm đã chọn. Bài nháp và bài trong thùng rác không xuất hiện trong Blog hoặc sitemap.

Mục Trang chủ → Bố cục cho phép đổi thứ tự và ẩn từng khối. Marketing quản lý thông báo trên trang chủ. SEO quản lý địa chỉ chính, metadata và sitemap. Phân tích đọc số liệu lượt ghé đã ghi trong 30 ngày. Tệp `cms-revisions.json` lưu tối đa 10 phiên bản nội dung trước khi lưu. Khi sao lưu, giữ tệp này cạnh tệp nội dung, ảnh và thống kê trên cùng ổ đĩa bền vững.

### Nhập bài từ URL ở mạng dùng proxy

Nếu máy phát triển cần proxy để truy cập Internet, đặt `ARTICLE_IMPORT_PROXY` trong `.env.local` và khởi động lại server nếu Next.js chưa nạp biến mới. Khi nhập thành công, hệ thống lưu ngay bài ở trạng thái **Bản nháp**. Các thay đổi đang chỉnh trong admin cần được lưu trước khi nhập thêm bài.

## Cloudflare Workers

Cấu hình Worker nằm trong `wrangler.jsonc`. Tên Worker và dịch vụ của binding `WORKER_SELF_REFERENCE` đều là `hochieucamvan`.

Trong Workers Builds, dùng `npm run build:cloudflare` làm Build command và `npm run deploy:cloudflare` làm Deploy command. Cấu hình này đóng gói ứng dụng bằng OpenNext. CMS, ảnh tải lên và bộ đếm hiện dùng tệp cục bộ. Muốn các thao tác ghi hoạt động bền vững trên Workers, cần chuyển lớp lưu trữ ứng dụng sang dịch vụ lưu trữ bền vững.

### Dữ liệu CMS trên Workers

Workers hiển thị nội dung mặc định đóng gói cùng mã nguồn. Worker chưa cấu hình kho bền vững báo rõ khi thao tác cần ghi dữ liệu. Đăng nhập và chỉnh nội dung vẫn dùng được trên bản Node.js với thư mục `CONTENT_FILE` có quyền ghi. Để duy trì thay đổi qua các yêu cầu và các lần deploy, có thể giữ Node.js với volume bền vững làm nguồn dữ liệu hoặc chuyển sang một backend được phê duyệt. Không dùng `/tmp` của Workers để lưu nội dung CMS thật.

### Cấu hình Cloudflare D1

Binding ứng dụng là `CAMVAN_DB`. ID toàn số 0 trong `wrangler.jsonc` chỉ dùng thử local. Để triển khai thật, thay bằng ID của database được cấp phép, áp dụng migration và mới chạy deploy.

- Local: `npx wrangler d1 migrations apply hochieucamvan --local`
- Production sau khi được xác nhận: `npx wrangler d1 migrations apply hochieucamvan --remote`

D1 lưu CMS, lịch sử, lượt ghé và ảnh tải lên. Ảnh 8 MB được chia thành các phần 512 KiB. Nội dung đóng gói dùng làm dữ liệu ban đầu khi D1 rỗng. Dữ liệu cũ trên máy chủ Node không tự chuyển sang D1. Bản Node tiếp tục dùng `CONTENT_FILE`.

### Tự động lấy dữ liệu Google Search Console

Bật Search Console API trong Google Cloud, tạo tài khoản dịch vụ và cấp
quyền đọc cho tài khoản này trên đúng thuộc tính website trong Search Console.
Khai báo `SEARCH_CONSOLE_PROPERTY` (ví dụ `sc-domain:hochieucamvan.cv`),
`SEARCH_CONSOLE_CLIENT_EMAIL` và `SEARCH_CONSOLE_PRIVATE_KEY` bằng biến môi
trường cục bộ hoặc Workers Secrets. Không lưu khóa riêng trong Git.
Admin tải báo cáo khi mở mục Từ khóa bài viết và làm mới khi mục này đang mở.
