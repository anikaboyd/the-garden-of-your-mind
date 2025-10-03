import React, { useState, useEffect } from 'react';
import FlowerBed, { FlowerBedProps } from '../FlowerBed';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Calendar } from '../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Textarea } from '../ui/textarea';
import { settingsService } from '../services/SettingsService';
import { 
  Plus, 
  Edit3, 
  Trash2, 
  CalendarDays, 
  Clock, 
  Tag, 
  ChevronDown,
  Copy,
  Check
} from 'lucide-react';
// Using native Date methods instead of date-fns for simplicity

interface ScheduleActivity {
  id: string;
  title: string;
  description?: string;
  date: string; // YYYY-MM-DD format
  startTime: string; // HH:MM format
  endTime?: string; // HH:MM format
  tags: string[];
  priority: 'low' | 'medium' | 'high';
  completed: boolean;
  recurring?: {
    type: 'daily' | 'weekly' | 'monthly';
    interval: number; // every X days/weeks/months
    endDate?: string; // when to stop recurring
  };
}

interface ActivityTag {
  id: string;
  name: string;
  color: string;
  emoji: string;
}

const DEFAULT_TAGS: ActivityTag[] = [
  { id: 'work', name: 'work', color: 'bg-blue-100 text-blue-800 border-blue-200', emoji: '💼' },
  { id: 'personal', name: 'personal', color: 'bg-green-100 text-green-800 border-green-200', emoji: '🌱' },
  { id: 'health', name: 'health', color: 'bg-red-100 text-red-800 border-red-200', emoji: '❤️' },
  { id: 'learning', name: 'learning', color: 'bg-purple-100 text-purple-800 border-purple-200', emoji: '📚' },
  { id: 'social', name: 'social', color: 'bg-yellow-100 text-yellow-800 border-yellow-200', emoji: '👥' },
  { id: 'creative', name: 'creative', color: 'bg-pink-100 text-pink-800 border-pink-200', emoji: '🎨' },
  { id: 'maintenance', name: 'maintenance', color: 'bg-gray-100 text-gray-800 border-gray-200', emoji: '🔧' }
];

interface EnhancedScheduleFlowerBedProps extends Omit<FlowerBedProps, 'children' | 'title' | 'flowers'> {}

export default function EnhancedScheduleFlowerBed(props: EnhancedScheduleFlowerBedProps) {
  const [activities, setActivities] = useState<ScheduleActivity[]>([]);
  const [availableTags, setAvailableTags] = useState<ActivityTag[]>(DEFAULT_TAGS);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isAddingActivity, setIsAddingActivity] = useState(false);
  const [editingActivity, setEditingActivity] = useState<string | null>(null);
  const [newActivity, setNewActivity] = useState<Partial<ScheduleActivity>>({
    title: '',
    description: '',
    startTime: '09:00',
    tags: [],
    priority: 'medium',
    completed: false
  });
  const [viewMode, setViewMode] = useState<'today' | 'week' | 'custom'>('today');
  const [scrollContainer, setScrollContainer] = useState<HTMLDivElement | null>(null);
  const [showPastEvents, setShowPastEvents] = useState(true);
  const [customTags, setCustomTags] = useState<ActivityTag[]>([]);
  const [hiddenTags, setHiddenTags] = useState<string[]>([]);
  const [isManagingTags, setIsManagingTags] = useState(false);

  useEffect(() => {
    // Load activities from localStorage
    const saved = localStorage.getItem('enhanced-schedule-activities');
    if (saved) {
      try {
        setActivities(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load activities:', e);
      }
    }

    // Load custom tags
    const savedTags = localStorage.getItem('schedule-tags');
    if (savedTags) {
      try {
        const customTags = JSON.parse(savedTags);
        setAvailableTags([...DEFAULT_TAGS, ...customTags]);
      } catch (e) {
        console.error('Failed to load tags:', e);
      }
    }

    // Load global settings
    const globalSettings = settingsService.getSettings();
    setShowPastEvents(globalSettings.showPastEvents);

    // Listen for settings changes
    const handleSettingsChange = (event: any) => {
      setShowPastEvents(event.detail.showPastEvents);
    };

    window.addEventListener('gardenSettingsChanged', handleSettingsChange);

    // Load custom tags and hidden tags
    const savedCustomTags = localStorage.getItem('schedule-custom-tags');
    if (savedCustomTags) {
      try {
        setCustomTags(JSON.parse(savedCustomTags));
      } catch (e) {
        console.error('Failed to load custom tags:', e);
      }
    }

    const savedHiddenTags = localStorage.getItem('schedule-hidden-tags');
    if (savedHiddenTags) {
      try {
        setHiddenTags(JSON.parse(savedHiddenTags));
      } catch (e) {
        console.error('Failed to load hidden tags:', e);
      }
    }

    // Set up time update
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000); // Update every minute

    // Auto-scroll to current time after initial load
    setTimeout(() => {
      scrollToCurrentTime();
    }, 500);

    return () => {
      clearInterval(timer);
      window.removeEventListener('gardenSettingsChanged', handleSettingsChange);
    };
  }, []);

  const saveActivities = (newActivities: ScheduleActivity[]) => {
    setActivities(newActivities);
    localStorage.setItem('enhanced-schedule-activities', JSON.stringify(newActivities));
  };

  const formatTime = (timeString: string) => {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'pm' : 'am';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const getTodaysActivities = () => {
    const today = selectedDate.toISOString().split('T')[0];
    return activities
      .filter(activity => activity.date === today)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  };

  const getCurrentActivity = () => {
    const now = currentTime;
    const currentTimeStr = now.toTimeString().slice(0, 5); // HH:MM
    const today = now.toISOString().split('T')[0];
    
    return getTodaysActivities().find(activity => {
      if (activity.date !== today) return false;
      
      const startTime = activity.startTime;
      const endTime = activity.endTime || '23:59';
      
      return currentTimeStr >= startTime && currentTimeStr <= endTime;
    });
  };

  const getNextActivity = () => {
    const now = currentTime;
    const currentTimeStr = now.toTimeString().slice(0, 5); // HH:MM
    const today = now.toISOString().split('T')[0];
    
    return getTodaysActivities().find(activity => {
      if (activity.date !== today) return false;
      return activity.startTime > currentTimeStr;
    });
  };

  const handleAddActivity = () => {
    if (!newActivity.title?.trim()) return;

    const activity: ScheduleActivity = {
      id: Date.now().toString(),
      title: newActivity.title.trim().toLowerCase(),
      description: newActivity.description?.trim().toLowerCase() || '',
      date: selectedDate.toISOString().split('T')[0],
      startTime: newActivity.startTime || '09:00',
      endTime: newActivity.endTime,
      tags: newActivity.tags || [],
      priority: newActivity.priority || 'medium',
      completed: false
    };

    saveActivities([...activities, activity]);
    setNewActivity({
      title: '',
      description: '',
      startTime: '09:00',
      tags: [],
      priority: 'medium',
      completed: false
    });
    setIsAddingActivity(false);
  };

  const handleEditActivity = (activityId: string) => {
    const activity = activities.find(a => a.id === activityId);
    if (activity) {
      setNewActivity(activity);
      setEditingActivity(activityId);
      setIsAddingActivity(true);
    }
  };

  const handleUpdateActivity = () => {
    if (!editingActivity || !newActivity.title?.trim()) return;

    const updatedActivities = activities.map(activity => 
      activity.id === editingActivity 
        ? {
            ...activity,
            title: newActivity.title!.trim().toLowerCase(),
            description: newActivity.description?.trim().toLowerCase() || '',
            startTime: newActivity.startTime || activity.startTime,
            endTime: newActivity.endTime,
            tags: newActivity.tags || [],
            priority: newActivity.priority || 'medium'
          }
        : activity
    );

    saveActivities(updatedActivities);
    setNewActivity({
      title: '',
      description: '',
      startTime: '09:00',
      tags: [],
      priority: 'medium',
      completed: false
    });
    setIsAddingActivity(false);
    setEditingActivity(null);
  };

  const handleDeleteActivity = (activityId: string) => {
    const updatedActivities = activities.filter(a => a.id !== activityId);
    saveActivities(updatedActivities);
  };

  const scrollToCurrentTime = () => {
    if (!scrollContainer) return;
    
    const currentActivity = getCurrentActivity();
    if (currentActivity) {
      const currentElement = scrollContainer.querySelector(`[data-activity-id="${currentActivity.id}"]`) as HTMLElement;
      if (currentElement) {
        // Add highlight animation
        currentElement.classList.add('schedule-scroll-to-current');
        setTimeout(() => {
          currentElement.classList.remove('schedule-scroll-to-current');
        }, 2000);

        // Scroll to element
        currentElement.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
          inline: 'nearest'
        });
      }
    } else {
      // If no current activity, scroll to next upcoming activity
      const nextActivity = getNextActivity();
      if (nextActivity) {
        const nextElement = scrollContainer.querySelector(`[data-activity-id="${nextActivity.id}"]`) as HTMLElement;
        if (nextElement) {
          nextElement.classList.add('schedule-scroll-to-current');
          setTimeout(() => {
            nextElement.classList.remove('schedule-scroll-to-current');
          }, 2000);

          nextElement.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
            inline: 'nearest'
          });
        }
      }
    }
  };



  const getFilteredActivities = () => {
    const activities = getTodaysActivities();
    if (showPastEvents) return activities;
    
    const now = currentTime.toTimeString().slice(0, 5);
    const today = currentTime.toISOString().split('T')[0];
    
    return activities.filter(activity => {
      if (activity.date !== today) return true;
      return activity.startTime >= now || activity.completed === false;
    });
  };

  const handleToggleComplete = (activityId: string) => {
    const updatedActivities = activities.map(activity =>
      activity.id === activityId
        ? { ...activity, completed: !activity.completed }
        : activity
    );
    saveActivities(updatedActivities);
  };

  const handleDuplicateActivity = (activityId: string) => {
    const activity = activities.find(a => a.id === activityId);
    if (activity) {
      const duplicate: ScheduleActivity = {
        ...activity,
        id: Date.now().toString(),
        title: `${activity.title} (copy)`,
        completed: false
      };
      saveActivities([...activities, duplicate]);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-l-red-400/60 bg-red-50/50 backdrop-blur-md';
      case 'medium': return 'border-l-yellow-400/60 bg-yellow-50/50 backdrop-blur-md';
      case 'low': return 'border-l-green-400/60 bg-green-50/50 backdrop-blur-md';
      default: return 'border-l-gray-400/60 bg-gray-50/50 backdrop-blur-md';
    }
  };

  const getTagById = (tagId: string) => {
    const allTags = [...availableTags, ...customTags];
    return allTags.find(tag => tag.id === tagId);
  };

  const getVisibleTags = () => {
    const allTags = [...availableTags, ...customTags];
    return allTags.filter(tag => !hiddenTags.includes(tag.id));
  };

  const toggleTagVisibility = (tagId: string) => {
    const newHiddenTags = hiddenTags.includes(tagId)
      ? hiddenTags.filter(id => id !== tagId)
      : [...hiddenTags, tagId];
    
    setHiddenTags(newHiddenTags);
    localStorage.setItem('schedule-hidden-tags', JSON.stringify(newHiddenTags));
  };

  const addCustomTag = (name: string, color: string, emoji: string) => {
    const newTag: ActivityTag = {
      id: `custom-${Date.now()}`,
      name: name.toLowerCase(),
      color,
      emoji
    };
    
    const updatedCustomTags = [...customTags, newTag];
    setCustomTags(updatedCustomTags);
    localStorage.setItem('schedule-custom-tags', JSON.stringify(updatedCustomTags));
  };

  const deleteCustomTag = (tagId: string) => {
    const updatedCustomTags = customTags.filter(tag => tag.id !== tagId);
    setCustomTags(updatedCustomTags);
    localStorage.setItem('schedule-custom-tags', JSON.stringify(updatedCustomTags));
    
    // Also remove from hidden tags if present
    const updatedHiddenTags = hiddenTags.filter(id => id !== tagId);
    setHiddenTags(updatedHiddenTags);
    localStorage.setItem('schedule-hidden-tags', JSON.stringify(updatedHiddenTags));
  };

  const todaysActivities = getTodaysActivities();
  const filteredActivities = getFilteredActivities();
  const currentActivity = getCurrentActivity();
  const nextActivity = getNextActivity();

  return (
    <FlowerBed
      {...props}
      title="schedule"
      flowers="📅"
    >
      <div className="space-y-4">
        {/* View Mode Selector */}
        <div className="flex gap-2 mb-4">
          <Button
            size="sm"
            variant={viewMode === 'today' ? 'default' : 'outline'}
            onClick={() => setViewMode('today')}
            className="rounded-2xl garden-button garden-sm"
          >
            today
          </Button>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                size="sm"
                variant="outline"
                className="rounded-2xl garden-button garden-sm bg-white/70 backdrop-blur-sm border-green-300/60 text-green-700 hover:bg-green-50/80"
              >
                <CalendarDays className="h-3 w-3 mr-1" />
                {selectedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(date) => date && setSelectedDate(date)}
                initialFocus
              />
            </PopoverContent>
          </Popover>
          
          {/* Settings */}
          <Button
            size="sm"
            variant="ghost"
            onClick={scrollToCurrentTime}
            className="rounded-2xl garden-button garden-ghost garden-sm"
            title="scroll to current time"
          >
            <Clock className="h-3 w-3" />
          </Button>
        </div>

        {/* Current/Next Activity Highlights */}
        {currentActivity && (
          <div className="bg-green-100/60 border border-green-300/40 rounded-2xl p-3 text-center backdrop-blur-md">
            <h3 className="text-sm font-semibold text-green-800 mb-1">🌞 currently happening</h3>
            <p className="text-green-700 font-medium">{currentActivity.title}</p>
            <div className="flex justify-center gap-1 mt-1">
              {currentActivity.tags.map(tagId => {
                const tag = getTagById(tagId);
                return tag ? (
                  <span key={tagId} className="text-xs">
                    {tag.emoji}
                  </span>
                ) : null;
              })}
            </div>
          </div>
        )}

        {nextActivity && (
          <div className="bg-blue-50/60 border border-blue-200/40 rounded-2xl p-3 text-center backdrop-blur-md">
            <h4 className="text-xs font-semibold text-blue-800 mb-1">🌱 coming up</h4>
            <p className="text-sm text-blue-700 font-medium">{nextActivity.title}</p>
            <p className="text-xs text-blue-600 preserve-case">at {formatTime(nextActivity.startTime).toLowerCase()}</p>
          </div>
        )}

        {/* Activities List */}
        <div 
          ref={setScrollContainer}
          className="space-y-2 max-h-64 overflow-y-auto schedule-container relative"
        >
          {/* Current time indicator line */}
          {currentActivity && (
            <div className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-green-500 to-transparent current-time-pulse z-10 pointer-events-none" 
                 style={{ 
                   top: `${filteredActivities.findIndex(a => a.id === currentActivity.id) * 80 + 40}px` 
                 }} 
            />
          )}
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-semibold text-gray-700">
              🗓️ {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).toLowerCase()}
            </h4>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">
                {showPastEvents ? todaysActivities.length : filteredActivities.length} activities
              </span>
              {!showPastEvents && todaysActivities.length > filteredActivities.length && (
                <span className="text-xs text-gray-400">
                  ({todaysActivities.length - filteredActivities.length} hidden)
                </span>
              )}
            </div>
          </div>

          {filteredActivities.length === 0 ? (
            <div className="text-center py-6 text-gray-500">
              <p className="text-sm">no activities scheduled</p>
              <p className="text-xs mt-1">add your first activity below 🌱</p>
            </div>
          ) : (
            filteredActivities.map(activity => {
              const isCurrentActivity = currentActivity?.id === activity.id;
              const isPastActivity = (() => {
                const now = currentTime.toTimeString().slice(0, 5);
                const today = currentTime.toISOString().split('T')[0];
                return activity.date === today && activity.startTime < now && !isCurrentActivity;
              })();

              return (
                <div 
                  key={activity.id}
                  data-activity-id={activity.id}
                  className={`p-3 rounded-2xl border-l-4 transition-all duration-300 ${
                    isCurrentActivity 
                      ? 'border-l-green-500/70 bg-green-100/60 shadow-md backdrop-blur-md' 
                      : isPastActivity
                      ? getPriorityColor(activity.priority) + ' opacity-60'
                      : getPriorityColor(activity.priority)
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={activity.completed}
                      onChange={() => handleToggleComplete(activity.id)}
                      className="mt-1 w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                    />
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`font-medium text-sm ${
                          activity.completed ? 'line-through text-gray-500' : 
                          isCurrentActivity ? 'text-green-800' : 'text-gray-800'
                        }`}>
                          {activity.title}
                        </span>
                        {activity.priority === 'high' && (
                          <span className="text-red-500 text-xs">⚡</span>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <span className="preserve-case">
                          {formatTime(activity.startTime)}
                          {activity.endTime && ` - ${formatTime(activity.endTime)}`}
                        </span>
                        {activity.tags.length > 0 && (
                          <div className="flex gap-1">
                            {activity.tags.map(tagId => {
                              const tag = getTagById(tagId);
                              return tag ? (
                                <Badge
                                  key={tagId}
                                  variant="outline"
                                  className={`text-xs px-1 py-0 ${tag.color} border rounded-full`}
                                >
                                  {tag.emoji} {tag.name}
                                </Badge>
                              ) : null;
                            })}
                          </div>
                        )}
                      </div>
                      
                      {activity.description && (
                        <p className="text-xs text-gray-600 mt-1 italic">
                          {activity.description}
                        </p>
                      )}
                    </div>

                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDuplicateActivity(activity.id)}
                        className="h-6 w-6 p-0 text-gray-400 hover:text-gray-600"
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEditActivity(activity.id)}
                        className="h-6 w-6 p-0 text-gray-400 hover:text-blue-600"
                      >
                        <Edit3 className="h-3 w-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDeleteActivity(activity.id)}
                        className="h-6 w-6 p-0 text-gray-400 hover:text-red-600"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Add Activity Form */}
        {isAddingActivity ? (
          <div className="space-y-3 p-4 bg-white/30 rounded-2xl border-2 border-dashed border-gray-300/40 backdrop-blur-md">
            <h4 className="font-medium text-gray-800">
              {editingActivity ? '✏️ edit activity' : '➕ add new activity'}
            </h4>
            
            <Input
              value={newActivity.title || ''}
              onChange={(e) => setNewActivity({ ...newActivity, title: e.target.value })}
              placeholder="activity title..."
              className="rounded-xl"
            />
            
            <Textarea
              value={newActivity.description || ''}
              onChange={(e) => setNewActivity({ ...newActivity, description: e.target.value })}
              placeholder="description (optional)..."
              className="rounded-xl text-sm"
              rows={2}
            />
            
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-gray-600">start time</label>
                <Input
                  type="time"
                  value={newActivity.startTime || '09:00'}
                  onChange={(e) => setNewActivity({ ...newActivity, startTime: e.target.value })}
                  className="rounded-xl"
                />
              </div>
              <div>
                <label className="text-xs text-gray-600">end time (optional)</label>
                <Input
                  type="time"
                  value={newActivity.endTime || ''}
                  onChange={(e) => setNewActivity({ ...newActivity, endTime: e.target.value })}
                  className="rounded-xl"
                />
              </div>
            </div>
            
            <div>
              <label className="text-xs text-gray-600">priority</label>
              <Select
                value={newActivity.priority || 'medium'}
                onValueChange={(value) => setNewActivity({ ...newActivity, priority: value as any })}
              >
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">🟢 low</SelectItem>
                  <SelectItem value="medium">🟡 medium</SelectItem>
                  <SelectItem value="high">🔴 high</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs text-gray-600">tags</label>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setIsManagingTags(!isManagingTags)}
                  className="h-5 w-5 p-0 text-gray-400 hover:text-gray-600"
                >
                  <Tag className="h-3 w-3" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-1 mt-1">
                {getVisibleTags().map(tag => (
                  <Badge
                    key={tag.id}
                    variant={newActivity.tags?.includes(tag.id) ? 'default' : 'outline'}
                    className={`cursor-pointer text-xs ${tag.color} border`}
                    onClick={() => {
                      const currentTags = newActivity.tags || [];
                      const updatedTags = currentTags.includes(tag.id)
                        ? currentTags.filter(id => id !== tag.id)
                        : [...currentTags, tag.id];
                      setNewActivity({ ...newActivity, tags: updatedTags });
                    }}
                  >
                    {tag.emoji} {tag.name}
                  </Badge>
                ))}
              </div>
              
              {/* Tag management panel */}
              {isManagingTags && (
                <div className="mt-3 p-4 bg-gradient-to-br from-blue-50/40 to-purple-50/40 rounded-xl backdrop-blur-md border border-blue-200/20">
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-sm font-medium text-gray-700">customize tags</div>
                    <Button
                      size="sm"
                      onClick={() => {
                        // Add new tag functionality
                        const name = prompt('tag name:');
                        if (name) {
                          const colors = ['bg-blue-100 text-blue-800', 'bg-green-100 text-green-800', 'bg-purple-100 text-purple-800', 'bg-pink-100 text-pink-800', 'bg-yellow-100 text-yellow-800'];
                          const emojis = ['⭐', '🎯', '💡', '🚀', '🔥', '✨', '🌟', '💎', '🎨', '📚'];
                          addCustomTag(name, colors[Math.floor(Math.random() * colors.length)], emojis[Math.floor(Math.random() * emojis.length)]);
                        }
                      }}
                      className="h-7 px-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-xs"
                    >
                      + new tag
                    </Button>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2">
                    {[...availableTags, ...customTags].map(tag => (
                      <div key={tag.id} className={`p-2 rounded-lg border transition-all backdrop-blur-sm ${hiddenTags.includes(tag.id) ? 'opacity-40 bg-gray-50/60' : 'bg-white/40 hover:bg-white/60'}`}>
                        <div className="flex items-center justify-between">
                          <Badge className={`text-xs ${tag.color} border-0`}>
                            {tag.emoji} {tag.name}
                          </Badge>
                          <div className="flex gap-1">
                            <button
                              onClick={() => toggleTagVisibility(tag.id)}
                              className={`text-xs p-1 rounded transition-colors ${hiddenTags.includes(tag.id) ? 'text-gray-400 hover:text-gray-600' : 'text-blue-500 hover:text-blue-700'}`}
                            >
                              {hiddenTags.includes(tag.id) ? '👁️' : '✓'}
                            </button>
                            {tag.id.startsWith('custom-') && (
                              <button
                                onClick={() => deleteCustomTag(tag.id)}
                                className="text-xs p-1 text-red-400 hover:text-red-600 transition-colors"
                              >
                                ×
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={editingActivity ? handleUpdateActivity : handleAddActivity}
                className="bg-green-500 hover:bg-green-600 rounded-xl"
              >
                {editingActivity ? 'update' : 'add'} activity
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setIsAddingActivity(false);
                  setEditingActivity(null);
                  setNewActivity({
                    title: '',
                    description: '',
                    startTime: '09:00',
                    tags: [],
                    priority: 'medium',
                    completed: false
                  });
                }}
                className="rounded-xl"
              >
                cancel
              </Button>
            </div>
          </div>
        ) : (
          <Button
            onClick={() => setIsAddingActivity(true)}
            variant="outline"
            className="w-full border-dashed border-green-400 text-green-700 hover:bg-green-50 rounded-2xl"
          >
            <Plus className="h-4 w-4 mr-2" />
            add activity 🌱
          </Button>
        )}
      </div>
    </FlowerBed>
  );
}