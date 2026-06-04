interface SectionContainerProps {
  className?: string;
  children: React.ReactNode;
}

export default function SectionContainer({ className = "", children }: SectionContainerProps) {
  return (
    <div
      className={`mx-auto w-full px-3 sm:px-4 md:px-0 md:w-[88%] lg:w-[84%] max-w-7xl ${className}`}
    >
      {children}
    </div>
  );
}


