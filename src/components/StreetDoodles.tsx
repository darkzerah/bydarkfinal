import React from 'react';

interface DoodleProps {
  className?: string;
}

/** Vertical curly spring squiggle (Sheet 1, top-left) */
export const DoodleSpring: React.FC<DoodleProps> = ({ className = 'w-12 h-16' }) => (
  <svg viewBox="0 0 80 120" fill="none" className={className} aria-hidden="true">
    <path
      d="M18 16C44 8 64 20 56 36C48 50 22 46 24 34C26 24 62 34 64 56C66 76 34 80 30 66C26 54 64 62 62 88C60 104 42 112 28 110"
      stroke="currentColor"
      strokeWidth="7.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Horizontal curly coil (Sheet 1, lower-left) */
export const DoodleCoil: React.FC<DoodleProps> = ({ className = 'w-16 h-12' }) => (
  <svg viewBox="0 0 120 80" fill="none" className={className} aria-hidden="true">
    <path
      d="M14 20C10 46 28 60 44 48C56 38 46 20 36 28C28 36 46 66 68 58C86 52 82 26 68 32C56 38 72 68 96 62C108 58 114 46 110 34"
      stroke="currentColor"
      strokeWidth="7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Double-line hand-drawn 5-point star + mini solid star (Sheet 1 & 2) */
export const DoodleStar: React.FC<DoodleProps> = ({ className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
    <path
      d="M52 14L63 42L94 40L70 60L82 90L54 74L28 94L37 62L14 44L44 42L52 14Z"
      stroke="currentColor"
      strokeWidth="6.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M54 18L61 44L90 43L67 61L78 87L53 72L31 90L39 63L18 46L46 44L54 18Z"
      stroke="currentColor"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M98 62L101 70L110 70L103 75L106 83L98 78L91 83L94 75L87 70L95 70L98 62Z"
      fill="currentColor"
    />
  </svg>
);

/** Sketchy Play-Button Circle (Sheet 2, mid-left) */
export const DoodlePlayCircle: React.FC<DoodleProps> = ({ className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
    <path
      d="M62 16C88 15 106 35 104 62C102 88 80 106 54 104C28 102 12 82 15 54C18 28 40 14 66 18"
      stroke="currentColor"
      strokeWidth="5.5"
      strokeLinecap="round"
    />
    <path
      d="M58 22C82 21 98 38 97 60C96 84 76 99 54 97C32 95 19 77 22 54C25 32 45 20 69 24"
      stroke="currentColor"
      strokeWidth="3.5"
      strokeLinecap="round"
    />
    <path
      d="M49 43L77 59L49 77V43Z"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="4"
      strokeLinejoin="round"
    />
  </svg>
);

/** Sketchy curved arrow (Sheet 2, top-right) */
export const DoodleCurvedArrow: React.FC<DoodleProps> = ({ className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
    <path
      d="M28 96C26 64 46 38 92 26"
      stroke="currentColor"
      strokeWidth="7"
      strokeLinecap="round"
    />
    <path
      d="M72 16L100 22L84 48L72 16Z"
      stroke="currentColor"
      strokeWidth="6.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Hatched sketchy lightning bolt (Sheet 2, center) */
export const DoodleBolt: React.FC<DoodleProps> = ({ className = 'w-12 h-14' }) => (
  <svg viewBox="0 0 100 120" fill="none" className={className} aria-hidden="true">
    <path
      d="M56 12L20 56H48L36 106L82 48H52L56 12Z"
      stroke="currentColor"
      strokeWidth="6.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M36 42L53 32M29 53L56 44M44 66L74 52M40 82L62 68"
      stroke="currentColor"
      strokeWidth="4.5"
      strokeLinecap="round"
    />
  </svg>
);

/** Double sketchy 4-point sparkles (Sheet 1 & 2) */
export const DoodleSparkles: React.FC<DoodleProps> = ({ className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
    <path
      d="M46 16C48 40 58 50 80 54C58 58 48 68 46 92C44 68 34 58 12 54C34 50 44 40 46 16Z"
      stroke="currentColor"
      strokeWidth="6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M92 66C94 80 99 85 110 88C99 91 94 96 92 110C90 96 85 91 74 88C85 85 90 80 92 66Z"
      stroke="currentColor"
      strokeWidth="5.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Sketchy double exclamation marks (Sheet 1, top-right) */
export const DoodleExclamationPair: React.FC<DoodleProps> = ({ className = 'w-12 h-14' }) => (
  <svg viewBox="0 0 110 120" fill="none" className={className} aria-hidden="true">
    <path
      d="M16 20L42 14L48 76L24 82L16 20Z"
      stroke="currentColor"
      strokeWidth="6"
      strokeLinejoin="round"
    />
    <circle cx="38" cy="100" r="8" stroke="currentColor" strokeWidth="6" />
    <path
      d="M68 12L98 8L88 74L64 76L68 12Z"
      stroke="currentColor"
      strokeWidth="6"
      strokeLinejoin="round"
    />
    <path
      d="M70 26L92 22L70 42L90 42L68 60L84 62"
      stroke="currentColor"
      strokeWidth="4.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="74" cy="96" r="8" stroke="currentColor" strokeWidth="6" />
  </svg>
);

/** Speech bubble with three dots (Sheet 2, mid-right) */
export const DoodleSpeechDots: React.FC<DoodleProps> = ({ className = 'w-14 h-12' }) => (
  <svg viewBox="0 0 120 100" fill="none" className={className} aria-hidden="true">
    <path
      d="M24 68C14 58 14 36 28 24C44 10 80 12 96 26C112 40 108 66 86 76C68 84 44 82 32 76L14 86L24 68Z"
      stroke="currentColor"
      strokeWidth="6.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="44" cy="48" r="5.5" fill="currentColor" />
    <circle cx="62" cy="48" r="5.5" fill="currentColor" />
    <circle cx="80" cy="48" r="5.5" fill="currentColor" />
  </svg>
);

/** Zigzag & squiggle lines (Sheet 1, bottom-right) */
export const DoodleZigzag: React.FC<DoodleProps> = ({ className = 'w-14 h-10' }) => (
  <svg viewBox="0 0 120 70" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 52L46 18L36 48L78 16L68 48L108 20"
      stroke="currentColor"
      strokeWidth="7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Hand-drawn "GO!!" with double underline (Sheet 2, mid-left) */
export const DoodleGoTag: React.FC<DoodleProps> = ({ className = 'w-20 h-16' }) => (
  <svg viewBox="0 0 140 110" fill="none" className={className} aria-hidden="true">
    <path
      d="M42 36C28 26 14 44 18 64C22 82 38 82 46 68C50 60 40 56 32 60"
      stroke="currentColor"
      strokeWidth="6.5"
      strokeLinecap="round"
    />
    <ellipse cx="66" cy="58" rx="13" ry="18" stroke="currentColor" strokeWidth="6" transform="rotate(-12 66 58)" />
    <path
      d="M94 26L88 58M112 22L104 54"
      stroke="currentColor"
      strokeWidth="6.5"
      strokeLinecap="round"
    />
    <circle cx="86" cy="72" r="4.5" fill="currentColor" />
    <circle cx="102" cy="68" r="4.5" fill="currentColor" />
    <path
      d="M14 96L114 72M24 104L118 82"
      stroke="#ff1f6d"
      strokeWidth="5"
      strokeLinecap="round"
    />
  </svg>
);

/** Hatched sketchy heart (Sheet 2, top-center) */
export const DoodleHatchedHeart: React.FC<DoodleProps> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 110 110" fill="none" className={className} aria-hidden="true">
    <path
      d="M55 92C26 70 12 48 16 30C20 14 40 12 54 28C68 10 92 14 94 34C96 54 78 74 55 92Z"
      stroke="currentColor"
      strokeWidth="6"
      strokeLinejoin="round"
    />
    <path
      d="M24 38L44 22M26 52L62 24M34 66L82 28M44 78L88 44"
      stroke="currentColor"
      strokeWidth="4.5"
      strokeLinecap="round"
    />
  </svg>
);

/** Sketchy question mark (Sheet 2, center) */
export const DoodleQuestion: React.FC<DoodleProps> = ({ className = 'w-10 h-14' }) => (
  <svg viewBox="0 0 90 120" fill="none" className={className} aria-hidden="true">
    <path
      d="M20 34C18 16 42 10 56 18C70 26 68 46 52 56C40 64 42 74 44 84"
      stroke="currentColor"
      strokeWidth="7.5"
      strokeLinecap="round"
    />
    <circle cx="48" cy="102" r="7.5" fill="currentColor" />
  </svg>
);

/** Sketchy warning triangle with ! (Sheet 2, mid-right) */
export const DoodleWarning: React.FC<DoodleProps> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 110 100" fill="none" className={className} aria-hidden="true">
    <path
      d="M55 14L14 84L96 78L55 14Z"
      stroke="currentColor"
      strokeWidth="6.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M54 36L55 58" stroke="currentColor" strokeWidth="6.5" strokeLinecap="round" />
    <circle cx="55" cy="69" r="4.5" fill="currentColor" />
  </svg>
);

/** Pencil drawing a squiggle (Sheet 1, mid-left) */
export const DoodlePencilLine: React.FC<DoodleProps> = ({ className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
    <path
      d="M22 28L38 14L72 52L76 70L58 64L22 28Z"
      stroke="currentColor"
      strokeWidth="6"
      strokeLinejoin="round"
    />
    <path d="M32 38L48 24" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
    <path
      d="M28 96C54 84 82 80 102 88C84 98 62 104 42 108"
      stroke="currentColor"
      strokeWidth="6"
      strokeLinecap="round"
    />
  </svg>
);

/** Speech bubble with heart (Sheet 1, mid-left) */
export const DoodleSpeechHeart: React.FC<DoodleProps> = ({ className = 'w-14 h-12' }) => (
  <svg viewBox="0 0 120 100" fill="none" className={className} aria-hidden="true">
    <path
      d="M24 62C14 48 18 26 40 18C66 10 96 20 102 42C108 62 84 80 56 78C44 77 36 74 28 70L12 80L24 62Z"
      stroke="currentColor"
      strokeWidth="6.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M58 58C48 50 44 42 48 36C52 32 58 35 60 40C63 35 70 33 73 38C76 44 68 52 58 58Z"
      fill="currentColor"
    />
  </svg>
);

/** Tall vertical zigzag squiggle (Sheet 2, top-center) */
export const DoodleTallZigzag: React.FC<DoodleProps> = ({ className = 'w-10 h-16' }) => (
  <svg viewBox="0 0 80 130" fill="none" className={className} aria-hidden="true">
    <path
      d="M22 14L62 24L24 44L60 56L26 76L62 88L32 114"
      stroke="currentColor"
      strokeWidth="7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Single bold hatched exclamation mark (Sheet 2, bottom-right) */
export const DoodleHatchedBang: React.FC<DoodleProps> = ({ className = 'w-10 h-14' }) => (
  <svg viewBox="0 0 80 120" fill="none" className={className} aria-hidden="true">
    <path
      d="M18 18L48 12L58 76L30 80L18 18Z"
      stroke="currentColor"
      strokeWidth="6"
      strokeLinejoin="round"
    />
    <path
      d="M22 30L46 22M24 44L50 34M28 58L54 48M32 70L54 62"
      stroke="currentColor"
      strokeWidth="4.5"
      strokeLinecap="round"
    />
    <circle cx="48" cy="100" r="9" stroke="currentColor" strokeWidth="6" />
  </svg>
);

/** Pair of hollow curved 4-point sparkles (Sheet 2, bottom-center-right) */
export const DoodleHollowSparkles: React.FC<DoodleProps> = ({ className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
    <path
      d="M36 14C39 36 46 43 66 46C46 49 39 56 36 78C33 56 26 49 6 46C26 43 33 36 36 14Z"
      stroke="currentColor"
      strokeWidth="5.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M84 54C86 72 92 78 108 80C92 82 86 88 84 106C82 88 76 82 60 80C76 78 82 72 84 54Z"
      stroke="currentColor"
      strokeWidth="5.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Sketchy spiral notebook (Sheet 1, center) */
export const DoodleNotebook: React.FC<DoodleProps> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 110 110" fill="none" className={className} aria-hidden="true">
    <path
      d="M32 22L88 26L76 92L24 84L32 22Z"
      stroke="currentColor"
      strokeWidth="6"
      strokeLinejoin="round"
    />
    <path
      d="M44 38L70 40L68 54L42 52L44 38Z"
      stroke="currentColor"
      strokeWidth="5"
      strokeLinejoin="round"
    />
    <path
      d="M18 34H34M16 48H32M14 62H30M12 76H28"
      stroke="currentColor"
      strokeWidth="6"
      strokeLinecap="round"
    />
  </svg>
);
