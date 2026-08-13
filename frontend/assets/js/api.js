// API Client JavaScript for GED Ministérielle

const API_BASE = '/api';

class ApiClient {
  static getToken() {
    return localStorage.getItem('ged_token');
  }

  static getUser() {
    const raw = localStorage.getItem('ged_user');
    if (!raw) {
      return {
        id: '11111111-1111-1111-1111-111111111111',
        matricule: 'AG-2024-88',
        full_name: 'Jean Dupont',
        email: 'j.dupont@ministere.gouv.fr',
        role: 'Agent',
        service: 'Direction Juridique'
      };
    }
    try {
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  static setUser(user, token) {
    if (token) localStorage.setItem('ged_token', token);
    if (user) localStorage.setItem('ged_user', JSON.stringify(user));
  }

  static logout() {
    localStorage.removeItem('ged_token');
    localStorage.removeItem('ged_user');
    window.location.href = '/pages/login.html';
  }

  static async request(endpoint, options = {}) {
    const headers = options.headers || {};
    const token = this.getToken();

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    if (!(options.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }

    const config = {
      ...options,
      headers
    };

    try {
      const response = await fetch(`${API_BASE}${endpoint}`, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors de la requête API');
      }

      return data;
    } catch (err) {
      console.error('[API Error]:', err);
      throw err;
    }
  }

  // Auth Endpoints
  static login(matricule, password, role) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ matricule, password, role })
    });
  }

  // Documents
  static getDocuments(filters = {}) {
    const params = new URLSearchParams(filters).toString();
    return this.request(`/documents?${params}`);
  }

  static getDocumentById(id) {
    return this.request(`/documents/${id}`);
  }

  static createDocument(formData) {
    return this.request('/documents', {
      method: 'POST',
      body: formData
    });
  }

  static updateDocumentVersion(id, formData) {
    return this.request(`/documents/${id}/version`, {
      method: 'PUT',
      body: formData
    });
  }

  static deleteDocument(id) {
    return this.request(`/documents/${id}`, {
      method: 'DELETE'
    });
  }

  static getExpiringArchives() {
    return this.request('/documents/expiring');
  }

  // Workflows
  static getWorkflows() {
    return this.request('/workflow');
  }

  static validateWorkflowStep(documentId, comments, action = 'APPROVE') {
    return this.request('/workflow/validate', {
      method: 'POST',
      body: JSON.stringify({ documentId, comments, action })
    });
  }

  // Users
  static getUsers() {
    return this.request('/users');
  }

  static createUser(userObj) {
    return this.request('/users', {
      method: 'POST',
      body: JSON.stringify(userObj)
    });
  }

  static updateUser(id, userObj) {
    return this.request(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(userObj)
    });
  }

  // Audit Logs
  static getAuditLogs(filters = {}) {
    const params = new URLSearchParams(filters).toString();
    return this.request(`/audit?${params}`);
  }

  static verifyAuditIntegrity() {
    return this.request('/audit/verify');
  }

  // Search
  static search(queryParams) {
    const params = new URLSearchParams(queryParams).toString();
    return this.request(`/search?${params}`);
  }
}

window.ApiClient = ApiClient;
