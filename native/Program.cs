using System;
using System.Globalization;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;
using ElmSharp;
using Tizen.Applications;
using Tizen.WebView;

namespace Horizon
{
    internal sealed class Program : CoreUIApplication
    {
        private const char Delimiter = '\u0001';
        private const int MaxStateLength = 2_500_000;
        private static readonly double[] PointerSpeedFactors = { .55, .75, 1, 1.35, 1.7 };
        private Window window;
        private WebView toolbar;
        private WebView page;
        private Rectangle cursorOutline;
        private Rectangle cursorCenter;
        private string shellUrl;
        private string tab;
        private string requestedUrl;
        private string lastPageReport;
        private string pageIcon;
        private string pageOrigin;
        private bool dialog;
        private bool pointer;
        private bool fullscreen;
        private bool webFullscreen;
        private bool failed;
        private bool foreground = true;
        private double chromeRatio = .061;
        private DateTime lastBack;
        private DateTime lastMove;
        private DateTime cursorUsed;
        private IntPtr cursorTimer;
        private string lastDirection;
        private int x;
        private int y;
        private int pointerSpeed = 3;
        private Entry editEntry;
        private string editRequest;
        private AdBlocker adBlocker;

        private string StatePath => Path.Combine(DirectoryInfo.Data, "browser-state.json");

        private static void Main(string[] args)
        {
            NativeInput.PreloadChromium();
            Elementary.Initialize();
            Elementary.ThemeOverlay();
            new Program().Run(args);
        }

        protected override void OnCreate()
        {
            base.OnCreate();
            if (Chromium.Initialize() <= 0) throw new InvalidOperationException("Tizen WebView initialization failed");
            adBlocker = new AdBlocker();
            window = new Window("Horizon") { AvailableRotations = DisplayRotation.Degree_0 };
            window.Show();
            window.Active();
            window.Resized += (sender, args) => Layout();
            window.KeyDown += OnKeyDown;
            window.BackButtonPressed += (sender, args) => Back();
            foreach (string key in new[] { "XF86Back", "XF86Menu", "XF86RaiseChannel", "XF86LowerChannel" })
            {
                try { window.KeyGrabEx(key); }
                catch (InvalidOperationException) { }
            }

            var background = new Background(window) { Color = Color.FromRgb(14, 40, 44), WeightX = 1, WeightY = 1 };
            window.AddResizeObject(background);
            background.Show();
            toolbar = CreateView();
            toolbar.GetSettings().ScriptsCanOpenWindows = false;
            shellUrl = new Uri(Path.Combine(DirectoryInfo.Resource, "ui", "index.html")).AbsoluteUri;
            toolbar.NavigationPolicyDecideRequested += (sender, args) =>
            {
                if (args.Url == shellUrl) args.Use();
                else args.Ignore();
            };
            toolbar.AddJavaScriptMessageHandler("horizonBridge", OnToolbarMessage);
            toolbar.Show();
            cursorOutline = new Rectangle(window) { Color = Color.FromRgb(14, 34, 36), PassEvents = true };
            cursorCenter = new Rectangle(window) { Color = Color.FromRgb(178, 253, 232), PassEvents = true };
            Layout();
            toolbar.LoadUrl(shellUrl);
            toolbar.SetFocus(true);
        }

        protected override void OnPause()
        {
            foreground = false;
            CloseEditEntry(false);
            HideCursor();
            page?.Suspend();
            base.OnPause();
        }

        protected override void OnResume()
        {
            base.OnResume();
            foreground = true;
            page?.Resume();
            Layout();
        }

        private WebView CreateView()
        {
            var view = new WebView(window);
            view.GetSettings().JavaScriptEnabled = true;
            view.KeyDown += OnKeyDown;
            return view;
        }

        private void Open(string id, string url, bool load)
        {
            if (!IsSite(url) || id.Length == 0 || id.Length > 90) return;
            bool newPage = page == null || tab != id;
            if (newPage)
            {
                ReleasePage();
                tab = id;
                var view = CreateView();
                page = view;
                adBlocker.Attach(view);
                view.GetSettings().ScriptsCanOpenWindows = false;
                var context = view.GetContext();
                if (context != null)
                {
                    context.CacheModel = CacheModel.DocumentBrowser;
                    var cookies = context.GetCookieManager();
                    if (cookies != null)
                    {
                        cookies.SetPersistentStorage(Path.Combine(DirectoryInfo.Data, "cookies.sqlite"), CookiePersistentStorage.SqlLite);
                        cookies.SetCookieAcceptPolicy(CookieAcceptPolicy.NoThirdParty);
                    }
                }
                view.NavigationPolicyDecideRequested += (sender, args) =>
                {
                    if (adBlocker.Enabled && !args.IsMainFrame() && AdBlocker.ShouldBlock(args.Url))
                    {
                        args.Ignore();
                        return;
                    }
                    // The internal toolbar and its privileged bridge live in another view.
                    if (!args.IsMainFrame() || IsSite(args.Url) || args.Url == "about:blank") args.Use();
                    else args.Ignore();
                };
                view.NewWindowPolicyDecideRequested += (sender, args) =>
                {
                    var destination = args.Url;
                    args.Ignore();
                    if (IsSite(destination))
                        Eval("window.horizon.newSite(" + Js(destination) + ")");
                };
                view.LoadStarted += (sender, args) => failed = false;
                view.UrlChanged += (sender, args) => ReportPage(view, args.GetAsString());
                view.TitleChanged += (sender, args) => ReportPage(view, view.Url);
                view.LoadFinished += (sender, args) =>
                {
                    if (view == page && adBlocker.Enabled) adBlocker.ApplyPageStyles(view);
                    ReportPage(view, view.Url);
                };
                view.LoadError += (sender, args) =>
                {
                    if (view != page || (int)args.Code == -3) return;
                    failed = true;
                    ReportPage(view, IsSite(view.Url) ? view.Url : requestedUrl);
                };
                NativeInput.WatchFullscreen(view, () =>
                {
                    if (page == view) EnterVideoFullscreen();
                }, () =>
                {
                    if (page == view) LeaveVideoFullscreen();
                });
            }
            if (newPage || load)
            {
                failed = false;
                requestedUrl = url;
                lastPageReport = null;
                Layout();
                page.LoadUrl(url);
            }
            else ReportPage(page, page.Url);
        }

        private void ReleasePage()
        {
            var previous = page;
            page = null;
            pointer = fullscreen = webFullscreen = false;
            requestedUrl = lastPageReport = pageOrigin = pageIcon = null;
            HideCursor();
            if (previous == null) return;
            adBlocker.Detach();
            NativeInput.StopWatchingFullscreen();
            previous.Hide();
            previous.StopLoading();
            previous.Unrealize();
        }

        private static bool IsSite(string url)
        {
            return Uri.TryCreate(url, UriKind.Absolute, out var address)
                && (address.Scheme == "http" || address.Scheme == "https")
                && !string.IsNullOrEmpty(address.Host) && string.IsNullOrEmpty(address.UserInfo);
        }

        private void ReportPage(WebView view, string url)
        {
            if (view != page || !IsSite(url)) return;
            string origin = new Uri(url).GetLeftPart(UriPartial.Authority);
            if (origin != pageOrigin)
            {
                pageOrigin = origin;
                pageIcon = origin + "/favicon.ico";
            }
            string report = Js(tab) + "," + Js(url) + "," + Js(view.Title) + "," + Js(pageIcon)
                + "," + Bool(view.CanGoBack()) + "," + Bool(view.CanGoForward()) + "," + Bool(failed);
            if (report != lastPageReport)
            {
                lastPageReport = report;
                Eval("window.horizon.page(" + report + ")");
            }
        }

        private void Layout()
        {
            if (toolbar == null || cursorOutline == null) return;
            var screen = window.ScreenSize;
            if (screen.Width <= 0 || screen.Height <= 0) return;
            int height = Math.Max(1, (int)Math.Ceiling(screen.Width * chromeRatio));
            bool siteVisible = page != null && !dialog;
            bool showToolbar = !siteVisible || !fullscreen;
            toolbar.Geometry = new Rect(0, 0, screen.Width, siteVisible ? height : screen.Height);
            if (showToolbar) { toolbar.Show(); toolbar.RaiseTop(); }
            else toolbar.Hide();
            if (page != null)
            {
                int top = fullscreen ? 0 : height;
                page.Geometry = new Rect(0, top, screen.Width, Math.Max(1, screen.Height - top));
                if (siteVisible) page.Show();
                else page.Hide();
            }
            if (siteVisible && pointer)
            {
                page.SetFocus(true);
                ShowCursor();
            }
            else
            {
                HideCursor();
                if (editEntry != null)
                {
                    PositionEditEntry();
                    editEntry.RaiseTop();
                }
                else if (showToolbar) toolbar.SetFocus(true);
            }
        }

        private void OnToolbarMessage(JavaScriptMessage message)
        {
            var body = message.GetBodyAsString() ?? "";
            int separator = body.IndexOf(Delimiter);
            if (separator <= 0 || body.Length > MaxStateLength + 16) return;
            string command = body.Substring(0, separator);
            string value = body.Substring(separator + 1);
            switch (command)
            {
                case "ready":
                    Eval("window.horizon.init(" + Js(ReadState()) + ")");
                    break;
                case "save":
                    WriteState(value);
                    break;
                case "chrome-height":
                    if (double.TryParse(value, NumberStyles.Float, CultureInfo.InvariantCulture, out double ratio)
                        && ratio >= .025 && ratio <= .22 && Math.Abs(chromeRatio - ratio) > .0002)
                    {
                        chromeRatio = ratio;
                        Layout();
                    }
                    break;
                case "open":
                case "select":
                    var parts = value.Split(new[] { Delimiter }, 2);
                    if (parts.Length == 2) Open(parts[0], parts[1], command == "open");
                    break;
                case "close-tab":
                    if (tab == value) { ReleasePage(); Layout(); }
                    break;
                case "home":
                    ReleasePage();
                    Layout();
                    break;
                case "overlay":
                    dialog = value == "1";
                    if (!dialog) CloseEditEntry(false);
                    Layout();
                    break;
                case "edit-ime":
                    OpenEditEntry(value);
                    break;
                case "edit-cancel":
                    if (value == editRequest) CloseEditEntry(false);
                    break;
                case "back":
                    if (page?.CanGoBack() == true) page.GoBack();
                    break;
                case "forward":
                    if (page?.CanGoForward() == true) page.GoForward();
                    break;
                case "reload":
                    if (page != null)
                    {
                        if (failed && !IsSite(page.Url) && IsSite(requestedUrl)) page.LoadUrl(requestedUrl);
                        else page.Reload();
                    }
                    break;
                case "pointer":
                    EnterPointer();
                    break;
                case "pointer-speed":
                    if (int.TryParse(value, NumberStyles.None, CultureInfo.InvariantCulture, out int speed)
                        && speed >= 1 && speed <= PointerSpeedFactors.Length)
                        pointerSpeed = speed;
                    break;
                case "ad-block":
                    if (value == "on" || value == "off") adBlocker.SetEnabled(value == "on", page);
                    break;
                case "fullscreen":
                    if (page != null)
                    {
                        fullscreen = true;
                        EnterPointer();
                    }
                    break;
                case "exit":
                    Exit();
                    break;
            }
        }

        private void OpenEditEntry(string payload)
        {
            var parts = payload.Split(new[] { Delimiter }, 2);
            if (parts.Length != 2 || parts[0].Length == 0 || parts[0].Length > 90 || parts[1].Length > 2048) return;
            if (!foreground || !dialog || editEntry != null)
            {
                ReplyToEdit(parts[0], "unavailable", "");
                return;
            }
            editRequest = parts[0];
            try
            {
                editEntry = new Entry(window)
                {
                    IsSingleLine = true,
                    IsEditable = true,
                    Text = System.Security.SecurityElement.Escape(parts[1])
                };
                editEntry.SetInputPanelEnabled(true);
                editEntry.SetInputPanelReturnKeyType(InputPanelReturnKeyType.Done);
                editEntry.Activated += AcceptEditEntry;
                PositionEditEntry();
                editEntry.Show();
                editEntry.RaiseTop();
                editEntry.SetFocus(true);
                editEntry.MoveCursorEnd();
                editEntry.ShowInputPanel();
            }
            catch (Exception)
            {
                CloseEditEntry(false, "unavailable");
            }
        }

        private void PositionEditEntry()
        {
            var screen = window.ScreenSize;
            editEntry.Geometry = new Rect(screen.Width / 8, screen.Height / 6, screen.Width * 3 / 4, Math.Max(44, screen.Height / 14));
        }

        private void AcceptEditEntry(object sender, EventArgs args) => CloseEditEntry(true);

        private void CloseEditEntry(bool commit, string status = "closed")
        {
            if (editRequest == null) return;
            var id = editRequest;
            var entry = editEntry;
            string value = "";
            editRequest = null;
            editEntry = null;
            if (entry != null)
            {
                if (commit) value = Entry.ConvertMarkupToUtf8(entry.Text ?? "");
                entry.Activated -= AcceptEditEntry;
                entry.HideInputPanel();
                entry.Unrealize();
            }
            if (foreground) toolbar?.SetFocus(true);
            ReplyToEdit(id, commit ? "done" : status, value);
        }

        private void ReplyToEdit(string id, string status, string value) =>
            Eval("window.horizon.editComplete(" + Js(id) + "," + Js(status) + "," + Js(value) + ")");

        private void EnterVideoFullscreen()
        {
            webFullscreen = fullscreen = pointer = true;
            CenterCursor();
            cursorUsed = DateTime.UtcNow;
            Layout();
        }

        private void LeaveVideoFullscreen()
        {
            webFullscreen = fullscreen = false;
            HideCursor();
            Layout();
        }

        private void EnterPointer()
        {
            if (page == null) return;
            pointer = true;
            cursorUsed = DateTime.UtcNow;
            Layout();
            CenterCursor();
            ShowCursor();
        }

        private void CenterCursor()
        {
            if (page == null) return;
            var area = page.Geometry;
            x = area.X + area.Width / 2;
            y = area.Y + area.Height / 2;
            lastDirection = null;
        }

        private void ShowCursor()
        {
            var area = page.Geometry;
            int radius = Math.Max(6, area.Width / 155);
            x = Math.Max(area.X + radius, Math.Min(area.X + area.Width - radius - 1, x));
            y = Math.Max(area.Y + radius, Math.Min(area.Y + area.Height - radius - 1, y));
            cursorOutline.Geometry = new Rect(x - radius, y - radius, 2 * radius, 2 * radius);
            int inner = Math.Max(3, radius / 2);
            cursorCenter.Geometry = new Rect(x - inner, y - inner, 2 * inner, 2 * inner);
            cursorOutline.RaiseTop();
            cursorCenter.RaiseTop();
            if (fullscreen && cursorTimer == IntPtr.Zero)
            {
                cursorTimer = EcoreMainloop.AddTimer(1.0, () =>
                {
                    if (fullscreen && (DateTime.UtcNow - cursorUsed).TotalSeconds < 2.7) return true;
                    cursorTimer = IntPtr.Zero;
                    cursorOutline.Hide();
                    cursorCenter.Hide();
                    return false;
                });
            }
            cursorOutline.Show();
            cursorCenter.Show();
        }

        private void HideCursor()
        {
            if (cursorTimer != IntPtr.Zero)
            {
                EcoreMainloop.RemoveTimer(cursorTimer);
                cursorTimer = IntPtr.Zero;
            }
            cursorOutline?.Hide();
            cursorCenter?.Hide();
        }

        private void OnKeyDown(object sender, EvasKeyEventArgs args)
        {
            if (!foreground || (args.Flags & EvasEventFlag.OnHold) != 0) return;
            var key = args.KeyName;
            if (key == "XF86Menu")
            {
                args.Flags |= EvasEventFlag.OnHold;
                if (pointer || fullscreen) Back();
                Eval("window.horizon.remote('menu')");
                return;
            }
            if (key == "XF86Back")
            {
                args.Flags |= EvasEventFlag.OnHold;
                Back();
                return;
            }
            if (!pointer || page == null) return;
            var area = page.Geometry;
            int step = (int)Math.Round(Math.Max(16, area.Width / 47) * PointerSpeedFactors[pointerSpeed - 1]);
            var now = DateTime.UtcNow;
            if (key == lastDirection && (now - lastMove).TotalMilliseconds < 170) step *= 2;
            int scrollX = 0, scrollY = 0;
            switch (key)
            {
                case "Left": x -= step; if (x < area.X + 8) scrollX = -step; break;
                case "Right": x += step; if (x >= area.X + area.Width - 8) scrollX = step; break;
                case "Up": y -= step; if (y < area.Y + 8) scrollY = -step; break;
                case "Down": y += step; if (y >= area.Y + area.Height - 8) scrollY = step; break;
                case "XF86RaiseChannel": scrollY = -area.Height * 4 / 5; break;
                case "XF86LowerChannel": scrollY = area.Height * 4 / 5; break;
                case "Return":
                case "KP_Enter":
                    args.Flags |= EvasEventFlag.OnHold;
                    cursorUsed = now;
                    ShowCursor();
                    NativeInput.Click(page, x, y);
                    return;
                default: return;
            }
            lastDirection = key;
            lastMove = now;
            cursorUsed = now;
            if (scrollX != 0 || scrollY != 0) page.ScrollBy(new Point { X = scrollX, Y = scrollY });
            ShowCursor();
            args.Flags |= EvasEventFlag.OnHold;
        }

        private void Back()
        {
            if (!foreground || (DateTime.UtcNow - lastBack).TotalMilliseconds < 140) return;
            lastBack = DateTime.UtcNow;
            if (editEntry != null) { CloseEditEntry(true); return; }
            if (!pointer && !fullscreen) { Eval("window.horizon.remote('back')"); return; }
            if (webFullscreen) page?.ExitFullscreen();
            pointer = fullscreen = webFullscreen = false;
            Layout();
            Eval("window.horizon.remote('toolbar')");
        }

        private void Eval(string expression) => toolbar?.Eval("if(window.horizon){" + expression + ";}");
        private string ReadState()
        {
            try
            {
                var file = new FileInfo(StatePath);
                return file.Exists && file.Length < MaxStateLength * 4 ? File.ReadAllText(file.FullName) : "";
            }
            catch (IOException) { return ""; }
            catch (UnauthorizedAccessException) { return ""; }
        }

        private void WriteState(string value)
        {
            try
            {
                string staging = StatePath + ".tmp";
                File.WriteAllText(staging, value);
                if (File.Exists(StatePath)) File.Replace(staging, StatePath, null);
                else File.Move(staging, StatePath);
            }
            catch (IOException) { Eval("window.horizon.storageError()"); }
            catch (UnauthorizedAccessException) { Eval("window.horizon.storageError()"); }
        }

        private static string Bool(bool value) => value ? "true" : "false";
        private static string Js(string value)
        {
            var literal = new StringBuilder("\"");
            foreach (char character in value ?? "")
            {
                if (character >= ' ' && character <= '~' && character != '\"' && character != '\\')
                    literal.Append(character);
                else literal.Append("\\u").Append(((int)character).ToString("x4", CultureInfo.InvariantCulture));
            }
            return literal.Append('"').ToString();
        }
    }

    internal static class NativeInput
    {
        [UnmanagedFunctionPointer(CallingConvention.Cdecl)]
        private delegate void EvasCallback(IntPtr data, IntPtr obj, IntPtr info);
        private static EvasCallback onEnter;
        private static EvasCallback onLeave;
        private static IntPtr watchedView;
        private static uint timestamp;
        private static IntPtr chromiumLibrary;

        [DllImport("libdl.so.2")] private static extern IntPtr dlopen(string path, int mode);
        [DllImport("libdl.so.2")] private static extern IntPtr dlsym(IntPtr library, string symbol);
        [DllImport("libevas.so.1")] private static extern IntPtr evas_object_evas_get(IntPtr obj);
        [DllImport("libevas.so.1")] private static extern void evas_event_feed_mouse_in(IntPtr canvas, uint time, IntPtr data);
        [DllImport("libevas.so.1")] private static extern void evas_event_feed_mouse_move(IntPtr canvas, int x, int y, uint time, IntPtr data);
        [DllImport("libevas.so.1")] private static extern void evas_event_feed_mouse_down(IntPtr canvas, int button, int flags, uint time, IntPtr data);
        [DllImport("libevas.so.1")] private static extern void evas_event_feed_mouse_up(IntPtr canvas, int button, int flags, uint time, IntPtr data);
        [DllImport("libevas.so.1")] private static extern void evas_object_smart_callback_add(IntPtr obj, string name, EvasCallback callback, IntPtr data);

        public static void PreloadChromium()
        {
            foreach (string path in new[] { "/usr/lib/libchromium-ewk.so", "/lib/libchromium-ewk.so", "/usr/lib/libchromium-ewk.so.0" })
            {
                chromiumLibrary = dlopen(path, 2 | 0x100);
                if (chromiumLibrary != IntPtr.Zero) return;
            }
        }

        internal static T GetChromiumExport<T>(string symbol) where T : Delegate
        {
            var export = dlsym(chromiumLibrary, symbol);
            return export == IntPtr.Zero ? null : Marshal.GetDelegateForFunctionPointer<T>(export);
        }

        public static void Click(WebView view, int x, int y)
        {
            var canvas = evas_object_evas_get(ViewHandle(view));
            if (canvas == IntPtr.Zero) return;
            timestamp = Math.Max(timestamp, unchecked((uint)Environment.TickCount));
            evas_event_feed_mouse_in(canvas, ++timestamp, IntPtr.Zero);
            evas_event_feed_mouse_move(canvas, x, y, ++timestamp, IntPtr.Zero);
            evas_event_feed_mouse_down(canvas, 1, 0, ++timestamp, IntPtr.Zero);
            evas_event_feed_mouse_up(canvas, 1, 0, ++timestamp, IntPtr.Zero);
        }

        public static void WatchFullscreen(WebView view, Action enter, Action leave)
        {
            watchedView = ViewHandle(view);
            onEnter = (data, obj, info) => { if (obj == watchedView) EcoreMainloop.Post(enter); };
            onLeave = (data, obj, info) => { if (obj == watchedView) EcoreMainloop.Post(leave); };
            evas_object_smart_callback_add(watchedView, "fullscreen,enterfullscreen", onEnter, IntPtr.Zero);
            evas_object_smart_callback_add(watchedView, "fullscreen,exitfullscreen", onLeave, IntPtr.Zero);
        }

        public static void StopWatchingFullscreen() => watchedView = IntPtr.Zero;

        private static IntPtr ViewHandle(WebView view) => view.RealHandle != IntPtr.Zero ? view.RealHandle : view.Handle;
    }
}
