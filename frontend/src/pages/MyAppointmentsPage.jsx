import React, { useState, useEffect } from 'react';
import API from '../services/api';
import {
  FaCalendarAlt,
  FaClock,
  FaHospital,
  FaBan,
  FaCheckCircle,
  FaExclamationCircle,
  FaCommentMedical,
  FaStar,
} from 'react-icons/fa';

const MyAppointmentsPage = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [cancellingId, setCancellingId] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [reviewModalAppt, setReviewModalAppt] = useState(null);
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchAppointments();
  }, [filter]);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const res = await API.get('/appointments/my', {
        params: { status: filter },
      });
      setAppointments(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelSubmit = async (id) => {
    try {
      await API.put(`/appointments/${id}/cancel`, {
        cancellationReason: cancelReason || 'Patient requested cancellation',
      });
      setCancellingId(null);
      setCancelReason('');
      setMessage('Appointment successfully cancelled.');
      fetchAppointments();
    } catch (err) {
      alert(err.response?.data?.message || 'Error cancelling appointment');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewSubmitting(true);
    try {
      await API.post('/reviews', {
        doctorId: reviewModalAppt.doctorId._id,
        appointmentId: reviewModalAppt._id,
        rating,
        comment: reviewComment,
      });
      setReviewModalAppt(null);
      setReviewComment('');
      setMessage('Thank you! Your verified review has been submitted.');
    } catch (err) {
      alert(err.response?.data?.message || 'Error submitting review');
    } finally {
      setReviewSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">My Medical Appointments</h1>
            <p className="text-slate-500 text-sm mt-1">Review your scheduled consultations, history, and status.</p>
          </div>

          {/* Filter Pills */}
          <div className="flex bg-white p-1 rounded-2xl border border-slate-200 shadow-sm text-xs font-bold">
            {['All', 'Confirmed', 'Completed', 'Cancelled'].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded-xl transition-all ${
                  filter === status
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {message && (
          <div className="p-4 rounded-2xl bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold flex justify-between items-center">
            <span>{message}</span>
            <button onClick={() => setMessage('')} className="text-slate-400 hover:text-slate-600 font-normal">
              Dismiss
            </button>
          </div>
        )}

        {loading ? (
          <div className="py-20 flex justify-center">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-teal-600"></div>
          </div>
        ) : appointments.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
            <FaCalendarAlt className="text-4xl text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-800">No Appointments Under "{filter}"</h3>
            <p className="text-xs text-slate-400 mt-1">Select another filter or book a new appointment.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {appointments.map((appt) => (
              <div
                key={appt._id}
                className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
              >
                {/* Doctor details */}
                <div className="flex items-center gap-5">
                  <img
                    src={appt.doctorId?.profileImage}
                    alt=""
                    className="w-16 h-16 rounded-2xl object-cover border border-slate-100 shadow-sm"
                  />
                  <div>
                    <span className="text-[10px] font-bold text-teal-600 uppercase bg-teal-50 px-2 py-0.5 rounded-full border border-teal-100">
                      {appt.doctorId?.specialization}
                    </span>
                    <h3 className="text-lg font-bold text-slate-900 mt-1">{appt.doctorId?.name}</h3>
                    <p className="text-xs text-slate-500">{appt.doctorId?.qualification}</p>
                    <p className="text-xs text-slate-600 mt-1 flex items-center gap-1.5">
                      <FaHospital className="text-teal-600" />
                      <span>{appt.doctorId?.clinicAddress?.hospitalName || 'Clinic Center'}</span>
                    </p>
                  </div>
                </div>

                {/* Timing & Status */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 text-xs">
                  <div className="space-y-1">
                    <p className="text-slate-400 uppercase font-bold text-[10px]">Date & Time</p>
                    <p className="font-extrabold text-slate-800 flex items-center gap-1.5 text-sm">
                      <FaCalendarAlt className="text-teal-600" />
                      {appt.appointmentDate}
                    </p>
                    <p className="text-slate-600 font-semibold flex items-center gap-1.5">
                      <FaClock className="text-slate-400" />
                      {appt.startTime} - {appt.endTime}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-slate-400 uppercase font-bold text-[10px]">Booking Status</p>
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                        appt.status === 'Confirmed'
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : appt.status === 'Completed'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {appt.status}
                    </span>
                    <p className="text-[10px] text-slate-400">Fee: ${appt.fee} ({appt.paymentStatus})</p>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2 pt-2 sm:pt-0">
                    {appt.status === 'Confirmed' && (
                      <button
                        onClick={() => setCancellingId(appt._id)}
                        className="bg-rose-50 hover:bg-rose-100 text-rose-700 px-4 py-2 rounded-xl font-bold transition-all flex items-center gap-1.5"
                      >
                        <FaBan className="text-xs" /> Cancel
                      </button>
                    )}

                    {appt.status === 'Completed' && (
                      <button
                        onClick={() => setReviewModalAppt(appt)}
                        className="bg-teal-50 hover:bg-teal-100 text-teal-700 px-4 py-2 rounded-xl font-bold transition-all flex items-center gap-1.5"
                      >
                        <FaStar className="text-xs text-amber-500" /> Write Review
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Cancellation Reason Modal */}
        {cancellingId && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-100 space-y-4">
              <h3 className="text-lg font-bold text-slate-900">Cancel Appointment</h3>
              <p className="text-xs text-slate-500">
                Are you sure you want to cancel this booking? This slot will immediately be made available to other patients.
              </p>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Reason for Cancellation</label>
                <textarea
                  rows="3"
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="e.g. Rescheduled work, recovered, emergency"
                  className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-teal-500"
                ></textarea>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCancellingId(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Keep Appointment
                </button>
                <button
                  type="button"
                  onClick={() => handleCancelSubmit(cancellingId)}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-600/20"
                >
                  Confirm Cancellation
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Review Submission Modal */}
        {reviewModalAppt && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-100 space-y-4">
              <h3 className="text-lg font-bold text-slate-900">Leave Doctor Review</h3>
              <p className="text-xs text-slate-500">
                Share your experience with Dr. {reviewModalAppt.doctorId?.name}.
              </p>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Rating</label>
                <div className="flex gap-2 text-2xl text-amber-400">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="focus:outline-none hover:scale-110 transition-transform"
                    >
                      <FaStar className={star <= rating ? 'text-amber-400' : 'text-slate-200'} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Your Feedback</label>
                <textarea
                  rows="4"
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Describe doctor consultation, punctuality, and staff demeanor..."
                  className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-teal-500"
                ></textarea>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setReviewModalAppt(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={reviewSubmitting || !reviewComment}
                  onClick={handleReviewSubmit}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white shadow-md shadow-teal-600/20"
                >
                  {reviewSubmitting ? 'Posting...' : 'Post Review'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyAppointmentsPage;
