import React, { useState, useEffect } from 'react';
import FlowerBed, { FlowerBedProps } from '../FlowerBed';
import { Checkbox } from '../ui/checkbox';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Plus, Edit3, Trash2 } from 'lucide-react';
import { settingsService } from '../services/SettingsService';

interface WorkoutDay {
  id: string;
  day: string;
  workout: string;
  completed: boolean;
  icon: string;
  isCustom: boolean;
}

interface FitnessFlowerBedProps extends Omit<FlowerBedProps, 'children' | 'title' | 'flowers'> {}

export default function FitnessFlowerBed(props: FitnessFlowerBedProps) {
  const [workoutPlan, setWorkoutPlan] = useState<WorkoutDay[]>([]);
  const [isAddingWorkout, setIsAddingWorkout] = useState(false);
  const [editingWorkout, setEditingWorkout] = useState<string | null>(null);
  const [newWorkout, setNewWorkout] = useState({ workout: '', icon: '💪', day: 'monday' });
  const [showCompletedWorkouts, setShowCompletedWorkouts] = useState(true);
  const [showPastEvents, setShowPastEvents] = useState(true);

  useEffect(() => {
    // Load from localStorage or set defaults
    const saved = localStorage.getItem('fitness-plan');
    const savedWeek = localStorage.getItem('fitness-plan-week');
    const currentWeek = getWeekNumber(new Date());
    
    if (saved && savedWeek === currentWeek.toString()) {
      setWorkoutPlan(JSON.parse(saved));
    } else {
      // Reset for new week
      const defaultPlan: WorkoutDay[] = [
        { id: '1', day: 'monday', workout: 'upper body strength', completed: false, icon: '💪', isCustom: false },
        { id: '2', day: 'tuesday', workout: 'cardio & mobility', completed: false, icon: '🏃‍♀️', isCustom: false },
        { id: '3', day: 'wednesday', workout: 'lower body strength', completed: false, icon: '🦵', isCustom: false },
        { id: '4', day: 'thursday', workout: 'yoga & stretching', completed: false, icon: '🧘‍♀️', isCustom: false },
        { id: '5', day: 'friday', workout: 'full body circuit', completed: false, icon: '🔥', isCustom: false },
        { id: '6', day: 'saturday', workout: 'outdoor activity', completed: false, icon: '🚴‍♀️', isCustom: false },
        { id: '7', day: 'sunday', workout: 'rest & recovery', completed: false, icon: '😌', isCustom: false }
      ];
      setWorkoutPlan(defaultPlan);
      localStorage.setItem('fitness-plan', JSON.stringify(defaultPlan));
      localStorage.setItem('fitness-plan-week', currentWeek.toString());
    }

    // Load global settings
    const globalSettings = settingsService.getSettings();
    setShowCompletedWorkouts(globalSettings.showCompletedItems);
    setShowPastEvents(globalSettings.showPastEvents);

    // Listen for settings changes
    const handleSettingsChange = (event: any) => {
      setShowCompletedWorkouts(event.detail.showCompletedItems);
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

  const toggleWorkout = (id: string) => {
    const newPlan = workoutPlan.map(day => 
      day.id === id ? { ...day, completed: !day.completed } : day
    );
    setWorkoutPlan(newPlan);
    localStorage.setItem('fitness-plan', JSON.stringify(newPlan));
    
    // Add blooming animation
    const bedElement = document.querySelector(`[data-flower-bed-id="${props.id}"]`);
    if (bedElement) {
      bedElement.classList.add('blooming');
      setTimeout(() => {
        bedElement.classList.remove('blooming');
      }, 800);
    }
  };

  const getCurrentDay = () => {
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    return days[new Date().getDay()];
  };

  const saveWorkoutPlan = (newPlan: WorkoutDay[]) => {
    setWorkoutPlan(newPlan);
    localStorage.setItem('fitness-plan', JSON.stringify(newPlan));
  };

  const handleAddWorkout = () => {
    if (!newWorkout.workout.trim()) return;

    const workout: WorkoutDay = {
      id: Date.now().toString(),
      day: newWorkout.day,
      workout: newWorkout.workout.trim().toLowerCase(),
      completed: false,
      icon: newWorkout.icon,
      isCustom: true
    };

    saveWorkoutPlan([...workoutPlan, workout]);
    setNewWorkout({ workout: '', icon: '💪', day: 'monday' });
    setIsAddingWorkout(false);
  };

  const handleEditWorkout = (workoutId: string) => {
    const workout = workoutPlan.find(w => w.id === workoutId);
    if (workout) {
      setNewWorkout({
        workout: workout.workout,
        icon: workout.icon,
        day: workout.day
      });
      setEditingWorkout(workoutId);
      setIsAddingWorkout(true);
    }
  };

  const handleUpdateWorkout = () => {
    if (!editingWorkout || !newWorkout.workout.trim()) return;

    const updatedPlan = workoutPlan.map(workout => 
      workout.id === editingWorkout
        ? {
            ...workout,
            workout: newWorkout.workout.trim().toLowerCase(),
            icon: newWorkout.icon,
            day: newWorkout.day
          }
        : workout
    );

    saveWorkoutPlan(updatedPlan);
    setNewWorkout({ workout: '', icon: '💪', day: 'monday' });
    setIsAddingWorkout(false);
    setEditingWorkout(null);
  };

  const handleDeleteWorkout = (workoutId: string) => {
    const updatedPlan = workoutPlan.filter(w => w.id !== workoutId);
    saveWorkoutPlan(updatedPlan);
  };

  const completedCount = workoutPlan.filter(day => day.completed).length;
  const totalCount = workoutPlan.length;
  const progressPercentage = (completedCount / totalCount) * 100;
  const currentDay = getCurrentDay();

  return (
    <FlowerBed
      {...props}
      title="health & fitness"
      flowers="💪"
    >
      <div className="space-y-5">
        {/* Progress overview */}
        <div className="text-center space-y-3 bg-gradient-to-br from-orange-50/40 to-red-50/40 rounded-2xl p-4 border border-orange-200/30 backdrop-blur-md">
          <h3 className="font-semibold text-gray-800">strength growth</h3>
          <div className="w-full bg-gray-200/70 rounded-full h-4">
            <div 
              className="bg-gradient-to-r from-orange-400 to-red-500 h-4 rounded-full transition-all duration-500"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
          <p className="text-sm text-gray-600 font-medium">
            {completedCount} of {totalCount} workouts completed
          </p>
        </div>

        {/* Weekly workout plan */}
        <div className="space-y-2">
          <h4 className="text-sm font-semibold text-gray-700 mb-3">this week's training</h4>
          {workoutPlan.filter(day => (showCompletedWorkouts && showPastEvents) || !day.completed).map(day => {
            const isToday = day.day === currentDay;
            
            return (
              <div 
                key={day.id}
                className={`group flex items-center gap-3 p-3 rounded-2xl transition-all backdrop-blur-md ${
                  isToday 
                    ? 'bg-orange-100/60 border border-orange-300/40 shadow-md' 
                    : day.completed
                    ? 'bg-green-50/50 border border-green-200/30'
                    : 'bg-white/30 hover:bg-white/50'
                }`}
              >
                <Checkbox
                  checked={day.completed}
                  onCheckedChange={() => toggleWorkout(day.id)}
                  className={`data-[state=checked]:bg-orange-500 ${isToday ? 'ring-2 ring-orange-300' : ''}`}
                />
                
                <div className="flex items-center gap-2 flex-1">
                  <span className="text-lg preserve-case">{day.icon}</span>
                  <div>
                    <p className={`text-sm font-medium ${isToday ? 'text-orange-800' : day.completed ? 'text-green-700 line-through' : 'text-gray-800'}`}>
                      {day.day}
                      {isToday && <span className="ml-1 text-orange-600 text-xs">• today</span>}
                    </p>
                    <p className={`text-xs ${isToday ? 'text-orange-600' : day.completed ? 'text-green-600' : 'text-gray-600'}`}>
                      {day.workout}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleEditWorkout(day.id)}
                    className="h-6 w-6 p-0 text-gray-400 hover:text-blue-600 bg-white/30 backdrop-blur-sm rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Edit3 className="h-3 w-3" />
                  </Button>
                  {day.isCustom && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDeleteWorkout(day.id)}
                      className="h-6 w-6 p-0 text-gray-400 hover:text-red-600 bg-white/30 backdrop-blur-sm rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  )}
                  {day.completed && (
                    <span className="text-green-500 text-lg preserve-case">🌟</span>
                  )}
                  {isToday && !day.completed && (
                    <span className="text-orange-500 text-lg animate-pulse preserve-case">⭐</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Add Custom Workout */}
        {isAddingWorkout ? (
          <div className="space-y-3 p-4 bg-gradient-to-br from-orange-50 to-red-50 rounded-2xl border-2 border-dashed border-orange-300">
            <h4 className="font-medium text-orange-800">
              {editingWorkout ? '✏️ edit workout' : '➕ add custom workout'}
            </h4>
            
            <Input
              value={newWorkout.workout}
              onChange={(e) => setNewWorkout({ ...newWorkout, workout: e.target.value })}
              placeholder="workout description..."
              className="rounded-xl bg-white/70 backdrop-blur-sm"
            />
            
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-orange-600">day</label>
                <select
                  value={newWorkout.day}
                  onChange={(e) => setNewWorkout({ ...newWorkout, day: e.target.value })}
                  className="w-full p-2 rounded-xl bg-white/70 backdrop-blur-sm border border-orange-200 text-sm"
                >
                  <option value="monday">monday</option>
                  <option value="tuesday">tuesday</option>
                  <option value="wednesday">wednesday</option>
                  <option value="thursday">thursday</option>
                  <option value="friday">friday</option>
                  <option value="saturday">saturday</option>
                  <option value="sunday">sunday</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-orange-600">emoji</label>
                <Input
                  value={newWorkout.icon}
                  onChange={(e) => setNewWorkout({ ...newWorkout, icon: e.target.value })}
                  placeholder="💪"
                  className="rounded-xl bg-white/70 backdrop-blur-sm placeholder:opacity-50"
                  maxLength={2}
                />
              </div>
            </div>
            
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={editingWorkout ? handleUpdateWorkout : handleAddWorkout}
                className="bg-orange-500/80 backdrop-blur-sm hover:bg-orange-600/80 rounded-xl border-0 text-white"
              >
                {editingWorkout ? 'update' : 'add'} workout 🌱
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setIsAddingWorkout(false);
                  setEditingWorkout(null);
                  setNewWorkout({ workout: '', icon: '💪', day: 'monday' });
                }}
                className="rounded-xl bg-white/70 backdrop-blur-sm border-orange-300 hover:bg-white/90"
              >
                cancel
              </Button>
            </div>
          </div>
        ) : (
          <Button
            onClick={() => setIsAddingWorkout(true)}
            variant="outline"
            className="w-full border-dashed border-orange-400/60 text-orange-700 hover:bg-orange-50/80 rounded-2xl bg-white/50 backdrop-blur-sm"
          >
            <Plus className="h-4 w-4 mr-2" />
            add custom workout 🌱
          </Button>
        )}

        {/* Motivational message */}
        <div className="text-center p-4 bg-gradient-to-r from-orange-50 to-red-50 rounded-2xl border border-orange-200">
          <p className="text-sm text-orange-800 font-medium">
            {completedCount === totalCount 
              ? "🎉 amazing! your strength is in full bloom! 💪🌺"
              : completedCount >= 4
              ? "💪 you're growing strong! keep it up! 🌱"
              : completedCount >= 2
              ? "🌿 good progress! your garden needs you! 💪"
              : "🌱 time to plant some strength seeds! 💪"
            }
          </p>
        </div>
      </div>
    </FlowerBed>
  );
}