import { clearPendingRosaries } from "@/lib/rosary/pending";
import { clearProgress } from "@/lib/sequence/progress";
import { clearSimbangGabi } from "@/lib/simbang-gabi/store";

/**
 * Forgets what this device kept for the account: signed-in pages cached by the service worker, the
 * offline library copy, unsynced Rosary sessions, the saved prayer position and Simbang Gabi marks and intention. Call from client
 * code on sign-out or after the account is deleted, and wait for it before leaving the page.
 */
export async function clearDeviceData(): Promise<void> {
  clearPendingRosaries();
  clearProgress();
  clearSimbangGabi();
  navigator.serviceWorker?.controller?.postMessage({ type: "clear-private-pages" });
  try {
    // Loaded on demand so the IndexedDB code stays out of the main bundle.
    const { wipeLibrary } = await import("@/lib/library/sync");
    await wipeLibrary();
  } catch {
    /* storage unavailable: nothing was kept */
  }
}
