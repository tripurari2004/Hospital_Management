import { Link } from "react-router-dom";
import { Phone, MapPin, Mail } from "lucide-react";

function Footer() {
  return (
    <footer id="contact" className="bg-[#060d1a] text-white py-16">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-4 gap-10 mb-12">
          {/* brand */}
          <div>
            <Link to="/" className="flex items-center gap-2 mb-4">
              <img
                src="/Logo.png"
                alt="MediCore Hospital"
                className="h-10 object-contain"
              />
            </Link>
            <p className="text-white/50 text-sm leading-relaxed">
              Delivering world-class healthcare digitally. Your health, our
              priority.
            </p>
          </div>

          {/* services */}
          <div>
            <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider text-white/70">
              Services
            </h4>
            <ul className="space-y-2.5">
              {[
                "Book Appointment",
                "Lab Tests",
                "Prescriptions",
                "Health Records",
              ].map((item) => (
                <li key={item}>
                  <Link
                    to="/register"
                    className="text-white/50 hover:text-teal-400 text-sm transition-colors"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* departments */}
          <div>
            <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider text-white/70">
              Departments
            </h4>
            <ul className="space-y-2.5">
              {[
                "Cardiology",
                "Neurology",
                "Orthopedics",
                "Pediatrics",
                "General Medicine",
              ].map((item) => (
                <li key={item}>
                  <Link
                    to="/register"
                    className="text-white/50 hover:text-teal-400 text-sm transition-colors"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* contact */}
          <div>
            <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider text-white/70">
              Contact
            </h4>
            <ul className="space-y-3">
              {[
                { icon: Phone, text: "+91 1800-120-000" },
                { icon: MapPin, text: "New Delhi, India" },
                { icon: Mail, text: "care@medicore.in" },
              ].map((item) => (
                <li key={item.text} className="flex items-center gap-3">
                  <item.icon className="w-4 h-4 text-teal-400 flex-shrink-0" />
                  <span className="text-white/50 text-sm">{item.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-white/40 text-sm">
            © 2026 MediCore HMS. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            {["Privacy Policy", "Terms of Service"].map((item) => (
              <a
                key={item}
                href="#"
                className="text-white/40 hover:text-white/70 text-sm transition-colors"
              >
                {item}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
