// Component: Sidebar Navigation

class SidebarComponent {
  static render(activePage = 'dashboard') {
    const user = ApiClient.getUser() || { full_name: 'Agent', role: 'Agent' };

    const navItems = [
      { id: 'dashboard', label: 'Tableau de Bord', icon: 'fa-chart-pie', path: '/pages/dashboard.html' },
      { id: 'recherche', label: 'Recherche Documentaire', icon: 'fa-search', path: '/pages/recherche.html' },
      { id: 'depot', label: 'Dépôt de Documents', icon: 'fa-cloud-upload-alt', path: '/pages/depot.html' },
      { id: 'archives', label: 'Gestion des Archives', icon: 'fa-folder-open', path: '/pages/archives.html' },
      { id: 'workflow', label: 'Workflow Validation', icon: 'fa-tasks', path: '/pages/workflow.html' },
      { id: 'utilisateurs', label: 'Utilisateurs & RBAC', icon: 'fa-users-cog', path: '/pages/utilisateurs.html' },
      { id: 'audit', label: 'Journal d Audit SHA-256', icon: 'fa-shield-alt', path: '/pages/audit.html' }
    ];

    const html = `
      <aside class="w-64 bg-slate-900 text-slate-300 flex flex-col h-screen fixed left-0 top-0 z-30 border-r border-slate-800 shadow-2xl">
        
        <!-- Institutional Header -->
        <div class="p-5 border-b border-slate-800 flex items-center space-x-3 bg-slate-950/50">
          <div class="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/30">
            <i class="fas fa-landmark text-lg"></i>
          </div>
          <div>
            <h1 class="font-extrabold text-white text-base tracking-tight leading-none">GED MINISTÉRIELLE</h1>
            <span class="text-[10px] text-blue-400 font-semibold tracking-wider uppercase">République Française</span>
          </div>
        </div>

        <!-- Navigation Links -->
        <nav class="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
          <div class="px-3 mb-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Navigation Principale</div>
          ${navItems.map(item => {
            const isActive = item.id === activePage;
            return `
              <a href="${item.path}" class="flex items-center space-x-3 px-3 py-2.5 rounded-xl font-medium text-xs transition duration-150 ${
                isActive 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25 font-semibold' 
                  : 'hover:bg-slate-800/80 text-slate-400 hover:text-slate-200'
              }">
                <i class="fas ${item.icon} text-base w-5 text-center ${isActive ? 'text-white' : 'text-slate-400'}"></i>
                <span>${item.label}</span>
              </a>
            `;
          }).join('')}
        </nav>

        <!-- User Role Profile Card Footer -->
        <div class="p-4 border-t border-slate-800 bg-slate-950/40">
          <div class="flex items-center justify-between mb-3 bg-slate-800/50 p-2.5 rounded-xl border border-slate-700/50">
            <div class="flex items-center space-x-2.5 overflow-hidden">
              <div class="w-8 h-8 rounded-lg bg-slate-700 text-blue-400 flex items-center justify-center font-bold text-xs">
                ${user.full_name.charAt(0)}
              </div>
              <div class="truncate">
                <p class="text-xs font-bold text-slate-200 truncate">${user.full_name}</p>
                <p class="text-[10px] text-slate-400 truncate">${user.service || 'Ministère'}</p>
              </div>
            </div>
            <span class="px-2 py-0.5 rounded text-[9px] font-extrabold uppercase ${
              user.role === 'Administrateur' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
              user.role === 'Archiviste' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
              'bg-blue-500/20 text-blue-400 border border-blue-500/30'
            }">${user.role}</span>
          </div>

          <button onclick="ApiClient.logout()" class="w-full py-2 px-3 bg-slate-800 hover:bg-red-600/20 hover:text-red-400 hover:border-red-500/30 border border-slate-700 text-slate-400 rounded-xl text-xs font-medium transition flex items-center justify-center space-x-2">
            <i class="fas fa-sign-out-alt"></i>
            <span>Déconnexion</span>
          </button>
        </div>

      </aside>
    `;

    const container = document.getElementById('sidebar-container');
    if (container) container.innerHTML = html;
  }
}

window.SidebarComponent = SidebarComponent;
