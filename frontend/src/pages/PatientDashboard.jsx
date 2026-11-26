import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';
import {
  FaCalendarCheck,
  FaCheckCircle,
  FaClock,
  FaTimesCircle,
  FaUserMd,
  FaCalendarAlt,
  FaArrowRight,
} from 'react-icons/fa';

const PatientDashboard = () => {
  const { user } = useContext(AuthContext);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/appointments/my')
      .then((res) => {
        setAppointments(res.data.data || []);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const total = appointments.length;
  const upcoming = appointments.filter((a) => a.status === 'Confirmed');
  const completed = appointments.filter((a) => a.status === 'Completed');
  const cancelled = appointments.filter((a) => a.status === 'Cancelled');

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-teal-700 to-emerald-600 rounded-3xl p-8 text-white shadow-xl flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="space-y-2 text-center md:text-left">
            <span className="text-teal-200 text-xs uppercase font-bold tracking-wider">Patient Portal</span>
            <h1 className="text-3xl font-extrabold">Welcome back, {user?.name}!</h1>
            <p className="text-teal-100 text-sm max-w-xl">
              Track your healthcare journey, manage upcoming specialist consultations, and view clinical history.
            </p>
          </div>
          <Link
            to="/doctors"
            className="bg-white text-teal-800 hover:bg-teal-50 px-6 py-3 rounded-2xl font-bold text-sm shadow-md transition-all flex items-center gap-2"
          >
            <span>Book New Appointment</span>
            <FaArrowRight className="text-xs" />
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-bold uppercase">Total Bookings</span>
              <FaCalendarCheck className="text-teal-600" />
            </div>
            <p className="text-3xl font-extrabold text-slate-900">{total}</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-bold uppercase">Upcoming</span>
              <FaClock className="text-blue-600" />
            </div>
            <p className="text-3xl font-extrabold text-blue-600">{upcoming.length}</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-bold uppercase">Completed</span>
              <FaCheckCircle className="text-emerald-600" />
            </div>
            <p className="text-3xl font-extrabold text-emerald-600">{completed.length}</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-bold uppercase">Cancelled</span>
              <FaTimesCircle className="text-rose-500" />
            </div>
            <p className="text-3xl font-extrabold text-rose-500">{cancelled.length}</p>
          </div>
        </div>

        {/* Recent Bookings Table */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-slate-900">Recent Appointments</h2>
            <Link to="/my-appointments" className="text-xs font-bold text-teal-600 hover:underline">
              View All Bookings
            </Link>
          </div>

          {loading ? (
            <div className="py-12 flex justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
            </div>
          ) : appointments.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <FaCalendarAlt className="text-4xl mx-auto mb-3 text-slate-300" />
              <p className="font-semibold text-slate-600">No appointments recorded yet.</p>
              <Link to="/doctors" className="inline-block mt-3 text-teal-600 text-xs font-bold hover:underline">
                Find and schedule your first doctor visit &rarr;
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 uppercase font-bold tracking-wider">
                    <th className="pb-3">Doctor</th>
                    <th className="pb-3">Specialty</th>
                    <th className="pb-3">Date & Time</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Fee</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {appointments.slice(0, 5).map((appt) => (
                    <tr key={appt._id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3.5 font-bold text-slate-800 flex items-center gap-2">
                        <img
                          src={appt.doctorId?.profileImage}
                          alt=""
                          className="w-7 h-7 rounded-full object-cover"
                        />
                        <span>{appt.doctorId?.name}</span>
                      </td>
                      <td className="py-3.5 text-slate-600">{appt.doctorId?.specialization}</td>
                      <td className="py-3.5 text-slate-600">
                        {appt.appointmentDate} at {appt.startTime}
                      </td>
                      <td className="py-3.5">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            appt.status === 'Confirmed'
                              ? 'bg-blue-50 text-blue-700'
                              : appt.status === 'Completed'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {appt.status}
                        </span>
                      </td>
                      <td className="py-3.5 font-bold text-right text-slate-800">${appt.fee}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;
