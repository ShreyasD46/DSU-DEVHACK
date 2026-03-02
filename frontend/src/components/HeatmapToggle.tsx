import React from 'react';

interface HeatmapToggleProps {
  enabled: boolean;
  onChange: (enabled: boolean) => void;
}

const HeatmapToggle: React.FC<HeatmapToggleProps> = ({ enabled, onChange }) => {
  return (
    <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-700/50 rounded-lg p-4">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <h4 className="text-white font-bold text-sm uppercase tracking-wide mb-1">
            Heatmap Overlay
          </h4>
          <p className="text-gray-400 text-xs">
            Show attack source intensity as heat zones
          </p>
        </div>
        
        <div className="ml-4">
          <button
            onClick={() => onChange(!enabled)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-gray-900 ${
              enabled ? 'bg-cyan-600' : 'bg-gray-600'
            }`}
            aria-pressed={enabled}
            aria-label={`${enabled ? 'Disable' : 'Enable'} heatmap overlay`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                enabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Additional Heatmap Controls */}
      {enabled && (
        <div className="mt-4 pt-3 border-t border-gray-700/50">
          <div className="space-y-3">
            {/* Intensity Legend */}
            <div>
              <div className="text-xs text-gray-400 mb-2 uppercase tracking-wide">
                Intensity Scale
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-xs text-gray-500">Low</span>
                <div className="flex-1 h-2 bg-gradient-to-r from-yellow-600/30 via-orange-500/60 to-red-500/90 rounded-full"></div>
                <span className="text-xs text-gray-300">High</span>
              </div>
            </div>

            {/* Heatmap Info */}
            <div className="bg-gray-800/30 rounded p-2">
              <div className="flex items-center space-x-2 text-xs text-gray-400">
                <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                <span>Heat zones indicate attack source density</span>
              </div>
              <div className="flex items-center space-x-2 text-xs text-gray-400 mt-1">
                <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                <span>Brighter colors = more attacks from that region</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HeatmapToggle;