// --- Authentication Logic (Supabase) ---
async function checkUserSession() {
    const { data: { session } } = await supabaseClient.auth.getSession();
    if (session) {
        window.currentUser = session.user;
        const { data: profile } = await supabaseClient.from('profiles').select('*').eq('id', window.currentUser.id).single();
        window.currentProfile = profile ? { ...profile, ...(window.currentUser.user_metadata || {}) } : null;
        
        if (window.currentProfile) {
            const h = window.location.hash;
            // Only redirect if there's no hash or if we're on a public "entry" page
            const entryPages = ['', '#', '#login', '#signup', '#landing'];
            if (entryPages.includes(h)) {
                window.location.hash = window.currentProfile.role === 'teacher' ? '#neticeler' : '#student-dashboard';
            }
        }
    }
}

// Check session on load
checkUserSession();

// Setup Login
const loginBtn = document.querySelector('#login .auth-submit-btn');
if (loginBtn) {
    loginBtn.addEventListener('click', async () => {
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;

        if (!email || !password) {
            showToast('Zəhmət olmasa bütün sahələri doldurun.', 'warning');
            return;
        }

        loginBtn.textContent = 'Gözləyin...';
        loginBtn.disabled = true;

        const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });

        loginBtn.textContent = 'Daxil ol';
        loginBtn.disabled = false;

        if (error) {
            showToast('Hesaba girişdə xəta: ' + (error.message || 'Səhv baş verdi'), 'error');
        } else {
            showToast('Giriş uğurla tamamlandı!', 'success');
            await checkUserSession(); // This will auto-redirect based on role
        }
    });
}

// Setup Signup
const signupBtn = document.querySelector('#signup .auth-submit-btn');
if (signupBtn) {
    // --- Role Toggle: Show/hide student-specific fields ---
    const roleRadios = document.querySelectorAll('input[name="role"]');
    const studentExtraFields = document.getElementById('student-extra-fields');
    if (roleRadios && studentExtraFields) {
        roleRadios.forEach(radio => {
            radio.addEventListener('change', () => {
                if (radio.value === 'student' && radio.checked) {
                    studentExtraFields.style.display = 'block';
                    studentExtraFields.style.animation = 'none';
                    void studentExtraFields.offsetHeight;
                    studentExtraFields.style.animation = '';
                } else if (radio.value === 'teacher' && radio.checked) {
                    studentExtraFields.style.display = 'none';
                }
            });
        });
    }

    signupBtn.addEventListener('click', async () => {
        const fullname = document.getElementById('signup-fullname').value.trim();
        const email = document.getElementById('signup-email').value.trim();
        const password = document.getElementById('signup-password').value;
        const role = document.querySelector('input[name="role"]:checked').value;

        if (!fullname || !email || !password) {
            showToast('Zəhmət olmasa bütün sahələri doldurun.', 'warning');
            return;
        }

        if (password.length < 7) {
            showToast('Şifrə ən azı 7 simvol olmalıdır.', 'warning');
            return;
        }

        // Student-specific validation & data collection
        let studentMeta = {};
        if (role === 'student') {
            const school = document.getElementById('signup-school').value.trim();
            const grade = document.getElementById('signup-grade').value;
            const group = document.getElementById('signup-group').value;
            const targetScore = document.getElementById('signup-target-score').value;
            const preparation = document.getElementById('signup-preparation').value;

            if (!grade || !group) {
                showToast('Zəhmət olmasa sinif və qrup seçin.', 'warning');
                return;
            }

            studentMeta = {
                school,
                grade,
                group,
                target_score: targetScore ? parseInt(targetScore) : null,
                preparation
            };
        }

        signupBtn.textContent = 'Gözləyin...';
        signupBtn.disabled = true;

        const { data, error } = await supabaseClient.auth.signUp({
            email: email,
            password: password,
            options: {
                data: { full_name: fullname, role: role, ...studentMeta }
            }
        });

        if (error) {
            showToast('Qeydiyyat xətası: ' + error.message, 'error');
            signupBtn.textContent = 'Hesab yarat';
            signupBtn.disabled = false;
            return;
        }

        if (data.user) {
            // Insert minimal profile record since extra student data is saved in auth user_metadata
            const { error: profileError } = await supabaseClient.from('profiles').insert([
                { id: data.user.id, role: role, full_name: fullname }
            ]);

            if (profileError) {
                showToast('Profil yaradılarkən xəta oldu!', 'error');
            } else {
                showToast('Qeydiyyat uğurla tamamlandı! Giriş edə bilərsiniz.', 'success');
                setTimeout(() => { window.location.hash = '#login'; }, 1500);
            }
        }

        signupBtn.textContent = 'Hesab yarat';
        signupBtn.disabled = false;
    });
}

// Setup Logout
document.addEventListener('DOMContentLoaded', function () {
    const logoutLinks = document.querySelectorAll('a[href="#login"].btn-nav, #btn-logout');
    logoutLinks.forEach(link => {
        link.addEventListener('click', async (e) => {
            e.preventDefault();
            const { error } = await supabaseClient.auth.signOut();
            if (error) {
                showToast('Çıxış xətası: ' + error.message, 'error');
            } else {
                window.currentUser = null;
                window.currentProfile = null;
                showToast('Hesabdan çıxış edildi.', 'info');
                window.location.hash = '#login';
            }
        });
    });
});
