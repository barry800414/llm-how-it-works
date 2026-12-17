import { BrainCircuit } from 'lucide-react'
import { motion } from 'framer-motion'

export type PetKind =
  | 'golden'
  | 'shiba'
  | 'chihuahua'
  | 'corgi'
  | 'orange-cat'
  | 'gray-cat'
  | 'bird'
  | 'bird-blue'

const PET_META: Record<PetKind, { src: string; alt: string }> = {
  golden: { src: './images/pets/golden.jpg', alt: '黃金獵犬' },
  shiba: { src: './images/pets/shiba.jpg', alt: '柴犬' },
  chihuahua: { src: './images/pets/chihuahua.jpg', alt: '吉娃娃' },
  corgi: { src: './images/pets/corgi.jpg', alt: '柯基' },
  'orange-cat': { src: './images/pets/orange-cat.jpg', alt: '橘貓' },
  'gray-cat': { src: './images/pets/gray-cat.jpg', alt: '英國短毛灰貓' },
  bird: { src: './images/pets/bird.jpg', alt: '綠色鸚鵡' },
  'bird-blue': { src: './images/pets/bird-blue.jpg', alt: '藍色小鳥' },
}

export function PetAvatar({
  kind,
  size = 56,
}: {
  kind: PetKind
  size?: number
}) {
  const meta = PET_META[kind]
  return (
    <img
      src={meta.src}
      alt={meta.alt}
      width={size}
      height={size}
      loading="lazy"
      style={{ width: size, height: size }}
      className="shrink-0 rounded-xl object-cover border border-stone-200/80 shadow-2xs bg-stone-100"
    />
  )
}

interface MachineBrainNodeProps {
  label?: string
  sublabel?: string
  active?: boolean
  accent?: 'blue' | 'violet' | 'emerald'
}

const ACCENT_MAP = {
  blue: {
    ring: 'border-blue-400 bg-blue-50/90 text-blue-700',
    glow: 'shadow-[0_0_24px_rgba(37,99,235,0.22)]',
    iconBg: 'bg-blue-600 text-white',
  },
  violet: {
    ring: 'border-violet-400 bg-violet-50/90 text-violet-700',
    glow: 'shadow-[0_0_24px_rgba(124,58,237,0.22)]',
    iconBg: 'bg-violet-600 text-white',
  },
  emerald: {
    ring: 'border-emerald-400 bg-emerald-50/90 text-emerald-700',
    glow: 'shadow-[0_0_24px_rgba(5,150,105,0.22)]',
    iconBg: 'bg-emerald-600 text-white',
  },
}

export function MachineBrainNode({
  label = '機器大腦',
  sublabel,
  active = false,
  accent = 'blue',
}: MachineBrainNodeProps) {
  const styles = ACCENT_MAP[accent]
  return (
    <motion.div
      animate={active ? { scale: [1, 1.04, 1] } : { scale: 1 }}
      transition={{ duration: 0.55 }}
      className={`rounded-2xl border-2 px-4 py-5 flex flex-col items-center justify-center text-center transition-all ${
        active
          ? `${styles.ring} ${styles.glow}`
          : 'border-stone-200 bg-white text-stone-700'
      }`}
    >
      <div
        className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-2.5 shadow-sm transition-colors ${
          active ? styles.iconBg : 'bg-stone-800 text-white'
        }`}
      >
        <BrainCircuit className="w-8 h-8" />
      </div>
      <div className="font-extrabold text-sm sm:text-base text-stone-900">
        {label}
      </div>
      {sublabel && (
        <div className="text-xs text-stone-500 mt-1 leading-snug max-w-[140px]">
          {sublabel}
        </div>
      )}
    </motion.div>
  )
}
