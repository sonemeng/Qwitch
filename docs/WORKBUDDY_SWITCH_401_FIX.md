# WorkBuddy 切号后掉登录（401 / 12153 revoked）修复说明

## 背景

WorkBuddy 5.6+ 桌面端包含多个持有 `AuthenticationManager` 的进程（daemon、预热带 CLI、
悬浮窗等）。它们在会话恢复 / 激活后调用 `scheduleRefreshSession(true)`：只有
`now - auth.lastRefreshTime < 30s` 才跳过立即刷新，否则立刻用一次性 refresh token 调
`/v2/plugin/auth/token/refresh` 轮换。

若切号工具把 `lastRefreshTime` 写成写入时刻（或根本不写），用户发出第一条消息时往往已超过
30 秒：预热带子进程激活后立刻刷新，且其凭据只保存在内存、不回写认证文件；主进程/daemon
仍持旧 AT → 401 → 用已被消费的旧 RT 再刷新 → 服务端 reuse detection 吊销整个 token family
（业务码 12153）→ 客户端直接登出。同时若账号库里还留着切号时的明文 RT，后续工具自身刷新 /
签到 / 查额也会再次提交旧 RT，导致切回后依然掉登录。

## 修复（`src-tauri`）

1. `providers/workbuddy/adapter.rs`
   - 新增 `guarded_last_refresh_time(now, expires_at)`：`now + min(24h, expires_at - now - 15min)`。
     写入 `workbuddy-desktop.info` / `workbuddy-desktop-ai.info` 时把 `lastRefreshTime` 设为该值，
     让切换后一段时间内子进程的 30 秒立即刷新门保持关闭；首次正常轮换由客户端自己的定时器
     （约 `lastRefreshTime + 24h`，远早于 AT 到期）完成，之后恢复真实时间。
   - `apply_session`：`LocalSnapshot` 写回前重写内嵌 JSON 的 `auth.lastRefreshTime`；
     `Token` 写入时补齐 `expiresAt / expiresIn / tokenType / lastRefreshTime` 等字段。
   - `refresh_credential` / `force_refresh_credential`：若本机 live 认证文件 uid 与凭据 uid
     一致（桌面端正在使用该账号），直接返回 `Ok(None)`，不消费 refresh token。
     包装器 `active_uid_override` 仅用于单测隔离。
   - `refresh_credential_inner` 刷新 `LocalSnapshot` 时同步更新内嵌 JSON 的 `expiresAt`。
2. `commands/switch.rs`
   - `perform_switch_core` 新增 WorkBuddy / WorkBuddy AI 分支：切号覆盖磁盘前先
     `adapter.import_from_local` 回吸本机最新会话到被切走账号的账号库（替换为权威快照，
     不再残留旧明文 RT），目标账号即 live 账号时优先使用磁盘权威凭据并跳过预刷新。
   - 启动并确认存活后 `sync_workbuddy_desktop_envelope_after_launch`：轮询最多 8 秒等
     WorkBuddy 把明文 token 迁移成 `$wbEncrypted` 信封，随即把信封态会话收回账号库
     （不阻断切号，失败留给后续周期回吸）。
3. `commands/settings.rs`
   - `sync_active_local_credential_if_fresher` 增加 WorkBuddy / WorkBuddy AI 分支：
     只要本机 live 认证文件字节与库内快照不同（桌面端迁移信封 / 刷新轮换），立即回吸
     并替换库内凭据，不再等临期；避免 Qwitch 用旧明文 RT 刷新触发整族吊销。

## 验证

- `cd src-tauri && cargo test --lib providers::workbuddy`
- 重点单测：`refresh_guard_stays_closed_across_activation_delay_and_shrinks_near_expiry`、
  `apply_session_token_writes_guard_and_expires_fields`、
  `apply_session_snapshot_rewrites_last_refresh_time_without_losing_fields`、
  `active_desktop_account_is_not_network_refreshed`。
- 构建：`npm run build` + `cd src-tauri && cargo build --release`，产物 `src-tauri/target/release/qwitch.exe`。

## 自更新源（避免被上游覆盖）

- `src-tauri/src/update.rs` 的 `REPO` / `LATEST_RELEASE_URL` 已从上游 `LuckyOneTwoThree/Qwitch`
  改为 `sonemeng/Qwitch`；设置页「开源仓库」显示的仓库路径同步改为 `sonemeng/Qwitch`。
- 仓库尚无 Release 时 GitHub 返回 404，更新检查按「暂无更新」处理，不再报错。
- 后续在本仓库打 tag 发布 Release（资产命名 `Qwitch_<version>_x64-setup.exe`、`SHA256SUMS.txt`，
  release workflow 已按 `github.repository` 生成）后，客户端就会从本 fork 检查并安装更新。
