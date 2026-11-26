import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../services/api';
import {
  FaStar,
  FaHospital,
  FaCalendarAlt,
  FaClock,
  FaMapMarkerAlt,
  FaGraduationCap,
  FaUserCheck,
  FaCheckCircle,
} from 'react-icons/fa';

const DoctorDetailsPage = () => {
  const { id } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDoc = async () => {
      try {
        const [docRes, reviewRes] = await Promise.all([
          API.get(`/doctors/${id}`),
          API.get(`/reviews/${id}/reviews`),
        ]);
        setDoctor(docRes.data.data);
        setReviews(reviewRes.data.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDoc();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-slate-600">Doctor not found.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Doctor Profile Overview */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-6 items-center sm:items-start">
              <img
                src={doctor.profileImage}
                alt={doctor.name}
                className="w-36 h-36 rounded-2xl object-cover border-2 border-teal-500/20 shadow-md"
              />
              <div className="flex-1 text-center sm:text-left">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{doctor.name}</h1>
                  <span className="bg-teal-100 text-teal-800 text-xs font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                    <FaCheckCircle className="text-teal-600" /> Verified
                  </span>
                </div>
                <p className="text-teal-600 font-bold text-sm mb-2">{doctor.specialization}</p>
                <p className="text-slate-500 text-xs mb-4">{doctor.qualification} • {doctor.experience} Years Experience</p>

                <div className="flex flex-wrap justify-center sm:justify-start gap-4 text-xs font-semibold text-slate-600 pt-2 border-t border-slate-100">
                  <span className="flex items-center gap-1 text-amber-500 font-bold">
                    <FaStar /> {doctor.averageRating} ({doctor.totalReviews || reviews.length} Reviews)
                  </span>
                  <span className="flex items-center gap-1">
                    <FaHospital className="text-teal-600" /> {doctor.clinicAddress?.hospitalName}
                  </span>
                  <span className="flex items-center gap-1">
                    <FaMapMarkerAlt className="text-teal-600" /> {doctor.clinicAddress?.city}, {doctor.clinicAddress?.state}
                  </span>
                </div>
              </div>
            </div>

            {/* About Doctor */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
              <h2 className="text-xl font-bold text-slate-900">About the Doctor</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {doctor.about || 'Dr. ' + doctor.name + ' is a certified medical specialist with extensive clinical background, specializing in patient-centric preventative and therapeutic care.'}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100 text-xs">
                <div className="bg-slate-50 p-4 rounded-2xl">
                  <p className="text-slate-400 font-bold uppercase mb-1">Clinic Address</p>
                  <p className="font-semibold text-slate-700">
                    {doctor.clinicAddress?.street || 'Central Healthcare Ave'}<br />
                    {doctor.clinicAddress?.city}, {doctor.clinicAddress?.state} {doctor.clinicAddress?.zipCode}
                  </p>
                </div>
                <div className="bg-slate-50 p-4 rounded-2xl">
                  <p className="text-slate-400 font-bold uppercase mb-1">Standard Consult Hours</p>
                  <p className="font-semibold text-slate-700">
                    {doctor.workingHours?.start} - {doctor.workingHours?.end}<br />
                    Slot Duration: {doctor.appointmentDuration || 30} minutes
                  </p>
                </div>
              </div>
            </div>

            {/* Patient Reviews Section */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-slate-900">Patient Reviews ({reviews.length})</h2>
                <div className="flex items-center gap-1 text-amber-500 font-bold text-sm">
                  <FaStar /> {doctor.averageRating}
                </div>
              </div>

              {reviews.length === 0 ? (
                <p className="text-slate-400 text-xs italic">No reviews yet for this doctor.</p>
              ) : (
                <div className="space-y-4">
                  {reviews.map((rev) => (
                    <div key={rev._id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                      <div className="flex justify-between items-center mb-2">
                        <div className="flex items-center gap-3">
                          <img
                            src={rev.patientId?.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100'}
                            alt=""
                            className="w-8 h-8 rounded-full object-cover"
                          />
                          <p className="text-xs font-bold text-slate-800">{rev.patientId?.name || 'Verified Patient'}</p>
                        </div>
                        <div className="flex text-amber-400 text-xs">
                          {[...Array(rev.rating)].map((_, i) => (
                            <FaStar key={i} />
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Sticky Booking Widget */}
          <div className="lg:col-span-4">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xl sticky top-28 space-y-6">
              <div className="flex justify-between items-baseline border-b border-slate-100 pb-4">
                <div>
                  <p className="text-xs font-bold uppercase text-slate-400">Consultation Fee</p>
                  <p className="text-3xl font-black text-slate-900">${doctor.consultationFee}</p>
                </div>
                <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
                  Live Online Booking
                </span>
              </div>

              <div className="space-y-3 text-xs text-slate-600">
                <div className="flex items-center gap-3">
                  <FaCalendarAlt className="text-teal-600 text-base" />
                  <span>Available on: <strong className="text-slate-800">{doctor.availableDays?.join(', ')}</strong></span>
                </div>
                <div className="flex items-center gap-3">
                  <FaClock className="text-teal-600 text-base" />
                  <span>Consultation duration: <strong className="text-slate-800">{doctor.appointmentDuration || 30} mins</strong></span>
                </div>
                <div className="flex items-center gap-3">
                  <FaUserCheck className="text-teal-600 text-base" />
                  <span>Conflict-free auto reservation</span>
                </div>
              </div>

              <Link
                to={`/book-appointment/${doctor._id}`}
                className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3.5 rounded-2xl shadow-lg shadow-teal-600/30 transition-all flex items-center justify-center text-sm"
              >
                Book Appointment Now
              </Link>

              <p className="text-[11px] text-center text-slate-400 leading-tight">
                No upfront cancellation fee. Change or cancel anytime up to 2 hours prior.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDetailsPage;
