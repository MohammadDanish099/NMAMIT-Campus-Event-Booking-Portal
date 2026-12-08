
const API_BASE_URL = 'http://localhost:5000/api';

async function apiRequest(endpoint, options = {}) {
    const token = localStorage.getItem('nmamit_token');

    const headers = {
        'Content-Type': 'application/json',
        ...(options.headers || {})
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || `Request failed (${response.status})`);
    }

    return data;
}

async function apiLogin(email, password) {
    const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
    });

    localStorage.setItem('nmamit_token', data.token);
    localStorage.setItem('nmamit_user', JSON.stringify({
        _id: data._id,
        name: data.name,
        email: data.email,
        role: data.role
    }));

    return data;
}

async function apiRegister(user) {
    return apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify(user)
    });
}

async function apiGetCalendar() {
    return apiRequest('/bookings/calendar');
}

async function apiGetMyBookings() {
    return apiRequest('/bookings/my');
}

async function apiCreateBooking(booking) {
    return apiRequest('/bookings', {
        method: 'POST',
        body: JSON.stringify(booking)
    });
}

async function apiReviewBooking(bookingId, status, adminRemark = '') {
    return apiRequest(`/bookings/${bookingId}/review`, {
        method: 'PATCH',
        body: JSON.stringify({ status, adminRemark })
    });
}
