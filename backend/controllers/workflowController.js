const crypto = require('crypto');
const { memoryStore } = require('../models/dataStore');
const AuditService = require('../services/auditService');

class WorkflowController {
  static getWorkflows(req, res) {
    return res.json({ workflows: memoryStore.workflows });
  }

  static getWorkflowByDocument(req, res) {
    const { documentId } = req.params;
    const wf = memoryStore.workflows.find(w => w.document_id === documentId || w.document_reference === documentId);

    if (!wf) {
      return res.status(404).json({ error: 'Aucun workflow rattaché à ce document' });
    }

    return res.json({ workflow: wf });
  }

  static validateStep(req, res) {
    const { documentId, comments, action } = req.body; // action: 'APPROVE' or 'REJECT'
    const wf = memoryStore.workflows.find(w => w.document_id === documentId || w.document_reference === documentId);
    const doc = memoryStore.documents.find(d => d.id === documentId || d.reference === documentId);

    if (!wf) {
      return res.status(404).json({ error: 'Workflow introuvable pour ce document' });
    }

    const currentStepIdx = wf.steps.findIndex(s => s.status === 'EN_COURS');
    if (currentStepIdx === -1) {
      return res.status(400).json({ error: 'Aucune étape en cours de validation' });
    }

    const step = wf.steps[currentStepIdx];
    const timestamp = new Date().toISOString();
    const validatorName = req.user ? req.user.full_name : 'Marie Curie (Archiviste)';

    if (action === 'REJECT') {
      step.status = 'REJETTE';
      step.comments = comments || 'Rejeté lors de la revue documentaire';
      step.validator_name = validatorName;
      step.signed_at = timestamp;
      wf.status = 'REJETTE';
      if (doc) doc.status = 'REJETTE';

      AuditService.logAction(req.user, 'REJET_WORKFLOW', doc ? doc.id : null, doc ? doc.reference : '-', req.ip);

      return res.json({ message: 'Étape de validation rejetée', workflow: wf });
    }

    // Generate cryptographic digital signature
    const signatureData = `${wf.id}|${step.step_number}|${validatorName}|${timestamp}|${comments || 'VALIDE'}`;
    const signatureHash = crypto.createHash('sha256').update(signatureData).digest('hex');

    step.status = 'VALIDE';
    step.comments = comments || 'Conforme et validé avec signature numérique';
    step.validator_name = validatorName;
    step.signed_at = timestamp;
    step.signature_hash = signatureHash;

    // Advance to next step
    if (currentStepIdx + 1 < wf.steps.length) {
      wf.steps[currentStepIdx + 1].status = 'EN_COURS';
      wf.current_step = currentStepIdx + 2;
    } else {
      wf.status = 'VALIDE';
      if (doc) doc.status = 'VALIDE';
    }

    wf.updated_at = timestamp;

    AuditService.logAction(req.user, 'VALIDATION', doc ? doc.id : null, doc ? doc.reference : '-', req.ip);

    return res.json({
      message: 'Étape validée avec succès avec signature cryptographique horodatée',
      workflow: wf,
      signature: {
        hash: signatureHash,
        validator: validatorName,
        timestamp
      }
    });
  }
}

module.exports = WorkflowController;
