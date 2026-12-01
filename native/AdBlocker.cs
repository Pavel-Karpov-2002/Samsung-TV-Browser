using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using Tizen.WebView;

namespace Horizon
{
    internal sealed class AdBlocker
    {
        private static readonly HashSet<string> AdvertisingDomains = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
        {
            "doubleclick.net", "googlesyndication.com", "googleadservices.com",
            "adsensecustomsearchads.com", "syndicatedsearch.goog",
            "an.yandex.ru", "yabs.yandex.ru", "ads.adfox.ru",
            "adnxs.com", "adsrvr.org", "adform.net", "pubmatic.com", "rubiconproject.com", "openx.net",
            "casalemedia.com", "indexww.com", "criteo.net", "taboola.com", "outbrain.com", "amazon-adsystem.com"
        };
        private const string BlockedResponse = "HTTP/1.1 204 No Content\r\nCache-Control: no-store\r\n\r\n";
        private const string RemoveStyle =
            "var style=document.getElementById('horizon-ad-filter');if(style){style.remove();}";
        private const string HideSlots =
            "style=document.createElement('style');style.id='horizon-ad-filter';" +
            "style.textContent=\"ins.adsbygoogle,iframe[id^='google_ads_iframe'],iframe[src*='://googleads.g.doubleclick.net/'],iframe[src*='://an.yandex.ru/']{display:none!important}\";" +
            "(document.head||document.documentElement).appendChild(style);";

        [UnmanagedFunctionPointer(CallingConvention.Cdecl)]
        private delegate IntPtr GetPointer(IntPtr source);
        [UnmanagedFunctionPointer(CallingConvention.Cdecl)]
        private delegate void InterceptRequest(IntPtr context, IntPtr request, IntPtr userData);
        [UnmanagedFunctionPointer(CallingConvention.Cdecl)]
        private delegate void SetInterceptor(IntPtr context, InterceptRequest callback, IntPtr userData);
        [UnmanagedFunctionPointer(CallingConvention.Cdecl)]
        private delegate byte IgnoreRequest(IntPtr request);
        [UnmanagedFunctionPointer(CallingConvention.Cdecl, CharSet = CharSet.Ansi)]
        private delegate byte SetResponse(IntPtr request, string headers, string body, UIntPtr length);

        private readonly InterceptRequest intercept;
        private readonly GetPointer getContext;
        private readonly SetInterceptor setInterceptor;
        private readonly GetPointer getUrl;
        private readonly IgnoreRequest ignore;
        private readonly SetResponse respond;
        private IntPtr registeredContext;
        private volatile bool enabled = true;

        public AdBlocker()
        {
            intercept = OnRequest;
            getContext = NativeInput.GetChromiumExport<GetPointer>("ewk_view_context_get");
            setInterceptor = NativeInput.GetChromiumExport<SetInterceptor>("ewk_context_intercept_request_callback_set");
            getUrl = NativeInput.GetChromiumExport<GetPointer>("ewk_intercept_request_url_get");
            ignore = NativeInput.GetChromiumExport<IgnoreRequest>("ewk_intercept_request_ignore");
            respond = NativeInput.GetChromiumExport<SetResponse>("ewk_intercept_request_response_set");
        }

        public bool Enabled => enabled;

        public void SetEnabled(bool value, WebView view)
        {
            enabled = value;
            Attach(view);
            ApplyPageStyles(view);
        }

        public void Attach(WebView view)
        {
            // Some Samsung firmware versions omit native EWK request interception.
            if (!enabled || view == null || getContext == null || setInterceptor == null ||
                getUrl == null || ignore == null || respond == null)
            {
                Detach();
                return;
            }

            var handle = view.RealHandle != IntPtr.Zero ? view.RealHandle : view.Handle;
            if (handle == IntPtr.Zero) return;
            var context = getContext(handle);
            if (registeredContext == context) return;
            Detach();
            if (context == IntPtr.Zero) return;
            setInterceptor(context, intercept, IntPtr.Zero);
            registeredContext = context;
        }

        public void Detach()
        {
            if (registeredContext == IntPtr.Zero) return;
            setInterceptor(registeredContext, null, IntPtr.Zero);
            registeredContext = IntPtr.Zero;
        }

        public void ApplyPageStyles(WebView view)
        {
            view?.Eval("(function(){" + RemoveStyle + (enabled ? HideSlots : "") + "})();");
        }

        private void OnRequest(IntPtr context, IntPtr request, IntPtr userData)
        {
            if (request == IntPtr.Zero) return;
            // EWK calls from its network thread. Resolve each request once and never touch the WebView here.
            bool block = false;
            try
            {
                if (enabled) block = ShouldBlock(Marshal.PtrToStringAnsi(getUrl(request)));
            }
            catch (Exception)
            {
                // A request we cannot inspect must continue normally.
            }
            if (block) respond(request, BlockedResponse, "", UIntPtr.Zero);
            else ignore(request);
        }

        internal static bool ShouldBlock(string url)
        {
            if (!Uri.TryCreate(url, UriKind.Absolute, out var address) ||
                (address.Scheme != Uri.UriSchemeHttp && address.Scheme != Uri.UriSchemeHttps))
                return false;

            string host = address.Host.TrimEnd('.');
            for (string domain = host; ; )
            {
                if (AdvertisingDomains.Contains(domain)) return true;
                int dot = domain.IndexOf('.');
                if (dot < 0) break;
                domain = domain.Substring(dot + 1);
            }

            // Match only named ad paths. CDN and media URLs remain in their normal loading path.
            string path = address.AbsolutePath;
            if (MatchesHost(host, "youtube.com"))
                return path.StartsWith("/pagead/", StringComparison.Ordinal) ||
                    path.Equals("/api/stats/ads", StringComparison.Ordinal);
            return MatchesHost(host, "google.com") && path.StartsWith("/pagead/", StringComparison.Ordinal);
        }

        private static bool MatchesHost(string host, string domain) =>
            host.Equals(domain, StringComparison.OrdinalIgnoreCase) || host.EndsWith("." + domain, StringComparison.OrdinalIgnoreCase);
    }
}
