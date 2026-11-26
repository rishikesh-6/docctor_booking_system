import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';
import {
  FaCalendarDay,
  FaClock,
  FaUserMd,
  FaCheckCircle,
  FaExclamationTriangle,
  FaHospital,
} from 'react-icons/fa';

const AppointmentBookingPage = () => {
  const { doctorId } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [doctor, setDoctor] = useState(null);
  const [selectedDate, setSelectedDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [reason, setReason] = useState('Routine Checkup & Consultation');
  const [loadingDoctor, setLoadingDoctor] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(null);

  // Min date is today
  const minDate = new Date().toISOString().split('T')[0];

  useEffect(() => {
    API.get(`/doctors/${doctorId}`)
      .then((res) => {
        setDoctor(res.data.data);
        setLoadingDoctor(false);
      })
      .catch((err) => {
        console.error(err);
        setLoadingDoctor(false);
      });
  }, [doctorId]);

  useEffect(() => {
    if (doctorId && selectedDate) {
      fetchSlots();
    }
  }, [doctorId, selectedDate]);

  const fetchSlots = async () => {
    setLoadingSlots(true);
    setErrorMessage('');
    setSelectedSlot(null);
    try {
      const res = await API.get('/appointments/available-slots', {
        params: {
          doctorId,
          date: selectedDate,
        },
      });
      setSlots(res.data.slots || []);
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Error fetching available slots');
    } finally {
      setLoadingSlots(false);
    }
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    if (!selectedSlot) {
      return setErrorMessage('Please select an available time slot.');
    }

    setBookingLoading(true);
    setErrorMessage('');

    try {
      const res = await API.post('/appointments', {
        doctorId,
        appointmentDate: selectedDate,
        startTime: selectedSlot.startTime,
        reason,
      });

      setBookingSuccess(res.data.data);
    } catch (err) {
      // Slot collision or error caught by backend
      setErrorMessage(
        err.response?.data?.message ||
          'Failed to book appointment. This slot may have just been reserved by another patient. Please refresh and try another.'
      );
      // Refresh slots immediately to show new state
      fetchSlots();
    } finally {
      setBookingLoading(false);
    }
  };

  if (loadingDoctor) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  if (bookingSuccess) {
    return (
      <div className="min-h-screen bg-slate-50 py-16 flex items-center justify-center px-4">
        <div className="max-w-lg w-full bg-white rounded-3xl shadow-xl border border-slate-200 p-8 text-center animate-fadeIn">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4">
            <FaCheckCircle />
          </div>
          <h2 className="text-2xl font-black text-slate-900">Appointment Confirmed!</h2>
          <p className="text-sm text-slate-500 mt-1">
            Your appointment has been securely reserved in the hospital scheduling registry.
          </p>

          <div className="my-6 p-4 rounded-2xl bg-slate-50 border border-slate-100 text-left space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Doctor:</span>
              <span className="font-bold text-slate-800">{doctor?.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Specialty:</span>
              <span className="font-bold text-slate-800">{doctor?.specialization}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Scheduled Date:</span>
              <span className="font-bold text-slate-800">{bookingSuccess.appointmentDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Time Window:</span>
              <span className="font-bold text-slate-800">
                {bookingSuccess.startTime} - {bookingSuccess.endTime}
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2">
              <span className="text-slate-500">Consultation Fee:</span>
              <span className="font-bold text-teal-700">${bookingSuccess.fee}</span>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => navigate('/my-appointments')}
              className="flex-1 bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 rounded-xl text-xs transition-all"
            >
              View My Bookings
            </button>
            <button
              onClick={() => navigate('/doctors')}
              className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 rounded-xl text-xs transition-all"
            >
              Find More Doctors
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Doctor Summary banner */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm mb-8 flex flex-col sm:flex-row items-center gap-6">
          <img
            src={doctor?.profileImage}
            alt={doctor?.name}
            className="w-24 h-24 rounded-2xl object-cover border border-slate-200 shadow-sm"
          />
          <div className="flex-1 text-center sm:text-left">
            <span className="text-xs font-bold uppercase text-teal-600 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-100">
              {doctor?.specialization}
            </span>
            <h2 className="text-2xl font-bold text-slate-900 mt-1">{doctor?.name}</h2>
            <p className="text-xs text-slate-500">{doctor?.qualification} • Fee: ${doctor?.consultationFee}</p>
            <p className="text-xs text-slate-600 mt-1 flex items-center justify-center sm:justify-start gap-1.5">
              <FaHospital className="text-teal-600" />
              <span>{doctor?.clinicAddress?.hospitalName}</span>
            </p>
          </div>
        </div>

        {/* Error Notification */}
        {errorMessage && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-semibold flex items-center gap-2">
            <FaExclamationTriangle className="flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Booking Form Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xl space-y-6">
          <h3 className="text-xl font-bold text-slate-900 border-b border-slate-100 pb-3">
            Select Date & Available Time Slot
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Step 1: Date picker */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-2">
                1. Choose Appointment Date
              </label>
              <div className="relative">
                <FaCalendarDay className="absolute left-4 top-3.5 text-slate-400" />
                <input
                  type="date"
                  min={minDate}
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 rounded-xl border border-slate-200 focus:outline-none focus:border-teal-500 text-sm font-semibold text-slate-800"
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1.5">
                Doctor available days: {doctor?.availableDays?.join(', ')}
              </p>
            </div>

            {/* Reason for visit */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-2">
                2. Reason for Consultation
              </label>
              <input
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. Chest discomfort, skin check, follow up"
                className="w-full px-4 py-3 bg-slate-50 rounded-xl border border-slate-200 focus:outline-none focus:border-teal-500 text-sm"
              />
            </div>
          </div>

          {/* Step 2: Time Slots Generator */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <label className="block text-xs font-bold text-slate-700 uppercase">
                3. Available Slots on {selectedDate}
              </label>
              <span className="text-xs text-teal-600 font-semibold">
                {slots.filter((s) => s.isAvailable).length} slots available
              </span>
            </div>

            {loadingSlots ? (
              <div className="py-8 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600 mx-auto"></div>
                <p className="text-xs text-slate-400 mt-2">Checking real-time doctor schedule...</p>
              </div>
            ) : slots.length === 0 ? (
              <div className="p-6 bg-slate-50 rounded-2xl text-center border border-slate-200">
                <p className="text-sm text-slate-600 font-semibold">No appointment slots available on this date.</p>
                <p className="text-xs text-slate-400 mt-1">Please select another date when the doctor is practicing.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-64 overflow-y-auto p-1">
                {slots.map((slot, idx) => {
                  const isSelected = selectedSlot?.startTime === slot.startTime;
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={!slot.isAvailable}
                      onClick={() => setSelectedSlot(slot)}
                      className={`p-3 rounded-xl text-xs font-bold border transition-all flex flex-col items-center justify-center gap-1 ${
                        !slot.isAvailable
                          ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed line-through'
                          : isSelected
                          ? 'bg-teal-600 border-teal-600 text-white shadow-md shadow-teal-600/30 scale-105'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-teal-500 hover:bg-teal-50'
                      }`}
                    >
                      <div className="flex items-center gap-1">
                        <FaClock className="text-[10px]" />
                        <span>{slot.startTime}</span>
                      </div>
                      <span className="text-[9px] font-normal opacity-80">
                        {slot.status === 'Booked' ? 'Reserved' : slot.status === 'Blocked' ? 'Break' : 'Available'}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Action Button */}
          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <p className="text-xs text-slate-400 font-semibold uppercase">Total Payable</p>
              <p className="text-2xl font-black text-slate-900">${doctor?.consultationFee}</p>
            </div>

            <button
              type="button"
              disabled={bookingLoading || !selectedSlot}
              onClick={handleBooking}
              className={`w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-sm text-white transition-all shadow-lg ${
                bookingLoading || !selectedSlot
                  ? 'bg-slate-300 cursor-not-allowed shadow-none'
                  : 'bg-teal-600 hover:bg-teal-700 shadow-teal-600/30'
              }`}
            >
              {bookingLoading ? 'Reserving Slot...' : 'Confirm Appointment'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppointmentBookingPage;
