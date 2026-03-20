import { useEffect, useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { DndContext, DragOverlay } from "@dnd-kit/core";
import { SortableContext, horizontalListSortingStrategy } from "@dnd-kit/sortable";
import { ListColumn } from "./ListColumn";
import { SortableCard } from "./SortableCard";
import Card from "./Card";
import { createList, deleteList, updateList, copyList } from "../lib/services/list.service";
import { createCard, updateCard as updateCardApi } from "../lib/services/card.service";
import { useAuth } from "../lib/hooks/useAuth";
import { useKanbanDnd } from "../lib/hooks/useKanbanDnd";
import ModalCreateBoard from "./modals/ModalCreateBoard";
import { FaPlus, FaFolderPlus } from "react-icons/fa";
import { useBoard } from "../lib/context/BoardContext";
import { useBoards } from "../lib/context/BoardsContext";


export default function Board() {
  const { user } = useAuth();
  const { boardId } = useParams();
  const navigate = useNavigate();

  const { boards, createBoard } = useBoards();
  const { activeBoard, lists, setLists, loading, error, setError, fetchBoardDetails, lazyLoadMembers } = useBoard();

  const [newListName, setNewListName] = useState("");
  const [isBoardModalOpen, setIsBoardModalOpen] = useState(false);

  const {
    sensors,
    activeId,
    activeType,
    handleDragStart,
    handleDragOver,
    handleDragEnd,
    collisionDetection,
    dropAnimation
  } = useKanbanDnd({
    lists,
    setLists,
    updateList,
    updateCardApi,
    setError,
    activeBoardId: activeBoard?.id
  });

  const listIds = useMemo(() => lists.map(l => l.id), [lists]);

  useEffect(() => {
    if (boardId) {
      fetchBoardDetails(boardId);
      lazyLoadMembers(boardId);
    }
  }, [boardId, fetchBoardDetails, lazyLoadMembers]);

  const handleCreateList = async () => {
    if (!newListName || !activeBoard) return;
    try {
      const created = await createList({
        title: newListName,
        board_id: activeBoard.id
      });
      setLists([...lists, created]);
      setNewListName("");
    } catch (err) {
      console.error("[Board] handleCreateList error:", err);
      setError("Erreur lors de la création de la liste.");
    }
  };

  const onUpdateListTitle = async (id, newTitle) => {
    try {
      await updateList({ id, title: newTitle });
      setLists(prev => prev.map(l => l.id === id ? { ...l, title: newTitle } : l));
    } catch (err) {
      setError("Erreur lors de la mise à jour du titre.");
    }
  };

  const onAddCard = async (listId, content) => {
    try {
      const newCard = await createCard({
        content,
        list_id: listId,
        position: 1,
        board_id: activeBoard.id
      });
      setLists(prev => prev.map(l => l.id === listId ? { ...l, cards: [...(l.cards || []), newCard] } : l));
    } catch (err) {
      setError("Erreur création carte.");
    }
  };

  const onUpdateCard = (listId, updatedCard) => {
    setLists(prev => prev.map(l => l.id === listId ? {
      ...l,
      cards: l.cards.map(c => c.id === updatedCard.id ? updatedCard : c)
    } : l));
  };

  const onDeleteCard = (listId, cardId) => {
    setLists(prev => prev.map(l => l.id === listId ? {
      ...l,
      cards: l.cards.filter(c => c.id !== cardId)
    } : l));
  };

  if (loading) {
    return (
      <div className="flex-1 p-6 flex gap-4 overflow-hidden">
        <div className="w-80 h-[500px] bg-slate-800/40 rounded-xl animate-pulse"></div>
        <div className="w-80 h-[300px] bg-slate-800/40 rounded-xl animate-pulse"></div>
        <div className="w-80 h-[400px] bg-slate-800/40 rounded-xl animate-pulse"></div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-hidden bg-transparent">

      <div className="flex-1 flex flex-col min-h-0 overflow-hidden px-4 pt-4">
        {error && (
          <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 px-4 py-3 rounded-xl mb-4 text-sm flex justify-between items-center">
            <span>{error}</span>
            <button onClick={() => setError("")} className="hover:text-white">&times;</button>
          </div>
        )}

        <div className="mb-6 flex flex-col lg:flex-row gap-4 items-stretch lg:items-center">

          <div className="flex-1 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <div className="relative flex-1 sm:max-w-xs group">
              <input
                type="text"
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                placeholder="Nom de la nouvelle liste..."
                className="glass-input w-full py-2.5 px-4 pr-10 text-sm focus:ring-2 focus:ring-indigo-500/50"
                onKeyDown={(e) => e.key === 'Enter' && handleCreateList()}
                disabled={!activeBoard}
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors pointer-events-none">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </div>
            </div>
            <button
              onClick={handleCreateList}
              disabled={!activeBoard || !newListName}
              className="glass-button py-2.5 px-6 rounded-xl text-sm font-bold shadow-lg shadow-indigo-500/10 active:scale-95 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Créer la liste
            </button>
          </div>
        </div>

        {!activeBoard ? (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 gap-4">
            <div className="w-16 h-16 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <p className="text-lg font-medium">Sélectionnez un tableau pour commencer</p>
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={collisionDetection}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
          >
            <div className="flex-1 flex flex-row gap-4 overflow-x-auto items-start pb-6 snap-x snap-mandatory custom-scrollbar">
              <SortableContext items={listIds} strategy={horizontalListSortingStrategy}>
                {lists.map((list) => (
                  <ListColumn
                    key={list.id}
                    list={list}
                    auth={{ user }}
                    boardId={activeBoard.id}
                    onUpdateListTitle={onUpdateListTitle}
                    onCopyList={async (id) => {
                      try {
                        await copyList(id, activeBoard.id);
                        fetchBoardDetails(activeBoard.id);
                      } catch (err) {
                        setError("Erreur lors de la copie de la liste.");
                      }
                    }}
                    onDeleteList={async (id) => {
                      await deleteList(id, activeBoard.id);
                      setLists(prev => prev.filter(l => l.id !== id));
                    }}
                    onMoveList={async (l, p) => {
                      await updateList({ id: l.id, position: parseInt(p), board_id: activeBoard.id });
                      fetchBoardDetails(activeBoard.id);
                    }}
                    onAddCard={onAddCard}
                    onUpdateCard={onUpdateCard}
                    onDeleteCard={onDeleteCard}
                  />
                ))}
              </SortableContext>
            </div>

            <DragOverlay dropAnimation={dropAnimation}>
              {activeId ? (
                activeType === 'List' ? (
                  <ListColumn
                    list={lists.find(l => l.id === activeId)}
                    auth={{ user }}
                    onUpdateListTitle={onUpdateListTitle}
                    onCopyList={() => { }}
                    onDeleteList={() => { }}
                    onMoveList={() => { }}
                    onAddCard={() => { }}
                    onUpdateCard={() => { }}
                    onDeleteCard={() => { }}
                  />
                ) : (
                  (() => {
                    const activeCard = lists.flatMap(l => l.cards || []).find(c => c.id === activeId);
                    return activeCard ? (
                      <Card card={activeCard} auth={{ user }} isOverlay />
                    ) : null;
                  })()
                )
              ) : null}
            </DragOverlay>
          </DndContext>
        )}
      </div>

      <ModalCreateBoard
        isOpen={isBoardModalOpen}
        onRequestClose={() => setIsBoardModalOpen(false)}
        onCreated={(newBoard) => {
          // Add locally, then navigate
          // Depending on API schema, but context already refetches on mount of new URL
          navigate(`/boards/${newBoard.id}`);
        }}
      />
    </div >
  );
}
