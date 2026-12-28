import React from 'react';

interface InteriorCockpitSvgProps {
  isMoto: boolean;
  seats: number;
  interiorMaterialId: string;
  rearWheelX: number;
  frontWheelX: number;
  groundY: number;
}

interface SeatPalette {
  base: string;
  dark: string;
  mid: string;
  light: string;
  stitch: string;
  accent: string;
  shell: string;
  isDiamond: boolean;
  isSportBucket: boolean;
  label: string;
}

function getPalette(materialId: string): SeatPalette {
  switch (materialId) {
    case 'nappa':
      return {
        base: '#5c311f',
        dark: '#2a130b',
        mid: '#6e3b25',
        light: '#a46442',
        stitch: '#e8c49a',
        accent: '#d9b382',
        shell: '#1b1d22',
        isDiamond: true,
        isSportBucket: false,
        label: 'Nappa',
      };
    case 'leather':
      return {
        base: '#704127',
        dark: '#381e10',
        mid: '#854e30',
        light: '#bd7c52',
        stitch: '#e2c7a4',
        accent: '#d4a373',
        shell: '#1f2329',
        isDiamond: false,
        isSportBucket: false,
        label: 'Cuero',
      };
    case 'alcantara':
      return {
        base: '#2b323e',
        dark: '#14181f',
        mid: '#384152',
        light: '#59657b',
        stitch: '#ef4444',
        accent: '#dc2626',
        shell: '#11161f',
        isDiamond: false,
        isSportBucket: true,
        label: 'Alcántara',
      };
    default: // cloth / fabric
      return {
        base: '#475569',
        dark: '#1e293b',
        mid: '#526277',
        light: '#8193aa',
        stitch: '#cbd5e1',
        accent: '#38bdf8',
        shell: '#1e242e',
        isDiamond: false,
        isSportBucket: false,
        label: 'Tela',
      };
  }
}

/**
 * Renders a sculpted side-profile automotive seat inside local SVG coords
 * oriented facing RIGHT (+X = front of vehicle), bottom rail at y = 0.
 */
const AutomotiveSeat: React.FC<{
  x: number;
  y: number;
  scale?: number;
  pal: SeatPalette;
  uid: string;
  isBucket?: boolean;
  isDriver?: boolean;
  isRear?: boolean;
}> = ({ x, y, scale = 1, pal, uid, isBucket = false, isDriver = false, isRear = false }) => {
  const bolsterGrad = `url(#seatBolster_${uid})`;
  const cushionGrad = `url(#seatCushion_${uid})`;
  const backGrad = `url(#seatBack_${uid})`;
  const metalGrad = `url(#seatRail_${uid})`;

  // Slight realistic recline
  const recline = isRear ? -11 : isBucket ? -16 : -14;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Soft ambient shadow under seat */}
      <ellipse cx="14" cy="4" rx="58" ry="8" fill="#000000" opacity="0.48" />

      {/* Sliding metal seat rails + floor mounting brackets */}
      {!isRear && (
        <g>
          <rect x="-46" y="-8" width="112" height="7" rx="2" fill={metalGrad} stroke="#0f172a" strokeWidth="1" />
          <rect x="-36" y="-12" width="14" height="5" rx="1" fill="#334155" />
          <rect x="34" y="-12" width="14" height="5" rx="1" fill="#334155" />
          {/* Sliding handle bar */}
          <path d="M56,-5 L74,-5 L76,-2 L56,-2 Z" fill="#94a3b8" />
        </g>
      )}

      {/* Lower seat base shell / plastic trim apron */}
      <path
        d={
          isRear
            ? 'M-48,-8 L48,-8 C58,-8 62,-20 56,-28 L-48,-28 Z'
            : 'M-44,-10 L58,-10 C68,-10 74,-22 68,-34 L-44,-34 Z'
        }
        fill={pal.shell}
        stroke="#0b0f16"
        strokeWidth="1.5"
      />

      {/* Sculpted seat bottom cushion (thigh support + raised front bolster) */}
      <path
        d={
          isRear
            ? 'M-42,-22 C-28,-38 14,-44 46,-40 C58,-38 66,-30 62,-18 C58,-10 42,-12 -40,-14 Z'
            : 'M-40,-22 C-22,-42 20,-48 56,-44 C70,-42 78,-34 74,-22 C68,-12 46,-14 -38,-16 Z'
        }
        fill={cushionGrad}
        stroke={pal.dark}
        strokeWidth="1.8"
      />

      {/* Cushion stitched thigh panels */}
      <path
        d="M-24,-20 C-10,-36 22,-41 52,-37"
        fill="none"
        stroke={pal.stitch}
        strokeWidth="1.1"
        strokeDasharray="3,2.5"
        opacity="0.72"
      />
      <path d="M6,-17 L14,-39" fill="none" stroke={pal.dark} strokeWidth="1.6" opacity="0.55" />
      <path d="M30,-17 L38,-37" fill="none" stroke={pal.dark} strokeWidth="1.6" opacity="0.55" />
      <path d="M-14,-18 L-6,-36" fill="none" stroke={pal.dark} strokeWidth="1.6" opacity="0.45" />

      {/* Highlight edge on front knee bolster */}
      <path
        d="M14,-42 C38,-44 62,-42 69,-30"
        fill="none"
        stroke={pal.light}
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.5"
      />

      {/* Reclined backrest assembly */}
      <g transform={`translate(-32, -26) rotate(${recline})`}>
        {/* Carbon / molded polymer rigid shell backplate */}
        <path
          d={
            isBucket
              ? 'M-22,2 C-26,-52 -24,-108 -14,-154 C-10,-168 6,-168 12,-154 C14,-118 14,-56 16,2 Z'
              : 'M-20,2 C-22,-48 -20,-96 -14,-128 C-10,-138 6,-138 10,-128 C14,-96 14,-46 16,2 Z'
          }
          fill={pal.shell}
          stroke="#05080d"
          strokeWidth="1.6"
        />

        {/* Contoured side bolster wing (gives true 3D bucket depth!) */}
        <path
          d={
            isBucket
              ? 'M-8,2 C-12,-48 -8,-102 -2,-142 C4,-162 24,-158 26,-138 C28,-98 30,-48 26,-12 C24,2 8,8 -8,2 Z'
              : 'M-6,2 C-10,-44 -6,-88 -2,-120 C2,-132 18,-130 22,-118 C24,-88 26,-44 22,-8 C20,2 6,8 -6,2 Z'
          }
          fill={bolsterGrad}
          stroke={pal.dark}
          strokeWidth="1.8"
        />

        {/* Main upholstered backrest face with lumbar curvature */}
        <path
          d={
            isBucket
              ? 'M0,-2 C4,-40 8,-86 6,-136 C12,-138 19,-132 20,-118 C22,-82 22,-38 18,-2 Z'
              : 'M2,-2 C6,-36 8,-78 6,-116 C12,-116 18,-112 18,-98 C20,-68 20,-34 16,-2 Z'
          }
          fill={backGrad}
          opacity="0.95"
        />

        {/* Stitched horizontal pleats or diamond quilting detail */}
        {pal.isDiamond ? (
          <g stroke={pal.stitch} strokeWidth="0.9" opacity="0.52">
            <path d="M-2,-24 L18,-44 M-3,-46 L19,-66 M-4,-68 L18,-88 M-3,-90 L16,-108" />
            <path d="M18,-24 L-2,-44 M19,-46 L-3,-66 M18,-68 L-4,-88 M16,-90 L-3,-108" />
          </g>
        ) : (
          <g stroke={pal.dark} strokeWidth="1.4" opacity="0.5">
            <line x1="-2" y1="-26" x2="21" y2="-28" />
            <line x1="-2" y1="-48" x2="22" y2="-50" />
            <line x1="-3" y1="-70" x2="21" y2="-72" />
            <line x1="-2" y1="-92" x2="20" y2="-94" />
          </g>
        )}

        {/* Double-contrast piping seam along bolster contour */}
        <path
          d={isBucket ? 'M-1,-6 C-3,-52 0,-102 6,-138' : 'M0,-6 C-2,-48 1,-86 6,-118'}
          fill="none"
          stroke={pal.stitch}
          strokeWidth="1.2"
          strokeDasharray="3,2.5"
          opacity="0.8"
        />

        {/* Racing bucket harness pass-through slot */}
        {isBucket && (
          <g>
            <rect x="0" y="-128" width="12" height="19" rx="4" fill="#090d14" stroke="#64748b" strokeWidth="1.5" />
            {/* 4-point racing harness strap */}
            <path d="M6,-122 C14,-90 18,-46 14,-2" fill="none" stroke={pal.accent} strokeWidth="6.5" strokeLinecap="round" opacity="0.92" />
            <path d="M6,-122 C14,-90 18,-46 14,-2" fill="none" stroke="#111827" strokeWidth="1.1" strokeDasharray="4,5" opacity="0.4" />
          </g>
        )}

        {/* Subtle shoulder/back sheen highlight */}
        <path
          d={isBucket ? 'M16,-136 C21,-98 23,-52 19,-14' : 'M15,-114 C19,-82 20,-46 17,-14'}
          fill="none"
          stroke={pal.light}
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.48"
        />

        {/* Integrated bucket headrest OR adjustable headrest with twin brushed-chrome posts */}
        {isBucket ? (
          <g transform="translate(0, -142)">
            <path
              d="M-12,2 C-16,-24 -8,-42 10,-40 C22,-38 26,-22 20,-2 C14,8 -8,10 -12,2 Z"
              fill={bolsterGrad}
              stroke={pal.dark}
              strokeWidth="1.8"
            />
            <path d="M8,-34 C18,-30 20,-16 16,-4" fill="none" stroke={pal.light} strokeWidth="2.2" strokeLinecap="round" opacity="0.55" />
          </g>
        ) : (
          <g transform="translate(-2, -124)">
            {/* Twin chrome mounting posts */}
            <rect x="-4" y="-20" width="4.5" height="22" rx="1.5" fill={metalGrad} />
            <rect x="6" y="-20" width="4.5" height="22" rx="1.5" fill={metalGrad} />
            {/* Contoured leather headrest pillow */}
            <path
              d="M-11,-16 C-16,-42 -8,-58 10,-56 C24,-54 29,-38 23,-18 C18,-10 -6,-8 -11,-16 Z"
              fill={bolsterGrad}
              stroke={pal.dark}
              strokeWidth="1.8"
            />
            <path
              d="M2,-52 C14,-52 21,-42 19,-26"
              fill="none"
              stroke={pal.light}
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.52"
            />
            <path
              d="M-2,-18 L-2,-50"
              fill="none"
              stroke={pal.stitch}
              strokeWidth="1"
              strokeDasharray="2.5,2.5"
              opacity="0.65"
            />
          </g>
        )}

        {/* Driver shoulder belt hint (non-bucket) */}
        {isDriver && !isBucket && (
          <path
            d="M4,-116 C12,-76 20,-34 22,6"
            fill="none"
            stroke="#111827"
            strokeWidth="7"
            strokeLinecap="round"
            opacity="0.88"
          />
        )}
      </g>

      {/* Round metallic reclining hinge knob */}
      {!isRear && (
        <g>
          <circle cx="-30" cy="-22" r="10" fill="#1e293b" stroke="#64748b" strokeWidth="1.8" />
          <circle cx="-30" cy="-22" r="4.5" fill="#94a3b8" />
          {/* Lumbar adjustment wheel */}
          <rect x="-12" y="-19" width="22" height="5" rx="2.5" fill="#334155" stroke="#64748b" strokeWidth="1" />
        </g>
      )}
    </g>
  );
};

export const InteriorCockpitSvg: React.FC<InteriorCockpitSvgProps> = ({
  isMoto,
  seats,
  interiorMaterialId,
  rearWheelX,
  frontWheelX,
  groundY,
}) => {
  const pal = getPalette(interiorMaterialId);
  const uid = interiorMaterialId || 'cloth';

  if (isMoto) {
    // Realistic contoured motorcycle saddle (monoplaza sport cowl or biplaza touring)
    const cx = (rearWheelX + frontWheelX) * 0.44;
    const saddleY = groundY - 292;
    const isTwoUp = seats >= 2;
    return (
      <g opacity="0.96">
        <defs>
          <linearGradient id={`motoSaddle_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={pal.light} />
            <stop offset="45%" stopColor={pal.mid} />
            <stop offset="100%" stopColor={pal.dark} />
          </linearGradient>
        </defs>
        <g transform={`translate(${cx}, ${saddleY})`}>
          <path
            d={
              isTwoUp
                ? 'M-158,-28 C-136,-44 -90,-48 -54,-30 C-18,-10 38,-6 82,-18 C112,-26 128,-22 134,-8 L112,18 C48,30 -44,24 -124,10 C-148,4 -160,-10 -158,-28 Z'
                : 'M-112,-14 C-78,-34 -26,-32 16,-14 C48,-4 76,-6 96,-14 L82,14 C32,26 -36,22 -96,8 Z'
            }
            fill={`url(#motoSaddle_${uid})`}
            stroke="#0f172a"
            strokeWidth="2.4"
          />
          {/* Stitched saddle seam */}
          <path
            d={
              isTwoUp
                ? 'M-142,-22 C-98,-36 -56,-22 -24,-6 C12,10 66,10 118,-8'
                : 'M-96,-6 C-46,-22 8,-2 78,-4'
            }
            fill="none"
            stroke={pal.stitch}
            strokeWidth="1.6"
            strokeDasharray="4,3.5"
            opacity="0.85"
          />
          {/* Label callout */}
          <g transform="translate(-14, -56)">
            <rect x="-56" y="-14" width="112" height="24" rx="12" fill="#0b1522" fillOpacity="0.88" stroke={pal.light} strokeWidth="1.2" />
            <text x="0" y="3" textAnchor="middle" fill="#f1f5f9" fontSize="11.5" fontWeight="700" fontFamily="system-ui, sans-serif">
              {isTwoUp ? 'Biplaza' : 'Monoplaza'} · {pal.label}
            </text>
          </g>
        </g>
      </g>
    );
  }

  // Compute dynamic cabin coordinates anchored tightly to the real car's wheelbase
  const wheelbase = Math.max(460, frontWheelX - rearWheelX);
  const floorY = groundY - 116;
  const frontSeatX = rearWheelX + wheelbase * 0.56;
  const dashX = frontWheelX - wheelbase * 0.14;
  const rearSeatX = rearWheelX + wheelbase * 0.25;
  const midSeatX = rearWheelX + wheelbase * 0.36;
  const backRowX = rearWheelX + wheelbase * 0.14;

  const isBucket = pal.isSportBucket || seats === 2;

  return (
    <g>
      <defs>
        <linearGradient id={`seatBolster_${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={pal.dark} />
          <stop offset="40%" stopColor={pal.mid} />
          <stop offset="82%" stopColor={pal.base} />
          <stop offset="100%" stopColor={pal.light} />
        </linearGradient>
        <linearGradient id={`seatBack_${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={pal.dark} />
          <stop offset="55%" stopColor={pal.base} />
          <stop offset="100%" stopColor={pal.light} />
        </linearGradient>
        <linearGradient id={`seatCushion_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={pal.light} />
          <stop offset="32%" stopColor={pal.mid} />
          <stop offset="100%" stopColor={pal.dark} />
        </linearGradient>
        <linearGradient id={`seatRail_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#94a3b8" />
          <stop offset="50%" stopColor="#475569" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>
        <linearGradient id="cockpitFloorGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#0f172a" stopOpacity="0.86" />
          <stop offset="100%" stopColor="#020617" stopOpacity="0.95" />
        </linearGradient>
      </defs>

      {/* Dark cutaway cabin interior recess so seats pop cleanly like a studio blueprint */}
      <path
        d={`M${rearWheelX + 70},${floorY - 175} L${dashX - 18},${floorY - 188} L${dashX + 40},${floorY - 76} L${dashX + 36},${floorY + 10} L${rearWheelX + 42},${floorY + 10} Z`}
        fill="url(#cockpitFloorGrad)"
        stroke="rgba(148,163,184,0.32)"
        strokeWidth="2"
      />

      {/* Carpeted cabin floorpan & transmission tunnel */}
      <rect
        x={rearWheelX + 46}
        y={floorY - 6}
        width={dashX - rearWheelX - 8}
        height="16"
        rx="5"
        fill="#151b24"
        stroke="#334155"
        strokeWidth="1.4"
      />

      {/* Center console armrest & gear shifter silhouette behind driver seat */}
      <g>
        <path
          d={`M${frontSeatX + 34},${floorY - 8} L${dashX - 18},${floorY - 8} L${dashX - 10},${floorY - 68} L${frontSeatX + 58},${floorY - 56} Z`}
          fill="#1b222c"
          stroke="#334155"
          strokeWidth="1.4"
        />
        {/* Leather gear knob & chrome shaft */}
        <line x1={frontSeatX + 94} y1={floorY - 58} x2={frontSeatX + 102} y2={floorY - 94} stroke="#cbd5e1" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx={frontSeatX + 103} cy={floorY - 98} rx="7.5" ry="9" fill={pal.dark} stroke={pal.light} strokeWidth="1.4" />
      </g>

      {/* Seat layout dynamically reflecting draft.seats (2, 4, 5, 7) */}
      {seats >= 7 ? (
        <>
          <AutomotiveSeat x={backRowX} y={floorY - 10} scale={0.8} pal={pal} uid={uid} isRear />
          <AutomotiveSeat x={midSeatX} y={floorY - 8} scale={0.86} pal={pal} uid={uid} isRear />
          <AutomotiveSeat x={frontSeatX + 10} y={floorY - 8} scale={0.94} pal={pal} uid={uid} isBucket={isBucket} isDriver />
        </>
      ) : seats >= 4 ? (
        <>
          <AutomotiveSeat x={rearSeatX} y={floorY - 8} scale={0.92} pal={pal} uid={uid} isRear />
          <AutomotiveSeat x={frontSeatX} y={floorY - 8} scale={1.0} pal={pal} uid={uid} isBucket={isBucket} isDriver />
        </>
      ) : (
        <>
          {/* 2-seater roll/harness bar behind racing buckets */}
          <line
            x1={frontSeatX - 102}
            y1={floorY - 14}
            x2={frontSeatX - 66}
            y2={floorY - 166}
            stroke="#94a3b8"
            strokeWidth="8"
            strokeLinecap="round"
            opacity="0.7"
          />
          <AutomotiveSeat x={frontSeatX - 8} y={floorY - 8} scale={1.04} pal={pal} uid={uid} isBucket isDriver />
        </>
      )}

      {/* Sculpted Dashboard Cowl, Digital Gauge Cluster & Pedals */}
      <g transform={`translate(${dashX}, ${floorY})`}>
        {/* Firewall angled slope */}
        <path
          d="M-36,-106 L34,-118 L54,-10 L18,-8 Z"
          fill="#1a212b"
          stroke="#475569"
          strokeWidth="1.6"
        />
        {/* Stitched leather upper dash brow */}
        <path
          d="M-40,-106 C-18,-122 14,-126 36,-116 L24,-96 L-34,-94 Z"
          fill="#26303d"
          stroke="#64748b"
          strokeWidth="1.2"
        />
        {/* Glowing digital instrument cluster screen */}
        <rect x="-26" y="-110" width="24" height="10" rx="2" fill="#0ea5e9" opacity="0.82" />
        {/* Steering column & sculpted 3-spoke sport steering wheel */}
        <line x1="-18" y1="-94" x2="-60" y2="-122" stroke="#64748b" strokeWidth="10" strokeLinecap="round" />
        <line x1="-22" y1="-96" x2="-60" y2="-122" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
        <g transform="translate(-62, -124) rotate(-26)">
          {/* Thick leather rim ellipse */}
          <ellipse cx="0" cy="0" rx="11" ry="33" fill="none" stroke="#111827" strokeWidth="8.5" />
          <ellipse cx="0" cy="0" rx="11" ry="33" fill="none" stroke={pal.stitch} strokeWidth="1.4" strokeDasharray="3,4" opacity="0.7" />
          {/* 12-o'clock motorsport center marker */}
          <rect x="-2" y="-37" width="4" height="8" rx="1" fill={pal.accent} />
          {/* Hub boss */}
          <ellipse cx="0" cy="0" rx="7" ry="12" fill="#1e293b" stroke="#64748b" strokeWidth="1.4" />
        </g>

        {/* Brushed aluminum gas & brake pedals */}
        <rect x="6" y="-38" width="6" height="18" rx="1.5" transform="rotate(-24 6 -38)" fill="#cbd5e1" stroke="#334155" strokeWidth="1" />
        <rect x="-6" y="-34" width="6" height="15" rx="1.5" transform="rotate(-20 -6 -34)" fill="#94a3b8" stroke="#334155" strokeWidth="1" />
      </g>

      {/* Clean spec callout pill anchored above cabin */}
      <g transform={`translate(${(rearWheelX + frontWheelX) * 0.5}, ${floorY - 216})`}>
        <rect x="-92" y="-14" width="184" height="25" rx="12.5" fill="#0b1522" fillOpacity="0.9" stroke={pal.light} strokeWidth="1.2" />
        <text x="0" y="3" textAnchor="middle" fill="#f1f5f9" fontSize="11.5" fontWeight="700" fontFamily="system-ui, sans-serif">
          {seats} plazas · {isBucket ? 'Bucket ' : 'Confort '}
          {pal.label}
        </text>
      </g>
    </g>
  );
};
