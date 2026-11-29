"use client";

import React, { useState, useEffect, useMemo } from "react";
import { X, Package, Plus, Trash2, CheckCircle2, AlertCircle } from "lucide-react";
import { Consignment, Vendor, BoxItem, InvoiceItem } from "../types";

const DIVISOR_CM = Number(process.env.NEXT_PUBLIC_VOLUMETRIC_DIVISOR_CM) || 5000;
const DIVISOR_INCH = Number(process.env.NEXT_PUBLIC_VOLUMETRIC_DIVISOR_INCH) || 1728;

interface EditDocketModalProps {
  isOpen: boolean;
  onClose: () => void;
  consignment: Consignment | null;
  vendors: Vendor[];
  onSubmit: (id: number, payload: any) => Promise<void>;
  loading: boolean;
}

export function EditDocketModal({
  isOpen,
  onClose,
  consignment,
  vendors,
  onSubmit,
  loading,
}: EditDocketModalProps) {
  const [formData, setFormData] = useState({
    consignorName: "",
    consignorPhone: "",
    consignorGst: "",
    consignorPincode: "",
    consignorAddress: "",
    consigneeName: "",
    consigneeMobile: "",
    consigneeDistrict: "",
    consigneeState: "",
    consigneePincode: "",
    consigneeAddress: "",
    origin: "",
    destination: "",
    mode: "ROAD",
    shipmentType: "NORMAL_SERVICES",
    vendorId: "",
    vendorAirwayBillNumber: "",
    remarks: "",
  });

  const [invoices, setInvoices] = useState<InvoiceItem[]>([
    { invoiceNumber: "", eWayBillNumber: "", invoiceValue: "" },
  ]);
  const [boxItems, setBoxItems] = useState<BoxItem[]>([
    {
      boxType: "Standard Box",
      unit: "CM",
      length: 0,
      width: 0,
      height: 0,
      weight: 0,
      quantity: 1,
    },
  ]);
  const [weightMode, setWeightMode] = useState<"AUTO" | "MANUAL">("AUTO");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (consignment && isOpen) {
      setFormData({
        consignorName: consignment.consignorName || "",
        consignorPhone: consignment.consignorPhone || "",
        consignorGst: consignment.consignorGst || "",
        consignorPincode: consignment.consignorPincode || "",
        consignorAddress: consignment.consignorAddress || "",
        consigneeName: consignment.consigneeName || "",
        consigneeMobile: consignment.consigneeMobile || "",
        consigneeDistrict: consignment.consigneeDistrict || "",
        consigneeState: consignment.consigneeState || "",
        consigneePincode: consignment.consigneePincode || "",
        consigneeAddress: consignment.consigneeAddress || "",
        origin: consignment.origin || "",
        destination: consignment.destination || "",
        mode: consignment.mode || "ROAD",
        shipmentType: consignment.shipmentType || "NORMAL_SERVICES",
        vendorId: consignment.vendor?.id ? String(consignment.vendor.id) : "",
        vendorAirwayBillNumber: consignment.vendorAirwayBillNumber || "",
        remarks: consignment.remarks || "",
      });

      let parsedInvoices: any[] = [];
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
        setInvoices(
          parsedInvoices.map((inv) => ({
            invoiceNumber: inv.invoiceNumber || "",
            eWayBillNumber: inv.eWayBillNumber || "",
            invoiceValue: inv.invoiceValue ?? "",
          })),
        );
      } else {
        setInvoices([{ invoiceNumber: "", eWayBillNumber: "", invoiceValue: "" }]);
      }

      if (Array.isArray(consignment.items) && consignment.items.length > 0) {
        setBoxItems(
          consignment.items.map((it) => ({
            boxType: it.boxType || "Standard Box",
            unit: "CM",
            length: Number(it.length) || 0,
            width: Number(it.width) || 0,
            height: Number(it.height) || 0,
            weight: Number(it.weight) || 0,
            quantity: Number(it.quantity) || 1,
          })),
        );
      } else {
        setBoxItems([
          {
            boxType: "Standard Box",
            unit: "CM",
            length: 0,
            width: 0,
            height: 0,
            weight: Number(consignment.actualWeight) || 0,
            quantity: Number(consignment.totalQuantity) || 1,
          },
        ]);
      }
      setWeightMode(Number(consignment.actualWeight) > 0 ? "MANUAL" : "AUTO");
      setError(null);
    }
  }, [consignment, isOpen]);

  const weights = useMemo(() => {
    const isManual = weightMode === "MANUAL";
    let actual = 0;
    let vol = 0;
    boxItems.forEach((b) => {
      const q = Number(b.quantity) || 1;
      const div = b.unit === "INCH" ? DIVISOR_INCH : DIVISOR_CM;
      const unitWt = isManual ? Number(b.weight) || 0 : 0;
      actual += unitWt * q;
      vol += (((Number(b.length) || 0) * (Number(b.width) || 0) * (Number(b.height) || 0)) / div) * q;
    });
    return {
      actual: parseFloat(actual.toFixed(2)),
      vol: parseFloat(vol.toFixed(2)),
      bill: parseFloat((isManual ? actual : vol).toFixed(2)),
    };
  }, [boxItems, weightMode]);

  if (!isOpen || !consignment) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const isManual = weightMode === "MANUAL";
    const processedItems = boxItems.map((b) => {
      const q = Number(b.quantity) || 1;
      const div = b.unit === "INCH" ? DIVISOR_INCH : DIVISOR_CM;
      const unitWt = isManual ? Number(b.weight) || 0 : 0;
      const itemVol =
        (((Number(b.length) || 0) * (Number(b.width) || 0) * (Number(b.height) || 0)) / div) * q;
      return {
        ...b,
        weightMode: isManual ? "MANUAL" : "AUTO",
        weight: unitWt,
        volumetricWeight: parseFloat(itemVol.toFixed(2)),
      };
    });

    const payload = {
      ...formData,
      weightCalculationMode: weightMode,
      vendorId: formData.vendorId ? parseInt(formData.vendorId, 10) : null,
      invoices,
      items: processedItems,
      manualActualWeight: weights.actual,
      manualVolumetricWeight: weights.vol,
      manualBillWeight: weights.bill,
    };

    try {
      await onSubmit(consignment.id, payload);
      onClose();
    } catch (err: any) {
      setError(err?.message || "Failed to update docket.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full border border-slate-200 my-auto overflow-hidden animate-in fade-in duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-orange-500/20 border border-orange-400/30 flex items-center justify-center text-orange-400">
              <Package className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm">
                Edit Docket — {consignment.shivshaktiAirBillNumber}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 hover:bg-white/10 text-slate-400 hover:text-white rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto text-xs">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <div className="flex-1 font-medium">{error}</div>
            </div>
          )}

          {/* Consignor & Consignee */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="font-bold uppercase text-[11px] text-slate-700">Consignor</div>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">
                    Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.consignorName}
                    onChange={(e) => setFormData({ ...formData, consignorName: e.target.value })}
                    className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Phone</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={12}
                    value={formData.consignorPhone}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        consignorPhone: e.target.value.replace(/\D/g, "").slice(0, 12),
                      })
                    }
                    className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Pincode</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={formData.consignorPincode}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        consignorPincode: e.target.value.replace(/\D/g, "").slice(0, 6),
                      })
                    }
                    className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">GSTIN</label>
                  <input
                    type="text"
                    value={formData.consignorGst}
                    onChange={(e) => setFormData({ ...formData, consignorGst: e.target.value })}
                    className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-mono uppercase"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">Address</label>
                  <input
                    type="text"
                    value={formData.consignorAddress}
                    onChange={(e) => setFormData({ ...formData, consignorAddress: e.target.value })}
                    className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="font-bold uppercase text-[11px] text-slate-700">Consignee</div>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">
                    Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.consigneeName}
                    onChange={(e) => setFormData({ ...formData, consigneeName: e.target.value })}
                    className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Phone <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    inputMode="numeric"
                    maxLength={12}
                    value={formData.consigneeMobile}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        consigneeMobile: e.target.value.replace(/\D/g, "").slice(0, 12),
                      })
                    }
                    className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Pincode</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={formData.consigneePincode}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        consigneePincode: e.target.value.replace(/\D/g, "").slice(0, 6),
                      })
                    }
                    className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">District</label>
                  <input
                    type="text"
                    value={formData.consigneeDistrict}
                    onChange={(e) => setFormData({ ...formData, consigneeDistrict: e.target.value })}
                    className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">State</label>
                  <input
                    type="text"
                    value={formData.consigneeState}
                    onChange={(e) => setFormData({ ...formData, consigneeState: e.target.value })}
                    className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">
                    Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.consigneeAddress}
                    onChange={(e) => setFormData({ ...formData, consigneeAddress: e.target.value })}
                    className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Route, Mode, Vendor */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Origin</label>
              <input
                type="text"
                value={formData.origin}
                onChange={(e) => setFormData({ ...formData, origin: e.target.value })}
                className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Destination</label>
              <input
                type="text"
                value={formData.destination}
                onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Mode</label>
              <select
                value={formData.mode}
                onChange={(e) => setFormData({ ...formData, mode: e.target.value })}
                className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-bold"
              >
                <option value="ROAD">ROAD</option>
                <option value="TRAIN">TRAIN</option>
                <option value="AIR">AIR</option>
                <option value="SURFACE">SURFACE</option>
                <option value="SEA">SEA</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Shipment Type</label>
              <select
                value={formData.shipmentType}
                onChange={(e) => setFormData({ ...formData, shipmentType: e.target.value })}
                className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg"
              >
                <option value="NORMAL_SERVICES">Normal Services</option>
                <option value="FAST_SERVICES">Fast Services</option>
                <option value="EXPRESS">Express</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Vendor</label>
              <select
                value={formData.vendorId}
                onChange={(e) => setFormData({ ...formData, vendorId: e.target.value })}
                className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg"
              >
                <option value="">Direct</option>
                {vendors.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.vendorName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Vendor AWB #</label>
              <input
                type="text"
                value={formData.vendorAirwayBillNumber}
                onChange={(e) => setFormData({ ...formData, vendorAirwayBillNumber: e.target.value })}
                className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-mono"
              />
            </div>
            <div className="col-span-2">
              <label className="block font-bold text-slate-700 mb-1">Remarks</label>
              <input
                type="text"
                value={formData.remarks}
                onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          {/* Invoices */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-700">Invoices & E-Way Bills</span>
              <button
                type="button"
                onClick={() =>
                  setInvoices((prev) => [
                    ...prev,
                    { invoiceNumber: "", eWayBillNumber: "", invoiceValue: "" },
                  ])
                }
                className="px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-[11px] font-bold inline-flex items-center gap-1"
              >
                <Plus className="w-3 h-3" />
                <span>Add Invoice</span>
              </button>
            </div>
            {invoices.map((inv, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-10 gap-2 items-end bg-white p-2.5 rounded-lg border border-slate-200">
                <div className="sm:col-span-3">
                  <label className="block font-bold text-slate-600 mb-1">Invoice #</label>
                  <input
                    type="text"
                    value={inv.invoiceNumber}
                    onChange={(e) =>
                      setInvoices((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, invoiceNumber: e.target.value } : item)),
                      )
                    }
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className="block font-bold text-slate-600 mb-1">E-Way Bill #</label>
                  <input
                    type="text"
                    value={inv.eWayBillNumber}
                    onChange={(e) =>
                      setInvoices((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, eWayBillNumber: e.target.value } : item)),
                      )
                    }
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-600 mb-1">Value</label>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={inv.invoiceValue}
                    onChange={(e) =>
                      setInvoices((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, invoiceValue: e.target.value } : item)),
                      )
                    }
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div className="sm:col-span-1 flex justify-end">
                  {invoices.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setInvoices((prev) => prev.filter((_, i) => i !== idx))}
                      className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Packages */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="font-bold text-slate-700">
                  Packages (Actual: {weights.actual} kg • Vol: {weights.vol} kg • Charged: {weights.bill} kg)
                </span>
                <select
                  value={weightMode}
                  onChange={(e) => setWeightMode(e.target.value === "MANUAL" ? "MANUAL" : "AUTO")}
                  className="px-2 py-1 bg-white border border-slate-300 rounded-lg font-bold text-slate-800"
                >
                  <option value="AUTO">Auto</option>
                  <option value="MANUAL">Manual</option>
                </select>
              </div>
              <button
                type="button"
                onClick={() =>
                  setBoxItems((prev) => [
                    ...prev,
                    { boxType: "Standard Box", unit: "CM", length: 0, width: 0, height: 0, weight: 0, quantity: 1 },
                  ])
                }
                className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-[11px] font-bold inline-flex items-center gap-1"
              >
                <Plus className="w-3 h-3" />
                <span>Add Box</span>
              </button>
            </div>
            {boxItems.map((item, idx) => (
              <div key={idx} className="grid grid-cols-2 sm:grid-cols-8 gap-2 items-end bg-white p-2.5 rounded-lg border border-slate-200">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-600 mb-1">Box Type</label>
                  <input
                    type="text"
                    value={item.boxType}
                    onChange={(e) =>
                      setBoxItems((prev) =>
                        prev.map((b, i) => (i === idx ? { ...b, boxType: e.target.value } : b)),
                      )
                    }
                    className="w-full px-2 py-1.5 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">L</label>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={item.length || ""}
                    onChange={(e) =>
                      setBoxItems((prev) =>
                        prev.map((b, i) => (i === idx ? { ...b, length: parseFloat(e.target.value) || 0 } : b)),
                      )
                    }
                    className="w-full px-2 py-1.5 bg-slate-50 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">W</label>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={item.width || ""}
                    onChange={(e) =>
                      setBoxItems((prev) =>
                        prev.map((b, i) => (i === idx ? { ...b, width: parseFloat(e.target.value) || 0 } : b)),
                      )
                    }
                    className="w-full px-2 py-1.5 bg-slate-50 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">H</label>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={item.height || ""}
                    onChange={(e) =>
                      setBoxItems((prev) =>
                        prev.map((b, i) => (i === idx ? { ...b, height: parseFloat(e.target.value) || 0 } : b)),
                      )
                    }
                    className="w-full px-2 py-1.5 bg-slate-50 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                {weightMode === "MANUAL" && (
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">Wt (kg)</label>
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={item.weight || ""}
                      onChange={(e) =>
                        setBoxItems((prev) =>
                          prev.map((b, i) => (i === idx ? { ...b, weight: parseFloat(e.target.value) || 0 } : b)),
                        )
                      }
                      className="w-full px-2 py-1.5 bg-slate-50 border border-slate-300 rounded-lg font-mono"
                    />
                  </div>
                )}
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Qty</label>
                  <input
                    type="number"
                    min={1}
                    value={item.quantity}
                    onChange={(e) =>
                      setBoxItems((prev) =>
                        prev.map((b, i) => (i === idx ? { ...b, quantity: parseInt(e.target.value, 10) || 1 } : b)),
                      )
                    }
                    className="w-full px-2 py-1.5 bg-slate-50 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div className="flex justify-end">
                  {boxItems.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setBoxItems((prev) => prev.filter((_, i) => i !== idx))}
                      className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{loading ? "Saving..." : "Save Changes"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
