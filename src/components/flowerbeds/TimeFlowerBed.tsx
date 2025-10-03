import React, { useState, useEffect } from 'react';
import FlowerBed, { FlowerBedProps } from '../FlowerBed';

interface TimeFlowerBedProps extends Omit<FlowerBedProps, 'children' | 'title' | 'flowers'> {}

export default function TimeFlowerBed(props: TimeFlowerBedProps) {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString([], { 
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getTimeIcon = () => {
    const hour = currentTime.getHours();
    if (hour >= 6 && hour < 18) {
      return '☀️'; // Sun for day
    } else {
      return '🌙'; // Moon for night
    }
  };

  return (
    <FlowerBed
      {...props}
      title="time & date"
      flowers={['🌻', '⏰', '🌸']}
    >
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-3">
          <span className="text-2xl preserve-case">{getTimeIcon()}</span>
          <div className="text-4xl font-mono font-bold text-gray-800 preserve-case time-display">
            {formatTime(currentTime)}
          </div>
        </div>
        
        <div className="text-lg text-gray-600 preserve-case">
          {formatDate(currentTime).toLowerCase()}
        </div>
        
        <div className="text-sm text-gray-500 italic font-medium">
          "every moment is a fresh beginning" 🌱
        </div>
      </div>
    </FlowerBed>
  );
}