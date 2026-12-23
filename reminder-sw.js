// 連勝提醒專用。只負責跳通知，不快取任何檔案，所以不會影響網頁更新。
const STORE = 'zen-reminder', KEY = './reminder-state';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

// 點通知：已經開著就切過去，沒開就打開
self.addEventListener('notificationclick', (e) => {
    e.notification.close();
    e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
        const page = list.find(c => c.url.startsWith(self.registration.scope));
        return page ? page.focus() : self.clients.openWindow('./');
    }));
});

// 安裝到桌面後，瀏覽器偶爾會在背景叫醒這裡一次；時間由瀏覽器決定，所以只當作補救
self.addEventListener('periodicsync', (e) => { if (e.tag === 'streak-reminder') e.waitUntil(remindIfDue()); });

async function remindIfDue() {
    const cache = await caches.open(STORE), saved = await cache.match(KEY); if (!saved) return;
    const state = await saved.json(), now = new Date(), shifted = new Date(now - 6 * 3600 * 1000);
    const day = Math.round(Date.UTC(shifted.getFullYear(), shifted.getMonth(), shifted.getDate()) / 86400000); // 早上 6 點換日，和網頁一致
    const sinceSix = (h, m) => (h * 60 + m - 360 + 1440) % 1440, [h, m] = state.time.split(':').map(Number);
    if (!state.on || state.doneDay === day || state.remindedDay === day || sinceSix(now.getHours(), now.getMinutes()) < sinceSix(h, m)) return;
    state.remindedDay = day; await cache.put(KEY, new Response(JSON.stringify(state)));
    await self.registration.showNotification('🔥 今天還沒打卡', { body: '專注滿 1 小時，連勝就不會斷。', tag: 'streak-reminder' });
}
