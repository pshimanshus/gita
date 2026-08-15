import { Recorder } from "@/components/Recorder";

export default function Speak() {
  return (
    <div className="px-4 pt-6">
      <h1 className="font-display text-[26px] font-semibold leading-snug tracking-tight">
        Aapke saath kya hua?
      </h1>
      <p className="mt-1.5 text-[14px] leading-relaxed text-muted">
        Apni bhasha mein boliye. Kis din, kis jagah, kis daftar ya kis aadmi ke saath — bas itna
        bata dijiye. Naam, number, account — kuch nahi chahiye.
      </p>

      <Recorder />
    </div>
  );
}
