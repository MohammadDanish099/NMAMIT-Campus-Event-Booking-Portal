
const API = 'http://localhost:5000/api';

// Form elements
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const message = document.getElementById('message');
const heading = document.getElementById('heading');

const showRegister = document.getElementById('showRegister');
const showLogin = document.getElementById('showLogin');

// --------------------------------------------------
// SWITCH BETWEEN LOGIN AND REGISTRATION
// --------------------------------------------------

showRegister.addEventListener('click', (event) => {
  event.preventDefault();

  loginForm.classList.add('hidden');
  registerForm.classList.remove('hidden');

  heading.textContent = 'Create an account';
  message.textContent = '';
  message.style.color = '';
});

showLogin.addEventListener('click', (event) => {
  event.preventDefault();

  registerForm.classList.add('hidden');
  loginForm.classList.remove('hidden');

  heading.textContent = 'Welcome back';
  message.textContent = '';
  message.style.color = '';
});

// --------------------------------------------------
// DISPLAY MESSAGES
// --------------------------------------------------

function showMessage(text, type = 'error') {
  message.textContent = text;
  message.style.color =
    type === 'success' ? '#15803d' :
    type === 'info' ? '#2563eb' :
    '#dc2626';
}

// --------------------------------------------------
// SEND REQUEST TO BACKEND
// --------------------------------------------------

async function sendRequest(path, data) {
  let response;

  try {
    response = await fetch(`${API}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });
  } catch (error) {
    throw new Error(
      'Cannot connect to the server. Start your backend on port 5000 and try again.'
    );
  }

  const responseText = await response.text();
  let result = {};

  try {
    result = responseText
      ? JSON.parse(responseText)
      : {};
  } catch {
    throw new Error(
      `Invalid server response. HTTP status: ${response.status}. Check your backend terminal.`
    );
  }

  if (!response.ok) {
    throw new Error(
      result.message ||
      result.error ||
      `Request failed. HTTP status: ${response.status}.`
    );
  }

  return result;
}

// --------------------------------------------------
// EXTRACT USER AND TOKEN FROM API RESPONSE
// Supports { user, token } and direct user responses.
// --------------------------------------------------

function normalizeAuthResponse(result) {
  const user = result.user || result;
  const token = result.token || user.token;

  if (!user._id || !user.email || !user.role) {
    throw new Error(
      'The server response is missing user details. Check your authController.js.'
    );
  }

  if (!token) {
    throw new Error(
      'Authentication token was not returned. Please check your backend response.'
    );
  }

  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    department: user.department,
    token
  };
}

// --------------------------------------------------
// SAVE SESSION AND REDIRECT
// --------------------------------------------------

function saveSession(authData) {
  const user = normalizeAuthResponse(authData);

  const currentUser = {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    department: user.department
  };

  // Store user details for both pages.
  localStorage.setItem(
    'currentUser',
    JSON.stringify(currentUser)
  );

  localStorage.setItem(
    'nmamit_user',
    JSON.stringify(currentUser)
  );

  // Store authentication token.
  localStorage.setItem('token', user.token);
  localStorage.setItem('nmamit_token', user.token);

  // Open the main booking portal.
  window.location.href =
    'nmamit_campus_event_location_booking_portal.html';
}

// --------------------------------------------------
// LOGIN
// --------------------------------------------------

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const submitButton = loginForm.querySelector(
    'button[type="submit"]'
  );

  if (submitButton) {
    submitButton.disabled = true;
  }

  try {
    showMessage('Logging in...', 'info');

    const email = document.getElementById('loginEmail')
      .value.trim().toLowerCase();

    const password = document.getElementById('loginPassword')
      .value;

    if (!email || !password) {
      throw new Error('Please enter your email and password.');
    }

    if (!email.endsWith('@nmamit.in')) {
      throw new Error(
        'Use your official @nmamit.in email address.'
      );
    }

    const result = await sendRequest('/auth/login', {
      email,
      password
    });

    saveSession(result);

  } catch (error) {
    showMessage(error.message);
  } finally {
    if (submitButton) {
      submitButton.disabled = false;
    }
  }
});

// --------------------------------------------------
// REGISTER NEW USER
// --------------------------------------------------

registerForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const submitButton = registerForm.querySelector(
    'button[type="submit"]'
  );

  if (submitButton) {
    submitButton.disabled = true;
  }

  try {
    showMessage('Creating your account...', 'info');

    const name = document.getElementById('fullName')
      .value.trim();

    const email = document.getElementById('registerEmail')
      .value.trim().toLowerCase();

    const password = document.getElementById('registerPassword')
      .value;

    const department = document.getElementById('department')
      .value;

    const role = document.getElementById('registerRole')
      .value;

    // Validate required fields.
    if (!name || !email || !password || !department || !role) {
      throw new Error('Please fill in all required fields.');
    }

    // Registration is restricted to NMAMIT accounts.
    if (!email.endsWith('@nmamit.in')) {
      throw new Error(
        'Registration requires an @nmamit.in email address.'
      );
    }

    // Only student and faculty accounts are allowed.
    if (!['student', 'faculty'].includes(role)) {
      throw new Error(
        'Please select Student or Faculty.'
      );
    }

    if (password.length < 6) {
      throw new Error(
        'Your password must contain at least 6 characters.'
      );
    }

    // Send registration details to the backend.
    const result = await sendRequest('/auth/register', {
      name,
      email,
      password,
      department,
      role
    });

    // Some backends return a token after registration;
    // others create the account without logging in.
    const returnedUser = result.user || result;
    const returnedToken = result.token || returnedUser.token;

    if (returnedToken) {
      showMessage(
        'Registration successful! Opening the booking portal...',
        'success'
      );

      saveSession({
        ...result,
        user: returnedUser,
        token: returnedToken
      });

    } else {
      showMessage(
        result.message ||
        'Account created successfully. Please log in.',
        'success'
      );

      // Switch to login if registration did not return a token.
      registerForm.classList.add('hidden');
      loginForm.classList.remove('hidden');

      heading.textContent = 'Welcome back';

      document.getElementById('loginEmail').value = email;
      document.getElementById('loginPassword').value = '';
    }

  } catch (error) {
    showMessage(error.message);
  } finally {
    if (submitButton) {
      submitButton.disabled = false;
    }
  }
});
