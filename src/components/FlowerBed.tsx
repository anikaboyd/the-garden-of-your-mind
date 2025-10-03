import React, { useState, useRef } from 'react';

export interface FlowerBedProps {
  id: string;
  type: string;
  title: string;
  position: { x: number; y: number };
  size: 'small' | 'medium' | 'large';
  dimensions?: { width: number; height: number };
  flowers: string;
  visible: boolean;
  onPositionChange: (id: string, position: { x: number; y: number }) => void;
  onSizeChange: (id: string, size: 'small' | 'medium' | 'large', dimensions?: { width: number; height: number }) => void;
  onClose: (id: string) => void;
  onMinimize: (id: string) => void;
  onClick?: (id: string) => void;
  isActive?: boolean;
  children: React.ReactNode;
}

export default function FlowerBed({
  id,
  type,
  title,
  position,
  size,
  dimensions,
  flowers,
  visible,
  onPositionChange,
  onSizeChange,
  onClose,
  onMinimize,
  onClick,
  isActive = false,
  children
}: FlowerBedProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [resizeStart, setResizeStart] = useState({ x: 0, y: 0, width: 0, height: 0 });
  const bedRef = useRef<HTMLDivElement>(null);

  const sizeClasses = {
    small: 'w-80 min-h-52',
    medium: 'w-96 min-h-64', 
    large: 'w-[32rem] min-h-80'
  };



  const handleResizeStart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!bedRef.current) return;
    
    const rect = bedRef.current.getBoundingClientRect();
    setResizeStart({
      x: e.clientX,
      y: e.clientY,
      width: rect.width,
      height: rect.height
    });
    setIsResizing(true);
    document.body.style.cursor = 'se-resize';
  };

  const handleResizeMove = (e: MouseEvent) => {
    if (!isResizing || !bedRef.current) return;
    
    const deltaX = e.clientX - resizeStart.x;
    const deltaY = e.clientY - resizeStart.y;
    
    // Get viewport dimensions for maximum constraints
    const maxWidth = window.innerWidth - 40; // Leave 20px margin on each side
    const maxHeight = window.innerHeight - 40; // Leave 20px margin on top and bottom
    
    // Minimum size that can hold all elements comfortably
    const minWidth = 320;
    const minHeight = 200;
    
    // For bottom-right resize, both width and height increase when dragging down and right
    const newWidth = Math.min(maxWidth, Math.max(minWidth, resizeStart.width + deltaX));
    const newHeight = Math.min(maxHeight, Math.max(minHeight, resizeStart.height + deltaY));
    
    // Apply new size dynamically
    bedRef.current.style.width = `${newWidth}px`;
    bedRef.current.style.height = `${newHeight}px`;
  };

  const handleResizeEnd = () => {
    if (isResizing && bedRef.current) {
      // Get viewport dimensions for maximum constraints
      const maxWidth = window.innerWidth - 40;
      const maxHeight = window.innerHeight - 40;
      
      // Minimum size that can hold all elements comfortably
      const minWidth = 320;
      const minHeight = 200;
      
      // Get final dimensions with constraints
      const rect = bedRef.current.getBoundingClientRect();
      const newDimensions = {
        width: Math.min(maxWidth, Math.max(minWidth, Math.round(rect.width))),
        height: Math.min(maxHeight, Math.max(minHeight, Math.round(rect.height)))
      };
      
      // Determine size category based on width for backwards compatibility
      let newSize: 'small' | 'medium' | 'large' = 'medium';
      if (newDimensions.width < 400) newSize = 'small';
      else if (newDimensions.width > 600) newSize = 'large';
      
      // Save the exact dimensions
      onSizeChange(id, newSize, newDimensions);
      
      // Clear temporary inline styles - dimensions will be applied via props
      bedRef.current.style.width = '';
      bedRef.current.style.height = '';
    }
    setIsResizing(false);
    document.body.style.cursor = '';
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!bedRef.current) return;
    
    const rect = bedRef.current.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
    setIsDragging(true);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging) return;
    
    const newPosition = {
      x: e.clientX - dragOffset.x,
      y: e.clientY - dragOffset.y
    };
    
    onPositionChange(id, newPosition);
  };

  const handleMouseUp = () => {
    if (isDragging) {
      setIsDragging(false);
      // Add planting animation
      if (bedRef.current) {
        bedRef.current.classList.add('planting');
        setTimeout(() => {
          bedRef.current?.classList.remove('planting');
        }, 600);
      }
    }
  };

  React.useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, dragOffset]);

  React.useEffect(() => {
    if (isResizing) {
      document.addEventListener('mousemove', handleResizeMove);
      document.addEventListener('mouseup', handleResizeEnd);
      
      return () => {
        document.removeEventListener('mousemove', handleResizeMove);
        document.removeEventListener('mouseup', handleResizeEnd);
      };
    }
  }, [isResizing, resizeStart]);

  if (!visible) return null;

  return (
    <div
      ref={bedRef}
      className={`flower-bed ${dimensions ? '' : sizeClasses[size]} ${isDragging ? 'dragging' : ''} ${isResizing ? 'resizing' : ''} ${isActive ? 'active' : ''}`}
      style={{
        position: 'absolute',
        left: position.x,
        top: position.y,
        zIndex: isDragging ? 1000 : isActive ? 100 : 1,
        ...(dimensions ? {
          width: `${dimensions.width}px`,
          height: `${dimensions.height}px`
        } : {})
      }}
      onMouseDown={handleMouseDown}
      onClick={(e) => {
        if (!isDragging && !isResizing && onClick) {
          onClick(id);
        }
      }}
      data-flower-bed-id={id}
    >
      {/* Garden stake label with emoji */}
      <div className="flower-bed-label">
        <span className="preserve-case mr-2">{flowers}</span>
        {title}
      </div>
      
      {/* Control buttons - positioned on top border */}
      <div className="absolute top-1 right-2 flex gap-1 z-50">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onMinimize(id);
          }}
          className="w-5 h-5 rounded-full bg-amber-400/90 backdrop-blur-sm text-white text-xs hover:bg-amber-500 transition-all duration-200 flex items-center justify-center leading-none shadow-sm border border-amber-300/60"
          style={{ cursor: 'pointer' }}
        >
          −
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onClose(id);
          }}
          className="w-5 h-5 rounded-full bg-red-400/90 backdrop-blur-sm text-white text-xs hover:bg-red-500 transition-all duration-200 flex items-center justify-center leading-none shadow-sm border border-red-300/60"
          style={{ cursor: 'pointer' }}
        >
          ×
        </button>
      </div>

      {/* Resize handle - bottom right corner */}
      <div
        onMouseDown={handleResizeStart}
        className="resize-handle absolute bottom-0 right-0 w-6 h-6 opacity-0 hover:opacity-100 transition-opacity duration-200 z-10 cursor-se-resize"
        onMouseEnter={() => document.body.style.cursor = 'se-resize'}
        onMouseLeave={() => document.body.style.cursor = ''}
      >
        {/* Visual indicator lines */}
        <div className="absolute bottom-1 right-1 w-4 h-4">
          <div className="absolute bottom-0 right-0 w-3 h-0.5 bg-gray-400/60 rounded-full"></div>
          <div className="absolute bottom-1 right-0 w-2 h-0.5 bg-gray-400/60 rounded-full"></div>
          <div className="absolute bottom-2 right-0 w-1 h-0.5 bg-gray-400/60 rounded-full"></div>
          <div className="absolute bottom-0 right-1 w-0.5 h-3 bg-gray-400/60 rounded-full"></div>
          <div className="absolute bottom-0 right-2 w-0.5 h-2 bg-gray-400/60 rounded-full"></div>
          <div className="absolute bottom-0 right-3 w-0.5 h-1 bg-gray-400/60 rounded-full"></div>
        </div>
      </div>
      
      {/* Content */}
      <div className="flower-bed-content">
        {children}
      </div>
    </div>
  );
}