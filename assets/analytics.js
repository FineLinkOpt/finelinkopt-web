/* Google Analytics 4:流量統計與聯絡點擊事件
   - 只在正式網域載入 gtag,本機預覽不會送出資料
   - 訪客可在 privacy.html 停止統計(記在該瀏覽器的 localStorage),內部人員也用同一個開關排除自己的瀏覽 */
(function () {
    var ID = 'G-TG511EH6ED';
    var KEY = 'fl-analytics-off';
    var isLive = location.hostname === 'www.finelinkopt.com';

    function isOff() {
        try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; }
    }

    window['ga-disable-' + ID] = isOff();
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }

    function load() {
        if (!isLive || document.getElementById('ga4')) return;
        var s = document.createElement('script');
        s.id = 'ga4';
        s.async = true;
        s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
        document.head.appendChild(s);
    }

    gtag('js', new Date());
    gtag('config', ID, {
        allow_google_signals: false,
        allow_ad_personalization_signals: false
    });
    if (!isOff()) load();

    /* 電話與 Email 連結 GA4 不會自動記錄,在此補上;不傳送任何聯絡內容 */
    function eventName(href) {
        if (href.indexOf('tel:') === 0) return 'contact_phone';
        if (href.indexOf('mailto:') !== 0) return '';
        var subject = '';
        try { subject = decodeURIComponent(href); } catch (e) { subject = href; }
        if (subject.indexOf('Demo') > -1) return 'request_demo';
        if (subject.indexOf('評估') > -1) return 'request_evaluation';
        return 'contact_email';
    }
    document.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[href]');
        var name = a && eventName(a.getAttribute('href'));
        if (name && !isOff()) gtag('event', name, { transport_type: 'beacon' });
    });

    /* privacy.html 的開關 */
    window.flAnalytics = {
        isOff: isOff,
        set: function (off) {
            try { off ? localStorage.setItem(KEY, '1') : localStorage.removeItem(KEY); } catch (e) { return false; }
            window['ga-disable-' + ID] = off;
            if (off) {
                document.cookie.split(';').forEach(function (c) {
                    var n = c.split('=')[0].trim();
                    if (n.indexOf('_ga') === 0) {
                        document.cookie = n + '=; Max-Age=0; path=/; domain=.finelinkopt.com';
                        document.cookie = n + '=; Max-Age=0; path=/';
                    }
                });
            } else {
                load();
            }
            return true;
        }
    };
})();
