import React, { useState, useEffect } from 'react';
import API from '../services/api';
import {
  FaUsers,
  FaUserMd,
  FaCalendarCheck,
  FaDollarSign,
  FaCheckCircle,
  FaBan,
  FaTrash,
  FaClock,
  FaShieldAlt,
} from 'react-icons/fa';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [users, setUsers] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [activeTab, setActiveTab] = useState('overview'); // overview, doctors, users, appointments
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [statsRes, docsRes, usersRes, apptsRes] = await Promise.all([
        API.get('/admin/dashboard'),
        API.get('/admin/doctors'),
        API.get('/admin/users'),
        API.get('/admin/appointments'),
      ]);

      setStats(statsRes.data.data);
      setDoctors(docsRes.data.data);
      setUsers(usersRes.data.data);
      setAppointments(apptsRes.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleVerification = async (doctorId, currentStatus) => {
    const newStatus = currentStatus === 'verified' ? 'pending' : 'verified';
    try {
      await API.put(`/admin/doctors/${doctorId}/verify`, {
        verificationStatus: newStatus,
        isActive: newStatus === 'verified',
      });
      setMessage(`Doctor verification status updated to ${newStatus}`);
      fetchAdminData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating doctor');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user and all linked records?')) return;
    try {
      await API.delete(`/admin/users/${userId}`);
      setMessage('User removed from system.');
      fetchAdminData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting user');
    }
  };

  const chartData = [
    { name: 'Pending', count: stats?.pendingAppointments || 0, fill: '#f59e0b' },
    { name: 'Confirmed', count: stats?.confirmedAppointments || 0, fill: '#3b82f6' },
    { name: 'Completed', count: stats?.completedAppointments || 0, fill: '#10b981' },
    { name: 'Cancelled', count: stats?.cancelledAppointments || 0, fill: '#ef4444' },
  ];

  const roleDistribution = [
    { name: 'Patients', value: stats?.totalPatients || 0, color: '#0d9488' },
    { name: 'Doctors', value: stats?.totalDoctors || 0, color: '#3b82f6' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Title and Top Navigation */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-3xl font-extrabold text-slate-900">Admin Control Center</h1>
              <span className="bg-rose-100 text-rose-800 text-[10px] uppercase font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                <FaShieldAlt /> System Root
              </span>
            </div>
            <p className="text-slate-500 text-xs mt-1">
              Live medical registry administration, verification audits, and booking metrics.
            </p>
          </div>

          <div className="flex bg-white p-1 rounded-2xl border border-slate-200 shadow-sm text-xs font-bold">
            {['overview', 'doctors', 'users', 'appointments'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-xl capitalize transition-all ${
                  activeTab === tab
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {message && (
          <div className="p-4 rounded-2xl bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold flex justify-between items-center">
            <span>{message}</span>
            <button onClick={() => setMessage('')} className="text-slate-400 font-normal">
              Dismiss
            </button>
          </div>
        )}

        {/* Global Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                <div className="flex justify-between items-center text-slate-400 mb-2">
                  <span className="text-xs font-bold uppercase">Registered Patients</span>
                  <FaUsers className="text-teal-600 text-lg" />
                </div>
                <p className="text-3xl font-black text-slate-900">{stats?.totalPatients || 0}</p>
              </div>

              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                <div className="flex justify-between items-center text-slate-400 mb-2">
                  <span className="text-xs font-bold uppercase">Total Doctors</span>
                  <FaUserMd className="text-blue-600 text-lg" />
                </div>
                <p className="text-3xl font-black text-slate-900">{stats?.totalDoctors || 0}</p>
                <p className="text-[10px] text-emerald-600 font-bold mt-1">
                  {stats?.verifiedDoctors || 0} Verified Active
                </p>
              </div>

              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                <div className="flex justify-between items-center text-slate-400 mb-2">
                  <span className="text-xs font-bold uppercase">Appointments</span>
                  <FaCalendarCheck className="text-indigo-600 text-lg" />
                </div>
                <p className="text-3xl font-black text-slate-900">{stats?.totalAppointments || 0}</p>
                <p className="text-[10px] text-blue-600 font-bold mt-1">
                  {stats?.confirmedAppointments || 0} Scheduled
                </p>
              </div>

              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                <div className="flex justify-between items-center text-slate-400 mb-2">
                  <span className="text-xs font-bold uppercase">Clinical Revenue</span>
                  <FaDollarSign className="text-emerald-600 text-lg" />
                </div>
                <p className="text-3xl font-black text-emerald-600">${stats?.totalRevenue || 0}</p>
                <p className="text-[10px] text-slate-400 font-bold mt-1">From Completed Consultations</p>
              </div>
            </div>

            {/* Visual Analytics Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm">
                <h3 className="text-base font-bold text-slate-900 mb-4">
                  Appointments by Booking Status
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                      <YAxis stroke="#94a3b8" fontSize={11} />
                      <Tooltip />
                      <Bar dataKey="count" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="lg:col-span-4 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
                <h3 className="text-base font-bold text-slate-900 mb-4">System User Ratio</h3>
                <div className="h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={roleDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={75}
                        dataKey="value"
                      >
                        {roleDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex justify-around text-xs font-bold pt-4 border-t border-slate-100">
                  <span className="text-teal-600">● Patients ({stats?.totalPatients || 0})</span>
                  <span className="text-blue-600">● Doctors ({stats?.totalDoctors || 0})</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Doctors Management Tab */}
        {activeTab === 'doctors' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Registered Medical Doctors ({doctors.length})</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 uppercase font-bold tracking-wider">
                    <th className="pb-3">Doctor</th>
                    <th className="pb-3">Specialization</th>
                    <th className="pb-3">Experience</th>
                    <th className="pb-3">Fee</th>
                    <th className="pb-3">Verification</th>
                    <th className="pb-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {doctors.map((doc) => (
                    <tr key={doc._id} className="hover:bg-slate-50">
                      <td className="py-3 font-bold text-slate-800 flex items-center gap-2">
                        <img src={doc.profileImage} alt="" className="w-8 h-8 rounded-full object-cover" />
                        <div>
                          <p>{doc.name}</p>
                          <p className="text-[10px] text-slate-400 font-normal">{doc.email}</p>
                        </div>
                      </td>
                      <td className="py-3 text-slate-600">{doc.specialization}</td>
                      <td className="py-3 text-slate-600">{doc.experience} Years</td>
                      <td className="py-3 font-bold text-slate-800">${doc.consultationFee}</td>
                      <td className="py-3">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            doc.verificationStatus === 'verified'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {doc.verificationStatus}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          onClick={() => handleToggleVerification(doc._id, doc.verificationStatus)}
                          className={`px-3 py-1.5 rounded-xl font-bold text-[10px] transition-all ${
                            doc.verificationStatus === 'verified'
                              ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                              : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm'
                          }`}
                        >
                          {doc.verificationStatus === 'verified' ? 'Deactivate' : 'Verify'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Users Management Tab */}
        {activeTab === 'users' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900">All Registered Users ({users.length})</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 uppercase font-bold tracking-wider">
                    <th className="pb-3">User</th>
                    <th className="pb-3">Role</th>
                    <th className="pb-3">Phone</th>
                    <th className="pb-3">Joined Date</th>
                    <th className="pb-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => (
                    <tr key={u._id} className="hover:bg-slate-50">
                      <td className="py-3 font-bold text-slate-800 flex items-center gap-2">
                        <img src={u.profileImage} alt="" className="w-8 h-8 rounded-full object-cover" />
                        <div>
                          <p>{u.name}</p>
                          <p className="text-[10px] text-slate-400 font-normal">{u.email}</p>
                        </div>
                      </td>
                      <td className="py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                            u.role === 'admin'
                              ? 'bg-purple-100 text-purple-700'
                              : u.role === 'doctor'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 text-slate-600">{u.phone || 'N/A'}</td>
                      <td className="py-3 text-slate-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td className="py-3 text-right">
                        {u.role !== 'admin' && (
                          <button
                            onClick={() => handleDeleteUser(u._id)}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Delete User"
                          >
                            <FaTrash />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Appointments Management Tab */}
        {activeTab === 'appointments' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900">System Appointments ({appointments.length})</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 uppercase font-bold tracking-wider">
                    <th className="pb-3">Patient</th>
                    <th className="pb-3">Doctor</th>
                    <th className="pb-3">Schedule</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Fee</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {appointments.map((a) => (
                    <tr key={a._id} className="hover:bg-slate-50">
                      <td className="py-3 font-bold text-slate-800">{a.patientId?.name || 'Patient'}</td>
                      <td className="py-3 text-slate-700">Dr. {a.doctorId?.name} ({a.doctorId?.specialization})</td>
                      <td className="py-3 text-slate-600">
                        {a.appointmentDate} • {a.startTime}
                      </td>
                      <td className="py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            a.status === 'Confirmed'
                              ? 'bg-blue-100 text-blue-700'
                              : a.status === 'Completed'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {a.status}
                        </span>
                      </td>
                      <td className="py-3 font-bold text-right text-slate-900">${a.fee}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
