import './WeatherIcon.css';

export type WeatherKind = 'clear' | 'mostly-clear' | 'partly-cloudy' | 'mostly-cloudy' | 'overcast' | 'rain' | 'snow' | 'thunderstorm' | 'fog' | 'unknown';

export function getWeatherKind(cloudCover: number | null): WeatherKind {
  if (cloudCover === null || !Number.isFinite(cloudCover) || cloudCover < 0 || cloudCover > 100) return 'unknown';
  if (cloudCover <= 10) return 'clear';
  if (cloudCover <= 25) return 'mostly-clear';
  if (cloudCover <= 50) return 'partly-cloudy';
  if (cloudCover <= 85) return 'mostly-cloudy';
  return 'overcast';
}

type Props = {
  cloudCover?: number | null;
  kind?: WeatherKind;
  size?: number;
  className?: string;
  decorative?: boolean;
};

export function WeatherIcon({ cloudCover = null, kind, size = 32, className = '', decorative = true }: Props) {
  const condition = kind ?? getWeatherKind(cloudCover);
  const label = condition.split('-').map(word => word[0].toUpperCase() + word.slice(1)).join(' ');
  return <img className={`weather-icon ${className}`} src={`/icons/weather/${condition}.webp`} width={size} height={size} alt={decorative ? '' : label} aria-hidden={decorative ? true : undefined} draggable={false} />;
}
