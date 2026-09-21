---
name: vps-ssh
description: How to connect to and run commands on my remote VPS over SSH from Windows PowerShell, safely and non-interactively. Use whenever a task requires running something on the server.
---

# VPS SSH Access Skill

## Environment
- Local machine: Windows, shell is **PowerShell**. Commands you run locally must be valid PowerShell.
- Remote machine: a Linux VPS, shell is **bash**. Commands sent to the server must be valid bash.
- Connection details (ask me if missing, never guess):
  - `VPS_HOST` = server IP
  - `VPS_USER` = SSH username
  - `VPS_PORT` = SSH port (default 22)
- Tool: the built-in Windows `ssh` and `scp` (OpenSSH). Verify with `ssh -V` first.

## Golden rules
1. **Never run an interactive command.** You cannot type into prompts. No bare `ssh user@host` shells, no `nano`/`vim`/`top`/`less`, no `apt` prompts (use `-y`), no `sudo` that asks for a password. Every command must run and exit on its own.
2. **Never ask me to paste my password in chat, and never write it into any file, script, log, config, or command line.** Do not echo it. Do not commit it.
3. **Prefer key-based auth.** Password auth is only used once, by me, to install a key.
4. **Always use a timeout and non-interactive flags** so a failed connection fails fast instead of hanging.
5. **Tell me what you're about to run on the server before running anything that changes state.** Read-only commands (ls, cat, systemctl status, docker ps, df, logs) need no confirmation.
6. **Stop and ask before destructive or risky actions:** `rm -rf`, deleting volumes/databases, `reboot`/`shutdown`, editing `sshd_config`, changing firewall rules (ufw/iptables), changing users/permissions broadly, killing unknown processes, or anything that could lock me out of the server.

## Step 1: One-time key setup (I do the password part myself)
Check if a key exists locally:

```powershell
Test-Path "$env:USERPROFILE\.ssh\id_ed25519"
```

If not, generate one (no passphrase, so you can use it non-interactively):

```powershell
ssh-keygen -t ed25519 -f "$env:USERPROFILE\.ssh\id_ed25519" -N '""' -C "opencode-vps"
```

Then **ask me to run this in my own terminal** (it will prompt me for the password once). Do not run it yourself:

```powershell
type $env:USERPROFILE\.ssh\id_ed25519.pub | ssh -p <VPS_PORT> <VPS_USER>@<VPS_HOST> "mkdir -p ~/.ssh && chmod 700 ~/.ssh && cat >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys"
```

Wait for me to confirm it's done.

## Step 2: Set up an SSH config alias
Add this to `%USERPROFILE%\.ssh\config` (create if missing; don't overwrite existing entries, append):

```
Host vps
    HostName <VPS_HOST>
    User <VPS_USER>
    Port <VPS_PORT>
    IdentityFile ~/.ssh/id_ed25519
    IdentitiesOnly yes
    ServerAliveInterval 30
    ServerAliveCountMax 4
    ConnectTimeout 15
    StrictHostKeyChecking accept-new
```

After this, use the alias `vps` everywhere.

## Step 3: Test the connection

```powershell
ssh -o BatchMode=yes vps "echo connected; whoami; hostname; uname -a"
```

- `BatchMode=yes` makes ssh fail immediately instead of prompting for a password. If this fails with `Permission denied`, the key isn't installed correctly. Go back to Step 1, do not attempt password workarounds.
- If it fails with a timeout, check the IP/port and whether the VPS firewall allows SSH. Tell me rather than retrying endlessly.
- If you see a host key warning/mismatch, **stop and tell me**. Do not remove entries from `known_hosts` on your own.

## Running commands

Single command:

```powershell
ssh -o BatchMode=yes vps "systemctl status nginx --no-pager"
```

Multiple commands (one round trip): chain with `&&` **inside the quoted remote string** (this is bash on the server, so `&&` is fine there):

```powershell
ssh -o BatchMode=yes vps "cd /var/www/app && git status && ls -la"
```

Multi-line scripts: use a PowerShell single-quoted here-string and pipe to bash. This avoids most quoting problems:

```powershell
@'
set -e
cd /var/www/app
echo "working in $(pwd)"
ls -la
'@ | ssh -o BatchMode=yes vps "bash -s"
```

Note: use `'@ ... @'` (single-quoted) so PowerShell does NOT expand `$variables` locally. Only use `@" ... "@` if you deliberately want local expansion.

### PowerShell quoting pitfalls
- Wrap the remote command in **double quotes** for simple commands; escape a literal `$` as `` `$ `` if you want bash to see it. For anything with `$`, quotes, or pipes, use the here-string method above.
- Don't rely on `&&` / `||` on the **local** side if running Windows PowerShell 5.1 (only supported in PowerShell 7+). Use `;` or separate commands locally.
- Don't run `ssh -t`. There's no TTY, and it will hang or garble output.
- Check the exit code after each remote command: `$LASTEXITCODE` (0 = success). Report failures with the stderr output, don't silently continue.

### Sudo
- If the user isn't root, use `sudo -n <cmd>` (`-n` = never prompt). If it fails with "a password is required", stop and tell me. Don't try to supply a password. I'll configure passwordless sudo for the needed commands or tell you another way.

### Long-running or background commands
- Anything that may exceed ~60 seconds (builds, installs, long-running processes) should not block your session. Either run it detached and poll:

```powershell
ssh -o BatchMode=yes vps "nohup bash -c 'your-long-command' > /tmp/job.log 2>&1 & echo started"
ssh -o BatchMode=yes vps "tail -n 50 /tmp/job.log"
```

- Never leave a server process attached to your SSH session, since it dies when the session ends.
- For logs, use bounded commands: `tail -n 100 file`, `journalctl -u svc -n 100 --no-pager`. Never `tail -f` or `journalctl -f` (they never exit).

### Output hygiene
- Always use flags that prevent pagers and prompts: `--no-pager`, `-y`, `DEBIAN_FRONTEND=noninteractive`, `-q` where useful.
- Limit huge outputs (`| head -n 100`) so you don't flood your context.
- Never print secrets (`.env` files, private keys, tokens). If you need to check a config, show keys but mask values, or ask me first.

## File transfer
Use `scp` (rsync is not available on Windows by default):

```powershell
# upload a file
scp -o BatchMode=yes .\local-file.txt vps:/home/<VPS_USER>/
# upload a folder
scp -o BatchMode=yes -r .\local-folder vps:/home/<VPS_USER>/
# download
scp -o BatchMode=yes vps:/path/to/remote-file.txt .\
```

- Confirm the destination path with me before overwriting existing remote files.
- Never upload `.env`, private keys, or `node_modules`, unless I explicitly say so.

## Limitations to remember
- Windows OpenSSH does **not** support `ControlMaster` connection multiplexing, so each `ssh` call opens a new connection. Batch related commands into one call where sensible.
- Each `ssh` call is a fresh session: `cd`, exported variables, and `source`d files **do not persist** between calls. Include `cd ... &&` in every command that needs it.

## If something goes wrong
1. Read the actual error (`Permission denied`, `Connection timed out`, `Connection refused`, `Host key verification failed`) and diagnose from that. Use `ssh -v vps "echo hi"` for more detail if needed.
2. Do not fall back to installing password-passing tools, storing the password, or disabling host key checking entirely.
3. Never edit `/etc/ssh/sshd_config`, firewall rules, or user accounts to "fix" connectivity without my explicit approval. A mistake here can lock me out of the server.
4. If blocked, summarize what you tried and ask me what to do.
