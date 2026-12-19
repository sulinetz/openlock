# OpenLock Windows System Tray Match Uploader (100% Free & Open Source)
# Runs quietly in the Windows system tray, watches Steam's local httpcache (read-only),
# uploads fresh Deadlock match salts to deadlock-api.com, and pops a clickable notification!

Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing

$WebUrl = "https://openlock-five.vercel.app"
$IngestUrl = "https://api.deadlock-api.com/v1/matches/salts"
$Submitted = New-Object 'System.Collections.Generic.HashSet[string]'

function Find-SteamCache {
    $candidates = @(
        $env:STEAM_PATH,
        "C:\Program Files (x86)\Steam",
        "C:\Program Files\Steam",
        "D:\Steam",
        "E:\Steam"
    )
    foreach ($base in $candidates) {
        if ($base -and (Test-Path "$base\appcache\httpcache")) {
            return "$base\appcache\httpcache"
        }
    }
    return $null
}

$CacheDir = Find-SteamCache

$Tray = New-Object System.Windows.Forms.NotifyIcon
$Tray.Icon = [System.Drawing.SystemIcons]::Shield
$Tray.Text = "OpenLock Deadlock Uploader (Active)"
$Tray.Visible = $true

$LastMatchId = $null
$Tray.Add_BalloonTipClicked({
    if ($LastMatchId) {
        Start-Process "$WebUrl/match/$LastMatchId"
    } else {
        Start-Process $WebUrl
    }
})

function Scan-SteamCache {
    if (-not $CacheDir -or -not (Test-Path $CacheDir)) { return }
    $regex = [regex]'replay(\d+)\.valve\.net/1422450/(\d+)_(\d+)\.(meta|dem)\.bz2'
    $grouped = @{}

    Get-ChildItem -Path $CacheDir -Recurse -File -ErrorAction SilentlyContinue |
        Where-Object { $_.Length -lt 4MB } |
        ForEach-Object {
            try {
                $raw = [System.IO.File]::ReadAllText($_.FullName, [System.Text.Encoding]::GetEncoding("ISO-8859-1"))
                foreach ($m in $regex.Matches($raw)) {
                    $cluster = [int]$m.Groups[1].Value
                    $matchId = [long]$m.Groups[2].Value
                    $salt = [long]$m.Groups[3].Value
                    $kind = $m.Groups[4].Value
                    $key = "$matchId`:$kind`:$salt"
                    if (-not $Submitted.Contains($key)) {
                        if (-not $grouped.ContainsKey($matchId)) {
                            $grouped[$matchId] = @{ cluster_id = $cluster; match_id = $matchId }
                        }
                        if ($kind -eq "meta") { $grouped[$matchId]["metadata_salt"] = $salt }
                        if ($kind -eq "dem")  { $grouped[$matchId]["replay_salt"] = $salt }
                        [void]$Submitted.Add($key)
                    }
                }
            } catch {}
        }

    if ($grouped.Count -gt 0) {
        $payload = @($grouped.Values) | ConvertTo-Json -Compress
        if ($grouped.Count -eq 1) { $payload = "[$payload]" }
        try {
            [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
            Invoke-RestMethod -Uri $IngestUrl -Method Post -ContentType "application/json" -Body $payload | Out-Null
            $script:LastMatchId = @($grouped.Keys)[0]
            $Tray.BalloonTipTitle = "OpenLock: Свежий матч загружен!"
            $Tray.BalloonTipText = "Матч #$($script:LastMatchId) отправлен на разбор. Нажми, чтобы открыть светофор и ошибки."
            $Tray.ShowBalloonTip(7000)
        } catch {}
    }
}

$Menu = New-Object System.Windows.Forms.ContextMenuStrip
$OpenItem = $Menu.Items.Add("Открыть OpenLock ($WebUrl)")
$OpenItem.Add_Click({ Start-Process $WebUrl })

$ScanItem = $Menu.Items.Add("Проверить новые матчи сейчас")
$ScanItem.Add_Click({ Scan-SteamCache })

$Menu.Items.Add("-") | Out-Null
$ExitItem = $Menu.Items.Add("Выход")
$ExitItem.Add_Click({
    $Tray.Visible = $false
    [System.Windows.Forms.Application]::Exit()
})
$Tray.ContextMenuStrip = $Menu

$Tray.BalloonTipTitle = "OpenLock Tray запущен"
$Tray.BalloonTipText = if ($CacheDir) { "Слежу за кэшем Steam: $CacheDir" } else { "Папка Steam не найдена (задайте STEAM_PATH)" }
$Tray.ShowBalloonTip(4000)

$Timer = New-Object System.Windows.Forms.Timer
$Timer.Interval = 60000
$Timer.Add_Tick({ Scan-SteamCache })
$Timer.Start()

Scan-SteamCache
[System.Windows.Forms.Application]::Run()
