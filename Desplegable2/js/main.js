// main.js - Auth, estado, navegación y CSV
document.addEventListener('DOMContentLoaded', () => {
  const registerForm = document.getElementById('register-form');
  const loginForm = document.getElementById('login-form');
  const mainContent = document.getElementById('main-content');
  const authSection = document.getElementById('auth-section');

  // Contenedores de opciones específicos por rol
  const iso9001UserOptions = document.getElementById('iso9001-user-options');
  const iso27001UserOptions = document.getElementById('iso27001-user-options');
  const iso9001AuditorOptions = document.getElementById('iso9001-auditor-options');
  const iso27001AuditorOptions = document.getElementById('iso27001-auditor-options');

  const showRegister = document.getElementById('show-register');
  const showLogin = document.getElementById('show-login');
  const logoutBtn = document.getElementById('logout-btn');

  // Función de utilería para exportar a CSV
  function exportToCsv(filename, records) {
    if (records.length === 0) {
        alert("No hay registros de auditoría para exportar.");
        return;
    }
    // Generar cabeceras y filas, usando ';' como delimitador para compatibilidad regional
    const headers = ["Documento", "Fecha Carga", "Usuario", "Auditor", "Estado", "Fecha Auditoría", "Notas"];
    const rows = [headers];

    records.forEach(a => {
        // Asegurar que no hay punto y coma en las notas para evitar problemas de formato CSV
        const safeNotes = (a.notes || "").replace(/;/g, ','); 
        rows.push([
            a.docName,
            a.dateUploaded,
            a.uploader,
            a.auditor,
            a.status,
            a.dateAudit,
            safeNotes
        ]);
    });

    const csvContent = "data:text/csv;charset=utf-8," + rows.map(e => e.join(";")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link); 
    link.click();
    document.body.removeChild(link);
  }

  // Eventos de exportación CSV
  const export9001 = document.getElementById('export-iso9001');
  if (export9001) {
    export9001.onclick = () => {
        const audits = JSON.parse(localStorage.getItem('auditRecords_iso9001') || '[]');
        exportToCsv("Auditorias_ISO9001.csv", audits);
    };
  }

  const export27001 = document.getElementById('export-iso27001');
  if (export27001) {
    export27001.onclick = () => {
        const audits = JSON.parse(localStorage.getItem('auditRecords_iso27001') || '[]');
        exportToCsv("Auditorias_ISO27001.csv", audits);
    };
  }

  // --- 🔒 Mantener sesión activa ---
  const currentUser = JSON.parse(localStorage.getItem('currentUser'));
  if (currentUser) {
    authSection.classList.add('hidden');
    mainContent.classList.remove('hidden');

    // Mostrar el bloque del usuario (arriba a la derecha)
    const userInfo = document.getElementById('user-info');
    const userName = document.getElementById('user-name');
    if (userName && userInfo) {
      userName.innerText = `${currentUser.user} (${currentUser.role})`;
      userInfo.style.display = 'flex';
    }
    _enterApp(); // Ejecutar lógica de navegación
  }

  // Toggle forms
  showRegister.addEventListener('click', (e) => {
    e.preventDefault();
    loginForm.classList.add('hidden');
    registerForm.classList.remove('hidden');
  });

  showLogin.addEventListener('click', (e) => {
    e.preventDefault();
    registerForm.classList.add('hidden');
    loginForm.classList.remove('hidden');
  });

  // Registro
  registerForm.onsubmit = (e) => {
    e.preventDefault();
    const user = document.getElementById('reg-usuario').value.trim();
    const pass = document.getElementById('reg-password').value.trim();
    const role = document.getElementById('reg-role').value;

    if (!user || !pass || !role) {
      alert('Completa todos los campos');
      return;
    }
    // NOTA: Se asume que solo hay un usuario registrado para simplificar el ejemplo
    localStorage.setItem('userData', JSON.stringify({ user, pass, role })); 
    alert('Usuario registrado. Ya puedes iniciar sesión.');
    registerForm.reset();
    registerForm.classList.add('hidden');
    loginForm.classList.remove('hidden');
  };

  // Login
  loginForm.onsubmit = (e) => {
    e.preventDefault();
    const user = document.getElementById('login-usuario').value.trim();
    const pass = document.getElementById('login-password').value.trim();
    const data = JSON.parse(localStorage.getItem('userData'));

    if (!data || data.user !== user || data.pass !== pass) {
      document.getElementById('login-error').innerText = 'Usuario o contraseña incorrectos.';
      return;
    }

    // Guardar sesión actual
    localStorage.setItem('currentUser', JSON.stringify({ user: data.user, role: data.role }));
    _enterApp();
  };

  function _enterApp() {
    const cur = JSON.parse(localStorage.getItem('currentUser'));
    authSection.classList.add('hidden');
    mainContent.classList.remove('hidden');

    // Mostrar info del usuario arriba a la derecha
    const userInfo = document.getElementById('user-info');
    const userName = document.getElementById('user-name');
    if (userInfo && userName) {
      userName.innerText = `${cur.user} (${cur.role})`;
      userInfo.style.display = 'flex';
    }

    // Ocultar todas las opciones al inicio
    [iso9001UserOptions, iso27001UserOptions, iso9001AuditorOptions, iso27001AuditorOptions].forEach(el => {
        if (el) el.classList.add('hidden');
    });

    // Navegación ISO por rol
    document.getElementById('btn-iso9001').onclick = () => {
      // Oculta opciones de ISO 27001
      if (iso27001UserOptions) iso27001UserOptions.classList.add('hidden');
      if (iso27001AuditorOptions) iso27001AuditorOptions.classList.add('hidden');

      // Muestra las opciones correctas de ISO 9001
      if (cur.role === 'usuario') {
        if (iso9001UserOptions) {
            iso9001UserOptions.classList.toggle('hidden');
            if (iso9001AuditorOptions) iso9001AuditorOptions.classList.add('hidden');
        }
      } else if (cur.role === 'auditor') {
        if (iso9001AuditorOptions) {
            iso9001AuditorOptions.classList.toggle('hidden');
            if (iso9001UserOptions) iso9001UserOptions.classList.add('hidden');
        }
      }
    };

    document.getElementById('btn-iso27001').onclick = () => {
      // Oculta opciones de ISO 9001
      if (iso9001UserOptions) iso9001UserOptions.classList.add('hidden');
      if (iso9001AuditorOptions) iso9001AuditorOptions.classList.add('hidden');

      // Muestra las opciones correctas de ISO 27001
      if (cur.role === 'usuario') {
        if (iso27001UserOptions) {
            iso27001UserOptions.classList.toggle('hidden');
            if (iso27001AuditorOptions) iso27001AuditorOptions.classList.add('hidden');
        }
      } else if (cur.role === 'auditor') {
        if (iso27001AuditorOptions) {
            iso27001AuditorOptions.classList.toggle('hidden');
            if (iso27001UserOptions) iso27001UserOptions.classList.add('hidden');
        }
      }
    };
  }

  // Logout
  logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('currentUser');
    window.location.reload();
  });
});