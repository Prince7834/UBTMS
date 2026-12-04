import { useNavigate } from 'react-router-dom';
import { Bus as BusIcon, GraduationCap } from 'lucide-react';

/*
 * Stylised fleet map. Bus positions are SIMULATED from route + status (no GPS yet).
 * Real live tracking would replace this with the Google Maps API and a GPS feed.
 */
const W = 640;
const H = 340;
const C = { x: 320, y: 170 };

const bez = (a, b, c, t) => {
  const u = 1 - t;
  return { x: u * u * a.x + 2 * u * t * b.x + t * t * c.x, y: u * u * a.y + 2 * u * t * b.y + t * t * c.y };
};
const short = (s, n = 18) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

export default function FleetMap({ routes, buses }) {
  const navigate = useNavigate();
  const n = Math.max(routes.length, 1);

  const items = routes.map((r, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n + 0.3;
    const dest = { x: C.x + 240 * Math.cos(a), y: C.y + 118 * Math.sin(a) };
    const dx = dest.x - C.x;
    const dy = dest.y - C.y;
    const len = Math.hypot(dx, dy) || 1;
    const ctrl = { x: (C.x + dest.x) / 2 - (dy / len) * 28, y: (C.y + dest.y) / 2 + (dx / len) * 28 };
    const bus = buses.find((b) => b.routeId === r.id && b.status === 'On Route');
    return { r, dest, ctrl, bus, pos: bus ? bez(C, ctrl, dest, 0.55) : null };
  });

  const parked = buses.filter((b) => b.status === 'Active').length;

  return (
    <div className="map-wrap">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Simulated map of bus routes around the university campus">
        {/* streets */}
        {[60, 120, 180, 240, 300].map((y) => (
          <line key={`h${y}`} x1="0" x2={W} y1={y} y2={y} stroke="#e1e8f6" strokeWidth="1" />
        ))}
        {[80, 160, 240, 320, 400, 480, 560].map((x) => (
          <line key={`v${x}`} y1="0" y2={H} x1={x} x2={x} stroke="#e1e8f6" strokeWidth="1" />
        ))}
        {/* river */}
        <path d="M-10 290 C 120 230, 220 330, 330 285 S 560 240, 650 300" fill="none" stroke="#cfe3f7" strokeWidth="16" strokeLinecap="round" />

        {items.map(({ r, dest, ctrl }) => (
          <g key={r.id}>
            <path
              d={`M ${C.x} ${C.y} Q ${ctrl.x} ${ctrl.y} ${dest.x} ${dest.y}`}
              fill="none"
              stroke={r.status === 'Active' ? '#7b93ee' : '#b9c0d9'}
              strokeWidth="3"
              strokeDasharray={r.status === 'Active' ? '0' : '6 6'}
              strokeLinecap="round"
            />
            <circle cx={dest.x} cy={dest.y} r="5" fill="#fff" stroke="#2a3fae" strokeWidth="2.5" />
            <text
              x={dest.x + (dest.x > C.x + 20 ? 10 : dest.x < C.x - 20 ? -10 : 0)}
              y={dest.y + (Math.abs(dest.x - C.x) <= 20 ? (dest.y < C.y ? -12 : 20) : 4)}
              textAnchor={dest.x > C.x + 20 ? 'start' : dest.x < C.x - 20 ? 'end' : 'middle'}
              fontSize="11"
              fontWeight="600"
              fill="#4b557f"
            >
              {short(r.destination)}
            </text>
          </g>
        ))}

        {/* campus */}
        <circle cx={C.x} cy={C.y} r="20" fill="#132270" />
        <GraduationCap x={C.x - 11} y={C.y - 11} size={22} color="#fff" />
        <text x={C.x} y={C.y + 36} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#132270">
          University Main Campus
        </text>

        {/* buses on route */}
        {items
          .filter((i) => i.bus)
          .map(({ bus, pos, r }) => (
            <g
              key={bus.id}
              className="map-marker"
              transform={`translate(${pos.x} ${pos.y})`}
              onClick={() => navigate(`/buses/${bus.id}`)}
              role="link"
              aria-label={`${bus.busNumber} on ${r.name}`}
            >
              <title>{`${bus.busNumber} · ${r.name} (simulated position)`}</title>
              <circle className="pulse" r="12" fill="#3b5bdb" opacity="0.4" />
              <circle r="13" fill="#3b5bdb" stroke="#fff" strokeWidth="2.5" />
              <BusIcon x={-7} y={-7} size={14} color="#fff" />
            </g>
          ))}
      </svg>
      <div className="map-legend">
        <span><i className="status-dot bg-blue" /> On Route ({items.filter((i) => i.bus).length})</span>
        <span><i className="status-dot bg-green" /> Parked at campus – Active ({parked})</span>
        <span style={{ marginLeft: 'auto' }}>Simulated positions · live GPS via Google Maps API planned</span>
      </div>
    </div>
  );
}
