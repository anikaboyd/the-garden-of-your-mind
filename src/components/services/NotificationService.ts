interface NotificationSettings {
  enabled: boolean;
  dailyQuote: boolean;
  intentionReminder: boolean;
  scheduleAlerts: boolean;
  fitnessReminders: boolean;
  quoteTimes: string[]; // Array of times like ["09:00", "15:00"]
  intentionTime: string; // Time like "08:00"
  scheduleNotificationMinutes: number; // Minutes before scheduled activity
}

class NotificationService {
  private readonly SETTINGS_KEY = 'garden-notification-settings';
  private readonly PERMISSION_REQUESTED_KEY = 'garden-notification-permission-requested';

  private defaultSettings: NotificationSettings = {
    enabled: false,
    dailyQuote: true,
    intentionReminder: true,
    scheduleAlerts: true,
    fitnessReminders: true,
    quoteTimes: ['09:00', '15:00'],
    intentionTime: '08:00',
    scheduleNotificationMinutes: 15
  };

  public async requestPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.info('This browser does not support notifications');
      return false;
    }

    if (Notification.permission === 'granted') {
      const settings = this.getSettings();
      settings.enabled = true;
      this.saveSettings(settings);
      return true;
    }

    if (Notification.permission === 'denied') {
      console.info('Notification permission was previously denied');
      return false;
    }

    try {
      const permission = await Notification.requestPermission();
      localStorage.setItem(this.PERMISSION_REQUESTED_KEY, 'true');
      
      if (permission === 'granted') {
        // Update settings to enable notifications
        const settings = this.getSettings();
        settings.enabled = true;
        this.saveSettings(settings);
        console.info('Notification permission granted');
        return true;
      } else {
        console.info('Notification permission denied by user');
      }
      
      return false;
    } catch (error) {
      console.info('Notification permission request failed:', error);
      localStorage.setItem(this.PERMISSION_REQUESTED_KEY, 'true');
      return false;
    }
  }

  public hasPermission(): boolean {
    return 'Notification' in window && Notification.permission === 'granted';
  }

  public hasRequestedPermission(): boolean {
    return localStorage.getItem(this.PERMISSION_REQUESTED_KEY) === 'true';
  }

  public shouldShowPermissionPrompt(): boolean {
    return (
      'Notification' in window &&
      Notification.permission === 'default' &&
      !this.hasRequestedPermission()
    );
  }

  public showNotification(title: string, options: {
    body?: string;
    icon?: string;
    tag?: string;
    badge?: string;
    silent?: boolean;
  } = {}): void {
    if (!this.hasPermission()) {
      // Silently skip if no permission
      return;
    }

    const settings = this.getSettings();
    if (!settings.enabled) {
      return;
    }

    try {
      const notification = new Notification(title, {
        body: options.body,
        icon: options.icon || '🌸', // Garden emoji as fallback
        badge: options.badge || '🌸',
        tag: options.tag,
        silent: options.silent || false,
        ...options
      });

      // Auto-close after 5 seconds
      setTimeout(() => {
        try {
          notification.close();
        } catch (e) {
          // Ignore close errors
        }
      }, 5000);
    } catch (error) {
      console.info('Failed to show notification:', error);
    }
  }

  public getSettings(): NotificationSettings {
    try {
      const saved = localStorage.getItem(this.SETTINGS_KEY);
      return saved ? { ...this.defaultSettings, ...JSON.parse(saved) } : this.defaultSettings;
    } catch (error) {
      console.error('Failed to load notification settings:', error);
      return this.defaultSettings;
    }
  }

  public saveSettings(settings: NotificationSettings): void {
    try {
      localStorage.setItem(this.SETTINGS_KEY, JSON.stringify(settings));
    } catch (error) {
      console.error('Failed to save notification settings:', error);
    }
  }

  public scheduleQuoteNotification(quote: string, author: string): void {
    const settings = this.getSettings();
    
    if (!this.hasPermission() || !settings.enabled || !settings.dailyQuote) {
      return;
    }

    this.showNotification('daily inspiration 🌱', {
      body: `"${quote}" - ${author}`,
      tag: 'daily-quote',
      icon: '🌸'
    });
  }

  public scheduleIntentionReminder(): void {
    const settings = this.getSettings();
    
    if (!settings.enabled || !settings.intentionReminder) {
      return;
    }

    this.showNotification('set your daily intention 🎯', {
      body: 'take a moment to plant your intention seed for today',
      tag: 'intention-reminder',
      icon: '🌱'
    });
  }

  public scheduleActivityReminder(activity: string, time: string): void {
    const settings = this.getSettings();
    
    if (!settings.enabled || !settings.scheduleAlerts) {
      return;
    }

    this.showNotification('upcoming activity 📅', {
      body: `${activity} starts at ${time}`,
      tag: 'schedule-reminder',
      icon: '⏰'
    });
  }

  public scheduleFitnessReminder(workout: string): void {
    const settings = this.getSettings();
    
    if (!settings.enabled || !settings.fitnessReminders) {
      return;
    }

    this.showNotification('time to grow stronger 💪', {
      body: `today's training: ${workout}`,
      tag: 'fitness-reminder',
      icon: '🏃‍♀️'
    });
  }

  public setupDailyNotifications(): void {
    // This would typically be handled by a service worker in a production app
    // For now, we'll use basic setTimeout for demo purposes
    const settings = this.getSettings();
    
    if (!settings.enabled) {
      return;
    }

    // Schedule quote notifications
    if (settings.dailyQuote) {
      settings.quoteTimes.forEach(time => {
        this.scheduleNotificationForTime(time, () => {
          this.showNotification('daily inspiration 🌱', {
            body: 'your fresh quote is ready in the garden',
            tag: 'quote-ready'
          });
        });
      });
    }

    // Schedule intention reminder
    if (settings.intentionReminder) {
      this.scheduleNotificationForTime(settings.intentionTime, () => {
        this.scheduleIntentionReminder();
      });
    }
  }

  public testNotification(): void {
    // Always show in-app notification
    import('./NotificationManager').then(({ notificationManager }) => {
      notificationManager.showTestNotification();
    });

    // Also show browser notification if enabled and available
    if (this.hasPermission()) {
      const settings = this.getSettings();
      if (settings.enabled) {
        this.showNotification('🌸 garden test', {
          body: 'Test notification is working! Your garden is blooming.',
          tag: 'test',
          icon: '🌸'
        });
      }
    }
  }

  private scheduleNotificationForTime(time: string, callback: () => void): void {
    const [hours, minutes] = time.split(':').map(Number);
    const now = new Date();
    const scheduledTime = new Date();
    scheduledTime.setHours(hours, minutes, 0, 0);

    // If the time has passed today, schedule for tomorrow
    if (scheduledTime <= now) {
      scheduledTime.setDate(scheduledTime.getDate() + 1);
    }

    const timeUntilNotification = scheduledTime.getTime() - now.getTime();
    
    setTimeout(callback, timeUntilNotification);
  }

  public browserTestNotification(): void {
    if (this.hasPermission()) {
      this.showNotification('test notification 🧪', {
        body: 'notifications are working perfectly in your garden!',
        tag: 'test-notification'
      });
    } else {
      console.info('Cannot show browser notification - permission not granted');
    }
  }
}

export const notificationService = new NotificationService();
export type { NotificationSettings };