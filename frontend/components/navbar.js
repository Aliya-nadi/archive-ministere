// Component: Navbar Header

class NavbarComponent {
  static render(pageTitle = 'Tableau de Bord') {
    const user = ApiClient.getUser() || { full_name: 'Agent', role: 'Agent' };

    const html = `
      <header class="h-16 bg-white border-b border-slate-200/80 fixed top-0 right-0 left-64 z-20 flex items-center justify-between px-8 shadow-sm">
        
        <!-- Left: Page Title & Breadcrumb -->
        <div class="flex items-center space-x-4">
          <h2 class="text-lg font-bold text-slate-800 tracking-tight">${pageTitle}</h2>
          <span class="text-slate-300">|</span>
          <span class="text-xs text-slate-500 font-medium flex items-center space-x-1">
            <i class="fas fa-shield-check text-emerald-500"></i>
            <span>Session Sécurisée Agent</span>
          </span>
        </div>

        <!-- Center: Global Quick Search Input -->
        <div class="flex-1 max-w-md mx-6">
          <form id="global-search-form" onsubmit="NavbarComponent.handleSearch(event)" class="relative">
            <input 
              id="global-search-input"
              type="text" 
              placeholder="Rechercher un arrêté, une note de service, un contrat..." 
              class="w-full pl-10 pr-4 py-2 bg-slate-100/80 hover:bg-slate-100 focus:bg-white text-xs text-slate-800 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition"
            >
            <i class="fas fa-search absolute left-3.5 top-2.5 text-slate-400 text-xs"></i>
          </form>
        </div>

        <!-- Right: Role Switcher Demo & Notifications -->
        <div class="flex items-center space-x-4">
          
          <!-- Role Switcher Quick Demo Pills -->
          <div class="hidden lg:flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-[10px] font-bold">
            <span class="px-2 text-slate-400">Rôle Demo:</span>
            <button onclick="NavbarComponent.switchRole('Agent')" class="px-2 py-1 rounded-lg transition ${user.role === 'Agent' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}">Agent</button>
            <button onclick="NavbarComponent.switchRole('Archiviste')" class="px-2 py-1 rounded-lg transition ${user.role === 'Archiviste' ? 'bg-amber-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}">Archiviste</button>
            <button onclick="NavbarComponent.switchRole('Administrateur')" class="px-2 py-1 rounded-lg transition ${user.role === 'Administrateur' ? 'bg-red-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}">Admin</button>
          </div>

          <!-- Notification Bell Button -->
          <div class="relative">
            <button id="notif-bell-btn" onclick="NotificationsComponent.togglePopover()" class="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition relative">
              <i class="fas fa-bell text-sm"></i>
              <span id="notif-badge" class="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full text-[9px] font-bold flex items-center justify-center border-2 border-white">2</span>
            </button>

            <!-- Notifications Dropdown Popover -->
            <div id="notif-popover" class="hidden absolute right-0 mt-3 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 overflow-hidden animate-fade-in">
              <div class="px-4 py-3 bg-slate-900 text-white flex items-center justify-between">
                <span class="font-bold text-xs">Notifications Ministérielles</span>
                <span class="text-[10px] bg-blue-600 text-white px-2 py-0.5 rounded-full font-bold">2 Nouvelles</span>
              </div>
              <div class="max-h-64 overflow-y-auto divide-y divide-slate-100">
                <div class="p-3 hover:bg-slate-50 transition cursor-pointer">
                  <div class="flex items-start space-x-2.5">
                    <div class="w-2 h-2 rounded-full bg-amber-500 mt-1.5 shrink-0"></div>
                    <div>
                      <p class="text-xs font-bold text-slate-800">Validation requise</p>
                      <p class="text-[11px] text-slate-600 mt-0.5">Le contrat CTR-2026-0099 exige l examen du service des archives.</p>
                      <span class="text-[9px] text-slate-400 mt-1 block">Il y a 15 minutes</span>
                    </div>
                  </div>
                </div>
                <div class="p-3 hover:bg-slate-50 transition cursor-pointer">
                  <div class="flex items-start space-x-2.5">
                    <div class="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 shrink-0"></div>
                    <div>
                      <p class="text-xs font-bold text-slate-800">OCR Terminé</p>
                      <p class="text-[11px] text-slate-600 mt-0.5">Indexation réussie pour l arrêté ARR-2026-0842.</p>
                      <span class="text-[9px] text-slate-400 mt-1 block">Il y a 1 heure</span>
                    </div>
                  </div>
                </div>
              </div>
              <div class="p-2 bg-slate-50 text-center border-t border-slate-100">
                <a href="/pages/workflow.html" class="text-[11px] font-bold text-blue-600 hover:text-blue-800">Voir toutes les tâches workflow →</a>
              </div>
            </div>
          </div>

        </div>

      </header>
    `;

    const container = document.getElementById('navbar-container');
    if (container) container.innerHTML = html;
  }

  static handleSearch(e) {
    e.preventDefault();
    const query = document.getElementById('global-search-input').value;
    if (query.trim()) {
      window.location.href = `/pages/recherche.html?q=${encodeURIComponent(query)}`;
    }
  }

  static switchRole(newRole) {
    const user = ApiClient.getUser() || {};
    user.role = newRole;
    ApiClient.setUser(user);
    window.location.reload();
  }
}

window.NavbarComponent = NavbarComponent;
