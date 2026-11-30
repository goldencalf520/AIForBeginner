# 课程视频存储方案选型

> 更新日期：2026-06-29  
> 当前项目参考规模：`work-to-wealth` 课程共有 24 个视频，原始文件约 2.2GB，总时长约 548 分钟。  
> 价格会变化，落地前以各服务商官方价格页为准。

## 结论先行

当前课程站最现实的三个选择：

1. **最快恢复上传：升级或清理 Vercel Blob**
   - 改动最少，现有 private Blob 播放逻辑已经接好。
   - 缺点是 Hobby 只有 1GB included，视频越多越容易继续撞配额。

2. **长期低成本：Cloudflare R2 或 VPS + Nginx**
   - R2 更少运维，适合存 MP4 并直接播放。
   - VPS 更自主，适合你愿意自己维护服务器、域名、HTTPS、备份和签名 URL 的情况。

3. **正式视频平台体验：Cloudflare Stream / Bunny Stream / Mux**
   - 有转码、播放器、自适应播放、视频 API。
   - 更适合课程平台长期化，但价格按播放量增长。

如果只从当前项目出发，我的建议是：

- **国内用户为主**：阿里云 VOD / 腾讯云 VOD，或国内 VPS + CDN。
- **海外用户为主**：Cloudflare R2、Cloudflare Stream、Bunny Stream、Mux。
- **中外都有但预算有限**：Cloudflare R2 起步，国内用户体验不稳定时再补国内镜像/CDN。
- **自己可维护服务器**：VPS + Nginx secure_link，先把第 14-24 节传完，后续再考虑 CDN。

## 当前项目的关键约束

- Vercel 负责网站页面，视频不应该走 Vercel Serverless 代理。
- 课程有会员权限，视频 URL 不能永久裸露。
- 浏览器需要支持 Range 请求，否则拖动进度条体验差。
- 视频原文件有 `.MOV` 和 `.MP4`，建议统一转成 H.264/AAC MP4：

```bash
ffmpeg -i input.MOV \
  -c:v libx264 -preset medium -crf 23 \
  -c:a aac -b:a 128k \
  -movflags +faststart \
  output.mp4
```

## 方案总览

| 方案 | 免费/低价额度 | 主要计费 | 国内用户友好度 | 国外用户友好度 | 适用范围 | 推荐度 |
|---|---:|---|---|---|---|---|
| Vercel Blob | Hobby included 1GB/month | 存储、操作、流量 | 一般 | 好 | Vercel 项目小文件/少量视频 | 短期可用 |
| Cloudflare R2 | 10GB-month、请求免费额度 | 存储、请求；无 egress 费 | 一般到不稳定 | 很好 | 低成本对象存储、MP4 直出 | 推荐 |
| Cloudflare Stream | 无免费分钟 | 存储分钟、播放分钟 | 一般到不稳定 | 很好 | 需要转码/播放器/视频 API | 推荐 |
| Bunny Stream | 14 天试用，$1 月最低消费 | 存储 GB、CDN GB | 中等 | 很好 | 低价视频平台 | 推荐 |
| Mux | 有免费/试用额度，按官网为准 | 上传、存储、播放分钟 | 一般 | 很好 | 专业视频产品、分析、API | 成本较高 |
| VPS + Nginx | 取决于 VPS | 服务器、磁盘、带宽 | 取决于机房 | 取决于机房 | 自主可控、预算固定 | 推荐给可运维场景 |
| DigitalOcean Spaces | $5/mo 含 250GiB + 1TiB transfer | 超额存储/流量 | 一般 | 好 | 简单对象存储 | 可选 |
| Backblaze B2 | 小免费额度，3x free egress | 存储、超额 egress | 一般 | 好 | 低价备份/对象存储 | 可选 |
| Wasabi | 通常无 egress/API 费，但有最低/策略限制 | 存储 | 一般 | 好 | 大容量对象存储 | 可选 |
| AWS S3 + CloudFront | Free tier 很小 | 存储、请求、流量、CDN | 一般 | 很好 | 企业标准方案 | 成本复杂 |
| 阿里云 OSS | 国内可买资源包 | 存储、请求、外网流量/CDN | 很好 | 中等 | 国内直出/结合 CDN | 国内推荐 |
| 阿里云 VOD | 常见资源包 | 存储、转码、加速流量 | 很好 | 中等 | 国内课程视频平台 | 国内推荐 |
| 腾讯云 COS | 国内可买资源包 | 存储、请求、外网流量/CDN | 很好 | 中等 | 国内对象存储 | 国内推荐 |
| 腾讯云 VOD | 按量/资源包 | 存储、转码、流量 | 很好 | 中等 | 国内视频点播平台 | 国内推荐 |

## 方案细节

### 1. Vercel Blob

官方价格参考：[Vercel Blob usage and pricing](https://vercel.com/docs/vercel-blob/usage-and-pricing)

价格要点：

- Hobby included：Blob Storage Size 1GB/month。
- 超出后按量：存储约 `$0.023/GB-month`。
- Simple Operations：前 10,000 included，之后约 `$0.400/1M`。
- Advanced Operations：前 2,000 included，之后约 `$5.000/1M`。
- Data Transfer：前 10GB included，之后约 `$0.050/GB`。

使用步骤：

1. Vercel Dashboard 创建 Blob store。
2. 配置 `BLOB_READ_WRITE_TOKEN`。
3. 上传脚本使用 `@vercel/blob` `put()` 上传。
4. private store 下，课程页服务端生成临时播放 URL。
5. 数据库保存 Blob URL。

适用范围：

- 小型课程、视频数量少、已经深度使用 Vercel 的项目。
- 不适合大量长视频，Hobby 1GB 很容易触顶。

国内/国外友好度：

- 国外访问较好。
- 国内访问取决于网络环境，不如国内云厂商稳定。

对本项目的影响：

- 已经接入，改动最少。
- 当前第 14-24 节上传失败就是因为 Hobby 1GB 配额。

### 2. Cloudflare R2

官方价格参考：[Cloudflare R2 pricing](https://developers.cloudflare.com/r2/pricing/)、[Cloudflare R2 product pricing](https://www.cloudflare.com/products/r2/)

价格要点：

- Standard Storage free：10GB-month。
- 超出存储：约 `$0.015/GB-month`。
- Class A operations free：1M/month，超出约 `$4.50/1M`。
- Class B operations free：10M/month，超出约 `$0.36/1M`。
- Egress：官方标注无 egress bandwidth charges。

使用步骤：

1. 创建 R2 bucket。
2. 创建 R2 API Token / Access Key。
3. 项目新增 S3-compatible 上传脚本。
4. 视频对象保存为 `videos/<course>/<lesson>.mp4`。
5. 数据库存 `r2://bucket/key` 或 HTTPS URL。
6. 课程页服务端生成短期 signed URL。
7. 前端继续用 `<video src="signed-url">` 播放。

适用范围：

- 低成本对象存储。
- 适合 MP4 直出，不需要服务商转码。
- 适合课程视频已经压缩好、只要播放分发的场景。

国内/国外友好度：

- 国外很友好。
- 国内访问 Cloudflare 网络经常不稳定，用户在中国大陆较多时要谨慎。

对本项目的影响：

- 需要新增 R2 上传脚本和 `getPlayableVideoUrl` 兼容逻辑。
- 数据库字段可以继续用 `video_url`。

### 3. Cloudflare Stream

官方价格参考：[Cloudflare Stream pricing](https://developers.cloudflare.com/stream/pricing/)、[Cloudflare Stream product pricing](https://www.cloudflare.com/products/stream/)

价格要点：

- 存储：`$5 / 1000 minutes stored`，按视频分钟数预付。
- 播放：`$1 / 1000 minutes delivered`。
- 文件大小不直接决定存储费用，时长决定。
- 上传和转码能力内置。

本项目粗算：

- 548 分钟课程，至少买 1000 分钟存储，约 `$5/month`。
- 如果 100 个学员完整看完 548 分钟：54,800 播放分钟，约 `$54.8` 播放费。

使用步骤：

1. Cloudflare Dashboard 开通 Stream。
2. 购买至少 1000 minutes stored。
3. 创建 API Token：`Account > Stream > Edit`。
4. 上传视频到 Stream，获得 video UID。
5. 开启 `requireSignedURLs`。
6. 数据库存 `cloudflare-stream:<uid>`。
7. 课程页服务端生成 signed token。
8. 前端使用 Stream iframe 或官方播放器。

适用范围：

- 正式课程平台。
- 需要自动转码、自适应码率、播放器、缩略图、视频 API。

国内/国外友好度：

- 国外很好。
- 国内访问 Cloudflare 仍可能不稳定。

对本项目的影响：

- 播放器需要兼容 iframe。
- 上传脚本需要调用 Stream API。
- 权限播放逻辑从 signed URL 变成 signed Stream token。

### 4. Bunny Stream

官方价格参考：[Bunny Stream pricing](https://bunny.net/pricing/stream/)、[Bunny CDN pricing](https://bunny.net/pricing/)

价格要点：

- Encoding：官方标注 Free。
- Storage：from `$0.01/GB`。
- CDN：from `$0.005/GB`。
- 有 `$1 monthly minimum`。
- 通常有 14 天试用。

使用步骤：

1. 创建 Bunny account。
2. 创建 Stream Library。
3. 上传视频，等待编码完成。
4. 配置播放器、防盗链或 token authentication。
5. 数据库存 Bunny video id / library id。
6. 课程页根据权限生成播放地址或嵌入播放器。

适用范围：

- 想要视频平台能力，但预算比 Mux 更低。
- 需要编码、播放器、CDN，但不想自己维护太多基础设施。

国内/国外友好度：

- 国外很好。
- 亚洲有节点，但中国大陆体验不如国内云厂商，需要实测。

对本项目的影响：

- 类似 Cloudflare Stream，需要新增上传脚本和播放器兼容。

### 5. Mux

官方价格参考：[Mux pricing](https://www.mux.com/pricing)、[Mux pricing overview](https://www.mux.com/docs/pricing/overview)

价格要点：

- Mux Video 分为 input、storage、delivery 三类计费。
- 价格按分钟、清晰度、播放量增长。
- Mux Data 有视频分析能力，部分方案含免费 view quota。

使用步骤：

1. 创建 Mux account。
2. 创建 access token。
3. 上传视频或从 URL ingest。
4. 获得 asset/playback id。
5. 如需私有播放，启用 signed playback。
6. 数据库存 `mux:<playback-id>`。
7. 前端使用 Mux Player。

适用范围：

- 专业视频产品。
- 需要稳定 API、分析、转码、播放体验、团队协作。

国内/国外友好度：

- 国外很好。
- 国内访问需要实测，通常不如国内云 VOD。

对本项目的影响：

- 改动较多，但长期视频体验最好之一。
- 成本通常高于 R2/VPS/Bunny。

### 6. VPS + Nginx

官方价格参考示例：[Akamai/Linode pricing](https://www.akamai.com/cloud/pricing)、[Hetzner Cloud](https://www.hetzner.com/cloud)、[Hetzner traffic docs](https://docs.hetzner.com/robot/general/traffic/)、[Vultr FAQ bandwidth](https://www.vultr.com/resources/faq/)

价格要点：

- Akamai/Linode 示例：Nanode 1GB 约 `$5/month`，25GB storage，1TB transfer。
- Hetzner 通常流量包含较多，超额流量较便宜，但地区和产品不同。
- Vultr FAQ 标注超出配额带宽约 `$0.01/GB`。
- 实际成本取决于 VPS 磁盘、带宽、机房位置。

推荐架构：

```text
Vercel 网站
  -> 服务端鉴权
  -> 生成短期签名 URL
  -> 浏览器直连 VPS Nginx 拉视频
```

使用步骤：

1. 买 VPS，建议 2C2G 起步，磁盘 100GB+。
2. 域名解析到 VPS，例如 `video.example.com`。
3. 安装 Nginx 和 Let's Encrypt。
4. 视频放到 `/srv/ai-course-videos/<course>/<lesson>.mp4`。
5. Nginx 开启 Range 请求和 `secure_link`。
6. Next.js 服务端生成 `expires + token`。
7. 数据库存 `vps://work-to-wealth/mainline-work.mp4`。
8. 上传脚本使用 `rsync` 或 `scp`。
9. 定期备份视频目录。

适用范围：

- 预算固定，希望完全掌控。
- 用户量不大到中等，能接受自己维护服务器。
- 适合先解决 Vercel Blob 容量卡住的问题。

国内/国外友好度：

- 国内用户：选香港/新加坡/日本/大陆合规云更友好。
- 国外用户：选美国/欧洲 VPS 更友好。
- 全球用户：单 VPS 不够，后续需要 CDN。

风险：

- 要自己处理安全、备份、带宽、磁盘告警。
- VPS 被刷流量时会产生额外费用或影响服务。

### 7. DigitalOcean Spaces

官方价格参考：[DigitalOcean Spaces pricing](https://www.digitalocean.com/pricing/spaces-object-storage)、[DigitalOcean Spaces docs](https://docs.digitalocean.com/products/spaces/details/pricing/)

价格要点：

- `$5/month` 起，含 250GiB storage 和 1TiB outbound transfer。
- 超出存储约 `$0.02/GiB`。
- 超出流量约 `$0.01/GiB`。

使用步骤：

1. 创建 Space。
2. 创建 access key。
3. 使用 S3-compatible SDK 上传。
4. 开启 CDN 或自定义域名。
5. 数据库存对象 key。
6. 服务端生成 signed URL 或使用私有对象访问。

适用范围：

- 想要简单、固定低价、S3-compatible。
- 适合海外用户为主的中小项目。

国内/国外友好度：

- 国外较好。
- 国内一般。

### 8. Backblaze B2

官方价格参考：[Backblaze B2 pricing](https://www.backblaze.com/cloud-storage/pricing)、[Backblaze B2 cloud storage](https://www.backblaze.com/cloud-storage)

价格要点：

- 官方强调低价对象存储。
- egress：平均月存储量 3 倍以内免费，超过部分约 `$0.01/GB`。
- 通过部分 CDN/合作伙伴可有更优惠或免费 egress。

使用步骤：

1. 创建 B2 bucket。
2. 创建 application key。
3. S3-compatible SDK 上传。
4. 可结合 Cloudflare/Bunny/Fastly CDN。
5. 数据库存 B2 key 或 CDN URL。
6. 服务端生成签名 URL。

适用范围：

- 低价对象存储。
- 适合备份、媒体文件、海外用户为主。

国内/国外友好度：

- 国外较好。
- 国内一般，通常需要 CDN 或镜像。

### 9. Wasabi

官方价格参考：[Wasabi pricing](https://wasabi.com/pricing)、[Wasabi egress charges](https://wasabi.com/glossary/egress-charges)

价格要点：

- 官方强调无 egress 和 API request 费用。
- 常见按 TB 级别销售，具体最低存储量、区域、保留期需看账户条款。

使用步骤：

1. 创建 bucket。
2. 创建 access key。
3. S3-compatible SDK 上传。
4. 使用 signed URL 或 CDN。
5. 数据库存对象 key。

适用范围：

- 大容量媒体存储。
- 想要较可预测账单。

国内/国外友好度：

- 国外较好。
- 国内一般。

### 10. AWS S3 + CloudFront

官方价格参考：[AWS S3 pricing](https://aws.amazon.com/s3/pricing/)、[CloudFront pricing](https://aws.amazon.com/cloudfront/pricing/)

价格要点：

- S3 按存储、请求、数据取回、数据传输计费。
- CloudFront 按区域流量和请求计费。
- 功能强但价格项复杂。

使用步骤：

1. 创建 S3 bucket。
2. 上传视频。
3. 配置 CloudFront distribution。
4. 配置 signed URL / signed cookies。
5. 数据库存 S3 key 或 CloudFront URL。
6. Next.js 服务端鉴权后生成 signed URL。

适用范围：

- 企业项目、合规、全球分发、AWS 生态。
- 不适合只想省心省钱的小课程站。

国内/国外友好度：

- 国外很好。
- 国内访问 AWS 全球区一般；中国区 AWS 又是另一套账号和备案逻辑。

### 11. 阿里云 OSS

官方价格参考：[阿里云 OSS 价格](https://cn.aliyun.com/price/detail/oss)

价格要点：

- 中国内地区域标准存储示例：约 `0.3 元/GB/月`。
- 上传流量免费。
- 外网流出流量按闲时/忙时计费，价格页示例为 `0.49 元/GB` 到 `0.98 元/GB`。
- CDN 回源流出另计，资源包可降低成本。

使用步骤：

1. 创建 OSS bucket。
2. 配置 RAM 子账号/AccessKey。
3. 上传视频。
4. 配置私有 bucket + 签名 URL，或 OSS + CDN 鉴权。
5. 数据库存对象 key。
6. 课程页服务端签发短期 URL。

适用范围：

- 国内用户为主，想自己控制对象存储。
- 视频已经转码好，只需要文件分发。

国内/国外友好度：

- 国内很好。
- 国外一般，需选合适地域或全球加速。

### 12. 阿里云视频点播 VOD

官方产品参考：[阿里云视频点播 VOD](https://www.aliyun.com/product/vod)

价格要点：

- 通常包含存储、转码、加速流量等计费项。
- 具体按量价格和资源包以控制台/价格页为准。

使用步骤：

1. 开通视频点播 VOD。
2. 创建上传凭证。
3. 上传视频并转码。
4. 配置播放域名、HTTPS、防盗链。
5. 数据库存 VideoId。
6. 课程页按权限获取播放凭证或签名播放地址。

适用范围：

- 国内正式课程平台。
- 需要转码、播放器、封面、审核、防盗链。

国内/国外友好度：

- 国内很好。
- 国外中等。

### 13. 腾讯云 COS

官方价格参考：[腾讯云 COS 资源包介绍](https://cloud.tencent.com/document/product/436/36523)

价格要点：

- 支持资源包抵扣存储容量、请求、流量等计量项。
- 资源包通常比纯按量更适合稳定用量。
- 具体按量价格按地域和计费项变化，以控制台为准。

使用步骤：

1. 创建 COS bucket。
2. 创建 CAM 子账号和密钥。
3. 上传视频。
4. 配置私有读、临时密钥或 CDN 鉴权。
5. 数据库存对象 key。
6. 课程页服务端生成签名 URL。

适用范围：

- 国内用户为主。
- 视频不需要平台转码，自己处理 MP4。

国内/国外友好度：

- 国内很好。
- 国外中等。

### 14. 腾讯云云点播 VOD

官方价格参考：[腾讯云云点播价格](https://buy.cloud.tencent.com/price/vod)

价格要点：

- 支持日结/月结。
- 支持按量计费和资源包。
- 常见计费项包括存储、转码、流量、处理能力等。

使用步骤：

1. 开通云点播 VOD。
2. 配置子应用和播放域名。
3. 通过 API 或控制台上传视频。
4. 配置转码模板和防盗链。
5. 数据库存 FileId。
6. 课程页按权限生成播放签名。

适用范围：

- 国内正式课程平台。
- 想要视频转码、截图、播放器、防盗链、统计。

国内/国外友好度：

- 国内很好。
- 国外中等。

## 本项目推荐落地路线

### 路线 A：最快解决第 14-24 节上传

1. 升级 Vercel Blob 或删除无用 Blob。
2. 继续运行：

```bash
DATABASE_URL=... BLOB_READ_WRITE_TOKEN=... \
node scripts/sync-course-assets.mjs \
  --course work-to-wealth \
  --video-dir "/Users/nitai/Documents/认知与框架/从「会工作」到「会赚钱」"
```

优点：最快。  
缺点：以后继续受 Blob 容量/流量计费约束。

### 路线 B：低成本海外优先

1. 把第 14-24 节统一转 MP4。
2. 新建 Cloudflare R2 bucket。
3. 新增 `scripts/sync-course-r2.mjs`。
4. 数据库存 `r2://videos/work-to-wealth/mainline-work.mp4`。
5. 课程页服务端签发 R2 signed URL。

优点：便宜，无 egress 费。  
缺点：国内访问 Cloudflare 需实测。

### 路线 C：国内正式课程平台

1. 选择阿里云 VOD 或腾讯云 VOD。
2. 上传视频，使用平台转码和播放器。
3. 数据库存平台 VideoId/FileId。
4. 课程页服务端生成播放凭证。

优点：国内体验好，视频能力完整。  
缺点：接入复杂度和费用高于对象存储。

### 路线 D：VPS 自主管理

1. 买香港/新加坡/日本 VPS，磁盘 100GB+。
2. 配置 `video.example.com`。
3. Nginx 静态服务视频目录。
4. 配置 `secure_link`。
5. 新增 `scripts/sync-course-vps.mjs` 使用 `rsync` 上传。
6. 数据库存 `vps://work-to-wealth/mainline-work.mp4`。
7. 课程页签发短期 URL。

优点：成本固定，自主可控。  
缺点：需要维护服务器、备份、安全和带宽。

## 选择建议

如果只想把当前课程传完：

- 选 **Vercel Blob 升级/清理**。

如果想长期省钱且主要面向海外：

- 选 **Cloudflare R2**。

如果想做成正式视频课程产品：

- 海外：**Cloudflare Stream / Bunny Stream / Mux**。
- 国内：**阿里云 VOD / 腾讯云 VOD**。

如果想成本固定且能维护服务器：

- 选 **VPS + Nginx secure_link**。

我的偏好排序：

1. 短期：Vercel Blob 继续传完。
2. 中期：Cloudflare R2 或 VPS。
3. 长期：按用户区域拆分，国内 VOD + 海外 R2/Stream。
