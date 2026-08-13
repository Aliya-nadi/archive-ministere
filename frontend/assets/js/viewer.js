// Document Viewer Component Modal

class DocumentViewer {
  constructor() {
    this.zoomLevel = 1.0;
    this.rotation = 0;
    this.currentDoc = null;
    this.initModalDOM();
  }

  initModalDOM() {
    if (document.getElementById('ged-viewer-modal')) return;

    const modalHTML = `
      <div id="ged-viewer-modal" class="fixed inset-0 z-50 hidden flex items-center justify-center bg-slate-900/80 backdrop-blur-md p-4 animate-fade-in">
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-5xl h-[90vh] flex flex-col overflow-hidden border border-slate-200">
          
          <!-- Viewer Header -->
          <div class="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
            <div class="flex items-center space-x-3">
              <div class="p-2 bg-blue-600/30 text-blue-400 rounded-lg">
                <i class="fas fa-file-pdf text-xl"></i>
              </div>
              <div>
                <h3 id="viewer-title" class="font-bold text-lg text-slate-100 truncate max-w-md">Visionneuse Documentaire</h3>
                <div class="flex items-center space-x-2 text-xs text-slate-400 mt-0.5">
                  <span id="viewer-ref" class="font-mono bg-slate-800 px-2 py-0.5 rounded">REF-000</span>
                  <span>•</span>
                  <span id="viewer-service">Service</span>
                  <span>•</span>
                  <span id="viewer-badge" class="px-2 py-0.5 rounded text-[10px] font-bold">PUBLIC</span>
                </div>
              </div>
            </div>

            <!-- Toolbar Controls -->
            <div class="flex items-center space-x-2 bg-slate-800 p-1.5 rounded-xl border border-slate-700">
              <button id="viewer-zoom-out" class="p-2 hover:bg-slate-700 text-slate-300 rounded-lg transition" title="Zoom arrière">
                <i class="fas fa-search-minus"></i>
              </button>
              <span id="viewer-zoom-level" class="text-xs font-mono px-2 text-slate-300">100%</span>
              <button id="viewer-zoom-in" class="p-2 hover:bg-slate-700 text-slate-300 rounded-lg transition" title="Zoom avant">
                <i class="fas fa-search-plus"></i>
              </button>
              <div class="w-px h-5 bg-slate-700 mx-1"></div>
              <button id="viewer-rotate" class="p-2 hover:bg-slate-700 text-slate-300 rounded-lg transition" title="Rotation 90°">
                <i class="fas fa-redo"></i>
              </button>
              <button id="viewer-fullscreen" class="p-2 hover:bg-slate-700 text-slate-300 rounded-lg transition" title="Plein écran">
                <i class="fas fa-expand"></i>
              </button>
              <div class="w-px h-5 bg-slate-700 mx-1"></div>
              <a id="viewer-download" href="#" download class="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-medium flex items-center space-x-1 transition">
                <i class="fas fa-download"></i>
                <span>Télécharger</span>
              </a>
            </div>

            <button id="viewer-close" class="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition">
              <i class="fas fa-times text-xl"></i>
            </button>
          </div>

          <!-- Document Canvas Body -->
          <div class="flex-1 bg-slate-100 overflow-auto p-6 flex justify-center items-start relative select-none">
            <div id="viewer-canvas-container" class="bg-white shadow-xl rounded-lg border border-slate-300 transition-transform duration-200 p-8 min-h-[650px] w-[600px] flex flex-col justify-between">
              
              <!-- Header Stamp Simulation -->
              <div>
                <div class="flex justify-between items-start border-b-2 border-slate-900 pb-4 mb-6">
                  <div>
                    <p class="text-xs font-bold uppercase tracking-widest text-slate-600">RÉPUBLIQUE FRANÇAISE</p>
                    <p class="text-[11px] text-slate-500">MINISTÈRE DES ARCHIVES ET DU NUMÉRIQUE</p>
                    <p id="doc-canvas-service" class="text-xs font-semibold text-blue-900 mt-1">DIRECTION JURIDIQUE</p>
                  </div>
                  <div class="text-right">
                    <span id="doc-canvas-badge" class="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-300">PUBLIC</span>
                    <p id="doc-canvas-ref" class="text-xs font-mono font-bold text-slate-700 mt-2">ARR-2026-0842</p>
                  </div>
                </div>

                <!-- Document Main Text Content -->
                <div class="prose max-w-none text-slate-800 text-sm leading-relaxed space-y-4">
                  <h2 id="doc-canvas-title" class="text-xl font-bold text-slate-900 leading-snug">Arrêté Ministériel Portant Organisation Des Services</h2>
                  <p id="doc-canvas-desc" class="text-slate-600 italic bg-slate-50 p-3 rounded-lg border-l-4 border-blue-600">
                    Définition du cadre réglementaire de la dématérialisation et de l indexation souveraine.
                  </p>
                  
                  <div class="my-6 border-t border-b border-slate-200 py-4 space-y-2">
                    <p class="font-semibold text-slate-900">Article 1er — Portée et application</p>
                    <p class="text-xs text-slate-700">Le présent document certifié est enregistré au Registre National des Archives Électroniques sous le sceau numérique de l Administration Centrale.</p>
                  </div>

                  <div id="doc-canvas-ocr-box" class="bg-blue-50/70 p-4 rounded-xl border border-blue-200">
                    <h4 class="text-xs font-bold text-blue-900 uppercase tracking-wider mb-1 flex items-center space-x-1.5">
                      <i class="fas fa-microchip text-blue-600"></i>
                      <span>Indexation OCR Tesseract (Texte intégral)</span>
                    </h4>
                    <p id="doc-canvas-ocr-text" class="text-xs font-mono text-slate-700 whitespace-pre-wrap leading-normal">
                      [Extrait OCR en cours de chargement...]
                    </p>
                  </div>
                </div>
              </div>

              <!-- Official Digital Signature Seal -->
              <div class="mt-8 pt-4 border-t border-slate-200 flex items-center justify-between">
                <div class="flex items-center space-x-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <div class="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-lg shadow-md">
                    <i class="fas fa-stamp"></i>
                  </div>
                  <div>
                    <p class="text-[11px] font-bold text-slate-900 uppercase">Signature Électronique Certifiée</p>
                    <p id="doc-canvas-signer" class="text-[10px] text-slate-600">Validé par Marie Curie (Archiviste)</p>
                    <p id="doc-canvas-date" class="text-[9px] font-mono text-slate-500">Horodatage: 2026-08-08 14:45:00 UTC</p>
                  </div>
                </div>
                <div class="text-right">
                  <span class="text-[10px] font-mono text-slate-400">HASH SHA-256</span>
                  <p id="doc-canvas-hash" class="text-[9px] font-mono text-blue-600 font-bold truncate w-36">9f86d081884c7d659a2f...</p>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    this.bindEvents();
  }

  bindEvents() {
    const modal = document.getElementById('ged-viewer-modal');
    const closeBtn = document.getElementById('viewer-close');
    const zoomIn = document.getElementById('viewer-zoom-in');
    const zoomOut = document.getElementById('viewer-zoom-out');
    const rotateBtn = document.getElementById('viewer-rotate');
    const canvas = document.getElementById('viewer-canvas-container');

    closeBtn.onclick = () => this.close();
    modal.onclick = (e) => { if (e.target === modal) this.close(); };

    zoomIn.onclick = () => {
      if (this.zoomLevel < 1.8) {
        this.zoomLevel += 0.15;
        this.updateTransform();
      }
    };

    zoomOut.onclick = () => {
      if (this.zoomLevel > 0.6) {
        this.zoomLevel -= 0.15;
        this.updateTransform();
      }
    };

    rotateBtn.onclick = () => {
      this.rotation = (this.rotation + 90) % 360;
      this.updateTransform();
    };
  }

  updateTransform() {
    const canvas = document.getElementById('viewer-canvas-container');
    const zoomDisplay = document.getElementById('viewer-zoom-level');
    canvas.style.transform = `scale(${this.zoomLevel}) rotate(${this.rotation}deg)`;
    zoomDisplay.innerText = `${Math.round(this.zoomLevel * 100)}%`;
  }

  open(doc) {
    this.currentDoc = doc;
    this.zoomLevel = 1.0;
    this.rotation = 0;
    this.updateTransform();

    document.getElementById('viewer-title').innerText = doc.title || 'Document Ministériel';
    document.getElementById('viewer-ref').innerText = doc.reference || 'REF-000';
    document.getElementById('viewer-service').innerText = doc.service_emitter || 'Ministère';
    
    const badgeEl = document.getElementById('viewer-badge');
    badgeEl.innerText = doc.confidentiality || 'PUBLIC';
    badgeEl.className = `px-2 py-0.5 rounded text-[10px] font-bold ${
      doc.confidentiality === 'PUBLIC' ? 'bg-emerald-500/20 text-emerald-300' :
      doc.confidentiality === 'INTERNE' ? 'bg-blue-500/20 text-blue-300' :
      doc.confidentiality === 'RESTREINT' ? 'bg-amber-500/20 text-amber-300' : 'bg-red-500/20 text-red-300'
    }`;

    // Update inner document canvas
    document.getElementById('doc-canvas-title').innerText = doc.title || '';
    document.getElementById('doc-canvas-desc').innerText = doc.description || 'Aucune description disponible.';
    document.getElementById('doc-canvas-ref').innerText = doc.reference || '';
    document.getElementById('doc-canvas-service').innerText = doc.service_emitter || 'Services Centralisés';
    document.getElementById('doc-canvas-ocr-text').innerText = doc.ocr_text || doc.description || 'Texte indexé par l OCR souverain.';
    document.getElementById('doc-canvas-date').innerText = `Enregistré le: ${new Date(doc.created_at || Date.now()).toLocaleString('fr-FR')}`;

    const downloadBtn = document.getElementById('viewer-download');
    downloadBtn.href = doc.file_path || '#';

    document.getElementById('ged-viewer-modal').classList.remove('hidden');
  }

  close() {
    document.getElementById('ged-viewer-modal').classList.add('hidden');
  }
}

window.DocumentViewer = DocumentViewer;
