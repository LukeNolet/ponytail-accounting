# Ponytail Accounting (Canada) — Easy Installer for Windows
# Plain text, zero binaries. Works in built-in Windows PowerShell (no Git or Node.js required).
#
# Double-click install-windows.bat, OR run in PowerShell:
#   irm https://raw.githubusercontent.com/LukeNolet/ponytail-accounting/main/install.ps1 | iex
#
# Non-interactive example:
#   powershell -ExecutionPolicy Bypass -File .\install.ps1 -Target claude -Province ON -Entity ccpc -NonInteractive

param(
    [string]$Target = "",
    [string]$Province = "",
    [string]$Entity = "",
    [string]$ProjectDir = "",
    [switch]$NonInteractive
)

$ErrorActionPreference = "Stop"
try {
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
} catch {
    # PowerShell 7+ manages TLS automatically
}

$RepoSlug = "LukeNolet/ponytail-accounting"
$ZipUrl = "https://github.com/$RepoSlug/archive/refs/heads/main.zip"
$InstallCache = Join-Path $env:LOCALAPPDATA "ponytail-accounting"
$ConfigDir = Join-Path $env:APPDATA "ponytail-accounting"
$SkillNames = @("ponytail-ca", "ponytail-ca-review", "ponytail-ca-audit", "ponytail-ca-open", "ponytail-ca-rates", "ponytail-ca-help")

function Resolve-SourceDir {
    if ($PSScriptRoot -and (Test-Path (Join-Path $PSScriptRoot "AGENTS.md")) -and (Test-Path (Join-Path $PSScriptRoot "skills\ponytail-ca\SKILL.md"))) {
        return $PSScriptRoot
    }

    Write-Host "Downloading Ponytail Accounting (Canada) to $InstallCache ..." -ForegroundColor Cyan
    $tmp = Join-Path ([System.IO.Path]::GetTempPath()) ("ponytail-ca-" + [System.Guid]::NewGuid().ToString("N"))
    New-Item -ItemType Directory -Path $tmp -Force | Out-Null
    try {
        $zipPath = Join-Path $tmp "repo.zip"
        Invoke-WebRequest -Uri $ZipUrl -OutFile $zipPath -UseBasicParsing
        Expand-Archive -Path $zipPath -DestinationPath $tmp -Force
        $extracted = Get-ChildItem -Path $tmp -Directory | Select-Object -First 1
        if (-not $extracted) { throw "Downloaded archive was empty." }
        if (Test-Path $InstallCache) { Remove-Item -Path $InstallCache -Recurse -Force }
        New-Item -ItemType Directory -Path (Split-Path $InstallCache -Parent) -Force | Out-Null
        Move-Item -Path $extracted.FullName -Destination $InstallCache
        return $InstallCache
    } finally {
        if (Test-Path $tmp) { Remove-Item -Path $tmp -Recurse -Force -ErrorAction SilentlyContinue }
    }
}

function Normalize-Province([string]$Raw) {
    if (-not $Raw) { return "" }
    $v = ($Raw.Trim().ToLowerInvariant() -replace '\s+', ' ')
    $map = @{
        "ab" = "AB"; "alberta" = "AB"
        "bc" = "BC"; "british columbia" = "BC"
        "mb" = "MB"; "manitoba" = "MB"
        "nb" = "NB"; "new brunswick" = "NB"
        "nl" = "NL"; "newfoundland" = "NL"; "newfoundland and labrador" = "NL"
        "ns" = "NS"; "nova scotia" = "NS"
        "nt" = "NT"; "nwt" = "NT"; "northwest territories" = "NT"
        "nu" = "NU"; "nunavut" = "NU"
        "on" = "ON"; "ontario" = "ON"
        "pe" = "PE"; "pei" = "PE"; "prince edward island" = "PE"
        "qc" = "QC"; "quebec" = "QC"; "québec" = "QC"
        "sk" = "SK"; "saskatchewan" = "SK"
        "yt" = "YT"; "yukon" = "YT"
    }
    if ($map.ContainsKey($v)) { return $map[$v] }
    return "INVALID"
}

function Normalize-Entity([string]$Raw) {
    if (-not $Raw) { return "" }
    switch ($Raw.Trim().ToLowerInvariant().Replace(" ", "-")) {
        { $_ -in @("sole-prop","soleprop","sole","sole-proprietorship","self-employed","t2125") } { return "sole-prop" }
        { $_ -in @("ccpc","corp","corporation","inc","t2") } { return "ccpc" }
        { $_ -in @("partnership","t5013") } { return "partnership" }
        { $_ -in @("npo","charity","asnpo","non-profit","nonprofit") } { return "npo" }
        default { return "INVALID" }
    }
}

function Save-Config([string]$Prov, [string]$Ent) {
    New-Item -ItemType Directory -Path $ConfigDir -Force | Out-Null
    $cfgPath = Join-Path $ConfigDir "config.json"
    if ((Test-Path $cfgPath) -and -not $Prov -and -not $Ent) {
        Write-Host "Kept existing settings in: $cfgPath" -ForegroundColor Green
        return
    }
    $obj = [ordered]@{}
    if (Test-Path $cfgPath) {
        try {
            $existing = Get-Content -Path $cfgPath -Raw -Encoding UTF8 | ConvertFrom-Json
            foreach ($prop in $existing.PSObject.Properties) {
                $obj[$prop.Name] = $prop.Value
            }
        } catch {
            $obj = [ordered]@{}
        }
    }
    if (-not $obj.Contains("defaultMode")) { $obj["defaultMode"] = "full" }
    if ($Prov) { $obj["province"] = $Prov }
    if ($Ent) { $obj["entity"] = $Ent }
    $json = ($obj | ConvertTo-Json -Depth 3) + "`n"
    [System.IO.File]::WriteAllText($cfgPath, $json, (New-Object System.Text.UTF8Encoding($false)))
    Write-Host "Saved settings to: $cfgPath" -ForegroundColor Green
}

function Copy-SkillsTo([string]$SrcDir, [string]$DestDir) {
    New-Item -ItemType Directory -Path $DestDir -Force | Out-Null
    foreach ($s in $SkillNames) {
        $dstSkill = Join-Path $DestDir $s
        if (Test-Path $dstSkill) { Remove-Item -Path $dstSkill -Recurse -Force }
        Copy-Item -Path (Join-Path $SrcDir "skills\$s") -Destination $dstSkill -Recurse -Force
    }
    Write-Host "Installed 6 Canadian accounting skills into: $DestDir" -ForegroundColor Green
}

function Backup-AndCopy([string]$SrcFile, [string]$DstFile) {
    New-Item -ItemType Directory -Path (Split-Path $DstFile -Parent) -Force | Out-Null
    if (Test-Path $DstFile) {
        $srcHash = (Get-FileHash $SrcFile -Algorithm SHA256).Hash
        $dstHash = (Get-FileHash $DstFile -Algorithm SHA256).Hash
        if ($srcHash -ne $dstHash) {
            $bak = "$DstFile.bak.$(Get-Date -Format 'yyyyMMddHHmmss')"
            Copy-Item -Path $DstFile -Destination $bak -Force
            Write-Host "Backed up existing file to: $bak" -ForegroundColor Yellow
        }
    }
    Copy-Item -Path $SrcFile -Destination $DstFile -Force
    Write-Host "Installed rules file: $DstFile" -ForegroundColor Green
}

function Get-CopyPastePrompt([string]$SrcDir, [string]$Prov, [string]$Ent) {
    $lines = Get-Content -Path (Join-Path $SrcDir "COPY-PASTE-PROMPT.md") -Encoding UTF8
    $inBlock = $false
    $out = New-Object System.Collections.Generic.List[string]
    foreach ($line in $lines) {
        if (-not $inBlock -and $line -match '^```markdown') { $inBlock = $true; continue }
        if ($inBlock -and $line -match '^```$') { break }
        if ($inBlock) {
            if (($Prov -or $Ent) -and $line -match '^\[Optional:') {
                $footer = "Default profile:"
                if ($Prov) { $footer += " Home province: $Prov." }
                if ($Ent) { $footer += " Entity type: $Ent." }
                $out.Add($footer)
            } else {
                $out.Add($line)
            }
        }
    }
    return ($out -join "`r`n")
}

$SrcDir = Resolve-SourceDir

if (-not $NonInteractive -and -not $Target) {
    Write-Host ""
    Write-Host "============================================================" -ForegroundColor Yellow
    Write-Host "  Ponytail Accounting (Canada) — Easy Installer" -ForegroundColor Cyan
    Write-Host "  WARNING: EXPERIMENTAL & 100% AI-GENERATED." -ForegroundColor Red
    Write-Host "  EDUCATIONAL PURPOSES ONLY — AS IS, NO WARRANTY, NO LIABILITY." -ForegroundColor Yellow
    Write-Host "  DO NOT TRUST FOR REAL TAX FILINGS. See DISCLAIMER.md." -ForegroundColor Yellow
    Write-Host "============================================================" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Pick how you want to use it (type a number and press Enter):"
    Write-Host ""
    Write-Host "  1) Copy prompt to clipboard (for Claude Desktop / Claude.ai / ChatGPT / Gemini)"
    Write-Host "     --> Easiest! Zero developer tools needed. Just paste & go."
    Write-Host "  2) Install into a specific folder (adds AGENTS.md + skills)"
    Write-Host "  3) Claude Code (installs 6 skills to %USERPROFILE%\.claude\skills\)"
    Write-Host "  4) Codex CLI / VS Code Codex (%USERPROFILE%\.codex\AGENTS.md + skills)"
    Write-Host "  5) Cursor (installs hooks if Node.js is installed, else rule file)"
    Write-Host "  6) GitHub Copilot (%USERPROFILE%\.copilot\copilot-instructions.md + skills)"
    Write-Host "  7) Gemini CLI (%USERPROFILE%\.gemini\skills\)"
    Write-Host "  8) Antigravity CLI / IDE (%USERPROFILE%\.agents\rules & skills)"
    Write-Host "  9) Cline / Kiro (global rules)"
    Write-Host " 10) Save default Province & Business Type settings only"
    Write-Host "  0) Exit"
    Write-Host ""
    $choice = Read-Host "Your choice [1]"
    if ([string]::IsNullOrWhiteSpace($choice)) { $choice = "1" }
    switch ($choice.Trim()) {
        "1"  { $Target = "clipboard" }
        "2"  { $Target = "project" }
        "3"  { $Target = "claude" }
        "4"  { $Target = "codex" }
        "5"  { $Target = "cursor" }
        "6"  { $Target = "copilot" }
        "7"  { $Target = "gemini" }
        "8"  { $Target = "antigravity" }
        "9"  { $Target = "other-rules" }
        "10" { $Target = "config" }
        "0"  { Write-Host "No changes made. Bye!"; exit 0 }
        default { throw "Unrecognized choice: $choice" }
    }
}

if (-not $NonInteractive) {
    if (-not $Province) {
        Write-Host ""
        $pIn = Read-Host "Optional: Home province/territory? (AB, BC, MB, NB, NL, NS, NT, NU, ON, PE, QC, SK, YT — or Enter for All of Canada)"
        $Province = Normalize-Province $pIn
        if ($Province -eq "INVALID") {
            Write-Host "Unrecognized province '$pIn' — defaulting to All of Canada." -ForegroundColor Yellow
            $Province = ""
        }
    }
    if (-not $Entity) {
        $eIn = Read-Host "Optional: Business type? (sole-prop, ccpc, partnership, npo — or Enter to skip)"
        $Entity = Normalize-Entity $eIn
        if ($Entity -eq "INVALID") {
            Write-Host "Unrecognized business type '$eIn' — skipping default entity." -ForegroundColor Yellow
            $Entity = ""
        }
    }
} else {
    if ($Province) {
        $Province = Normalize-Province $Province
        if ($Province -eq "INVALID") { throw "Invalid -Province value." }
    }
    if ($Entity) {
        $Entity = Normalize-Entity $Entity
        if ($Entity -eq "INVALID") { throw "Invalid -Entity value." }
    }
}

Write-Host ""
switch ($Target.ToLowerInvariant()) {
    "clipboard" {
        $promptText = Get-CopyPastePrompt $SrcDir $Province $Entity
        Set-Clipboard -Value $promptText
        Write-Host "Copied the Canadian accounting prompt straight to your Windows clipboard!" -ForegroundColor Green
        Save-Config $Province $Entity
        Write-Host ""
        Write-Host "Next step (takes 20 seconds):" -ForegroundColor Cyan
        Write-Host "  - Claude Desktop / Claude.ai: Projects -> New Project -> Project Instructions -> Press Ctrl+V"
        Write-Host "  - ChatGPT: Projects -> New Project -> Instructions -> Press Ctrl+V"
    }
    "project" {
        if (-not $ProjectDir) {
            if ($NonInteractive) {
                $ProjectDir = (Get-Location).Path
            } else {
                $d = Read-Host "Folder path to install into [$((Get-Location).Path)]"
                $ProjectDir = if ([string]::IsNullOrWhiteSpace($d)) { (Get-Location).Path } else { $d.Trim('"') }
            }
        }
        Backup-AndCopy (Join-Path $SrcDir "AGENTS.md") (Join-Path $ProjectDir "AGENTS.md")
        Copy-SkillsTo $SrcDir (Join-Path $ProjectDir ".agents\skills")
        Save-Config $Province $Entity
    }
    "claude" {
        $claudeDir = if ($env:CLAUDE_CONFIG_DIR) { $env:CLAUDE_CONFIG_DIR } else { Join-Path $HOME ".claude" }
        Copy-SkillsTo $SrcDir (Join-Path $claudeDir "skills")
        Save-Config $Province $Entity
        Write-Host ""
        Write-Host "Tip: For automatic session hooks in Claude Code, run these two prompts inside Claude Code:" -ForegroundColor Cyan
        Write-Host "  /plugin marketplace add $RepoSlug"
        Write-Host "  /plugin install ponytail-accounting@ponytail-accounting"
    }
    "codex" {
        Backup-AndCopy (Join-Path $SrcDir "AGENTS.md") (Join-Path $HOME ".codex\AGENTS.md")
        Copy-SkillsTo $SrcDir (Join-Path $HOME ".agents\skills")
        Save-Config $Province $Entity
    }
    "cursor" {
        Copy-SkillsTo $SrcDir (Join-Path $HOME ".cursor\skills")
        if (Get-Command node -ErrorAction SilentlyContinue) {
            & node (Join-Path $SrcDir "scripts\cursor-hooks.js") install
        } else {
            Write-Host "Node.js not found — installing always-on Cursor rule into current folder instead." -ForegroundColor Yellow
            $dest = if ($ProjectDir) { $ProjectDir } else { (Get-Location).Path }
            Backup-AndCopy (Join-Path $SrcDir ".cursor\rules\ponytail-ca.mdc") (Join-Path $dest ".cursor\rules\ponytail-ca.mdc")
        }
        Save-Config $Province $Entity
    }
    "copilot" {
        Backup-AndCopy (Join-Path $SrcDir ".github\copilot-instructions.md") (Join-Path $HOME ".copilot\copilot-instructions.md")
        Copy-SkillsTo $SrcDir (Join-Path $HOME ".copilot\skills")
        Save-Config $Province $Entity
    }
    "gemini" {
        Copy-SkillsTo $SrcDir (Join-Path $HOME ".gemini\skills")
        Save-Config $Province $Entity
        Write-Host "Tip: If you use Gemini CLI, you can also run:" -ForegroundColor Cyan
        Write-Host "  gemini extensions install https://github.com/$RepoSlug"
    }
    "antigravity" {
        if (Get-Command agy -ErrorAction SilentlyContinue) {
            & agy plugin install $SrcDir
            if ($LASTEXITCODE -eq 0) {
                Write-Host "Installed Ponytail Accounting (Canada) via Antigravity plugin manager (agy plugin install)." -ForegroundColor Green
            } else {
                Write-Host "agy plugin install did not succeed; falling back to %USERPROFILE%\.agents\rules and skills." -ForegroundColor Yellow
                Backup-AndCopy (Join-Path $SrcDir ".agents\rules\ponytail-ca.md") (Join-Path $HOME ".agents\rules\ponytail-ca.md")
                Copy-SkillsTo $SrcDir (Join-Path $HOME ".agents\skills")
            }
        } else {
            Backup-AndCopy (Join-Path $SrcDir ".agents\rules\ponytail-ca.md") (Join-Path $HOME ".agents\rules\ponytail-ca.md")
            Copy-SkillsTo $SrcDir (Join-Path $HOME ".agents\skills")
            Write-Host "Tip: When Antigravity CLI (agy) is installed, run: agy plugin install `"$SrcDir`"" -ForegroundColor Cyan
        }
        Save-Config $Province $Entity
    }
    "other-rules" {
        Backup-AndCopy (Join-Path $SrcDir ".clinerules\ponytail-ca.md") (Join-Path $HOME ".cline\rules\ponytail-ca.md")
        Backup-AndCopy (Join-Path $SrcDir ".kiro\steering\ponytail-ca.md") (Join-Path $HOME ".kiro\steering\ponytail-ca.md")
        Copy-SkillsTo $SrcDir (Join-Path $HOME ".agents\skills")
        Save-Config $Province $Entity
    }
    "config" {
        Save-Config $Province $Entity
    }
    default {
        throw "Unknown target: $Target"
    }
}

Write-Host ""
Write-Host "============================================================" -ForegroundColor Green
Write-Host "  ALL DONE! 1-Minute Test to confirm it works:" -ForegroundColor Green
Write-Host "============================================================" -ForegroundColor Green
Write-Host '  Paste this into your AI:'
Write-Host '  "I am a sole prop in Nova Scotia. In June 2026 I billed a'
Write-Host '   Halifax client $1,000 + tax and spent $150 + tax on a'
Write-Host '   client lunch. Give me the journal entries."'
Write-Host ""
Write-Host "  Look for: 14% NS HST (not 15%), 50% meals ITC restriction,"
Write-Host "  balanced Dr = Cr totals, and a 1-2 line CRA risk check."
Write-Host "============================================================" -ForegroundColor Green
