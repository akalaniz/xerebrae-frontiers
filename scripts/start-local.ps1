param([switch]$NoBrowser)
$ErrorActionPreference='Stop'
$projectRoot=[IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
Set-Location -LiteralPath $projectRoot
if (!(Test-Path -LiteralPath (Join-Path $projectRoot 'node_modules/vite/bin/vite.js'))) { throw 'Run npm ci in this folder first.' }
if (!(Test-Path -LiteralPath (Join-Path $projectRoot 'dist/index.html'))) { & npm.cmd run build; if ($LASTEXITCODE -ne 0) { throw 'Production build failed.' } }
$runtime=Join-Path $projectRoot '.runtime'
New-Item -ItemType Directory -Force -Path $runtime | Out-Null
$manifest=Join-Path $runtime 'services.json'
$records=@()
if(Test-Path -LiteralPath $manifest){$records=@(Get-Content -LiteralPath $manifest -Raw | ConvertFrom-Json)}
$node=(Get-Command node.exe).Source
foreach($service in @(@{name='preview';port=4173;script='node_modules/vite/bin/vite.js';args=@('preview','--host','127.0.0.1','--port','4173')},@{name='worker';port=8787;script='node_modules/wrangler/bin/wrangler.js';args=@('dev','--local','--ip','127.0.0.1','--port','8787')})){
  $listener=Get-NetTCPConnection -State Listen -LocalPort $service.port -ErrorAction SilentlyContinue
  if($listener){Write-Host "$($service.name) already has a listener on $($service.port); leaving the process unchanged.";continue}
  $scriptPath=Join-Path $projectRoot $service.script
  $args=@('"' + $scriptPath + '"')+$service.args
  $proc=Start-Process -FilePath $node -ArgumentList $args -WorkingDirectory $projectRoot -WindowStyle Hidden -RedirectStandardOutput (Join-Path $runtime ($service.name+'.log')) -RedirectStandardError (Join-Path $runtime ($service.name+'-error.log')) -PassThru
  $records=@($records | Where-Object {$_.name -ne $service.name})+@{name=$service.name;pid=$proc.Id;started=$proc.StartTime.ToUniversalTime().ToString('o');script=$scriptPath}
}
ConvertTo-Json -InputObject @($records) | Set-Content -LiteralPath $manifest
$ready=$false
for($i=0;$i -lt 40;$i++){try{$web=Invoke-WebRequest 'http://127.0.0.1:4173/xerebrae-frontiers/' -TimeoutSec 2;if($web.StatusCode -eq 200 -and $web.Content -match 'XEREBRAE'){$ready=$true;break}}catch{};Start-Sleep -Milliseconds 500}
if(!$ready){throw 'Dashboard did not become ready; inspect .runtime logs.'}
$workerReady=$false
for($i=0;$i -lt 40;$i++){try{$health=Invoke-RestMethod 'http://127.0.0.1:8787/api/status' -Headers @{Origin='http://127.0.0.1:4173'} -TimeoutSec 2;if($health.mode -eq 'live'){$workerReady=$true;break}}catch{};Start-Sleep -Milliseconds 500}
if(!$workerReady){Write-Warning 'Dashboard is available, but refresh worker did not become ready; inspect .runtime logs.'}
Write-Host 'Xerebrae: http://127.0.0.1:4173/xerebrae-frontiers/'
if(!$NoBrowser){Start-Process 'http://127.0.0.1:4173/xerebrae-frontiers/'}
