/** What Launch Control's server side and screen share. Types and words only. */
import type { LaunchState } from "./state.ts";
import type { MirrorStatus } from "./edge-config.ts";

export interface Screens {
  public: number;
  stage: number;
  stage_linked: number;
  rehearsal: number;
  rehearsal_linked: number;
}

export interface LaunchEvent {
  id: number;
  action: "go" | "abort" | "reset" | "settings" | "rehearse";
  mode_before: string;
  mode_after: string;
  target_at: string | null;
  launch_at: string | null;
  screens: number;
  admin_name: string | null;
  created_at: string;
}

export interface LaunchStatus {
  screens: Screens | null;
  events: LaunchEvent[];
  mirror: MirrorStatus;
  /** The server has what it needs to count screens (the service key). */
  counting: boolean;
  /** PREVIEW_SECRET is set, so "Preview site" works. */
  previewReady: boolean;
  /** LAUNCH_GATE_DISABLED=1: visitors get the normal site whatever is pressed here. */
  gateOff: boolean;
  /** The web server's clock against the database's, in ms. */
  clockGap: number;
}

export interface LaunchResult {
  error?: string;
  stepUp?: true;
  /** The row after the change, with the database clock. */
  state?: LaunchState;
}

export interface LaunchSettings {
  targetAt: string;
  countdownSeconds: number;
  headline: string;
  subline: string;
  eventLine: string;
  autoLaunch: boolean;
  stageSound: boolean;
}
