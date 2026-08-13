// Notifications helper module

class NotificationsComponent {
  static togglePopover() {
    const popover = document.getElementById('notif-popover');
    if (popover) {
      popover.classList.toggle('hidden');
    }
  }

  static toast(message, type = 'info') {
    const bgColors = {
      success: 'bg-emerald-600',
      error: 'bg-red-600',
      warning: 'bg-amber-600',
      info: 'bg-blue-600'
    };

    const icons = {
      success: 'fa-check-circle',
      error: 'fa-exclamation-triangle',
      warning: 'fa-bell',
      info: 'fa-info-circle'
    };

    const toastHTML = `
      <div class="toast-item ${bgColors[type] || bgColors.info} text-white px-4 py-3 rounded-xl shadow-2xl flex items-center space-x-3 text-xs font-semibold animate-fade-in border border-white/20">
        <i class="fas ${icons[type] || icons.info} text-base"></i>
        <span>${message}</span>
      </div>
    `;

    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'fixed bottom-6 right-6 z-50 flex flex-col space-y-2 max-w-sm';
      document.body.appendChild(container);
    }

    const elem = document.createElement('div');
    elem.innerHTML = toastHTML;
    const toastNode = elem.firstElementChild;
    container.appendChild(toastNode);

    setTimeout(() => {
      toastNode.classList.add('opacity-0', 'transition', 'duration-300');
      setTimeout(() => toastNode.remove(), 300);
    }, 4000);
  }
}

window.NotificationsComponent = NotificationsComponent;
