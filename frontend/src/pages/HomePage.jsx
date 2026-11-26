import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api';
import {
  FaSearch,
  FaCalendarAlt,
  FaUserMd,
  FaShieldAlt,
  FaStar,
  FaCheckCircle,
  FaHospital,
  FaHeartbeat,
  FaClock,
  FaComments,
  FaArrowRight,
} from 'react-icons/fa';

const HomePage = () => {
  const [specializations, setSpecializations] = useState([]);
  const [featuredDoctors, setFeaturedDoctors] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    // Load specializations
    API.get('/doctors/specializations/list')
      .then((res) => setSpecializations(res.data.data))
      .catch((err) => console.error(err));

    // Load featured doctors
    API.get('/doctors?limit=4&sort=experience')
      .then((res) => setFeaturedDoctors(res.data.data))
      .catch((err) => console.error(err));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/doctors?search=${encodeURIComponent(searchTerm)}&specialization=${encodeURIComponent(selectedSpecialty)}`);
  };

  const defaultSpecialties = [
    { name: 'Cardiology', desc: 'Heart and cardiovascular system experts', icon: '❤️' },
    { name: 'Dermatology', desc: 'Specialized clinical skin, hair & nail care', icon: '✨' },
    { name: 'Neurology', desc: 'Brain, nerves, and neurological disorders', icon: '🧠' },
    { name: 'Pediatrics', desc: 'Comprehensive care for infants and youth', icon: '🧸' },
    { name: 'Orthopedics', desc: 'Bones, joints, sports medicine and spine', icon: '🦴' },
    { name: 'General Physician', desc: 'Routine examinations, diagnoses & wellness', icon: '🩺' },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-teal-50/70 via-white to-slate-50 pt-16 pb-24 lg:pt-24 lg:pb-32">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-teal-200/40 blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-96 h-96 rounded-full bg-emerald-200/40 blur-3xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Heading and Value Prop */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-teal-100/80 border border-teal-200 text-teal-800 text-xs font-bold tracking-wide uppercase">
                <FaHeartbeat className="text-teal-600 text-sm animate-pulse" />
                Trusted by 50,000+ Happy Patients Nationwide
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 leading-tight">
                Quality Healthcare,{' '}
                <span className="bg-gradient-to-r from-teal-600 to-emerald-500 bg-clip-text text-transparent">
                  Instant Appointments.
                </span>
              </h1>

              <p className="text-lg text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                Connect with verified board-certified physicians, explore live availability schedules, and reserve your appointment slot in seconds with automated confirmations.
              </p>

              {/* Search Bar Widget */}
              <form
                onSubmit={handleSearch}
                className="bg-white p-3 sm:p-4 rounded-3xl shadow-xl border border-slate-200/80 flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto lg:mx-0 mt-8"
              >
                <div className="flex-1 flex items-center px-4 py-2 bg-slate-50 rounded-2xl border border-slate-100">
                  <FaSearch className="text-slate-400 mr-3 flex-shrink-0" />
                  <input
                    type="text"
                    placeholder="Search doctor or clinic..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-transparent text-sm focus:outline-none text-slate-800 placeholder-slate-400"
                  />
                </div>

                <div className="flex-1 flex items-center px-4 py-2 bg-slate-50 rounded-2xl border border-slate-100">
                  <FaUserMd className="text-slate-400 mr-3 flex-shrink-0" />
                  <select
                    value={selectedSpecialty}
                    onChange={(e) => setSelectedSpecialty(e.target.value)}
                    className="w-full bg-transparent text-sm focus:outline-none text-slate-800 cursor-pointer"
                  >
                    <option value="">All Specializations</option>
                    {specializations.map((spec, i) => (
                      <option key={i} value={spec}>
                        {spec}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  className="bg-teal-600 hover:bg-teal-700 text-white font-bold px-6 py-3.5 rounded-2xl shadow-lg shadow-teal-600/30 transition-all flex items-center justify-center gap-2"
                >
                  Find Doctors
                </button>
              </form>

              {/* Highlights counter */}
              <div className="grid grid-cols-3 gap-6 pt-6 border-t border-slate-200/60 max-w-lg mx-auto lg:mx-0">
                <div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">250+</p>
                  <p className="text-xs sm:text-sm text-slate-500 font-medium">Verified Doctors</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">100%</p>
                  <p className="text-xs sm:text-sm text-slate-500 font-medium">Real-Time Slots</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">4.9/5</p>
                  <p className="text-xs sm:text-sm text-slate-500 font-medium">Patient Satisfaction</p>
                </div>
              </div>
            </div>

            {/* Right Column: Visual hero card */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md">
                <div className="rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-white">
                  <img
                    src="https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80&w=700"
                    alt="Doctor consultation"
                    className="w-full h-96 object-cover"
                  />
                  <div className="p-6 bg-white">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h4 className="font-bold text-slate-900 text-lg">Dr. Robert Chen</h4>
                        <p className="text-xs font-semibold text-teal-600">Cardiologist (Harvard Medical)</p>
                      </div>
                      <span className="px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold rounded-full">
                        Available Today
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-500">
                      <span className="flex items-center gap-1 font-semibold text-amber-500">
                        <FaStar /> 4.9 (24 Verified Reviews)
                      </span>
                      <span className="font-bold text-slate-800">$120 / session</span>
                    </div>
                  </div>
                </div>

                {/* Floating pill 1 */}
                <div className="absolute -bottom-6 -left-6 bg-white/95 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-slate-100 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-teal-500 text-white flex items-center justify-center font-bold">
                    <FaClock />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800">Zero Wait Time</p>
                    <p className="text-[11px] text-slate-500">Scheduled time honored</p>
                  </div>
                </div>

                {/* Floating pill 2 */}
                <div className="absolute -top-6 -right-6 bg-white/95 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-slate-100 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-bold">
                    <FaCheckCircle />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800">Instant SMS & Email</p>
                    <p className="text-[11px] text-slate-500">Automated booking notice</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Specializations Section */}
      <section id="specializations" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-teal-600 font-bold uppercase tracking-wider text-xs bg-teal-50 px-3 py-1 rounded-full border border-teal-100">
              Medical Specialties
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-3">
              Find Doctors Across Every Discipline
            </h2>
            <p className="text-slate-600 mt-3 text-base">
              Explore trusted medical professionals with verified licenses, patient feedback, and guaranteed appointment availability.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {defaultSpecialties.map((spec, index) => (
              <Link
                key={index}
                to={`/doctors?specialization=${encodeURIComponent(spec.name)}`}
                className="group p-6 rounded-3xl border border-slate-200/80 hover:border-teal-400 hover:shadow-xl transition-all duration-300 bg-white hover:-translate-y-1"
              >
                <div className="w-14 h-14 rounded-2xl bg-teal-50 group-hover:bg-teal-600 transition-colors flex items-center justify-center text-2xl mb-4">
                  <span>{spec.icon}</span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 group-hover:text-teal-600 transition-colors">
                  {spec.name}
                </h3>
                <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                  {spec.desc}
                </p>
                <div className="flex items-center gap-2 text-teal-600 font-bold text-xs mt-4">
                  <span>Book Consultation</span>
                  <FaArrowRight className="text-[10px] group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Doctors Section */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <span className="text-teal-600 font-bold uppercase tracking-wider text-xs bg-teal-100/70 px-3 py-1 rounded-full">
                Top Rated Physicians
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 mt-2">
                Featured Medical Specialists
              </h2>
            </div>
            <Link
              to="/doctors"
              className="mt-4 md:mt-0 text-sm font-bold text-teal-600 hover:text-teal-700 flex items-center gap-2"
            >
              <span>View All Doctors</span>
              <FaArrowRight className="text-xs" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredDoctors.map((doc) => (
              <div
                key={doc._id}
                className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col"
              >
                <div className="relative h-56 bg-slate-100">
                  <img
                    src={doc.profileImage}
                    alt={doc.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-full text-xs font-bold text-amber-500 flex items-center gap-1 shadow-sm">
                    <FaStar /> {doc.averageRating}
                  </div>
                  <span className="absolute bottom-3 left-3 bg-teal-600 text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-md">
                    {doc.specialization}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900 text-lg hover:text-teal-600 transition-colors">
                      {doc.name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 font-medium line-clamp-1">
                      {doc.qualification}
                    </p>
                    <p className="text-xs text-slate-600 mt-2 flex items-center gap-1.5">
                      <FaHospital className="text-teal-600" />
                      <span className="truncate">{doc.clinicAddress?.hospitalName || 'City Medical Center'}</span>
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-bold">Consultation</p>
                      <p className="text-base font-extrabold text-slate-900">${doc.consultationFee}</p>
                    </div>
                    <Link
                      to={`/doctors/${doc._id}`}
                      className="bg-teal-50 hover:bg-teal-600 text-teal-700 hover:text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm"
                    >
                      Book Slot
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-teal-600 font-bold uppercase tracking-wider text-xs bg-teal-50 px-3 py-1 rounded-full border border-teal-100">
              Simple 4-Step Process
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-3">
              How DocCare Appointment Works
            </h2>
            <p className="text-slate-600 mt-3">
              We eliminated long waitlists and complicated phone calls with an easy automated workflow.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
            {[
              {
                step: '01',
                title: 'Find Specialist',
                desc: 'Filter verified doctors by disease, specialization, rating, or clinic location.',
                icon: <FaSearch className="text-2xl text-teal-600" />,
              },
              {
                step: '02',
                title: 'Select Real-time Slot',
                desc: 'Pick your preferred date and see instant conflict-free availability slots.',
                icon: <FaCalendarAlt className="text-2xl text-teal-600" />,
              },
              {
                step: '03',
                title: 'Instant Confirmation',
                desc: 'Book slot with automated duplicate prevention and secure scheduling.',
                icon: <FaCheckCircle className="text-2xl text-teal-600" />,
              },
              {
                step: '04',
                title: 'Consult & Review',
                desc: 'Visit clinic or connect, receive prescriptions, and provide patient feedback.',
                icon: <FaComments className="text-2xl text-teal-600" />,
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="bg-slate-50 rounded-3xl p-6 border border-slate-200/80 relative text-center flex flex-col items-center"
              >
                <div className="w-16 h-16 rounded-2xl bg-white shadow-md flex items-center justify-center mb-4">
                  {item.icon}
                </div>
                <span className="text-xs font-black text-teal-600 bg-teal-50 px-3 py-1 rounded-full border border-teal-100 mb-2">
                  Step {item.step}
                </span>
                <h3 className="font-bold text-slate-900 text-lg mb-2">{item.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section id="why-us" className="py-20 bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <span className="text-teal-400 font-bold uppercase tracking-wider text-xs bg-teal-950 px-3 py-1 rounded-full border border-teal-800">
                Why Healthcare Leaders Choose Us
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold leading-tight">
                Built For Precision, Patient Comfort & Clinical Integrity.
              </h2>
              <p className="text-slate-400 text-sm leading-relaxed">
                DocCare bridges the gap between busy patients and leading medical practitioners. We enforce strict database validation to prevent overlapping bookings while keeping patient data private.
              </p>

              <div className="space-y-4 pt-2">
                {[
                  '100% Certified and credentialed medical specialists.',
                  'Zero double-booking via atomic database slot reservation.',
                  'Real-time Socket.IO alerts for cancellations and updates.',
                  'Transparent consultation pricing with no hidden facility fees.',
                ].map((feat, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <FaCheckCircle className="text-teal-400 flex-shrink-0" />
                    <span className="text-sm text-slate-300 font-medium">{feat}</span>
                  </div>
                ))}
              </div>

              <div className="pt-4">
                <Link
                  to="/register"
                  className="inline-block bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold px-8 py-3.5 rounded-2xl shadow-lg transition-all"
                >
                  Create Patient Account
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-800/80 p-6 rounded-3xl border border-slate-700">
                  <h4 className="text-3xl font-extrabold text-teal-400">99.8%</h4>
                  <p className="text-sm font-semibold text-slate-300 mt-1">Uptime Availability</p>
                  <p className="text-xs text-slate-500 mt-2">Always ready for urgent and routine bookings.</p>
                </div>
                <div className="bg-slate-800/80 p-6 rounded-3xl border border-slate-700">
                  <h4 className="text-3xl font-extrabold text-teal-400">15 min</h4>
                  <p className="text-sm font-semibold text-slate-300 mt-1">Average Response</p>
                  <p className="text-xs text-slate-500 mt-2">Doctors confirm status promptly online.</p>
                </div>
                <div className="bg-slate-800/80 p-6 rounded-3xl border border-slate-700">
                  <h4 className="text-3xl font-extrabold text-teal-400">256-bit</h4>
                  <p className="text-sm font-semibold text-slate-300 mt-1">Encrypted Health Vault</p>
                  <p className="text-xs text-slate-500 mt-2">Full protection of medical consultation notes.</p>
                </div>
                <div className="bg-slate-800/80 p-6 rounded-3xl border border-slate-700">
                  <h4 className="text-3xl font-extrabold text-teal-400">5.0★</h4>
                  <p className="text-sm font-semibold text-slate-300 mt-1">Authentic Reviews</p>
                  <p className="text-xs text-slate-500 mt-2">Reviews only by verified attended patients.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
