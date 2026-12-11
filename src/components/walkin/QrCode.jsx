export default function QrCode({ value, size = 132 }) {
  if (!value) return null;

  const src = `https://quickchart.io/qr?text=${encodeURIComponent(value)}&size=${size * 3}&margin=1&ecLevel=M`;

  return (
    <img
      src={src}
      alt="Promo code QR"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className="block rounded-md bg-white"
    />
  );
}