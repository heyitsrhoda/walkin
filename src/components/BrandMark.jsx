import { logoDataUri } from "@/lib/brand";

export default function BrandMark({ variant = "dark", className = "h-8 w-8" }) {
  return (
    <img src={logoDataUri(variant)} alt="" width={32} height={32} className={className} />
  );
}