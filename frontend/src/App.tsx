import React, {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
} from "react";
import * as THREE from "three";
import {
  Shield,
  Activity,
  Globe,
  AlertTriangle,
  Play,
  Pause,
  RotateCcw,
  Maximize,
  Minimize,
  TrendingUp,
  TrendingDown,
  Zap,
  Server,
  Wifi,
  X,
} from "lucide-react";

// Types and Interfaces
interface Attack {
  id: string;
  sourceCountry: string;
  targetCountry: string;
  sourceCoords: [number, number];
  targetCoords: [number, number];
  intensity: number;
  type:
    | "HTTP_FLOOD"
    | "SYN_FLOOD"
    | "UDP_FLOOD"
    | "ICMP_FLOOD"
    | "DNS_AMP"
    | "NTP_AMP";
  timestamp: number;
  duration: number;
}

interface Stats {
  totalAttacks: number;
  activeAttacks: number;
  threatsBlocked: number;
  affectedCountries: number;
  peakTraffic: string;
  systemStatus: "HEALTHY" | "WARNING" | "CRITICAL";
  dataSource: "LIVE" | "SIMULATED" | "OFFLINE";
  lastUpdate: number;
}

interface TrendData {
  attacks: { value: number; change: number };
  threats: { value: number; change: number };
  countries: { value: number; change: number };
}

// Globe Component
const GlobeView: React.FC<{
  attacks: Attack[];
  isPlaying: boolean;
  currentTime: number;
  showHeatmap: boolean;
  onAttackClick: (attack: Attack) => void;
}> = ({ attacks, isPlaying, currentTime, showHeatmap, onAttackClick }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene>();
  const rendererRef = useRef<THREE.WebGLRenderer>();
  const cameraRef = useRef<THREE.PerspectiveCamera>();
  const globeRef = useRef<THREE.Mesh>();
  const animationIdRef = useRef<number>();
  const attackLinesRef = useRef<THREE.Group>();

  useEffect(() => {
    if (!mountRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    mountRef.current.appendChild(renderer.domElement);

    // Globe creation
    const geometry = new THREE.SphereGeometry(5, 64, 64);
    const material = new THREE.MeshPhongMaterial({
      color: 0x2563eb,
      transparent: true,
      opacity: 0.8,
      wireframe: false,
    });

    const globe = new THREE.Mesh(geometry, material);
    scene.add(globe);

    // Wireframe overlay
    const wireframeGeometry = new THREE.SphereGeometry(5.01, 32, 32);
    const wireframeMaterial = new THREE.MeshBasicMaterial({
      color: 0x60a5fa,
      wireframe: true,
      transparent: true,
      opacity: 0.3,
    });
    const wireframe = new THREE.Mesh(wireframeGeometry, wireframeMaterial);
    scene.add(wireframe);

    // Attack lines group
    const attackLines = new THREE.Group();
    scene.add(attackLines);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0xffffff, 1, 100);
    pointLight.position.set(10, 10, 10);
    scene.add(pointLight);

    camera.position.z = 15;

    // Store references
    sceneRef.current = scene;
    rendererRef.current = renderer;
    cameraRef.current = camera;
    globeRef.current = globe;
    attackLinesRef.current = attackLines;

    // Animation loop
    const animate = () => {
      if (!globe) return;

      if (isPlaying) {
        globe.rotation.y += 0.005;
        wireframe.rotation.y += 0.003;
      }

      renderer.render(scene, camera);
      animationIdRef.current = requestAnimationFrame(animate);
    };
    animate();

    // Handle resize
    const handleResize = () => {
      if (!camera || !renderer) return;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  // Update attack visualizations
  useEffect(() => {
    if (!attackLinesRef.current) return;

    // Clear existing attack lines
    attackLinesRef.current.clear();

    const activeAttacks = attacks.filter(
      (attack) =>
        currentTime >= attack.timestamp &&
        currentTime <= attack.timestamp + attack.duration
    );

    activeAttacks.forEach((attack) => {
      const sourcePos = latLngToVector3(
        attack.sourceCoords[0],
        attack.sourceCoords[1],
        5.1
      );
      const targetPos = latLngToVector3(
        attack.targetCoords[0],
        attack.targetCoords[1],
        5.1
      );

      // Create attack line
      const curve = new THREE.QuadraticBezierCurve3(
        sourcePos,
        sourcePos.clone().lerp(targetPos, 0.5).multiplyScalar(1.3),
        targetPos
      );

      const points = curve.getPoints(50);
      const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);

      const intensity = Math.min(attack.intensity / 1000, 1);
      const color = new THREE.Color().setHSL(0, 1, 0.5 + intensity * 0.5);

      const lineMaterial = new THREE.LineBasicMaterial({
        color: color,
        transparent: true,
        opacity: 0.7 + intensity * 0.3,
      });

      const line = new THREE.Line(lineGeometry, lineMaterial);
      attackLinesRef.current?.add(line);

      // Add pulsing source marker
      const markerGeometry = new THREE.SphereGeometry(
        0.05 + intensity * 0.05,
        8,
        8
      );
      const markerMaterial = new THREE.MeshBasicMaterial({
        color: color,
        transparent: true,
        opacity: 0.8,
      });
      const marker = new THREE.Mesh(markerGeometry, markerMaterial);
      marker.position.copy(sourcePos);
      attackLinesRef.current?.add(marker);
    });
  }, [attacks, currentTime]);

  // Helper function to convert lat/lng to 3D position
  const latLngToVector3 = (lat: number, lng: number, radius: number) => {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lng + 180) * (Math.PI / 180);

    const x = -(radius * Math.sin(phi) * Math.cos(theta));
    const z = radius * Math.sin(phi) * Math.sin(theta);
    const y = radius * Math.cos(phi);

    return new THREE.Vector3(x, y, z);
  };

  return <div ref={mountRef} className="w-full h-full" />;
};

// Header Component
const Header: React.FC<{ stats: Stats; isFullscreen: boolean }> = ({
  stats,
  isFullscreen,
}) => {
  if (isFullscreen) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "HEALTHY":
        return "text-green-400";
      case "WARNING":
        return "text-yellow-400";
      case "CRITICAL":
        return "text-red-400";
      default:
        return "text-gray-400";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "HEALTHY":
        return <Shield className="w-4 h-4" />;
      case "WARNING":
        return <AlertTriangle className="w-4 h-4" />;
      case "CRITICAL":
        return <Zap className="w-4 h-4" />;
      default:
        return <Server className="w-4 h-4" />;
    }
  };

  return (
    <header className="bg-slate-900/80 backdrop-blur-md border-b border-slate-700/50 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Shield className="w-6 h-6 text-blue-400" />
            <h1 className="text-xl font-bold text-white">CyberShield SOC</h1>
          </div>
          <div className="flex items-center space-x-2 text-sm">
            <div
              className={`flex items-center space-x-1 ${getStatusColor(
                stats.systemStatus
              )}`}
            >
              {getStatusIcon(stats.systemStatus)}
              <span>System {stats.systemStatus}</span>
            </div>
            <div className="text-gray-400">|</div>
            <div className="flex items-center space-x-1 text-blue-400">
              <Wifi className="w-4 h-4" />
              <span>{stats.dataSource}</span>
            </div>
          </div>
        </div>
        <div className="text-sm text-gray-400">
          Last Update: {new Date(stats.lastUpdate).toLocaleTimeString()}
        </div>
      </div>
    </header>
  );
};

// Stats Panel Component
const StatsPanel: React.FC<{
  stats: Stats;
  trends: TrendData;
  isFullscreen: boolean;
  attackTypes: Record<string, number>;
}> = ({ stats, trends, isFullscreen, attackTypes }) => {
  if (isFullscreen) return null;

  const StatCard: React.FC<{
    title: string;
    value: string;
    trend?: { value: number; change: number };
    icon: React.ReactNode;
    color: string;
  }> = ({ title, value, trend, icon, color }) => (
    <div className="bg-slate-800/60 backdrop-blur-sm border border-slate-700/50 rounded-lg p-4 hover:bg-slate-800/80 transition-colors">
      <div className="flex items-center justify-between mb-2">
        <div className={`p-2 rounded-lg ${color}`}>{icon}</div>
        {trend && (
          <div
            className={`flex items-center space-x-1 text-sm ${
              trend.change >= 0 ? "text-green-400" : "text-red-400"
            }`}
          >
            {trend.change >= 0 ? (
              <TrendingUp className="w-4 h-4" />
            ) : (
              <TrendingDown className="w-4 h-4" />
            )}
            <span>{Math.abs(trend.change)}%</span>
          </div>
        )}
      </div>
      <div className="text-2xl font-bold text-white mb-1">{value}</div>
      <div className="text-sm text-gray-400">{title}</div>
    </div>
  );

  return (
    <div className="bg-slate-900/80 backdrop-blur-md border-r border-slate-700/50 w-80 p-6 space-y-6 overflow-y-auto">
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-white flex items-center space-x-2">
          <Activity className="w-5 h-5 text-blue-400" />
          <span>Threat Overview</span>
        </h2>

        <StatCard
          title="Total Attacks Today"
          value={stats.totalAttacks.toLocaleString()}
          trend={trends.attacks}
          icon={<Zap className="w-5 h-5" />}
          color="bg-red-500/20 text-red-400"
        />

        <StatCard
          title="Active Threats"
          value={stats.activeAttacks.toString()}
          icon={<AlertTriangle className="w-5 h-5" />}
          color="bg-yellow-500/20 text-yellow-400"
        />

        <StatCard
          title="Threats Blocked"
          value={stats.threatsBlocked.toLocaleString()}
          trend={trends.threats}
          icon={<Shield className="w-5 h-5" />}
          color="bg-green-500/20 text-green-400"
        />

        <StatCard
          title="Affected Countries"
          value={stats.affectedCountries.toString()}
          trend={trends.countries}
          icon={<Globe className="w-5 h-5" />}
          color="bg-blue-500/20 text-blue-400"
        />
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-white">Attack Types</h3>
        <div className="space-y-2">
          {Object.entries(attackTypes).map(([type, count]) => (
            <div
              key={type}
              className="flex items-center justify-between p-3 bg-slate-800/40 rounded-lg"
            >
              <span className="text-gray-300">{type.replace("_", " ")}</span>
              <span className="text-white font-semibold">{count}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="text-lg font-semibold text-white">System Info</h3>
        <div className="text-sm text-gray-400">
          <div>Peak Traffic: {stats.peakTraffic}</div>
          <div>Uptime: 99.7%</div>
          <div>Response Time: 12ms</div>
        </div>
      </div>
    </div>
  );
};

// Controls Component
const Controls: React.FC<{
  isPlaying: boolean;
  onPlayPause: () => void;
  onReset: () => void;
  onToggleFullscreen: () => void;
  onToggleHeatmap: () => void;
  isFullscreen: boolean;
  showHeatmap: boolean;
}> = ({
  isPlaying,
  onPlayPause,
  onReset,
  onToggleFullscreen,
  onToggleHeatmap,
  isFullscreen,
  showHeatmap,
}) => {
  return (
    <div
      className={`absolute bottom-6 left-1/2 transform -translate-x-1/2 bg-slate-900/90 backdrop-blur-md rounded-full px-6 py-3 border border-slate-700/50 ${
        isFullscreen ? "opacity-0 hover:opacity-100" : ""
      } transition-opacity duration-300`}
    >
      <div className="flex items-center space-x-4">
        <button
          onClick={onPlayPause}
          className="p-2 bg-blue-600 hover:bg-blue-700 rounded-full text-white transition-colors"
        >
          {isPlaying ? (
            <Pause className="w-4 h-4" />
          ) : (
            <Play className="w-4 h-4" />
          )}
        </button>

        <button
          onClick={onReset}
          className="p-2 bg-slate-700 hover:bg-slate-600 rounded-full text-white transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        <button
          onClick={onToggleHeatmap}
          className={`p-2 rounded-full text-white transition-colors ${
            showHeatmap
              ? "bg-green-600 hover:bg-green-700"
              : "bg-slate-700 hover:bg-slate-600"
          }`}
        >
          <Wifi className="w-4 h-4" />
        </button>

        <button
          onClick={onToggleFullscreen}
          className="p-2 bg-slate-700 hover:bg-slate-600 rounded-full text-white transition-colors"
        >
          {isFullscreen ? (
            <Minimize className="w-4 h-4" />
          ) : (
            <Maximize className="w-4 h-4" />
          )}
        </button>
      </div>
    </div>
  );
};

// Timeline Component
const TimelineScrubber: React.FC<{
  currentTime: number;
  maxTime: number;
  onTimeChange: (time: number) => void;
  isFullscreen: boolean;
}> = ({ currentTime, maxTime, onTimeChange, isFullscreen }) => {
  if (isFullscreen) return null;

  return (
    <div className="bg-slate-900/80 backdrop-blur-md border-t border-slate-700/50 px-6 py-4">
      <div className="flex items-center space-x-4">
        <div className="text-sm text-gray-400 w-20">
          {Math.floor(currentTime / 1000)}s
        </div>
        <div className="flex-1">
          <input
            type="range"
            min={0}
            max={maxTime}
            value={currentTime}
            onChange={(e) => onTimeChange(Number(e.target.value))}
            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer slider"
          />
        </div>
        <div className="text-sm text-gray-400 w-20">
          {Math.floor(maxTime / 1000)}s
        </div>
      </div>
    </div>
  );
};

// Toast Notification Component
const ToastNotification: React.FC<{
  message: string;
  type: "info" | "warning" | "error";
  onClose: () => void;
}> = ({ message, type, onClose }) => {
  const colors = {
    info: "bg-blue-600",
    warning: "bg-yellow-600",
    error: "bg-red-600",
  };

  useEffect(() => {
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div
      className={`fixed top-4 right-4 ${colors[type]} text-white px-4 py-3 rounded-lg shadow-lg z-50 flex items-center space-x-2`}
    >
      <AlertTriangle className="w-5 h-5" />
      <span>{message}</span>
      <button onClick={onClose} className="ml-2">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

// Main App Component
const App: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [selectedAttack, setSelectedAttack] = useState<Attack | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    type: "info" | "warning" | "error";
  } | null>(null);

  // Sample data generation
  const attacks = useMemo(() => {
    const attackTypes = [
      "HTTP_FLOOD",
      "SYN_FLOOD",
      "UDP_FLOOD",
      "ICMP_FLOOD",
      "DNS_AMP",
      "NTP_AMP",
    ] as const;
    const countries = [
      { name: "Russia", coords: [55.7558, 37.6173] },
      { name: "China", coords: [39.9042, 116.4074] },
      { name: "USA", coords: [40.7128, -74.006] },
      { name: "Germany", coords: [52.52, 13.405] },
      { name: "Brazil", coords: [-23.5505, -46.6333] },
      { name: "India", coords: [28.6139, 77.209] },
      { name: "Japan", coords: [35.6762, 139.6503] },
      { name: "UK", coords: [51.5074, -0.1278] },
      { name: "France", coords: [48.8566, 2.3522] },
      { name: "South Korea", coords: [37.5665, 126.978] },
    ];

    return Array.from({ length: 50 }, (_, i) => {
      const source = countries[Math.floor(Math.random() * countries.length)];
      const target = countries[Math.floor(Math.random() * countries.length)];

      return {
        id: `attack-${i}`,
        sourceCountry: source.name,
        targetCountry: target.name,
        sourceCoords: source.coords as [number, number],
        targetCoords: target.coords as [number, number],
        intensity: Math.random() * 1000 + 100,
        type: attackTypes[Math.floor(Math.random() * attackTypes.length)],
        timestamp: Math.random() * 30000,
        duration: Math.random() * 5000 + 1000,
      };
    });
  }, []);

  const stats: Stats = {
    totalAttacks: 15847,
    activeAttacks: attacks.filter(
      (a) =>
        currentTime >= a.timestamp && currentTime <= a.timestamp + a.duration
    ).length,
    threatsBlocked: 142893,
    affectedCountries: 67,
    peakTraffic: "2.3 Tbps",
    systemStatus: "HEALTHY",
    dataSource: "LIVE",
    lastUpdate: Date.now(),
  };

  const trends: TrendData = {
    attacks: { value: stats.totalAttacks, change: 12.5 },
    threats: { value: stats.threatsBlocked, change: -5.2 },
    countries: { value: stats.affectedCountries, change: 8.1 },
  };

  const attackTypes = attacks.reduce((acc, attack) => {
    acc[attack.type] = (acc[attack.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Timeline management
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setCurrentTime((prev) => {
        const maxTime = Math.max(
          ...attacks.map((a) => a.timestamp + a.duration)
        );
        return prev >= maxTime ? 0 : prev + 100;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isPlaying, attacks]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      switch (e.key.toLowerCase()) {
        case " ":
          e.preventDefault();
          setIsPlaying(!isPlaying);
          break;
        case "h":
          setShowHeatmap(!showHeatmap);
          break;
        case "f":
          setIsFullscreen(!isFullscreen);
          break;
        case "r":
          setCurrentTime(0);
          break;
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [isPlaying, showHeatmap, isFullscreen]);

  // High threat detection
  useEffect(() => {
    const activeAttacks = attacks.filter(
      (a) =>
        currentTime >= a.timestamp && currentTime <= a.timestamp + a.duration
    );

    if (activeAttacks.length > 10) {
      setToast({
        message: `High threat activity detected: ${activeAttacks.length} concurrent attacks`,
        type: "warning",
      });
    }
  }, [currentTime, attacks]);

  const maxTime = Math.max(...attacks.map((a) => a.timestamp + a.duration));

  const handlePlayPause = () => setIsPlaying(!isPlaying);
  const handleReset = () => setCurrentTime(0);
  const handleToggleFullscreen = () => setIsFullscreen(!isFullscreen);
  const handleToggleHeatmap = () => setShowHeatmap(!showHeatmap);
  const handleAttackClick = (attack: Attack) => setSelectedAttack(attack);

  return (
    <div className="h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white overflow-hidden relative">
      {/* Animated background */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20 animate-pulse"></div>
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900/20 via-transparent to-transparent"></div>
      </div>

      <div className="relative z-10 h-full flex flex-col">
        <Header stats={stats} isFullscreen={isFullscreen} />

        <div className="flex-1 flex relative">
          <StatsPanel
            stats={stats}
            trends={trends}
            isFullscreen={isFullscreen}
            attackTypes={attackTypes}
          />

          <div className="flex-1 relative">
            <GlobeView
              attacks={attacks}
              isPlaying={isPlaying}
              currentTime={currentTime}
              showHeatmap={showHeatmap}
              onAttackClick={handleAttackClick}
            />

            <Controls
              isPlaying={isPlaying}
              onPlayPause={handlePlayPause}
              onReset={handleReset}
              onToggleFullscreen={handleToggleFullscreen}
              onToggleHeatmap={handleToggleHeatmap}
              isFullscreen={isFullscreen}
              showHeatmap={showHeatmap}
            />

            {/* Radar sweep effect */}
            <div className="absolute inset-0 pointer-events-none">
              <div
                className="absolute top-0 left-0 w-full h-full bg-gradient-conic from-transparent via-blue-500/10 to-transparent animate-spin"
                style={{ animationDuration: "8s" }}
              ></div>
            </div>
          </div>
        </div>

        <TimelineScrubber
          currentTime={currentTime}
          maxTime={maxTime}
          onTimeChange={setCurrentTime}
          isFullscreen={isFullscreen}
        />
      </div>

      {/* Toast notifications */}
      {toast && (
        <ToastNotification
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Keyboard shortcuts help (hidden, activated with ?) */}
      <style jsx>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #3b82f6;
          cursor: pointer;
        }

        .slider::-moz-range-thumb {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #3b82f6;
          cursor: pointer;
          border: none;
        }
      `}</style>
    </div>
  );
};

export default App;
