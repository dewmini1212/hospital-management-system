import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting Hospital Management Database Seeding...');

  // Clean existing data
  await prisma.inventoryUsage.deleteMany({});
  await prisma.inventoryItem.deleteMany({});
  await prisma.invoiceItem.deleteMany({});
  await prisma.invoice.deleteMany({});
  await prisma.appointment.deleteMany({});
  await prisma.patient.deleteMany({});
  await prisma.staff.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.department.deleteMany({});

  // 1. Create Departments
  const deptCardio = await prisma.department.create({
    data: { name: 'Cardiology', description: 'Heart and cardiovascular system care' }
  });

  const deptNeuro = await prisma.department.create({
    data: { name: 'Neurology', description: 'Brain and nervous system disorders' }
  });

  const deptOrtho = await prisma.department.create({
    data: { name: 'Orthopedics', description: 'Bones, joints, and muscular care' }
  });

  const deptEmergency = await prisma.department.create({
    data: { name: 'Emergency & ICU', description: 'Critical and emergency care' }
  });

  const deptAdmin = await prisma.department.create({
    data: { name: 'Administration & Billing', description: 'Hospital administration and financials' }
  });

  console.log('✓ Departments created');

  // 2. Create Users & Staff (One user per role)
  const createAccount = async (email, password, name, role) => {
    const hashedPassword = await bcrypt.hash(password, 10);
    return await prisma.user.create({
      data: { email: email.toLowerCase(), password: hashedPassword, name, role }
    });
  };

  const adminUser = await createAccount('admin@hospital.com', 'admin123', 'Dr. Arthur Pendelton', 'ADMIN');
  const doctorUser = await createAccount('doctor@hospital.com', 'doctor123', 'Dr. Sarah Jenkins', 'DOCTOR');
  const doctor2User = await createAccount('doctor2@hospital.com', 'doctor123', 'Dr. Robert Chen', 'DOCTOR');
  const nurseUser = await createAccount('nurse@hospital.com', 'nurse123', 'Nurse Clara Oswald', 'NURSE');
  const receptionUser = await createAccount('reception@hospital.com', 'reception123', 'Emily Rose', 'RECEPTIONIST');
  const billingUser = await createAccount('billing@hospital.com', 'billing123', 'Mark Sloan', 'BILLING_STAFF');

  console.log('✓ Users created');

  // Staff records
  const staffAdmin = await prisma.staff.create({
    data: {
      userId: adminUser.id,
      name: 'Dr. Arthur Pendelton',
      role: 'ADMIN',
      departmentId: deptAdmin.id,
      specialization: 'Hospital Management',
      phone: '+1-555-0101',
      email: 'admin@hospital.com',
      shift: 'MORNING'
    }
  });

  const staffDoc1 = await prisma.staff.create({
    data: {
      userId: doctorUser.id,
      name: 'Dr. Sarah Jenkins',
      role: 'DOCTOR',
      departmentId: deptCardio.id,
      specialization: 'Interventional Cardiology',
      phone: '+1-555-0102',
      email: 'doctor@hospital.com',
      shift: 'MORNING'
    }
  });

  const staffDoc2 = await prisma.staff.create({
    data: {
      userId: doctor2User.id,
      name: 'Dr. Robert Chen',
      role: 'DOCTOR',
      departmentId: deptNeuro.id,
      specialization: 'Neurosurgery',
      phone: '+1-555-0103',
      email: 'doctor2@hospital.com',
      shift: 'EVENING'
    }
  });

  const staffNurse = await prisma.staff.create({
    data: {
      userId: nurseUser.id,
      name: 'Nurse Clara Oswald',
      role: 'NURSE',
      departmentId: deptEmergency.id,
      specialization: 'Critical Care Unit',
      phone: '+1-555-0104',
      email: 'nurse@hospital.com',
      shift: 'NIGHT'
    }
  });

  const staffReception = await prisma.staff.create({
    data: {
      userId: receptionUser.id,
      name: 'Emily Rose',
      role: 'RECEPTIONIST',
      departmentId: deptAdmin.id,
      specialization: 'Front Desk & Admissions',
      phone: '+1-555-0105',
      email: 'reception@hospital.com',
      shift: 'MORNING'
    }
  });

  const staffBilling = await prisma.staff.create({
    data: {
      userId: billingUser.id,
      name: 'Mark Sloan',
      role: 'BILLING_STAFF',
      departmentId: deptAdmin.id,
      specialization: 'Insurance & Patient Billing',
      phone: '+1-555-0106',
      email: 'billing@hospital.com',
      shift: 'MORNING'
    }
  });

  console.log('✓ Staff profiles linked');

  // 3. Create Sample Patients
  const patient1 = await prisma.patient.create({
    data: {
      patientCode: 'PAT-1001',
      name: 'Johnathan Miller',
      age: 45,
      gender: 'Male',
      phone: '+1-555-2001',
      email: 'johnathan.m@example.com',
      address: '742 Evergreen Terrace, Springfield',
      medicalHistory: 'Hypertension, Mild Asthma. Allergic to Penicillin.',
      status: 'ADMITTED',
      roomNumber: 'ICU-302',
      admissionDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
    }
  });

  const patient2 = await prisma.patient.create({
    data: {
      patientCode: 'PAT-1002',
      name: 'Sophia Martinez',
      age: 32,
      gender: 'Female',
      phone: '+1-555-2002',
      email: 'sophia.m@example.com',
      address: '128 Pinecrest Rd, Riverdale',
      medicalHistory: 'Migraine history, annual routine checkups.',
      status: 'OUTPATIENT'
    }
  });

  const patient3 = await prisma.patient.create({
    data: {
      patientCode: 'PAT-1003',
      name: 'David Vance',
      age: 58,
      gender: 'Male',
      phone: '+1-555-2003',
      email: 'david.vance@example.com',
      address: '54 West 12th St, Metropolis',
      medicalHistory: 'Fractured Right Femur (Ortho post-op).',
      status: 'DISCHARGED',
      roomNumber: 'OR-205',
      admissionDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      dischargeDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
    }
  });

  console.log('✓ Patients created');

  // 4. Create Appointments
  await prisma.appointment.create({
    data: {
      patientId: patient1.id,
      doctorId: staffDoc1.id,
      date: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
      reason: 'Cardiovascular checkup & ECG review',
      notes: 'Check blood pressure & echocardiogram results.',
      status: 'SCHEDULED'
    }
  });

  await prisma.appointment.create({
    data: {
      patientId: patient2.id,
      doctorId: staffDoc2.id,
      date: new Date(),
      reason: 'Neurological evaluation for persistent headaches',
      notes: 'Prescribed MRI scan.',
      status: 'COMPLETED'
    }
  });

  console.log('✓ Appointments scheduled');

  // 5. Create Invoices
  const inv1 = await prisma.invoice.create({
    data: {
      invoiceNumber: 'INV-10001',
      patientId: patient1.id,
      totalAmount: 1850.00,
      paidAmount: 1000.00,
      status: 'PARTIAL',
      paymentMethod: 'CARD',
      insuranceClaim: true,
      insuranceProvider: 'BlueCross Health',
      claimAmount: 850.00,
      items: {
        create: [
          { description: 'ICU Room Charge (3 Days)', category: 'ROOM', quantity: 3, unitPrice: 400.00, amount: 1200.00 },
          { description: 'Cardiology Consultation', category: 'CONSULTATION', quantity: 1, unitPrice: 250.00, amount: 250.00 },
          { description: 'ECG & Blood Panel', category: 'LAB_TEST', quantity: 1, unitPrice: 400.00, amount: 400.00 }
        ]
      }
    }
  });

  const inv2 = await prisma.invoice.create({
    data: {
      invoiceNumber: 'INV-10002',
      patientId: patient3.id,
      totalAmount: 3200.00,
      paidAmount: 3200.00,
      status: 'PAID',
      paymentMethod: 'INSURANCE',
      insuranceClaim: true,
      insuranceProvider: 'Aetna Global',
      claimAmount: 3200.00,
      items: {
        create: [
          { description: 'Femur Reduction Surgery', category: 'PROCEDURE', quantity: 1, unitPrice: 2500.00, amount: 2500.00 },
          { description: 'Orthopedic Post-Op Consultation', category: 'CONSULTATION', quantity: 1, unitPrice: 300.00, amount: 300.00 },
          { description: 'Antibiotics & Painkillers', category: 'MEDICINE', quantity: 2, unitPrice: 200.00, amount: 400.00 }
        ]
      }
    }
  });

  console.log('✓ Invoices generated');

  // 6. Create Inventory Items
  const item1 = await prisma.inventoryItem.create({
    data: {
      name: 'Amoxicillin 500mg',
      category: 'MEDICINE',
      stockQuantity: 150,
      reorderThreshold: 50,
      unit: 'boxes',
      unitPrice: 24.50,
      supplierName: 'PharmaCore Global',
      supplierContact: '+1-800-555-MEDS'
    }
  });

  const item2 = await prisma.inventoryItem.create({
    data: {
      name: 'Surgical Gloves (Size L)',
      category: 'SUPPLY',
      stockQuantity: 12,
      reorderThreshold: 30, // LOW STOCK TRIGGER
      unit: 'boxes',
      unitPrice: 15.00,
      supplierName: 'MediSafe Supplies',
      supplierContact: 'sales@medisafe.com'
    }
  });

  const item3 = await prisma.inventoryItem.create({
    data: {
      name: 'Digital Patient Monitor',
      category: 'EQUIPMENT',
      stockQuantity: 8,
      reorderThreshold: 3,
      unit: 'units',
      unitPrice: 1200.00,
      supplierName: 'BioHealth Systems',
      supplierContact: 'support@biohealth.org'
    }
  });

  const item4 = await prisma.inventoryItem.create({
    data: {
      name: 'IV Infusion Sets',
      category: 'SUPPLY',
      stockQuantity: 8,
      reorderThreshold: 20, // LOW STOCK TRIGGER
      unit: 'packs',
      unitPrice: 35.00,
      supplierName: 'MediSafe Supplies',
      supplierContact: 'sales@medisafe.com'
    }
  });

  console.log('✓ Inventory seeded');

  // Log inventory usage
  await prisma.inventoryUsage.create({
    data: {
      itemId: item1.id,
      quantityUsed: 5,
      departmentId: deptCardio.id,
      patientId: patient1.id,
      notes: 'Prescribed for post-op infection prevention'
    }
  });

  console.log('🎉 Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
