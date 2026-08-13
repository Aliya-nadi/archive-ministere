const crypto = require('crypto');
const { Pool } = require('pg');

// Database Pool Config for PostgreSQL
const pgPool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'ged_ministerielle',
  password: process.env.DB_PASSWORD || 'postgres',
  port: process.env.DB_PORT || 5432,
});

// In-Memory Stateful Engine Fallback
let isPgConnected = false;

// Initial Seed Data for local standalone execution
const memoryStore = {
  users: [
    {
      id: '11111111-1111-1111-1111-111111111111',
      matricule: 'AG-2024-88',
      full_name: 'Jean Dupont',
      email: 'j.dupont@ministere.gouv.fr',
      role: 'Agent',
      role_id: 1,
      service: 'Direction Juridique',
      status: 'ACTIVE',
      created_at: '2024-01-15T08:30:00Z',
      last_login: '2026-08-08T10:12:00Z'
    },
    {
      id: '22222222-2222-2222-2222-222222222222',
      matricule: 'ARC-2024-05',
      full_name: 'Marie Curie',
      email: 'm.curie@ministere.gouv.fr',
      role: 'Archiviste',
      role_id: 2,
      service: 'Service des Archives',
      status: 'ACTIVE',
      created_at: '2024-02-01T09:00:00Z',
      last_login: '2026-08-08T14:45:00Z'
    },
    {
      id: '33333333-3333-3333-3333-333333333333',
      matricule: 'ADM-2024-01',
      full_name: 'Alexandre Benalla',
      email: 'admin@ministere.gouv.fr',
      role: 'Administrateur',
      role_id: 3,
      service: 'Direction des Systèmes d Information',
      status: 'ACTIVE',
      created_at: '2023-11-10T11:20:00Z',
      last_login: '2026-08-08T16:20:00Z'
    }
  ],

  documents: [
    {
      id: 'doc-001',
      reference: 'ARR-2026-0842',
      title: 'Arrêté ministériel portant organisation des services d archives nationales',
      description: 'Définition du cadre réglementaire de la dématérialisation et de l indexation souveraine.',
      service_emitter: 'Direction Juridique',
      document_type: 'Arrêté',
      confidentiality: 'PUBLIC',
      current_version: '1.0',
      file_path: '/uploads/sample_arrete.pdf',
      file_size: 2458900,
      file_extension: 'PDF',
      status: 'VALIDE',
      author_id: '11111111-1111-1111-1111-111111111111',
      author_name: 'Jean Dupont',
      ocr_status: 'TERMINE',
      ocr_text: 'ARRETE MINISTERIEL N 2026-0842 Relative aux protocoles de securite administrative.',
      created_at: '2026-08-01T10:00:00Z',
      updated_at: '2026-08-02T14:30:00Z',
      expiration_date: '2036-08-01',
      retention_years: 10
    },
    {
      id: 'doc-002',
      reference: 'NOT-2026-0112',
      title: 'Note de service relative à l hygiène informatique et à la gestion des habilitations',
      description: 'Directives ministérielles sur le renouvellement des accès et la revue annuelle des droits.',
      service_emitter: 'Direction des Systèmes d Information',
      document_type: 'Note de service',
      confidentiality: 'INTERNE',
      current_version: '1.1',
      file_path: '/uploads/sample_note.pdf',
      file_size: 1120400,
      file_extension: 'PDF',
      status: 'VALIDE',
      author_id: '33333333-3333-3333-3333-333333333333',
      author_name: 'Alexandre Benalla',
      ocr_status: 'TERMINE',
      ocr_text: 'NOTE INTERNE DSI. Securite des reseaux et habilitations RBAC.',
      created_at: '2026-08-03T11:15:00Z',
      updated_at: '2026-08-04T09:20:00Z',
      expiration_date: '2029-08-03',
      retention_years: 3
    },
    {
      id: 'doc-003',
      reference: 'CTR-2026-0099',
      title: 'Contrat d infrastructure cloud souverain interministériel',
      description: 'Marche public d hébergement haute sécurité certifié SecNumCloud pour les données gouvernementales.',
      service_emitter: 'Service de la Commande Publique',
      document_type: 'Contrat',
      confidentiality: 'RESTREINT',
      current_version: '2.0',
      file_path: '/uploads/sample_contrat.pdf',
      file_size: 5410900,
      file_extension: 'PDF',
      status: 'EN_ATTENTE_VALIDATION',
      author_id: '11111111-1111-1111-1111-111111111111',
      author_name: 'Jean Dupont',
      ocr_status: 'TERMINE',
      ocr_text: 'CONTRAT FRAMEWORK CLOUD SOUVERAIN N CTR-2026-0099.',
      created_at: '2026-08-06T15:45:00Z',
      updated_at: '2026-08-06T15:45:00Z',
      expiration_date: '2041-08-06',
      retention_years: 15
    },
    {
      id: 'doc-004',
      reference: 'DEC-2026-0015',
      title: 'Décret réglementaire relatif à la protection des infrastructures critiques',
      description: 'Cadre normatif de niveau stratégique restreint à l administration et aux armées.',
      service_emitter: 'Secrétariat Général',
      document_type: 'Décret',
      confidentiality: 'CONFIDENTIEL DÉFENSE',
      current_version: '1.0',
      file_path: '/uploads/sample_decret.pdf',
      file_size: 8900400,
      file_extension: 'PDF',
      status: 'EN_ATTENTE_VALIDATION',
      author_id: '22222222-2222-2222-2222-222222222222',
      author_name: 'Marie Curie',
      ocr_status: 'INDEXATION',
      ocr_text: 'DECRET CONFIDENTIEL DEFENSE. PROTECTION STRATEGIQUE ET VIGILANCE INTERADMINISTRATIVE.',
      created_at: '2026-08-07T08:10:00Z',
      updated_at: '2026-08-07T08:10:00Z',
      expiration_date: '2056-08-07',
      retention_years: 30
    }
  ],

  documentVersions: [
    {
      id: 'ver-001',
      document_id: 'doc-001',
      version_number: '1.0',
      file_path: '/uploads/sample_arrete.pdf',
      file_size: 2458900,
      created_by: '11111111-1111-1111-1111-111111111111',
      author_name: 'Jean Dupont',
      comment: 'Dépôt de la version initiale d arrêté',
      created_at: '2026-08-01T10:00:00Z'
    },
    {
      id: 'ver-002',
      document_id: 'doc-002',
      version_number: '1.0',
      file_path: '/uploads/sample_note_v1.pdf',
      file_size: 1050000,
      created_by: '33333333-3333-3333-3333-333333333333',
      author_name: 'Alexandre Benalla',
      comment: 'Brouillon initial note de service',
      created_at: '2026-08-03T11:15:00Z'
    },
    {
      id: 'ver-003',
      document_id: 'doc-002',
      version_number: '1.1',
      file_path: '/uploads/sample_note.pdf',
      file_size: 1120400,
      created_by: '33333333-3333-3333-3333-333333333333',
      author_name: 'Alexandre Benalla',
      comment: 'Mise à jour suite aux observations de l archiviste',
      created_at: '2026-08-04T09:20:00Z'
    }
  ],

  workflows: [
    {
      id: 'wf-001',
      document_id: 'doc-003',
      document_title: 'Contrat d infrastructure cloud souverain interministériel',
      document_reference: 'CTR-2026-0099',
      current_step: 2,
      total_steps: 4,
      status: 'EN_COURS',
      created_at: '2026-08-06T15:45:00Z',
      steps: [
        {
          step_number: 1,
          name: 'Document Déposé',
          role_required: 'Agent',
          validator_name: 'Jean Dupont',
          status: 'VALIDE',
          comments: 'Conforme aux règles de dépôt',
          signature_hash: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
          signed_at: '2026-08-06T15:45:00Z'
        },
        {
          step_number: 2,
          name: 'Chef de Service',
          role_required: 'Agent',
          validator_name: 'En attente',
          status: 'EN_COURS',
          comments: null,
          signature_hash: null,
          signed_at: null
        },
        {
          step_number: 3,
          name: 'Directeur',
          role_required: 'Administrateur',
          validator_name: 'En attente',
          status: 'EN_ATTENTE',
          comments: null,
          signature_hash: null,
          signed_at: null
        },
        {
          step_number: 4,
          name: 'Archiviste Général',
          role_required: 'Archiviste',
          validator_name: 'En attente',
          status: 'EN_ATTENTE',
          comments: null,
          signature_hash: null,
          signed_at: null
        }
      ]
    }
  ],

  auditLogs: [],

  notifications: [
    {
      id: 'notif-1',
      user_id: '22222222-2222-2222-2222-222222222222',
      title: 'Validation requise',
      message: 'Le document CTR-2026-0099 exige votre examen d archiviste.',
      type: 'WARNING',
      is_read: false,
      created_at: '2026-08-08T12:00:00Z'
    },
    {
      id: 'notif-2',
      user_id: '11111111-1111-1111-1111-111111111111',
      title: 'Indexation terminée',
      message: 'L OCR du document ARR-2026-0842 s est déroulé avec succès.',
      type: 'SUCCESS',
      is_read: true,
      created_at: '2026-08-08T09:30:00Z'
    }
  ]
};

// Initialize Cryptographic SHA-256 Chain Audit Logs
function initializeGenesisAuditLogs() {
  let prevHash = '0000000000000000000000000000000000000000000000000000000000000000';
  
  const seedEvents = [
    {
      timestamp: '2026-08-08T08:00:00Z',
      user_id: '33333333-3333-3333-3333-333333333333',
      user_matricule: 'ADM-2024-01',
      user_name: 'Alexandre Benalla',
      action_type: 'CONNEXION',
      document_id: null,
      document_reference: '-',
      ip_address: '192.168.1.10'
    },
    {
      timestamp: '2026-08-08T09:15:00Z',
      user_id: '11111111-1111-1111-1111-111111111111',
      user_matricule: 'AG-2024-88',
      user_name: 'Jean Dupont',
      action_type: 'CONSULTATION',
      document_id: 'doc-001',
      document_reference: 'ARR-2026-0842',
      ip_address: '192.168.1.45'
    },
    {
      timestamp: '2026-08-08T10:30:00Z',
      user_id: '11111111-1111-1111-1111-111111111111',
      user_matricule: 'AG-2024-88',
      user_name: 'Jean Dupont',
      action_type: 'TELECHARGEMENT',
      document_id: 'doc-001',
      document_reference: 'ARR-2026-0842',
      ip_address: '192.168.1.45'
    },
    {
      timestamp: '2026-08-08T14:45:00Z',
      user_id: '22222222-2222-2222-2222-222222222222',
      user_matricule: 'ARC-2024-05',
      user_name: 'Marie Curie',
      action_type: 'VALIDATION',
      document_id: 'doc-003',
      document_reference: 'CTR-2026-0099',
      ip_address: '192.168.1.102'
    }
  ];

  seedEvents.forEach((evt, idx) => {
    const logData = `${evt.timestamp}|${evt.user_matricule}|${evt.action_type}|${evt.document_reference}|${evt.ip_address}|${prevHash}`;
    const currentHash = crypto.createHash('sha256').update(logData).digest('hex');
    
    memoryStore.auditLogs.push({
      id: idx + 1,
      ...evt,
      previous_hash: prevHash,
      current_hash: currentHash
    });

    prevHash = currentHash;
  });
}

initializeGenesisAuditLogs();

// Helper to record new audit log with tamper-evident hash chaining
function recordAuditLog({ user_id, user_matricule, user_name, action_type, document_id, document_reference, ip_address }) {
  const lastLog = memoryStore.auditLogs[memoryStore.auditLogs.length - 1];
  const previousHash = lastLog ? lastLog.current_hash : '0000000000000000000000000000000000000000000000000000000000000000';
  const timestamp = new Date().toISOString();
  
  const rawString = `${timestamp}|${user_matricule || 'ANONYMOUS'}|${action_type}|${document_reference || '-'}|${ip_address || '127.0.0.1'}|${previousHash}`;
  const currentHash = crypto.createHash('sha256').update(rawString).digest('hex');

  const newLog = {
    id: memoryStore.auditLogs.length + 1,
    timestamp,
    user_id,
    user_matricule,
    user_name,
    action_type,
    document_id,
    document_reference,
    ip_address: ip_address || '127.0.0.1',
    previous_hash: previousHash,
    current_hash: currentHash
  };

  memoryStore.auditLogs.push(newLog);
  return newLog;
}

module.exports = {
  pgPool,
  memoryStore,
  recordAuditLog
};
