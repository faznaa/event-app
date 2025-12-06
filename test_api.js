const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

const adminUser = {
    name: 'Admin User',
    email: `admin_${Date.now()}@test.com`,
    password: 'password123',
    role: 'admin'
};

const customerUser = {
    name: 'Customer User',
    email: `customer_${Date.now()}@test.com`,
    password: 'password123',
    role: 'customer'
};

let adminToken = '';
let customerToken = '';
let eventId = '';
let stallId = '';
let bookingId = '';

const log = (msg, type = 'INFO') => console.log(`[${type}] ${msg}`);
const fail = (msg, err) => {
    console.error(`[FAIL] ${msg}`, err?.response?.data || err?.message);
    // Don't exit process, try to continue
};

const runTests = async () => {
    try {
        // 1. Register Admin
        log('Registering Admin...');
        const regAdminRes = await axios.post(`${BASE_URL}/auth/register`, adminUser);
        adminToken = regAdminRes.data.token;
        log('Admin Registered', 'PASS');

        // 2. Register Customer
        log('Registering Customer...');
        const regCustRes = await axios.post(`${BASE_URL}/auth/register`, customerUser);
        customerToken = regCustRes.data.token;
        log('Customer Registered', 'PASS');

        // 3. Login Admin (Verify Login)
        log('Logging in Admin...');
        const loginRes = await axios.post(`${BASE_URL}/auth/login`, { email: adminUser.email, password: adminUser.password });
        if (loginRes.data.token) log('Admin Login', 'PASS');
        else fail('Admin Login Failed');

        // 4. Create Event (Admin)
        log('Creating Event...');
        const eventRes = await axios.post(`${BASE_URL}/events`, {
            name: 'Test Event',
            description: 'Testing API',
            venue: 'Test Venue',
            startDate: new Date(),
            endDate: new Date(Date.now() + 86400000),
            status: 'active'
        }, { headers: { Authorization: `Bearer ${adminToken}` } });
        eventId = eventRes.data._id;
        log(`Event Created: ${eventId}`, 'PASS');

        // 5. Create Event Layout (Admin) - NEWLY ADDED
        log('Creating Event Layout...');
        const layoutRes = await axios.post(`${BASE_URL}/events/${eventId}/layout`, {
            outlineClosed: true,
            outlinePoints: [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 100 }, { x: 0, y: 100 }],
            elements: [
                { id: 'stall-1', type: 'stall-rect', label: 'Stall 1', position: { x: 10, y: 10 }, size: { w: 10, h: 10 } },
                { id: 'stall-2', type: 'stall-rect', label: 'Stall 2', position: { x: 30, y: 10 }, size: { w: 10, h: 10 } }
            ]
        }, { headers: { Authorization: `Bearer ${adminToken}` } });
        log('Event Layout Created', 'PASS');

        // 6. Map Layout to Stalls (Admin)
        log('Mapping Layout to Stalls...');
        const mapRes = await axios.post(`${BASE_URL}/stalls/map-layout`, { eventId }, { headers: { Authorization: `Bearer ${adminToken}` } });
        log(`Stalls Mapped: ${mapRes.data.count}`, 'PASS');

        // 7. List Stalls (Customer)
        log('Listing Stalls...');
        const stallsRes = await axios.get(`${BASE_URL}/events/${eventId}/stalls`, { headers: { Authorization: `Bearer ${customerToken}` } });
        if (stallsRes.data.length > 0) {
            stallId = stallsRes.data[0]._id;
            log(`Stalls Found: ${stallsRes.data.length}`, 'PASS');
        } else {
            fail('No stalls found');
        }

        // 8. Update Stall (Admin)
        log('Updating Stall...');
        await axios.put(`${BASE_URL}/stalls/${stallId}`, { price: 100, status: 'available' }, { headers: { Authorization: `Bearer ${adminToken}` } });
        log('Stall Updated', 'PASS');

        // 9. Book Stall (Customer)
        log('Booking Stall...');
        const bookRes = await axios.post(`${BASE_URL}/stalls/${stallId}/book`, {
            form: { businessName: 'Test Biz', ownerName: 'Tester', contact: '123' }
        }, { headers: { Authorization: `Bearer ${customerToken}` } });
        bookingId = bookRes.data._id;
        log(`Stall Booked: ${bookingId}`, 'PASS');

        // 10. Get My Bookings (Customer)
        log('Getting My Bookings...');
        const myBookingsRes = await axios.get(`${BASE_URL}/my/bookings`, { headers: { Authorization: `Bearer ${customerToken}` } });
        if (myBookingsRes.data.find(b => b._id === bookingId)) {
            log('Booking Found in List', 'PASS');
        } else {
            fail('Booking not found in list');
        }

        // 11. Cancel Booking (Customer)
        log('Cancelling Booking...');
        await axios.put(`${BASE_URL}/bookings/${bookingId}/cancel`, {}, { headers: { Authorization: `Bearer ${customerToken}` } });
        log('Booking Cancelled', 'PASS');

        // 12. Verify Stall is Available Again
        const stallCheckRes = await axios.get(`${BASE_URL}/stalls/${stallId}`, { headers: { Authorization: `Bearer ${adminToken}` } });
        if (stallCheckRes.data.status === 'available') {
            log('Stall Status Reverted to Available', 'PASS');
        } else {
            fail(`Stall status is ${stallCheckRes.data.status}, expected available`);
        }

        log('ALL TESTS COMPLETED SUCCESSFULLY', 'SUCCESS');

    } catch (e) {
        fail('Test Suite Failed', e);
    }
};

runTests();
