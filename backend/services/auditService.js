const crypto = require('crypto');
const { memoryStore, recordAuditLog } = require('../models/dataStore');

class AuditService {
  static getLogs(filters = {}) {
    let logs = [...memoryStore.auditLogs];

    if (filters.action) {
      logs = logs.filter(l => l.action_type.toLowerCase().includes(filters.action.toLowerCase()));
    }
    if (filters.user) {
      logs = logs.filter(l => l.user_name.toLowerCase().includes(filters.user.toLowerCase()) || (l.user_matricule && l.user_matricule.toLowerCase().includes(filters.user.toLowerCase())));
    }
    if (filters.reference) {
      logs = logs.filter(l => l.document_reference.toLowerCase().includes(filters.reference.toLowerCase()));
    }

    // Sort descending (latest first)
    return logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

  static verifyIntegrity() {
    const logs = memoryStore.auditLogs;
    let isValid = true;
    let corruptedIndex = -1;

    for (let i = 0; i < logs.length; i++) {
      const current = logs[i];
      const expectedPrevHash = i === 0 
        ? '0000000000000000000000000000000000000000000000000000000000000000' 
        : logs[i - 1].current_hash;

      if (current.previous_hash !== expectedPrevHash) {
        isValid = false;
        corruptedIndex = i;
        break;
      }

      const rawString = `${current.timestamp}|${current.user_matricule || 'ANONYMOUS'}|${current.action_type}|${current.document_reference || '-'}|${current.ip_address}|${current.previous_hash}`;
      const calculatedHash = crypto.createHash('sha256').update(rawString).digest('hex');

      if (calculatedHash !== current.current_hash) {
        isValid = false;
        corruptedIndex = i;
        break;
      }
    }

    return {
      isValid,
      totalRecords: logs.length,
      corruptedIndex,
      verifiedAt: new Date().toISOString()
    };
  }

  static logAction(user, action_type, document_id, document_reference, ip_address) {
    return recordAuditLog({
      user_id: user ? user.id : null,
      user_matricule: user ? user.matricule : 'SYS',
      user_name: user ? user.full_name : 'Système',
      action_type,
      document_id,
      document_reference,
      ip_address
    });
  }
}

module.exports = AuditService;
