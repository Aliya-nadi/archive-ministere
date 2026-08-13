const { memoryStore } = require('../models/dataStore');

class SearchService {
  static search({ q, document_type, confidentiality, service_emitter, date_from, date_to, page = 1, limit = 10 }) {
    let docs = [...memoryStore.documents];

    // Filter by query string across title, description, reference, ocr_text
    if (q && q.trim()) {
      const term = q.trim().toLowerCase();
      docs = docs.map(doc => {
        let score = 0;
        if (doc.reference.toLowerCase().includes(term)) score += 10;
        if (doc.title.toLowerCase().includes(term)) score += 5;
        if (doc.description && doc.description.toLowerCase().includes(term)) score += 3;
        if (doc.ocr_text && doc.ocr_text.toLowerCase().includes(term)) score += 2;
        if (doc.service_emitter.toLowerCase().includes(term)) score += 1;
        return { ...doc, _score: score };
      }).filter(doc => doc._score > 0);

      // Sort by relevance score descending
      docs.sort((a, b) => b._score - a._score);
    } else {
      // Default sort by created_at descending
      docs.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }

    // Faceted filters
    if (document_type && document_type !== 'ALL') {
      docs = docs.filter(d => d.document_type === document_type);
    }
    if (confidentiality && confidentiality !== 'ALL') {
      docs = docs.filter(d => d.confidentiality === confidentiality);
    }
    if (service_emitter && service_emitter !== 'ALL') {
      docs = docs.filter(d => d.service_emitter === service_emitter);
    }
    if (date_from) {
      docs = docs.filter(d => new Date(d.created_at) >= new Date(date_from));
    }
    if (date_to) {
      docs = docs.filter(d => new Date(d.created_at) <= new Date(date_to));
    }

    // Calculate facets counts for UI filter sidebar
    const facets = {
      types: {},
      confidentiality: {},
      services: {}
    };

    memoryStore.documents.forEach(d => {
      facets.types[d.document_type] = (facets.types[d.document_type] || 0) + 1;
      facets.confidentiality[d.confidentiality] = (facets.confidentiality[d.confidentiality] || 0) + 1;
      facets.services[d.service_emitter] = (facets.services[d.service_emitter] || 0) + 1;
    });

    // Pagination
    const total = docs.length;
    const startIndex = (page - 1) * limit;
    const paginatedDocs = docs.slice(startIndex, startIndex + parseInt(limit));

    return {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / limit) || 1,
      facets,
      results: paginatedDocs
    };
  }
}

module.exports = SearchService;
