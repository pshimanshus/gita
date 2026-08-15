import { SpeakFlow } from "@/components/SpeakFlow";

/** The flow owns the full screen — no app chrome competing with the question. */
export default function Speak() {
  return <SpeakFlow />;
}
