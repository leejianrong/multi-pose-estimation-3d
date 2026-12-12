import * as Tone from "tone";
import type { ActionPatch, ActionVoice } from "./action-sound";

/** Where the sound goes: the stereo output through one panner, or a node a test is recording. */
type Sink = Tone.ToneAudioNode;

/** Plays an action patch with a throwaway Tone synth, panned to the sculpture it came from. */
export class ToneActionVoice implements ActionVoice {
  constructor(private sink: Sink = Tone.getDestination()) {}

  play(patch: ActionPatch, at: { pan: number }): void {
    const panner = new Tone.Panner(at.pan).connect(this.sink);
    const synth = this.build(patch);
    synth.connect(panner);
    synth.volume.value = Tone.gainToDb(patch.gain);
    const t = Tone.now();
    if (synth instanceof Tone.NoiseSynth) synth.triggerAttackRelease(patch.duration_s, t);
    else {
      const note = patch.note ?? "C4";
      synth.triggerAttackRelease(note, patch.duration_s, t);
      if (patch.glide_to && "frequency" in synth) {
        (synth.frequency as Tone.Signal<"frequency">).exponentialRampTo(patch.glide_to, patch.duration_s, t);
      }
    }
    setTimeout(() => {
      synth.dispose();
      panner.dispose();
    }, (patch.duration_s + 1.5) * 1000);
  }

  private build(p: ActionPatch): Tone.NoiseSynth | Tone.MembraneSynth | Tone.FMSynth | Tone.AMSynth | Tone.Synth {
    const release = Math.max(0.05, p.duration_s * 0.5);
    switch (p.synth) {
      case "membrane":
        return new Tone.MembraneSynth({ envelope: { attack: 0.005, decay: p.duration_s, sustain: 0, release } });
      case "fm":
        return new Tone.FMSynth({ harmonicity: 1.5, modulationIndex: 6, envelope: { attack: 0.05, decay: 0.3, sustain: 0.4, release } });
      case "am":
        return new Tone.AMSynth({ harmonicity: 3, envelope: { attack: 0.01, decay: 0.2, sustain: 0.3, release } });
      case "noise":
        return new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: p.duration_s, sustain: 0, release: 0.02 } });
      default:
        return new Tone.Synth({ oscillator: { type: p.wave ?? "sine" }, envelope: { attack: 0.01, decay: 0.1, sustain: 0.6, release } });
    }
  }
}
