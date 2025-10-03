import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Switch } from './ui/switch';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { X, Palette, Layout, RotateCcw, Bell, ArrowLeft, Home, Info, Settings, Edit3, Check, MousePointer, Type } from 'lucide-react';
import { notificationService, NotificationSettings } from './services/NotificationService';
import { settingsService, GlobalSettings } from './services/SettingsService';
import { cursorService, CursorTheme } from './services/CursorService';
import { fontService, GoogleFont } from './services/FontService';

interface GardenTheme {
  name: string;
  displayName: string;
  colors: {
    primaryFlower: string;
    secondaryFlower: string;
    accentBloom: string;
    skyBackground: string;
    soilColor: string;
    woodBorder: string;
    woodStake: string;
  };
  emoji: string;
}

interface GardenShedProps {
  isOpen: boolean;
  onClose: () => void;
  currentTheme: string;
  onThemeChange: (themeName: string) => void;
  availableFlowerBeds: { id: string; name: string; visible: boolean }[];
  onFlowerBedToggle: (id: string) => void;
  onFlowerBedNameChange: (id: string, name: string) => void;
  onResetGarden: () => void;
}

const GARDEN_THEMES: GardenTheme[] = [
  {
    name: 'cherry-blossom',
    displayName: 'cherry blossom',
    emoji: '🌸',
    colors: {
      primaryFlower: '#FFB7B2',
      secondaryFlower: '#FFDAC1',
      accentBloom: '#E2F0CB',
      skyBackground: 'linear-gradient(135deg, #FFECD2 0%, #FCB69F 50%, #FFEAA7 100%)',
      soilColor: '#654321',
      woodBorder: '#8B7355',
      woodStake: '#D4A574'
    }
  },
  {
    name: 'forest-meadow',
    displayName: 'forest meadow',
    emoji: '🌿',
    colors: {
      primaryFlower: '#7FB069',
      secondaryFlower: '#A8D5BA',
      accentBloom: '#C7E9B4',
      skyBackground: 'linear-gradient(135deg, #D4F1D4 0%, #A8D5BA 50%, #7FB069 100%)',
      soilColor: '#4A4A2A',
      woodBorder: '#5D4E37',
      woodStake: '#8B7355'
    }
  },
  {
    name: 'sunflower-fields',
    displayName: 'sunflower fields',
    emoji: '🌻',
    colors: {
      primaryFlower: '#FFD93D',
      secondaryFlower: '#FFA500',
      accentBloom: '#FFEB3B',
      skyBackground: 'linear-gradient(135deg, #FFF9C4 0%, #FFD93D 50%, #FFA500 100%)',
      soilColor: '#8B4513',
      woodBorder: '#CD853F',
      woodStake: '#DEB887'
    }
  },
  {
    name: 'moonlight-garden',
    displayName: 'moonlight garden',
    emoji: '🌙',
    colors: {
      primaryFlower: '#9C88FF',
      secondaryFlower: '#B8A9FF',
      accentBloom: '#E1D7FF',
      skyBackground: 'linear-gradient(135deg, #2D1B69 0%, #1A1A2E 50%, #0F0F23 100%)',
      soilColor: '#2F1B14',
      woodBorder: '#4A4A4A',
      woodStake: '#6B6B6B'
    }
  },
  {
    name: 'lavender-fields',
    displayName: 'lavender fields',
    emoji: '💜',
    colors: {
      primaryFlower: '#E6E6FA',
      secondaryFlower: '#DDA0DD',
      accentBloom: '#F5F0FF',
      skyBackground: 'linear-gradient(135deg, #F8F4FF 0%, #E6D7FF 50%, #D4AFDF 100%)',
      soilColor: '#8B4513',
      woodBorder: '#9370DB',
      woodStake: '#C8A2C8'
    }
  },
  {
    name: 'autumn-harvest',
    displayName: 'autumn harvest',
    emoji: '🍂',
    colors: {
      primaryFlower: '#D2691E',
      secondaryFlower: '#CD853F',
      accentBloom: '#FFF8DC',
      skyBackground: 'linear-gradient(135deg, #FDF5E6 0%, #DDBF86 50%, #CD853F 100%)',
      soilColor: '#8B4513',
      woodBorder: '#A0522D',
      woodStake: '#DEB887'
    }
  },
  {
    name: 'ocean-breeze',
    displayName: 'ocean breeze',
    emoji: '🌊',
    colors: {
      primaryFlower: '#87CEEB',
      secondaryFlower: '#98FB98',
      accentBloom: '#F0FFFF',
      skyBackground: 'linear-gradient(135deg, #E0F6FF 0%, #87CEEB 50%, #4682B4 100%)',
      soilColor: '#2E8B57',
      woodBorder: '#708090',
      woodStake: '#B0C4DE'
    }
  },
  {
    name: 'desert-bloom',
    displayName: 'desert bloom',
    emoji: '🌵',
    colors: {
      primaryFlower: '#FF6347',
      secondaryFlower: '#FFA07A',
      accentBloom: '#FFEFD5',
      skyBackground: 'linear-gradient(135deg, #FFEFD5 0%, #FFDAB9 50%, #DEB887 100%)',
      soilColor: '#A0522D',
      woodBorder: '#8B4513',
      woodStake: '#CD853F'
    }
  }
];

export default function GardenShed({ 
  isOpen, 
  onClose, 
  currentTheme,
  onThemeChange,
  availableFlowerBeds,
  onFlowerBedToggle,
  onFlowerBedNameChange,
  onResetGarden
}: GardenShedProps) {
  const [activeTab, setActiveTab] = useState<'themes' | 'layout' | 'notifications' | 'settings' | 'cursor' | 'typeface' | 'info'>('themes');
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings | null>(null);
  const [showPermissionPrompt, setShowPermissionPrompt] = useState(false);
  const [globalSettings, setGlobalSettings] = useState<GlobalSettings | null>(null);
  const [editingBedId, setEditingBedId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [currentCursor, setCurrentCursor] = useState('default');
  const [cursorThemes, setCursorThemes] = useState<CursorTheme[]>([]);
  const [currentFont, setCurrentFont] = useState('inter');
  const [fontsByCategory, setFontsByCategory] = useState<Record<string, GoogleFont[]>>({});

  useEffect(() => {
    if (isOpen) {
      // Load notification settings when shed opens
      const settings = notificationService.getSettings();
      setNotificationSettings(settings);
      setShowPermissionPrompt(notificationService.shouldShowPermissionPrompt());
      
      // Load global settings
      const globalSettings = settingsService.getSettings();
      setGlobalSettings(globalSettings);
      
      // Load cursor settings
      const currentCursorTheme = cursorService.getCurrentTheme();
      setCurrentCursor(currentCursorTheme);
      setCursorThemes(cursorService.getThemes());
      
      // Load font settings
      const currentFontId = fontService.getCurrentFont();
      setCurrentFont(currentFontId);
      setFontsByCategory(fontService.getFontsByCategory());
    }
  }, [isOpen]);

  const handleNotificationSettingChange = (key: keyof NotificationSettings, value: any) => {
    if (!notificationSettings) return;
    
    const updatedSettings = { ...notificationSettings, [key]: value };
    setNotificationSettings(updatedSettings);
    notificationService.saveSettings(updatedSettings);
  };

  const handleRequestNotificationPermission = async () => {
    const granted = await notificationService.requestPermission();
    if (granted) {
      setShowPermissionPrompt(false);
      handleNotificationSettingChange('enabled', true);
      notificationService.testNotification();
    }
  };

  const handleGlobalSettingChange = (key: keyof GlobalSettings, value: any) => {
    if (!globalSettings) return;
    
    const updatedSettings = { ...globalSettings, [key]: value };
    setGlobalSettings(updatedSettings);
    settingsService.saveSettings(updatedSettings);
  };

  const startEditingBedName = (id: string, currentName: string) => {
    setEditingBedId(id);
    setEditingName(currentName);
  };

  const saveEditingBedName = () => {
    if (editingBedId && editingName.trim()) {
      onFlowerBedNameChange(editingBedId, editingName.trim());
      setEditingBedId(null);
      setEditingName('');
    }
  };

  const cancelEditingBedName = () => {
    setEditingBedId(null);
    setEditingName('');
  };

  if (!isOpen) return null;

  const applyTheme = (theme: GardenTheme) => {
    const root = document.documentElement;
    Object.entries(theme.colors).forEach(([key, value]) => {
      const cssVar = key.replace(/([A-Z])/g, '-$1').toLowerCase();
      root.style.setProperty(`--${cssVar}`, value);
    });
    onThemeChange(theme.name);
  };

  return (
    <div className="fixed inset-0 z-50 transition-all duration-300 flex items-center justify-center p-8">
      {/* Blurred background */}
      <div className="absolute inset-0 bg-black/20 backdrop-blur-md" onClick={onClose} />
      
      {/* Settings panel */}
      <div className="relative garden-shed-modal backdrop-blur-2xl rounded-3xl shadow-2xl border overflow-hidden animate-in slide-in-from-top-2 duration-300 w-full max-w-4xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="garden-shed-header backdrop-blur-md p-6 border-b rounded-t-3xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl preserve-case">🏡</span>
              <div>
                <h2 className="text-xl font-bold text-green-800">garden shed</h2>
                <p className="text-sm text-green-600">tend to your garden settings</p>
              </div>
            </div>
            <Button
              onClick={onClose}
              variant="ghost"
              size="sm"
              className="text-green-700 hover:bg-green-200/50 rounded-full w-8 h-8 p-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          
          {/* Tabs */}
          <div className="flex gap-2 mt-4 flex-wrap">
            <Button
              onClick={() => setActiveTab('themes')}
              variant={activeTab === 'themes' ? 'default' : 'outline'}
              size="sm"
              className={`rounded-2xl font-medium ${activeTab === 'themes' ? 'bg-green-600 hover:bg-green-700' : 'border-green-300 text-green-700 hover:bg-green-50'}`}
            >
              <Palette className="h-4 w-4 mr-2" />
              garden themes
            </Button>
            <Button
              onClick={() => setActiveTab('layout')}
              variant={activeTab === 'layout' ? 'default' : 'outline'}
              size="sm"
              className={`rounded-2xl font-medium ${activeTab === 'layout' ? 'bg-green-600 hover:bg-green-700' : 'border-green-300 text-green-700 hover:bg-green-50'}`}
            >
              <Layout className="h-4 w-4 mr-2" />
              flower beds
            </Button>
            <Button
              onClick={() => setActiveTab('notifications')}
              variant={activeTab === 'notifications' ? 'default' : 'outline'}
              size="sm"
              className={`rounded-2xl font-medium ${activeTab === 'notifications' ? 'bg-green-600 hover:bg-green-700' : 'border-green-300 text-green-700 hover:bg-green-50'}`}
            >
              <Bell className="h-4 w-4 mr-2" />
              notifications
            </Button>
            <Button
              onClick={() => setActiveTab('settings')}
              variant={activeTab === 'settings' ? 'default' : 'outline'}
              size="sm"
              className={`rounded-2xl font-medium ${activeTab === 'settings' ? 'bg-green-600 hover:bg-green-700' : 'border-green-300 text-green-700 hover:bg-green-50'}`}
            >
              <Settings className="h-4 w-4 mr-2" />
              settings
            </Button>
            <Button
              onClick={() => setActiveTab('cursor')}
              variant={activeTab === 'cursor' ? 'default' : 'outline'}
              size="sm"
              className={`rounded-2xl font-medium ${activeTab === 'cursor' ? 'bg-green-600 hover:bg-green-700' : 'border-green-300 text-green-700 hover:bg-green-50'}`}
            >
              <MousePointer className="h-4 w-4 mr-2" />
              cursor
            </Button>
            <Button
              onClick={() => setActiveTab('typeface')}
              variant={activeTab === 'typeface' ? 'default' : 'outline'}
              size="sm"
              className={`rounded-2xl font-medium ${activeTab === 'typeface' ? 'bg-green-600 hover:bg-green-700' : 'border-green-300 text-green-700 hover:bg-green-50'}`}
            >
              <Type className="h-4 w-4 mr-2" />
              typeface
            </Button>
            <Button
              onClick={() => setActiveTab('info')}
              variant={activeTab === 'info' ? 'default' : 'outline'}
              size="sm"
              className={`rounded-2xl font-medium ${activeTab === 'info' ? 'bg-green-600 hover:bg-green-700' : 'border-green-300 text-green-700 hover:bg-green-50'}`}
            >
              <Info className="h-4 w-4 mr-2" />
              info
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1 garden-shed-content backdrop-blur-md settings-scroll">
          {activeTab === 'themes' && (
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-800 mb-4">choose your garden style</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {GARDEN_THEMES.map(theme => (
                  <div
                    key={theme.name}
                    className={`p-4 rounded-2xl border-2 cursor-pointer transition-all duration-200 ${
                      currentTheme === theme.name 
                        ? 'border-green-500 bg-green-50 shadow-md' 
                        : 'border-gray-200 hover:border-green-300 hover:bg-green-25'
                    }`}
                    onClick={() => applyTheme(theme)}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-2xl preserve-case">{theme.emoji}</span>
                      <div>
                        <h4 className="font-semibold text-gray-800">{theme.displayName}</h4>
                        {currentTheme === theme.name && (
                          <p className="text-xs text-green-600">currently blooming 🌱</p>
                        )}
                      </div>
                    </div>
                    
                    {/* Color preview */}
                    <div className="flex gap-2">
                      <div 
                        className="w-6 h-6 rounded-full border-2 border-white shadow-sm"
                        style={{ backgroundColor: theme.colors.primaryFlower }}
                      />
                      <div 
                        className="w-6 h-6 rounded-full border-2 border-white shadow-sm"
                        style={{ backgroundColor: theme.colors.secondaryFlower }}
                      />
                      <div 
                        className="w-6 h-6 rounded-full border-2 border-white shadow-sm"
                        style={{ backgroundColor: theme.colors.accentBloom }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'layout' && (
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-800 mb-4">manage your flower beds</h3>
              
              <div className="space-y-3">
                {availableFlowerBeds.map(bed => (
                  <div 
                    key={bed.id}
                    className="flex items-center gap-3 p-3 bg-gray-50 rounded-2xl hover:bg-gray-100 transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={bed.visible}
                      onChange={() => onFlowerBedToggle(bed.id)}
                      className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                    />
                    {editingBedId === bed.id ? (
                      <div className="flex-1 flex gap-2">
                        <Input
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && saveEditingBedName()}
                          className="text-sm rounded-xl border-2"
                          autoFocus
                        />
                        <Button
                          size="sm"
                          onClick={saveEditingBedName}
                          className="h-8 w-8 p-0 bg-green-500 hover:bg-green-600 rounded-xl"
                        >
                          <Check className="h-3 w-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={cancelEditingBedName}
                          className="h-8 w-8 p-0 rounded-xl"
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    ) : (
                      <>
                        <label className="flex-1 text-gray-800 cursor-pointer">
                          {bed.name}
                        </label>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => startEditingBedName(bed.id, bed.name)}
                          className="h-6 w-6 p-0 text-gray-400 hover:text-gray-600"
                        >
                          <Edit3 className="h-3 w-3" />
                        </Button>
                      </>
                    )}
                    
                    <span className={`text-sm ${bed.visible ? 'text-green-600' : 'text-gray-400'}`}>
                      {bed.visible ? 'blooming' : 'dormant'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="space-y-5">
              <h3 className="font-semibold text-gray-800 mb-4">🔔 notification settings</h3>
              
              {showPermissionPrompt && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 mb-4">
                  <div className="flex items-start gap-3">
                    <Bell className="h-5 w-5 text-yellow-600 mt-0.5" />
                    <div className="flex-1">
                      <h4 className="font-medium text-yellow-800 mb-1">enable notifications</h4>
                      <p className="text-sm text-yellow-700 mb-3">
                        receive daily quotes, reminders, and schedule alerts
                      </p>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={handleRequestNotificationPermission}
                          className="bg-yellow-500 hover:bg-yellow-600 rounded-2xl"
                        >
                          enable notifications
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setShowPermissionPrompt(false)}
                          className="rounded-2xl"
                        >
                          maybe later
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {notificationSettings && (
                <div className="space-y-4">
                  {/* Master notification toggle */}
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-2xl">
                    <div>
                      <h4 className="font-medium text-gray-800">notifications enabled</h4>

                    </div>
                    <Switch
                      checked={notificationSettings.enabled}
                      onCheckedChange={(checked) => handleNotificationSettingChange('enabled', checked)}
                    />
                  </div>

                  {notificationSettings.enabled && (
                    <>
                      {/* Daily quotes */}
                      <div className="flex items-center justify-between p-3 bg-purple-50 rounded-2xl">
                        <div>
                          <h4 className="font-medium text-purple-800">daily inspiration</h4>
                          <p className="text-sm text-purple-600">receive fresh quotes each day</p>
                        </div>
                        <Switch
                          checked={notificationSettings.dailyQuote}
                          onCheckedChange={(checked) => handleNotificationSettingChange('dailyQuote', checked)}
                        />
                      </div>

                      {/* Intention reminders */}
                      <div className="flex items-center justify-between p-3 bg-green-50 rounded-2xl">
                        <div>
                          <h4 className="font-medium text-green-800">intention reminders</h4>
                          <p className="text-sm text-green-600">remind you to set daily intentions</p>
                        </div>
                        <Switch
                          checked={notificationSettings.intentionReminder}
                          onCheckedChange={(checked) => handleNotificationSettingChange('intentionReminder', checked)}
                        />
                      </div>

                      {/* Schedule alerts */}
                      <div className="flex items-center justify-between p-3 bg-blue-50 rounded-2xl">
                        <div>
                          <h4 className="font-medium text-blue-800">schedule alerts</h4>
                          <p className="text-sm text-blue-600">notifications before scheduled activities</p>
                        </div>
                        <Switch
                          checked={notificationSettings.scheduleAlerts}
                          onCheckedChange={(checked) => handleNotificationSettingChange('scheduleAlerts', checked)}
                        />
                      </div>

                      {/* Fitness reminders */}
                      <div className="flex items-center justify-between p-3 bg-orange-50 rounded-2xl">
                        <div>
                          <h4 className="font-medium text-orange-800">fitness reminders</h4>
                          <p className="text-sm text-orange-600">motivation for your workout routine</p>
                        </div>
                        <Switch
                          checked={notificationSettings.fitnessReminders}
                          onCheckedChange={(checked) => handleNotificationSettingChange('fitnessReminders', checked)}
                        />
                      </div>

                      {/* Test notification */}
                      <div className="pt-4 border-t border-gray-200">
                        <Button
                          onClick={() => notificationService.testNotification()}
                          variant="outline"
                          size="sm"
                          className="w-full rounded-2xl border-dashed border-gray-400 text-gray-700 hover:bg-gray-50"
                        >
                          test notification
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-5">
              <h3 className="font-semibold text-gray-800 mb-4">garden settings</h3>
              
              {globalSettings && (
                <div className="space-y-4">
                  {/* Show Past Events */}
                  <div className="flex items-center justify-between p-3 bg-blue-50 rounded-2xl">
                    <div>
                      <h4 className="font-medium text-blue-800">show past events</h4>

                    </div>
                    <Switch
                      checked={globalSettings.showPastEvents}
                      onCheckedChange={(checked) => handleGlobalSettingChange('showPastEvents', checked)}
                    />
                  </div>

                  {/* Show Completed Items */}
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-2xl">
                    <div>
                      <h4 className="font-medium text-green-800">show completed items</h4>

                    </div>
                    <Switch
                      checked={globalSettings.showCompletedItems}
                      onCheckedChange={(checked) => handleGlobalSettingChange('showCompletedItems', checked)}
                    />
                  </div>

                  <div className="pt-3 border-t border-gray-200">

                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'cursor' && (
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-800 mb-4">customize your cursor</h3>
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {cursorThemes.map(theme => (
                  <div
                    key={theme.id}
                    className={`p-4 rounded-2xl border-2 cursor-pointer transition-all duration-200 text-center ${
                      currentCursor === theme.id 
                        ? 'border-green-500 bg-green-50 shadow-md' 
                        : 'border-gray-200 hover:border-green-300 hover:bg-green-25'
                    }`}
                    onClick={() => {
                      setCurrentCursor(theme.id);
                      cursorService.setTheme(theme.id);
                    }}
                  >
                    <div className="text-2xl mb-2 preserve-case">{theme.emoji}</div>
                    <h4 className="font-medium text-sm text-gray-800 mb-1">{theme.name}</h4>
                    <p className="text-xs text-gray-600">{theme.description}</p>
                  </div>
                ))}
              </div>
              

            </div>
          )}

          {activeTab === 'typeface' && (
            <div className="space-y-6">
              <h3 className="font-semibold text-gray-800 mb-4">choose your typeface</h3>
              
              <div className="space-y-4">
                <Select
                  value={currentFont}
                  onValueChange={async (fontId) => {
                    setCurrentFont(fontId);
                    await fontService.setFont(fontId);
                  }}
                >
                  <SelectTrigger className="w-full bg-white/60 backdrop-blur-sm border-gray-300/50">
                    <SelectValue placeholder="select a font" />
                  </SelectTrigger>
                  <SelectContent className="max-h-80">
                    {fontService.getFonts().map((font) => (
                      <SelectItem key={font.id} value={font.id} className="py-3">
                        <div className="flex flex-col items-start">
                          <div className="flex items-center gap-2">
                            <span className="font-medium" style={{ fontFamily: `'${font.family}', ${font.category === 'serif' ? 'serif' : 'sans-serif'}` }}>
                              {font.name}
                            </span>
                            <span className="text-xs px-2 py-0.5 bg-gray-100 rounded-full text-gray-600 capitalize">
                              {font.category.replace('-', ' ')}
                            </span>
                          </div>
                          <span className="text-xs text-gray-500">{font.description}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="mt-6 p-4 bg-gradient-to-br from-blue-50/60 to-purple-50/60 rounded-2xl backdrop-blur-sm border border-blue-200/30">
                <p className="text-sm text-gray-700 mb-2" style={{ fontFamily: `var(--font-family, 'Inter')` }}>
                  <strong>Preview:</strong> The quick brown fox jumps over the lazy dog. 
                  This text demonstrates how your selected typeface will look throughout the garden interface.
                </p>
                <p className="text-xs text-gray-500">
                  fonts load seamlessly and apply to the entire interface
                </p>
              </div>
            </div>
          )}

          {activeTab === 'info' && (
            <div className="space-y-5">
              <div className="text-center space-y-4">
                <div className="text-6xl mb-4">🌸</div>
                <div>
                  <h3 className="text-xl font-bold text-green-800 mb-2">garden of my mind</h3>
                  <p className="text-sm text-green-600 mb-4">version 1.0</p>
                </div>
                
                <div className="space-y-3 text-sm text-gray-600">
                  <p>your personal digital garden for mindful productivity</p>
                  
                  <div className="space-y-2">
                    <p><strong>flower beds:</strong> drag to arrange your space</p>
                    <p><strong>resize:</strong> drag the corner handle</p>
                    <p><strong>schedule:</strong> full calendar with custom events</p>
                    <p><strong>notes:</strong> sticky note for quick thoughts</p>
                    <p><strong>themes:</strong> choose your garden's aesthetic</p>
                  </div>
                </div>
                
                <div className="pt-4 border-t border-gray-200">
                  <p className="text-xs text-gray-500">
                    made with care + ❤️ by anika b.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="garden-shed-footer backdrop-blur-md p-4 flex justify-between items-center rounded-b-3xl">
          <Button
            onClick={onResetGarden}
            variant="outline"
            size="sm"
            className="garden-shed-reset-button rounded-2xl font-medium backdrop-blur-sm"
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            reset garden
          </Button>
          
          <Button
            onClick={onClose}
            variant="default"
            size="sm"
            className="garden-shed-close-button rounded-2xl font-medium backdrop-blur-sm"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            back to garden
          </Button>
        </div>
      </div>
    </div>
  );
}