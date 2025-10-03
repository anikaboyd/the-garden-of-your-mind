interface GoogleFont {
  id: string;
  name: string;
  family: string;
  category: 'serif' | 'sans-serif' | 'display' | 'handwriting' | 'monospace';
  description: string;
}

const GOOGLE_FONTS: GoogleFont[] = [
  { id: 'inter', name: 'Inter', family: 'Inter', category: 'sans-serif', description: 'modern and clean' },
  { id: 'poppins', name: 'Poppins', family: 'Poppins', category: 'sans-serif', description: 'geometric and friendly' },
  { id: 'roboto', name: 'Roboto', family: 'Roboto', category: 'sans-serif', description: 'mechanical yet natural' },
  { id: 'open-sans', name: 'Open Sans', family: 'Open Sans', category: 'sans-serif', description: 'humanist and legible' },
  { id: 'lato', name: 'Lato', family: 'Lato', category: 'sans-serif', description: 'serious yet friendly' },
  { id: 'montserrat', name: 'Montserrat', family: 'Montserrat', category: 'sans-serif', description: 'urban and elegant' },
  { id: 'nunito', name: 'Nunito', family: 'Nunito', category: 'sans-serif', description: 'rounded and warm' },
  { id: 'source-sans-pro', name: 'Source Sans Pro', family: 'Source Sans Pro', category: 'sans-serif', description: 'professional and clean' },
  { id: 'ubuntu', name: 'Ubuntu', family: 'Ubuntu', category: 'sans-serif', description: 'contemporary and human' },
  { id: 'raleway', name: 'Raleway', family: 'Raleway', category: 'sans-serif', description: 'elegant and sophisticated' },
  
  { id: 'playfair-display', name: 'Playfair Display', family: 'Playfair Display', category: 'serif', description: 'high contrast and distinctive' },
  { id: 'merriweather', name: 'Merriweather', family: 'Merriweather', category: 'serif', description: 'pleasant to read' },
  { id: 'lora', name: 'Lora', family: 'Lora', category: 'serif', description: 'calligraphic and contemporary' },
  { id: 'pt-serif', name: 'PT Serif', family: 'PT Serif', category: 'serif', description: 'transitional and versatile' },
  { id: 'crimson-text', name: 'Crimson Text', family: 'Crimson Text', category: 'serif', description: 'old-style and scholarly' },
  
  { id: 'dancing-script', name: 'Dancing Script', family: 'Dancing Script', category: 'handwriting', description: 'casual and lively' },
  { id: 'pacifico', name: 'Pacifico', family: 'Pacifico', category: 'handwriting', description: 'retro and fun' },
  { id: 'kalam', name: 'Kalam', family: 'Kalam', category: 'handwriting', description: 'casual and handwritten' },
  { id: 'caveat', name: 'Caveat', family: 'Caveat', category: 'handwriting', description: 'casual and personal' },
  
  { id: 'bebas-neue', name: 'Bebas Neue', family: 'Bebas Neue', category: 'display', description: 'condensed and strong' },
  { id: 'abril-fatface', name: 'Abril Fatface', family: 'Abril Fatface', category: 'display', description: 'fat face and dramatic' },
  { id: 'lobster', name: 'Lobster', family: 'Lobster', category: 'display', description: 'script and bold' },
  
  { id: 'jetbrains-mono', name: 'JetBrains Mono', family: 'JetBrains Mono', category: 'monospace', description: 'coding optimized' },
  { id: 'fira-code', name: 'Fira Code', family: 'Fira Code', category: 'monospace', description: 'programming ligatures' },
  { id: 'source-code-pro', name: 'Source Code Pro', family: 'Source Code Pro', category: 'monospace', description: 'clean and readable' }
];

class FontService {
  private readonly FONT_KEY = 'garden-selected-font';
  private currentFont: string = 'inter';
  private loadedFonts: Set<string> = new Set(['inter']); // Inter is already loaded

  public getFonts(): GoogleFont[] {
    return GOOGLE_FONTS;
  }

  public getFontsByCategory(): Record<string, GoogleFont[]> {
    return GOOGLE_FONTS.reduce((acc, font) => {
      if (!acc[font.category]) {
        acc[font.category] = [];
      }
      acc[font.category].push(font);
      return acc;
    }, {} as Record<string, GoogleFont[]>);
  }

  public getCurrentFont(): string {
    const saved = localStorage.getItem(this.FONT_KEY);
    return saved || 'inter';
  }

  public async setFont(fontId: string): Promise<void> {
    const font = GOOGLE_FONTS.find(f => f.id === fontId);
    if (!font) return;

    this.currentFont = fontId;
    localStorage.setItem(this.FONT_KEY, fontId);

    // Load the font if not already loaded
    if (!this.loadedFonts.has(fontId) && fontId !== 'inter') {
      await this.loadGoogleFont(font);
    }

    // Apply the font
    this.applyFont(font);
    
    // Dispatch event for components to listen to
    window.dispatchEvent(new CustomEvent('fontChanged', { 
      detail: { fontId, font } 
    }));
  }

  private async loadGoogleFont(font: GoogleFont): Promise<void> {
    return new Promise((resolve, reject) => {
      // Skip if already loaded
      if (this.loadedFonts.has(font.id)) {
        resolve();
        return;
      }

      // Create font weights string for Google Fonts URL
      const weights = 'wght@300;400;500;600;700';
      const fontUrl = `https://fonts.googleapis.com/css2?family=${font.family.replace(/ /g, '+')}:${weights}&display=swap`;
      
      // Check if link already exists
      const existingLink = document.querySelector(`link[href*="${font.family.replace(/ /g, '+')}"]`);
      if (existingLink) {
        this.loadedFonts.add(font.id);
        resolve();
        return;
      }

      // Create and append link element
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = fontUrl;
      
      link.onload = () => {
        this.loadedFonts.add(font.id);
        resolve();
      };
      
      link.onerror = () => {
        console.error(`Failed to load font: ${font.name}`);
        reject(new Error(`Failed to load font: ${font.name}`));
      };
      
      document.head.appendChild(link);
    });
  }

  private applyFont(font: GoogleFont): void {
    const root = document.documentElement;
    const fontStack = font.id === 'inter' 
      ? `'Inter', -apple-system, BlinkMacSystemFont, sans-serif`
      : `'${font.family}', ${this.getFallbackStack(font.category)}`;

    // Update CSS custom property
    root.style.setProperty('--font-family', fontStack);
    
    // Update body font directly for immediate effect
    document.body.style.fontFamily = fontStack;
  }

  private getFallbackStack(category: string): string {
    switch (category) {
      case 'serif':
        return 'Georgia, "Times New Roman", Times, serif';
      case 'monospace':
        return '"SF Mono", Monaco, "Cascadia Code", "Roboto Mono", Consolas, "Courier New", monospace';
      case 'handwriting':
        return '"Comic Sans MS", cursive';
      case 'display':
        return 'Impact, "Arial Black", sans-serif';
      default:
        return '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    }
  }

  public async initializeFont(): Promise<void> {
    const savedFontId = this.getCurrentFont();
    const font = GOOGLE_FONTS.find(f => f.id === savedFontId);
    
    if (font) {
      try {
        await this.setFont(savedFontId);
      } catch (error) {
        console.error('Failed to initialize font, falling back to Inter:', error);
        await this.setFont('inter');
      }
    }
  }
}

export const fontService = new FontService();
export type { GoogleFont };