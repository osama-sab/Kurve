# What only Windows itself can say or do, for installed.mjs and the workflow: the screen made as large as a person's, Kurve's windows
# as the system sees them, the real mouse, a picture of the screen, a file opened as by a double-click.
#   powershell -File windows.ps1 screen 1920 1080 | scale 150 | list | click X Y | shot FILE | open FILE | folder Desktop
# Windows' own dialogs, of the program PID: dialog PID (waited for, described) | answer PID TEXT (a name put in, its default button
# pressed) | type PID TEXT (typed with the real keys, Enter) | press PID NAME (a button by its words) | tree PID. The clipboard: clip | clip-table. Keys to what is in front: keys "%f".
# A session ending: session PID end | cancel. A file held by another program: hold FILE None 20. What Windows lists as recent: recent TEXT
param([string]$what, [string]$a, [string]$b, [string]$c = '20')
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
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetClassName(IntPtr w, StringBuilder s, int n);
  public static List<IntPtr> Of(int pid, string cls, bool seen) { var o = new List<IntPtr>(); EnumWindows((w, p) => { uint q; GetWindowThreadProcessId(w, out q); if ((int)q != pid || seen && !IsWindowVisible(w)) return true;
      if (cls != null) { var s = new StringBuilder(200); GetClassName(w, s, 200); if (s.ToString() != cls) return true; } o.Add(w); return true; }, IntPtr.Zero); return o; }
  [DllImport("user32.dll")] static extern IntPtr SendMessageTimeout(IntPtr w, uint m, IntPtr a, IntPtr b, uint f, uint ms, out IntPtr r);
  [DllImport("user32.dll", CharSet = CharSet.Unicode, EntryPoint = "SendMessageTimeoutW")] static extern IntPtr SendText(IntPtr w, uint m, IntPtr a, StringBuilder b, uint f, uint ms, out IntPtr r);
  [DllImport("user32.dll", CharSet = CharSet.Unicode, EntryPoint = "SendMessageTimeoutW")] static extern IntPtr SendString(IntPtr w, uint m, IntPtr a, string b, uint f, uint ms, out IntPtr r);
  [DllImport("user32.dll")] static extern bool EnumChildWindows(IntPtr w, Each f, IntPtr p);
  [DllImport("user32.dll")] static extern int GetDlgCtrlID(IntPtr w);
  [DllImport("user32.dll")] static extern bool IsWindowEnabled(IntPtr w);
  [DllImport("user32.dll")] static extern bool PostMessage(IntPtr w, uint m, IntPtr a, IntPtr b);
  public static string Text(IntPtr w) { var s = new StringBuilder(2000); IntPtr r; SendText(w, 0x0D, new IntPtr(2000), s, 2, 2000, out r); return s.ToString(); }
  public static List<string[]> Kids(IntPtr w) { var o = new List<string[]>(); EnumChildWindows(w, (q, p) => { if (!IsWindowVisible(q)) return true; var s = new StringBuilder(200); GetClassName(q, s, 200); o.Add(new string[] { q.ToInt64().ToString(), s.ToString(), GetDlgCtrlID(q).ToString(), Text(q), IsWindowEnabled(q) ? "1" : "" }); return true; }, IntPtr.Zero); return o; }
  public static void Type(IntPtr w, string t) { IntPtr r; SendString(w, 0x0C, IntPtr.Zero, t, 2, 3000, out r); }
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr w);
  public static void Push(IntPtr w) { PostMessage(w, 0xF5, IntPtr.Zero, IntPtr.Zero); }
  // As Windows does when it shuts down: every window asked, then told that it ends, or that it does not after all.
  public static string Session(int pid, bool ends) { string said = ""; var L = Of(pid, null, false); foreach (var w in L) { IntPtr r; if (SendMessageTimeout(w, 0x11, IntPtr.Zero, IntPtr.Zero, 2, 5000, out r) != IntPtr.Zero && r == IntPtr.Zero) said += "no "; }
    foreach (var w in L) { IntPtr r; SendMessageTimeout(w, 0x16, new IntPtr(ends ? 1 : 0), IntPtr.Zero, 2, 5000, out r); } return said == "" ? "nobody said no" : said; }
  [DllImport("user32.dll")] static extern int GetDisplayConfigBufferSizes(uint f, out uint np, out uint nm);
  [DllImport("user32.dll")] static extern int QueryDisplayConfig(uint f, ref uint np, byte[] p, ref uint nm, byte[] m, IntPtr t);
  [DllImport("user32.dll")] static extern int DisplayConfigGetDeviceInfo(byte[] h);
  [DllImport("user32.dll")] static extern int DisplayConfigSetDeviceInfo(byte[] h);
  // The scale of the first display, as Settings > Display changes it (the calls are Settings' own, in no manual).
  public static string Scale(int pct) { int[] steps = { 100, 125, 150, 175, 200, 225, 250, 300, 350, 400, 450, 500 }; uint np, nm; GetDisplayConfigBufferSizes(2, out np, out nm); if (np == 0) return "no display"; var p = new byte[72 * np]; var m = new byte[64 * nm]; int e = QueryDisplayConfig(2, ref np, p, ref nm, m, IntPtr.Zero); if (e != 0) return "no answer (" + e + ")";
    var g = new byte[32]; BitConverter.GetBytes(-3).CopyTo(g, 0); BitConverter.GetBytes(32).CopyTo(g, 4); Array.Copy(p, 0, g, 8, 12); e = DisplayConfigGetDeviceInfo(g); if (e != 0) return "no scale (" + e + ")"; int min = BitConverter.ToInt32(g, 20), cur = BitConverter.ToInt32(g, 24), max = BitConverter.ToInt32(g, 28);
    var s = new byte[24]; BitConverter.GetBytes(-4).CopyTo(s, 0); BitConverter.GetBytes(24).CopyTo(s, 4); Array.Copy(p, 0, s, 8, 12); BitConverter.GetBytes(Array.IndexOf(steps, pct) + min).CopyTo(s, 20); e = DisplayConfigSetDeviceInfo(s); return steps[cur - min] + " to " + pct + " of at most " + steps[Math.Min(steps.Length - 1, max - min)] + (e == 0 ? "" : ": refused (" + e + ")"); }
  public static void Click(int x, int y) { SetCursorPos(x, y); System.Threading.Thread.Sleep(250); mouse_event(2, 0, 0, 0, UIntPtr.Zero); System.Threading.Thread.Sleep(60); mouse_event(4, 0, 0, 0, UIntPtr.Zero); }
}
'@
# Windows' dialogs by the controls in them: {h, cls, id, text}, the ones in sight.
function Kids($w) { [K]::Kids($w) | ForEach-Object { [pscustomobject]@{ h = [int64]$_[0]; cls = $_[1]; id = [int]$_[2]; text = $_[3]; on = $_[4] -eq '1' } } }
# The dialogs open, the last one first; waited for up to 12 s, and then until their controls stand still.
function Dialogs([int]$p) { $end = (Get-Date).AddSeconds(12); do { $L = @([K]::Of($p, '#32770', $true)); if ($L.Count) { $n = -1; for ($i = 0; $i -lt 20; $i++) { $L = @([K]::Of($p, '#32770', $true)); $m = @($L | ForEach-Object { Kids $_ }).Count; if ($L.Count -and $m -eq $n) { break }; $n = $m; Start-Sleep -Milliseconds 300 }; return $L }; Start-Sleep -Milliseconds 150 } while ((Get-Date) -lt $end); @() }
function NameBox($k) { foreach ($i in 1148, 1001, 1152, 1019) { $e = @($k | Where-Object { $_.cls -eq 'Edit' -and $_.id -eq $i }); if ($e.Count) { return $e[0] } }; @($k | Where-Object { $_.cls -eq 'Edit' }) | Select-Object -First 1 }
function Plain([string]$t) { $t.Replace('&', '') }
function Say($w) { $k = @(Kids $w); $n = NameBox $k
  [ordered]@{ title = [K]::Text($w); at = [string](@($k | Where-Object { $_.cls -eq 'ToolbarWindow32' -and $_.text -match '^Address: ' } | ForEach-Object { $_.text.Substring(9) }) -join '|'); name = $(if ($n) { $n.text } else { '' }); type = [string](@($k | Where-Object { $_.cls -eq 'ComboBox' -and $_.text } | ForEach-Object { $_.text }) -join '|'); buttons = @($k | Where-Object { $_.cls -eq 'Button' -and $_.text } | ForEach-Object { Plain $_.text }); words = @($k | Where-Object { $_.cls -eq 'Static' -and $_.text } | ForEach-Object { $_.text.Substring(0, [Math]::Min(160, $_.text.Length)) }) } }
[K]::Aware()
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
switch ($what) {
  'screen' { [K]::Screen([int]$a, [int]$b) }
  'list' { $p = @(Get-Process Kurve -ErrorAction SilentlyContinue | ForEach-Object { $_.Id }); $o = @([K]::List([int[]]$p) | ForEach-Object { [ordered]@{ title = $_[0]; x = [int]$_[1]; y = [int]$_[2]; r = [int]$_[3]; b = [int]$_[4]; max = [bool]$_[5]; min = [bool]$_[6]; front = [bool]$_[7]; pid = [int]$_[8] } }); ConvertTo-Json -Compress -InputObject $o }
  'click' { [K]::Click([int]$a, [int]$b) }
  'shot' { Add-Type -AssemblyName System.Windows.Forms, System.Drawing; $r = [System.Windows.Forms.SystemInformation]::VirtualScreen; $m = New-Object System.Drawing.Bitmap $r.Width, $r.Height; $g = [System.Drawing.Graphics]::FromImage($m); $g.CopyFromScreen($r.X, $r.Y, 0, 0, $m.Size); $m.Save($a, [System.Drawing.Imaging.ImageFormat]::Png); "$($r.Width) x $($r.Height)" }
  'open' { Start-Process -FilePath $a }
  'folder' { [Environment]::GetFolderPath($a) }
  'scale' { [K]::Scale([int]$a) }
  'session' { [K]::Session([int]$a, $b -eq 'end') }
  'dialog' { $d = @(Dialogs ([int]$a)); if ($d.Count) { ConvertTo-Json -Compress -Depth 4 -InputObject (Say $d[0]) } else { 'null' } }
  'answer' { $d = @(Dialogs ([int]$a)); if (-not $d.Count) { throw 'no dialog' }; $k = @(Kids $d[0]); $n = NameBox $k; if (-not $n) { throw 'no place to type a name' }; [K]::Type([IntPtr]$n.h, $b); Start-Sleep -Milliseconds 400; $q = @($k | Where-Object { $_.cls -eq 'Button' -and $_.id -eq 1 }); if (-not $q.Count) { throw 'no default button' }; [K]::Push([IntPtr]$q[0].h); 'pressed ' + (Plain $q[0].text) }
  'type' { $d = @(Dialogs ([int]$a)); if (-not $d.Count) { throw 'no dialog' }; [void][K]::SetForegroundWindow($d[0]); Start-Sleep -Milliseconds 500; Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SendKeys]::SendWait('^a'); [System.Windows.Forms.SendKeys]::SendWait(($b -replace '([+^%~(){}\[\]])', '{$1}')); Start-Sleep -Milliseconds 500; $n = NameBox @(Kids $d[0]); [System.Windows.Forms.SendKeys]::SendWait('{ENTER}'); 'typed ' + $n.text }
  'press' { foreach ($w in @(Dialogs ([int]$a))) { $q = @(Kids $w | Where-Object { $_.cls -eq 'Button' -and (Plain $_.text) -eq $b }); if ($q.Count) { [K]::Push([IntPtr]$q[0].h); 'pressed ' + $b; exit } }; 'no such button' }
  'tree' { foreach ($w in @(Dialogs ([int]$a))) { '== ' + [K]::Text($w); Kids $w | ForEach-Object { $_.cls + ' ' + $_.id + ' ' + $_.text } } }
  'keys' { Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SendKeys]::SendWait($a) }
  'clip' { Add-Type -AssemblyName System.Windows.Forms; $o = [System.Windows.Forms.Clipboard]::GetDataObject(); $i = if ([System.Windows.Forms.Clipboard]::ContainsImage()) { [System.Windows.Forms.Clipboard]::GetImage() } else { $null }; ConvertTo-Json -Compress -InputObject ([ordered]@{ formats = @($o.GetFormats($false)); text = [System.Windows.Forms.Clipboard]::GetText(); w = $(if ($i) { $i.Width } else { 0 }); h = $(if ($i) { $i.Height } else { 0 }) }) }
  # A block of cells as Excel puts it there: as text with tabs and as a web page's table, one cell over two columns.
  'clip-table' { Add-Type -AssemblyName System.Windows.Forms; $f = '<html><body><!--StartFragment--><table><tr><td>t (s)</td><td>Counts</td></tr><tr><td>0,5</td><td>12</td></tr><tr><td>1,5</td><td>19</td></tr><tr><td>2,5</td><td>31</td></tr></table><!--EndFragment--></body></html>'; $h = "Version:0.9`r`nStartHTML:{0:D10}`r`nEndHTML:{1:D10}`r`nStartFragment:{2:D10}`r`nEndFragment:{3:D10}`r`n"; $n = ($h -f 0, 0, 0, 0).Length; $x = ($h -f $n, ($n + $f.Length), ($n + $f.IndexOf('<table')), ($n + $f.IndexOf('<!--End'))) + $f
    $o = New-Object System.Windows.Forms.DataObject; $o.SetData('HTML Format', $x); $o.SetText("t (s)`tCounts`r`n0,5`t12`r`n1,5`t19`r`n2,5`t31`r`n"); [System.Windows.Forms.Clipboard]::SetDataObject($o, $true); 'set' }
  'hold' { $h = [IO.File]::Open($a, 'Open', 'Read', $b); 'held'; [Console]::Out.Flush(); Start-Sleep -Seconds ([int]$c); $h.Close() }
  'recent' { $d = [Environment]::GetFolderPath('Recent'); $s = New-Object -ComObject WScript.Shell; $L = @(Get-ChildItem $d -Filter *.lnk | ForEach-Object { $s.CreateShortcut($_.FullName).TargetPath } | Where-Object { $_ -like "*$a*" }); $u = [Text.Encoding]::Unicode.GetBytes($a); $hex = [BitConverter]::ToString($u); $J = @(Get-ChildItem (Join-Path $d 'AutomaticDestinations'), (Join-Path $d 'CustomDestinations') -File -ErrorAction SilentlyContinue | Where-Object { [BitConverter]::ToString([IO.File]::ReadAllBytes($_.FullName)).Contains($hex) } | ForEach-Object { $_.Name }); ConvertTo-Json -Compress -InputObject ([ordered]@{ links = $L; lists = $J }) }
  default { throw "windows.ps1: $what?" }
}
