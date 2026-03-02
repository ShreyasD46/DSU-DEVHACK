import React from "react";
import type { AttackStats } from "../hooks/useAttacks";

interface HeaderProps {
  stats: AttackStats;
  isLoading: boolean;
  isPaused: boolean;
  onPauseToggle: () => void;
  onRefresh: () => void;
  onAddMockAttack: () => void;
  onClearAttacks: () => void;
}

const Header: React.FC<HeaderProps> = ({
  stats,
  isLoading,
  isPaused,
  onPauseToggle,
  onRefresh,
  onAddMockAttack,
  onClearAttacks,
}) => {
  return (
    <header className="relative h-16 bg-gradient-to-r from-black via-gray-900 to-black border-b border-gray-800">
      <div className="flex items-center justify-between h-full px-6">
        {/* Left Side - Branding */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-3">
            <div className="relative">
              <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">🌐</span>
              </div>
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
            </div>
            <div>
              <h1 className="text-white text-xl font-bold tracking-tight">
                DDoS THREAT MONITOR
              </h1>
              <div className="flex items-center space-x-2 text-xs">
                <span
                  className={`px-2 py-0.5 rounded-full text-white font-medium ${
                    isPaused ? "bg-yellow-600" : "bg-green-600"
                  }`}
                >
                  {isPaused ? "PAUSED" : "LIVE"}
                </span>
                <span className="text-gray-400">
                  Global Security Operations
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Center - Quick Stats */}
        <div className="hidden lg:flex items-center space-x-6">
          <div className="flex items-center space-x-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-red-400 tabular-nums">
                {stats.total.toLocaleString()}
              </div>
              <div className="text-xs text-gray-400 uppercase tracking-wide">
                Total Attacks
              </div>
            </div>
            <div className="w-px h-8 bg-gray-700"></div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-400 tabular-nums">
                {stats.blocked.toLocaleString()}
              </div>
              <div className="text-xs text-gray-400 uppercase tracking-wide">
                Blocked
              </div>
            </div>
            <div className="w-px h-8 bg-gray-700"></div>
            <div className="text-center">
              <div className="text-2xl font-bold text-cyan-400 tabular-nums">
                {stats.countries.size}
              </div>
              <div className="text-xs text-gray-400 uppercase tracking-wide">
                Countries
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Controls */}
        <div className="flex items-center space-x-3">
          {/* Control Buttons */}
          <div className="flex items-center space-x-2">
            <button
              onClick={onPauseToggle}
              className={`px-3 py-1.5 rounded text-sm font-medium transition-all duration-200 ${
                isPaused
                  ? "bg-green-600 hover:bg-green-700 text-white"
                  : "bg-yellow-600 hover:bg-yellow-700 text-white"
              }`}
              title={isPaused ? "Resume monitoring" : "Pause monitoring"}
            >
              {isPaused ? "▶️ Resume" : "⏸️ Pause"}
            </button>

            <button
              onClick={onRefresh}
              disabled={isLoading}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded text-sm font-medium transition-all duration-200"
              title="Refresh data"
            >
              {isLoading ? (
                <span className="flex items-center space-x-1">
                  <div className="w-3 h-3 border border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Loading</span>
                </span>
              ) : (
                "🔄 Refresh"
              )}
            </button>

            {/* Dev Controls (hidden in production) */}
            {import.meta.env.MODE === "development" && (
              <>
                <div className="w-px h-6 bg-gray-600"></div>
                <button
                  onClick={onAddMockAttack}
                  className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded text-sm font-medium transition-all duration-200"
                  title="Add mock attack (dev)"
                >
                  ➕ Mock
                </button>
                <button
                  onClick={onClearAttacks}
                  className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded text-sm font-medium transition-all duration-200"
                  title="Clear all attacks (dev)"
                >
                  🗑️ Clear
                </button>
              </>
            )}
          </div>

          {/* Threat Level Indicator */}
          <div className="flex items-center space-x-2 px-3 py-1.5 bg-gray-800/50 rounded border border-gray-700">
            <div
              className={`w-2 h-2 rounded-full ${
                stats.total > 100
                  ? "bg-red-500 animate-pulse"
                  : stats.total > 50
                  ? "bg-orange-500"
                  : "bg-green-500"
              }`}
            ></div>
            <span className="text-white text-sm font-medium">
              {stats.total > 100 ? "HIGH" : stats.total > 50 ? "MEDIUM" : "LOW"}
            </span>
            <span className="text-gray-400 text-xs">THREAT</span>
          </div>
        </div>
      </div>

      {/* Progress Bar for Loading */}
      {isLoading && (
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-800 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 animate-pulse"></div>
        </div>
      )}
    </header>
  );
};

export default Header;
