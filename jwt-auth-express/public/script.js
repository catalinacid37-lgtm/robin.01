const registerForm = document.getElementById('registerForm');
const loginForm = document.getElementById('loginForm');
const getProfileBtn = document.getElementById('getProfile');
const profilePre = document.getElementById('profile');

let token = '';

registerForm.addEventListener('submit', async e => {
  e.preventDefault();
  const email = document.getElementById('regEmail').value;
  const password = document.getElementById('regPassword').value;

  const res = await fetch('/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const data = await res.json();
  alert(JSON.stringify(data));
});

loginForm.addEventListener('submit', async e => {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;

  const res = await fetch('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const data = await res.json();
  if (data.ok) {
    token = data.token;
    alert('Login exitoso!');
  } else {
    alert(JSON.stringify(data));
  }
});

getProfileBtn.addEventListener('click', async () => {
  if (!token) return alert('Primero haz login!');
  const res = await fetch('/api/perfil', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const data = await res.json();
  profilePre.textContent = JSON.stringify(data, null, 2);
});