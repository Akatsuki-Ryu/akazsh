# CLAUDE.md

Personal dotfiles + machine bootstrap repo. Lives at `~/akazsh`. No build, no tests.

## How it's wired (live config — edits take effect immediately)

`initmac.sh` / `reset.sh` symlink home files into this repo:

| Home path | Repo path |
|---|---|
| `~/.config` | `.config/` (the **entire** XDG config dir) |
| `~/.zshrc` | `.zshrc` |
| `~/.p10k.zsh` | `.p10k.zsh` |
| `~/.tmux.conf`, `~/.tmux.conf.local` | `mytmux/` |
| `~/.tigrc` | `.tigrc` (via `reset.sh`) |
| `~/.gitconfig` | **copied**, not linked — per-machine |

`.zshrc` sources `~/akazsh/.aliases` and `~/akazsh/.secrets`.

Consequences:
- Any app writing to `~/.config` writes into this repo → lots of noisy churn (Raycast extension builds, karabiner auto-backups, opencode backups). Don't commit that noise unless asked; prefer adding ignore rules.
- Breaking `.zshrc`/`.aliases` breaks every new shell. Sanity check: `zsh -n .zshrc && zsh -n .aliases`.

## Secrets

- `.secrets` is gitignored; holds `export KEY=...` lines (e.g. `AIHUB_API_KEY`). Template: `.secrets.example`.
- Never commit real keys. Check `opencode.json` and other `.config/*` files for inlined keys before committing.

## Layout

- `initmac.sh` — Homebrew, oh-my-zsh, p10k, zsh plugins, optional `misc/brewinit.sh` + `misc/caskinit.sh`, then symlinks. Run from repo root; it `cd ..` to `$HOME`.
- `initlinux.sh [-y]` — apt-based equivalent; `-y` = non-interactive.
- `reset.sh` — uninstall brew/oh-my-zsh and re-link configs. Destructive.
- `.aliases` — shell aliases/functions (edit via `aliasconfig`).
- `.config/nvim` — LazyVim config.
- `.config/opencode` — opencode config: `opencode.json`, `oh-my-openagent.json` (replaced old `oh-my-opencode.json`), `opencode.v1.json` (older config), `tui.json` (TUI plugins), `plugins/` (`caveman`, `langfuse-v2`, `gk-hooks.js`, `orca-opencode-status.js` + `orca-opencode-status-tui/` — Orca status hooks; `tui.json` references the TUI one by absolute `file:///Users/akatsuki/...` path), `commands/`. LiteLLM key comes from env (`.secrets`), not inlined. Uses AI Hub/LiteLLM endpoints. Many `*.backup*`/`*.bak*` files — local snapshots, not source of truth.
- `.config/karabiner`, `.config/raycast`, `.config/zed`, `.config/yazi`, etc. — app configs.
- `misc/` — one-off install/maintenance scripts (brew/cask lists, android, docker, samba, kvm, rsync, zip split). Submodules: `misc/.tmux`, `misc/shadowsocks-*`, `misc/dotfiles-public`, `misc/btop`.
- `ahkforwin/`, `alfredsync/`, `shadowsocksbin/`, `v2raybin/` — legacy/platform-specific.

## Conventions

- Shell scripts: bash with `#!/usr/bin/env bash`, interactive `read -rp "ok? (y/N): "` prompts before destructive steps. Keep that pattern.
- Must work on macOS (BSD userland, older rsync — no `--atimes`) and Linux. Avoid GNU-only flags.
- Commits: short lowercase messages (`update tmux`, `fix nvim issues`, occasional `feat(config): ...`). Commit only what the task touched.
