type IosSpinnerProps = {
  label?: string;
  className?: string;
};

export function IosSpinner({
  label = "Loading",
  className = "size-5 text-current",
}: IosSpinnerProps) {
  return (
    <span
      role="status"
      className={`inline-flex shrink-0 ${className}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-full animate-spin motion-reduce:animate-none"
      >
        {Array.from({ length: 8 }, (_, index) => (
          <rect
            key={index}
            x="10.5"
            y="1.5"
            width="3"
            height="7"
            rx="1.5"
            fill="currentColor"
            opacity={1 - index * 0.1}
            transform={`rotate(${index * 45} 12 12)`}
          />
        ))}
      </svg>
      <span className="sr-only">{label}</span>
    </span>
  );
}
