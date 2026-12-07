type PauseCallback = () => void;

const activePlayers = new Map<string, PauseCallback>();

/**
 * Ensures at most one full-resolution video decoder is actively playing at a time
 * for smooth performance on modest hardware.
 */
export function registerVideoPlayer(id: string, pauseFn: PauseCallback): () => void {
  activePlayers.set(id, pauseFn);
  return () => {
    activePlayers.delete(id);
  };
}

export function claimActivePlayback(id: string): void {
  for (const [playerId, pauseFn] of activePlayers.entries()) {
    if (playerId !== id) {
      pauseFn();
    }
  }
}
