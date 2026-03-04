import { useEffect, useState, useMemo } from "react";
import { DndContext, DragOverlay } from "@dnd-kit/core";
import { SortableContext, horizontalListSortingStrategy } from "@dnd-kit/sortable";
import { ListColumn } from "./ListColumn";
import { SortableCard } from "./SortableCard";
import Card from "./Card";
import { getLists, createList, deleteList, updateList, copyList } from "../lib/services/list.service";
import { createCard, updateCard as updateCardApi } from "../lib/services/card.service";
import { useAuth } from "../lib/hooks/useAuth";
import { useKanbanDnd } from "../lib/hooks/useKanbanDnd";

export default function Board() {
  const { user } = useAuth();
  const [lists, setLists] = useState([]);
  const [newListName, setNewListName] = useState("");
  const [error, setError] = useState("");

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
    setError
  });

  useEffect(() => {
    console.log("[Board] Mounted");
    fetchLists();
  }, []);

  const fetchLists = async () => {
    try {
      console.log("[Board] Fetching lists...");
      const data = await getLists();
      console.log("[Board] Lists received:", data);
      setLists(data || []);
    } catch (err) {
      console.error("[Board] Fetch error:", err);
      setError("Impossible de charger les listes.");
    }
  };

  const handleCreateList = async () => {
    if (!newListName) return;
    try {
      const created = await createList({ title: newListName });
      setLists([...lists, created]);
      setNewListName("");
    } catch (err) {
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
      const newCard = await createCard({ content, list_id: listId, position: 1 });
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

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-hidden px-4">
      {error && <p className="text-red-500 mb-2">{error}</p>}

      {/* FORM AT THE TOP AS REQUESTED */}
      <div className="mb-6 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center pt-2">
        <div className="relative flex-1 sm:max-w-xs group">
          <input
            type="text"
            value={newListName}
            onChange={(e) => setNewListName(e.target.value)}
            placeholder="Nom de la nouvelle liste..."
            className="glass-input w-full py-2.5 px-4 pr-10 text-sm focus:ring-2 focus:ring-indigo-500/50"
            onKeyDown={(e) => e.key === 'Enter' && handleCreateList()}
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors pointer-events-none">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </div>
        </div>
        <button
          onClick={handleCreateList}
          className="glass-button py-2.5 px-6 rounded-xl text-sm font-bold shadow-lg shadow-indigo-500/10 active:scale-95 transition-transform"
        >
          Créer la liste
        </button>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={collisionDetection}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="flex-1 flex flex-row gap-4 overflow-x-auto items-start pb-6 snap-x snap-mandatory custom-scrollbar">
          <SortableContext items={useMemo(() => lists.map(l => l.id), [lists])} strategy={horizontalListSortingStrategy}>
            {lists.map((list) => (
              <ListColumn
                key={list.id}
                list={list}
                auth={{ user }}
                onUpdateListTitle={onUpdateListTitle}
                onCopyList={async (id) => {
                  try {
                    await copyList(id);
                    await fetchLists();
                  } catch (err) {
                    setError("Erreur lors de la copie de la liste.");
                  }
                }}
                onDeleteList={async (id) => {
                  await deleteList(id);
                  setLists(prev => prev.filter(l => l.id !== id));
                }}
                onMoveList={async (l, p) => {
                  await updateList({ id: l.id, position: parseInt(p) });
                  fetchLists();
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
                  <Card
                    card={activeCard}
                    auth={{ user }}
                    isOverlay
                  />
                ) : null;
              })()
            )
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
