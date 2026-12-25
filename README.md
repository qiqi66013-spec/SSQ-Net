# SSQ游戏加速

**作者：声声柒** · 版本 v1.2.5 · Magisk / KernelSU / APatch 通用模块

发布页：https://github.com/qiqi66013-spec/SSQ-Net

极致、克制的网络优化模块：只调内核与系统真实暴露的开关，逐项回读校验，支持热修热加载，随时一键还原。
纯 shell 实现，不含任何本地二进制，全架构可用。

---

## 亮点

- **极致网络调优**：BBR 拥塞控制、低延迟队列调度（`fq` / `fq_codel` / `cake` 自动选择）、大缓冲、TCP Fast Open、MTU 探测、端口范围扩展等。
- **弱网友好**：`tcp_slow_start_after_idle=0` 防止空闲后降速、MTU 黑洞探测、移动数据保活、Wi-Fi 扫描节流关闭、缓存膨胀（bufferbloat）抑制。
- **通用自适应**：写入前检测内核是否支持该参数，不支持自动跳过；内存大小自适应缓冲区；网卡逐张识别，自动降级队列算法。
- **写后校验**：每个参数写入后立即回读，校验不通过不会标成绿色成功，所有结果汇总在 WebUI。
- **一键还原**：首次写入前备份系统原值，关闭总开关或卸载模块时还原（队列与重启后由系统自动恢复默认）。
- **热修（热加载）**：`/data/adb/ssq_net/hotfix/*.sh` 放入即用，WebUI 内可直接编辑保存并立即生效，无需重启。
- **跟随系统主题**：WebUI 默认跟随系统深浅色，也可手动切换浅色 / 深色。
- **极致简单扁平 UI**：3 个页面（优化 / 热修 / 设置），零外部资源、零动画负担，加载即用。
- **低负载守护**：后台进程只做轻量签名比对（约每 20 秒一次），网卡切换 / 配置变化 / 热修变化时才重新应用，不卡开机、不卡系统。
- **流畅度优化**：极速模式同步把系统动画缩放调到 0.5×，降低延迟与缓冲膨胀带来的卡顿与抖动；关闭 Wi-Fi 扫描节流减少网络抖动。
- **启动前 / 启动后游戏延迟对比**：关闭 / 开启模块时自动后台采样游戏延迟（均值 / 抖动 / 丢包 + 变化百分比）；右上角“刷新”可随时重新测试，后台执行不卡界面。
- **轻快 WebUI**：四标签（优化 / 诊断 / 热修 / 设置）、模式 2×2 卡片、双列状态磁贴；点击即时反馈（乐观更新），引擎热路径零子进程读取、无变化跳过写入，重复应用约 0.5–0.8 秒，状态刷新约 0.2 秒。
- **Wi-Fi 低延迟**：设置页可一键开启系统 `force-low-latency-mode`（本机不支持时自动隐藏禁用）。
- **代理检测**：识别 tun / utun / wg 等代理接口，WebUI 提示实际速度受代理节点带宽限制。
- **运行日志 / 恢复默认**：WebUI 直接查看最近日志；一键还原系统原值并恢复默认配置。

## 低延迟模式（唯一模式）

仅保留一套“低延迟（game）”规则，打开总开关自动应用：

- 拥塞控制：BBR（不可用自动回退 cubic / reno）
- 队列调度：`cake` → `fq_codel` → `fq` → `fq_pie` → `pfifo_fast`（按内核支持自动降级）
- 低延迟与弱网友好：`tcp_slow_start_after_idle=0`、`tcp_mtu_probing=1`、`tcp_fastopen=3`、`tcp_ecn=1`、`tcp_notsent_lowat=131072`、`tcp_base_mss=1024`、`tcp_fin_timeout=20`、`tcp_adv_win_scale=2`、`default_qdisc=fq_codel`
- 只升不降：`tcp_max_syn_backlog=4096`、`netdev_max_backlog=2000`、`netdev_budget=600`、`netdev_budget_usecs=8000`、`somaxconn=4096`
- 系统设置（存在才写）：`mobile_data_always_on=1`、`network_avoid_bad_wifi=0`、`wifi_scan_throttle_enabled=0`

## 安装

1. 下载模块 zip（见 Release / 构建产物）。
2. Magisk：模块 → 从本地安装；KernelSU / APatch：模块 → 安装 → 选择 zip。
3. **重启生效**。开机后自动应用配置并启动守护。

更新模块时：`/data/adb/ssq_net/` 下的配置、备份、热修脚本都会保留。

## 卸载

在管理器中卸载模块并重启即可；卸载脚本会先停止守护、还原系统原值，再清理 `/data/adb/ssq_net`。

## WebUI

模块卡片点击 **WebUI** 打开（KernelSU 管理器）：

- 单页极简布局：**总开关 / Wi-Fi 低延迟 两个开关** + **游戏延迟**（启动前 vs 启动后：均值 / 抖动 / 丢包，右上角“刷新”）+ 运行状态。
- 右上角「设置」打开弹窗：开源参考项目（VinNet · Vinzz1234567890 / KernelSU WebUI）、运行日志、设备信息、恢复默认。
- 底部两个入口：**加入频道**（https://t.me/SSQDL）、**版本更新**（直接打开官网 https://qiqi66013-spec.github.io/ClickFloat/）。
- 配色固定（自动跟随系统深浅色），不提供改色选项。
- 无延迟诊断 / 网速测试 / 热修页面，操作与状态刷新均为秒开级。

## 热修 / 补丁安装

界面不显示热修。引擎保留 `/data/adb/ssq_net/hotfix/*.sh` 自动执行能力，并提供补丁下载安装命令：

```sh
ssq-net patch <url|本地文件> [sha256]
```

下载（或读取本地）补丁脚本、可选 SHA-256 校验后保存为 `/data/adb/ssq_net/hotfix/update.sh` 并立即应用，无需重启。
脚本内可以直接执行 shell 命令，也可以调用辅助命令：

```sh
# 修改任意内核参数（自动备份 + 回读校验）
ssq set net.ipv4.tcp_ecn 1

# 直接写 proc 也可以（模块重启/卸载时会以首次备份值还原）
echo 1 > /proc/sys/net/ipv4/tcp_ecn
```

> `ssq` 等价于模块的 `bin/ssq-net`；`hotfix` 目录中的脚本按文件名顺序执行。

## 参数清单（按模式自动裁剪）

**通用**

| 参数 | 值 | 作用 |
| :--- | :--- | :--- |
| `net.ipv4.tcp_slow_start_after_idle` | `0` | 空闲后不重置拥塞窗口，续传更快 |
| `net.ipv4.tcp_mtu_probing` | `1` | 弱网 / 隧道下自动探测 MTU 黑洞 |
| `net.ipv4.tcp_fastopen` | `3` | 客户端 + 服务端 TFO |
| `net.ipv4.tcp_tw_reuse` | `1` | 复用 TIME_WAIT |
| `net.ipv4.ip_dynaddr` | `1` | 移动网络 IP 变化快速生效 |
| `net.ipv4.ip_local_port_range` | `1024 65535` | 扩大可用端口 |
| `net.ipv4.tcp_sack` / `tcp_timestamps` / `tcp_window_scaling` / `tcp_dsack` / `tcp_moderate_rcvbuf` | `1` | 保证现代 TCP 特性开启 |

**极速** 追加：`tcp_ecn=1`、`tcp_no_metrics_save=1`、`tcp_notsent_lowat=262144`、`tcp_base_mss=1024`、`tcp_fin_timeout=20`、`tcp_max_syn_backlog=8192`、`netdev_max_backlog=8000`、`netdev_budget=1200`、`netdev_budget_usecs=8000`、`somaxconn=8192`、`default_qdisc=fq`、`tcp_adv_win_scale=2`、`tcp_rmem/tcp_wmem` 按内存自适应（10GB+ 设备接收默认 2MB / 上限 32MB）、`rmem_default=524288`、`wmem_default=262144`。

**均衡** 追加：`tcp_ecn=1`、`tcp_no_metrics_save=1`、`tcp_base_mss=1024`、`tcp_fin_timeout=30`、`tcp_max_syn_backlog=4096`、`netdev_max_backlog=4000`、`netdev_budget=600`、`netdev_budget_usecs=8000`、`somaxconn=4096`、`default_qdisc=fq_codel`、缓冲区扩容。

**低延迟** 追加：`tcp_ecn=1`、`tcp_no_metrics_save=1`、`tcp_notsent_lowat=131072`、`tcp_base_mss=1024`、`tcp_fin_timeout=20`、`tcp_max_syn_backlog=4096`、`netdev_max_backlog=2000`、`netdev_budget=600`、`netdev_budget_usecs=8000`、`somaxconn=4096`、`default_qdisc=fq_codel`；不扩缓冲，优先 `cake` / `fq_codel`。

**系统设置**（键不存在则自动跳过）：`mobile_data_always_on=1`、`network_avoid_bad_wifi=0`、`wifi_scan_throttle_enabled=0`；极速模式追加动画缩放 `0.5×`；Wi-Fi 低延迟开关调用 `cmd wifi force-low-latency-mode enabled|disabled`。

**测速**：默认使用 `https://speed.cloudflare.com/__down?bytes=10000000`，可在 `/data/adb/ssq_net/config.conf` 中加 `speed_url=<你的地址>` 自定义；诊断目标可通过 `probe1` / `probe2` 自定义（默认 `223.5.5.5` 与 `1.1.1.1`）。

**队列调度**：按网卡逐张应用（`wlan*`、`rmnet*`、`ccmni*`、`eth*` 等），优先 `fq`（BBR 配套），不可用时自动降级到 `cake` / `fq_codel` / `fq_pie` / `pfifo_fast`，以 `tc` 回读结果为准。

## 兼容与安全

- 无二进制依赖，ARM64 / ARM / x86 均可；缺失 `awk` / `base64` 时回退 KernelSU / Magisk 自带 busybox。
- 每个内核参数写入前确认文件存在，不存在记为“不支持”并跳过；写入后立即回读校验。
- 缓冲区 / backlog / budget 等参数只升不降，避免压低厂商已调高的原值。
- 首次写入前备份原值到 `/data/adb/ssq_net/backup.conf`；关闭总开关或卸载时还原。
- 认证失败或损坏的配置不会阻塞开机（`service.sh` 仅后台拉起守护，立即返回）。
- 日志：`/data/adb/ssq_net/ssq-net.log`（自动截断保留最近 400 行），WebUI 设置页可查看。
- 性能：`$(<file)` 内建读、状态缓存（settings / Wi-Fi 低延迟 / qdisc / 设备信息）避免重复外部调用；无变化不重写；`settings` 用命令替换读取以规避 ColorOS 重定向到 `/data/adb` 触发 `Failed transaction` 的问题。
- 与代理共存：模块只调内核 TCP / 队列 / 系统开关，不建 VPN、不改路由与防火墙，可与 Clash / Mihomo / Sing-box / tproxy 等代理同时使用。

## 致敬开源

思路借鉴 **[VinNet](https://github.com/Vinzz1234567890/VinNet)**（作者 Vinzz1234567890）：
逐网卡 qdisc、NetDev backlog / budget 调整、TCP Slow Start After Idle、按能力校验的诚实反馈。
本模块为独立实现的纯 shell 版本，并扩展了多档模式、一键回滚、热修热加载与极简 WebUI。

## 许可

MIT License · © 声声柒

## 更新日志

### v1.2.5
- 底部新增「加入频道」「版本更新」两个入口：版本更新直接打开官网。
- 官网与 Release 同步至 v1.2.5。

### v1.2.4
- 只保留低延迟模式：删除极速 / 均衡 / 稳定分支与缓冲区扩容逻辑，脚本更精简。
- 守护进程改为只跟踪当前活动网卡，避免多网卡状态抖动导致反复应用；漂移检查只查活动网卡，降低后台开销与卡顿。

### v1.2.3
- 取消自动匹配上传最优；打开总开关直接应用“低延迟（game）”模式规则。
- 默认配置与重置默认均为低延迟模式，清理自动匹配状态与提示。

### v1.2.2
- 移除“智能 DNS”开关与界面（引擎内能力保留但默认关闭）。

### v1.2.1
- 网速对比改为 **游戏延迟对比**（启动前 / 启动后：延迟均值、抖动、丢包、变化百分比）。
- 刷新按钮改为后台 ping 采样游戏延迟（默认 223.5.5.5，可在 config 设置 game_host）。

### v1.2.0
- 更名为 **SSQ游戏加速**；界面只保留三个开关：总开关、Wi-Fi 低延迟、智能 DNS；移除模式选择。
- 打开总开关自动应用“低延迟”模式（BBR + 低延迟队列，抑制抖动与缓冲膨胀）。

### v1.1.2
- 下载侧专项：`tcp_adv_win_scale=2`（扩大通告接收窗口）、10GB+ 设备 `tcp_rmem` 默认 2MB / 上限 32MB、`rmem_default` 提升到 512KB。
- 实测结论：下载瓶颈在运营商/对端；RPS 绑大核无增益（未启用）；IPv4 比 IPv6 快 30% 左右但禁用 IPv6 影响 VoLTE，未硬改。

### v1.1.1
- 网速对比：启动前 / 启动后改为上传速度 / 下载速度（自动采样 + 后台刷新，不卡界面）。
- 采样文字改为「刷新」按钮，点击后台重新测速并自动更新结果。
- 设置弹窗新增开源参考项目说明：VinNet（作者 Vinzz1234567890）与 KernelSU WebUI 桥接。

### v1.1.0
- UI 重构：单页极简布局 + 设置弹窗；去掉热修页、延迟诊断页、网速测试；配色固定不可调。
- 新增：启动前 / 启动后延迟自动对比（网关 / 公网均值、抖动、丢包、变化百分比）。
- 引擎新增 `ssq-net patch <url|文件> [sha256]` 补丁下载安装命令（界面不显示热修）。
- 后台自动采样不阻塞界面，保持点击秒开。

### v1.0.2
- 新增：智能 DNS（阿里 DoT，可开关、失败自动回退、默认关闭）；代理接口检测与测速提示。
- 修复：还原设置时 `settings` 继承 stdin 导致 DNS / 设置未还原的问题（统一 `< /dev/null`）。
- 修复：DNS 两项状态缓存互相覆盖导致重新开启被误判的问题。
- 修复：早期异常备份中的错误文本污染，清理并恢复正确原值（mobile_data_always_on=0 等）。
- 扩展：10GB+ 内存设备 TCP 缓冲区上限提升至 32MB。
- 诊断结论：本机默认 DNS 比 AliDNS DoT 更快（0.107s vs 0.398s/4域名），故默认关闭智能 DNS。

### v1.0.1
- 性能热修：状态查询 662ms → ~0.2s；重复应用 1.8s → ~0.5–0.8s；UI 点击即时反馈（乐观更新）。
- 修复：`read < /proc/sys/...` 在 mksh 下只读首字符的问题，改用内建 `$(<file)`。
- 修复：ColorOS 下 `settings` 输出重定向到 `/data/adb` 触发 `Failed transaction` 的问题。
- 修复：多值 sysctl 空格 / 制表符差异误判为 mismatch 的校验 bug。
- UI 重新排版：四标签页、2×2 模式卡片、双列磁贴、诊断独立页。
- 新增：实时上下行速率、Wi-Fi 低延迟状态缓存、qdisc / 设置无变化跳过写。

### v1.0.0
- 首个版本：四档模式、通用自适应、写后校验、备份回滚、热修热加载、扁平 WebUI（跟随系统主题）、延迟诊断、下载测速、Wi-Fi 低延迟、日志、恢复默认。
