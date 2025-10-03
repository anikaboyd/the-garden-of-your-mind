import React, { useState, useEffect } from "react";
import TimeQuoteFlowerBed from "./components/flowerbeds/TimeQuoteFlowerBed";
import WeeklyChecklistFlowerBed from "./components/flowerbeds/WeeklyChecklistFlowerBed";
import EnhancedScheduleFlowerBed from "./components/flowerbeds/EnhancedScheduleFlowerBed";
import FitnessFlowerBed from "./components/flowerbeds/FitnessFlowerBed";
import StickyNoteFlowerBed from "./components/flowerbeds/StickyNoteFlowerBed";
import GardenShed from "./components/GardenShed";
import GardenLayout from "./components/GardenLayout";
import GardenDock, {
  MinimizedFlowerBed,
} from "./components/GardenDock";
import NotificationDisplay, {
  Notification,
} from "./components/NotificationDisplay";
import { notificationManager } from "./components/services/NotificationManager";
import { cursorService } from "./components/services/CursorService";
import { fontService } from "./components/services/FontService";

interface FlowerBedConfig {
  id: string;
  type: string;
  name: string;
  position: { x: number; y: number };
  size: "small" | "medium" | "large";
  dimensions?: { width: number; height: number };
  visible: boolean;
  minimized?: boolean;
}

const DEFAULT_FLOWER_BEDS: FlowerBedConfig[] = [
  {
    id: "timequote",
    type: "timequote",
    name: "inspiration",
    position: { x: 308, y: 50 },
    size: "medium",
    visible: true,
    minimized: false,
  },
  {
    id: "schedule",
    type: "schedule",
    name: "schedule",
    position: { x: 50, y: 150 },
    size: "large",
    visible: true,
    minimized: false,
  },
  {
    id: "notes",
    type: "notes",
    name: "notes",
    position: { x: 50, y: 350 },
    size: "medium",
    visible: true,
    minimized: false,
  },
  {
    id: "checklist",
    type: "checklist",
    name: "weekly goals",
    position: { x: 540, y: 150 },
    size: "large",
    visible: true,
    minimized: false,
  },
  {
    id: "fitness",
    type: "fitness",
    name: "health & fitness",
    position: { x: 540, y: 350 },
    size: "medium",
    visible: true,
    minimized: false,
  },
];

export default function App() {
  const [flowerBeds, setFlowerBeds] = useState<
    FlowerBedConfig[]
  >(DEFAULT_FLOWER_BEDS);
  const [currentTheme, setCurrentTheme] =
    useState("cherry-blossom");
  const [isGardenShedOpen, setIsGardenShedOpen] =
    useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [notifications, setNotifications] = useState<
    Notification[]
  >([]);
  const [customCursor, setCustomCursor] = useState("default");
  const [activeFlowerBed, setActiveFlowerBed] = useState<
    string | null
  >(null);

  // Load settings from localStorage on mount
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);

    const savedBeds = localStorage.getItem(
      "garden-flower-beds",
    );
    if (savedBeds) {
      try {
        const saved = JSON.parse(savedBeds);
        // Merge with defaults to ensure new flower beds are included
        const mergedBeds = DEFAULT_FLOWER_BEDS.map(
          (defaultBed) => {
            const savedBed = saved.find(
              (bed: FlowerBedConfig) =>
                bed.id === defaultBed.id,
            );
            return savedBed ? savedBed : defaultBed;
          },
        );
        setFlowerBeds(mergedBeds);
      } catch (e) {
        console.error("Failed to load flower beds:", e);
        setFlowerBeds(DEFAULT_FLOWER_BEDS);
      }
    }

    const savedTheme = localStorage.getItem("garden-theme");
    if (savedTheme) {
      setCurrentTheme(savedTheme);
    }

    // Subscribe to notifications
    const unsubscribe =
      notificationManager.subscribe(setNotifications);

    // Initialize cursor service
    cursorService.initializeCursor();

    // Initialize font service
    fontService.initializeFont().catch(() => {
      console.info("Font service initialized with defaults");
    });

    return () => {
      window.removeEventListener("resize", checkMobile);
      unsubscribe();
    };
  }, []);

  // Save flower beds to localStorage when they change
  useEffect(() => {
    localStorage.setItem(
      "garden-flower-beds",
      JSON.stringify(flowerBeds),
    );
  }, [flowerBeds]);

  const handlePositionChange = (
    id: string,
    position: { x: number; y: number },
  ) => {
    setFlowerBeds((prev) =>
      prev.map((bed) =>
        bed.id === id ? { ...bed, position } : bed,
      ),
    );
  };

  const handleFlowerBedClick = (id: string) => {
    setActiveFlowerBed(id);
  };

  const handleSizeChange = (
    id: string,
    size: "small" | "medium" | "large",
    dimensions?: { width: number; height: number },
  ) => {
    setFlowerBeds((prev) =>
      prev.map((bed) =>
        bed.id === id ? { ...bed, size, dimensions } : bed,
      ),
    );
  };

  const handleFlowerBedClose = (id: string) => {
    setFlowerBeds((prev) =>
      prev.map((bed) =>
        bed.id === id
          ? { ...bed, visible: false, minimized: false }
          : bed,
      ),
    );
  };

  const handleFlowerBedMinimize = (id: string) => {
    setFlowerBeds((prev) =>
      prev.map((bed) =>
        bed.id === id ? { ...bed, minimized: true } : bed,
      ),
    );
  };

  const handleFlowerBedRestore = (id: string) => {
    setFlowerBeds((prev) =>
      prev.map((bed) =>
        bed.id === id ? { ...bed, minimized: false } : bed,
      ),
    );
  };

  const handleCloseFromDock = (id: string) => {
    setFlowerBeds((prev) =>
      prev.map((bed) =>
        bed.id === id
          ? { ...bed, visible: false, minimized: false }
          : bed,
      ),
    );
  };

  const getFlowerBedIcon = (type: string): string => {
    switch (type) {
      case "timequote":
        return "🕐";
      case "schedule":
        return "📅";
      case "checklist":
        return "📝";
      case "fitness":
        return "💪";
      case "notes":
        return "📝";
      default:
        return "🌸";
    }
  };

  const handleFlowerBedToggle = (id: string) => {
    setFlowerBeds((prev) =>
      prev.map((bed) =>
        bed.id === id ? { ...bed, visible: !bed.visible } : bed,
      ),
    );
  };

  const handleFlowerBedNameChange = (
    id: string,
    name: string,
  ) => {
    setFlowerBeds((prev) =>
      prev.map((bed) =>
        bed.id === id ? { ...bed, name } : bed,
      ),
    );
  };

  const handleThemeChange = (themeName: string) => {
    setCurrentTheme(themeName);
    localStorage.setItem("garden-theme", themeName);
  };

  const handleResetGarden = () => {
    if (
      confirm(
        "Are you sure you want to replant your entire garden? This will reset all positions and settings.",
      )
    ) {
      // Reset flower bed positions and configurations to defaults
      setFlowerBeds(DEFAULT_FLOWER_BEDS);

      // Clear all stored data
      localStorage.removeItem("garden-flower-beds");
      localStorage.removeItem("garden-theme");
      localStorage.removeItem("daily-intention");
      localStorage.removeItem("weekly-checklist");
      localStorage.removeItem("fitness-plan");
      localStorage.removeItem("schedule-blocks");
      localStorage.removeItem("garden-quotes");
      localStorage.removeItem("garden-last-quote-fetch");
      localStorage.removeItem("garden-quote-preferences");
      localStorage.removeItem("garden-notification-settings");
      localStorage.removeItem("garden-global-settings");
      localStorage.removeItem("garden-cursor-theme");
      localStorage.removeItem("garden-font-family");
      localStorage.removeItem("garden-visited");

      // Reset theme to default
      setCurrentTheme("cherry-blossom");
      setIsGardenShedOpen(false);

      // Apply default theme styles
      const root = document.documentElement;
      root.style.removeProperty("--primary-flower");
      root.style.removeProperty("--secondary-flower");
      root.style.removeProperty("--accent-bloom");
      root.style.removeProperty("--sky-background");
      root.style.removeProperty("--soil-color");
      root.style.removeProperty("--wood-border");
      root.style.removeProperty("--wood-stake");
      root.style.removeProperty("--font-family");

      // Reset services to defaults
      try {
        cursorService.initializeCursor();
        fontService.initializeFont().catch(() => {
          console.info("Font service reset to defaults");
        });
      } catch (error) {
        console.info("Services reset to defaults");
      }
    }
  };

  const renderFlowerBed = (bed: FlowerBedConfig) => {
    // Don't render if minimized
    if (bed.minimized) return null;

    const commonProps = {
      id: bed.id,
      type: bed.type,
      position: isMobile ? { x: 0, y: 0 } : bed.position, // Ignore position on mobile
      size: bed.size,
      dimensions: bed.dimensions,
      visible: bed.visible,
      onPositionChange: isMobile
        ? () => {}
        : handlePositionChange, // Disable dragging on mobile
      onSizeChange: handleSizeChange,
      onClose: handleFlowerBedClose,
      onMinimize: handleFlowerBedMinimize,
      onClick: handleFlowerBedClick,
      isActive: activeFlowerBed === bed.id,
    };

    switch (bed.type) {
      case "timequote":
        return (
          <TimeQuoteFlowerBed key={bed.id} {...commonProps} />
        );
      case "checklist":
        return (
          <WeeklyChecklistFlowerBed
            key={bed.id}
            {...commonProps}
          />
        );
      case "schedule":
        return (
          <EnhancedScheduleFlowerBed
            key={bed.id}
            {...commonProps}
          />
        );
      case "fitness":
        return (
          <FitnessFlowerBed key={bed.id} {...commonProps} />
        );
      case "notes":
        return (
          <StickyNoteFlowerBed key={bed.id} {...commonProps} />
        );
      default:
        return null;
    }
  };

  return (
    <GardenLayout>
      {/* Garden Shed Button */}
      <button
        onClick={() => setIsGardenShedOpen(true)}
        className="garden-shed-button"
        title="Open Garden Shed (Settings)"
      >
        ⚙️
      </button>

      {/* Flower Beds */}
      {isMobile ? (
        // Mobile: Stack vertically
        <div className="space-y-4">
          {flowerBeds
            .filter((bed) => bed.visible && !bed.minimized)
            .map((bed) => renderFlowerBed(bed))}
        </div>
      ) : (
        // Desktop: Absolute positioning
        <div className="relative w-full h-full">
          {flowerBeds.map((bed) => renderFlowerBed(bed))}
        </div>
      )}

      {/* Garden Dock */}
      <GardenDock
        minimizedFlowerBeds={flowerBeds
          .filter((bed) => bed.visible && bed.minimized)
          .map((bed) => ({
            id: bed.id,
            type: bed.type,
            name: bed.name,
            flowers: getFlowerBedIcon(bed.type),
          }))}
        onRestore={handleFlowerBedRestore}
        onCloseFromDock={handleCloseFromDock}
      />

      {/* Garden path decoration (desktop only) */}
      {!isMobile && <div className="garden-path" />}

      {/* Garden Shed Modal */}
      <GardenShed
        isOpen={isGardenShedOpen}
        onClose={() => setIsGardenShedOpen(false)}
        currentTheme={currentTheme}
        onThemeChange={handleThemeChange}
        availableFlowerBeds={flowerBeds.map((bed) => ({
          id: bed.id,
          name: bed.name,
          visible: bed.visible,
        }))}
        onFlowerBedToggle={handleFlowerBedToggle}
        onFlowerBedNameChange={handleFlowerBedNameChange}
        onResetGarden={handleResetGarden}
      />

      {/* Notification Display */}
      <NotificationDisplay
        notifications={notifications}
        onDismiss={(id) =>
          notificationManager.dismissNotification(id)
        }
      />
    </GardenLayout>
  );
}