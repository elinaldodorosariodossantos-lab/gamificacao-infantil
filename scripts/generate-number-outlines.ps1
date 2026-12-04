# Generates only numeric outlines from the project's existing OFL font.
Add-Type -AssemblyName System.Drawing
$numberFonts = New-Object System.Drawing.Text.PrivateFontCollection
$numberFonts.AddFontFile((Resolve-Path 'dist/assets/fonts/baloo2-variable.ttf').Path)
$numberFamily = $numberFonts.Families | Where-Object Name -eq 'Baloo 2 ExtraBold' | Select-Object -First 1
if (-not $numberFamily) { throw 'Baloo 2 ExtraBold not available.' }
$numberOutlines = [ordered]@{}
try {
  foreach ($numberValue in 1..10) {
    $numberPath = New-Object System.Drawing.Drawing2D.GraphicsPath
    try {
      $numberPath.AddString([string]$numberValue, $numberFamily, [int][System.Drawing.FontStyle]::Regular, 100, (New-Object System.Drawing.PointF(0,0)), [System.Drawing.StringFormat]::GenericTypographic)
      $numberPoints = $numberPath.PathPoints
      $numberTypes = $numberPath.PathTypes
      $numberCommands = New-Object 'System.Collections.Generic.List[object]'
      $numberIndex = 0
      while ($numberIndex -lt $numberPoints.Length) {
        $numberType = $numberTypes[$numberIndex] -band 7
        if ($numberType -eq 3) {
          $numberCommands.Add([double[]]@(3,[math]::Round($numberPoints[$numberIndex].X,3),[math]::Round($numberPoints[$numberIndex].Y,3),[math]::Round($numberPoints[$numberIndex+1].X,3),[math]::Round($numberPoints[$numberIndex+1].Y,3),[math]::Round($numberPoints[$numberIndex+2].X,3),[math]::Round($numberPoints[$numberIndex+2].Y,3)))
          $numberIndex += 2
        } else {
          $numberCommands.Add([double[]]@($numberType,[math]::Round($numberPoints[$numberIndex].X,3),[math]::Round($numberPoints[$numberIndex].Y,3)))
        }
        if (($numberTypes[$numberIndex] -band 128) -ne 0) { $numberCommands.Add([double[]]@(4)) }
        $numberIndex++
      }
      $numberOutlines[[string]$numberValue] = $numberCommands.ToArray()
    } finally { $numberPath.Dispose() }
  }
  # Optical correction: explicit counters keep 8 readable after extrusion.
  $eightCommands = New-Object 'System.Collections.Generic.List[object]'
  foreach ($eightCommand in (ConvertFrom-Json -InputObject '[[0,30,0],[3,48,0,57,8,57,21],[3,57,30,52,35,47,39],[3,55,43,60,49,60,60],[3,60,74,49,82,30,82],[3,11,82,0,74,0,60],[3,0,49,5,43,13,39],[3,8,35,3,30,3,21],[3,3,8,12,0,30,0],[4],[0,39,22],[3,39,16.477,34.971,12,30,12],[3,25.029,12,21,16.477,21,22],[3,21,27.523,25.029,32,30,32],[3,34.971,32,39,27.523,39,22],[4],[0,41,60],[3,41,53.925,36.075,49,30,49],[3,23.925,49,19,53.925,19,60],[3,19,66.075,23.925,71,30,71],[3,36.075,71,41,66.075,41,60],[4]]')) { $eightCommands.Add([double[]]$eightCommand) }
  $numberOutlines['8'] = $eightCommands.ToArray()
  $numberJson = ConvertTo-Json -InputObject $numberOutlines -Depth 8 -Compress
  $numberSource = "// Numeric art derived from Baloo 2 ExtraBold. License: dist/assets/licenses/baloo2-OFL.txt.`n// Regenerate: powershell -File scripts/generate-number-outlines.ps1`nexport const digitOutlines:Readonly<Record<number,readonly (readonly number[])[]>> = $numberJson;`n"
  [System.IO.File]::WriteAllText((Join-Path (Get-Location) 'src/games/corrida-numeros/three/digit-outlines.ts'),$numberSource,(New-Object System.Text.UTF8Encoding($false)))
} finally { $numberFonts.Dispose() }

