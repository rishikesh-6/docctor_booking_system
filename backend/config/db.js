const mongoose = require('mongoose');
const path = require('path');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const Review = require('../models/Review');
const Notification = require('../models/Notification');

let mongod = null;

const seedInitialDataIfEmpty = async () => {
  const count = await User.countDocuments();
  if (count > 0) return;

  console.log('Database is empty. Populating with seed records...');
  // 1. Admin
  await User.create({
    name: 'Dr. Sarah Connor (Admin)',
    email: 'admin@doccare.com',
    phone: '+1-555-0100',
    password: 'adminpassword123',
    role: 'admin',
    gender: 'female',
    profileImage: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=250',
  });

  // 2. Patients
  const patient1 = await User.create({
    name: 'John Miller',
    email: 'patient@doccare.com',
    phone: '+1-555-0201',
    password: 'patientpassword123',
    role: 'patient',
    gender: 'male',
    dateOfBirth: new Date('1992-05-14'),
    profileImage: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=250',
  });

  // 3. Doctors
  const doctorUsersData = [
    {
      name: 'Dr. Robert Chen',
      email: 'doctor@doccare.com',
      phone: '+1-555-0301',
      password: 'doctorpassword123',
      role: 'doctor',
      gender: 'male',
      profileImage: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400',
      docInfo: {
        specialization: 'Cardiology',
        qualification: 'MD, FACC - Harvard Medical School',
        experience: 12,
        consultationFee: 120,
        about: 'Board-certified cardiologist specializing in preventive cardiology, heart rhythm disorders, and echocardiography.',
        clinicAddress: {
          hospitalName: 'Metropolitan Heart & Vascular Institute',
          street: '450 Wellness Blvd, Suite 300',
          city: 'New York',
          state: 'NY',
          zipCode: '10001',
        },
        availableDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        workingHours: { start: '09:00', end: '16:00', breakStart: '12:30', breakEnd: '13:30' },
        appointmentDuration: 30,
        averageRating: 4.9,
        totalReviews: 24,
      },
    },
    {
      name: 'Dr. Elena Rostova',
      email: 'elena@doccare.com',
      phone: '+1-555-0302',
      password: 'doctorpassword123',
      role: 'doctor',
      gender: 'female',
      profileImage: 'https://images.unsplash.com/photo-1594824813633-460b377b7f64?auto=format&fit=crop&q=80&w=400',
      docInfo: {
        specialization: 'Dermatology',
        qualification: 'MBBS, MD - Stanford University',
        experience: 9,
        consultationFee: 95,
        about: 'Dedicated dermatologist providing advanced clinical solutions for acne, psoriasis, and cosmetic dermatology.',
        clinicAddress: {
          hospitalName: 'ClearSkin Aesthetics & Medical Clinic',
          street: '880 Ocean Drive',
          city: 'Miami',
          state: 'FL',
          zipCode: '33139',
        },
        availableDays: ['Monday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        workingHours: { start: '10:00', end: '18:00', breakStart: '13:00', breakEnd: '14:00' },
        appointmentDuration: 30,
        averageRating: 4.8,
        totalReviews: 19,
      },
    },
    {
      name: 'Dr. Marcus Vance',
      email: 'marcus@doccare.com',
      phone: '+1-555-0303',
      password: 'doctorpassword123',
      role: 'doctor',
      gender: 'male',
      profileImage: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=400',
      docInfo: {
        specialization: 'Neurology',
        qualification: 'MD, PhD - Johns Hopkins University',
        experience: 15,
        consultationFee: 150,
        about: 'Renowned neurologist with deep expertise in migraine therapy, stroke rehabilitation, and spine disorders.',
        clinicAddress: {
          hospitalName: 'Johns Hopkins Outpatient Center',
          street: '601 N Caroline St',
          city: 'Baltimore',
          state: 'MD',
          zipCode: '21287',
        },
        availableDays: ['Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        workingHours: { start: '08:30', end: '15:30', breakStart: '12:00', breakEnd: '13:00' },
        appointmentDuration: 45,
        averageRating: 5.0,
        totalReviews: 32,
      },
    },
    {
      name: 'Dr. Priya Patel',
      email: 'priya@doccare.com',
      phone: '+1-555-0304',
      password: 'doctorpassword123',
      role: 'doctor',
      gender: 'female',
      profileImage: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400',
      docInfo: {
        specialization: 'Pediatrics',
        qualification: 'MD (Pediatrics) - Columbia University',
        experience: 8,
        consultationFee: 80,
        about: 'Gentle, compassionate pediatrician focused on child wellness, neonatal development, and urgent pediatric care.',
        clinicAddress: {
          hospitalName: 'Sunny Smiles Children Clinic',
          street: '12 Blossom Way',
          city: 'Austin',
          state: 'TX',
          zipCode: '78701',
        },
        availableDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Saturday'],
        workingHours: { start: '09:00', end: '17:00', breakStart: '13:00', breakEnd: '14:00' },
        appointmentDuration: 30,
        averageRating: 4.9,
        totalReviews: 28,
      },
    },
    {
      name: 'Dr. Jonathan Blake',
      email: 'jonathan@doccare.com',
      phone: '+1-555-0305',
      password: 'doctorpassword123',
      role: 'doctor',
      gender: 'male',
      profileImage: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=400',
      docInfo: {
        specialization: 'Orthopedics',
        qualification: 'MS (Ortho), Fellowship in Sports Medicine',
        experience: 11,
        consultationFee: 110,
        about: 'Orthopedic specialist in joint preservation, arthroscopy, and minimally invasive knee reconstruction.',
        clinicAddress: {
          hospitalName: 'Apex Orthopedic & Sports Medicine',
          street: '202 Athletic Ave',
          city: 'Denver',
          state: 'CO',
          zipCode: '80202',
        },
        availableDays: ['Monday', 'Tuesday', 'Thursday', 'Friday'],
        workingHours: { start: '09:00', end: '17:00', breakStart: '12:30', breakEnd: '13:30' },
        appointmentDuration: 30,
        averageRating: 4.7,
        totalReviews: 15,
      },
    },
  ];

  const createdDocs = [];
  for (const d of doctorUsersData) {
    const u = await User.create({
      name: d.name,
      email: d.email,
      phone: d.phone,
      password: d.password,
      role: 'doctor',
      gender: d.gender,
      profileImage: d.profileImage,
    });
    const doc = await Doctor.create({
      userId: u._id,
      name: d.name,
      email: d.email,
      profileImage: d.profileImage,
      ...d.docInfo,
    });
    createdDocs.push(doc);
  }

  // Sample upcoming and completed appointments
  const today = new Date();
  const pad = (n) => n.toString().padStart(2, '0');
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = `${tomorrow.getFullYear()}-${pad(tomorrow.getMonth() + 1)}-${pad(tomorrow.getDate())}`;

  await Appointment.create({
    patientId: patient1._id,
    doctorId: createdDocs[0]._id,
    appointmentDate: tomorrowStr,
    startTime: '10:00',
    endTime: '10:30',
    reason: 'Routine ECG and blood pressure review',
    status: 'Confirmed',
    paymentStatus: 'Pending',
    fee: createdDocs[0].consultationFee,
  });

  console.log('Initial sample records ready for live app use!');
};

const connectDB = async () => {
  try {
    let mongoUri = process.env.MONGODB_URI;

    try {
      await mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 2000,
      });
      console.log('MongoDB connected successfully to local/remote instance:', mongoUri);
      await seedInitialDataIfEmpty();
      return;
    } catch (err) {
      console.warn('Could not connect to configured MONGODB_URI. Falling back to MongoDB Memory Server...');
      
      // Point download path to local project folder if needed
      process.env.MONGOMS_DOWNLOAD_DIR = path.resolve(__dirname, '..', '.mongodb-binaries');

      const { MongoMemoryServer } = require('mongodb-memory-server');
      mongod = await MongoMemoryServer.create({
        instance: {
          dbName: 'doctor_booking',
        },
      });
      mongoUri = mongod.getUri();
      await mongoose.connect(mongoUri);
      console.log('MongoDB connected to In-Memory instance:', mongoUri);
      await seedInitialDataIfEmpty();
    }
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    // Non-fatal exit to prevent crash if network is blocked
  }
};

module.exports = connectDB;
