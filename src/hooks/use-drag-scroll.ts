/**
 * Lets a mouse grab a horizontally scrolling rail and drag it (touch and touchpads scroll it
 * natively). A drag never opens the link it started on; a plain click still does.
 * `onActivity` runs while dragging, e.g. to pause automatic sliding.
 */
export function attachDragScroll(node: HTMLElement, onActivity?: () => void): () => void {
  let drag: { x: number; left: number; moved: boolean } | null = null;
  let suppressClick = false;
  const onDown = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    drag = { x: e.clientX, left: node.scrollLeft, moved: false };
  };
  const onMove = (e: PointerEvent) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) < 6) return;
    if (!drag.moved) {
      drag.moved = true;
      node.classList.add("is-dragging");
    }
    onActivity?.();
    node.scrollLeft = drag.left - dx;
    e.preventDefault();
  };
  const onUp = () => {
    if (!drag) return;
    suppressClick = drag.moved;
    drag = null;
    node.classList.remove("is-dragging");
  };
  const onClick = (e: MouseEvent) => {
    if (!suppressClick) return;
    suppressClick = false;
    e.preventDefault();
    e.stopPropagation();
  };
  const noNativeDrag = (e: DragEvent) => e.preventDefault();
  node.addEventListener("pointerdown", onDown);
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  node.addEventListener("click", onClick, true);
  node.addEventListener("dragstart", noNativeDrag);
  return () => {
    node.removeEventListener("pointerdown", onDown);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    node.removeEventListener("click", onClick, true);
    node.removeEventListener("dragstart", noNativeDrag);
  };
}
