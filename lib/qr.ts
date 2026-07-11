import QRCode from "qrcode";

export async function qrDataUrl(url: string): Promise<string> {
  return QRCode.toDataURL(url, {
    errorCorrectionLevel: "M",
    margin: 1,
    width: 320,
    color: { dark: "#0B0B0F", light: "#FFFFFF" }
  });
}
