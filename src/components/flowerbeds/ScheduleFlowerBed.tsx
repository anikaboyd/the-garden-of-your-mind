import React, { useState, useEffect } from 'react';
import FlowerBed, { FlowerBedProps } from '../FlowerBed';

interface TimeBlock {
  id: string;
  time: string;
  activity: string;
  optional: boolean;
}

interface ScheduleFlowerBedProps extends Omit<FlowerBedProps, 'children' | 'title' | 'flowers'> {}

export default function ScheduleFlowerBed(props: ScheduleFlowerBedProps) {
  const [timeBlocks, setTimeBlocks] = useState<TimeBlock[]>([]);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    // Load from localStorage or set defaults
    const saved = localStorage.getItem('schedule-blocks');
    if (saved) {
      setTimeBlocks(JSON.parse(saved));
    } else {
      const defaultBlocks: TimeBlock[] = [
        { id: '1', time: '06:00', activity: 'morning routine & gratitude', optional: false },
        { id: '2', time: '07:00', activity: 'breakfast & planning', optional: false },
        { id: '3', time: '08:00', activity: 'deep work session', optional: false },
        { id: '4', time: '10:00', activity: 'break & movement', optional: true },
        { id: '5', time: '10:30', activity: 'focus work continues', optional: false },
        { id: '6', time: '12:00', activity: 'lunch & walk', optional: false },
        { id: '7', time: '13:00', activity: 'afternoon projects', optional: false },
        { id: '8', time: '15:00', activity: 'creative time', optional: true },
        { id: '9', time: '17:00', activity: 'review & wind down', optional: false },
        { id: '10', time: '18:00', activity: 'personal time', optional: false },
        { id: '11', time: '21:00', activity: 'evening routine', optional: false }
      ];
      setTimeBlocks(defaultBlocks);
      localStorage.setItem('schedule-blocks', JSON.stringify(defaultBlocks));
    }

    // Update current time every minute
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  const getCurrentTimeBlock = () => {
    const now = currentTime.getHours() * 60 + currentTime.getMinutes();
    
    return timeBlocks.find((block, index) => {
      const blockTime = parseInt(block.time.split(':')[0]) * 60 + parseInt(block.time.split(':')[1]);
      const nextBlock = timeBlocks[index + 1];
      const nextBlockTime = nextBlock 
        ? parseInt(nextBlock.time.split(':')[0]) * 60 + parseInt(nextBlock.time.split(':')[1])
        : 24 * 60; // End of day
      
      return now >= blockTime && now < nextBlockTime;
    });
  };

  const getNextTimeBlock = () => {
    const now = currentTime.getHours() * 60 + currentTime.getMinutes();
    
    return timeBlocks.find(block => {
      const blockTime = parseInt(block.time.split(':')[0]) * 60 + parseInt(block.time.split(':')[1]);
      return blockTime > now;
    });
  };

  const currentBlock = getCurrentTimeBlock();
  const nextBlock = getNextTimeBlock();

  const formatTime = (time24: string) => {
    const [hours, minutes] = time24.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };

  return (
    <FlowerBed
      {...props}
      title="daily schedule"
      flowers="📅🏾"
    >
      <div className="space-y-4">
        {/* Current activity highlight */}
        {currentBlock && (
          <div className="bg-green-100 border border-green-300 rounded-2xl p-4 text-center">
            <h3 className="text-sm font-semibold text-green-800 mb-1">🌞 currently blooming</h3>
            <p className="text-green-700 font-medium">{currentBlock.activity}</p>
            <p className="text-xs text-green-600 mt-1 preserve-case">since {formatTime(currentBlock.time).toLowerCase()}</p>
          </div>
        )}

        {/* Next activity preview */}
        {nextBlock && (
          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-3 text-center">
            <h4 className="text-xs font-semibold text-blue-800 mb-1">🌱 growing next</h4>
            <p className="text-sm text-blue-700 font-medium">{nextBlock.activity}</p>
            <p className="text-xs text-blue-600 preserve-case">at {formatTime(nextBlock.time).toLowerCase()}</p>
          </div>
        )}

        {/* Schedule timeline */}
        <div className="space-y-2 max-h-48 overflow-y-auto">
          <h4 className="text-sm font-semibold text-gray-700 mb-3">🌸 today's garden plan</h4>
          {timeBlocks.map(block => {
            const isCurrent = currentBlock?.id === block.id;
            const isPast = (() => {
              const now = currentTime.getHours() * 60 + currentTime.getMinutes();
              const blockTime = parseInt(block.time.split(':')[0]) * 60 + parseInt(block.time.split(':')[1]);
              return now > blockTime && !isCurrent;
            })();

            return (
              <div 
                key={block.id}
                className={`flex items-center gap-3 p-3 rounded-2xl text-sm transition-all ${
                  isCurrent 
                    ? 'bg-green-200 border border-green-400 shadow-md' 
                    : isPast
                    ? 'bg-gray-100 text-gray-500'
                    : 'bg-white bg-opacity-50 hover:bg-white hover:bg-opacity-75'
                }`}
              >
                <span className={`font-mono text-xs preserve-case ${isCurrent ? 'font-bold text-green-800' : isPast ? 'text-gray-400' : 'text-gray-600'}`}>
                  {formatTime(block.time)}
                </span>
                <span className={`flex-1 font-medium ${isCurrent ? 'font-semibold text-green-800' : isPast ? 'line-through' : ''}`}>
                  {block.activity}
                </span>
                {block.optional && (
                  <span className="text-xs text-blue-500">🌿</span>
                )}
                {isCurrent && (
                  <span className="text-green-600 animate-pulse">🌞</span>
                )}
                {isPast && (
                  <span className="text-gray-400">✓</span>
                )}
              </div>
            );
          })}
        </div>

        <div className="text-center text-xs text-gray-500 font-medium">
          🌿 flexible activities • 🌞 current • ✓ completed
        </div>
      </div>
    </FlowerBed>
  );
}