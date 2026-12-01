"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy, useSortable, arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { cn } from "@/lib/utils";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";

function SortableRow({ id, children }: { id: string; children: ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : undefined,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "relative flex items-center gap-2 rounded-[12px] border border-hi/[0.08] bg-surface p-2 pr-3 shadow-[inset_0_1px_0_rgb(var(--c-hi)/0.05)] transition-shadow",
        isDragging && "scale-[1.01] shadow-[0_18px_34px_-14px_rgb(var(--c-shadow)/0.7),0_0_0_2px_rgb(var(--c-accent)/0.7)]",
      )}
    >
      <button
        {...attributes}
        {...listeners}
        type="button"
        className="flex h-11 w-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-[8px] text-ink/45 hover:bg-hi/[0.05] hover:text-accent active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        aria-label="Drag to reorder (or press Space, then the arrow keys)"
      >
        <GripVertical className="h-4 w-4" />
      </button>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export function SortableList<T extends { id: string }>({
  items,
  renderItem,
  onReorder,
}: {
  items: T[];
  renderItem: (item: T) => ReactNode;
  onReorder: (orderedIds: string[]) => Promise<void>;
}) {
  const [localItems, setLocalItems] = useState(items);
  // A stable id, so dnd-kit's aria-describedby matches between server and client.
  const dndId = useId();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  // Resync when the server gives us fresh data (e.g. after a delete elsewhere
  // in this list triggers a revalidation) — `items` is otherwise only used
  // as the initial value for `localItems`, so without this a completed
  // delete/reorder wouldn't visibly update until a full page reload.
  useEffect(() => {
    setLocalItems(items);
  }, [items]);

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = localItems.findIndex((item) => item.id === active.id);
    const newIndex = localItems.findIndex((item) => item.id === over.id);
    const reordered = arrayMove(localItems, oldIndex, newIndex);
    setLocalItems(reordered);
    void onReorder(reordered.map((item) => item.id));
  }

  return (
    <DndContext id={dndId} sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={localItems.map((item) => item.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-2">
          {localItems.map((item) => (
            <SortableRow key={item.id} id={item.id}>
              {renderItem(item)}
            </SortableRow>
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
