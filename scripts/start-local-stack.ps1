[CmdletBinding()]
param(
  [string]$WslDistro = $(if ($env:DICEKEEPER_WSL_DISTRO) { $env:DICEKEEPER_WSL_DISTRO } else { 'Ubuntu-26.04' }),
  [string]$WslProjectPath = $(if ($env:DICEKEEPER_WSL_PROJECT_PATH) { $env:DICEKEEPER_WSL_PROJECT_PATH } else { '/home/tanja/Dicekeeper' }),
  [switch]$WaitOnly
)

$ErrorActionPreference = 'Stop'

function Test-HttpReady {
  param([Parameter(Mandatory)][string]$Uri)

  try {
    $response = Invoke-WebRequest -UseBasicParsing -Uri $Uri -TimeoutSec 3
    return $response.StatusCode -ge 200 -and $response.StatusCode -lt 400
  } catch {
    return $false
  }
}

function Wait-HttpReady {
  param(
    [Parameter(Mandatory)][string]$Uri,
    [int]$TimeoutSeconds = 120
  )

  $deadline = (Get-Date).AddSeconds($TimeoutSeconds)
  while ((Get-Date) -lt $deadline) {
    if (Test-HttpReady -Uri $Uri) { return }
    Start-Sleep -Seconds 2
  }

  throw "Dienst wurde nicht rechtzeitig erreichbar: $Uri"
}

function Ensure-DockerContainer {
  param([Parameter(Mandatory)][string]$Name)

  $exists = docker inspect $Name 2>$null
  if (-not $exists) {
    throw "Der erforderliche Container '$Name' fehlt. Bitte zuerst die lokale Abnahmeumgebung mit dem dokumentierten Keycloak-/PostgreSQL-Setup bereitstellen."
  }

  $running = docker inspect --format '{{.State.Running}}' $Name 2>$null
  if ($running -ne 'true') {
    Write-Host "Starte Container $Name ..."
    docker start $Name | Out-Null
  } else {
    Write-Host "Container $Name laeuft bereits."
  }
}

Write-Host 'Dicekeeper lokale Entwicklungsumgebung'
docker info | Out-Null

Ensure-DockerContainer -Name 'postgres'
Ensure-DockerContainer -Name 'dicekeeper-local-keycloak'

Wait-HttpReady -Uri 'http://localhost:8180/realms/dicekeeper/.well-known/openid-configuration'
Write-Host 'Keycloak bereit: http://localhost:8180'

if (-not $WaitOnly -and -not (Test-HttpReady -Uri 'http://localhost:8080/q/health')) {
  Write-Host 'Starte Quarkus Dev mit H2-Entwicklungsdatenbank, Frontend und SSE ...'
  $quarkusScriptPath = "$WslProjectPath/scripts/start-local-quarkus.sh"
  Start-Process -WindowStyle Hidden -FilePath 'wsl.exe' -ArgumentList @('-d', $WslDistro, '--', 'bash', $quarkusScriptPath) | Out-Null
}

Wait-HttpReady -Uri 'http://localhost:8080/q/health'
Wait-HttpReady -Uri 'http://localhost:8080/'
Write-Host 'Dicekeeper bereit: http://localhost:8080'
Write-Host 'Dashboard nach Login: http://localhost:8080/#/campaigns'
Write-Host 'Keycloak: http://localhost:8180'
Write-Host 'H2-Datenbank: target/dicekeeper-dev (Quarkus Dev-Profil)'
Write-Host 'SSE: im Quarkus-Backend enthalten; separater Dienst nicht erforderlich.'
