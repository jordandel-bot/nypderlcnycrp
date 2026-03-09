// --- authentification utilisateur avec rôles ---
let users = JSON.parse(localStorage.getItem('users')) || [];
let currentUser = localStorage.getItem('currentUser') || null;

// comptes d'administrateur permanents
if (users.length === 0) {
    users.push({ username: 'jdelhaye9@gmail.com', password: 'jordan281006', role: 'admin' });
    saveUsers();
}

function saveUsers() {
    localStorage.setItem('users', JSON.stringify(users));
}
    
function login(username, password) {
    // purge expired accounts each login attempt
    users = users.filter(u => !u.expires || Date.now() <= u.expires);
    saveUsers();

    const user = users.find(u => u.username === username && u.password === password);
    if (user) {
        currentUser = username;
        localStorage.setItem('currentUser', username);
        return true;
    }
    return false;
}


// ajoute un nouvel utilisateur avec rôle (admin/modérateur/utilisateur)
function createUser(username, password, role = 'user', expires = null) {
    if (users.some(u => u.username === username)) {
        return false;
    }
    const user = { username, password, role };
    if (expires) user.expires = expires; // timestamp
    users.push(user);
    saveUsers();
    return true;
}

// purge expired accounts on startup
users = users.filter(u => !u.expires || Date.now() <= u.expires);
saveUsers();

function getCurrentUser() {
    return users.find(u => u.username === currentUser);
}

function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    updateUI();
}

function updateUI() {
    const loginSection = document.getElementById('loginSection');
    const appContent = document.getElementById('appContent');
    const adminLink = document.getElementById('adminLink');
    const responsesLink = document.getElementById('responsesLink');
    if (currentUser) {
        loginSection.style.display = 'none';
        appContent.style.display = 'block';
        const userObj = getCurrentUser();
        if (adminLink) {
            adminLink.style.display = userObj && userObj.role === 'admin' ? 'inline-block' : 'none';
        }
        if (responsesLink) {
            responsesLink.style.display = userObj && (userObj.role === 'moderator' || userObj.role === 'admin') ? 'inline-block' : 'none';
        }
    } else {
        loginSection.style.display = 'block';
        appContent.style.display = 'none';
        if (adminLink) adminLink.style.display = 'none';
        if (responsesLink) responsesLink.style.display = 'none';
    }
}

// afficher login/inscription
window.addEventListener('DOMContentLoaded', () => {
    updateUI();
});

// Éléments liés à l'authentification
const loginForm = document.getElementById('loginForm');
const logoutBtn = document.getElementById('logoutBtn');

loginForm && loginForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;
    if (login(username, password)) {
        updateUI();
        if (typeof displayReports === 'function' && reportsUl) {
            displayReports();
        }
        alert('Connexion réussie.');
        loginForm.reset();
    } else {
        alert('Nom d\'utilisateur ou mot de passe incorrect.');
    }
});

logoutBtn && logoutBtn.addEventListener('click', function() {
    logout();
});

// New logout navigation button
const logoutBtnNav = document.getElementById('logoutBtnNav');
logoutBtnNav && logoutBtnNav.addEventListener('click', function(e) {
    e.preventDefault();
    logout();
});

// User info display
function updateUserInfo() {
    const user = getCurrentUser();
    if (user) {
        const userInfoMain = document.getElementById('userInfoMain');
        if (userInfoMain) {
            userInfoMain.textContent = `👤 ${user.username}`;
        }
    }
}

window.addEventListener('DOMContentLoaded', () => {
    updateUI();
    updateUserInfo();
});
let reports = JSON.parse(localStorage.getItem('reports')) || [];

// Éléments DOM (vérifiés s'ils existent)
const form = document.getElementById('reportForm');
const reportsUl = document.getElementById('reports');
const searchInput = document.getElementById('search');
const exportBtn = document.getElementById('exportBtn');
const importBtn = document.getElementById('importBtn');
const clearAllBtn = document.getElementById('clearAllBtn');
const printBtn = document.getElementById('printBtn');
const modal = document.getElementById('reportModal');
const modalDetails = document.getElementById('reportDetails');
const closeModal = document.querySelector('.close');

// Fonction pour afficher les rapports
function displayReports(filteredReports = reports) {
    reportsUl.innerHTML = '';
    filteredReports.forEach((report, index) => {
        const li = document.createElement('li');
        const originalIndex = reports.indexOf(report);
        li.innerHTML = `
            <div class="report-summary">
                <strong>Rapport ${originalIndex + 1}:</strong> [${report.rapportType || 'N/A'}] ${report.noms} ${report.prenoms} - ${report.date} - ${report.lieu}
                <br><small>Soumis le: ${new Date(report.timestamp).toLocaleString('fr-FR')}</small>
            </div>
            <div class="report-actions">
                <button onclick="viewReport(${originalIndex})">Voir détails</button>
                <button onclick="deleteReport(${originalIndex})">Supprimer</button>
            </div>
        `;
        reportsUl.appendChild(li);
    });
}

// Fonction pour voir les détails d'un rapport
function viewReport(index) {
    const report = reports[index];
    modalDetails.innerHTML = `
        <p><strong>Type de rapport:</strong> ${report.rapportType || 'N/A'}</p>

        <h3>Informations de l'officier</h3>
        <p><strong>Noms:</strong> ${report.noms}</p>
        <p><strong>Prénoms:</strong> ${report.prenoms}</p>
        <p><strong>Age:</strong> ${report.age}</p>
        <p><strong>Sexe:</strong> ${report.sexe}</p>
        <p><strong>Grade:</strong> ${report.grade}</p>
        <p><strong>Unités:</strong> ${report.unites}</p>

        <h3>Informations de l'incident</h3>
        <p><strong>Date:</strong> ${report.date}</p>
        <p><strong>Heure:</strong> ${report.heure}</p>
        <p><strong>Lieu:</strong> ${report.lieu}</p>
        <p><strong>Type d'incident:</strong> ${report.type_incident}</p>
        <p><strong>Description:</strong> ${report.description}</p>

        <h3>Actions prises</h3>
        <p><strong>Actions:</strong> ${report.actions}</p>
        <p><strong>Résultat:</strong> ${report.resultat}</p>

        <h3>Informations supplémentaires</h3>
        <p><strong>Témoins:</strong> ${report.temoins || 'N/A'}</p>
        <p><strong>Preuves:</strong> ${report.preuves || 'N/A'}</p>
        <p><strong>Commentaires:</strong> ${report.commentaires || 'N/A'}</p>

        <h3>Signature de l'officier</h3>
        <p><strong>Signature:</strong> ${report.signature}</p>
        <p><strong>Date de signature:</strong> ${report.date_signature}</p>
        <p><strong>Soumis le:</strong> ${new Date(report.timestamp).toLocaleString('fr-FR')}</p>
    `;
    modal.style.display = 'block';
}

// Fonction pour supprimer un rapport
function deleteReport(index) {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce rapport ?')) {
        reports.splice(index, 1);
        localStorage.setItem('reports', JSON.stringify(reports));
        displayReports();
    }
}

// Fonction de recherche
function searchReports() {
    const query = searchInput.value.toLowerCase();
    const filtered = reports.filter(report =>
        Object.values(report).some(value =>
            value && value.toString().toLowerCase().includes(query)
        )
    );
    displayReports(filtered);
}

// Fonction d'export
function exportReports() {
    const data = JSON.stringify(reports, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rapports_nypd_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Fonction d'import
function importReports() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = e => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = event => {
                try {
                    const importedReports = JSON.parse(event.target.result);
                    if (Array.isArray(importedReports)) {
                        reports = [...reports, ...importedReports];
                        localStorage.setItem('reports', JSON.stringify(reports));
                        displayReports();
                        alert('Rapports importés avec succès !');
                    } else {
                        alert('Format de fichier invalide.');
                    }
                } catch (error) {
                    alert('Erreur lors de l\'importation : ' + error.message);
                }
            };
            reader.readAsText(file);
        }
    };
    input.click();
}

// Fonction pour effacer tous les rapports
function clearAllReports() {
    if (confirm('Êtes-vous sûr de vouloir effacer tous les rapports ? Cette action est irréversible.')) {
        reports = [];
        localStorage.removeItem('reports');
        displayReports();
    }
}

// Fonction d'impression
function printForm() {
    window.print();
}

// Validation personnalisée du formulaire
function validateForm() {
    const age = parseInt(form.age.value);
    if (age < 18 || age > 70) {
        alert('L\'âge doit être entre 18 et 70 ans.');
        return false;
    }
    const today = new Date().toISOString().split('T')[0];
    if (form.date.value > today) {
        alert('La date de l\'incident ne peut pas être dans le futur.');
        return false;
    }
    if (form.date_signature.value > today) {
        alert('La date de signature ne peut pas être dans le futur.');
        return false;
    }
    return true;
}

// Gestionnaire d'événement pour la soumission du formulaire
form && form.addEventListener('submit', function(e) {
    e.preventDefault();
    if (validateForm()) {
        const formData = new FormData(this);
        const report = {};
        for (let [key, value] of formData.entries()) {
            report[key] = value;
        }
        report.timestamp = new Date().toISOString();
        reports.push(report);
        localStorage.setItem('reports', JSON.stringify(reports));
        if (reportsUl) {
            displayReports();
        }
        this.reset();
        alert('Rapport envoyé avec succès !');
    }
});

// Événements pour les contrôles (page principale uniquement)
searchInput && searchInput.addEventListener('input', searchReports);
exportBtn && exportBtn.addEventListener('click', exportReports);
importBtn && importBtn.addEventListener('click', importReports);
clearAllBtn && clearAllBtn.addEventListener('click', clearAllReports);
printBtn && printBtn.addEventListener('click', printForm);

// Fermer la modal
closeModal && (closeModal.onclick = () => modal.style.display = 'none');
modal && (window.onclick = event => {
    if (event.target === modal) {
        modal.style.display = 'none';
    }
});

// Afficher les rapports au chargement de la page si l'utilisateur est connecté
if (currentUser && reportsUl) {
    displayReports();
}

// ===== GESTION PROFIL ET MENU DROPDOWN =====

// Charger le profil utilisateur
function loadUserProfile() {
    const user = getCurrentUser();
    if (!user) return;
    
    const profile = JSON.parse(localStorage.getItem('userProfile_' + user.username)) || {};
    
    document.getElementById('profileUsernameDisplay').value = user.username;
    document.getElementById('profileRoleDisplay').value = user.role;
    document.getElementById('profileEmail').value = profile.email || '';
    document.getElementById('profilePhone').value = profile.phone || '';
    document.getElementById('profileBio').value = profile.bio || '';
}

// Afficher le dropdown du profil
function toggleProfileDropdown(menuId) {
    const dropdown = document.getElementById('profileDropdown' + menuId);
    if (dropdown) {
        dropdown.classList.toggle('active');
    }
}

// Fermer tous les dropdowns quand on clique ailleurs
document.addEventListener('click', function(event) {
    ['', '2', '3'].forEach(id => {
        const menu = document.getElementById('profileMenu' + id);
        const dropdown = document.getElementById('profileDropdown' + id);
        if (menu && dropdown && !menu.contains(event.target)) {
            dropdown.classList.remove('active');
        }
    });
});

// Ouvrir le menu profil
document.addEventListener('DOMContentLoaded', function() {
    ['profileMenu', 'profileMenu2', 'profileMenu3'].forEach(id => {
        const menu = document.getElementById(id);
        if (menu) {
            menu.addEventListener('click', function(e) {
                e.stopPropagation();
                const menuNum = id.replace('profileMenu', '');
                toggleProfileDropdown(menuNum);
            });
        }
    });
});

// Ouvrir le modal de profil
function openProfileModal() {
    const profileModal = document.getElementById('profileModal');
    if (profileModal) {
        profileModal.classList.add('active');
        loadUserProfile();
    }
    // Fermer le dropdown aussi
    ['', '2', '3'].forEach(id => {
        const dropdown = document.getElementById('profileDropdown' + id);
        if (dropdown) dropdown.classList.remove('active');
    });
}

// Fermer le modal de profil
function closeProfileModal() {
    const profileModal = document.getElementById('profileModal');
    if (profileModal) {
        profileModal.classList.remove('active');
    }
}

// Sauvegarder le profil
function saveProfile() {
    const user = getCurrentUser();
    if (!user) return;
    
    const profile = {
        email: document.getElementById('profileEmail').value,
        phone: document.getElementById('profilePhone').value,
        bio: document.getElementById('profileBio').value,
        updated: new Date().toLocaleString('fr-FR')
    };
    
    localStorage.setItem('userProfile_' + user.username, JSON.stringify(profile));
    alert('✅ Profil sauvegardé avec succès!');
    closeProfileModal();
}

// Ouvrir le modal de changement de mot de passe
function changePassword() {
    const passwordModal = document.getElementById('passwordModal');
    if (passwordModal) {
        passwordModal.classList.add('active');
    }
    // Fermer le dropdown aussi
    ['', '2', '3'].forEach(id => {
        const dropdown = document.getElementById('profileDropdown' + id);
        if (dropdown) dropdown.classList.remove('active');
    });
}

// Fermer le modal de changement de mot de passe
function closePasswordModal() {
    const passwordModal = document.getElementById('passwordModal');
    if (passwordModal) {
        passwordModal.classList.remove('active');
    }
}

// Mettre à jour le mot de passe
function updatePassword() {
    const user = getCurrentUser();
    if (!user) return;
    
    const oldPassword = document.getElementById('oldPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    if (!oldPassword || !newPassword || !confirmPassword) {
        alert('⚠️ Tous les champs sont requis');
        return;
    }
    
    if (oldPassword !== user.password) {
        alert('❌ Ancien mot de passe incorrect');
        return;
    }
    
    if (newPassword !== confirmPassword) {
        alert('❌ Les nouveaux mots de passe ne correspondent pas');
        return;
    }
    
    if (newPassword.length < 5) {
        alert('❌ Le mot de passe doit contenir au moins 5 caractères');
        return;
    }
    
    user.password = newPassword;
    saveUsers();
    alert('✅ Mot de passe mis à jour avec succès!');
    closePasswordModal();
    
    // Réinitialiser les champs
    document.getElementById('oldPassword').value = '';
    document.getElementById('newPassword').value = '';
    document.getElementById('confirmPassword').value = '';
}

// Mettre à jour l'affichage du profil dans le menu
function updateProfileDisplay() {
    const user = getCurrentUser();
    if (!user) return;
    
    const firstLetter = user.username.charAt(0).toUpperCase();
    const profile = JSON.parse(localStorage.getItem('userProfile_' + user.username)) || {};
    
    ['Avatar', 'Avatar2', 'Avatar3'].forEach(id => {
        const avatar = document.getElementById('profile' + id);
        if (avatar) avatar.textContent = firstLetter;
    });
    
    ['Username', 'Username2', 'Username3'].forEach(id => {
        const username = document.getElementById('profile' + id);
        if (username) username.textContent = user.username;
    });
    
    ['Role', 'Role2', 'Role3'].forEach(id => {
        const role = document.getElementById('profile' + id);
        if (role) role.textContent = '🎭 Rôle: ' + (user.role === 'admin' ? 'Administrateur' : user.role === 'moderator' ? 'Modérateur' : 'Utilisateur');
    });
}

// Initialiser le profil au chargement
window.addEventListener('DOMContentLoaded', function() {
    updateProfileDisplay();
    updateUserInfo();
    // Afficher le menu profil si connecté
    const user = getCurrentUser();
    if (user) {
        ['profileMenu', 'profileMenu2', 'profileMenu3'].forEach(id => {
            const menu = document.getElementById(id);
            if (menu) menu.style.display = 'flex';
        });
    }
});

/* ===== FORMULAIRES DE RAPPORT PAR CATÉGORIE ===== */

function selectReportType(type, element) {
    // Mettre à jour le type de rapport
    document.getElementById('rapportType').value = type;
    
    // Activer le bouton cliqué
    document.querySelectorAll('.type-option').forEach(opt => {
        opt.classList.remove('active');
    });
    element.classList.add('active');
    
    // Afficher/masquer les formulaires appropriés
    document.getElementById('incidentForm').style.display = type === 'Incident' ? 'block' : 'none';
    document.getElementById('patrolleForm').style.display = type === 'Patrouille' ? 'block' : 'none';
    document.getElementById('interventionForm').style.display = type === 'Intervention' ? 'block' : 'none';
}