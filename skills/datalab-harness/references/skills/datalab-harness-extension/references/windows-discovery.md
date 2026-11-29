# Windows: bounded manifest-only discovery

Helper ID: `ldoknfkedngbdfgdkeicojmhnojgpdcb`. Expected manifest name: `DataLab Tools 헬퍼`. Match both; a localized/unexpected name, malformed version, denied path or missing manifest is unverified, not a load recommendation. Never print the rest of the manifest.

The verified search shape is `<known root>/<immediate profile>/Extensions/<ID>/<actual version folder>/manifest.json`. Profile and version-directory names are observations, not constants. No recursive profile search or browser-state files are needed. Skip reparse points at the selected root and traversed children to avoid following links outside scope. Keep path/access failures distinct from absence. Other OS default roots have not been verified.

These snippets are optional read-only host commands, not a shipped executable or background engine. They use hashtables so constrained-language hosts do not need custom object construction. Run the commands directly; do not use dynamic ScriptBlock.Create/Invoke-Expression or change execution policy/language mode to make them work. A genuine host refusal stays blocked. For an explicitly selected custom data root, replace only the corresponding mapping; do not auto-discover command lines, registry or Local State. If LOCALAPPDATA is absent, report that condition instead of constructing relative roots.

```powershell
if (-not $env:LOCALAPPDATA) { throw 'LOCALAPPDATA unavailable; select a data root.' }
$helperRoots = [ordered]@{
  Chrome = Join-Path $env:LOCALAPPDATA 'Google\Chrome\User Data'
  Whale  = Join-Path $env:LOCALAPPDATA 'Naver\Naver Whale\User Data'
  Edge   = Join-Path $env:LOCALAPPDATA 'Microsoft\Edge\User Data'
}
```

Run the following only with the selected mapping above. Its returned version sort key is for ranking found candidates; it says nothing about active installation or update channel.

```powershell
$helperId = 'ldoknfkedngbdfgdkeicojmhnojgpdcb'
$helperCandidates = @()
$helperIssues = @()
foreach ($helperBrowser in $helperRoots.Keys) {
  $helperRoot = $helperRoots[$helperBrowser]
  try {
    $helperRootInfo = Get-Item -LiteralPath $helperRoot -ErrorAction Stop
    if (-not $helperRootInfo.PSIsContainer -or ($helperRootInfo.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
      throw 'Selected root is not a regular directory.'
    }
    $helperProfiles = @(Get-ChildItem -LiteralPath $helperRoot -Directory -ErrorAction Stop)
    foreach ($helperProfile in $helperProfiles) {
      if ($helperProfile.Attributes -band [IO.FileAttributes]::ReparsePoint) { continue }
      $helperExtRoot = Join-Path $helperProfile.FullName 'Extensions'
      $helperIdRoot = Join-Path $helperExtRoot $helperId
      $helperSafe = $true
      foreach ($helperPart in @($helperExtRoot, $helperIdRoot)) {
        try {
          $helperPartInfo = Get-Item -LiteralPath $helperPart -ErrorAction Stop
          if (-not $helperPartInfo.PSIsContainer -or ($helperPartInfo.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
            $helperIssues += @{ Browser=$helperBrowser; Path=$helperPart; Issue='not a regular directory; skipped' }
            $helperSafe = $false; break
          }
        } catch {
          if ($_.CategoryInfo.Category -ne 'ObjectNotFound') {
            $helperIssues += @{ Browser=$helperBrowser; Path=$helperPart; Issue=$_.Exception.Message }
          }
          $helperSafe = $false; break
        }
      }
      if (-not $helperSafe) { continue }
      try {
        foreach ($helperVersionDir in @(Get-ChildItem -LiteralPath $helperIdRoot -Directory -ErrorAction Stop)) {
          if ($helperVersionDir.Attributes -band [IO.FileAttributes]::ReparsePoint) { continue }
          $helperManifestPath = Join-Path $helperVersionDir.FullName 'manifest.json'
          try {
            $helperManifestInfo = Get-Item -LiteralPath $helperManifestPath -ErrorAction Stop
            if ($helperManifestInfo.PSIsContainer -or ($helperManifestInfo.Attributes -band [IO.FileAttributes]::ReparsePoint) -or $helperManifestInfo.Length -gt 1MB) {
              throw 'Manifest is not a bounded regular file.'
            }
            $helperManifest = Get-Content -LiteralPath $helperManifestPath -Raw -Encoding UTF8 -ErrorAction Stop | ConvertFrom-Json -ErrorAction Stop
            $helperVersion = [string]$helperManifest.version
            if ($helperManifest.name -cne 'DataLab Tools 헬퍼' -or $helperVersion -notmatch '^\d+(\.\d+){0,3}$') {
              throw 'Helper name or numeric version is unverified.'
            }
            $helperParts = @($helperVersion.Split('.') | ForEach-Object { [int64]$_ })
            if (@($helperParts | Where-Object { $_ -gt 65535 }).Count -gt 0) { throw 'Version component out of range.' }
            while ($helperParts.Count -lt 4) { $helperParts += 0 }
            $helperKey = ($helperParts | ForEach-Object { '{0:D5}' -f $_ }) -join '.'
            $helperCandidates += @{
              Browser=$helperBrowser; ProfileFolder=$helperProfile.Name; Version=$helperVersion
              LoadPath=$helperVersionDir.FullName; VersionSort=$helperKey
              Activation='unknown; on-disk candidate only'
            }
          } catch {
            $helperIssues += @{ Browser=$helperBrowser; Path=$helperManifestPath; Issue=$_.Exception.Message }
          }
        }
      } catch {
        $helperIssues += @{ Browser=$helperBrowser; Path=$helperIdRoot; Issue=$_.Exception.Message }
      }
    }
  } catch {
    $helperIssues += @{ Browser=$helperBrowser; Path=$helperRoot; Issue=$_.Exception.Message }
  }
}
@{
  Candidates=@($helperCandidates | Sort-Object -Property @{Expression={$_['Browser']}},@{Expression={$_['ProfileFolder']}},@{Expression={$_['VersionSort']};Descending=$true},@{Expression={$_['LoadPath']}})
  Issues=@($helperIssues)
} | ConvertTo-Json -Depth 5
```

Report only manifest parent folders with validated name/version. A profile may retain several old folders; preserve them. Empty candidates mean not found within this scope, not that the helper is absent from every browser. Missing/denied/custom/linked paths require a focused user-selected path or manual verification, never a broader scan. A successful path read does not reveal the display account, active profile or datalab connection ID.
