# CLAUDE_CONFIG_DIR overrides ~/.claude, matching where hooks write the flag
$ClaudeDir = if ($env:CLAUDE_CONFIG_DIR) { $env:CLAUDE_CONFIG_DIR } else { Join-Path $HOME ".claude" }
$Flag = Join-Path $ClaudeDir ".ponytail-ca-active"
if (-not (Test-Path $Flag)) {
    exit 0
}

$Mode = ""
try {
    $RawLine = Get-Content $Flag -ErrorAction Stop | Select-Object -First 1
    if ($null -ne $RawLine) {
        $Mode = ([string]$RawLine).Trim()
    }
} catch {
    exit 0
}

$Esc = [char]27
$Color = if ($Mode -eq "ultra") { "173" } else { "108" }
if ([string]::IsNullOrEmpty($Mode) -or $Mode -eq "full") {
    [Console]::Write("${Esc}[38;5;${Color}m[PONYTAIL-CA]${Esc}[0m")
} else {
    $Suffix = $Mode.ToUpperInvariant()
    [Console]::Write("${Esc}[38;5;${Color}m[PONYTAIL-CA:$Suffix]${Esc}[0m")
}
