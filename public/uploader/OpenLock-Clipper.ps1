<#
.SYNOPSIS
  OpenLock Local 3D Highlight Clipper (100% Free, Zero Server GPU Cost)
  Automatically slices your OBS / ShadowPlay / Steam recordings into MP4 highlights via FFmpeg,
  OR downloads official Valve .dem.bz2 replays and prints exact Source 2 F7 console jump commands!

.EXAMPLE
  .\OpenLock-Clipper.ps1 -AccountId 49553515 -VideosDir "C:\Users\$env:USERNAME\Videos"
#>

param(
    [Parameter(Mandatory = $true)]
    [long]$AccountId,

    [string]$ApiBase = "https://openlock-five.vercel.app",
    [string]$VideosDir = "$env:USERPROFILE\Videos",
    [string]$OutDir = "$env:USERPROFILE\Videos\OpenLock_Clips",
    [switch]$DownloadReplays,
    [switch]$VerticalShorts
)

[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null

Write-Host "`n[OpenLock Clipper] Fetching personal highlights for Account #$AccountId..." -ForegroundColor Yellow
$data = Invoke-RestMethod -Uri "$ApiBase/api/highlights/$AccountId"
$moments = $data.moments

if (-not $moments -or $moments.Count -eq 0) {
    Write-Host "[OpenLock Clipper] No highlight moments found yet." -ForegroundColor Red
    exit 0
}

Write-Host "[OpenLock Clipper] Found $($moments.Count) highlight moments for $($data.playerName)!" -ForegroundColor Green

# 1. Optional: Download official Valve .dem.bz2 replays for 3D in-game playback
if ($DownloadReplays) {
    $replaysDir = Join-Path $OutDir "replays"
    New-Item -ItemType Directory -Force -Path $replaysDir | Out-Null
    $seen = @{}
    foreach ($m in $moments) {
        if ($m.demoUrl -and -not $seen.ContainsKey($m.matchId)) {
            $seen[$m.matchId] = $true
            $target = Join-Path $replaysDir "$($m.matchId).dem.bz2"
            if (-not (Test-Path $target)) {
                Write-Host "  Downloading replay #$($m.matchId)..." -ForegroundColor Cyan
                try { Invoke-WebRequest -Uri $m.demoUrl -OutFile $target } catch {}
            }
        }
    }
    Write-Host "`nUnpack .dem.bz2 into: Steam\steamapps\common\Deadlock\game\citadel\replays\" -ForegroundColor Cyan
    Write-Host "Then press F7 in Deadlock console and run:" -ForegroundColor Cyan
    foreach ($m in ($moments | Select-Object -First 8)) {
        Write-Host "  [$($m.titleEn)]  playdemo replays/$($m.matchId); demo_gototick $($m.sourceTick)" -ForegroundColor White
    }
}

# 2. Automatic FFmpeg Slicing from local OBS / ShadowPlay / Steam Game Recording MP4/MKV files
$hasFfmpeg = Get-Command ffmpeg -ErrorAction SilentlyContinue
if (-not $hasFfmpeg) {
    Write-Host "`n[Tip] Install FFmpeg (winget install Gyan.FFmpeg) to auto-cut MP4 clips from $VideosDir!" -ForegroundColor DarkYellow
    exit 0
}

if (Test-Path $VideosDir) {
    $videoFiles = Get-ChildItem -Path $VideosDir -Include *.mp4,*.mkv,*.mov -Recurse -ErrorAction SilentlyContinue |
        Where-Object { $_.FullName -notlike "$OutDir*" }

    $cutCount = 0
    foreach ($m in $moments) {
        $matchStartUtc = [DateTimeOffset]::FromUnixTimeSeconds($m.matchStartTime).LocalDateTime
        # Find a video recording whose creation time is within +-5 minutes of the match start
        $matchedVideo = $videoFiles | Where-Object {
            [Math]::Abs(($_.CreationTime - $matchStartUtc).TotalMinutes) -le 6
        } | Select-Object -First 1

        if ($matchedVideo) {
            $offsetSec = [Math]::Max(0, [int](($matchStartUtc - $matchedVideo.CreationTime).TotalSeconds + $m.clipStartSec))
            $durSec = [Math]::Max(12, [int]($m.clipEndSec - $m.clipStartSec))
            $outFile = Join-Path $OutDir "Match_$($m.matchId)_$($m.kind)_$($m.timeSec)s.mp4"

            Write-Host "  Cutting $($m.titleEn) ($($m.matchId) @ $($offsetSec)s) -> $outFile" -ForegroundColor Green
            if ($VerticalShorts) {
                & ffmpeg -y -ss $offsetSec -i $matchedVideo.FullName -t $durSec -vf "crop=ih*9/16:ih,scale=1080:1920" -c:v libx264 -preset fast -crf 20 -c:a aac $outFile 2>$null
            } else {
                & ffmpeg -y -ss $offsetSec -i $matchedVideo.FullName -t $durSec -c copy $outFile 2>$null
            }
            $cutCount++
        }
    }

    if ($cutCount -gt 0) {
        Write-Host "`n[OpenLock Clipper] Done! Cut $cutCount MP4 clips into $OutDir" -ForegroundColor Green
    } else {
        Write-Host "`n[OpenLock Clipper] No matching OBS/ShadowPlay recordings found in $VideosDir for these match timestamps." -ForegroundColor DarkYellow
        Write-Host "Run with -DownloadReplays to download the official .dem.bz2 replays and record them in-game!" -ForegroundColor Cyan
    }
}
