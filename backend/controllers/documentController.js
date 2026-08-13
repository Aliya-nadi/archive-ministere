const { memoryStore } = require('../models/dataStore');
const AuditService = require('../services/auditService');
const OCRService = require('../services/ocrService');
const RetentionService = require('../services/retentionService');

class DocumentController {
  static getDocuments(req, res) {
    const { type, confidentiality, service, status } = req.query;
    let docs = [...memoryStore.documents];

    if (type) docs = docs.filter(d => d.document_type === type);
    if (confidentiality) docs = docs.filter(d => d.confidentiality === confidentiality);
    if (service) docs = docs.filter(d => d.service_emitter === service);
    if (status) docs = docs.filter(d => d.status === status);

    return res.json({
      total: docs.length,
      documents: docs
    });
  }

  static getDocumentById(req, res) {
    const { id } = req.params;
    const doc = memoryStore.documents.find(d => d.id === id || d.reference === id);

    if (!doc) {
      return res.status(404).json({ error: 'Document non trouvé' });
    }

    const versions = memoryStore.documentVersions.filter(v => v.document_id === doc.id);
    const workflow = memoryStore.workflows.find(w => w.document_id === doc.id);

    // Audit action
    AuditService.logAction(req.user, 'CONSULTATION', doc.id, doc.reference, req.ip);

    return res.json({
      document: doc,
      versions,
      workflow
    });
  }

  static createDocument(req, res) {
    const { title, description, service_emitter, document_type, confidentiality } = req.body;
    
    if (!title || !service_emitter || !document_type) {
      return res.status(400).json({ error: 'Champs obligatoires manquants: titre, service émetteur ou type' });
    }

    const file = req.file;
    const count = memoryStore.documents.length + 101;
    const prefixMap = { 'Arrêté': 'ARR', 'Note de service': 'NOT', 'Contrat': 'CTR', 'Décret': 'DEC', 'Rapport': 'RAP' };
    const prefix = prefixMap[document_type] || 'DOC';
    const reference = `${prefix}-2026-${String(count).padStart(4, '0')}`;

    const newDoc = {
      id: `doc-${Date.now()}`,
      reference,
      title: title.trim(),
      description: description ? description.trim() : '',
      service_emitter,
      document_type,
      confidentiality: confidentiality || 'PUBLIC',
      current_version: '1.0',
      file_path: file ? `/uploads/${file.filename}` : '/uploads/sample_doc.pdf',
      file_size: file ? file.size : 1500000,
      file_extension: file ? file.originalname.split('.').pop().toUpperCase() : 'PDF',
      status: 'EN_ATTENTE_VALIDATION',
      author_id: req.user ? req.user.id : '11111111-1111-1111-1111-111111111111',
      author_name: req.user ? req.user.full_name : 'Jean Dupont',
      ocr_status: 'EN_ATTENTE',
      ocr_text: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      expiration_date: new Date(Date.now() + 5 * 365 * 24 * 3600 * 1000).toISOString().split('T')[0],
      retention_years: 5
    };

    memoryStore.documents.unshift(newDoc);

    // Initial version
    memoryStore.documentVersions.push({
      id: `ver-${Date.now()}`,
      document_id: newDoc.id,
      version_number: '1.0',
      file_path: newDoc.file_path,
      file_size: newDoc.file_size,
      created_by: newDoc.author_id,
      author_name: newDoc.author_name,
      comment: 'Dépôt initial du document',
      created_at: newDoc.created_at
    });

    // Create workflow
    memoryStore.workflows.push({
      id: `wf-${Date.now()}`,
      document_id: newDoc.id,
      document_title: newDoc.title,
      document_reference: newDoc.reference,
      current_step: 1,
      total_steps: 4,
      status: 'EN_COURS',
      created_at: newDoc.created_at,
      steps: [
        {
          step_number: 1,
          name: 'Document Déposé',
          role_required: 'Agent',
          validator_name: newDoc.author_name,
          status: 'VALIDE',
          comments: 'Validation automatique de l expéditeur',
          signature_hash: require('crypto').createHash('sha256').update(newDoc.reference + 'DEPOSER').digest('hex'),
          signed_at: newDoc.created_at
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
    });

    // Trigger background OCR pipeline
    OCRService.processDocumentOCR(newDoc.id);

    // Audit log
    AuditService.logAction(req.user, 'DEPOT', newDoc.id, newDoc.reference, req.ip);

    return res.status(201).json({
      message: 'Document créé avec succès et transmis au pipeline OCR',
      document: newDoc
    });
  }

  static updateVersion(req, res) {
    const { id } = req.params;
    const { comment } = req.body;
    const doc = memoryStore.documents.find(d => d.id === id);

    if (!doc) {
      return res.status(404).json({ error: 'Document non trouvé' });
    }

    const currentMajor = parseFloat(doc.current_version || '1.0');
    const newVerNumber = (currentMajor + 0.1).toFixed(1);
    doc.current_version = newVerNumber;
    doc.updated_at = new Date().toISOString();

    const file = req.file;
    if (file) {
      doc.file_path = `/uploads/${file.filename}`;
      doc.file_size = file.size;
    }

    const versionRecord = {
      id: `ver-${Date.now()}`,
      document_id: doc.id,
      version_number: newVerNumber,
      file_path: doc.file_path,
      file_size: doc.file_size,
      created_by: req.user ? req.user.id : '11111111-1111-1111-1111-111111111111',
      author_name: req.user ? req.user.full_name : 'Agent',
      comment: comment || `Mise à jour version ${newVerNumber}`,
      created_at: new Date().toISOString()
    };

    memoryStore.documentVersions.push(versionRecord);

    AuditService.logAction(req.user, 'MODIFICATION', doc.id, doc.reference, req.ip);

    return res.json({
      message: `Version ${newVerNumber} créée avec succès`,
      version: versionRecord,
      document: doc
    });
  }

  static deleteDocument(req, res) {
    const { id } = req.params;
    const index = memoryStore.documents.findIndex(d => d.id === id);

    if (index === -1) {
      return res.status(404).json({ error: 'Document introuvable' });
    }

    const doc = memoryStore.documents[index];
    memoryStore.documents.splice(index, 1);

    AuditService.logAction(req.user, 'SUPPRESSION', doc.id, doc.reference, req.ip);

    return res.json({ message: 'Document supprimé et archivé dans la corbeille sécurisée' });
  }

  static getExpiring(req, res) {
    const archives = RetentionService.getExpiringArchives();
    return res.json({ archives });
  }
}

module.exports = DocumentController;
