import { Recorder } from "@/components/Recorder";

export default function Speak() {
  return (
    <div className="px-4 pt-6">
      <h1 className="font-display text-[2.4rem] uppercase leading-[0.88] tracking-tight">
        Say what
        <br />
        <span className="scrawl">happened</span>
        <br />
        to you
      </h1>
      <p className="mt-4 max-w-[36ch] font-mono text-[11px] leading-relaxed text-smudge">
        Not what you think. Not what you heard. What happened — to you, on a date, in a place, and
        who did it. That is the only kind of account that can become a fact here.
      </p>

      <div className="mt-9">
        <Recorder />
      </div>
    </div>
  );
}
