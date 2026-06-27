import { useGameDispatch } from '@/hooks/useGame';
import { Modal } from '@/components/common/Modal';
import type { MinigameDefinition, MinigameResult } from '@/minigames/types';

interface MinigameModalProps {
  game: MinigameDefinition;
  onClose: () => void;
}

export function MinigameModal({ game, onClose }: MinigameModalProps) {
  const dispatch = useGameDispatch();

  function handleComplete(result: MinigameResult) {
    const reward = game.computeReward(result);
    dispatch({ type: 'MINIGAME_REWARD', reward });
    onClose();
  }

  return (
    <Modal title={`${game.icon} ${game.name}`} onClose={onClose}>
      <game.Component onComplete={handleComplete} onCancel={onClose} />
    </Modal>
  );
}
