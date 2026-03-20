import express from "express";
import { getAll, getById, create, update, deleteById } from './card.controller.js';
import { validateCardCreation, validateCardUpdate } from './card.middleware.js';
import { validateId } from '../../middlewares/common.middleware.js';
import { authenticate } from "../auth/auth.middleware.js";
import { checkBoardAccess } from "../../middlewares/access.middleware.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Cards
 *   description: Gestion des cartes de tâches
 */

/**
 * @swagger
 * /cards:
 *   get:
 *     summary: Récupérer toutes les cartes d'un tableau
 *     tags: [Cards]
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
 *         description: Liste des cartes retournée
 */
router.get('/', authenticate, checkBoardAccess('viewer'), getAll);

/**
 * @swagger
 * /cards/{id}:
 *   get:
 *     summary: Récupérer une carte par son ID
 *     tags: [Cards]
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
 *         description: Détails de la carte
 */
router.get('/:id', authenticate, checkBoardAccess('viewer'), validateId, getById);

/**
 * @swagger
 * /cards:
 *   post:
 *     summary: Créer une nouvelle carte
 *     tags: [Cards]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [content, list_id, board_id]
 *             properties:
 *               content: { type: string }
 *               list_id: { type: integer }
 *               board_id: { type: integer }
 *               position: { type: integer }
 *               color: { type: string }
 *     responses:
 *       201:
 *         description: Carte créée
 */
router.post('/', authenticate, checkBoardAccess('editor'), validateCardCreation, create);

/**
 * @swagger
 * /cards/{id}:
 *   patch:
 *     summary: Mettre à jour une carte
 *     tags: [Cards]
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
 *         description: Carte mise à jour
 */
router.patch('/:id', authenticate, checkBoardAccess('editor'), validateId, validateCardUpdate, update);

/**
 * @swagger
 * /cards/{id}:
 *   delete:
 *     summary: Supprimer une carte
 *     tags: [Cards]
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
 *         description: Carte supprimée
 */
router.delete('/:id', authenticate, checkBoardAccess('editor'), validateId, deleteById);

export default router;
