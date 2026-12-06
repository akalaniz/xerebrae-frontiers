$ErrorActionPreference='Stop'
$projectRoot=[IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$manifest=Join-Path $projectRoot '.runtime/services.json'
if(!(Test-Path -LiteralPath $manifest)){Write-Host 'No launcher-owned services recorded.';exit}
$records=@(Get-Content -LiteralPath $manifest -Raw | ConvertFrom-Json)
$remaining=@()
foreach($record in $records){
 $proc=Get-Process -Id $record.pid -ErrorAction SilentlyContinue
 if(!$proc){continue}
 if($proc.StartTime.ToUniversalTime().Ticks -ne ([datetime]$record.started).ToUniversalTime().Ticks){Write-Warning 'PID was reused; process left unchanged.';$remaining+=$record;continue}
 $command=(Get-CimInstance Win32_Process -Filter "ProcessId = $($record.pid)").CommandLine
 if(!$command.Contains($record.script)){Write-Warning 'Process identity changed; left unchanged.';$remaining+=$record;continue}
 $all=Get-CimInstance Win32_Process
 $owned=[Collections.Generic.List[int]]::new();$owned.Add([int]$record.pid)
 for($i=0;$i -lt $owned.Count;$i++){foreach($child in $all | Where-Object {$_.ParentProcessId -eq $owned[$i]}){$owned.Add([int]$child.ProcessId)}}
 for($i=$owned.Count-1;$i -ge 0;$i--){Stop-Process -Id $owned[$i] -ErrorAction SilentlyContinue}
 Write-Host "Stopped launcher-owned $($record.name)."
}
if($remaining.Count){ConvertTo-Json -InputObject @($remaining) | Set-Content -LiteralPath $manifest}else{Remove-Item -LiteralPath $manifest}
