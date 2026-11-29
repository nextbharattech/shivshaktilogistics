"use client";

import React, { useRef } from "react";
import { X, Printer, Download, CheckCircle, Shield } from "lucide-react";
import { COMPANY } from "@/data/company";

interface PrintableDocketModalProps {
  consignment: any;
  onClose: () => void;
}

export const PrintableDocketModal: React.FC<PrintableDocketModalProps> = ({
  consignment,
  onClose,
}) => {
  const printRef = useRef<HTMLDivElement>(null);

  if (!consignment) return null;

  const handlePrint = () => {
    window.print();
  };

  const bookingDate =
    consignment.pickupDateTime ||
    consignment.createdAt ||
    new Date().toISOString();
  const dateFormatted = new Date(bookingDate).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
  const timeFormatted = new Date(bookingDate).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/70 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full border border-slate-200 overflow-hidden my-auto">
        {/* Header toolbar (Hidden in print) */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white print:hidden">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-orange-500" />
            <h3 className="font-bold text-sm sm:text-base">
              Shivshakti Airway Bill / Consignment Docket Note
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 text-white font-bold text-xs rounded-xl shadow-md inline-flex items-center gap-1.5 transition-all"
            >
              <Printer className="w-4 h-4" />
              <span>Print Docket Note</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Area */}
        <div
          ref={printRef}
          className="p-6 sm:p-8 bg-white text-slate-900 text-xs font-sans print:p-4"
        >
          <style jsx global>{`
            @page {
              size: A4 portrait;
              margin: 10mm;
            }
            @media print {
              html,
              body {
                background: #ffffff !important;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
              }
              body * {
                visibility: hidden;
              }
              .print-area,
              .print-area * {
                visibility: visible;
              }
              .print-area {
                position: fixed;
                left: 0;
                top: 0;
                width: 100%;
                margin: 0 !important;
                box-shadow: none !important;
              }
            }
          `}</style>

          <div className="print-area space-y-3.5 border-2 border-slate-900 p-4 sm:p-5 print:p-4 rounded-xl bg-white">
            {/* Header: Company & Barcode */}
            <div className="flex flex-col sm:flex-row print:flex-row justify-between items-start gap-4 pb-3.5 border-b-2 border-slate-900">
              <div className="flex items-start gap-3">
                <img
                  src="/images/logo.png"
                  alt="Shiv Shakti Logistics Logo"
                  className="w-12 h-12 sm:w-14 sm:h-14 object-contain shrink-0"
                />
                <div className="space-y-1">
                  <div className="flex flex-col leading-tight">
                    <div className="flex items-center gap-1.5 font-bold tracking-tight text-xl sm:text-2xl">
                      <span className="text-orange-500 font-extrabold tracking-wide">
                        Shiv
                      </span>
                      <span className="text-[#015195] font-extrabold tracking-wide">
                        Shakti
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="text-[10px] uppercase tracking-[0.22em] font-bold text-[#015195]">
                        Logistics
                      </span>
                      <span className="w-1 h-1 rounded-full bg-orange-500" />
                      <span className="text-[10px] uppercase tracking-[0.16em] font-medium text-slate-500">
                        Supply Chain
                      </span>
                    </div>
                  </div>
                  <div className="max-w-md pt-0.5 text-sm font-medium text-black-500">
                    {COMPANY.headquarters.address}, {COMPANY.headquarters.city},{" "}
                    {COMPANY.headquarters.state}{" "}
                    {COMPANY.headquarters.postalCode}
                    <br />
                    <span>Phone: {COMPANY.contact.phone}</span>
                    <br />
                    <span>Email: {COMPANY.contact.email}</span>
                  </div>
                  <div className="text-[10px] text-slate-700 font-mono">
                    GSTIN: {COMPANY.gst}
                  </div>
                </div>
              </div>

              {/* AWB Box */}
              <div className="text-right border-2 border-slate-900 p-2.5 rounded-lg bg-slate-50 self-stretch sm:self-auto print:self-auto min-w-[210px] shrink-0">
                <div className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">
                  Docket Number
                </div>
                <div className="text-lg font-black font-mono tracking-wider text-slate-950 mt-0.5">
                  {consignment.shivshaktiAirBillNumber}
                </div>
                {/* Simulated barcode */}
                {/* <div className="h-7 w-full bg-slate-900 flex items-center justify-around px-1 mt-1 rounded">
                  <div className="w-1 h-5 bg-white"></div>
                  <div className="w-0.5 h-5 bg-white"></div>
                  <div className="w-1.5 h-5 bg-white"></div>
                  <div className="w-0.5 h-5 bg-white"></div>
                  <div className="w-2 h-5 bg-white"></div>
                  <div className="w-0.5 h-5 bg-white"></div>
                  <div className="w-1 h-5 bg-white"></div>
                  <div className="w-2 h-5 bg-white"></div>
                  <div className="w-0.5 h-5 bg-white"></div>
                  <div className="w-1 h-5 bg-white"></div>
                  <div className="w-1.5 h-5 bg-white"></div>
                  <div className="w-0.5 h-5 bg-white"></div>
                  <div className="w-2 h-5 bg-white"></div>
                </div> */}
                {/* {consignment.vendorAirwayBillNumber && (
                  <div className="text-[10px] text-slate-600 mt-1">
                    Vendor Ref:{" "}
                    <span className="font-mono font-bold">
                      {consignment.vendorAirwayBillNumber}
                    </span>
                  </div>
                )} */}
              </div>
            </div>

            {/* Meta Row: Booking Date, Mode, Type, Status */}
            <div className="grid grid-cols-2 sm:grid-cols-4 print:grid-cols-4 gap-3 text-[11px] bg-slate-100 p-2.5 rounded-lg border border-slate-300">
              <div>
                <div className="text-[9px] uppercase tracking-wider text-slate-500 font-bold">
                  Booking Date
                </div>
                <div className="font-bold text-slate-900 mt-0.5">
                  {dateFormatted} • {timeFormatted}
                </div>
              </div>
              <div>
                <div className="text-[9px] uppercase tracking-wider text-slate-500 font-bold">
                  Mode
                </div>
                <div className="font-bold text-slate-900 uppercase mt-0.5">
                  BY {consignment.mode}
                </div>
              </div>
              <div>
                <div className="text-[9px] uppercase tracking-wider text-slate-500 font-bold">
                  Service Type
                </div>
                <div className="font-bold text-slate-900 mt-0.5">
                  {consignment.shipmentType === "FAST_SERVICES"
                    ? "Fast Services"
                    : consignment.shipmentType === "NORMAL_SERVICES"
                      ? "Normal Services"
                      : consignment.shipmentType || "-"}
                </div>
              </div>
              <div>
                <div className="text-[9px] uppercase tracking-wider text-slate-500 font-bold">
                  Status
                </div>
                <div className="font-bold text-emerald-700 uppercase font-mono mt-0.5">
                  {consignment.status}
                </div>
              </div>
            </div>

            {/* Consignor vs Consignee Two-Box Layout */}
            <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-3">
              {/* Consignor (Shipper) */}
              <div className="border border-slate-300 rounded-lg p-3 space-y-1 bg-white">
                <div className="text-[10px] font-bold uppercase tracking-wider text-orange-600 border-b pb-1">
                  CONSIGNOR (SHIPPER / FROM)
                </div>
                <div className="text-sm font-bold text-slate-950">
                  {consignment.consignorName || "Shipper"}
                </div>
                <div className="text-black-600 text-[11px] font-semibold leading-relaxed">
                  {consignment.consignorAddress || "Address on file"}
                </div>
                <div className="text-[11px] text-slate-700 flex flex-wrap gap-x-3 pt-1">
                  <span>
                    Phone: <strong>{consignment.consignorPhone || "-"}</strong>
                  </span>
                  <span>
                    PIN: <strong>{consignment.consignorPincode || "-"}</strong>
                  </span>
                </div>
                {consignment.consignorGst && (
                  <div className="text-[10px] font-mono text-slate-600">
                    GSTIN: <strong>{consignment.consignorGst}</strong>
                  </div>
                )}
                <div className="text-[10px] text-slate-500 pt-0.5">
                  Origin Hub:{" "}
                  <strong>{consignment.origin || "Origin Central"}</strong>
                </div>
              </div>

              {/* Consignee (Receiver) */}
              <div className="border border-slate-300 rounded-lg p-3 space-y-1 bg-white">
                <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 border-b pb-1">
                  CONSIGNEE (DELIVER TO)
                </div>
                <div className="text-sm font-bold text-slate-950">
                  {consignment.consigneeName}
                </div>
                <div className="text-black-600 text-[11px] font-semibold  leading-relaxed">
                  {consignment.consigneeAddress}
                </div>
                <div className="text-[11px] text-slate-700 flex flex-wrap gap-x-3 pt-1">
                  <span>
                    Mobile:{" "}
                    <strong>{consignment.consigneeMobile || "-"}</strong>
                  </span>
                  <span>
                    District:{" "}
                    <strong>{consignment.consigneeDistrict || "-"}</strong>
                  </span>
                </div>
                <div className="text-[11px] text-slate-700 flex flex-wrap gap-x-3">
                  <span>
                    State: <strong>{consignment.consigneeState || "-"}</strong>
                  </span>
                  <span>
                    PIN: <strong>{consignment.consigneePincode || "-"}</strong>
                  </span>
                </div>
                <div className="text-[10px] text-slate-500 pt-0.5">
                  Destination Hub:{" "}
                  <strong>
                    {consignment.destination || "Destination Central"}
                  </strong>
                </div>
              </div>
            </div>

            {/* Statutory Info Bar */}
            {(() => {
              let parsedInvoices: Array<{
                invoiceNumber?: string;
                eWayBillNumber?: string;
                invoiceValue?: string | number;
              }> = [];
              if (Array.isArray(consignment.invoices)) {
                parsedInvoices = consignment.invoices;
              } else if (typeof consignment.invoices === "string") {
                try {
                  const p = JSON.parse(consignment.invoices);
                  if (Array.isArray(p)) parsedInvoices = p;
                } catch {
                  // ignore invalid JSON
                }
              }

              if (parsedInvoices.length > 0) {
                return (
                  <div className="border border-slate-300 rounded-lg overflow-hidden">
                    <table className="w-full text-left border-collapse text-[11px]">
                      <thead>
                        <tr className="bg-slate-100 text-slate-700">
                          <th className="py-1.5 px-3 font-bold">#</th>
                          <th className="py-1.5 px-3 font-bold">Invoice No</th>
                          <th className="py-1.5 px-3 font-bold">
                            E-Way Bill No
                          </th>
                          <th className="py-1.5 px-3 font-bold text-right">
                            Invoice Value
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {parsedInvoices.map((inv, idx) => (
                          <tr key={idx}>
                            <td className="py-1.5 px-3 text-slate-600">
                              {idx + 1}
                            </td>
                            <td className="py-1.5 px-3 font-mono font-semibold text-slate-900">
                              {inv.invoiceNumber || "N/A"}
                            </td>
                            <td className="py-1.5 px-3 font-mono font-semibold text-slate-900">
                              {inv.eWayBillNumber || "N/A"}
                            </td>
                            <td className="py-1.5 px-3 font-mono text-right font-semibold text-slate-900">
                              {inv.invoiceValue
                                ? `₹${inv.invoiceValue}`
                                : "N/A"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              }

              return (
                <div className="text-[11px] border border-slate-200 p-2 rounded-lg bg-slate-50 text-slate-500">
                  No invoices / E-Way bills attached.
                </div>
              );
            })()}

            {/* Package Items Table */}
            <div className="border border-slate-300 rounded-lg overflow-hidden">
              <table className="w-full text-left border-collapse text-[11px]">
                <thead>
                  <tr className="bg-slate-900 text-white">
                    <th className="py-2 px-3 font-semibold">#</th>
                    <th className="py-2 px-3 font-semibold">
                      Box / Package Type
                    </th>
                    <th className="py-2 px-3 font-semibold">
                      Dimensions (L×W×H)
                    </th>
                    <th className="py-2 px-3 font-semibold text-right">Qty</th>
                    <th className="py-2 px-3 font-semibold text-right">
                      Actual Wt (kg)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {consignment.items && consignment.items.length > 0 ? (
                    consignment.items.map((item: any, idx: number) => {
                      const displayWt =
                        Number(item.weight) > 0
                          ? item.weight
                          : Number(item.volumetricWeight) > 0
                            ? item.volumetricWeight
                            : "-";
                      return (
                        <tr key={item.id || idx} className="hover:bg-slate-50">
                          <td className="py-1.5 px-3 text-slate-500">
                            {idx + 1}
                          </td>
                          <td className="py-1.5 px-3 font-medium text-slate-900">
                            {item.boxType || "Standard Box"}
                          </td>
                          <td className="py-1.5 px-3 text-slate-600 font-mono">
                            {Number(item.length) > 0 &&
                            Number(item.width) > 0 &&
                            Number(item.height) > 0
                              ? `${item.length} × ${item.width} × ${item.height}`
                              : "-"}
                          </td>
                          <td className="py-1.5 px-3 text-right font-bold text-slate-900">
                            {item.quantity || 1}
                          </td>
                          <td className="py-1.5 px-3 text-right font-mono text-slate-800">
                            {displayWt}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-2 px-3 text-center text-slate-500"
                      >
                        Total {consignment.totalQuantity || 1} Package(s)
                      </td>
                    </tr>
                  )}
                  {/* Totals Row */}
                  <tr className="bg-slate-100 font-bold text-slate-900 border-t-2 border-slate-400">
                    <td colSpan={3} className="py-2 px-3 text-right uppercase">
                      Total Billing Weight Summary:
                    </td>
                    <td className="py-2 px-3 text-right font-mono">
                      {consignment.totalQuantity || 1}
                    </td>
                    <td className="py-2 px-3 text-right font-mono">
                      {Number(consignment.actualWeight) > 0
                        ? consignment.actualWeight
                        : consignment.volumetricWeight || 0}{" "}
                      kg
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Charged Weight Box */}
            {/* <div className="flex items-center justify-between p-3 rounded-lg bg-orange-50 border border-orange-200 text-xs">
              <div className="text-orange-950">
                <span className="font-semibold">Volumetric Formula:</span>{" "}
                <span className="font-mono text-[11px]">
                  (L × W × H / 5000) × Quantity
                </span>
              </div>
              <div className="text-sm font-black text-orange-900 font-mono">
                CHARGED BILLING WEIGHT: {consignment.billWeight} KG
              </div>
            </div> */}

            {/* {consignment.remarks && (
              <div className="text-[11px] text-slate-600 bg-slate-50 p-2 rounded border border-slate-200">
                <strong>Special Remarks / Instructions:</strong>{" "}
                {consignment.remarks}
              </div>
            )} */}

            {/* Terms & Carriage Disclaimers */}
            <div className="text-[9px] text-slate-500 leading-tight border-t pt-2 space-y-1">
              <p>
                <strong>TERMS & CONDITIONS:</strong> 1. Goods booked at
                Owner&apos;s Risk. 2. Company is not liable for indirect or
                consequential losses or leakage. 3. All disputes subject to
                Mumbai Jurisdiction. 4. Claims must be lodged in writing within
                7 days of delivery.
              </p>
            </div>

            {/* Signature Blocks */}
            {/* <div className="grid grid-cols-3 gap-4 pt-8 text-[10px] text-slate-700">
              <div className="text-center border-t border-slate-400 pt-1">
                Consignor (Shipper) Signature
              </div>
              <div className="text-center border-t border-slate-400 pt-1">
                Booking Clerk / Auth Officer
              </div>
              <div className="text-center border-t border-slate-400 pt-1">
                Consignee Receiver Stamp & Signature
              </div>
            </div> */}
          </div>
        </div>
      </div>
    </div>
  );
};
