import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import {
  ArrowRight,
  Calendar,
  FlaskConical,
  FileText,
  Bell,
  CreditCard,
  Star,
  CheckCircle2,
  Users,
  UserCheck,
  Building2,
  Heart,
  Brain,
  Bone,
  Eye,
  Baby,
  Stethoscope,
} from "lucide-react";

function Home() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      {/* HERO  */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none">
          <iframe
            src="https://www.youtube.com/embed/74DWwSxsVSs?autoplay=1&mute=1&loop=1&playlist=74DWwSxsVSs&controls=0&showinfo=0&rel=0&modestbranding=1&iv_load_policy=3"
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
            style={{
              width: "110vw",
              height: "110vh",
              border: "none",
            }}
            allow="autoplay; fullscreen"
            title="background video"
          />
        </div>

        <div className="absolute inset-0 bg-[#0a1628]/80" />

        <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-6 pt-24 pb-20 w-full">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-teal-500/10 border border-teal-500/20 rounded-full px-4 py-1.5 mb-6">
              <span className="w-2 h-2 bg-teal-400 rounded-full animate-pulse" />
              <span className="text-teal-300 text-sm font-medium">
                Trusted by 50,000+ patients across India
              </span>
            </div>

            <h1 className="text-5xl md:text-6xl font-bold text-white leading-tight mb-6">
              Advanced Healthcare,{" "}
              <span className="bg-gradient-to-r from-teal-400 to-blue-400 bg-clip-text text-transparent">
                Simplified for You
              </span>
            </h1>

            <p className="text-lg text-white/60 leading-relaxed mb-10 max-w-xl">
              Book appointments with top specialists, get digital prescriptions,
              and manage your entire health journey from one platform.
            </p>

            <div className="flex flex-wrap gap-4 mb-14">
              <Link
                to="/register"
                className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700 text-white px-7 py-3.5 rounded-xl font-semibold transition-all"
              >
                Book Appointment
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/register/doctor"
                className="flex items-center gap-2 border border-white/20 hover:border-white/40 text-white px-7 py-3.5 rounded-xl font-medium transition-all"
              >
                Join as Doctor
              </Link>
            </div>

            {/* trust badges */}
            <div className="flex flex-wrap gap-6">
              {[
                "NABH Accredited",
                "Secure & Private",
                "24/7 Support",
                "Instant Booking",
              ].map((text) => (
                <div
                  key={text}
                  className="flex items-center gap-2 text-white/50"
                >
                  <CheckCircle2 className="w-4 h-4 text-teal-400" />
                  <span className="text-sm">{text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 60" className="w-full" fill="white">
            <path d="M0,30 C360,60 1080,0 1440,30 L1440,60 L0,60 Z" />
          </svg>
        </div>
      </section>

      {/*  STATS */}
      <section className="py-16 bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              {
                icon: Users,
                value: "50,000+",
                label: "Patients Served",
                color: "text-blue-600",
                bg: "bg-blue-50",
              },
              {
                icon: UserCheck,
                value: "250+",
                label: "Expert Doctors",
                color: "text-teal-600",
                bg: "bg-teal-50",
              },
              {
                icon: Building2,
                value: "18",
                label: "Departments",
                color: "text-purple-600",
                bg: "bg-purple-50",
              },
              {
                icon: Star,
                value: "4.9",
                label: "Average Rating",
                color: "text-amber-600",
                bg: "bg-amber-50",
              },
            ].map((stat) => (
              <div key={stat.label} className="flex items-center gap-4">
                <div
                  className={`w-14 h-14 ${stat.bg} rounded-2xl flex items-center justify-center`}
                >
                  <stat.icon className={`w-7 h-7 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    {stat.value}
                  </p>
                  <p className="text-gray-500 text-sm">{stat.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section id="services" className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <span className="text-teal-600 font-semibold text-sm uppercase tracking-wider">
              Our Services
            </span>
            <h2 className="text-3xl font-bold text-gray-900 mt-2 mb-4">
              Everything You Need in One Place
            </h2>
            <p className="text-gray-500 max-w-xl mx-auto">
              From booking to billing, we handle every step of your healthcare
              journey.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Calendar,
                title: "Appointment Booking",
                desc: "Browse doctors by specialty, check real-time slots, and confirm in 2 minutes.",
                color: "text-blue-600",
                bg: "bg-blue-50",
              },
              {
                icon: FlaskConical,
                title: "Lab Test Booking",
                desc: "Doctor-suggested tests appear on your dashboard. Pay and book without visiting the hospital.",
                color: "text-teal-600",
                bg: "bg-teal-50",
              },
              {
                icon: FileText,
                title: "Digital Prescriptions",
                desc: "All prescriptions stored securely. Access medicines and doctor notes anytime.",
                color: "text-purple-600",
                bg: "bg-purple-50",
              },
              {
                icon: Bell,
                title: "Smart Notifications",
                desc: "Real-time alerts for confirmations, lab results, and refunds.",
                color: "text-orange-600",
                bg: "bg-orange-50",
              },
              {
                icon: CreditCard,
                title: "Secure Payments",
                desc: "Pay via UPI or card. Automatic full refunds on cancellation.",
                color: "text-rose-600",
                bg: "bg-rose-50",
              },
              {
                icon: Star,
                title: "Verified Reviews",
                desc: "Read genuine reviews from verified patients. Share your own experience.",
                color: "text-amber-600",
                bg: "bg-amber-50",
              },
            ].map((service) => (
              <div
                key={service.title}
                className="bg-white rounded-2xl p-7 border border-gray-100 hover:shadow-lg transition-shadow"
              >
                <div
                  className={`w-12 h-12 ${service.bg} rounded-xl flex items-center justify-center mb-5`}
                >
                  <service.icon className={`w-6 h-6 ${service.color}`} />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">
                  {service.title}
                </h3>
                <p className="text-gray-500 text-sm leading-relaxed">
                  {service.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DEPARTMENTS */}
      <section id="departments" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <span className="text-teal-600 font-semibold text-sm uppercase tracking-wider">
              Departments
            </span>
            <h2 className="text-3xl font-bold text-gray-900 mt-2 mb-4">
              Specialized Care Across Every Discipline
            </h2>
            <p className="text-gray-500">
              Our departments cover every medical specialty with dedicated
              teams.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {[
              {
                icon: Heart,
                name: "Cardiology",
                color: "text-red-500",
                bg: "bg-red-50",
              },
              {
                icon: Brain,
                name: "Neurology",
                color: "text-purple-500",
                bg: "bg-purple-50",
              },
              {
                icon: Bone,
                name: "Orthopedics",
                color: "text-blue-500",
                bg: "bg-blue-50",
              },
              {
                icon: Eye,
                name: "Ophthalmology",
                color: "text-teal-500",
                bg: "bg-teal-50",
              },
              {
                icon: Baby,
                name: "Pediatrics",
                color: "text-pink-500",
                bg: "bg-pink-50",
              },
              {
                icon: Stethoscope,
                name: "General",
                color: "text-green-500",
                bg: "bg-green-50",
              },
              {
                icon: FlaskConical,
                name: "Oncology",
                color: "text-rose-500",
                bg: "bg-rose-50",
              },
              {
                icon: FileText,
                name: "Dermatology",
                color: "text-orange-500",
                bg: "bg-orange-50",
              },
              {
                icon: Users,
                name: "Gynecology",
                color: "text-fuchsia-500",
                bg: "bg-fuchsia-50",
              },
              {
                icon: Building2,
                name: "Radiology",
                color: "text-sky-500",
                bg: "bg-sky-50",
              },
            ].map((dept) => (
              <Link
                key={dept.name}
                to="/register"
                className="bg-white border border-gray-100 rounded-2xl p-5 text-center hover:border-teal-200 hover:shadow-md transition-all group"
              >
                <div
                  className={`w-12 h-12 ${dept.bg} rounded-xl flex items-center justify-center mx-auto mb-3`}
                >
                  <dept.icon className={`w-6 h-6 ${dept.color}`} />
                </div>
                <p className="font-medium text-gray-800 text-sm group-hover:text-teal-700 transition-colors">
                  {dept.name}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-24 bg-[#0a1628]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <span className="text-teal-400 font-semibold text-sm uppercase tracking-wider">
              How It Works
            </span>
            <h2 className="text-3xl font-bold text-white mt-2 mb-4">
              Start in 4 Simple Steps
            </h2>
            <p className="text-white/50 max-w-xl mx-auto">
              Getting care has never been this easy.
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-6">
            {[
              {
                step: "01",
                title: "Create Account",
                desc: "Register and verify your email in 2 minutes.",
              },
              {
                step: "02",
                title: "Find Your Doctor",
                desc: "Search by specialty, read reviews, check availability.",
              },
              {
                step: "03",
                title: "Book & Pay",
                desc: "Pick a slot, pay securely, get instant confirmation.",
              },
              {
                step: "04",
                title: "Get Your Care",
                desc: "Attend appointment, get prescription, track everything on dashboard.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all"
              >
                <span className="text-4xl font-bold text-white/10">
                  {item.step}
                </span>
                <h3 className="text-white font-semibold mt-3 mb-2">
                  {item.title}
                </h3>
                <p className="text-white/50 text-sm leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DOCTORS */}
      <section id="doctors" className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <span className="text-teal-600 font-semibold text-sm uppercase tracking-wider">
              Our Specialists
            </span>
            <h2 className="text-3xl font-bold text-gray-900 mt-2 mb-4">
              Meet Our Expert Doctors
            </h2>
            <p className="text-gray-500">
              Handpicked, verified specialists with years of experience.
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-6">
            {[
              {
                name: "Dr. Rajesh Sharma",
                spec: "Cardiologist",
                exp: "18 yrs",
                rating: 4.9,
                reviews: 247,
                initials: "RS",
                color: "from-red-400 to-rose-600",
              },
              {
                name: "Dr. Priya Mehta",
                spec: "Neurologist",
                exp: "14 yrs",
                rating: 4.8,
                reviews: 189,
                initials: "PM",
                color: "from-purple-400 to-violet-600",
              },
              {
                name: "Dr. Amit Verma",
                spec: "Orthopedic Surgeon",
                exp: "16 yrs",
                rating: 4.9,
                reviews: 312,
                initials: "AV",
                color: "from-blue-400 to-blue-600",
              },
              {
                name: "Dr. Sunita Rao",
                spec: "Pediatrician",
                exp: "12 yrs",
                rating: 5.0,
                reviews: 156,
                initials: "SR",
                color: "from-teal-400 to-teal-600",
              },
            ].map((doc) => (
              <div
                key={doc.name}
                className="bg-white rounded-2xl overflow-hidden border border-gray-100 hover:shadow-xl transition-shadow"
              >
                <div
                  className={`h-28 bg-gradient-to-br ${doc.color} flex items-center justify-center`}
                >
                  <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                    <span className="text-white text-xl font-bold">
                      {doc.initials}
                    </span>
                  </div>
                </div>

                <div className="p-5">
                  <h3 className="font-semibold text-gray-900">{doc.name}</h3>
                  <p className="text-teal-600 text-sm font-medium mt-0.5">
                    {doc.spec}
                  </p>
                  <p className="text-gray-400 text-xs mt-1">
                    {doc.exp} experience
                  </p>

                  <div className="flex items-center gap-1 mt-3 mb-4">
                    <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                    <span className="font-bold text-gray-900 text-sm">
                      {doc.rating}
                    </span>
                    <span className="text-gray-400 text-xs">
                      ({doc.reviews} reviews)
                    </span>
                  </div>

                  <Link
                    to="/register"
                    className="block text-center py-2.5 border-2 border-gray-100 hover:border-teal-500 hover:text-teal-600 rounded-xl text-sm font-medium text-gray-700 transition-all"
                  >
                    Book Appointment
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-24 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <span className="text-teal-600 font-semibold text-sm uppercase tracking-wider">
              Patient Stories
            </span>
            <h2 className="text-3xl font-bold text-gray-900 mt-2 mb-4">
              What Our Patients Say
            </h2>
          </div>
          {(() => {
            const StarRating = ({ rating }: { rating: number }) => {
              const fullStars = Math.floor(rating);
              const hasHalf = rating % 1 >= 0.5;

              return (
                <div className="flex items-center gap-1 mb-3">
                  {[...Array(fullStars)].map((_, i) => (
                    <svg
                      key={i}
                      className="w-3.5 h-3.5 text-amber-400 fill-amber-400"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}

                  {hasHalf && (
                    <svg
                      className="w-3.5 h-3.5 text-amber-400"
                      viewBox="0 0 20 20"
                    >
                      <defs>
                        <linearGradient id="half">
                          <stop offset="50%" stopColor="currentColor" />
                          <stop offset="50%" stopColor="transparent" />
                        </linearGradient>
                      </defs>
                      <path
                        fill="url(#half)"
                        stroke="currentColor"
                        d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"
                      />
                    </svg>
                  )}

                  <span className="text-xs text-gray-500 ml-1">{rating}</span>
                </div>
              );
            };

            const testimonials = [
              {
                name: "Anita K.",
                role: "Cardiology",
                text: "Booking was so easy and quick.",
                rating: 4.5,
                initials: "AK",
                color: "from-blue-400 to-blue-600",
              },
              {
                name: "Rajan P.",
                role: "Orthopedics",
                text: "Saved so much time with lab booking.",
                rating: 4.8,
                initials: "RP",
                color: "from-teal-400 to-teal-600",
              },
              {
                name: "Meera I.",
                role: "Neurology",
                text: "Refund was instant and smooth.",
                rating: 5,
                initials: "MI",
                color: "from-purple-400 to-purple-600",
              },
              {
                name: "Vikram S.",
                role: "General",
                text: "Very professional doctor experience.",
                rating: 4.7,
                initials: "VS",
                color: "from-orange-400 to-orange-600",
              },
              {
                name: "Sunita R.",
                role: "Pediatrics",
                text: "Great experience for my child.",
                rating: 4.9,
                initials: "SR",
                color: "from-rose-400 to-rose-600",
              },
            ];

            return (
              <div className="space-y-6">
                {/* ROW 1 */}
                <div className="flex overflow-hidden group">
                  <div className="flex animate-scroll-left group-hover:[animation-play-state:paused] w-max gap-4">
                    {[...testimonials, ...testimonials].map((t, i) => (
                      <div
                        key={i}
                        className="flex-shrink-0 w-72 bg-gray-50 rounded-2xl p-5 border"
                      >
                        <StarRating rating={t.rating} />
                        <p className="text-gray-600 text-sm mb-4">"{t.text}"</p>

                        <div className="flex items-center gap-2">
                          <div
                            className={`w-8 h-8 bg-gradient-to-br ${t.color} rounded-full flex items-center justify-center`}
                          >
                            <span className="text-white text-xs font-bold">
                              {t.initials}
                            </span>
                          </div>
                          <div>
                            <p className="font-semibold text-xs">{t.name}</p>
                            <p className="text-gray-400 text-xs">{t.role}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* ROW 2 */}
                <div className="flex overflow-hidden group">
                  <div className="flex animate-scroll-right group-hover:[animation-play-state:paused] w-max gap-4">
                    {[...testimonials, ...testimonials].map((t, i) => (
                      <div
                        key={i}
                        className="flex-shrink-0 w-72 bg-gray-50 rounded-2xl p-5 border"
                      >
                        <StarRating rating={t.rating} />
                        <p className="text-gray-600 text-sm mb-4">"{t.text}"</p>

                        <div className="flex items-center gap-2">
                          <div
                            className={`w-8 h-8 bg-gradient-to-br ${t.color} rounded-full flex items-center justify-center`}
                          >
                            <span className="text-white text-xs font-bold">
                              {t.initials}
                            </span>
                          </div>
                          <div>
                            <p className="font-semibold text-xs">{t.name}</p>
                            <p className="text-gray-400 text-xs">{t.role}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-teal-600">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to take control of your health?
          </h2>
          <p className="text-white/80 mb-8">
            Join thousands of patients who manage their healthcare digitally
            with MediCore.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/register"
              className="flex items-center gap-2 bg-white text-blue-600 hover:bg-blue-50 px-8 py-3.5 rounded-xl font-semibold transition-colors"
            >
              Create Free Account
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/register/doctor"
              className="border border-white/40 text-white hover:bg-white/10 px-8 py-3.5 rounded-xl font-medium transition-colors"
            >
              Join as Doctor
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default Home;
