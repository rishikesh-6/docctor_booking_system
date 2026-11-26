import React from 'react';
import { Link } from 'react-router-dom';
import { FaHeartbeat, FaPhoneAlt, FaEnvelope, FaMapMarkerAlt, FaLock, FaShieldAlt } from 'react-icons/fa';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Col 1 */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-teal-500 flex items-center justify-center text-white">
                <FaHeartbeat className="text-xl" />
              </div>
              <span className="text-2xl font-black text-white">DocCare</span>
            </div>
            <p className="text-sm leading-relaxed text-slate-400 mb-6">
              A healthcare scheduling platform empowering patients and certified doctors to connect seamlessly, reserve real-time appointments, and manage health records securely.
            </p>
            <div className="flex items-center gap-2 text-xs text-teal-400 bg-teal-950/60 p-3 rounded-xl border border-teal-800/40">
              <FaShieldAlt className="text-base flex-shrink-0" />
              <span>HIPAA-aligned & 256-Bit SSL Secure System</span>
            </div>
          </div>

          {/* Col 2 */}
          <div>
            <h4 className="text-white font-bold text-base mb-4 tracking-wide">Quick Navigation</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-teal-400 transition-colors">Home Page</Link>
              </li>
              <li>
                <Link to="/doctors" className="hover:text-teal-400 transition-colors">Explore All Doctors</Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-teal-400 transition-colors">Patient Registration</Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-teal-400 transition-colors">Doctor & Staff Portal</Link>
              </li>
            </ul>
          </div>

          {/* Col 3 */}
          <div>
            <h4 className="text-white font-bold text-base mb-4 tracking-wide">Specializations</h4>
            <ul className="space-y-2.5 text-sm">
              <li>Cardiology & Heart Care</li>
              <li>Dermatology & Skin</li>
              <li>Neurology & Brain Sciences</li>
              <li>Pediatrics & Child Wellness</li>
              <li>Orthopedics & Joint Health</li>
              <li>General Medicine & Checkup</li>
            </ul>
          </div>

          {/* Col 4 */}
          <div>
            <h4 className="text-white font-bold text-base mb-4 tracking-wide">Contact & Support</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-3">
                <FaPhoneAlt className="text-teal-400 flex-shrink-0" />
                <span>+1 (800) 456-DOC-CARE</span>
              </li>
              <li className="flex items-center gap-3">
                <FaEnvelope className="text-teal-400 flex-shrink-0" />
                <span>support@doccare.com</span>
              </li>
              <li className="flex items-center gap-3">
                <FaMapMarkerAlt className="text-teal-400 flex-shrink-0" />
                <span>742 Healthway Boulevard, Medical Plaza, NY</span>
              </li>
              <li className="flex items-center gap-3">
                <FaLock className="text-teal-400 flex-shrink-0" />
                <span>Emergency Hotline: 911 / 112</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800 text-center text-xs text-slate-500 flex flex-col md:flex-row justify-between items-center gap-4">
          <p>© {new Date().getFullYear()} DocCare Healthcare Solutions. All Rights Reserved.</p>
          <div className="flex space-x-6">
            <span className="hover:text-slate-400 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-400 cursor-pointer">Terms of Service</span>
            <span className="hover:text-slate-400 cursor-pointer">Security Standards</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
