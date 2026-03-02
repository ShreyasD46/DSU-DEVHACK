import React from 'react';
import { Attack } from '../hooks/useAttacks';

interface AttackModalProps {
  attack: Attack;
  onClose: () => void;
}

const AttackModal: React.FC<AttackModalProps> = ({ attack, onClose }) => {
  const getAttackIcon = (attackType: string) => {
    const icons = {
      'ddos': '⚡',
      'malware': '🦠',
      'phishing': '🎣',
      'vulnerability': '🔓',
      'webcrawler': '🕷️',
      'bruteforce': '🔨'
    };
    return icons[attackType.toLowerCase()] || '🚨';
  };

  const getAttackColor = (attackType: string) => {
    const colors = {
      'ddos': 'text-pink-400 bg-pink-500/10 border-pink-500/30',
      'malware': 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30',
      'phishing': 'text-orange-400 bg-orange-500/10 border-orange-500/30',
      'vulnerability': 'text-purple-400 bg-purple-500/10 border-purple-500/30',
      'webcrawler': 'text-green-400 bg-green-500/10 border-green-500/30',
      'bruteforce': 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30'
    };
    return colors[attackType.toLowerCase()] || 'text-gray-400 bg-gray-500/10 border-gray-500/30';
  };

  const getSeverityLevel = (intensity: number) => {
    if (intensity > 0.7) return { level: 'Critical', color: 'text-red-400', bg: 'bg-red-500/20' };
    if (intensity > 0.4) return { level: 'High', color: 'text-orange-400', bg: 'bg-orange-500/20' };
    if (intensity > 0.2) return { level: 'Medium', color: 'text-yellow-400', bg: 'bg-yellow-500/20' };
    return { level: 'Low', color: 'text-green-400', bg: 'bg-green-500/20' };
  };

  const severity = getSeverityLevel(attack.intensity);
  const duration = attack.duration ? `${Math.floor(attack.duration / 60)}m ${attack.duration % 60}s` : 'Unknown';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-gray-900 border border-gray-700 rounded-lg shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gray-900/95 backdrop-blur-sm border-b border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-2xl ${getAttackColor(attack.attackType)}`}>
                {getAttackIcon(attack.attackType)}
              </div>
              <div>
                <h2 className="text-xl font-bold text-white uppercase tracking-wide">
                  {attack.attackType} Attack
                </h2>
                <div className="flex items-center space-x-3 mt-1">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${severity.color} ${severity.bg}`}>
                    {severity.level} Severity
                  </span>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    attack.blocked ? 'text-green-400 bg-green-500/20' : 'text-red-400 bg-red-500/20'
                  }`}>
                    {attack.blocked ? '🛡️ Blocked' : '⚠️ Active'}
                  </span>
                </div>
              </div>
            </div>
            
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white hover:bg-gray-800 rounded transition-colors"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Attack Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Source Information */}
            <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
              <h3 className="text-white font-semibold mb-3 flex items-center">
                🎯 Source Information
              </h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-400">Country:</span>
                  <span className="text-white font-medium">{attack.sourceCountry}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">IP Address:</span>
                  <span className="text-white font-mono">{attack.sourceIp}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Coordinates:</span>
                  <span className="text-white font-mono text-sm">
                    {attack.sourceLat.toFixed(4)}, {attack.sourceLng.toFixed(4)}
                  </span>
                </div>
              </div>
            </div>

            {/* Target Information */}
            <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
              <h3 className="text-white font-semibold mb-3 flex items-center">
                🎯 Target Information
              </h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-400">Country:</span>
                  <span className="text-white font-medium">{attack.targetCountry}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">IP Address:</span>
                  <span className="text-white font-mono">{attack.targetIp}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Coordinates:</span>
                  <span className="text-white font-mono text-sm">
                    {attack.targetLat.toFixed(4)}, {attack.targetLng.toFixed(4)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Attack Details */}
          <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
            <h3 className="text-white font-semibold mb-3 flex items-center">
              📊 Attack Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-cyan-400">
                  {(attack.intensity * 100).toFixed(1)}%
                </div>
                <div className="text-xs text-gray-400 uppercase tracking-wide">Intensity</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-400">
                  {duration}
                </div>
                <div className="text-xs text-gray-400 uppercase tracking-wide">Duration</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-400">
                  {new Date(attack.timestamp).toLocaleTimeString()}
                </div>
                <div className="text-xs text-gray-400 uppercase tracking-wide">Started At</div>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
            <h3 className="text-white font-semibold mb-3 flex items-center">
              ⏱️ Attack Timeline
            </h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                <span className="text-sm text-gray-300">
                  Attack initiated from {attack.sourceCountry}
                </span>
                <span className="text-xs text-gray-500">
                  {new Date(attack.timestamp).toLocaleString()}
                </span>
              </div>
              
              <div className="flex items-center space-x-3">
                <div className={`w-2 h-2 ${attack.blocked ? 'bg-green-500' : 'bg-orange-500'} rounded-full`}></div>
                <span className="text-sm text-gray-300">
                  {attack.blocked ? 'Attack blocked by security systems' : 'Attack in progress'}
                </span>
                <span className="text-xs text-gray-500">
                  {attack.blocked ? 'Automated response' : 'Ongoing monitoring'}
                </span>
              </div>

              {attack.duration && (
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
                  <span className="text-sm text-gray-300">
                    Estimated completion
                  </span>
                  <span className="text-xs text-gray-500">
                    {new Date(attack.timestamp + (attack.duration * 1000)).toLocaleString()}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Threat Intelligence */}
          <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
            <h3 className="text-white font-semibold mb-3 flex items-center">
              🧠 Threat Intelligence
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="text-sm font-medium text-gray-300 mb-2">Risk Assessment</h4>
                <div className="space-y-1 text-xs text-gray-400">
                  <div>• Geographic origin: {attack.sourceCountry}</div>
                  <div>• Attack vector: {attack.attackType.toUpperCase()}</div>
                  <div>• Threat level: {severity.level}</div>
                  <div>• Defense status: {attack.blocked ? 'Protected' : 'Monitoring'}</div>
                </div>
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-300 mb-2">Recommended Actions</h4>
                <div className="space-y-1 text-xs text-gray-400">
                  {attack.blocked ? (
                    <>
                      <div>✅ Traffic successfully filtered</div>
                      <div>✅ IP address added to blocklist</div>
                      <div>🔍 Continue monitoring for variants</div>
                    </>
                  ) : (
                    <>
                      <div>⚠️ Implement rate limiting</div>
                      <div>⚠️ Review firewall rules</div>
                      <div>🚨 Consider blocking source IP</div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gray-900/95 backdrop-blur-sm border-t border-gray-700 p-4">
          <div className="flex items-center justify-between">
            <div className="text-xs text-gray-500">
              Attack ID: {attack.id}
            </div>
            <div className="flex space-x-2">
              <button 
                onClick={onClose}
                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded text-sm font-medium transition-colors"
              >
                Close
              </button>
              <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm font-medium transition-colors">
                View More Details
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AttackModal;