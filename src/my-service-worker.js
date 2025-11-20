importScripts('./ngsw-worker.js');

// self.addEventListener('push', (event) => {
//     console.log('Received a push event', event);
  
//     let payload = event.data.json(); // Parse the JSON payload
  
//     // Extract title and message from the payload
//     let title = payload.title;
//     let message = payload.message;
  
//     // Show the notification
//     event.waitUntil(
//       self.registration.showNotification(title, {
//         body: message,
//         icon: './assets/images/notification-logo.svg',
//       })
//     );
//   });

// self.addEventListener('notificationclick', (event) => {
//   console.log('notification clicked!')
// });

// self.addEventListener('message', (event) => {
//   console.log('message picked up by custom service worker code', event);
// });