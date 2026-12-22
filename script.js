document.addEventListener('DOMContentLoaded', function () {

    // ==========================================
    // 1. Light / Dark თემის მართვა
    // ==========================================
    var themeToggleBtn = document.getElementById('theme-toggle');

    // საწყისი თემის მოძიება: ჯერ localStorage, შემდეგ ბრაუზერის/სისტემის პარამეტრები
    function getStoredTheme() {
        var saved = localStorage.getItem('portfolio-theme');
        if (saved === 'dark' || saved === 'light') {
            return saved;
        }
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            return 'dark';
        }
        return 'light';
    }

    // თემის გააქტიურების ფუნქცია
    function applyTheme(theme) {
        if (theme === 'dark') {
            document.documentElement.setAttribute('data-theme', 'dark');
            document.body.classList.add('dark-theme');
        } else {
            document.documentElement.removeAttribute('data-theme');
            document.body.classList.remove('dark-theme');
        }
        localStorage.setItem('portfolio-theme', theme);

        if (themeToggleBtn) {
            var isDark = (theme === 'dark');
            themeToggleBtn.setAttribute('aria-label', isDark ? 'სინათლის (Light) თემაზე გადართვა' : 'ბნელ (Dark) თემაზე გადართვა');
            themeToggleBtn.setAttribute('title', isDark ? 'Light რეჟიმი' : 'Dark რეჟიმი');
        }
    }

    // საწყისად თემის მინიჭება
    applyTheme(getStoredTheme());

    // თემის გადამრთველ ღილაკზე დაჭერა
    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', function () {
            var isDark = document.documentElement.getAttribute('data-theme') === 'dark' || document.body.classList.contains('dark-theme');
            applyTheme(isDark ? 'light' : 'dark');
        });
    }

    // ==========================================
    // 2. მობილური ბურგერ მენიუს მართვა (JavaScript)
    // ==========================================
    var burgerBtn = document.getElementById('burger-btn');
    var mainNav = document.getElementById('main-nav');
    var navLinks = document.querySelectorAll('#main-nav a');

    if (burgerBtn && mainNav) {
        // ბურგერ ღილაკზე დაჭერისას ნავიგაციის ელემენტების გამოჩენა / დამალვა
        burgerBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            toggleMobileNav();
        });

        // კლავიატურით (Enter / Space) მართვა
        burgerBtn.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleMobileNav();
            }
        });

        function toggleMobileNav() {
            var isOpen = mainNav.classList.toggle('is-open');
            burgerBtn.classList.toggle('is-active', isOpen);
            burgerBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
            burgerBtn.setAttribute('aria-label', isOpen ? 'ნავიგაციის მენიუს დახურვა' : 'ნავიგაციის მენიუს გახსნა');
        }

        function closeMobileNav() {
            if (mainNav.classList.contains('is-open')) {
                mainNav.classList.remove('is-open');
                burgerBtn.classList.remove('is-active');
                burgerBtn.setAttribute('aria-expanded', 'false');
                burgerBtn.setAttribute('aria-label', 'ნავიგაციის მენიუს გახსნა');
            }
        }

        // ==========================================
        // 3. სექციების გაფილტვრა / ცალკე ჩვენება
        // ==========================================
        var allSections = document.querySelectorAll('main section');
        var footerNavButtons = document.querySelectorAll('.section-footer-nav');
        var brandLink = document.querySelector('.brand-link');

        function showSection(filter) {
            var target = (!filter || filter === 'all' || filter === '#all') ? 'all' : filter.replace('#', '');

            if (target === 'all') {
                allSections.forEach(function (sec) {
                    sec.style.display = 'block';
                });

                footerNavButtons.forEach(function (footerBox) {
                    footerBox.style.display = 'none';
                });

                navLinks.forEach(function (link) {
                    if (link.getAttribute('data-filter') === 'all') {
                        link.classList.add('active');
                    } else {
                        link.classList.remove('active');
                    }
                });

                try {
                    history.replaceState(null, '', '#all');
                } catch (err) { }
            } else {
                var selectedSection = document.getElementById(target);
                if (selectedSection) {
                    allSections.forEach(function (sec) {
                        if (sec.id === target) {
                            sec.style.display = 'block';
                        } else {
                            sec.style.display = 'none';
                        }
                    });

                    footerNavButtons.forEach(function (footerBox) {
                        if (footerBox.closest('section') === selectedSection) {
                            footerBox.style.display = 'block';
                        } else {
                            footerBox.style.display = 'none';
                        }
                    });

                    navLinks.forEach(function (link) {
                        if (link.getAttribute('data-filter') === target) {
                            link.classList.add('active');
                        } else {
                            link.classList.remove('active');
                        }
                    });

                    try {
                        history.replaceState(null, '', '#' + target);
                    } catch (err) { }
                }
            }

            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        navLinks.forEach(function (link) {
            link.addEventListener('click', function (e) {
                var filter = link.getAttribute('data-filter');
                if (filter) {
                    e.preventDefault();
                    showSection(filter);
                    closeMobileNav();
                }
            });
        });

        document.querySelectorAll('.btn-show-all').forEach(function (btn) {
            btn.addEventListener('click', function () {
                showSection('all');
            });
        });

        if (brandLink) {
            brandLink.addEventListener('click', function (e) {
                e.preventDefault();
                showSection('all');
            });
        }

        var currentHash = window.location.hash ? window.location.hash.replace('#', '') : 'all';
        if (['about', 'skills', 'projects', 'employees', 'goals', 'contact'].indexOf(currentHash) !== -1) {
            showSection(currentHash);
        } else {
            showSection('all');
        }

        window.addEventListener('hashchange', function () {
            var hash = window.location.hash ? window.location.hash.replace('#', '') : 'all';
            showSection(hash);
        });

        // ==========================================
        // 4. ავტორიზაცია (JWT) და მომხმარებლების მართვა (Express API)
        // ==========================================
        var API_BASE_URL = 'http://localhost:3001/api';

        function getAuthToken() {
            return localStorage.getItem('portfolio-auth-token');
        }

        function getAuthUser() {
            try {
                var raw = localStorage.getItem('portfolio-auth-user');
                return raw ? JSON.parse(raw) : null;
            } catch (e) {
                return null;
            }
        }

        function saveAuthSession(token, user) {
            localStorage.setItem('portfolio-auth-token', token);
            localStorage.setItem('portfolio-auth-user', JSON.stringify(user));
        }

        function clearAuthSession() {
            localStorage.removeItem('portfolio-auth-token');
            localStorage.removeItem('portfolio-auth-user');
        }

        function getAuthHeaders() {
            var token = getAuthToken();
            var headers = {
                'Content-Type': 'application/json; charset=UTF-8'
            };
            if (token) {
                headers['Authorization'] = 'Bearer ' + token;
            }
            return headers;
        }

        function escapeHtml(str) {
            if (str === null || str === undefined) return '';
            return String(str)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#039;');
        }

        function showAlertBox(elementId, msg, type) {
            var alertBox = document.getElementById(elementId);
            if (!alertBox) return;
            alertBox.textContent = msg;
            alertBox.className = 'employees-alert ' + (type || 'info');
            alertBox.style.display = 'flex';
            setTimeout(function () {
                alertBox.style.display = 'none';
            }, 5000);
        }

        // ------------------------------------------
        // 4A. auth.html გვერდის ლოგიკა (Login / Register)
        // ------------------------------------------
        var authFormsBox = document.getElementById('auth-forms-box');
        var authLoggedInBox = document.getElementById('auth-logged-in-box');
        var tabLogin = document.getElementById('tab-login');
        var tabRegister = document.getElementById('tab-register');
        var loginForm = document.getElementById('login-form');
        var registerForm = document.getElementById('register-form');

        function updateAuthPageUI() {
            if (!authFormsBox || !authLoggedInBox) return;
            var token = getAuthToken();
            var user = getAuthUser();

            if (token && user) {
                authFormsBox.style.display = 'none';
                authLoggedInBox.style.display = 'block';
                var infoEl = document.getElementById('auth-user-info');
                if (infoEl) {
                    infoEl.textContent = 'ავტორიზებული მომხმარებელი: ' + (user.name || '') + ' (' + (user.email || '') + ')';
                }
            } else {
                authFormsBox.style.display = 'block';
                authLoggedInBox.style.display = 'none';
            }
        }

        if (tabLogin && tabRegister && loginForm && registerForm) {
            tabLogin.addEventListener('click', function () {
                tabLogin.classList.add('active');
                tabRegister.classList.remove('active');
                tabLogin.setAttribute('aria-selected', 'true');
                tabRegister.setAttribute('aria-selected', 'false');
                loginForm.style.display = 'block';
                registerForm.style.display = 'none';
            });

            tabRegister.addEventListener('click', function () {
                tabRegister.classList.add('active');
                tabLogin.classList.remove('active');
                tabRegister.setAttribute('aria-selected', 'true');
                tabLogin.setAttribute('aria-selected', 'false');
                registerForm.style.display = 'block';
                loginForm.style.display = 'none';
            });
        }

        if (loginForm) {
            loginForm.addEventListener('submit', function (e) {
                e.preventDefault();
                var submitBtn = document.getElementById('login-submit-btn');
                if (submitBtn) submitBtn.disabled = true;

                var email = document.getElementById('login-email').value.trim();
                var password = document.getElementById('login-password').value;

                fetch(API_BASE_URL + '/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json; charset=UTF-8' },
                    body: JSON.stringify({ email: email, password: password })
                })
                    .then(function (response) {
                        return response.json().then(function (data) {
                            return { ok: response.ok, data: data };
                        });
                    })
                    .then(function (res) {
                        if (!res.ok) {
                            throw new Error(res.data.error || 'ავტორიზაცია ვერ შესრულდა');
                        }
                        saveAuthSession(res.data.token, res.data.user);
                        showAlertBox('auth-alert', res.data.message || 'წარმატებული ავტორიზაცია!', 'success');
                        loginForm.reset();
                        updateAuthPageUI();
                    })
                    .catch(function (err) {
                        showAlertBox('auth-alert', err.message || 'სერვერთან დაკავშირების შეცდომა', 'error');
                    })
                    .finally(function () {
                        if (submitBtn) submitBtn.disabled = false;
                    });
            });
        }

        if (registerForm) {
            registerForm.addEventListener('submit', function (e) {
                e.preventDefault();
                var submitBtn = document.getElementById('register-submit-btn');
                if (submitBtn) submitBtn.disabled = true;

                var name = document.getElementById('register-name').value.trim();
                var email = document.getElementById('register-email').value.trim();
                var password = document.getElementById('register-password').value;

                fetch(API_BASE_URL + '/auth/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json; charset=UTF-8' },
                    body: JSON.stringify({ name: name, email: email, password: password })
                })
                    .then(function (response) {
                        return response.json().then(function (data) {
                            return { ok: response.ok, data: data };
                        });
                    })
                    .then(function (res) {
                        if (!res.ok) {
                            throw new Error(res.data.error || 'რეგისტრაცია ვერ შესრულდა');
                        }
                        saveAuthSession(res.data.token, res.data.user);
                        showAlertBox('auth-alert', res.data.message || 'რეგისტრაცია წარმატებით დასრულდა!', 'success');
                        registerForm.reset();
                        updateAuthPageUI();
                    })
                    .catch(function (err) {
                        showAlertBox('auth-alert', err.message || 'სერვერთან დაკავშირების შეცდომა', 'error');
                    })
                    .finally(function () {
                        if (submitBtn) submitBtn.disabled = false;
                    });
            });
        }

        var authLogoutBtn = document.getElementById('btn-auth-logout');
        if (authLogoutBtn) {
            authLogoutBtn.addEventListener('click', function () {
                clearAuthSession();
                updateAuthPageUI();
                showAlertBox('auth-alert', 'თქვენ გახვედით სისტემიდან.', 'info');
            });
        }

        updateAuthPageUI();

        // ------------------------------------------
        // 4B. users.html გვერდის ლოგიკა (JWT-ით დაცული CRUD)
        // ------------------------------------------
        var employeesLoaded = false;
        var employeesList = [];

        function showEmployeeAlert(msg, type) {
            showAlertBox('employees-alert', msg, type);
        }

        function showAuthRequiredState() {
            var authBar = document.getElementById('auth-status-bar');
            var authReqBox = document.getElementById('auth-required-box');
            var protectedContent = document.getElementById('employees-protected-content');
            if (authBar) authBar.style.display = 'none';
            if (authReqBox) authReqBox.style.display = 'block';
            if (protectedContent) protectedContent.style.display = 'none';
        }

        function showAuthenticatedUsersState() {
            var authBar = document.getElementById('auth-status-bar');
            var authStatusText = document.getElementById('auth-status-text');
            var authReqBox = document.getElementById('auth-required-box');
            var protectedContent = document.getElementById('employees-protected-content');
            var user = getAuthUser();

            if (authBar) authBar.style.display = 'flex';
            if (authStatusText && user) {
                authStatusText.textContent = 'ავტორიზებული: ' + (user.name || '') + ' (' + (user.email || '') + ')';
            }
            if (authReqBox) authReqBox.style.display = 'none';
            if (protectedContent) protectedContent.style.display = 'block';
        }

        var usersLogoutBtn = document.getElementById('btn-users-logout');
        if (usersLogoutBtn) {
            usersLogoutBtn.addEventListener('click', function () {
                clearAuthSession();
                employeesLoaded = false;
                employeesList = [];
                showAuthRequiredState();
            });
        }

        function loadEmployees() {
            if (employeesLoaded) return;
            var grid = document.getElementById('employees-grid');
            var loading = document.getElementById('employees-loading');
            if (!grid) return;

            if (!getAuthToken()) {
                showAuthRequiredState();
                return;
            }

            showAuthenticatedUsersState();

            // HTTP GET მეთოდი JWT ტოკენით
            fetch(API_BASE_URL + '/users', {
                method: 'GET',
                headers: getAuthHeaders()
            })
                .then(function (response) {
                    if (response.status === 401) {
                        clearAuthSession();
                        showAuthRequiredState();
                        throw new Error('საჭიროა ხელახალი ავტორიზაცია');
                    }
                    if (!response.ok) throw new Error('ქსელის შეცდომა');
                    return response.json();
                })
                .then(function (users) {
                    employeesList = users;
                    employeesLoaded = true;
                    if (loading) loading.style.display = 'none';
                    renderEmployees(employeesList);
                })
                .catch(function (error) {
                    if (loading) {
                        loading.innerHTML = '<p style="color: #c62828;">' + escapeHtml(error.message || 'ვერ მოხერხდა მომხმარებლების ჩატვირთვა.') + '</p>';
                    }
                });
        }

        function renderEmployees(users) {
            var grid = document.getElementById('employees-grid');
            if (!grid) return;
            grid.innerHTML = '';

            if (!users || users.length === 0) {
                grid.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; color: var(--text-secondary); padding: 25px;">მომხმარებელი ვერ მოიძებნა.</p>';
                return;
            }

            users.forEach(function (user) {
                var fullName = ((user.firstName || '') + ' ' + (user.lastName || '')).trim() || user.name || 'უცნობი';
                var initials = fullName.split(' ').map(function (n) { return n[0]; }).slice(0, 2).join('').toUpperCase() || 'U';
                var position = user.position || 'პოზიცია მითითებული არ არის';
                var userId = user._id || user.id;

                var card = document.createElement('div');
                card.className = 'employee-card';
                card.setAttribute('data-id', userId);
                card.innerHTML =
                    '<div class="employee-header">' +
                    '<div class="employee-avatar">' + escapeHtml(initials) + '</div>' +
                    '<div class="employee-title">' +
                    '<h3>' + escapeHtml(fullName) + '</h3>' +
                    '<span class="employee-username">ასაკი: ' + escapeHtml(user.age !== undefined ? user.age : '-') + '</span>' +
                    '</div>' +
                    '</div>' +
                    '<ul class="employee-details">' +
                    '<li><strong>პოზიცია:</strong> <span class="employee-badge">' + escapeHtml(position) + '</span></li>' +
                    (user.email ? '<li><strong>ელ-ფოსტა:</strong> <a href="mailto:' + escapeHtml(user.email) + '">' + escapeHtml(user.email) + '</a></li>' : '') +
                    '</ul>' +
                    '<div class="employee-actions">' +
                    '<button type="button" class="btn-delete-emp" data-id="' + escapeHtml(userId) + '" title="მომხმარებლის წაშლა (HTTP DELETE)">წაშლა (DELETE)</button>' +
                    '</div>';

                grid.appendChild(card);
            });

            grid.querySelectorAll('.btn-delete-emp').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    var id = btn.getAttribute('data-id');
                    deleteEmployee(id);
                });
            });
        }

        // HTTP DELETE მეთოდი JWT ტოკენით
        function deleteEmployee(id) {
            if (!confirm('ნამდვილად გსურთ ამ მომხმარებლის წაშლა?')) return;

            fetch(API_BASE_URL + '/users/' + id, {
                method: 'DELETE',
                headers: getAuthHeaders()
            })
                .then(function (response) {
                    if (response.status === 401) {
                        clearAuthSession();
                        showAuthRequiredState();
                        throw new Error('ავტორიზაცია ამოიწურა');
                    }
                    if (!response.ok) throw new Error('წაშლა ვერ შესრულდა');
                    return response.json();
                })
                .then(function () {
                    employeesList = employeesList.filter(function (u) { return String(u._id || u.id) !== String(id); });
                    renderEmployees(employeesList);
                    showEmployeeAlert('მომხმარებელი წაიშალა (HTTP DELETE მოთხოვნა გაიგზავნა წარმატებით)!', 'info');
                })
                .catch(function (err) {
                    showEmployeeAlert(err.message || 'წაშლისას დაფიქსირდა შეცდომა.', 'error');
                });
        }

        // HTTP POST მეთოდი JWT ტოკენით
        var addForm = document.getElementById('add-employee-form');
        var toggleAddBtn = document.getElementById('btn-toggle-add-form');
        var cancelAddBtn = document.getElementById('btn-cancel-add');

        if (toggleAddBtn && addForm) {
            toggleAddBtn.addEventListener('click', function () {
                var isHidden = addForm.style.display === 'none';
                addForm.style.display = isHidden ? 'block' : 'none';
                toggleAddBtn.textContent = isHidden ? '✕ ფორმის დახურვა' : '+ მომხმარებლის დამატება (POST)';
            });
        }

        if (cancelAddBtn && addForm) {
            cancelAddBtn.addEventListener('click', function () {
                addForm.style.display = 'none';
                if (toggleAddBtn) toggleAddBtn.textContent = '+ მომხმარებლის დამატება (POST)';
            });
        }

        if (addForm) {
            addForm.addEventListener('submit', function (e) {
                e.preventDefault();
                var submitBtn = document.getElementById('emp-submit-btn');
                if (submitBtn) submitBtn.disabled = true;

                var firstNameVal = document.getElementById('emp-firstname').value.trim();
                var lastNameVal = document.getElementById('emp-lastname').value.trim();
                var ageVal = Number(document.getElementById('emp-age').value);
                var positionVal = document.getElementById('emp-position').value.trim();
                var emailVal = document.getElementById('emp-email').value.trim();

                var newUserData = {
                    firstName: firstNameVal,
                    lastName: lastNameVal,
                    age: ageVal,
                    position: positionVal,
                    email: emailVal || undefined
                };

                fetch(API_BASE_URL + '/users', {
                    method: 'POST',
                    body: JSON.stringify(newUserData),
                    headers: getAuthHeaders()
                })
                    .then(function (response) {
                        if (response.status === 401) {
                            clearAuthSession();
                            showAuthRequiredState();
                            throw new Error('ავტორიზაცია ამოიწურა');
                        }
                        return response.json().then(function (data) {
                            if (!response.ok) throw new Error(data.error || 'დამატება ვერ შესრულდა');
                            return data;
                        });
                    })
                    .then(function (result) {
                        var createdUser = result.data || result;
                        employeesList.unshift(createdUser);
                        renderEmployees(employeesList);

                        addForm.reset();
                        addForm.style.display = 'none';
                        if (toggleAddBtn) toggleAddBtn.textContent = '+ მომხმარებლის დამატება (POST)';
                        showEmployeeAlert('ახალი მომხმარებელი დაემატა (HTTP POST მოთხოვნით)!', 'success');
                    })
                    .catch(function (err) {
                        showEmployeeAlert(err.message || 'დამატებისას დაფიქსირდა შეცდომა.', 'error');
                    })
                    .finally(function () {
                        if (submitBtn) submitBtn.disabled = false;
                    });
            });
        }

        // Real-time ძებნა
        var searchInput = document.getElementById('employee-search');
        if (searchInput) {
            searchInput.addEventListener('input', function (e) {
                var q = e.target.value.toLowerCase().trim();
                var filtered = employeesList.filter(function (u) {
                    var fn = u.firstName && u.firstName.toLowerCase().includes(q);
                    var ln = u.lastName && u.lastName.toLowerCase().includes(q);
                    var em = u.email && u.email.toLowerCase().includes(q);
                    var pos = u.position && u.position.toLowerCase().includes(q);
                    return fn || ln || em || pos;
                });
                renderEmployees(filtered);
            });
        }

        // მომხმარებლების სიის ავტომატური წამოღება (users.html გვერდზე)
        if (document.getElementById('employees-grid')) {
            loadEmployees();
        }

        // Gemini AI გენერაცია (users.html გვერდზე)
        var aiForm = document.getElementById('ai-generate-form');
        if (aiForm) {
            aiForm.addEventListener('submit', function (e) {
                e.preventDefault();
                var promptInput = document.getElementById('ai-prompt-input');
                var submitBtn = document.getElementById('ai-submit-btn');
                var resultBox = document.getElementById('ai-result-box');
                var promptVal = promptInput ? promptInput.value.trim() : '';
                if (!promptVal) return;

                if (submitBtn) {
                    submitBtn.disabled = true;
                    submitBtn.textContent = 'AI ამუშავებს...';
                }
                if (resultBox) {
                    resultBox.style.display = 'none';
                }

                fetch(API_BASE_URL + '/ai/generate', {
                    method: 'POST',
                    headers: getAuthHeaders(),
                    body: JSON.stringify({ prompt: promptVal })
                })
                    .then(function (response) {
                        if (response.status === 401) {
                            clearAuthSession();
                            showAuthRequiredState();
                            throw new Error('ავტორიზაცია ამოიწურა');
                        }
                        return response.json().then(function (data) {
                            if (!response.ok) throw new Error(data.error || 'გენერაცია ვერ მოხერხდა');
                            return data;
                        });
                    })
                    .then(function (data) {
                        if (resultBox) {
                            resultBox.className = 'employees-alert success';
                            resultBox.textContent = data.text;
                            resultBox.style.display = 'flex';
                        }
                    })
                    .catch(function (err) {
                        if (resultBox) {
                            resultBox.className = 'employees-alert error';
                            resultBox.textContent = err.message || 'შეცდომა AI გენერაციისას';
                            resultBox.style.display = 'flex';
                        }
                    })
                    .finally(function () {
                        if (submitBtn) {
                            submitBtn.disabled = false;
                            submitBtn.textContent = 'AI გენერაცია (Gemini)';
                        }
                    });
            });
        }

        // მენიუს გარეთ დაკლიკებისას დახურვა
        document.addEventListener('click', function (e) {
            if (!mainNav.contains(e.target) && !burgerBtn.contains(e.target)) {
                closeMobileNav();
            }
        });

        // Escape ღილაკზე დაჭერისას დახურვა
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') {
                closeMobileNav();
            }
        });
    }

});