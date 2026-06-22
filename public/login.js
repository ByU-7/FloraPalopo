const tabBtns = document.querySelectorAll('.tab-btn');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const messageBox = document.getElementById('messageBox');
const indicator = document.querySelector('.tab-indicator');

function switchTab(tab) {
    tabBtns.forEach(btn => btn.classList.remove('active'));
    document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
    hideMessage();

    if (tab === 'login') {
        loginForm.classList.add('active');
        registerForm.classList.remove('active');
        indicator.classList.remove('right');
    } else {
        registerForm.classList.add('active');
        loginForm.classList.remove('active');
        indicator.classList.add('right');
    }
}

tabBtns.forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

function showMessage(text, type) {
    messageBox.textContent = text;
    messageBox.className = 'message-box ' + type;
}

function hideMessage() {
    messageBox.textContent = '';
    messageBox.className = 'message-box';
}

loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(loginForm);
    const email = formData.get('email');
    const password = formData.get('password');

    try {
        const res = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();

        if (res.ok) {
            showMessage('Login berhasil! Mengalihkan...', 'success');
            setTimeout(() => {
                window.location.href = data.user && data.user.role === 'admin' ? 'dashboard.html' : 'index.html';
            }, 800);
        } else {
            showMessage(data.error || data.message || 'Email atau kata sandi salah.', 'error');
        }
    } catch (err) {
        console.error(err);
        showMessage('Terjadi kesalahan koneksi. Silakan coba lagi.', 'error');
    }
});

// Tampilkan atau sembunyikan kata sandi (Toggle Password)
document.querySelectorAll('.toggle-password').forEach(icon => {
    icon.addEventListener('click', function() {
        const input = this.previousElementSibling;
        if (input.type === 'password') {
            input.type = 'text';
            this.classList.replace('bx-hide', 'bx-show');
        } else {
            input.type = 'password';
            this.classList.replace('bx-show', 'bx-hide');
        }
    });
});

registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(registerForm);
    const nama = formData.get('nama');
    const email = formData.get('email');
    const password = formData.get('password');
    const konfirmasi = formData.get('konfirmasi');

    if (password !== konfirmasi) {
        showMessage('Kata sandi dan konfirmasi tidak cocok.', 'error');
        return;
    }

    try {
        const res = await fetch('/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nama, email, password })
        });
        const data = await res.json();

        if (res.ok) {
            showMessage('Pendaftaran berhasil! Silakan masuk.', 'success');
            registerForm.reset();
            setTimeout(() => switchTab('login'), 1500);
        } else {
            showMessage(data.error || data.message || 'Pendaftaran gagal.', 'error');
        }
    } catch (err) {
        console.error(err);
        showMessage('Terjadi kesalahan koneksi. Silakan coba lagi.', 'error');
    }
});

(async () => {
    try {
        const res = await fetch('/api/me');
        if (res.ok) {
            const data = await res.json();
            window.location.href = data.role === 'admin' ? 'dashboard.html' : 'index.html';
        }
    } catch (err) {
        // Jika belum login, biarkan tetap di halaman login
    }
})();
