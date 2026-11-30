# Journal silencieux du moteur : hermes-ui.ps1 tourne SANS fenetre et sa
# sortie arrive ligne par ligne dans CE fichier (UTF-8 uniforme). C'est le
# « contenu habituel du cmd » que le splash (splash-tray.ps1) affiche et
# laisse copier. Lancé par Hermes-Web.exe (silencieux : aucune console) ou
# par start-detache.ps1 (débogage : fenêtre visible) — dans les deux cas le
# moteur est invisible et le journal est le même.
# Revue P1-P7 : plus AUCUN chemin en dur — le script vit DANS le dossier de
# l'application et s'adapte à son emplacement réel.
$Root = Split-Path -Parent (Split-Path -Parent $PSCommandPath)
$log = Join-Path $Root 'desktop\logs\lanceur-manuel.log'
New-Item -ItemType Directory -Force -Path (Split-Path -Parent $log) | Out-Null
$utf8 = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText($log, ("=== depart {0} ===`r`n" -f (Get-Date -Format 'HH:mm:ss')), $utf8)
Set-Location $Root

# Console NON CRÉÉE pour le moteur (CreateNoWindow) : lui et tous ses
# enfants naissent sans fenêtre — le silence complet du lancement.
$psi = New-Object System.Diagnostics.ProcessStartInfo
$psi.FileName = 'powershell.exe'
$psi.Arguments = ('-NoProfile -ExecutionPolicy Bypass -File "{0}" start' -f (Join-Path $Root 'desktop\hermes-ui.ps1'))
$psi.UseShellExecute = $false
$psi.CreateNoWindow = $true
$psi.RedirectStandardOutput = $true
$psi.RedirectStandardError = $true
$moteur = New-Object System.Diagnostics.Process
$moteur.StartInfo = $psi

# Les sorties arrivent sur des threads d'événements : file synchronisée,
# vidée par le fil principal vers le fichier (et l'écho, utile seulement
# à la fenêtre de débogage quand il y en a une).
$file = @{ lignes = New-Object System.Collections.ArrayList; verrou = New-Object object }
$surLigne = {
    $l = $Event.SourceEventArgs.Data
    if ($null -ne $l) {
        [System.Threading.Monitor]::Enter($Event.MessageData.verrou)
        try { [void]$Event.MessageData.lignes.Add([string]$l) } finally { [System.Threading.Monitor]::Exit($Event.MessageData.verrou) }
    }
}
$eOut = Register-ObjectEvent -InputObject $moteur -EventName OutputDataReceived -Action $surLigne -MessageData $file
$eErr = Register-ObjectEvent -InputObject $moteur -EventName ErrorDataReceived -Action $surLigne -MessageData $file

function Vide-File {
    $aPrendre = @()
    [System.Threading.Monitor]::Enter($file.verrou)
    try { $aPrendre = @($file.lignes.ToArray()); $file.lignes.Clear() } finally { [System.Threading.Monitor]::Exit($file.verrou) }
    foreach ($l in $aPrendre) {
        [System.IO.File]::AppendAllText($log, ($l + "`r`n"), $utf8)
        Write-Host $l
    }
}

[void]$moteur.Start()
$moteur.BeginOutputReadLine()
$moteur.BeginErrorReadLine()
try {
    while (-not $moteur.HasExited) { Vide-File; Start-Sleep -Milliseconds 200 }
    $moteur.WaitForExit()          # laisse les lecteurs asynchrones se vider
    Start-Sleep -Milliseconds 400
    Vide-File
    [System.IO.File]::AppendAllText($log, ("=== fin code {0} ===`r`n" -f $moteur.ExitCode), $utf8)
    Write-Host ("=== fin code {0} ===" -f $moteur.ExitCode)
} catch {
    [System.IO.File]::AppendAllText($log, ("=== EXCEPTION : {0} ===`r`n" -f $_), $utf8)
    Write-Host ("=== EXCEPTION : {0} ===" -f $_)
} finally {
    Unregister-Event -SourceIdentifier $eOut.Name -ErrorAction SilentlyContinue
    Unregister-Event -SourceIdentifier $eErr.Name -ErrorAction SilentlyContinue
}
