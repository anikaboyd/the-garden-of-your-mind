interface GlobalSettings {
  showPastEvents: boolean;
  showCompletedItems: boolean;
}

class SettingsService {
  private readonly SETTINGS_KEY = 'garden-global-settings';

  private defaultSettings: GlobalSettings = {
    showPastEvents: true,
    showCompletedItems: true
  };

  public getSettings(): GlobalSettings {
    try {
      const saved = localStorage.getItem(this.SETTINGS_KEY);
      return saved ? { ...this.defaultSettings, ...JSON.parse(saved) } : this.defaultSettings;
    } catch (error) {
      console.error('Failed to load global settings:', error);
      return this.defaultSettings;
    }
  }

  public saveSettings(settings: GlobalSettings): void {
    try {
      localStorage.setItem(this.SETTINGS_KEY, JSON.stringify(settings));
      
      // Dispatch custom event to notify components of settings change
      const event = new CustomEvent('gardenSettingsChanged', {
        detail: settings
      });
      window.dispatchEvent(event);
    } catch (error) {
      console.error('Failed to save global settings:', error);
    }
  }

  public updateSetting<K extends keyof GlobalSettings>(key: K, value: GlobalSettings[K]): void {
    const currentSettings = this.getSettings();
    const updatedSettings = { ...currentSettings, [key]: value };
    this.saveSettings(updatedSettings);
  }

  public getShowPastEvents(): boolean {
    return this.getSettings().showPastEvents;
  }

  public setShowPastEvents(show: boolean): void {
    this.updateSetting('showPastEvents', show);
  }

  public getShowCompletedItems(): boolean {
    return this.getSettings().showCompletedItems;
  }

  public setShowCompletedItems(show: boolean): void {
    this.updateSetting('showCompletedItems', show);
  }
}

export const settingsService = new SettingsService();
export type { GlobalSettings };