// This one file is used by all 3 pages.
// So we first check that an element exists before using it.
document.documentElement.classList.add('js');

// 1. Dark / Light theme
const themeButton = document.querySelector('#theme-toggle');

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  if (themeButton) {
    themeButton.textContent = theme === 'dark' ? 'Light Mode' : 'Dark Mode';
  }
}

// localStorage can be blocked in some browsers, so use try/catch
try {
  setTheme(localStorage.getItem('theme') || 'light');
} catch (e) {
  setTheme('light');
}

if (themeButton) {
  themeButton.addEventListener('click', () => {
    const newTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    try { localStorage.setItem('theme', newTheme); } catch (e) {}
  });
}

// 2. Mobile menu
const nav = document.querySelector('nav');
const menuButton = document.querySelector('#menu-toggle');

function setMenu(open) {
  nav.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', open);
  menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

if (menuButton) {
  menuButton.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  // close the menu after a link is clicked
  document.querySelectorAll('#nav-menu a').forEach(link => {
    link.addEventListener('click', () => setMenu(false));
  });
}

// 3. Scroll animation and active nav link
const sections = document.querySelectorAll('main section');

if (sections.length && 'IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('visible');
    });
  });

  // a section is "active" when it crosses the middle of the screen
  const navObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      document.querySelectorAll('#nav-menu a').forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id);
      });
    });
  }, { rootMargin: '-50% 0px -50% 0px' });

  sections.forEach(section => {
    section.classList.add('reveal');
    revealObserver.observe(section);
    navObserver.observe(section);
  });
}

// 4. Form validation (contact, sign in, sign up)
function getError(input) {
  const value = input.value.trim();

  if (input.required && value === '') return 'This field is required.';
  if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return 'Enter a valid email address.';
  }
  // strong password rule only for new passwords (sign up)
  if (input.id === 'password' && input.autocomplete === 'new-password') {
    if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(input.value)) {
      return 'Use 8+ characters with a letter and a number.';
    }
  }
  if (input.id === 'confirm-password' && input.value !== document.querySelector('#password').value) {
    return 'Passwords do not match.';
  }
  return '';
}

// shows error text below the field, returns true if the form is OK
function validateForm(form) {
  let firstWrong = null;

  form.querySelectorAll('input[required], textarea[required]').forEach(input => {
    const message = getError(input);
    const box = input.closest('.password-row') || input;
    let error = document.querySelector('#' + input.id + '-error');

    if (!error) {
      error = document.createElement('p');
      error.id = input.id + '-error';
      error.className = 'error';
      box.after(error);
      input.setAttribute('aria-describedby', error.id);
    }

    error.textContent = message;
    input.setAttribute('aria-invalid', message !== '');
    if (message && !firstWrong) firstWrong = input;
  });

  if (firstWrong) firstWrong.focus();
  return firstWrong === null;
}

const contactForm = document.querySelector('#contact-form');
if (contactForm) {
  contactForm.noValidate = true; // we show our own messages
  contactForm.addEventListener('submit', event => {
    if (!validateForm(contactForm)) event.preventDefault();
  });
}

const authForm = document.querySelector('.auth-form');
if (authForm) {
  authForm.noValidate = true;
  authForm.addEventListener('submit', event => {
    event.preventDefault(); // demo: never send anything
    const message = authForm.querySelector('.form-message');
    message.textContent = '';
    if (validateForm(authForm)) {
      authForm.reset();
      message.textContent = 'Form is valid. This is a demo, so no account or login happened.';
    }
  });
}

// 5. Show / hide password
document.querySelectorAll('.show-password').forEach(button => {
  button.addEventListener('click', () => {
    const input = document.querySelector('#' + button.dataset.target);
    const hidden = input.type === 'password';
    input.type = hidden ? 'text' : 'password';
    button.textContent = hidden ? 'Hide' : 'Show';
  });
});

// 6. Forgot password (demo)
const forgotLink = document.querySelector('#forgot-password');
if (forgotLink) {
  forgotLink.addEventListener('click', event => {
    event.preventDefault();
    document.querySelector('.form-message').textContent =
      'Password reset needs a backend. It is not available in this demo.';
  });
}
