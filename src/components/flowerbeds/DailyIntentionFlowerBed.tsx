import React, { useState, useEffect } from 'react';
import FlowerBed, { FlowerBedProps } from '../FlowerBed';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { RefreshCw, Plus, Edit3, Trash2, Heart } from 'lucide-react';
import { quoteService, Quote } from '../services/QuoteService';
import { notificationService } from '../services/NotificationService';

interface DailyIntentionFlowerBedProps extends Omit<FlowerBedProps, 'children' | 'title' | 'flowers'> {}

export default function DailyIntentionFlowerBed(props: DailyIntentionFlowerBedProps) {
  const [intention, setIntention] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [todaysQuote, setTodaysQuote] = useState<Quote | null>(null);
  const [isLoadingQuote, setIsLoadingQuote] = useState(false);
  const [isAddingCustomQuote, setIsAddingCustomQuote] = useState(false);
  const [customQuoteText, setCustomQuoteText] = useState('');
  const [customQuoteAuthor, setCustomQuoteAuthor] = useState('');
  const [favoriteQuotes, setFavoriteQuotes] = useState<string[]>([]);

  useEffect(() => {
    // Load intention from localStorage
    const saved = localStorage.getItem('daily-intention');
    const savedDate = localStorage.getItem('daily-intention-date');
    const today = new Date().toDateString();
    
    if (saved && savedDate === today) {
      setIntention(saved);
    } else {
      // Reset for new day
      setIntention('');
      localStorage.removeItem('daily-intention');
      localStorage.removeItem('daily-intention-date');
    }

    // Load favorite quotes
    const savedFavorites = localStorage.getItem('favorite-quotes');
    if (savedFavorites) {
      try {
        setFavoriteQuotes(JSON.parse(savedFavorites));
      } catch (e) {
        console.error('Failed to load favorite quotes:', e);
      }
    }

    // Load today's quote
    loadTodaysQuote();
  }, []);

  const loadTodaysQuote = async () => {
    setIsLoadingQuote(true);
    try {
      const quote = await quoteService.getTodaysQuote();
      setTodaysQuote(quote);
    } catch (error) {
      console.error('Failed to load quote:', error);
    } finally {
      setIsLoadingQuote(false);
    }
  };

  const handleSave = () => {
    localStorage.setItem('daily-intention', intention);
    localStorage.setItem('daily-intention-date', new Date().toDateString());
    setIsEditing(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave();
    }
  };

  const handleRefreshQuote = async () => {
    setIsLoadingQuote(true);
    try {
      const newQuote = await quoteService.refreshQuote();
      setTodaysQuote(newQuote);
      
      // Send notification if enabled
      notificationService.scheduleQuoteNotification(newQuote.text, newQuote.author);
    } catch (error) {
      console.error('Failed to refresh quote:', error);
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

  const handleToggleFavorite = (quoteId: string) => {
    const newFavorites = favoriteQuotes.includes(quoteId)
      ? favoriteQuotes.filter(id => id !== quoteId)
      : [...favoriteQuotes, quoteId];
    
    setFavoriteQuotes(newFavorites);
    localStorage.setItem('favorite-quotes', JSON.stringify(newFavorites));
  };

  const handleCustomQuoteKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleAddCustomQuote();
    }
  };

  return (
    <FlowerBed
      {...props}
      title="daily intention"
      flowers={['🌱', '🎯', '✨']}
    >
      <div className="space-y-5">
        {/* Daily Quote Section */}
        {todaysQuote && (
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-2xl p-4">
            <div className="flex items-start justify-between mb-2">
              <h4 className="text-sm font-semibold text-purple-800">✨ daily inspiration</h4>
              <div className="flex gap-1">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleToggleFavorite(todaysQuote.id)}
                  className={`h-6 w-6 p-0 rounded-full ${
                    favoriteQuotes.includes(todaysQuote.id) 
                      ? 'text-red-500 hover:text-red-600' 
                      : 'text-gray-400 hover:text-red-500'
                  }`}
                >
                  <Heart className="h-3 w-3" fill={favoriteQuotes.includes(todaysQuote.id) ? 'currentColor' : 'none'} />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleRefreshQuote}
                  disabled={isLoadingQuote}
                  className="h-6 w-6 p-0 rounded-full text-purple-600 hover:text-purple-700"
                >
                  <RefreshCw className={`h-3 w-3 ${isLoadingQuote ? 'animate-spin' : ''}`} />
                </Button>
              </div>
            </div>
            
            {isLoadingQuote ? (
              <div className="text-center py-4">
                <div className="animate-pulse text-purple-600 text-xs">fetching fresh inspiration... 🌱</div>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-purple-700 italic font-medium text-sm">
                  "{todaysQuote.text}"
                </p>
                <p className="text-xs text-purple-600">
                  — {todaysQuote.author}
                  {todaysQuote.isCustom && <span className="ml-1">🌿</span>}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Add Custom Quote Section */}
        {isAddingCustomQuote ? (
          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 space-y-3">
            <h4 className="text-sm font-semibold text-blue-800">✍️ add your own inspiration</h4>
            <Input
              value={customQuoteText}
              onChange={(e) => setCustomQuoteText(e.target.value)}
              onKeyPress={handleCustomQuoteKeyPress}
              placeholder="your inspiring quote..."
              className="text-sm rounded-xl border-2"
            />
            <Input
              value={customQuoteAuthor}
              onChange={(e) => setCustomQuoteAuthor(e.target.value)}
              onKeyPress={handleCustomQuoteKeyPress}
              placeholder="author (optional)"
              className="text-sm rounded-xl border-2"
            />
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={handleAddCustomQuote}
                className="bg-blue-500 hover:bg-blue-600 rounded-xl"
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
                className="rounded-xl"
              >
                cancel
              </Button>
            </div>
            <p className="text-xs text-blue-600">tip: press ctrl+enter to save quickly</p>
          </div>
        ) : (
          <div className="text-center">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setIsAddingCustomQuote(true)}
              className="border-dashed border-blue-400 text-blue-700 hover:bg-blue-50 rounded-2xl"
            >
              <Plus className="h-3 w-3 mr-1" />
              add custom quote
            </Button>
          </div>
        )}

        <div className="text-center">
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            🌱 today i will grow by...
          </h3>
        </div>
        
        {isEditing ? (
          <div className="space-y-3">
            <Input
              value={intention}
              onChange={(e) => setIntention(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="what's your intention for today?"
              className="text-center text-lg rounded-2xl border-2 py-3"
              autoFocus
            />
            <div className="flex gap-3 justify-center">
              <button
                onClick={handleSave}
                className="px-6 py-2 bg-green-500 text-white rounded-2xl hover:bg-green-600 transition-all duration-200 font-medium"
              >
                plant 🌱
              </button>
              <button
                onClick={() => setIsEditing(false)}
                className="px-6 py-2 bg-gray-400 text-white rounded-2xl hover:bg-gray-500 transition-all duration-200 font-medium"
              >
                cancel
              </button>
            </div>
          </div>
        ) : (
          <div 
            className="text-center cursor-pointer p-5 bg-green-50 rounded-2xl border-2 border-dashed border-green-300 hover:border-green-400 transition-all duration-200"
            onClick={() => setIsEditing(true)}
          >
            {intention ? (
              <div className="space-y-2">
                <p className="text-lg text-gray-800 italic font-medium">"{intention}"</p>
                <p className="text-sm text-green-600">click to edit your intention 🌿</p>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-gray-500">set your daily intention...</p>
                <p className="text-sm text-green-600">click to plant your intention seed 🌰</p>
              </div>
            )}
          </div>
        )}
        
        <div className="text-center text-xs text-gray-400">
          your intention resets each day like a new seedling 🌱
        </div>
      </div>
    </FlowerBed>
  );
}