# What only Windows itself can say or do, for installed.mjs and the workflow: the screen made as large as a person's, Kurve's windows
# as the system sees them, the real mouse, a picture of the screen, a file opened as by a double-click.
#   powershell -File windows.ps1 screen 1920 1080 | list | click X Y | shot FILE | open FILE | folder Desktop
param([string]$what, [string]$a, [string]$b)
$ErrorActionPreference = 'Stop'
Add-Type @'
using System; using System.Text; using System.Collections.Generic; using System.Runtime.InteropServices;
public static class K {
  [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Ansi)] public struct MODE {
    [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 32)] public string device; public short spec, driver, size, extra; public int fields, x, y, turn, fixedOut;
    public short color, duplex, yres, tt, collate; [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 32)] public string form; public short logpx;
    public int bits, w, h, flags, hz, icm, icmIntent, media, dither, r1, r2, panW, panH; }
  [DllImport("user32.dll", CharSet = CharSet.Ansi)] static extern int EnumDisplaySettings(string d, int n, ref MODE m);
  [DllImport("user32.dll", CharSet = CharSet.Ansi)] static extern int ChangeDisplaySettings(ref MODE m, int flags);
  public static string Screen(int w, int h) { MODE m = new MODE(); m.size = (short)Marshal.SizeOf(typeof(MODE)); if (EnumDisplaySettings(null, -1, ref m) == 0) return "no display";
    string was = m.w + " x " + m.h; m.w = w; m.h = h; m.fields = 0x180000; int r = ChangeDisplaySettings(ref m, 0); return was + " to " + w + " x " + h + (r == 0 ? "" : ": refused (" + r + ")"); }
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int l, t, r, b; }
  delegate bool Each(IntPtr w, IntPtr p);
  [DllImport("user32.dll")] static extern bool EnumWindows(Each f, IntPtr p);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr w);
  [DllImport("user32.dll")] static extern bool IsZoomed(IntPtr w);
  [DllImport("user32.dll")] static extern bool IsIconic(IntPtr w);
  [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr w, out RECT r);
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr w, out uint pid);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetWindowText(IntPtr w, StringBuilder s, int n);
  [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
  [DllImport("user32.dll")] static extern bool SetCursorPos(int x, int y);
  [DllImport("user32.dll")] static extern void mouse_event(uint f, uint x, uint y, uint d, UIntPtr e);
  public static void Aware() { SetProcessDPIAware(); }
  public static List<string[]> List(int[] pids) { var all = new List<int>(pids); var o = new List<string[]>(); EnumWindows((w, p) => { uint pid; GetWindowThreadProcessId(w, out pid); if (!IsWindowVisible(w) || !all.Contains((int)pid)) return true;
      var s = new StringBuilder(400); GetWindowText(w, s, 400); if (s.Length == 0) return true; RECT r; GetWindowRect(w, out r); o.Add(new string[] { s.ToString(), r.l.ToString(), r.t.ToString(), r.r.ToString(), r.b.ToString(), IsZoomed(w) ? "1" : "", IsIconic(w) ? "1" : "", GetForegroundWindow() == w ? "1" : "", pid.ToString() }); return true; }, IntPtr.Zero); return o; }
  public static void Click(int x, int y) { SetCursorPos(x, y); System.Threading.Thread.Sleep(250); mouse_event(2, 0, 0, 0, UIntPtr.Zero); System.Threading.Thread.Sleep(60); mouse_event(4, 0, 0, 0, UIntPtr.Zero); }
}
'@
[K]::Aware()
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
switch ($what) {
  'screen' { [K]::Screen([int]$a, [int]$b) }
  'list' { $p = @(Get-Process Kurve -ErrorAction SilentlyContinue | ForEach-Object { $_.Id }); $o = @([K]::List([int[]]$p) | ForEach-Object { [ordered]@{ title = $_[0]; x = [int]$_[1]; y = [int]$_[2]; r = [int]$_[3]; b = [int]$_[4]; max = [bool]$_[5]; min = [bool]$_[6]; front = [bool]$_[7]; pid = [int]$_[8] } }); ConvertTo-Json -Compress -InputObject $o }
  'click' { [K]::Click([int]$a, [int]$b) }
  'shot' { Add-Type -AssemblyName System.Windows.Forms, System.Drawing; $r = [System.Windows.Forms.SystemInformation]::VirtualScreen; $m = New-Object System.Drawing.Bitmap $r.Width, $r.Height; $g = [System.Drawing.Graphics]::FromImage($m); $g.CopyFromScreen($r.X, $r.Y, 0, 0, $m.Size); $m.Save($a, [System.Drawing.Imaging.ImageFormat]::Png); "$($r.Width) x $($r.Height)" }
  'open' { Start-Process -FilePath $a }
  'folder' { [Environment]::GetFolderPath($a) }
  default { throw "windows.ps1: $what?" }
}
