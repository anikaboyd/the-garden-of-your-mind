import React, { useState, useEffect } from 'react';
import FlowerBed, { FlowerBedProps } from '../FlowerBed';
import { Textarea } from '../ui/textarea';
import { Button } from '../ui/button';
import { Save, RotateCcw } from 'lucide-react';

interface StickyNoteFlowerBedProps extends Omit<FlowerBedProps, 'children' | 'title' | 'flowers'> {}

export default function StickyNoteFlowerBed(props: StickyNoteFlowerBedProps) {
  const [noteContent, setNoteContent] = useState('');
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  useEffect(() => {
    // Load saved note content
    const saved = localStorage.getItem('sticky-note-content');
    const savedTime = localStorage.getItem('sticky-note-saved-time');
    
    if (saved) {
      setNoteContent(saved);
    }
    
    if (savedTime) {
      setLastSaved(savedTime);
    }
  }, []);

  useEffect(() => {
    // Auto-save after 1 second of no typing
    const timeoutId = setTimeout(() => {
      if (hasUnsavedChanges && noteContent.trim()) {
        saveNote();
      }
    }, 1000);

    return () => clearTimeout(timeoutId);
  }, [noteContent, hasUnsavedChanges]);

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setNoteContent(e.target.value);
    setHasUnsavedChanges(true);
  };

  const saveNote = () => {
    localStorage.setItem('sticky-note-content', noteContent);
    const now = new Date().toLocaleString();
    localStorage.setItem('sticky-note-saved-time', now);
    setLastSaved(now);
    setHasUnsavedChanges(false);
  };

  const clearNote = () => {
    if (confirm('clear all notes? this cannot be undone.')) {
      setNoteContent('');
      setLastSaved(null);
      setHasUnsavedChanges(false);
      localStorage.removeItem('sticky-note-content');
      localStorage.removeItem('sticky-note-saved-time');
    }
  };

  const formatLastSaved = () => {
    if (!lastSaved) return '';
    
    const savedDate = new Date(lastSaved);
    const now = new Date();
    const diffMinutes = Math.floor((now.getTime() - savedDate.getTime()) / (1000 * 60));
    
    if (diffMinutes < 1) return 'just now';
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)}h ago`;
    return savedDate.toLocaleDateString();
  };

  return (
    <FlowerBed
      {...props}
      title="notes"
      flowers="📝"
    >
      <div className="space-y-4">
        {/* Sticky note style container */}
        <div className="bg-gradient-to-br from-yellow-100/80 to-yellow-200/80 rounded-2xl p-1 shadow-md transform rotate-1 hover:rotate-0 transition-transform duration-200 backdrop-blur-sm">
          <div className="bg-yellow-50/70 rounded-xl p-4 min-h-64 relative backdrop-blur-sm">
            {/* Sticky note tape effect */}
            <div className="absolute -top-2 left-8 w-16 h-6 bg-yellow-300/60 rounded-sm transform -rotate-12"></div>
            <div className="absolute -top-2 right-12 w-12 h-6 bg-yellow-300/60 rounded-sm transform rotate-6"></div>
            
            <Textarea
              value={noteContent}
              onChange={handleContentChange}
              placeholder="jot down your thoughts, ideas, reminders..."
              className="w-full h-56 bg-transparent border-0 resize-none p-0 focus:ring-0 focus:outline-none text-gray-800 placeholder:text-gray-500 font-handwriting text-base leading-relaxed"
              style={{
                fontFamily: '"Kalam", "Comic Sans MS", cursive',
                lineHeight: '1.8'
              }}
            />
            
            {/* Ruled lines effect */}
            <div className="absolute inset-4 pointer-events-none">
              <div className="w-full h-full" style={{
                backgroundImage: 'repeating-linear-gradient(transparent, transparent 27px, rgba(59, 130, 246, 0.1) 28px)',
                backgroundSize: '100% 28px'
              }} />
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between text-xs">
          <div className="text-gray-500 flex-1">
            {hasUnsavedChanges ? (
              <span className="text-amber-600">auto-saving...</span>
            ) : lastSaved ? (
              <span>saved {formatLastSaved()}</span>
            ) : (
              <span></span>
            )}
          </div>
          
          <div className="flex justify-center flex-1">
            <Button
              size="sm"
              variant="outline"
              onClick={clearNote}
              className="garden-button garden-secondary garden-sm"
            >
              <RotateCcw className="h-3 w-3 mr-1" />
              clear
            </Button>
          </div>
          
          <div className="flex-1"></div>
        </div>

        {/* Character count */}
        <div className="text-center text-xs text-gray-400">
          {noteContent.length} characters
        </div>
      </div>
    </FlowerBed>
  );
}