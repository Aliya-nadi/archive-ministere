const { memoryStore } = require('../models/dataStore');

class RetentionService {
  static getRetentionRules() {
    return [
      { document_type: 'Arrêté', retention_years: 10, final_disposition: 'ARCHIVAGE_DEFINITIF' },
      { document_type: 'Note de service', retention_years: 3, final_disposition: 'DESTRUCTION' },
      { document_type: 'Contrat', retention_years: 15, final_disposition: 'ARCHIVAGE_DEFINITIF' },
      { document_type: 'Décret', retention_years: 30, final_disposition: 'ARCHIVAGE_DEFINITIF' }
    ];
  }

  static getExpiringArchives() {
    const now = new Date();
    const docs = memoryStore.documents.map(doc => {
      const expDate = doc.expiration_date ? new Date(doc.expiration_date) : new Date(now.getTime() + (doc.retention_years || 5) * 365 * 24 * 3600 * 1000);
      const diffTime = expDate - now;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      let alertLevel = null;
      if (diffDays <= 7) alertLevel = 'EXPIRATION_7_DAYS';
      else if (diffDays <= 15) alertLevel = 'EXPIRATION_15_DAYS';
      else if (diffDays <= 30) alertLevel = 'EXPIRATION_30_DAYS';

      return {
        ...doc,
        expiration_date: expDate.toISOString().split('T')[0],
        days_remaining: diffDays,
        alert_level: alertLevel
      };
    });

    return docs;
  }
}

module.exports = RetentionService;
