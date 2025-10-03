interface CursorTheme {
  id: string;
  name: string;
  emoji: string;
  description: string;
}

const CURSOR_THEMES: CursorTheme[] = [
  { id: 'default', name: 'default', emoji: '↖️', description: 'standard cursor' },
  { id: 'rose', name: 'rose garden', emoji: '🌹', description: 'elegant roses' },
  { id: 'sunflower', name: 'sunflower field', emoji: '🌻', description: 'bright sunflowers' },
  { id: 'cherry', name: 'cherry blossom', emoji: '🌸', description: 'delicate petals' },
  { id: 'tulip', name: 'tulip meadow', emoji: '🌷', description: 'colorful tulips' },
  { id: 'daisy', name: 'daisy chain', emoji: '🌼', description: 'simple daisies' },
  { id: 'hibiscus', name: 'tropical bloom', emoji: '🌺', description: 'vibrant hibiscus' },
  { id: 'lotus', name: 'zen lotus', emoji: '🪷', description: 'peaceful lotus' },
  { id: 'leaf', name: 'forest leaf', emoji: '🍃', description: 'natural leaves' },
  { id: 'cactus', name: 'desert bloom', emoji: '🌵', description: 'desert plants' }
];

class CursorService {
  private readonly CURSOR_KEY = 'garden-cursor-theme';
  private currentTheme: string = 'default';

  public getThemes(): CursorTheme[] {
    return CURSOR_THEMES;
  }

  public getCurrentTheme(): string {
    const saved = localStorage.getItem(this.CURSOR_KEY);
    return saved || 'default';
  }

  public setTheme(themeId: string): void {
    this.currentTheme = themeId;
    localStorage.setItem(this.CURSOR_KEY, themeId);
    this.applyCursor(themeId);
    
    // Dispatch event for components to listen to
    window.dispatchEvent(new CustomEvent('cursorThemeChanged', { 
      detail: { themeId } 
    }));
  }

  public applyCursor(themeId: string): void {
    const theme = CURSOR_THEMES.find(t => t.id === themeId);
    
    if (theme && theme.id !== 'default') {
      // Create cursor from emoji
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      canvas.width = 32;
      canvas.height = 32;
      
      if (ctx) {
        // Clear canvas
        ctx.clearRect(0, 0, 32, 32);
        
        // Set font and draw emoji
        ctx.font = '20px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(theme.emoji, 16, 16);
        
        const dataURL = canvas.toDataURL();
        const cursorCSS = `url("${dataURL}") 16 16, auto`;
        
        // Apply to body and all interactive elements
        document.body.style.cursor = cursorCSS;
        document.documentElement.style.setProperty('--custom-cursor', cursorCSS);
        
        // Add custom cursor class to body
        document.body.classList.add('custom-cursor');
      }
    } else {
      // Reset to default
      document.body.style.cursor = '';
      document.documentElement.style.removeProperty('--custom-cursor');
      document.body.classList.remove('custom-cursor');
    }
  }

  public initializeCursor(): void {
    const savedTheme = this.getCurrentTheme();
    this.applyCursor(savedTheme);
  }
}

export const cursorService = new CursorService();
export type { CursorTheme };