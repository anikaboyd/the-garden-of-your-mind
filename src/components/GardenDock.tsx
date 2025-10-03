import React from 'react';
import { Button } from './ui/button';

interface MinimizedFlowerBed {
  id: string;
  type: string;
  name: string;
  flowers: string;
}

interface GardenDockProps {
  minimizedFlowerBeds: MinimizedFlowerBed[];
  onRestore: (id: string) => void;
  onCloseFromDock: (id: string) => void;
}

export default function GardenDock({ minimizedFlowerBeds, onRestore, onCloseFromDock }: GardenDockProps) {
  if (minimizedFlowerBeds.length === 0) return null;

  return (
    <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50">
      <div className="bg-white/60 backdrop-blur-2xl rounded-2xl px-3 py-2 shadow-2xl border border-white/15 flex items-center gap-2 animate-in slide-in-from-bottom-2 duration-300">

        <div className="flex items-center gap-2">
          {minimizedFlowerBeds.map((bed, index) => (
            <div
              key={bed.id}
              className="group relative"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Tooltip */}
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-black/80 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap">
                {bed.name}
              </div>
              
              {/* Dock item */}
              <div className="relative">
                <Button
                  onClick={() => onRestore(bed.id)}
                  className="h-12 w-12 rounded-xl bg-gradient-to-br from-green-100 to-green-200 hover:from-green-200 hover:to-green-300 border-2 border-green-300 hover:border-green-400 transition-all duration-300 hover:scale-110 shadow-lg hover:shadow-xl backdrop-blur-sm animate-dock-item"
                >
                  <span className="text-lg preserve-case">{bed.flowers}</span>
                </Button>
                
                {/* Close button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onCloseFromDock(bed.id);
                  }}
                  className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-400/80 hover:bg-red-500/90 text-white text-xs flex items-center justify-center transition-all duration-200 opacity-0 group-hover:opacity-100 shadow-sm"
                  title="close permanently"
                >
                  ×
                </button>
              </div>
            </div>
          ))}
        </div>
        

      </div>
    </div>
  );
}

export type { MinimizedFlowerBed };