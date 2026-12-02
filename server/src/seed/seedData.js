import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { User } from '../models/User.js';
import { Staff } from '../models/Staff.js';
import { ServiceRequest } from '../models/ServiceRequest.js';

async function seedDatabase() {
  try {
    await connectDatabase();
    console.log('Connected to MongoDB for seeding...');

    await Promise.all([
      ServiceRequest.deleteMany({}),
      Staff.deleteMany({}),
      User.deleteMany({}),
    ]);

    const [adminUser, demoUser, secondUser] = await User.create([
      {
        name: 'Sakil Admin',
        email: 'admin@serviceportal.com',
        password: 'Password@123',
        role: 'admin',
        department: 'IT Operations',
      },
      {
        name: 'Ayesha Rahman',
        email: 'user@serviceportal.com',
        password: 'Password@123',
        role: 'user',
        department: 'Product Engineering',
      },
      {
        name: 'Rohan Mehta',
        email: 'rohan@serviceportal.com',
        password: 'Password@123',
        role: 'user',
        department: 'Finance',
      },
    ]);

    const staffMembers = await Staff.create([
      {
        name: 'Arjun Verma',
        email: 'arjun.verma@serviceportal.com',
        department: 'IT Support',
        specialization: 'Hardware & Endpoint Devices',
      },
      {
        name: 'Priya Nair',
        email: 'priya.nair@serviceportal.com',
        department: 'Network Operations',
        specialization: 'VPN, Wi-Fi & Firewall',
      },
      {
        name: 'Kabir Das',
        email: 'kabir.das@serviceportal.com',
        department: 'Facilities',
        specialization: 'HVAC, Electrical & Workspace',
      },
      {
        name: 'Meera Iyer',
        email: 'meera.iyer@serviceportal.com',
        department: 'Security & Access',
        specialization: 'SSO, IAM & Software Licensing',
      },
    ]);

    const now = Date.now();
    const hoursAgo = (h) => new Date(now - h * 60 * 60 * 1000);

    await ServiceRequest.create([
      {
        requestCode: 'SR-1001',
        title: 'Laptop battery draining rapidly during video calls',
        description:
          'Workstation battery drops from 100% to 15% within 40 minutes whenever running screen sharing or video calls. Needs battery health diagnostic or replacement.',
        category: 'Hardware',
        priority: 'High',
        status: 'In Progress',
        createdBy: demoUser._id,
        assignedTo: staffMembers[0]._id,
        assignedBy: adminUser._id,
        assignedAt: hoursAgo(20),
        statusHistory: [
          {
            status: 'Pending',
            note: 'Request submitted',
            changedBy: demoUser._id,
            changedAt: hoursAgo(24),
          },
          {
            status: 'Assigned',
            note: 'Assigned to Arjun Verma (IT Support)',
            changedBy: adminUser._id,
            changedAt: hoursAgo(20),
          },
          {
            status: 'In Progress',
            note: 'Replacement battery ordered; loaner unit prepared',
            changedBy: adminUser._id,
            changedAt: hoursAgo(12),
          },
        ],
      },
      {
        requestCode: 'SR-1002',
        title: 'VPN client failing to authenticate from home network',
        description:
          'Receiving TLS handshake timeout error when connecting to corporate VPN gateway on macOS after yesterday security patch.',
        category: 'Network',
        priority: 'High',
        status: 'Assigned',
        createdBy: demoUser._id,
        assignedTo: staffMembers[1]._id,
        assignedBy: adminUser._id,
        assignedAt: hoursAgo(6),
        statusHistory: [
          {
            status: 'Pending',
            note: 'Request submitted',
            changedBy: demoUser._id,
            changedAt: hoursAgo(10),
          },
          {
            status: 'Assigned',
            note: 'Assigned to Priya Nair (Network Operations)',
            changedBy: adminUser._id,
            changedAt: hoursAgo(6),
          },
        ],
      },
      {
        requestCode: 'SR-1003',
        title: 'Request Figma Enterprise seat for new product designer',
        description:
          'Please provision a Figma Enterprise license and add the user to the Core Design team workspace before Monday sprint kickoff.',
        category: 'Software',
        priority: 'Medium',
        status: 'Pending',
        createdBy: demoUser._id,
        statusHistory: [
          {
            status: 'Pending',
            note: 'Request submitted',
            changedBy: demoUser._id,
            changedAt: hoursAgo(3),
          },
        ],
      },
      {
        requestCode: 'SR-1004',
        title: 'Air conditioning unit leaking in Conference Room B',
        description:
          'Water condensation is dripping from the ceiling AC vent near the projector table on the 3rd floor.',
        category: 'Facilities',
        priority: 'High',
        status: 'Resolved',
        createdBy: secondUser._id,
        assignedTo: staffMembers[2]._id,
        assignedBy: adminUser._id,
        assignedAt: hoursAgo(48),
        resolvedAt: hoursAgo(18),
        resolutionNotes: 'Cleared blocked drain pipe and sanitized drip tray.',
        statusHistory: [
          {
            status: 'Pending',
            note: 'Request submitted',
            changedBy: secondUser._id,
            changedAt: hoursAgo(50),
          },
          {
            status: 'Assigned',
            note: 'Assigned to Kabir Das (Facilities)',
            changedBy: adminUser._id,
            changedAt: hoursAgo(48),
          },
          {
            status: 'In Progress',
            note: 'Technician inspecting ceiling vent',
            changedBy: adminUser._id,
            changedAt: hoursAgo(30),
          },
          {
            status: 'Resolved',
            note: 'Drain line cleared and tested for 2 hours',
            changedBy: adminUser._id,
            changedAt: hoursAgo(18),
          },
        ],
      },
      {
        requestCode: 'SR-1005',
        title: 'Enable read-only access to quarterly ERP reporting module',
        description:
          'Need viewer permissions on the Q4 Ledger Export dashboard in the internal ERP portal for monthly reconciliation.',
        category: 'Access & Security',
        priority: 'Low',
        status: 'Pending',
        createdBy: secondUser._id,
        statusHistory: [
          {
            status: 'Pending',
            note: 'Request submitted',
            changedBy: secondUser._id,
            changedAt: hoursAgo(5),
          },
        ],
      },
      {
        requestCode: 'SR-1006',
        title: 'Replace flickering LED panel above Bay 4 desks',
        description:
          'Overhead ceiling light panel in Bay 4 has been flickering continuously since yesterday morning.',
        category: 'Maintenance',
        priority: 'Low',
        status: 'Resolved',
        createdBy: demoUser._id,
        assignedTo: staffMembers[2]._id,
        assignedBy: adminUser._id,
        assignedAt: hoursAgo(72),
        resolvedAt: hoursAgo(60),
        resolutionNotes: 'Replaced faulty LED driver and verified brightness.',
        statusHistory: [
          {
            status: 'Pending',
            note: 'Request submitted',
            changedBy: demoUser._id,
            changedAt: hoursAgo(75),
          },
          {
            status: 'Assigned',
            note: 'Assigned to Kabir Das (Facilities)',
            changedBy: adminUser._id,
            changedAt: hoursAgo(72),
          },
          {
            status: 'Resolved',
            note: 'Replaced faulty driver module',
            changedBy: adminUser._id,
            changedAt: hoursAgo(60),
          },
        ],
      },
    ]);

    console.log('Seed completed successfully:');
    console.log('  Admin -> admin@serviceportal.com / Password@123');
    console.log('  User  -> user@serviceportal.com  / Password@123');
    console.log('  User  -> rohan@serviceportal.com / Password@123');
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await disconnectDatabase();
  }
}

seedDatabase();
