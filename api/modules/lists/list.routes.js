import express from 'express';
import { getAll, getById, create, update, deleteById, copy } from './list.controller.js';
import { validateListCreation, validateListUpdate } from './list.middleware.js';
import { validateId } from '../../middlewares/common.middleware.js';
import { authenticate } from '../auth/auth.middleware.js';
import { checkBoardAccess } from '../../middlewares/access.middleware.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Lists
 *   description: Gestion des listes de tâches
 */

/**
 * @swagger
 * /lists:
 *   get:
 *     summary: Récupérer toutes les listes d'un tableau
 *     tags: [Lists]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: boardId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Liste des listes retournée
 */
router.get('/', authenticate, checkBoardAccess('viewer'), getAll);

/**
 * @swagger
 * /lists/{id}:
 *   get:
 *     summary: Récupérer une liste par son ID
 *     tags: [Lists]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: query
 *         name: boardId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Détails de la liste
 */
router.get('/:id', authenticate, checkBoardAccess('viewer'), validateId, getById);

/**
 * @swagger
 * /lists:
 *   post:
 *     summary: Créer une nouvelle liste
 *     tags: [Lists]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, board_id]
 *             properties:
 *               title: { type: string }
 *               board_id: { type: integer }
 *               position: { type: integer }
 *     responses:
 *       201:
 *         description: Liste créée
 */
router.post('/', authenticate, checkBoardAccess('editor'), validateListCreation, create);

/**
 * @swagger
 * /lists/{id}:
 *   patch:
 *     summary: Mettre à jour une liste
 *     tags: [Lists]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: body
 *         name: board_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Liste mise à jour
 */
router.patch('/:id', authenticate, checkBoardAccess('editor'), validateId, validateListUpdate, update);

/**
 * @swagger
 * /lists/{id}/copy:
 *   post:
 *     summary: Copier une liste et ses cartes
 *     tags: [Lists]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: query
 *         name: boardId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       201:
 *         description: Liste copiée avec succès
 */
router.post('/:id/copy', authenticate, checkBoardAccess('editor'), validateId, copy);

/**
 * @swagger
 * /lists/{id}:
 *   delete:
 *     summary: Supprimer une liste
 *     tags: [Lists]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: query
 *         name: boardId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Liste supprimée
 */
router.delete('/:id', authenticate, checkBoardAccess('editor'), validateId, deleteById);

export default router;
