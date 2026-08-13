const AuditService = require('../services/auditService');

class AuditController {
  static getLogs(req, res) {
    const { action, user, reference } = req.query;
    const logs = AuditService.getLogs({ action, user, reference });
    return res.json({ total: logs.length, logs });
  }

  static verifyChainIntegrity(req, res) {
    const report = AuditService.verifyIntegrity();
    return res.json({
      message: report.isValid 
        ? 'Succès: La chaîne des journaux d audit SHA-256 est intacte et infalsifiable.' 
        : 'Alerte de sécurité: La chaîne de preuves d audit présente une rupture de hashage.',
      report
    });
  }
}

module.exports = AuditController;
