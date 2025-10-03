import { Notification } from '../NotificationDisplay';

class NotificationManager {
  private notifications: Notification[] = [];
  private listeners: Array<(notifications: Notification[]) => void> = [];

  public subscribe(listener: (notifications: Notification[]) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private emit() {
    this.listeners.forEach(listener => listener([...this.notifications]));
  }

  public showNotification(notification: Omit<Notification, 'id'>) {
    const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    const newNotification: Notification = {
      id,
      duration: 5000, // Default 5 seconds
      ...notification
    };

    this.notifications.push(newNotification);
    this.emit();

    // Auto dismiss after duration
    if (newNotification.duration && newNotification.duration > 0) {
      setTimeout(() => {
        this.dismissNotification(id);
      }, newNotification.duration);
    }

    return id;
  }

  public dismissNotification(id: string) {
    this.notifications = this.notifications.filter(n => n.id !== id);
    this.emit();
  }

  public clearAll() {
    this.notifications = [];
    this.emit();
  }

  // Convenience methods
  public showSuccess(title: string, message: string, icon?: string) {
    return this.showNotification({
      type: 'success',
      title,
      message,
      icon
    });
  }

  public showError(title: string, message: string, icon?: string) {
    return this.showNotification({
      type: 'error',
      title,
      message,
      icon
    });
  }

  public showWarning(title: string, message: string, icon?: string) {
    return this.showNotification({
      type: 'warning',
      title,
      message,
      icon
    });
  }

  public showInfo(title: string, message: string, icon?: string) {
    return this.showNotification({
      type: 'info',
      title,
      message,
      icon
    });
  }

  // Test notification for demo purposes
  public showTestNotification() {
    const testNotifications = [
      {
        type: 'success' as const,
        title: 'test notification',
        message: 'this is a test success notification from your garden! 🌱',
        icon: '🎉',
        duration: 4000
      },
      {
        type: 'info' as const,
        title: 'garden reminder',
        message: 'remember to tend to your digital garden daily for best results',
        icon: '🌸',
        duration: 4000
      },
      {
        type: 'warning' as const,
        title: 'productivity tip',
        message: 'take breaks between tasks to keep your mind fresh',
        icon: '💡',
        duration: 4000
      }
    ];

    const randomNotification = testNotifications[Math.floor(Math.random() * testNotifications.length)];
    return this.showNotification(randomNotification);
  }
}

export const notificationManager = new NotificationManager();