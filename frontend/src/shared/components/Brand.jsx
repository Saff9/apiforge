import { Link } from "react-router-dom";

import brandLogo from "../../../Secure File Transfer Shield.png";

export default function Brand({ inverse = false }) {
  return (
    <Link
      className={`inline-flex items-center gap-2.5 font-semibold tracking-tight ${
        inverse ? "text-white" : "text-ink"
      }`}
      to="/"
      aria-label="APIForge home"
    >
      <span
        className={`grid h-9 w-9 place-items-center overflow-hidden rounded-xl ${
          inverse ? "bg-white/15" : "bg-surface-raised"
        }`}
      >
        <img className="h-full w-full object-contain" src={brandLogo} alt="" />
      </span>
      <span className="text-[17px]">APIForge</span>
    </Link>
  );
}
