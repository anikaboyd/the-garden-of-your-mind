import React, { useState, useEffect } from 'react';
import FlowerBed, { FlowerBedProps } from '../FlowerBed';
import { Checkbox } from '../ui/checkbox';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Plus, X, Edit3 } from 'lucide-react';
import { settingsService } from '../services/SettingsService';

interface ChecklistItem {
  id: string;
  text: string;
  checked: boolean;
  recurring: boolean;
}

interface WeeklyChecklistFlowerBedProps extends Omit<FlowerBedProps, 'children' | 'title' | 'flowers'> {}

export default function WeeklyChecklistFlowerBed(props: WeeklyChecklistFlowerBedProps) {
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [newItemText, setNewItemText] = useState('');
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [showCompletedItems, setShowCompletedItems] = useState(true);
  const [showPastEvents, setShowPastEvents] = useState(true);
  const [editingItem, setEditingItem] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');

  useEffect(() => {
    // Load from localStorage
    const saved = localStorage.getItem('weekly-checklist');
    const savedWeek = localStorage.getItem('weekly-checklist-week');
    const currentWeek = getWeekNumber(new Date());
    
    if (saved && savedWeek === currentWeek.toString()) {
      setItems(JSON.parse(saved));
    } else {
      // Reset for new week, but keep recurring items
      const defaultItems: ChecklistItem[] = [
        { id: '1', text: 'exercise 3 times', checked: false, recurring: true },
        { id: '2', text: 'meal prep for the week', checked: false, recurring: true },
        { id: '3', text: 'clean and organize home', checked: false, recurring: true },
        { id: '4', text: 'connect with friends/family', checked: false, recurring: true },
        { id: '5', text: 'learn something new', checked: false, recurring: true }
      ];
      setItems(defaultItems);
      localStorage.setItem('weekly-checklist', JSON.stringify(defaultItems));
      localStorage.setItem('weekly-checklist-week', currentWeek.toString());
    }

    // Load global settings
    const globalSettings = settingsService.getSettings();
    setShowCompletedItems(globalSettings.showCompletedItems);
    setShowPastEvents(globalSettings.showPastEvents);

    // Listen for settings changes
    const handleSettingsChange = (event: any) => {
      setShowCompletedItems(event.detail.showCompletedItems);
      setShowPastEvents(event.detail.showPastEvents);
    };

    window.addEventListener('gardenSettingsChanged', handleSettingsChange);

    return () => {
      window.removeEventListener('gardenSettingsChanged', handleSettingsChange);
    };
  }, []);

  const getWeekNumber = (date: Date) => {
    const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
    const pastDaysOfYear = (date.getTime() - firstDayOfYear.getTime()) / 86400000;
    return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
  };

  const saveItems = (newItems: ChecklistItem[]) => {
    setItems(newItems);
    localStorage.setItem('weekly-checklist', JSON.stringify(newItems));
  };

  const toggleItem = (id: string) => {
    const newItems = items.map(item => 
      item.id === id ? { ...item, checked: !item.checked } : item
    );
    saveItems(newItems);
    
    // Add blooming animation to the entire flower bed
    const bedElement = document.querySelector(`[data-flower-bed-id="${props.id}"]`);
    if (bedElement) {
      bedElement.classList.add('blooming');
      setTimeout(() => {
        bedElement.classList.remove('blooming');
      }, 800);
    }
  };

  const addItem = () => {
    if (newItemText.trim()) {
      const newItem: ChecklistItem = {
        id: Date.now().toString(),
        text: newItemText.trim().toLowerCase(),
        checked: false,
        recurring: false
      };
      saveItems([...items, newItem]);
      setNewItemText('');
      setIsAddingItem(false);
    }
  };

  const removeItem = (id: string) => {
    const newItems = items.filter(item => item.id !== id);
    saveItems(newItems);
  };

  const startEditingItem = (id: string, currentText: string) => {
    setEditingItem(id);
    setEditingText(currentText);
  };

  const saveEditingItem = () => {
    if (editingText.trim() && editingItem) {
      const newItems = items.map(item => 
        item.id === editingItem ? { ...item, text: editingText.trim().toLowerCase() } : item
      );
      saveItems(newItems);
      setEditingItem(null);
      setEditingText('');
    }
  };

  const cancelEditing = () => {
    setEditingItem(null);
    setEditingText('');
  };

  const completedCount = items.filter(item => item.checked).length;
  const totalCount = items.length;
  const progressPercentage = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <FlowerBed
      {...props}
      title="weekly goals"
      flowers="📝"
    >
      <div className="space-y-5">
        {/* Progress bar */}
        <div className="text-center space-y-3 bg-gradient-to-br from-green-50/40 to-blue-50/40 rounded-2xl p-4 border border-green-200/30 backdrop-blur-md">
          <h3 className="font-semibold text-gray-800">garden progress</h3>
          <div className="w-full bg-gray-200/70 rounded-full h-4">
            <div 
              className="bg-gradient-to-r from-green-400 to-green-600 h-4 rounded-full transition-all duration-500"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
          <p className="text-sm text-gray-600 font-medium">
            {completedCount} of {totalCount} goals completed
          </p>
        </div>

        {/* Checklist items */}
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {items.filter(item => (showCompletedItems && showPastEvents) || !item.checked).map(item => (
            <div key={item.id} className="group flex items-center gap-3 p-3 bg-white/30 backdrop-blur-md rounded-2xl hover:bg-white/50 transition-all duration-200">
              <Checkbox
                checked={item.checked}
                onCheckedChange={() => toggleItem(item.id)}
                className="data-[state=checked]:bg-green-500"
              />
              
              {editingItem === item.id ? (
                <div className="flex-1 flex gap-2">
                  <Input
                    value={editingText}
                    onChange={(e) => setEditingText(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && saveEditingItem()}
                    className="text-sm rounded-xl border-2"
                    autoFocus
                  />
                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      onClick={saveEditingItem}
                      className="h-8 w-8 p-0 bg-green-500 hover:bg-green-600 rounded-xl"
                    >
                      ✓
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={cancelEditing}
                      className="h-8 w-8 p-0 rounded-xl"
                    >
                      ✕
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <span 
                    className={`flex-1 font-medium ${item.checked ? 'line-through text-gray-500' : 'text-gray-800'}`}
                  >
                    {item.text}
                    {item.recurring && <span className="text-xs text-green-600 ml-2">🔄</span>}
                  </span>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => startEditingItem(item.id, item.text)}
                      className="h-6 w-6 p-0 text-gray-400 hover:text-blue-600 bg-white/30 backdrop-blur-sm rounded-full"
                    >
                      <Edit3 className="h-3 w-3" />
                    </Button>
                    {!item.recurring && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => removeItem(item.id)}
                        className="h-6 w-6 p-0 text-gray-400 hover:text-red-600 bg-white/30 backdrop-blur-sm rounded-full"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                </>
              )}
            </div>
          ))}
        </div>

        {/* Add new item */}
        {isAddingItem ? (
          <div className="space-y-3">
            <Input
              value={newItemText}
              onChange={(e) => setNewItemText(e.target.value)}
              placeholder="what goal would you like to plant?"
              onKeyPress={(e) => e.key === 'Enter' && addItem()}
              className="rounded-2xl border-2 py-3"
              autoFocus
            />
            <div className="flex gap-3">
              <Button 
                onClick={addItem}
                size="sm"
                className="bg-green-500 hover:bg-green-600 rounded-2xl font-medium"
              >
                plant 🌱
              </Button>
              <Button 
                onClick={() => {
                  setIsAddingItem(false);
                  setNewItemText('');
                }}
                size="sm"
                variant="outline"
                className="rounded-2xl font-medium"
              >
                cancel
              </Button>
            </div>
          </div>
        ) : (
          <Button
            onClick={() => setIsAddingItem(true)}
            variant="outline"
            className="w-full border-dashed border-green-400 text-green-700 hover:bg-green-50 rounded-2xl py-3 font-medium"
          >
            <Plus className="h-4 w-4 mr-2" />
            plant a new goal 🌰
          </Button>
        )}

        {completedCount === totalCount && totalCount > 0 && (
          <div className="text-center p-4 bg-yellow-100 rounded-2xl border border-yellow-300">
            <p className="text-yellow-800 font-medium">🎉 your garden is in full bloom! 🌺🦋</p>
          </div>
        )}
      </div>
    </FlowerBed>
  );
}