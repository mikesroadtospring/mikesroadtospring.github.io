const SB = 'https://vkwqmnwdzqfmgeelomek.supabase.co', APIKEY = 'sb_publishable_Q6eMyyhmaQdL9vuozoLlUg_Buc5UAEx';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data.json(); } catch (_) { d = {title: "Mike's Road to Spring", body: 'Mike checked one off!'}; }
  e.waitUntil(self.registration.showNotification(d.title || "Mike's Road to Spring", {
    body: d.body || '',
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    tag: 'road-' + (d.rid || 'mike'),
    renotify: true,
    data: {url: d.url || './', rid: d.rid || 'mike'},
    actions: [{action: 'cheer', title: d.final ? 'Celebrate with Mike' : 'Cheer Mike on'}]
  }));
});

self.addEventListener('notificationclick', e => {
  const n = e.notification, data = n.data || {};
  n.close();
  if (e.action === 'cheer') {
    e.waitUntil(fetch(SB + '/rest/v1/rpc/road_cheer', {
      method: 'POST', headers: {apikey: APIKEY, 'Content-Type': 'application/json'},
      body: JSON.stringify({p_id: data.rid || 'mike'})
    }).then(() => self.registration.showNotification('Cheer sent!', {
      body: 'Mike will see it on his page.', icon: 'icon-192.png', tag: 'road-cheer'
    })).catch(() => {}));
    return;
  }
  const url = new URL(data.url || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({type: 'window', includeUncontrolled: true}).then(list => {
    for (const c of list) if (c.url.split('?')[0] === url.split('?')[0] && 'focus' in c) { c.navigate(url); return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
