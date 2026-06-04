import { Link } from "react-router-dom";

interface ScrollToTopProps {
  href: string;
  children: React.ReactNode;
  className?: string;
}

export default function ScrollToTop({ href, children, className }: ScrollToTopProps) {
  const handleClick = (e: React.MouseEvent) => {
    if (href.startsWith("#")) {
      e.preventDefault();
      const element = document.querySelector(href);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  if (href.startsWith("#")) {
    return (
      <a href={href} onClick={handleClick} className={className}>
        {children}
      </a>
    );
  }

  return (
    <Link to={href} className={className}>
      {children}
    </Link>
  );
}


