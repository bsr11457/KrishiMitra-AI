import { Sprout } from 'lucide-react';

interface CropVisualProps {
  name: string;
  imageUrl?: string;
  accentColor?: string;
  season?: string;
}

export function CropVisual({ name, imageUrl, accentColor = '#166534', season }: CropVisualProps) {
  if (imageUrl) {
    return (
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EEF3E8]">
        <img
          src={imageUrl}
          alt={`${name} field crop`}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
      </div>
    );
  }

  return (
    <div
      className="relative flex aspect-[4/3] w-full flex-col justify-between overflow-hidden p-5"
      style={{
        background: `linear-gradient(135deg, ${accentColor}14 0%, #F1F5EC 65%, #E7EFE0 100%)`,
      }}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-[#4A5D50]">{season || 'Indian Crop'}</span>
        <div
          className="flex h-9 w-9 items-center justify-center rounded-xl text-white"
          style={{ backgroundColor: accentColor }}
        >
          <Sprout className="h-5 w-5" />
        </div>
      </div>

      <svg
        viewBox="0 0 180 80"
        className="my-auto h-16 w-full opacity-80"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M15 68C45 64 70 40 90 16C110 40 135 64 165 68"
          stroke={accentColor}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M90 16V70M90 42C74 36 66 24 62 14C76 16 86 26 90 42ZM90 46C106 40 116 28 120 18C106 20 94 30 90 46Z"
          stroke={accentColor}
          strokeWidth="2"
          strokeLinejoin="round"
          fill={`${accentColor}22`}
        />
      </svg>

      <div className="font-display text-sm font-semibold text-[#142419]">{name}</div>
    </div>
  );
}
