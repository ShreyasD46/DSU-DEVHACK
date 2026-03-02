import type { AttackEvent } from "../utils/types";

type Props = {
  attacks: AttackEvent[];
};

export default function Sidebar({ attacks }: Props) {
  return (
    <div className="bg-gray-900/70 backdrop-blur-md p-4 w-72 h-full text-sm border-l border-cyber">
      <h2 className="text-cyber text-lg font-bold mb-3">Live Attack Feed</h2>
      <div className="space-y-2 overflow-y-auto max-h-[80vh]">
        {attacks.slice(-10).map((a) => (
          <div
            key={a.id}
            className="bg-gray-800 p-2 rounded-lg border border-gray-700"
          >
            <p className="text-cyber font-semibold">
              {a.src.country} → {a.dst.country}
            </p>
            <p className="text-gray-400 text-xs">
              {a.category} • Confidence {Math.round(a.confidence * 100)}%
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
