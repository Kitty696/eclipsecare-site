interface LogoMarkProps {
  className?: string;
  /** Hide from assistive tech when the mark sits next to the written name. */
  decorative?: boolean;
}

/** The Eclipsecare crescent mark, cropped from the full logo artwork. */
export default function LogoMark({ className = 'h-10 w-10', decorative = true }: LogoMarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="70 45 120 120"
      className={className}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : 'Eclipsecare'}
    >
      <rect x="70" y="45" width="120" height="120" rx="26" fill="#394F6F" />
      <path fillRule="evenodd" clipRule="evenodd" d="M141.344 65.5424C134.931 64.4102 128.389 65.3375 122.652 68.6502C108.15 77.0225 104.276 97.4615 113.999 114.302C123.722 131.142 143.359 138.007 157.861 129.634C164.187 125.982 168.491 120.032 170.525 113.087C166.825 132.011 150.153 146.291 130.146 146.291C107.422 146.291 89 127.87 89 105.146C89 82.4215 107.422 64 130.146 64C134.028 64 137.784 64.5376 141.344 65.5424Z" fill="#D5E6FF" />
      <path fillRule="evenodd" clipRule="evenodd" d="M150.516 76.2791C154.05 76.8217 157.287 78.4577 159.685 81.1919C165.747 88.1022 164.156 99.411 156.131 106.451C148.106 113.491 136.687 113.595 130.625 106.685C127.98 103.67 126.792 99.8183 126.959 95.849C125.545 106.34 131.694 116.704 142.095 120.233C153.908 124.241 166.734 117.914 170.743 106.1C174.751 94.2868 168.423 81.4607 156.61 77.4525C154.592 76.7678 152.544 76.3847 150.516 76.2791Z" fill="#FFFFFF" />
      <path d="M115.811 79.6478C113.811 86.0478 115.977 92.6478 117.311 95.1478C127.811 94.6477 132.311 89.1478 132.811 88.6478C140.311 79.6478 129.811 77.1478 128.811 76.6478C121.311 67.1478 115.811 79.1478 115.811 79.6478Z" fill="#D5E6FF" />
      <path d="M141.554 94.5023C140.188 98.8368 141.668 103.307 142.579 105C149.752 104.661 152.826 100.936 153.167 100.598C158.291 94.5023 151.118 92.8092 150.435 92.4705C145.311 86.0365 141.554 94.1637 141.554 94.5023Z" fill="#FFFFFF" />
    </svg>
  );
}
