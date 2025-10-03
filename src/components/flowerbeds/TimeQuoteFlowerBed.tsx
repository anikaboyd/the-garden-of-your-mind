import React, { useState, useEffect } from 'react';
import FlowerBed, { FlowerBedProps } from '../FlowerBed';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { RefreshCw, Plus, Edit3, Check, X } from 'lucide-react';
import { quoteService, Quote } from '../services/QuoteService';
import { notificationService } from '../services/NotificationService';

interface TimeQuoteFlowerBedProps extends Omit<FlowerBedProps, 'children' | 'title' | 'flowers'> {}

export default function TimeQuoteFlowerBed(props: TimeQuoteFlowerBedProps) {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [todaysQuote, setTodaysQuote] = useState<Quote | null>(null);
  const [isLoadingQuote, setIsLoadingQuote] = useState(false);
  const [isAddingCustomQuote, setIsAddingCustomQuote] = useState(false);
  const [customQuoteText, setCustomQuoteText] = useState('');
  const [customQuoteAuthor, setCustomQuoteAuthor] = useState('');

  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isEditingQuote, setIsEditingQuote] = useState(false);
  const [editingQuoteText, setEditingQuoteText] = useState('');
  const [editingQuoteAuthor, setEditingQuoteAuthor] = useState('');

  useEffect(() => {
    // Update time every second
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);



    // Load today's quote
    loadTodaysQuote();

    // Monitor online status
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      clearInterval(timer);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const loadTodaysQuote = async () => {
    setIsLoadingQuote(true);
    try {
      const quote = await quoteService.getTodaysQuote();
      setTodaysQuote(quote);
    } catch (error) {
      console.info('Using fallback quote');
      // Fallback to a simple default quote if everything fails
      setTodaysQuote({
        id: 'emergency-fallback',
        text: 'every moment is a fresh beginning',
        author: 'your garden',
        category: 'inspirational',
        isCustom: false,
        dateAdded: new Date().toISOString()
      });
    } finally {
      setIsLoadingQuote(false);
    }
  };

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
      month: 'long', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getTimeIcon = () => {
    const hour = currentTime.getHours();
    if (hour >= 5 && hour < 12) return '🌅';
    if (hour >= 12 && hour < 17) return '☀️';
    if (hour >= 17 && hour < 21) return '🌆';
    return '🌙';
  };

  const handleRefreshQuote = async () => {
    setIsLoadingQuote(true);
    try {
      const newQuote = await quoteService.refreshQuote();
      setTodaysQuote(newQuote);
      
      // Send notification if enabled (but don't throw if it fails)
      try {
        notificationService.scheduleQuoteNotification(newQuote.text, newQuote.author);
      } catch (notificationError) {
        // Ignore notification errors
      }
    } catch (error) {
      console.info('Quote refresh completed with fallback');
      // The service should already handle errors gracefully and return a fallback quote
      // If we get here, just get the current stored quote
      try {
        const fallbackQuote = await quoteService.getTodaysQuote();
        setTodaysQuote(fallbackQuote);
      } catch (fallbackError) {
        // Ultimate fallback
        const errorQuote = {
          id: 'refresh-error',
          text: 'even when connections fail, your inner wisdom remains strong',
          author: 'your resilient spirit',
          category: 'mindfulness' as const,
          isCustom: false,
          dateAdded: new Date().toISOString()
        };
        setTodaysQuote(errorQuote);
      }
    } finally {
      setIsLoadingQuote(false);
    }
  };

  const handleAddCustomQuote = () => {
    if (customQuoteText.trim()) {
      const newQuote = quoteService.addCustomQuote(
        customQuoteText.trim(),
        customQuoteAuthor.trim() || 'you'
      );
      setTodaysQuote(newQuote);
      setCustomQuoteText('');
      setCustomQuoteAuthor('');
      setIsAddingCustomQuote(false);
    }
  };



  const handleCustomQuoteKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleAddCustomQuote();
    }
  };

  const handleEditQuote = () => {
    if (todaysQuote) {
      setEditingQuoteText(todaysQuote.text);
      setEditingQuoteAuthor(todaysQuote.author);
      setIsEditingQuote(true);
    }
  };

  const handleSaveEditedQuote = () => {
    if (todaysQuote && editingQuoteText.trim()) {
      const editedQuote = {
        ...todaysQuote,
        text: editingQuoteText.trim(),
        author: editingQuoteAuthor.trim() || 'unknown',
        isCustom: true
      };
      
      setTodaysQuote(editedQuote);
      quoteService.saveCustomQuote(editedQuote);
      
      setIsEditingQuote(false);
      setEditingQuoteText('');
      setEditingQuoteAuthor('');
    }
  };

  const handleCancelEditQuote = () => {
    setIsEditingQuote(false);
    setEditingQuoteText('');
    setEditingQuoteAuthor('');
  };

  return (
    <FlowerBed
      {...props}
      title="inspiration"
      flowers="🕐"
    >
      <div className="space-y-5">
        {/* Time Display */}
        <div className="text-center space-y-3 bg-gradient-to-br from-blue-50/40 to-cyan-50/40 rounded-2xl p-4 border border-blue-200/30 backdrop-blur-md">
          <div className="flex items-center justify-center gap-3">
            <span className="text-2xl preserve-case">{getTimeIcon()}</span>
            <div className="text-3xl font-mono font-bold text-gray-800 preserve-case time-display">
              {formatTime(currentTime)}
            </div>
          </div>
          
          <div className="text-sm text-gray-600 preserve-case">
            {formatDate(currentTime).toLowerCase()}
          </div>
        </div>

        {/* Daily Quote Section */}
        {todaysQuote && (
          <div className="bg-gradient-to-br from-purple-50/50 to-pink-50/50 border border-purple-200/30 rounded-2xl p-4 backdrop-blur-md">
            <div className="flex items-center justify-between mb-3">
              <div className="flex-1 text-center">
                <h4 className="text-sm font-semibold text-purple-800">daily inspiration</h4>
              </div>
              <div className="flex gap-1 absolute right-4">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleEditQuote}
                  className="h-6 w-6 p-0 rounded-full bg-white/50 backdrop-blur-sm text-purple-600 hover:text-purple-700 border-0"
                >
                  <Edit3 className="h-3 w-3" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleRefreshQuote}
                  disabled={isLoadingQuote}
                  className="h-6 w-6 p-0 rounded-full bg-white/50 backdrop-blur-sm text-purple-600 hover:text-purple-700 border-0"
                >
                  <RefreshCw className={`h-3 w-3 ${isLoadingQuote ? 'animate-spin' : ''}`} />
                </Button>
              </div>
            </div>
            
            {isLoadingQuote ? (
              <div className="text-center py-4">
                <div className="animate-pulse text-purple-600 text-xs">
                  {isOnline ? 'fetching fresh inspiration... 🌱' : 'finding garden wisdom... 🌿'}
                </div>
              </div>
            ) : isEditingQuote ? (
              <div className="space-y-3">
                <Textarea
                  value={editingQuoteText}
                  onChange={(e) => setEditingQuoteText(e.target.value)}
                  placeholder="edit your quote..."
                  className="text-sm rounded-xl border-2 bg-white/70 backdrop-blur-sm resize-none"
                  rows={3}
                />
                <Input
                  value={editingQuoteAuthor}
                  onChange={(e) => setEditingQuoteAuthor(e.target.value)}
                  placeholder="author (optional)"
                  className="text-sm rounded-xl border-2 bg-white/70 backdrop-blur-sm"
                />
                <div className="flex gap-2 justify-center">
                  <Button
                    size="sm"
                    onClick={handleSaveEditedQuote}
                    className="bg-purple-500 hover:bg-purple-600 rounded-xl text-white"
                  >
                    <Check className="h-3 w-3 mr-1" />
                    save
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleCancelEditQuote}
                    className="rounded-xl"
                  >
                    <X className="h-3 w-3 mr-1" />
                    cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-2 text-center">
                <p className="text-purple-700 italic font-medium text-sm leading-relaxed">
                  "{todaysQuote.text}"
                </p>
                <p className="text-xs text-purple-600">
                  — {todaysQuote.author}
                  {todaysQuote.isCustom && <span className="ml-1">🌿</span>}
                  {!isOnline && <span className="ml-1 opacity-60">📱</span>}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Add Custom Quote Section */}
        {isAddingCustomQuote ? (
          <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-4 space-y-3">
            <h4 className="text-sm font-semibold text-amber-800">✍️ add your own inspiration</h4>
            <Input
              value={customQuoteText}
              onChange={(e) => setCustomQuoteText(e.target.value)}
              onKeyPress={handleCustomQuoteKeyPress}
              placeholder="your inspiring quote..."
              className="text-sm rounded-xl border-2 bg-white/70 backdrop-blur-sm"
            />
            <Input
              value={customQuoteAuthor}
              onChange={(e) => setCustomQuoteAuthor(e.target.value)}
              onKeyPress={handleCustomQuoteKeyPress}
              placeholder="author (optional)"
              className="text-sm rounded-xl border-2 bg-white/70 backdrop-blur-sm"
            />
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={handleAddCustomQuote}
                className="bg-amber-500/80 backdrop-blur-sm hover:bg-amber-600/80 rounded-xl border-0 text-white shadow-sm"
              >
                plant quote 🌱
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setIsAddingCustomQuote(false);
                  setCustomQuoteText('');
                  setCustomQuoteAuthor('');
                }}
                className="rounded-xl bg-white/70 backdrop-blur-sm border-amber-300 hover:bg-white/90"
              >
                cancel
              </Button>
            </div>
            <p className="text-xs text-amber-600">tip: press ctrl+enter to save quickly</p>
          </div>
        ) : (
          <div className="text-center">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setIsAddingCustomQuote(true)}
              className="border-dashed border-blue-400/60 text-blue-700 hover:bg-blue-50/80 rounded-2xl bg-white/50 backdrop-blur-sm"
            >
              <Plus className="h-3 w-3 mr-1" />
              add custom quote
            </Button>
          </div>
        )}

        <div className="text-center text-xs text-gray-400">
          time flows like inspiration through the garden 🌊
        </div>
      </div>
    </FlowerBed>
  );
}