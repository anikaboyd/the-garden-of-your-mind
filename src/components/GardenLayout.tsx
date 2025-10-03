import React, { useState, useEffect } from 'react';

interface GardenLayoutProps {
  children: React.ReactNode;
}

export default function GardenLayout({ children }: GardenLayoutProps) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  if (isMobile) {
    // Mobile: Stack flower beds vertically
    return (
      <div className="min-h-screen p-4 space-y-6" style={{ background: 'var(--sky-background)' }}>
        <div className="text-center py-4">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">🌸 Garden of My Mind</h1>
          <p className="text-sm text-gray-600">Your personal daily garden dashboard</p>
        </div>
        <div className="space-y-4">
          {children}
        </div>
      </div>
    );
  }

  // Desktop: Absolute positioning with drag and drop
  return (
    <div className="min-h-screen overflow-hidden relative" style={{ background: 'var(--sky-background)' }}>
      {children}
    </div>
  );
}