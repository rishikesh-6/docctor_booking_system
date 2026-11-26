import React, { useState, useEffect, useContext } from 'react';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';
import {
  FaCalendarCheck,
  FaClock,
  FaCheck,
  FaTimes,
  FaUser,
  FaNotesMedical,
  FaCog,
  FaDollarSign,
} from 'react-icons/fa';

const DoctorDashboard = () => {
  const { user } = useContext(AuthContext);
  const [appointments, setAppointments] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('appointments'); // appointments, schedule, profile
  const [filter, setFilter] = useState('All');
  const [actionNotes, setActionNotes] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  // Availability schedule states
  const [selectedDays, setSelectedDays] = useState([
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
  ]);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');
  const [slotDuration, setSlotDuration] = useState(30);
  const [consultationFee, setConsultationFee] = useState(80);
  const [scheduleSaved, setScheduleSaved] = useState('');

  useEffect(() => {
    fetchDoctorData();
  }, [filter]);

  const fetchDoctorData = async () => {
    setLoading(true);
    try {
      const [apptsRes, docRes] = await Promise.all([
        API.get('/appointments/my', { params: { status: filter } }),
        API.get('/doctors/profile/me'),
      ]);

      setAppointments(apptsRes.data.data || []);
      const doc = docRes.data.data;
      setProfile(doc);
      if (doc) {
        setSelectedDays(doc.availableDays || []);
        setStartTime(doc.workingHours?.start || '09:00');
        setEndTime(doc.workingHours?.end || '17:00');
        setSlotDuration(doc.appointmentDuration || 30);
        setConsultationFee(doc.consultationFee || 80);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      await API.put(`/appointments/${id}/status`, {
        status,
        notes: actionNotes,
      });
      setUpdatingId(null);
      setActionNotes('');
      fetchDoctorData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating appointment');
    }
  };

  const handleScheduleSave = async (e) => {
    e.preventDefault();
    try {
      await API.put(`/doctors/${profile._id}`, {
        availableDays: selectedDays,
        workingHours: { ...profile.workingHours, start: startTime, end: endTime },
        appointmentDuration: Number(slotDuration),
        consultationFee: Number(consultationFee),
      });
      setScheduleSaved('Schedule and consultation settings updated successfully!');
      setTimeout(() => setScheduleSaved(''), 4000);
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving settings');
    }
  };

  const toggleDay = (day) => {
    if (selectedDays.includes(day)) {
      setSelectedDays(selectedDays.filter((d) => d !== day));
    } else {
      setSelectedDays([...selectedDays, day]);
    }
  };

  const allWeekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const confirmedAppts = appointments.filter((a) => a.status === 'Confirmed');
  const completedAppts = appointments.filter((a) => a.status === 'Completed');
  const cancelledAppts = appointments.filter((a) => a.status === 'Cancelled');

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header Profile Bar */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-5">
            <img
              src={profile?.profileImage || user?.profileImage}
              alt=""
              className="w-20 h-20 rounded-2xl object-cover border-2 border-teal-500/20 shadow-md"
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black text-slate-900">{profile?.name || user?.name}</h1>
                <span className="bg-teal-100 text-teal-800 text-[10px] uppercase font-bold px-2 py-0.5 rounded-full">
                  Doctor Portal
                </span>
              </div>
              <p className="text-teal-600 font-bold text-xs mt-0.5">{profile?.specialization}</p>
              <p className="text-slate-500 text-xs">{profile?.clinicAddress?.hospitalName || 'Clinical Practice'}</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex bg-slate-100 p-1.5 rounded-2xl text-xs font-bold">
            <button
              onClick={() => setActiveTab('appointments')}
              className={`px-4 py-2.5 rounded-xl transition-all ${
                activeTab === 'appointments'
                  ? 'bg-white text-teal-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Patient Appointments
            </button>
            <button
              onClick={() => setActiveTab('schedule')}
              className={`px-4 py-2.5 rounded-xl transition-all ${
                activeTab === 'schedule'
                  ? 'bg-white text-teal-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Availability & Fees
            </button>
          </div>
        </div>

        {/* Doctor Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
            <p className="text-[10px] font-bold text-slate-400 uppercase">Total Consultations</p>
            <p className="text-3xl font-black text-slate-900 mt-1">{appointments.length}</p>
          </div>
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
            <p className="text-[10px] font-bold text-slate-400 uppercase">Upcoming Patients</p>
            <p className="text-3xl font-black text-blue-600 mt-1">{confirmedAppts.length}</p>
          </div>
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
            <p className="text-[10px] font-bold text-slate-400 uppercase">Completed</p>
            <p className="text-3xl font-black text-emerald-600 mt-1">{completedAppts.length}</p>
          </div>
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
            <p className="text-[10px] font-bold text-slate-400 uppercase">Fee Rate</p>
            <p className="text-3xl font-black text-teal-700 mt-1">${consultationFee}</p>
          </div>
        </div>

        {activeTab === 'appointments' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex justify-between items-center border-b border-slate-100 pb-4">
              <h2 className="text-lg font-bold text-slate-900">Manage Patient Bookings</h2>
              <div className="flex gap-2 text-xs font-semibold">
                {['All', 'Confirmed', 'Completed', 'Cancelled'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setFilter(st)}
                    className={`px-3 py-1 rounded-lg ${
                      filter === st ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="py-12 flex justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
              </div>
            ) : appointments.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs">
                No patient appointments found under this filter.
              </div>
            ) : (
              <div className="space-y-4">
                {appointments.map((appt) => (
                  <div
                    key={appt._id}
                    className="p-5 rounded-2xl border border-slate-200 bg-slate-50/60 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs"
                  >
                    {/* Patient info */}
                    <div className="flex items-center gap-4">
                      <img
                        src={appt.patientId?.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100'}
                        alt=""
                        className="w-12 h-12 rounded-full object-cover"
                      />
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm">{appt.patientId?.name}</h4>
                        <p className="text-slate-500">{appt.patientId?.email} • {appt.patientId?.phone}</p>
                        <p className="text-slate-700 mt-1 italic">Reason: "{appt.reason}"</p>
                      </div>
                    </div>

                    {/* Booking details */}
                    <div>
                      <p className="font-bold text-slate-800">Date: {appt.appointmentDate}</p>
                      <p className="text-slate-600">Time: {appt.startTime} - {appt.endTime}</p>
                      <span
                        className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          appt.status === 'Confirmed'
                            ? 'bg-blue-100 text-blue-700'
                            : appt.status === 'Completed'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {appt.status}
                      </span>
                    </div>

                    {/* Status update actions */}
                    {appt.status === 'Confirmed' && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleStatusUpdate(appt._id, 'Completed')}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-xl font-bold flex items-center gap-1 shadow-sm"
                        >
                          <FaCheck /> Mark Completed
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(appt._id, 'Cancelled')}
                          className="bg-rose-50 hover:bg-rose-100 text-rose-700 px-3 py-1.5 rounded-xl font-bold flex items-center gap-1"
                        >
                          <FaTimes /> Reject / Cancel
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Schedule & Availability Management */}
        {activeTab === 'schedule' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
              Configure Available Days & Working Hours
            </h2>

            {scheduleSaved && (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                {scheduleSaved}
              </div>
            )}

            <form onSubmit={handleScheduleSave} className="space-y-6">
              {/* Weekday selection */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-2">
                  Select Practicing Days of the Week
                </label>
                <div className="flex flex-wrap gap-2">
                  {allWeekdays.map((day) => {
                    const isSelected = selectedDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleDay(day)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                          isSelected
                            ? 'bg-teal-600 text-white shadow-sm'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Working Hours */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Shift Start Time</label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Shift End Time</label>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Slot Duration (Mins)</label>
                  <select
                    value={slotDuration}
                    onChange={(e) => setSlotDuration(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  >
                    <option value={15}>15 Minutes</option>
                    <option value={30}>30 Minutes</option>
                    <option value={45}>45 Minutes</option>
                    <option value={60}>60 Minutes</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Consultation Fee ($)</label>
                  <input
                    type="number"
                    value={consultationFee}
                    onChange={(e) => setConsultationFee(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="bg-teal-600 hover:bg-teal-700 text-white font-bold px-6 py-3 rounded-xl text-xs shadow-md shadow-teal-600/30 transition-all"
              >
                Save Availability Changes
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorDashboard;
