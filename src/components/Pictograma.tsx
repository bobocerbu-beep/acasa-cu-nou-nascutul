import {
  AudioWaveform, Baby, Bath, BookOpen, CalendarDays, Droplets, FileText, Flower2, HeartHandshake, House,
  LifeBuoy, Milk, Moon, Pill, ShieldCheck, Siren, Sprout, Sun, TrendingUp, type LucideIcon,
} from 'lucide-react';

const MAP: Record<string, LucideIcon> = {
  house: House,
  'heart-handshake': HeartHandshake,
  milk: Milk,
  moon: Moon,
  bath: Bath,
  droplets: Droplets,
  sun: Sun,
  'trending-up': TrendingUp,
  pill: Pill,
  'shield-check': ShieldCheck,
  baby: Baby,
  'audio-waveform': AudioWaveform,
  siren: Siren,
  'life-buoy': LifeBuoy,
  sprout: Sprout,
  'flower-2': Flower2,
  'calendar-days': CalendarDays,
  'book-open': BookOpen,
  'file-text': FileText,
};

export function Pictograma({ nume, className }: { nume: string; className?: string }) {
  const Icon = MAP[nume] ?? FileText;
  return <Icon aria-hidden="true" className={className} strokeWidth={1.6} />;
}
