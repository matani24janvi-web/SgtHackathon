import { useState } from 'react';
import { AlertTriangle, FileText, ScanLine, UploadCloud } from 'lucide-react';
import Modal from '../../components/Modal.jsx';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import { SAMPLE_EXTRACTIONS } from '../../data/mockData.js';

// Cheat: Lets the patient or caregiver upload a PDF/image or test a sample clear/blurry document.
export default function DocumentUploadModal({ isOpen, onClose, onExtractReady }) {
  const [selectedFileName, setSelectedFileName] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [docType, setDocType] = useState('Lab Report');
  const [scanning, setScanning] = useState(false);

  // Cheat: Simulates the shared AI extraction pipeline and passes raw results to the review screen.
  function runExtraction(preset) {
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      onExtractReady({
        ...preset,
        labs: preset.labs.map((l) => ({ ...l })),
        medicines: preset.medicines.map((m) => ({ ...m })),
      });
      setSelectedFileName('');
    }, 650);
  }

  // Cheat: Handles a user-selected local PDF/image file and routes it through safe mock extraction.
  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    setSelectedFileName(file.name);
  }

  // Runs Gemini Vision OCR on the uploaded PDF/image and falls back to manual review if OCR fails.
  async function handleUploadSubmit() {
    if (!selectedFile) return;
    setScanning(true);
    try {
      const form = new FormData();
      form.append('file', selectedFile);
      form.append('docType', docType);
      const res = await fetch('/api/documents/ocr-scan', { method: 'POST', body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'OCR scan failed');
      const labFallback = [{ id: 'manual-lab', name: '', value: '', unit: '', refRange: '', confidence: 0, issue: 'No lab values detected; enter manually.' }];
      const medFallback = [{ id: 'manual-med', name: '', dosage: '', time: '08:00 AM', slot: 'Morning', instruction: '', confidence: 0, issue: 'No medicines detected; enter manually.' }];
      setScanning(false);
      onExtractReady({
        docName: data.docName || selectedFileName,
        docType,
        file: selectedFile,
        isBlurry: Boolean(data.isBlurry),
        note: data.note || 'Extracted via Gemini OCR. Please review and confirm all values.',
        labs: docType === 'Prescription' ? (data.labs || []) : (data.labs?.length ? data.labs : labFallback),
        medicines: docType === 'Prescription' ? (data.medicines?.length ? data.medicines : medFallback) : (data.medicines || []),
      });
      setSelectedFileName('');
      setSelectedFile(null);
    } catch (err) {
      setScanning(false);
      const lab = { id: 'manual-lab', name: '', value: '', unit: '', refRange: '', confidence: 0, issue: 'Enter the exact values from the original document.' };
      const med = { id: 'manual-med', name: '', dosage: '', time: '', slot: 'Morning', instruction: '', confidence: 0, issue: 'Enter the confirmed name, dose and time.' };
      onExtractReady({
        docName: selectedFileName,
        docType,
        file: selectedFile,
        isBlurry: true,
        note: err.message || 'OCR could not read this file. Enter values manually for review.',
        labs: docType === 'Prescription' ? [] : [lab],
        medicines: docType === 'Prescription' ? [med] : [],
      });
      setSelectedFileName('');
      setSelectedFile(null);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Upload Medical Document">
      {scanning ? (
        <div className="py-12 flex flex-col items-center text-center gap-3">
          <div className="w-16 h-16 rounded-full bg-[#EEF0FB] text-[#2E328A] flex items-center justify-center animate-pulse">
            <ScanLine className="w-8 h-8" />
          </div>
          <p className="text-lg font-bold text-slate-900">Scanning document safely...</p>
          <p className="text-sm text-slate-500 max-w-xs">
            Checking readability and flagging any blurry or uncertain values.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Document type toggle */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-2xl">
            {['Lab Report', 'Prescription'].map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setDocType(type)}
                className={`py-2.5 rounded-xl text-sm font-bold transition cursor-pointer ${
                  docType === type ? 'bg-white text-[#2E328A] shadow-sm' : 'text-slate-600'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          {/* File picker */}
          <label className="block border-2 border-dashed border-[#2E328A]/35 bg-[#EEF0FB]/40 hover:bg-[#EEF0FB]/70 rounded-3xl p-6 text-center cursor-pointer transition">
            <UploadCloud className="w-10 h-10 text-[#2E328A] mx-auto mb-2" />
            <p className="font-bold text-slate-900">
              {selectedFileName || 'Tap to choose synthetic PDF or image'}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Supports PDF, JPG, PNG • Original file kept separate from extracted values
            </p>
            <input
              type="file"
              accept=".pdf,image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          {selectedFileName && (
            <Button size="lg" className="w-full" onClick={handleUploadSubmit}>
              <ScanLine className="w-5 h-5" />
              Extract & Review {selectedFileName}
            </Button>
          )}

          {/* Judge demo test buttons */}
          <div className="pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-bold text-slate-800">
                Quick Demo Samples (Synthetic)
              </p>
              <Badge tone="amber">Try Blurry Test</Badge>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => runExtraction(SAMPLE_EXTRACTIONS.clearLab)}
                className="w-full flex items-center justify-between p-3.5 rounded-2xl border border-slate-200 hover:border-[#2E328A]/40 bg-white text-left cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <FileText className="w-6 h-6 text-[#2E328A]" />
                  <div>
                    <p className="font-bold text-sm text-slate-900">Clear Lab Report</p>
                    <p className="text-xs text-slate-500">Fasting Sugar, HbA1c, Systolic BP</p>
                  </div>
                </div>
                <Badge tone="green">Clear</Badge>
              </button>

              <button
                type="button"
                onClick={() => runExtraction(SAMPLE_EXTRACTIONS.blurryRx)}
                className="w-full flex items-center justify-between p-3.5 rounded-2xl border border-red-200 hover:border-red-400 bg-red-50/50 text-left cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-6 h-6 text-red-600" />
                  <div>
                    <p className="font-bold text-sm text-slate-900">Blurry Unseen Prescription</p>
                    <p className="text-xs text-slate-600">Tests missing dosage safety flag</p>
                  </div>
                </div>
                <Badge tone="red">Blurry</Badge>
              </button>

              <button
                type="button"
                onClick={() => runExtraction(SAMPLE_EXTRACTIONS.blurryLab)}
                className="w-full flex items-center justify-between p-3.5 rounded-2xl border border-amber-200 hover:border-amber-400 bg-amber-50/50 text-left cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-6 h-6 text-amber-600" />
                  <div>
                    <p className="font-bold text-sm text-slate-900">Smudged Lab Slip</p>
                    <p className="text-xs text-slate-600">Leaves smudged sugar blank safely</p>
                  </div>
                </div>
                <Badge tone="amber">Smudged</Badge>
              </button>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
