# Abre o mundo do vale no Luanti, passa pelas vistas de vistas.txt e salva uma
# captura de cada uma. Não precisa de ninguém andando pelo mapa.
#   .\capturar.ps1                 usa vistas.txt e salva em notas\quadros\luanti
#   .\capturar.ps1 -Recriar        gera o mundo do zero antes
#   .\capturar.ps1 -Vistas outro.txt -Saida C:\pasta
#   .\capturar.ps1 -Ajustes 'enable_dynamic_shadows = false'   troca linhas do cliente
#
# A foto é a cópia da própria janela do jogo (PrintWindow): não depende de foco e
# não fotografa o resto da tela.
param(
    [switch]$Recriar,
    [string]$Vistas = (Join-Path $PSScriptRoot 'vistas.txt'),
    [string]$Saida = (Join-Path (Split-Path -Parent (Split-Path -Parent $PSScriptRoot)) 'notas\quadros\luanti'),
    [string]$Luanti = "$env:LOCALAPPDATA\Programs\Luanti",
    [int]$LimiteSegundos = 900,
    # linhas trocadas na configuração do cliente, como 'enable_dynamic_shadows = false'
    [string[]]$Ajustes = @(),
    # pasta do mundo em worlds\ (use uma cópia quando o professor estiver jogando)
    [string]$Mundo = 'vale-paisagens',
    [string]$Mod = 'vale_paisagem'
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing @"
using System; using System.Runtime.InteropServices; using System.Drawing;
public static class Janela {
  [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
  [DllImport("user32.dll")] static extern bool GetClientRect(IntPtr h, out RECT r);
  [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h, out RECT r);
  [DllImport("user32.dll")] static extern bool ClientToScreen(IntPtr h, ref POINT p);
  [DllImport("user32.dll")] static extern bool PrintWindow(IntPtr h, IntPtr hdc, uint flags);
  [DllImport("user32.dll")] static extern bool SetWindowPos(IntPtr h, IntPtr depois, int x, int y, int l, int a, uint f);
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  // manda a janela para trás de todas e para fora da tela, sem ativá-la nem mudar o tamanho
  public static void Esconder(IntPtr h) { SetWindowPos(h, new IntPtr(1), -6000, 0, 0, 0, 0x0001 | 0x0010); }
  struct RECT { public int Left, Top, Right, Bottom; }
  struct POINT { public int X, Y; }
  public static Bitmap Capturar(IntPtr h) {
    RECT w; GetWindowRect(h, out w);
    var tudo = new Bitmap(w.Right - w.Left, w.Bottom - w.Top);
    using (var g = Graphics.FromImage(tudo)) { IntPtr dc = g.GetHdc(); PrintWindow(h, dc, 2); g.ReleaseHdc(dc); }
    RECT c; GetClientRect(h, out c); POINT p = new POINT(); ClientToScreen(h, ref p);
    var area = new Rectangle(p.X - w.Left, p.Y - w.Top, c.Right - c.Left, c.Bottom - c.Top);
    var so = tudo.Clone(area, tudo.PixelFormat); tudo.Dispose(); return so;
  }
  // Com a escala de tela do Windows, a cópia pode vir com o quadro do jogo no meio
  // e uma moldura de cor única em volta: recorta só o quadro.
  public static Bitmap Recortar(Bitmap b) {
    int c0 = b.GetPixel(1, 1).ToArgb();
    int my = b.Height / 2, mx = b.Width / 2;
    int x1 = 0; while (x1 < mx && b.GetPixel(x1, my).ToArgb() == c0) x1++;
    int x2 = b.Width - 1; while (x2 > mx && b.GetPixel(x2, my).ToArgb() == c0) x2--;
    int y1 = 0; while (y1 < my && b.GetPixel(mx, y1).ToArgb() == c0) y1++;
    int y2 = b.Height - 1; while (y2 > my && b.GetPixel(mx, y2).ToArgb() == c0) y2--;
    if (x1 == 0 && y1 == 0 && x2 == b.Width - 1 && y2 == b.Height - 1) return b;
    var r = b.Clone(new Rectangle(x1, y1, x2 - x1 + 1, y2 - y1 + 1), b.PixelFormat);
    b.Dispose(); return r;
  }
  static int Lum(Bitmap b, int x, int y) { var c = b.GetPixel(x, y); return c.R + c.G + c.B; }
  // Procura o quadro interno de uma cópia composta (quadro novo sobre a imagem antiga):
  // uma coluna à esquerda onde a imagem "quebra" de cima a baixo. Devolve a coluna, ou -1.
  public static int QuebraVertical(Bitmap b) {
    int y1 = b.Height / 4, y2 = 3 * b.Height / 4;
    double melhor = 0, soma = 0; int xm = -1, n = 0;
    for (int x = 2; x < b.Width / 4; x++) {
      double d = 0;
      for (int y = y1; y < y2; y += 2) d += Math.Abs(Lum(b, x, y) - Lum(b, x - 1, y));
      d /= (y2 - y1) / 2; soma += d; n++;
      if (d > melhor) { melhor = d; xm = x; }
    }
    double media = soma / n;
    return (melhor > 40 && melhor > 4 * media) ? xm : -1;
  }
}
"@
[Janela]::SetProcessDPIAware() | Out-Null

& (Join-Path $PSScriptRoot 'preparar-mundo.ps1') -Recriar:$Recriar -Luanti $Luanti -Mundo $Mundo -Mod $Mod | Out-Null
$mundo = Join-Path $Luanti "worlds\$Mundo"
New-Item -ItemType Directory -Force $Saida | Out-Null

$conf = Join-Path $env:TEMP 'vale-captura.conf'
$linhas = Get-Content (Join-Path $PSScriptRoot 'captura-cliente.conf')
foreach ($aj in $Ajustes) {
    $chave = ($aj -split '=')[0].Trim()
    $linhas = @($linhas | Where-Object { ($_ -split '=')[0].Trim() -ne $chave }) + $aj
}
$linhas | Set-Content -Encoding ascii $conf
# largura da janela pedida: a foto só vale quando chega a ela
$largura = 1600
foreach ($l in $linhas) { if ($l -match '^\s*screen_w\s*=\s*(\d+)') { $largura = [int]$Matches[1] } }
Copy-Item $Vistas (Join-Path $mundo 'captura_pedido.txt')
foreach ($f in 'captura_pronta.txt','captura_feita.txt','captura_fim.txt') {
    Remove-Item (Join-Path $mundo $f) -ErrorAction SilentlyContinue
}

$exe = Join-Path $Luanti 'bin\luanti.exe'
# O jogo abre sem pegar o foco e fora da tela: quem usa o computador não é interrompido
$env:SDL_WINDOW_NO_ACTIVATION_WHEN_SHOWN = '1'
$emUso = [Janela]::GetForegroundWindow()
$proc = Start-Process -FilePath $exe -PassThru -ArgumentList @(
    '--config', "`"$conf`"", '--go', '--world', "`"$mundo`"", '--name', 'professor', '--password', '""')
$inicio = Get-Date
$focos = 0
while (-not $proc.HasExited -and ((Get-Date) - $inicio).TotalSeconds -lt 12) {
    $proc.Refresh()
    $jan = $proc.MainWindowHandle
    if ($jan -ne [IntPtr]::Zero) {
        [Janela]::Esconder($jan)
        if ([Janela]::GetForegroundWindow() -eq $jan) { $focos++; [Janela]::SetForegroundWindow($emUso) | Out-Null }
    }
    Start-Sleep -Milliseconds 25
}
Write-Output "vezes em que o jogo pegou o foco ao abrir: $focos"
$feitas = @()
try {
    while ($true) {
        Start-Sleep -Milliseconds 500
        if ($proc.HasExited) { throw 'O Luanti fechou antes de terminar as capturas.' }
        if (((Get-Date) - $inicio).TotalSeconds -gt $LimiteSegundos) { throw 'Tempo esgotado.' }
        if (Test-Path (Join-Path $mundo 'captura_fim.txt')) { break }
        $pronta = Join-Path $mundo 'captura_pronta.txt'
        if (-not (Test-Path $pronta)) { continue }
        $nome = (Get-Content $pronta -Raw).Trim()
        if (-not $nome) { continue }
        $proc.Refresh()
        if ([Janela]::GetForegroundWindow() -eq $proc.MainWindowHandle) { Write-Output 'AVISO: o jogo está com o foco' }
        $destino = Join-Path $Saida "$nome.png"
        # repete a cópia até vir um quadro só (sem moldura nem imagem antiga em volta)
        $bmp = $null
        for ($t = 1; $t -le 20; $t++) {
            if ($bmp) { $bmp.Dispose() }
            $bmp = [Janela]::Recortar([Janela]::Capturar($proc.MainWindowHandle))
            if ($bmp.Width -ge $largura -and [Janela]::QuebraVertical($bmp) -lt 0) { break }
            Start-Sleep -Milliseconds 700
        }
        if ($t -gt 20) { Write-Output "  AVISO: $nome pode ter saído com moldura" }
        $bmp.Save($destino, [System.Drawing.Imaging.ImageFormat]::Png)
        Write-Output "  $($bmp.Width) x $($bmp.Height)"
        $bmp.Dispose()
        $feitas += $destino
        Write-Output "captura: $destino"
        Remove-Item $pronta -ErrorAction SilentlyContinue
        Set-Content -Encoding ascii (Join-Path $mundo 'captura_feita.txt') 'ok'
    }
} finally {
    # o mod pede o desligamento ao terminar; espera o mapa ser gravado
    if (-not $proc.HasExited) { $proc.WaitForExit(15000) | Out-Null }
    if (-not $proc.HasExited) { Stop-Process -Id $proc.Id -Force }
    foreach ($f in 'captura_pedido.txt','captura_pronta.txt','captura_feita.txt','captura_fim.txt') {
        Remove-Item (Join-Path $mundo $f) -ErrorAction SilentlyContinue
    }
}
Write-Output "$($feitas.Count) capturas em $Saida"
