import { describe, it, expect, vi } from 'vitest';
import { EventBus } from './eventBus.js';

describe('EventBus', () => {
    it('doit pouvoir émettre et écouter un évènement correctement', () => {
        const mockListener = vi.fn();
        
        // Souscription
        EventBus.on('board.updated', mockListener);
        
        // Émission
        const payload = { boardId: 1, changes: { name: 'New Name' } };
        EventBus.emit('board.updated', payload);
        
        // Vérification
        expect(mockListener).toHaveBeenCalledTimes(1);
        expect(mockListener).toHaveBeenCalledWith(payload);

        // Nettoyage pour éviter les fuites de tests
        EventBus.off('board.updated', mockListener);
    });
});
