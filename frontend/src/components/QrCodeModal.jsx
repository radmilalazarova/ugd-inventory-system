// src/components/QrCodeModal.jsx
// Prikaz na QR kod za sredstvo so opcija za pecatenje

import { useState, useEffect } from "react";
import { getAssetQrCode } from "../services/assetService";

function QrCodeModal({ asset, onClose }) {
    const [qrBase64, setQrBase64] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadQrCode = async () => {
            try {
                setIsLoading(true);
                const data = await getAssetQrCode(asset.id);
                setQrBase64(data.qrCode)
            } catch {
                setQrBase64(null);
            } finally {
                setIsLoading(false);
            }
        };

        loadQrCode();
    }, [asset.id]);

    const handlePrint = () => {
        window.print();
    };

    return (
        <div style={{
            position: "fixed", inset: 0,
            background: "rgba(0,0,0,0.5)",
            display: "flex", alignItems: "center", justifyContent: "center",
            zIndex: 1000,
        }}>
            <div style={{
                background: "white",
                borderRadius: "12px",
                padding: "2rem",
                width: "400px",
                textAlign: "center",
            }}>
                {/* Print Layout - se prikazuva samo pri pecatenje */}
                <style>{`
          @media print {
            body * { visibility: hidden; }
            .print-area, .print-area * { visibility: visible; }
            .print-area { position: fixed; top: 0; left: 0; width: 100%; }
            .no-print { display: none; }
          }
        `}</style>

                <div className="print-area">
                    <h2 style={{ color: "#1e3a5f", marginTop: 0 }}>QR Код</h2>

                    {/* Informacii za sredstvoto */}
                    <div style={{
                        background: "#f8fafc",
                        borderRadius: "8px",
                        padding: "1rem",
                        marginBottom: "1rem",
                        textAlign: "left",
                    }}>
                        <p style={{ margin: "0.25rem 0", fontWeight: "600" }}>{asset.name}</p>
                        <p style={{ margin: "0.25rem 0", color: "#64748b", fontSize: "0.9rem" }}>
                            {asset.inventoryNumber}
                        </p>
                        <p style={{ margin: "0.25rem 0", color: "#64748b", fontSize: "0.9rem" }}>
                            {asset.locationName}
                        </p>
                    </div>

                    {/* QR Kod slika */}
                    <div style={{
                        border: "2px solid #e2e8f0",
                        borderRadius: "8px",
                        padding: "1rem",
                        marginBottom: "1rem",
                        display: "inline-block",
                    }}>
                        {isLoading ? (
                            <p style={{ color: "#64748b" }}>Вчитување...</p>
                        ) : qrBase64 ? (
                            <img
                                src={`data:image/png;base64,${qrBase64}`}
                                alt="QR Код"
                                style={{ width: "200px", height: "200px" }}
                            />
                        ) : (
                            // Placeholder za mock rezim
                            <div style={{
                                width: "200px", height: "200px",
                                background: "#f1f5f9",
                                display: "flex", alignItems: "center", justifyContent: "center",
                                color: "#94a3b8", fontSize: "0.85rem",
                            }}>
                                QR: {asset.inventoryNumber}
                            </div>
                        )}
                    </div>

                    {/* Inventaren broj citliv so golо oko */}
                    <p style={{
                        fontWeight: "700",
                        fontSize: "1.1rem",
                        letterSpacing: "0.1em",
                        color: "#000000",
                    }}>
                        {asset.inventoryNumber}
                    </p>
                    <p style={{ color: "#64748b", fontSize: "0.8rem" }}>
                        Универзитет Гоце Делчев - Штип
                    </p>
                </div>

                {/* Kopinja za pecatenje i zatvoranje */}
                <div className="no-print" style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
                    <button
                        onClick={handlePrint}
                        style={{
                            flex: 1,
                            background: "var(--hover-bg, #FFFFFF)",
                            color: "var(--hover-text, #dc2626)",
                            border: "1px solid #dc2626",
                            padding: "0.75rem",
                            borderRadius: "8px",
                            cursor: "pointer",
                            fontWeight: "520",
                            fontSize: "0.95rem",
                            transition: "all 0.2s"
                        }}
                        onMouseEnter={(e) => {
                            e.target.style.setProperty("--hover-bg", "#dc2626");
                            e.target.style.setProperty("--hover-text", "#FFFFFF");
                        }}
                        onMouseLeave={(e) => {
                            e.target.style.removeProperty("--hover-bg");
                            e.target.style.removeProperty("--hover-text");
                        }}
                    >
                        Печати
                    </button>
                    <button
                        onClick={onClose}
                        style={{
                            flex: 1,
                            background: "var(--hover-bg, #FFFFFF)",
                            color: "var(--hover-text, #dc2626)",
                            border: "1px solid #dc2626",
                            padding: "0.75rem",
                            borderRadius: "8px",
                            cursor: "pointer",
                            fontWeight: "520",
                            fontSize: "0.95rem",
                            transition: "all 0.2s"
                        }}
                        onMouseEnter={(e) => {
                            e.target.style.setProperty("--hover-bg", "#dc2626");
                            e.target.style.setProperty("--hover-text", "#FFFFFF");
                        }}
                        onMouseLeave={(e) => {
                            e.target.style.removeProperty("--hover-bg");
                            e.target.style.removeProperty("--hover-text");
                        }}
                    >
                        Затвори
                    </button>
                </div>
            </div>
        </div>
    );
}

export default QrCodeModal;