interface StudyLogoProps {
  className?: string;
}

export function StudyLogo({ className = 'w-8 h-8' }: StudyLogoProps) {
  return (
    <div
      className={`${className} rounded-xl bg-gradient-to-br from-indigo-500 via-indigo-600 to-violet-600 flex items-center justify-center shadow-sm shadow-indigo-500/25 shrink-0`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="w-[58%] h-[58%] text-white"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M4 6.5C4 5.67 4.67 5 5.5 5H10C11.1 5 12 5.9 12 7V19C11.4 18.35 10.55 18 9.65 18H5.5C4.67 18 4 17.33 4 16.5V6.5Z"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path
          d="M20 6.5C20 5.67 19.33 5 18.5 5H14C12.9 5 12 5.9 12 7V19C12.6 18.35 13.45 18 14.35 18H18.5C19.33 18 20 17.33 20 16.5V6.5Z"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="3.2" r="1.2" fill="#A5F3FC" />
      </svg>
    </div>
  );
}
