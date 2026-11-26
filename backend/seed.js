const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const User = require('./models/User');
const Doctor = require('./models/Doctor');
const Appointment = require('./models/Appointment');
const Review = require('./models/Review');
const Notification = require('./models/Notification');

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    console.log('Clearing existing collections...');
    await User.deleteMany({});
    await Doctor.deleteMany({});
    await Appointment.deleteMany({});
    await Review.deleteMany({});
    await Notification.deleteMany({});

    console.log('Creating Admin account...');
    const adminUser = await User.create({
      name: 'Dr. Sarah Connor (Admin)',
      email: 'admin@doccare.com',
      phone: '+1-555-0100',
      password: 'adminpassword123',
      role: 'admin',
      gender: 'female',
      profileImage: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=250',
    });

    console.log('Creating Patient accounts...');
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

    const patient2 = await User.create({
      name: 'Emma Watson',
      email: 'emma@doccare.com',
      phone: '+1-555-0202',
      password: 'patientpassword123',
      role: 'patient',
      gender: 'female',
      dateOfBirth: new Date('1995-09-21'),
      profileImage: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=250',
    });

    console.log('Creating Doctor user accounts & doctor profiles...');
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
          about: 'Board-certified cardiologist specializing in preventive cardiology, heart rhythm disorders, and echocardiography with over a decade of clinical excellence.',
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
          about: 'Dedicated dermatologist providing advanced clinical solutions for acne, psoriasis, skin cancer screenings, and cutting-edge cosmetic dermatology.',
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
          about: 'Renowned neurologist with deep expertise in migraine therapy, neuro-degenerative management, stroke rehabilitation, and spine disorders.',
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
          about: 'Gentle, compassionate pediatrician focused on child wellness, neonatal development, immunization milestones, and pediatric urgent care.',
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
          about: 'Orthopedic specialist in joint preservation, arthroscopy, sports trauma, and minimally invasive knee and shoulder reconstruction.',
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

    const createdDoctors = [];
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

      createdDoctors.push(doc);
    }

    console.log('Creating sample appointments...');
    const today = new Date();
    const pad = (n) => n.toString().padStart(2, '0');
    const todayStr = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = `${tomorrow.getFullYear()}-${pad(tomorrow.getMonth() + 1)}-${pad(tomorrow.getDate())}`;

    // Confirmed appointment
    const appt1 = await Appointment.create({
      patientId: patient1._id,
      doctorId: createdDoctors[0]._id,
      appointmentDate: tomorrowStr,
      startTime: '10:00',
      endTime: '10:30',
      reason: 'Routine ECG and blood pressure review',
      status: 'Confirmed',
      paymentStatus: 'Pending',
      fee: createdDoctors[0].consultationFee,
    });

    // Completed appointment
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 3);
    const yesterdayStr = `${yesterday.getFullYear()}-${pad(yesterday.getMonth() + 1)}-${pad(yesterday.getDate())}`;

    const appt2 = await Appointment.create({
      patientId: patient1._id,
      doctorId: createdDoctors[1]._id,
      appointmentDate: yesterdayStr,
      startTime: '11:00',
      endTime: '11:30',
      reason: 'Skin rash inspection and allergy patch testing',
      status: 'Completed',
      paymentStatus: 'Paid',
      fee: createdDoctors[1].consultationFee,
      notes: 'Prescribed hydrocortisone and hypoallergenic moisturizer. Follow-up in 4 weeks.',
    });

    // Reviews
    await Review.create({
      patientId: patient1._id,
      doctorId: createdDoctors[1]._id,
      appointmentId: appt2._id,
      rating: 5,
      comment: 'Dr. Elena was extremely attentive, explained my condition thoroughly, and the prescribed cream resolved my symptoms within days!',
    });

    // Notification
    await Notification.create({
      userId: patient1._id,
      title: 'Upcoming Appointment Reminder',
      message: `You have an appointment scheduled with Dr. ${createdDoctors[0].name} tomorrow at 10:00 AM.`,
      type: 'appointment_confirmed',
      relatedAppointmentId: appt1._id,
    });

    console.log('Database successfully seeded with realistic healthcare records!');
    console.log(`
      Credentials to test:
      Admin:   admin@doccare.com    / adminpassword123
      Doctor:  doctor@doccare.com   / doctorpassword123
      Patient: patient@doccare.com  / patientpassword123
    `);
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedData();
