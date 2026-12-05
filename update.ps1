<#
.SYNOPSIS
    Ponytail Accounting (Canada) — Updater & Explicit Opt-In Auto-Updater for PowerShell (5.1 & 7+).

.DESCRIPTION
    Manually updates Ponytail Accounting (Canada) when called, or manages an explicit opt-in
    Windows Scheduled Task for auto-updates ONLY when you explicitly pass -InstallAutoUpdate.
    Nothing ever runs automatically in the background unless you explicitly request it.

    Integrates natively with Google Antigravity's plugin manager (`agy plugin`):
      - Uses `agy plugin update ponytail-accounting` when supported by your installed `agy` CLI.
      - Otherwise refreshes the plugin source and runs `agy plugin validate` + `agy plugin install`
        so Antigravity manages skills and always-on `rules/AGENTS.md` cleanly.

    WARNING: EXPERIMENTAL & 100% AI-GENERATED. EDUCATIONAL PURPOSES ONLY, AS IS, NO WARRANTY,
    ZERO LIABILITY. See DISCLAIMER.md.

.EXAMPLE
    .\update.ps1
    Check for and apply updates interactively (or refresh Antigravity / detected tools).

.EXAMPLE
    .\update.ps1 -CheckOnly -Json
    Machine-readable check for callers/scripts. Exit codes: 0 = up-to-date, 10 = update available, 1 = error.

.EXAMPLE
    .\update.ps1 -Auto -Quiet
    Non-interactive update suitable for calling from other scripts, CI, or scheduled jobs.

.EXAMPLE
    .\update.ps1 -Target antigravity -Auto
    Update specifically through Antigravity's built-in plugin manager.

.EXAMPLE
    .\update.ps1 -InstallAutoUpdate -Schedule Weekly -Time 09:00
    EXPLICITLY opt in to a Windows Scheduled Task (`PonytailAccountingAutoUpdate`).
    Remove anytime with: .\update.ps1 -UninstallAutoUpdate
#>

[CmdletBinding()]
param(
    [switch]$CheckOnly,
    [switch]$Auto,
    [switch]$Force,
    [switch]$Json,
    [switch]$Quiet,
    [ValidateSet("auto", "antigravity", "claude", "codex", "cursor", "copilot", "gemini", "other-rules", "project", "all")]
    [string]$Target = "auto",
    [string]$ProjectDir = "",
    [string]$Branch = "",
    [switch]$InstallAutoUpdate,
    [switch]$UninstallAutoUpdate,
    [switch]$AutoUpdateStatus,
    [ValidateSet("Daily", "Weekly")]
    [string]$Schedule = "Weekly",
    [string]$Time = "09:00"
)

$ErrorActionPreference = "Stop"
if ($Auto) {
    $env:GIT_TERMINAL_PROMPT = "0"
}
try {
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
} catch {
    # PowerShell 7+ manages TLS automatically
}

$PluginName = "ponytail-accounting"
$RepoSlug = "LukeNolet/ponytail-accounting"
$RepoUrl = "https://github.com/$RepoSlug"
$TaskName = "PonytailAccountingAutoUpdate"
$InstallCache = Join-Path $env:LOCALAPPDATA "ponytail-accounting"
$PsHostExe = if ($PSVersionTable.PSEdition -eq "Core" -and (Get-Command pwsh -ErrorAction SilentlyContinue)) {
    (Get-Command pwsh).Source
} else {
    "powershell.exe"
}

function Write-Info([string]$Message, [string]$Color = "Gray") {
    if (-not $Quiet -and -not $Json) {
        Write-Host $Message -ForegroundColor $Color
    }
}

function Emit-Result([hashtable]$Payload, [int]$ExitCode = 0) {
    if ($Json) {
        $Payload | ConvertTo-Json -Depth 5 -Compress
    }
    exit $ExitCode
}

function Get-LocalVersion([string]$Dir) {
    foreach ($rel in @(".antigravity-plugin\plugin.json", "package.json", ".claude-plugin\plugin.json")) {
        $p = Join-Path $Dir $rel
        if (Test-Path $p) {
            try {
                $obj = Get-Content -Path $p -Raw -Encoding UTF8 | ConvertFrom-Json
                if ($obj.version) { return [string]$obj.version }
            } catch {
                # continue checking fallback manifests
            }
        }
    }
    return "unknown"
}

function Resolve-SourceDir {
    if ($PSScriptRoot -and (Test-Path (Join-Path $PSScriptRoot "AGENTS.md"))) {
        return $PSScriptRoot
    }
    if (Test-Path (Join-Path $InstallCache "AGENTS.md")) {
        return $InstallCache
    }
    return $InstallCache
}

function Resolve-DefaultBranch([string]$RequestedBranch, [string]$SrcDir) {
    if ($RequestedBranch) { return $RequestedBranch }

    if ((Get-Command git -ErrorAction SilentlyContinue) -and (Test-Path (Join-Path $SrcDir ".git"))) {
        try {
            $upstream = (& git -C $SrcDir rev-parse --abbrev-ref --symbolic-full-name '@{u}' 2>$null)
            if ($LASTEXITCODE -eq 0 -and $upstream) {
                $parts = $upstream.Trim().Split('/', 2)
                if ($parts.Length -eq 2 -and $parts[1]) { return $parts[1] }
            }
        } catch {
            # fall through to GitHub API check
        }
    }

    try {
        $headers = @{ "User-Agent" = "ponytail-accounting-updater" }
        $repoInfo = Invoke-RestMethod -Uri "https://api.github.com/repos/$RepoSlug" -Headers $headers -UseBasicParsing -TimeoutSec 15
        if ($repoInfo.default_branch) { return [string]$repoInfo.default_branch }
    } catch {
        # fallback to main if offline or rate-limited
    }
    return "main"
}

function Get-RemoteVersion([string]$BranchName) {
    $urls = @(
        "https://raw.githubusercontent.com/$RepoSlug/$BranchName/.antigravity-plugin/plugin.json",
        "https://raw.githubusercontent.com/$RepoSlug/$BranchName/package.json"
    )
    foreach ($u in $urls) {
        try {
            $resp = Invoke-RestMethod -Uri $u -UseBasicParsing -TimeoutSec 15
            if ($resp.version) { return [string]$resp.version }
        } catch {
            # try next candidate
        }
    }
    return "unknown"
}

function Test-AgyAvailable {
    return [bool](Get-Command agy -ErrorAction SilentlyContinue)
}

function Test-AgyHasPluginUpdate {
    if (-not (Test-AgyAvailable)) { return $false }
    try {
        $helpOut = (& agy plugin --help 2>&1) | Out-String
        return ($helpOut -match '(?m)^\s*update\b')
    } catch {
        return $false
    }
}

function Test-AgyPluginInstalled {
    $profilePluginDir = Join-Path $HOME ".gemini\config\plugins\$PluginName"
    if (Test-Path $profilePluginDir) { return $true }
    if (-not (Test-AgyAvailable)) { return $false }
    try {
        $listJson = (& agy plugin list --json 2>$null) | Out-String
        if ($LASTEXITCODE -eq 0 -and $listJson) {
            $items = $listJson | ConvertFrom-Json
            foreach ($item in $items) {
                if ($item.name -eq $PluginName -or $item.id -eq $PluginName) { return $true }
            }
        }
    } catch {
        # ignore parse failures from older CLI versions
    }
    return $false
}

function Invoke-AgyNativeUpdate([string]$SrcDir) {
    if (-not (Test-AgyAvailable)) {
        return @{ used = $false; method = "none"; detail = "agy CLI not found on PATH" }
    }

    if (Test-AgyHasPluginUpdate) {
        Write-Info "Using Antigravity built-in updater: agy plugin update $PluginName" "Cyan"
        $out = (& agy plugin update $PluginName 2>&1) | Out-String
        if ($LASTEXITCODE -eq 0) {
            return @{ used = $true; method = "agy-plugin-update"; detail = $out.Trim() }
        }
        Write-Info "agy plugin update returned exit code $LASTEXITCODE; falling back to local plugin refresh..." "Yellow"
    }

    # Validate before staging if validate is available
    try {
        & agy plugin validate $SrcDir *> $null
    } catch {
        # non-fatal if older agy lacks validate
    }

    Write-Info "Refreshing plugin via Antigravity plugin manager: agy plugin install $SrcDir" "Cyan"
    $installOut = (& agy plugin install $SrcDir 2>&1) | Out-String
    if ($LASTEXITCODE -eq 0) {
        return @{ used = $true; method = "agy-plugin-install"; detail = $installOut.Trim() }
    }

    # Some agy versions require uninstall before re-installing a local directory
    Write-Info "Re-staging via agy plugin uninstall + install..." "Yellow"
    & agy plugin uninstall $PluginName *> $null
    $reinstallOut = (& agy plugin install $SrcDir 2>&1) | Out-String
    if ($LASTEXITCODE -eq 0) {
        return @{ used = $true; method = "agy-plugin-reinstall"; detail = $reinstallOut.Trim() }
    }
    throw "Antigravity plugin manager failed to install $SrcDir : $($reinstallOut.Trim())"
}

function Update-SourceTree([string]$SrcDir, [string]$BranchName) {
    $hasGit = [bool](Get-Command git -ErrorAction SilentlyContinue)
    $isGitRepo = $hasGit -and (Test-Path (Join-Path $SrcDir ".git"))

    if ($isGitRepo) {
        $dirty = (& git -C $SrcDir status --porcelain 2>$null)
        if ($dirty -and -not $Force -and -not $CheckOnly) {
            throw "Local repository at $SrcDir has uncommitted changes. Commit/stash them or re-run with -Force."
        }

        $localSha = (& git -C $SrcDir rev-parse HEAD 2>$null).Trim()
        & git -C $SrcDir fetch --quiet origin $BranchName 2>$null
        if ($LASTEXITCODE -ne 0) {
            throw "git fetch origin $BranchName failed in $SrcDir."
        }
        $remoteSha = (& git -C $SrcDir rev-parse FETCH_HEAD 2>$null).Trim()

        if ($localSha -eq $remoteSha) {
            return @{
                method        = "git"
                changed       = $false
                updatePending = $false
                localCommit   = $localSha
                remoteCommit  = $remoteSha
                sourceDir     = $SrcDir
            }
        }

        if ($CheckOnly) {
            return @{
                method        = "git"
                changed       = $false
                updatePending = $true
                localCommit   = $localSha
                remoteCommit  = $remoteSha
                sourceDir     = $SrcDir
            }
        }

        if ($Force -and $dirty) {
            & git -C $SrcDir reset --hard FETCH_HEAD *> $null
        } else {
            & git -C $SrcDir pull --ff-only --quiet origin $BranchName
        }
        if ($LASTEXITCODE -ne 0) {
            throw "git pull --ff-only failed in $SrcDir (branch diverged). Re-run with -Force or resolve manually."
        }
        $newSha = (& git -C $SrcDir rev-parse HEAD 2>$null).Trim()
        return @{
            method        = "git"
            changed       = $true
            updatePending = $false
            localCommit   = $newSha
            remoteCommit  = $remoteSha
            sourceDir     = $SrcDir
        }
    }

    # Archive / non-git install path
    $localVer = Get-LocalVersion $SrcDir
    $remoteVer = Get-RemoteVersion $BranchName
    $needsUpdate = ($localVer -eq "unknown") -or ($remoteVer -ne "unknown" -and $localVer -ne $remoteVer) -or $Force

    if ($CheckOnly) {
        return @{
            method        = "archive"
            changed       = $false
            updatePending = [bool]($remoteVer -ne "unknown" -and $localVer -ne $remoteVer)
            localVersion  = $localVer
            remoteVersion = $remoteVer
            sourceDir     = $SrcDir
        }
    }

    if (-not $needsUpdate) {
        return @{
            method        = "archive"
            changed       = $false
            updatePending = $false
            localVersion  = $localVer
            remoteVersion = $remoteVer
            sourceDir     = $SrcDir
        }
    }

    $zipUrl = "$RepoUrl/archive/refs/heads/$BranchName.zip"
    $tmp = Join-Path ([System.IO.Path]::GetTempPath()) ("ponytail-ca-upd-" + [System.Guid]::NewGuid().ToString("N"))
    New-Item -ItemType Directory -Path $tmp -Force | Out-Null
    try {
        Write-Info "Downloading $RepoSlug ($BranchName) archive..." "Cyan"
        $zipPath = Join-Path $tmp "repo.zip"
        Invoke-WebRequest -Uri $zipUrl -OutFile $zipPath -UseBasicParsing
        Expand-Archive -Path $zipPath -DestinationPath $tmp -Force
        $extracted = Get-ChildItem -Path $tmp -Directory | Select-Object -First 1
        if (-not $extracted) { throw "Downloaded archive was empty." }

        $destDir = if (Test-Path (Join-Path $SrcDir "AGENTS.md")) { $SrcDir } else { $InstallCache }
        if (Test-Path $destDir) { Remove-Item -Path $destDir -Recurse -Force }
        New-Item -ItemType Directory -Path (Split-Path $destDir -Parent) -Force | Out-Null
        Move-Item -Path $extracted.FullName -Destination $destDir
        return @{
            method        = "archive"
            changed       = $true
            updatePending = $false
            localVersion  = (Get-LocalVersion $destDir)
            remoteVersion = $remoteVer
            sourceDir     = $destDir
        }
    } finally {
        if (Test-Path $tmp) { Remove-Item -Path $tmp -Recurse -Force -ErrorAction SilentlyContinue }
    }
}

function Get-DetectedTargets([string]$SelectedTarget) {
    if ($SelectedTarget -eq "all") {
        return @("antigravity", "claude", "codex", "cursor", "copilot", "gemini", "other-rules")
    }
    if ($SelectedTarget -ne "auto") {
        return @($SelectedTarget)
    }

    $found = New-Object System.Collections.Generic.List[string]
    if ((Test-AgyPluginInstalled) -or (Test-Path (Join-Path $HOME ".agents\rules\ponytail-ca.md"))) {
        $found.Add("antigravity")
    }
    $claudeDir = if ($env:CLAUDE_CONFIG_DIR) { $env:CLAUDE_CONFIG_DIR } else { Join-Path $HOME ".claude" }
    if (Test-Path (Join-Path $claudeDir "skills\ponytail-ca")) { $found.Add("claude") }
    if (Test-Path (Join-Path $HOME ".codex\AGENTS.md")) { $found.Add("codex") }
    if ((Test-Path (Join-Path $HOME ".cursor\skills\ponytail-ca")) -or (Test-Path (Join-Path $HOME ".cursor\hooks.json"))) { $found.Add("cursor") }
    if (Test-Path (Join-Path $HOME ".copilot\skills\ponytail-ca")) { $found.Add("copilot") }
    if (Test-Path (Join-Path $HOME ".gemini\skills\ponytail-ca")) { $found.Add("gemini") }
    if ((Test-Path (Join-Path $HOME ".cline\rules\ponytail-ca.md")) -or (Test-Path (Join-Path $HOME ".kiro\steering\ponytail-ca.md"))) {
        $found.Add("other-rules")
    }
    if ($ProjectDir) { $found.Add("project") }
    return @($found)
}

function Sync-Targets([string]$SrcDir, [string[]]$Targets) {
    $updatedTargets = New-Object System.Collections.Generic.List[string]
    $agyMethod = "none"
    $installer = Join-Path $SrcDir "install.ps1"

    foreach ($t in $Targets) {
        if ($t -eq "antigravity") {
            $usedAgy = $false
            if (Test-AgyAvailable) {
                $agyRes = Invoke-AgyNativeUpdate $SrcDir
                $agyMethod = $agyRes.method
                if ($agyRes.used) {
                    $usedAgy = $true
                    $updatedTargets.Add("antigravity:$($agyRes.method)")
                }
            }
            if (((-not $usedAgy) -or (Test-Path (Join-Path $HOME ".agents\rules\ponytail-ca.md"))) -and (Test-Path $installer)) {
                & $PsHostExe -NoProfile -ExecutionPolicy Bypass -File $installer -Target antigravity -NonInteractive *> $null
                $updatedTargets.Add("antigravity:rules")
            }
            continue
        }

        if (Test-Path $installer) {
            $argsList = @("-NoProfile", "-ExecutionPolicy", "Bypass", "-File", $installer, "-Target", $t, "-NonInteractive")
            if ($t -eq "project" -and $ProjectDir) {
                $argsList += @("-ProjectDir", $ProjectDir)
            }
            & $PsHostExe @argsList *> $null
            $updatedTargets.Add($t)
        }
    }

    return @{
        targets   = @($updatedTargets)
        agyMethod = $agyMethod
    }
}

# --- Explicit opt-in auto-update task management (NEVER automatic unless explicitly called) ---
if ($AutoUpdateStatus) {
    $task = Get-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
    if ($task) {
        Write-Info "Auto-update task '$TaskName' is INSTALLED (State: $($task.State))." "Green"
        Emit-Result @{ status = "installed"; taskName = $TaskName; state = [string]$task.State } 0
    } else {
        Write-Info "Auto-update task '$TaskName' is NOT installed (manual updates only)." "Yellow"
        Emit-Result @{ status = "not-installed"; taskName = $TaskName } 0
    }
}

if ($UninstallAutoUpdate) {
    $task = Get-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
    if ($task) {
        Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false
        Write-Info "Removed opt-in auto-update scheduled task '$TaskName'." "Green"
        Emit-Result @{ status = "uninstalled"; taskName = $TaskName } 0
    } else {
        Write-Info "No auto-update task '$TaskName' was installed." "Yellow"
        Emit-Result @{ status = "not-installed"; taskName = $TaskName } 0
    }
}

if ($InstallAutoUpdate) {
    if ($Time -notmatch '^\d{2}:\d{2}$') {
        throw "Invalid -Time '$Time'. Use 24-hour HH:mm format (e.g. 09:00)."
    }
    $scriptSelf = if ($PSCommandPath) { $PSCommandPath } else { Join-Path (Resolve-SourceDir) "update.ps1" }
    if (-not (Test-Path $scriptSelf)) {
        throw "Cannot register auto-update task: update.ps1 not found on disk at $scriptSelf."
    }
    $taskArgs = "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$scriptSelf`" -Auto -Quiet -Target $Target"
    if ($Branch) { $taskArgs += " -Branch $Branch" }
    if ($ProjectDir) { $taskArgs += " -ProjectDir `"$ProjectDir`"" }

    $action = New-ScheduledTaskAction -Execute $PsHostExe -Argument $taskArgs
    $trigger = if ($Schedule -eq "Daily") {
        New-ScheduledTaskTrigger -Daily -At $Time
    } else {
        New-ScheduledTaskTrigger -Weekly -DaysOfWeek Monday -At $Time
    }
    $settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries
    Register-ScheduledTask -TaskName $TaskName -Action $action -Trigger $trigger -Settings $settings -Description "Opt-in updater for Ponytail Accounting (Canada) — experimental/educational." -Force | Out-Null

    Write-Info "Registered opt-in $Schedule auto-update task '$TaskName' at $Time." "Green"
    Write-Info "Remove anytime with: .\update.ps1 -UninstallAutoUpdate" "Cyan"
    Emit-Result @{ status = "auto-update-installed"; taskName = $TaskName; schedule = $Schedule; time = $Time; script = $scriptSelf } 0
}

# --- Standard explicit update or check ---
try {
    $srcDir = Resolve-SourceDir
    $branchName = Resolve-DefaultBranch $Branch $srcDir
    $beforeVersion = Get-LocalVersion $srcDir

    Write-Info "Ponytail Accounting (Canada) Updater [branch: $branchName, local: v$beforeVersion]" "Cyan"

    # If user explicitly asked for Antigravity AND agy has native `agy plugin update` AND not -CheckOnly
    if ($Target -eq "antigravity" -and -not $CheckOnly -and (Test-AgyHasPluginUpdate)) {
        $agyRes = Invoke-AgyNativeUpdate $srcDir
        if ($agyRes.used) {
            Write-Info "Updated via Antigravity plugin manager ($($agyRes.method))." "Green"
            Emit-Result @{
                status       = "updated"
                method       = $agyRes.method
                localVersion = (Get-LocalVersion $srcDir)
                branch       = $branchName
                targets      = @("antigravity:$($agyRes.method)")
            } 0
        }
    }

    $treeRes = Update-SourceTree $srcDir $branchName
    $afterDir = $treeRes.sourceDir
    $afterVersion = Get-LocalVersion $afterDir

    if ($CheckOnly) {
        if ($treeRes.updatePending) {
            Write-Info "Update available on '$branchName' (local: v$beforeVersion)." "Yellow"
            Emit-Result @{
                status        = "update-available"
                method        = $treeRes.method
                branch        = $branchName
                localVersion  = $beforeVersion
                remoteVersion = $(if ($treeRes.remoteVersion) { $treeRes.remoteVersion } else { Get-RemoteVersion $branchName })
                localCommit   = $treeRes.localCommit
                remoteCommit  = $treeRes.remoteCommit
            } 10
        } else {
            Write-Info "Already up to date (v$beforeVersion on '$branchName')." "Green"
            Emit-Result @{
                status       = "up-to-date"
                method       = $treeRes.method
                branch       = $branchName
                localVersion = $beforeVersion
                localCommit  = $treeRes.localCommit
            } 0
        }
    }

    $targets = Get-DetectedTargets $Target
    $syncRes = @{ targets = @(); agyMethod = "none" }
    if ($treeRes.changed -or $Force -or $Target -ne "auto") {
        if ($targets.Count -gt 0) {
            $syncRes = Sync-Targets $afterDir $targets
        }
    }

    $status = if ($treeRes.changed) { "updated" } elseif ($Force -or $syncRes.targets.Count -gt 0) { "refreshed" } else { "up-to-date" }
    if ($status -eq "up-to-date") {
        Write-Info "Already up to date (v$afterVersion)." "Green"
    } else {
        Write-Info "Ponytail Accounting (Canada) $status (v$beforeVersion -> v$afterVersion)." "Green"
        if ($syncRes.targets.Count -gt 0) {
            Write-Info ("Synced targets: " + ($syncRes.targets -join ", ")) "Cyan"
        }
    }

    Emit-Result @{
        status        = $status
        method        = $treeRes.method
        agyMethod     = $syncRes.agyMethod
        branch        = $branchName
        beforeVersion = $beforeVersion
        localVersion  = $afterVersion
        sourceDir     = $afterDir
        targets       = $syncRes.targets
    } 0
} catch {
    $msg = $_.Exception.Message
    if ($Json) {
        @{ status = "error"; error = $msg } | ConvertTo-Json -Compress
    } else {
        Write-Error $msg
    }
    exit 1
}
