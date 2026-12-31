self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
self.addEventListener('push',function(e){
  var d={};try{d=e.data?e.data.json():{}}catch(x){d={title:'Reminder',body:e.data?e.data.text():''}}
  e.waitUntil(self.registration.showNotification(d.title||'Reminder',{body:d.body||'',tag:d.tag||undefined,icon:d.icon||undefined}));
});
self.addEventListener('notificationclick',function(e){
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(l){
    if(l.length&&l[0].focus)return l[0].focus();
    return self.clients.openWindow(self.registration.scope);
  }));
});
self.addEventListener('fetch',function(e){});
