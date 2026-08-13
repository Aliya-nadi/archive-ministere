const { memoryStore } = require('../models/dataStore');

class OCRService {
  static processDocumentOCR(docId) {
    const doc = memoryStore.documents.find(d => d.id === docId);
    if (!doc) return;

    doc.ocr_status = 'TRAITEMENT_OCR';

    // Simulate multi-stage OCR extraction and Elasticsearch indexing
    setTimeout(() => {
      if (doc) doc.ocr_status = 'INDEXATION';
    }, 1500);

    setTimeout(() => {
      if (doc) {
        doc.ocr_status = 'TERMINE';
        doc.ocr_text = `TEXTE EXTRAIT PAR OCR TESSERACT.JS:\nRéférence: ${doc.reference}\nTitre: ${doc.title}\nService: ${doc.service_emitter}\nContenu officiel indexé avec succès dans le cluster documentaire ministériel.`;
      }
    }, 3000);
  }
}

module.exports = OCRService;
