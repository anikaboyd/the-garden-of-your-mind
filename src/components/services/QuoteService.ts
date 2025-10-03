interface Quote {
  id: string;
  text: string;
  author: string;
  category: 'inspirational' | 'manifestation' | 'motivation' | 'mindfulness' | 'custom';
  isCustom: boolean;
  dateAdded: string;
}

interface QuoteResponse {
  content: string;
  author: string;
  tags: string[];
}

class QuoteService {
  private readonly STORAGE_KEY = 'garden-quotes';
  private readonly LAST_FETCH_KEY = 'garden-last-quote-fetch';
  private readonly QUOTE_PREFERENCE_KEY = 'garden-quote-preferences';

  // Expanded default quotes as fallback
  private defaultQuotes: Quote[] = [
    {
      id: '1',
      text: "the only way to do great work is to love what you do",
      author: "steve jobs",
      category: 'inspirational',
      isCustom: false,
      dateAdded: new Date().toISOString()
    },
    {
      id: '2', 
      text: "what we think, we become",
      author: "buddha",
      category: 'manifestation',
      isCustom: false,
      dateAdded: new Date().toISOString()
    },
    {
      id: '3',
      text: "your limitation—it's only your imagination",
      author: "unknown",
      category: 'motivation',
      isCustom: false,
      dateAdded: new Date().toISOString()
    },
    {
      id: '4',
      text: "peace comes from within. do not seek it without",
      author: "buddha",
      category: 'mindfulness',
      isCustom: false,
      dateAdded: new Date().toISOString()
    },
    {
      id: '5',
      text: "believe you can and you're halfway there",
      author: "theodore roosevelt",
      category: 'motivation',
      isCustom: false,
      dateAdded: new Date().toISOString()
    },
    {
      id: '6',
      text: "the future belongs to those who believe in the beauty of their dreams",
      author: "eleanor roosevelt",
      category: 'inspirational',
      isCustom: false,
      dateAdded: new Date().toISOString()
    },
    {
      id: '7',
      text: "it is during our darkest moments that we must focus to see the light",
      author: "aristotle",
      category: 'mindfulness',
      isCustom: false,
      dateAdded: new Date().toISOString()
    },
    {
      id: '8',
      text: "the way to get started is to quit talking and begin doing",
      author: "walt disney",
      category: 'motivation',
      isCustom: false,
      dateAdded: new Date().toISOString()
    },
    {
      id: '9',
      text: "life is what happens to you while you're busy making other plans",
      author: "john lennon",
      category: 'mindfulness',
      isCustom: false,
      dateAdded: new Date().toISOString()
    },
    {
      id: '10',
      text: "the journey of a thousand miles begins with one step",
      author: "lao tzu",
      category: 'inspirational',
      isCustom: false,
      dateAdded: new Date().toISOString()
    },
    {
      id: '11',
      text: "yesterday is history, tomorrow is a mystery, today is a gift",
      author: "eleanor roosevelt",
      category: 'mindfulness',
      isCustom: false,
      dateAdded: new Date().toISOString()
    },
    {
      id: '12',
      text: "success is not final, failure is not fatal: it is the courage to continue that counts",
      author: "winston churchill",
      category: 'motivation',
      isCustom: false,
      dateAdded: new Date().toISOString()
    }
  ];

  private async fetchQuoteFromAPI(): Promise<Quote | null> {
    try {
      // Single API with better error handling
      const controller = new AbortController();
      const timeoutId = setTimeout(() => {
        controller.abort();
      }, 3000); // Reduced to 3 second timeout

      try {
        const response = await fetch('https://api.quotable.io/random?tags=inspirational,motivational,wisdom&minLength=20&maxLength=100', {
          signal: controller.signal,
          method: 'GET',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
          },
          cache: 'no-cache'
        });
        
        clearTimeout(timeoutId);
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        
        if (data.content && data.author) {
          return {
            id: Date.now().toString(),
            text: data.content.toLowerCase(),
            author: data.author.toLowerCase(),
            category: this.categorizeQuote(data.tags || []),
            isCustom: false,
            dateAdded: new Date().toISOString()
          };
        }
      } catch (fetchError) {
        clearTimeout(timeoutId);
        
        // Don't log AbortError as it's expected behavior
        if (fetchError instanceof Error) {
          if (fetchError.name === 'AbortError') {
            console.info('Quote API request timed out, using offline quote');
          } else {
            console.info('Quote API unavailable, using offline quote:', fetchError.message);
          }
        }
        
        // Return null to trigger fallback
        return null;
      }
      
      return null;
    } catch (error) {
      // Fallback to offline mode
      return null;
    }
  }

  private categorizeQuote(tags: string[]): Quote['category'] {
    const tagString = tags.join(' ').toLowerCase();
    
    if (tagString.includes('wisdom') || tagString.includes('philosophy')) {
      return 'mindfulness';
    }
    if (tagString.includes('motivational') || tagString.includes('success')) {
      return 'motivation';
    }
    if (tagString.includes('inspirational') || tagString.includes('life')) {
      return 'inspirational';
    }
    
    return 'inspirational'; // default
  }

  private shouldFetchNewQuote(): boolean {
    const lastFetch = localStorage.getItem(this.LAST_FETCH_KEY);
    if (!lastFetch) return true;
    
    const lastFetchDate = new Date(lastFetch);
    const today = new Date();
    
    // Check if it's a new day
    return lastFetchDate.toDateString() !== today.toDateString();
  }

  public async getTodaysQuote(): Promise<Quote> {
    try {
      let quote: Quote | null = null;
      
      // First, check if we have today's saved quote
      const savedQuotes = this.getSavedQuotes();
      const today = new Date().toDateString();
      const todaysQuote = savedQuotes.find(q => 
        new Date(q.dateAdded).toDateString() === today
      );
      
      if (todaysQuote) {
        return todaysQuote;
      }
      
      // Try to get fresh quote if it's a new day
      if (this.shouldFetchNewQuote()) {
        try {
          quote = await this.fetchQuoteFromAPI();
          
          if (quote) {
            // Save the quote and update last fetch date
            this.saveQuote(quote);
            localStorage.setItem(this.LAST_FETCH_KEY, new Date().toISOString());
            return quote;
          }
        } catch (error) {
          // API failed, continue to fallback
        }
      }
      
      // Fallback to a random default quote that rotates daily
      const dayOfYear = Math.floor((new Date().getTime() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
      const quoteIndex = dayOfYear % this.defaultQuotes.length;
      quote = { ...this.defaultQuotes[quoteIndex] };
      
      // Update the date to today so it's considered "today's quote"
      quote.dateAdded = new Date().toISOString();
      quote.id = `default-${today}`;
      
      // Save it so we don't change it again today
      this.saveQuote(quote);
      
      return quote;
    } catch (error) {
      // Ultimate failsafe
      return {
        id: 'failsafe',
        text: 'your garden grows stronger with each new day',
        author: 'garden wisdom',
        category: 'inspirational',
        isCustom: false,
        dateAdded: new Date().toISOString()
      };
    }
  }

  public getSavedQuotes(): Quote[] {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error('Failed to load saved quotes:', error);
      return [];
    }
  }

  public saveQuote(quote: Quote): void {
    try {
      const savedQuotes = this.getSavedQuotes();
      const updatedQuotes = [quote, ...savedQuotes.slice(0, 49)]; // Keep last 50 quotes
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updatedQuotes));
    } catch (error) {
      console.error('Failed to save quote:', error);
    }
  }

  public addCustomQuote(text: string, author: string = 'you'): Quote {
    const customQuote: Quote = {
      id: Date.now().toString(),
      text: text.toLowerCase(),
      author: author.toLowerCase(),
      category: 'custom',
      isCustom: true,
      dateAdded: new Date().toISOString()
    };

    this.saveQuote(customQuote);
    return customQuote;
  }

  public saveCustomQuote(quote: Quote): void {
    this.saveQuote(quote);
  }

  public deleteQuote(id: string): void {
    try {
      const savedQuotes = this.getSavedQuotes();
      const updatedQuotes = savedQuotes.filter(q => q.id !== id);
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updatedQuotes));
    } catch (error) {
      console.error('Failed to delete quote:', error);
    }
  }

  public getQuotePreferences(): { category: Quote['category'] | 'all', showAuthor: boolean } {
    try {
      const saved = localStorage.getItem(this.QUOTE_PREFERENCE_KEY);
      return saved ? JSON.parse(saved) : { category: 'all', showAuthor: true };
    } catch (error) {
      return { category: 'all', showAuthor: true };
    }
  }

  public saveQuotePreferences(preferences: { category: Quote['category'] | 'all', showAuthor: boolean }): void {
    try {
      localStorage.setItem(this.QUOTE_PREFERENCE_KEY, JSON.stringify(preferences));
    } catch (error) {
      console.error('Failed to save quote preferences:', error);
    }
  }

  public async refreshQuote(): Promise<Quote> {
    try {
      // Force fetch a new quote
      const quote = await this.fetchQuoteFromAPI();
      
      if (quote) {
        this.saveQuote(quote);
        localStorage.setItem(this.LAST_FETCH_KEY, new Date().toISOString());
        return quote;
      }
    } catch (error) {
      console.warn('Failed to refresh quote from API:', error);
    }
    
    // Fallback to random quote (different from current)
    const savedQuotes = this.getSavedQuotes();
    const allQuotes = [...savedQuotes, ...this.defaultQuotes];
    
    if (allQuotes.length > 0) {
      const randomIndex = Math.floor(Math.random() * allQuotes.length);
      const selectedQuote = { ...allQuotes[randomIndex] };
      
      // Update the date and ID to make it "today's quote"
      selectedQuote.dateAdded = new Date().toISOString();
      selectedQuote.id = `refresh-${Date.now()}`;
      
      this.saveQuote(selectedQuote);
      return selectedQuote;
    }
    
    // Ultimate fallback
    const randomIndex = Math.floor(Math.random() * this.defaultQuotes.length);
    const fallbackQuote = { ...this.defaultQuotes[randomIndex] };
    fallbackQuote.dateAdded = new Date().toISOString();
    fallbackQuote.id = `fallback-${Date.now()}`;
    
    return fallbackQuote;
  }
}

export const quoteService = new QuoteService();
export type { Quote };