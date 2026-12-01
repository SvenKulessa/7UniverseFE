import React from 'react';
import { Sparkles, Users } from 'lucide-react';

interface MonkeyWithTalerSvgProps {
  talerUsed?: boolean;
  onClickTaler?: () => void;
  compact?: boolean;
}

/**
 * Original Universe-7 SVG illustration of the Inventory Monkey:
 * - Features a stylized Horse emblem printed on its T-shirt
 * - Features a gleaming golden Taler ("von Pippis Papa") tucked behind its ear
 * - Clicking the Taler recruits #Agentrunner Sabrina into the player's Team
 */
export const MonkeyWithTalerSvg: React.FC<MonkeyWithTalerSvgProps> = ({
  talerUsed = false,
  onClickTaler,
  compact = false,
}) => {
  return (
    <div className="flex flex-col sm:flex-row items-center gap-3 rounded-xl border border-[#F9BF21]/50 bg-[#081229]/90 p-3">
      <div className="relative shrink-0">
        <svg
          viewBox="0 0 140 140"
          width={compact ? 92 : 118}
          height={compact ? 92 : 118}
          role="img"
          aria-label="Sternen-Äffchen mit Pferde-Aufdruck auf dem T-Shirt und einem goldenen Taler hinter dem rechten Ohr"
          className="rounded-xl border border-[#4ADE80]/40 bg-[#0d1b3a]"
        >
          {/* Subtle Universe-7 radial backdrop */}
          <circle cx="70" cy="70" r="60" fill="#67E8F9" fillOpacity="0.06" />

          {/* Left Ear */}
          <circle cx="38" cy="48" r="13" fill="#8B5A2B" stroke="#F9BF21" strokeWidth="1.2" />
          <circle cx="38" cy="48" r="7" fill="#D2996C" />

          {/* Right Ear + Interactive Golden Taler tucked behind ear */}
          <circle cx="102" cy="48" r="13" fill="#8B5A2B" stroke="#F9BF21" strokeWidth="1.2" />
          <circle cx="102" cy="48" r="7" fill="#D2996C" />

          {/* Taler von Pippis Papa hinter dem Ohr */}
          <g
            onClick={onClickTaler}
            className={onClickTaler ? 'cursor-pointer' : undefined}
          >
            <circle
              cx="111"
              cy="34"
              r="11"
              fill={talerUsed ? '#4ADE80' : '#F9BF21'}
              stroke="#FFFBEB"
              strokeWidth="1.8"
            />
            <circle
              cx="111"
              cy="34"
              r="7.5"
              fill="none"
              stroke="#081229"
              strokeWidth="1"
              strokeDasharray="2 1.5"
            />
            <text
              x="111"
              y="37.5"
              textAnchor="middle"
              fontSize="9"
              fontWeight="bold"
              fill="#081229"
              fontFamily="monospace"
            >
              7
            </text>
          </g>

          {/* Monkey Head */}
          <circle cx="70" cy="50" r="26" fill="#8B5A2B" />
          {/* Face Mask */}
          <ellipse cx="70" cy="45" rx="18" ry="13" fill="#E6B88A" />
          <ellipse cx="70" cy="59" rx="20" ry="14" fill="#E6B88A" />
          {/* Eyes */}
          <circle cx="62" cy="44" r="3.2" fill="#081229" />
          <circle cx="78" cy="44" r="3.2" fill="#081229" />
          <circle cx="63" cy="43" r="1" fill="#F8FAFC" />
          <circle cx="79" cy="43" r="1" fill="#F8FAFC" />
          {/* Smile & Nostrils */}
          <circle cx="67" cy="54" r="1.3" fill="#5C3A1B" />
          <circle cx="73" cy="54" r="1.3" fill="#5C3A1B" />
          <path
            d="M 60 61 Q 70 68 80 61"
            fill="none"
            stroke="#5C3A1B"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* T-Shirt Body */}
          <path
            d="M 36 84 L 50 76 L 90 76 L 104 84 L 98 102 L 90 100 L 90 128 L 50 128 L 50 100 L 42 102 Z"
            fill="#67E8F9"
            fillOpacity="0.22"
            stroke="#67E8F9"
            strokeWidth="1.8"
          />

          {/* Stylized Horse Print on T-Shirt ("Pferd als Aufdruck seines T-Shirts") */}
          <g transform="translate(56, 86)" fill="#F8FAFC" stroke="#F9BF21" strokeWidth="0.9">
            {/* Horse body, neck, head, legs, tail */}
            <path d="M 6 19 L 17 19 L 21 10 L 25 6 L 28 8 L 24 14 L 22 25 L 19 25 L 19 32 L 16 32 L 16 25 L 9 25 L 9 32 L 6 32 L 6 23 L 3 26 L 2 22 Z" />
          </g>
        </svg>
      </div>

      <div className="flex-1 min-w-0 space-y-2 text-xs">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display text-sm font-bold text-[#F9BF21]">
              Sternen-Äffchen (Inventar-Begleiter)
            </span>
            <span className="font-mono text-[10px] text-[#4ADE80]">
              {talerUsed ? 'TALER EINGELÖST' : 'TALER BEREIT'}
            </span>
          </div>
          <p className="mt-1 text-slate-300 leading-relaxed">
            Trägt ein <strong className="text-[#67E8F9]">Pferd als Aufdruck</strong> auf dem T-Shirt und hütet hinter dem Ohr noch einen goldenen{' '}
            <strong className="text-[#F9BF21]">Taler von Pippis Papa</strong>.
          </p>
        </div>

        {onClickTaler && (
          <button
            type="button"
            onClick={onClickTaler}
            className={`min-h-[48px] inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors ${
              talerUsed
                ? 'border-[#4ADE80]/60 bg-[#4ADE80]/15 text-[#4ADE80]'
                : 'border-[#F9BF21] bg-[#F9BF21] text-[#081229] hover:bg-[#F9BF21]/90'
            }`}
          >
            {talerUsed ? (
              <>
                <Users className="h-4 w-4" aria-hidden="true" />
                <span>#Agentrunner Sabrina im Team ✓</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Taler hinter dem Ohr anklicken → #Agentrunner Sabrina rufen</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
};
