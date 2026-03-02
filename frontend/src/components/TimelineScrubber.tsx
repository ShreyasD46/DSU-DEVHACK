import React, { useState, useEffect, useRef } from 'react';
import { Attack } from '../hooks/useAttacks';

interface TimelineScrubberProps {
  timeRange: [number, number];
  onTimeRangeChange: (range: [number, number]) => void;
  attacks: Attack[];
  isPaused: boolean;
}

const TimelineScrubber: React.FC<TimelineScrubberProps> = ({
  timeRange,
  onTimeRangeChange,
  attacks,
  isPaused
}) => {
  const [isManualControl, setIsManualControl] = useState(false);
  const [localTimeRange, setLocalTimeRange] = useState(timeRange);
  const timelineRef = useRef<HTMLDivElement>(null);

  // Update local state when props change (unless user is manually controlling)
  useEffect(() => {
    if (!isManualControl) {
      setLocalTimeRange(timeRange);
    }
  }, [timeRange, isManualControl]);

  // Preset time ranges
  const presets = [
    { label: '5M', duration: 5 * 60 * 1000, name: '5 Minutes' },
    { label: '15M', duration: 15 * 60 * 1000, name: '15 Minutes' },
    { label: '1H', duration: 60 * 60 * 1000, name: '1 Hour' },
    { label: '3H', duration: 3 * 60 * 60 * 1000, name: '3 Hours' },
    { label: '6H', duration: 6 * 60 * 60 * 1000, name: '6 Hours' },
    { label: '12H', duration: 12 * 60 * 60 * 1000, name: '12 Hours' },
    { label: '24H', duration: 24 * 60 * 60 * 1000, name: '24 Hours' }
  ];

  const handlePresetClick = (duration: number) => {
    const now = Date.now();
    const newRange: [number, number] = [now - duration, now];
    setLocalTimeRange(newRange);
    onTimeRangeChange(newRange);
    setIsManualControl(false);
  };

  const handleTimelineClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!timelineRef.current) return;

    const rect = timelineRef.current.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const percentage = clickX / rect.width;
    
    // Calculate the time span we're showing
    const now = Date.now();
    const maxSpan = 24 * 60 * 60 * 1000; // 24 hours
    const clickedTime = now - (maxSpan * (1 - percentage));
    
    // Set a 1-hour window around the clicked time
    const windowSize = 60 * 60 * 1000; // 1 hour
    const newRange: [number, number] = [
      clickedTime - windowSize / 2,
      clickedTime + windowSize / 2
    ];
    
    setLocalTimeRange(newRange);
    onTimeRangeChange(newRange);
    setIsManualControl(true);
  };

  const resetToLive = () => {
    const now = Date.now();
    const duration = localTimeRange[1] - localTimeRange[0];
    const newRange: [number, number] = [now - duration, now];
    setLocalTimeRange(newRange);
    onTimeRangeChange(newRange);
    setIsManualControl(false);
  };

  // Generate timeline data for visualization
  const generateTimelineData = () => {
    const now = Date.now();
    const span = 24 * 60 * 60 * 1000; // 24 hours
    const bucketCount = 144; // 10-minute buckets
    const bucketSize = span / bucketCount;
    
    const buckets = new Array(bucketCount).fill(0);
    
    attacks.forEach(attack => {
      const age = now - attack.timestamp;
      if (age <= span && age >= 0) {
        const bucketIndex = Math.floor(age / bucketSize);
        if (bucketIndex < bucketCount) {
          buckets[bucketCount - 1 - bucketIndex]++; // Reverse for left-to-right timeline
        }
      }
    });
    
    return buckets;
  };

  const timelineData = generateTimelineData();
  const maxBucketValue = Math.max(...timelineData, 1);

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString([], {
      month: 'short',
      day: 'numeric'
    });
  };

  // Calculate selected range position on timeline
  const now = Date.now();
  const timelineSpan = 24 * 60 * 60 * 1000;
  const selectedStart = Math.max(0, Math.min(1, (timelineSpan - (now - localTimeRange[0])) / timelineSpan));
  const selectedEnd = Math.max(0, Math.min(1, (timelineSpan - (now - localTimeRange[1])) / timelineSpan));

  return (
    <div className="bg-gray-900/80 backdrop-blur-sm border border-gray-700/50 rounded-lg p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <h3 className="text-white font-bold text-sm uppercase tracking-wide">
            Timeline Control
          </h3>
          {isManualControl && (
            <button
              onClick={resetToLive}
              className="px-2 py-1 bg-green-600/20 hover:bg-green-600/40 text-green-400 border border-green-500/30 rounded text-xs font-medium transition-all duration-200"
            >
              🔴 Go Live
            </button>
          )}
        </div>
        
        <div className="text-xs text-gray-400">
          {formatDate(localTimeRange[0])} {formatTime(localTimeRange[0])} - {formatTime(localTimeRange[1])}
        </div>
      </div>

      {/* Time Presets */}
      <div className="flex items-center space-x-2 mb-4">
        <span className="text-gray-400 text-xs font-medium">Quick Select:</span>
        <div className="flex space-x-1">
          {presets.map(preset => (
            <button
              key={preset.label}
              onClick={() => handlePresetClick(preset.duration)}
              className="px-2 py-1 bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white rounded text-xs font-medium transition-all duration-200"
              title={preset.name}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Timeline Visualization */}
      <div className="space-y-2">
        <div 
          ref={timelineRef}
          className="relative h-12 bg-gray-800/50 rounded cursor-pointer hover:bg-gray-800/70 transition-colors duration-200"
          onClick={handleTimelineClick}
        >
          {/* Attack frequency bars */}
          <div className="absolute inset-0 flex items-end px-1 py-1">
            {timelineData.map((value, index) => (
              <div
                key={index}
                className="flex-1 bg-gradient-to-t from-cyan-500/60 to-cyan-400/80 mx-px rounded-sm min-h-[2px]"
                style={{
                  height: `${Math.max(2, (value / maxBucketValue) * 100)}%`
                }}
              />
            ))}
          </div>

          {/* Selected time range overlay */}
          <div
            className="absolute top-0 bottom-0 bg-yellow-400/20 border-l-2 border-r-2 border-yellow-400/60 backdrop-blur-sm"
            style={{
              left: `${selectedStart * 100}%`,
              width: `${(selectedEnd - selectedStart) * 100}%`
            }}
          >
            <div className="absolute -top-1 left-0 w-2 h-2 bg-yellow-400 rounded-full transform -translate-x-1"></div>
            <div className="absolute -top-1 right-0 w-2 h-2 bg-yellow-400 rounded-full transform translate-x-1"></div>
          </div>
        </div>

        {/* Timeline Labels */}
        <div className="flex justify-between text-xs text-gray-500">
          <span>24h ago</span>
          <span>12h ago</span>
          <span>6h ago</span>
          <span>Now</span>
        </div>
      </div>

      {/* Status Info */}
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-700/50">
        <div className="flex items-center space-x-4 text-xs">
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-cyan-400 rounded-full"></div>
            <span className="text-gray-400">Attack Frequency</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
            <span className="text-gray-400">Selected Range</span>
          </div>
        </div>
        
        <div className="text-xs text-gray-400">
          {attacks.filter(a => a.timestamp >= localTimeRange[0] && a.timestamp <= localTimeRange[1]).length} attacks in range
        </div>
      </div>
    </div>
  );
};

export default TimelineScrubber;