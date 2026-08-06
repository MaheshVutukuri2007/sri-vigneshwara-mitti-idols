// Utility for Browser Push Notifications & In-App Alerts

export async function requestNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (!('Notification' in window)) {
    return 'unsupported';
  }
  try {
    const permission = await Notification.requestPermission();
    return permission;
  } catch (error) {
    console.warn('Browser notification permission request failed or blocked in frame:', error);
    return 'denied';
  }
}

export function getNotificationPermissionStatus(): NotificationPermission | 'unsupported' {
  if (!('Notification' in window)) {
    return 'unsupported';
  }
  try {
    return Notification.permission;
  } catch {
    return 'unsupported';
  }
}

export function sendBrowserNotification(title: string, body: string, icon = '/icon.png') {
  if (!('Notification' in window)) return;

  try {
    if (Notification.permission === 'granted') {
      const options: NotificationOptions = {
        body,
        icon,
        badge: icon,
        tag: 'order-status-update',
      };
      const notification = new Notification(title, options);

      notification.onclick = () => {
        window.focus();
        notification.close();
      };
    }
  } catch (err) {
    console.warn('Could not display browser push notification:', err);
  }
}
