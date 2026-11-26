import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import API from '../services/api';
import {
  FaSearch,
  FaFilter,
  FaStar,
  FaHospital,
  FaUserMd,
  FaCalendarAlt,
  FaCheckCircle,
} from 'react-icons/fa';

const DoctorListingPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [doctors, setDoctors] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [loading, setLoading] = useState(true);

  const initialSearch = searchParams.get('search') || '';
  const initialSpec = searchParams.get('specialization') || '';

  const [search, setSearch] = useState(initialSearch);
  const [specialization, setSpecialization] = useState(initialSpec);
  const [sortBy, setSortBy] = useState('experience');

  useEffect(() => {
    // Load specializations list
    API.get('/doctors/specializations/list')
      .then((res) => setSpecializations(res.data.data))
      .catch((err) => console.error(err));
  }, []);

  useEffect(() => {
    fetchDoctors();
  }, [specialization, sortBy]);

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const res = await API.get('/doctors', {
        params: {
          search,
          specialization,
          sort: sortBy,
        },
      });
      setDoctors(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchDoctors();
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900">Find & Consult Top Doctors</h1>
          <p className="text-slate-500 mt-1">
            Book appointments with board-certified physicians, check verified patient feedback and schedule slots online.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-200 mb-8 flex flex-col md:flex-row gap-4">
          <form onSubmit={handleSearchSubmit} className="flex-1 flex items-center bg-slate-50 px-4 py-2.5 rounded-2xl border border-slate-200">
            <FaSearch className="text-slate-400 mr-3" />
            <input
              type="text"
              placeholder="Search by doctor name or qualification..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent text-sm focus:outline-none text-slate-800"
            />
          </form>

          <div className="flex flex-wrap sm:flex-nowrap gap-3">
            <select
              value={specialization}
              onChange={(e) => setSpecialization(e.target.value)}
              className="bg-slate-50 px-4 py-2.5 rounded-2xl border border-slate-200 text-sm font-semibold text-slate-700 focus:outline-none"
            >
              <option value="">All Specializations</option>
              {specializations.map((spec, i) => (
                <option key={i} value={spec}>
                  {spec}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-slate-50 px-4 py-2.5 rounded-2xl border border-slate-200 text-sm font-semibold text-slate-700 focus:outline-none"
            >
              <option value="experience">Most Experienced</option>
              <option value="fee_low">Lowest Fee</option>
              <option value="fee_high">Highest Fee</option>
            </select>

            <button
              type="button"
              onClick={fetchDoctors}
              className="bg-teal-600 hover:bg-teal-700 text-white font-bold px-5 py-2.5 rounded-2xl transition-all"
            >
              Apply
            </button>
          </div>
        </div>

        {/* Doctor Grid */}
        {loading ? (
          <div className="py-20 flex justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
          </div>
        ) : doctors.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 p-8">
            <FaUserMd className="text-5xl text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-slate-800">No Doctors Found</h3>
            <p className="text-slate-500 text-sm mt-1">Try relaxing your search terms or picking a different specialization.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {doctors.map((doctor) => (
              <div
                key={doctor._id}
                className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-60 bg-slate-100">
                    <img
                      src={doctor.profileImage}
                      alt={doctor.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-amber-500 flex items-center gap-1 shadow-sm">
                      <FaStar /> {doctor.averageRating} ({doctor.totalReviews || 12})
                    </div>
                    <span className="absolute bottom-3 left-3 bg-teal-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">
                      {doctor.specialization}
                    </span>
                  </div>

                  <div className="p-6">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-extrabold text-slate-900 text-xl">{doctor.name}</h3>
                      <FaCheckCircle className="text-teal-500 text-sm" title="Verified Practitioner" />
                    </div>
                    <p className="text-xs font-semibold text-slate-500 mb-3">{doctor.qualification}</p>

                    <div className="space-y-2 text-xs text-slate-600">
                      <p className="flex items-center gap-2">
                        <FaHospital className="text-teal-600 flex-shrink-0" />
                        <span className="truncate">{doctor.clinicAddress?.hospitalName || 'Health Center'}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <FaCalendarAlt className="text-teal-600 flex-shrink-0" />
                        <span>Days: {doctor.availableDays?.slice(0, 3).join(', ')}...</span>
                      </p>
                      <p className="text-slate-500 line-clamp-2 pt-2 text-xs leading-relaxed">
                        {doctor.about || 'Experienced clinical specialist committed to evidence-based healthcare and patient well-being.'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-6 pt-0">
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Consultation Fee</p>
                      <p className="text-xl font-extrabold text-slate-900">${doctor.consultationFee}</p>
                    </div>
                    <div className="flex gap-2">
                      <Link
                        to={`/doctors/${doctor._id}`}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 rounded-xl text-xs font-bold transition-all"
                      >
                        Profile
                      </Link>
                      <Link
                        to={`/book-appointment/${doctor._id}`}
                        className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-md shadow-teal-600/20"
                      >
                        Book Slot
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorListingPage;
