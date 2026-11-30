# Splash + pastille du lanceur silencieux — FEUILLE séparée (rien dans
# hermes-ui.ps1). Lit le journal du moteur (desktop\logs\lanceur-manuel.log,
# UTF-8 écrit par diag-lanceur.ps1) et le manifeste de santé
# (desktop\runtime\sante.json).
#
# Barre honnête : elle avance par étape TERMINÉE (poids fixes) et reste
# animée pendant une étape en cours — jamais de pourcentage inventé.
# Tiroir « Journal » : le contenu habituel du cmd, masqué par défaut,
# copiable en un clic (et « Ouvrir les journaux » pour le dossier).
# Succès → la fenêtre s'efface et laisse une pastille près de l'horloge
# (clic = onglet au premier plan, menu = Ouvrir / Copier le journal /
# Journaux / Arrêter). Échec → bannière rouge, tiroir ouvert, la fenêtre
# reste : elle remplace le « pause » de l'ancienne fenêtre cmd.
# Fermer la fenêtre n'arrête JAMAIS le démarrage : le moteur vit dans son
# propre processus caché, la pastille prend le relais.
param([string]$Journal = '')

$ErrorActionPreference = 'Stop'
$script:Root      = Split-Path -Parent (Split-Path -Parent $PSCommandPath)
$script:LogPath   = if ($Journal) { $Journal } else { Join-Path $script:Root 'desktop\logs\lanceur-manuel.log' }
$script:SantePath = Join-Path $script:Root 'desktop\runtime\sante.json'
$script:LogsDir   = Join-Path $script:Root 'desktop\logs'
$script:IconPath  = Join-Path $script:Root 'desktop\hermes.ico'
$script:Moteur    = Join-Path $script:Root 'desktop\hermes-ui.ps1'

Add-Type -AssemblyName PresentationFramework
Add-Type -AssemblyName PresentationCore
Add-Type -AssemblyName WindowsBase
Add-Type -AssemblyName System.Xaml
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing

# Un seul splash à la fois. Le mutex sert aussi à Hermes-Web.exe : s'il
# existe déjà, un second double-clic ne relance PAS une seconde pile, il
# se contente du chemin « déjà démarrée » (focus de l'onglet).
$script:MuxNom = 'Local\HermesWeb-Splash'
$script:mux = $null
$script:MuxCree = $false
try { $script:mux = New-Object System.Threading.Mutex($true, $script:MuxNom, [ref]$script:MuxCree) } catch { Write-Error $_; exit 1 }
if (-not $script:MuxCree) {
    $aMoi = $false
    try { $aMoi = $script:mux.WaitOne(0) } catch { $aMoi = $true }   # mutex abandonné = l'autre splash est mort
    if (-not $aMoi) { exit 0 }
}

# ── Les 9 étapes, dans l'ordre réel du moteur ────────────────────────────
$script:Etapes = @(
    @{ nom = 'Vérifier la pile'                        ; poids = 2  }
    @{ nom = 'Nettoyer les restes'                     ; poids = 2  }
    @{ nom = 'Jeton de service'                        ; poids = 1  }
    @{ nom = 'Mise à jour + outils + dépendances'      ; poids = 14 }
    @{ nom = "Build de l'interface"                    ; poids = 25 }
    @{ nom = "Prérequis + maison de l'agent"           ; poids = 4  }
    @{ nom = "Installation de l'agent"                 ; poids = 10 }
    @{ nom = 'Démarrage des composants'                ; poids = 14 }
    @{ nom = "Branchement de l'agent + onglet"         ; poids = 8  }
)
# Ancre = ligne du journal qui prouve que l'étape i est EN COURS ; toutes
# celles d'avant deviennent terminées. Index = 0-based dans $script:Etapes.
$script:Ancres = @(
    @{ i = 1; re = "Verrou d'une session precedente|REPRISE EN MAIN" }
    @{ i = 3; re = 'verification des mises a jour sur GitHub|telechargement de|extraction de|installation des dependances|archive .* deja presente' }
    @{ i = 4; re = 'construite sur la revision|build de production|build production' }
    @{ i = 5; re = "maison de l'agent|environnement assaini|\.env absent ou vide|[✓✗]" }
    @{ i = 6; re = "hermes-agent existe sans installation|pas d'agent dans le dossier|copie fraiche installee|environnement python|code de l'agent a changé|réinstallation forcée|PROUVÉES|certification de l'agent|agent : installé mais aucun python|agent : pas encore installé" }
    @{ i = 7; re = 'Demarrage Hermes Web|relance des services|demarrage du mini-service|demarrage de l''interface|demarrage de la passerelle|passerelle deja active' }
    @{ i = 8; re = "demarrage de l'agent \(moteur local\)|agent : notre passerelle deja en marche|agent : le port" }
)
$script:RE_Pret    = 'Hermes Web est pret'
$script:RE_DejaLa  = 'Pile deja demarree'
$script:RE_Echec   = '=== fin code (?!0 )|=== EXCEPTION|ERREUR : '
$script:RE_Relance = 'relance automatique avec la nouvelle version'

$script:Etat    = 'demarrage'     # demarrage | pret | dejala | echec
$script:Etape   = 0
$script:Fait    = @($false) * $script:Etapes.Count
$script:Pulse   = $true
$script:Points  = ''
$script:Compte  = 0               # compteur générique (déjà-prête, prêt)
$script:EnFade  = $false
$script:Tray    = $null
$script:Arret   = $null
$script:Libelle = ''              # message transitoire (relance du moteur…)
$script:BtnCopierCompte = 0
$script:BtnCopierTique  = $false
$script:T0      = Get-Date
$script:Decalage = [long]0
$script:Lignes  = New-Object System.Collections.ArrayList

# Palette — charbon chaud / terracotta (les valeurs sombres de globals.css)
$script:C_Fond   = '#282523'; $script:C_Bord  = '#3B3733'; $script:C_Texte  = '#EAE7E3'
$script:C_Attenu = '#9B958E'; $script:C_Orange = '#E88C5A'; $script:C_Rouge = '#F28B82'
$script:C_Vide   = '#6E6862'

# ── Fenêtre ──────────────────────────────────────────────────────────────
[xml]$xamlDoc = @"
<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
        Title="Hermes Web" Width="452" SizeToContent="Height"
        WindowStyle="None" AllowsTransparency="True" Background="Transparent"
        ShowInTaskbar="False" Topmost="True" WindowStartupLocation="CenterScreen"
        ResizeMode="NoResize" UseLayoutRounding="True">
  <Border CornerRadius="10" Background="$script:C_Fond" BorderBrush="$script:C_Bord" BorderThickness="1" Padding="16,12,16,14">
    <StackPanel>
      <StackPanel.Resources>
        <Style TargetType="Button">
          <Setter Property="Background" Value="#33302D"/>
          <Setter Property="Foreground" Value="$script:C_Texte"/>
          <Setter Property="BorderBrush" Value="$script:C_Bord"/>
          <Setter Property="FontSize" Value="12"/>
          <Setter Property="Padding" Value="10,5"/>
          <Setter Property="Cursor" Value="Hand"/>
        </Style>
      </StackPanel.Resources>
      <Grid Margin="0,0,0,10">
        <Grid.ColumnDefinitions>
          <ColumnDefinition Width="Auto"/><ColumnDefinition Width="*"/><ColumnDefinition Width="Auto"/>
        </Grid.ColumnDefinitions>
        <Ellipse Width="10" Height="10" Fill="$script:C_Orange" VerticalAlignment="Center" Margin="0,1,9,0"/>
        <StackPanel Grid.Column="1" VerticalAlignment="Center">
          <TextBlock Text="Hermes Web" FontSize="15" FontWeight="SemiBold" Foreground="$script:C_Texte"/>
          <TextBlock Text="Web · Nous Research" FontSize="11" Foreground="$script:C_Attenu" Margin="0,1,0,0"/>
        </StackPanel>
        <Button x:Name="BtnFermer" Grid.Column="2" Content="✕" Width="28" Height="24" Padding="0"
                BorderThickness="0" Background="Transparent" Foreground="$script:C_Attenu"
                ToolTip="Masquer — le démarrage continue, la pastille prend le relais"/>
      </Grid>
      <TextBlock x:Name="LblEtape" Text="Vérifier la pile…" FontSize="12" Foreground="#B5AFA8" Margin="2,0,0,8"/>
      <StackPanel x:Name="EtapesHost" Margin="2,0,0,10"/>
      <ProgressBar x:Name="Barre" Height="4" Minimum="0" Maximum="80" Value="0"
                   Foreground="$script:C_Orange" Background="$script:C_Bord" BorderThickness="0" Margin="2,0,2,10"/>
      <TextBlock x:Name="Banniere" FontSize="12" Foreground="$script:C_Rouge" Background="#3A2624"
                 Padding="8,6" Margin="2,0,2,8" Visibility="Collapsed" TextWrapping="Wrap"/>
      <Expander x:Name="Tiroir" Header="Journal" Foreground="$script:C_Attenu" IsExpanded="False" Margin="2,0,2,10">
        <TextBox x:Name="TxtJournal" Height="170" IsReadOnly="True" Background="#1E1B19" Foreground="#C9C4BD"
                 FontFamily="Consolas" FontSize="11" BorderBrush="$script:C_Bord" BorderThickness="1"
                 VerticalScrollBarVisibility="Auto" HorizontalScrollBarVisibility="Auto"
                 TextWrapping="NoWrap" AcceptsReturn="True"/>
      </Expander>
      <StackPanel Orientation="Horizontal" HorizontalAlignment="Right">
        <Button x:Name="BtnCopier" Content="Copier le journal"/>
        <Button x:Name="BtnJournaux" Content="Ouvrir les journaux" Margin="8,0,0,0"/>
      </StackPanel>
    </StackPanel>
  </Border>
</Window>
"@

$reader = New-Object System.IO.StringReader($xamlDoc.OuterXml)
$xmlRdr = [System.Xml.XmlReader]::Create($reader)
$script:fen = [Windows.Markup.XamlReader]::Load($xmlRdr)
$xmlRdr.Close(); $reader.Dispose()
foreach ($n in 'BtnFermer','LblEtape','EtapesHost','Barre','Banniere','Tiroir','TxtJournal','BtnCopier','BtnJournaux') {
    Set-Variable -Name $n -Value $script:fen.FindName($n) -Scope Script
}

# Lignes d'étapes (glyphe + nom), construites en code : état par couleur.
$script:Rangees = @()
foreach ($e in $script:Etapes) {
    $g = New-Object System.Windows.Controls.TextBlock
    $g.Text = [string][char]0x25CB; $g.FontSize = 13; $g.Width = 20
    $g.Foreground = (New-Object System.Windows.Media.BrushConverter).ConvertFromString($script:C_Vide)
    $g.VerticalAlignment = 'Center'
    $t = New-Object System.Windows.Controls.TextBlock
    $t.Text = $e.nom; $t.FontSize = 13
    $t.Foreground = (New-Object System.Windows.Media.BrushConverter).ConvertFromString($script:C_Vide)
    $t.VerticalAlignment = 'Center'
    $r = New-Object System.Windows.Controls.StackPanel
    $r.Orientation = 'Horizontal'; $r.Margin = '0,2,0,2'
    [void]$r.Children.Add($g); [void]$r.Children.Add($t)
    [void]$script:EtapesHost.Children.Add($r)
    $script:Rangees += @{ glyphe = $g; nom = $t }
}

function Couleur([string]$hex) { (New-Object System.Windows.Media.BrushConverter).ConvertFromString($hex) }

function Montre-Etapes {
    $somme = 0
    for ($k = 0; $k -lt $script:Etapes.Count; $k++) {
        $r = $script:Rangees[$k]
        if ($script:Fait[$k]) {
            $r.glyphe.Text = [string][char]0x2713
            $r.glyphe.Foreground = Couleur $script:C_Orange
            $r.nom.Foreground = Couleur '#C9C4BD'
            $somme += $script:Etapes[$k].poids
        } elseif ($k -eq $script:Etape -and $script:Etat -ne 'echec') {
            $r.glyphe.Text = [string][char]0x25CF
            $r.glyphe.Foreground = Couleur $script:C_Orange
            $r.glyphe.Opacity = $(if ($script:Pulse) { 1.0 } else { 0.35 })
            $r.nom.Foreground = Couleur $script:C_Texte
            $r.nom.FontWeight = 'SemiBold'
        } else {
            if ($script:Etat -eq 'echec' -and $k -eq $script:Etape) {
                $r.glyphe.Text = [string][char]0x2717
                $r.glyphe.Foreground = Couleur $script:C_Rouge
            } else {
                $r.glyphe.Text = [string][char]0x25CB
                $r.glyphe.Foreground = Couleur $script:C_Vide
            }
            $r.glyphe.Opacity = 1.0
            $r.nom.Foreground = Couleur $script:C_Vide
            $r.nom.FontWeight = 'Normal'
        }
    }
    $script:Barre.Value = $somme
    if ($script:Etat -eq 'echec') {
        $script:LblEtape.Text = 'Démarrage interrompu.'
    } elseif ($script:Libelle) {
        $script:LblEtape.Text = ($script:Libelle + $script:Points)
    } elseif ($script:Etape -ge 0 -and $script:Etape -lt $script:Etapes.Count) {
        $script:LblEtape.Text = ($script:Etapes[$script:Etape].nom + '…' + $script:Points)
    }
}

function Avance([int]$i) {
    if ($i -le $script:Etape) { return }
    for ($k = 0; $k -lt $i; $k++) { $script:Fait[$k] = $true }
    $script:Etape = $i
    $script:Libelle = ''
}

function Succes([string]$libelle) {
    if ($script:Etat -ne 'demarrage') { return }
    $script:Etat = 'pret'
    $script:Compte = 0
    for ($k = 0; $k -lt $script:Etapes.Count; $k++) { $script:Fait[$k] = $true }
    $script:Etape = -1
    $script:Libelle = $libelle
    $script:LblEtape.Text = $libelle
    Montre-Etapes
}

function Echec([string]$cause) {
    if ($script:Etat -ne 'demarrage') { return }
    $script:Etat = 'echec'
    if ($script:Etape -ge 0) {
        $script:Rangees[$script:Etape].glyphe.Text = [string][char]0x2717
        $script:Rangees[$script:Etape].glyphe.Foreground = Couleur $script:C_Rouge
    }
    $script:Banniere.Text = ("Le démarrage a échoué ({0}). Le détail est dans le journal ci-dessous — copiez-le si vous devez le transmettre." -f $cause)
    $script:Banniere.Visibility = 'Visible'
    $script:Tiroir.IsExpanded = $true
    Montre-Etapes
    Pose-Pastille 'Hermes Web — échec du démarrage'
}

function Fade-Et-Cache {
    if ($script:EnFade) { return }
    $script:EnFade = $true
    $anim = New-Object System.Windows.Media.Animation.DoubleAnimation(1.0, 0.0, (New-Object System.Windows.Duration([TimeSpan]::FromMilliseconds(600))))
    $anim.Add_Completed({ $script:fen.Hide(); Pose-Pastille 'Hermes Web — prêt' })
    $script:fen.BeginAnimation([System.Windows.UIElement]::OpacityProperty, $anim)
}

function Lit-NouvellesLignes {
    $sortie = @()
    if (-not (Test-Path -LiteralPath $script:LogPath)) { return $sortie }
    $fs = $null
    try {
        $fs = [System.IO.File]::Open($script:LogPath, [System.IO.FileMode]::Open, [System.IO.FileAccess]::Read, [System.IO.FileShare]::ReadWrite)
        $fin = $fs.Length
        if ($fin -lt $script:Decalage) { $script:Decalage = [long]0 }   # journal repris à zéro (nouveau départ)
        if ($fin -gt $script:Decalage) {
            [void]$fs.Seek($script:Decalage, [System.IO.SeekOrigin]::Begin)
            $sr = New-Object System.IO.StreamReader($fs, (New-Object System.Text.UTF8Encoding($false)), $false, 4096)
            $tout = $sr.ReadToEnd()
            $debut = $script:Decalage
            if (-not $tout.EndsWith("`n")) {                 # ligne incomplète : on la laissera au prochain tour
                $pos = $tout.LastIndexOf("`n")
                if ($pos -ge 0) { $tout = $tout.Substring(0, $pos + 1) } else { $tout = '' }
            }
            if ($tout.Length -gt 0) {
                $script:Decalage = $debut + [System.Text.Encoding]::UTF8.GetByteCount($tout)
                $sortie = @($tout -split "`r?`n" | Where-Object { $_.Length -gt 0 })
            }
        }
    } catch { } finally { if ($fs) { $fs.Dispose() } }
    return $sortie
}

function Traite-Ligne([string]$l) {
    [void]$script:Lignes.Add($l)
    while ($script:Lignes.Count -gt 400) { $script:Lignes.RemoveAt(0) }
    $script:TxtJournal.Text = ($script:Lignes -join "`r`n")
    $script:TxtJournal.ScrollToEnd()

    if ($l -match $script:RE_DejaLa) { Succes 'Hermes est déjà prêt — onglet au premier plan'; return }
    if ($l -match $script:RE_Echec)  { Echec $l; return }
    if ($l -match $script:RE_Pret)   { Succes "Prêt — ouverture de l'onglet"; return }
    if ($l -match $script:RE_Relance) { $script:Libelle = 'nouvelle version du lanceur — reprise du démarrage'; return }
    $plusHaute = -1
    foreach ($ancre in $script:Ancres) { if ($l -match $ancre.re -and $ancre.i -gt $plusHaute) { $plusHaute = $ancre.i } }
    if ($plusHaute -ge 0) { Avance $plusHaute }
}

function Lit-Sante {
    if ($script:Etat -ne 'demarrage') { return }
    if (-not (Test-Path -LiteralPath $script:SantePath)) { return }
    try {
        $s = Get-Content -LiteralPath $script:SantePath -Raw | ConvertFrom-Json
        # Santé d'UN PRÉCÉDENT boot = piège : on n'accepte qu'un horodatage
        # plus récent que le début de CE démarrage.
        $quand = [datetime]::Parse($s.horodatage, [System.Globalization.CultureInfo]::InvariantCulture)
        if ($quand -lt $script:T0.AddSeconds(-5)) { return }
        if ($s.pret -eq 'pret')  { Succes "Prêt — ouverture de l'onglet" }
        elseif ($s.pret -eq 'echec') { Echec $s.cause }
    } catch { }
}

function Demarre-Cache([string]$argsMoteur) {
    $p = New-Object System.Diagnostics.ProcessStartInfo
    $p.FileName = 'powershell.exe'
    $p.Arguments = ('-NoProfile -ExecutionPolicy Bypass -File "{0}" {1}' -f $script:Moteur, $argsMoteur)
    $p.UseShellExecute = $false
    $p.CreateNoWindow = $true
    return [System.Diagnostics.Process]::Start($p)
}

function Ouvrir-Hermes { [void](Demarre-Cache 'start') }   # « déjà démarrée » → focus de l'onglet

function Pose-Pastille([string]$texte) {
    if ($script:Tray) { $script:Tray.Text = $texte; return }
    $tray = New-Object System.Windows.Forms.NotifyIcon
    try { $tray.Icon = New-Object System.Drawing.Icon($script:IconPath) } catch { $tray.Icon = [System.Drawing.SystemIcons]::Application }
    $tray.Text = $texte
    $tray.Visible = $true

    $menu = New-Object System.Windows.Forms.ContextMenuStrip
    $iOuvrir  = $menu.Items.Add('Ouvrir Hermes Web')
    $iCopier  = $menu.Items.Add('Copier le journal')
    $iJournaux= $menu.Items.Add('Ouvrir le dossier des journaux')
    [void]$menu.Items.Add('-')
    $iArreter = $menu.Items.Add('Arrêter Hermes Web')
    $iOuvrir.add_Click({ Ouvrir-Hermes })
    $iCopier.add_Click({ Copier-Journal })
    $iJournaux.add_Click({ Start-Process explorer.exe $script:LogsDir })
    $iArreter.add_Click({ Arreter-Hermes })
    $tray.ContextMenuStrip = $menu
    $tray.add_MouseClick({ if ($_.Button -eq [System.Windows.Forms.MouseButtons]::Left) { Ouvrir-Hermes } })
    $script:Tray = $tray
}

function Copier-Journal {
    try {
        [System.Windows.Forms.Clipboard]::SetText(($script:Lignes -join "`r`n"))
        $script:BtnCopier.Content = 'Copié ✓'
        $script:Compte = 0
        $script:BtnCopierTique = $true
    } catch { }
}

function Arreter-Hermes {
    if ($script:Arret) { return }
    $script:Arret = Demarre-Cache 'stop'
    if ($script:Tray) { $script:Tray.Text = 'Hermes Web — arrêt en cours…' }
    $script:LblEtape.Text = 'Arrêt en cours…'
}

# ── Gestes ───────────────────────────────────────────────────────────────
$script:fen.Add_MouseLeftButtonDown({ try { $script:fen.DragMove() } catch { } })
$script:BtnFermer.Add_Click({ $script:fen.Hide(); Pose-Pastille 'Hermes Web — démarrage en cours' })
$script:BtnCopier.Add_Click({ Copier-Journal })
$script:BtnJournaux.Add_Click({ Start-Process explorer.exe $script:LogsDir })

# ── Horloge unique : lecture du journal, santé, animations, arrêt ────────
$script:horloge = New-Object System.Windows.Threading.DispatcherTimer
$script:horloge.Interval = [TimeSpan]::FromMilliseconds(400)
$script:horloge.Add_Tick({
    $script:Pulse = -not $script:Pulse
    $script:Points = @('', '.', '..', '…')[$script:Compte % 4]

    foreach ($l in (Lit-NouvellesLignes)) { Traite-Ligne $l }
    Lit-Sante

    if ($script:Etat -eq 'pret' -and -not $script:EnFade) {
        $script:Compte++
        if ($script:Compte -ge 3) { Fade-Et-Cache }
    }
    if ($script:BtnCopierTique) {
        $script:BtnCopierCompte++
        if ($script:BtnCopierCompte -ge 4) {
            $script:BtnCopier.Content = 'Copier le journal'
            $script:BtnCopierTique = $false
            $script:BtnCopierCompte = 0
        }
    }
    if ($script:Arret -and $script:Arret.HasExited) {
        # Le stop arrete les composants ; un superviseur peut rester en cycle
        # de relances ~60 s (piege connu du skill). Balayage des superviseurs
        # DE CE dossier : taskkill /T emporte l'ARBRE — Stop-Process seul ne
        # suffit pas (preuve en seance : les enfants ne partagent pas le Job
        # Object du superviseur, les ports restent ouverts).
        try {
            $racine = [regex]::Escape($script:Root)
            Get-CimInstance Win32_Process -Filter "Name = 'powershell.exe'" |
                Where-Object { $_.CommandLine -match 'hermes-ui\.ps1' -and $_.CommandLine -match $racine } |
                ForEach-Object { try { $null = cmd /c ("taskkill /PID {0} /T /F" -f $_.ProcessId) } catch { } }
        } catch { }
        $script:Arret = $null
        if ($script:Tray) { $script:Tray.Visible = $false; $script:Tray.Dispose(); $script:Tray = $null }
        try { $script:fen.Close() } catch { }
        $script:horloge.Stop()
        [System.Windows.Threading.Dispatcher]::InvokeShutdown()
        return
    }
    if ($script:fen.IsVisible) { Montre-Etapes }
})

[void]$script:fen.Show()
Montre-Etapes
$script:horloge.Start()
[System.Windows.Threading.Dispatcher]::Run()

# Retour de la pompe (arrêt demandé) : nettoyage final.
try { if ($script:Tray) { $script:Tray.Visible = $false; $script:Tray.Dispose() } } catch { }
try { $script:mux.ReleaseMutex() } catch { }
$script:mux.Dispose()
