"use client";

import React, { useState, useEffect } from "react";
import { X, Upload, FileText, AlertCircle, CheckCircle2, ExternalLink } from "lucide-react";
import { Consignment } from "../types";
import { api } from "@/lib/api";

interface PdoUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  consignment: Consignment | null;
  onSubmit: (id: number, fileBase64: string) => Promise<void>;
  loading: boolean;
}

const MAX_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB

export function PdoUploadModal({
  isOpen,
  onClose,
  consignment,
  onSubmit,
  loading,
}: PdoUploadModalProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSelectedFile(null);
      setError(null);
    }
  }, [isOpen, consignment?.id]);

  if (!isOpen || !consignment) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0] || null;
    if (!file) {
      setSelectedFile(null);
      return;
    }

    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setError("Only PDF files are allowed.");
      setSelectedFile(null);
      e.target.value = "";
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setError("PDF file size must be less than 2 MB.");
      setSelectedFile(null);
      e.target.value = "";
      return;
    }

    setSelectedFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!selectedFile) {
      setError("Please select a PDF file (max 2 MB).");
      return;
    }

    try {
      const fileBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(new Error("Failed to read PDF file."));
        reader.readAsDataURL(selectedFile);
      });

      await onSubmit(consignment.id, fileBase64);
      onClose();
    } catch (err: any) {
      setError(err?.message || "Failed to upload PDO.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 space-y-4 border border-slate-200">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-700">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-sm">
                {consignment.pdoUrl ? "Change PDO (PDF)" : "Upload PDO (PDF)"}
              </h3>
              <div className="text-[11px] font-mono text-slate-500">
                {consignment.shivshaktiAirBillNumber}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-700 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <div className="flex-1 font-medium">{error}</div>
          </div>
        )}

        {consignment.pdoUrl && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs">
            <span className="font-semibold text-emerald-900">Current PDO Uploaded</span>
            <a
              href={api.consignments.getPdoFileUrl(consignment.pdoUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:underline"
            >
              <span>View PDF</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1.5">
              Select PDO PDF (Max 2 MB) <span className="text-red-500">*</span>
            </label>
            <label className="flex flex-col items-center justify-center w-full p-5 border-2 border-dashed border-slate-300 rounded-xl bg-slate-50 hover:bg-slate-100 cursor-pointer transition-colors">
              <Upload className="w-5 h-5 text-slate-500 mb-1.5" />
              <span className="font-semibold text-slate-700 text-center">
                {selectedFile ? selectedFile.name : "Choose PDF file"}
              </span>
              {selectedFile && (
                <span className="text-[11px] text-slate-500 mt-0.5">
                  {(selectedFile.size / 1024).toFixed(1)} KB
                </span>
              )}
              <input
                type="file"
                accept="application/pdf,.pdf"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !selectedFile}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{loading ? "Uploading..." : consignment.pdoUrl ? "Replace PDO" : "Upload PDO"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
