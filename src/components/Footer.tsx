import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="border-t border-border py-12">
      <div className="container mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-primary flex items-center justify-center">
              <span className="font-display font-bold text-primary-foreground text-xs">ES</span>
            </div>
            <span className="font-display text-lg font-bold text-foreground">
              Event<span className="text-primary">Sphere</span>
            </span>
          </div>
          <div className="flex flex-wrap justify-center md:justify-end gap-6 text-sm text-muted-foreground">
            <Link to="/events" className="hover:text-primary transition-colors">Events</Link>
            <Link to="/schedule" className="hover:text-primary transition-colors">Schedule</Link>
            <Link to="/about" className="hover:text-primary transition-colors">About</Link>
            <Link to="/contact" className="hover:text-primary transition-colors">Contact</Link>
            <Link to="/auth" className="hover:text-primary transition-colors">Sign In</Link>
            <span>© 2026 EventSphere</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
