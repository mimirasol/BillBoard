/**
 * A generic binary Max Heap (priority queue).
 *
 * Advertisements are inserted with a numeric priority; extractMax() always
 * returns the highest-priority item first. Used to rank ads for placement
 * instead of relying solely on Array.prototype.sort.
 */
export class MaxHeap<T> {
  private items: { value: T; priority: number }[] = [];

  get size(): number {
    return this.items.length;
  }

  peek(): T | undefined {
    return this.items[0]?.value;
  }

  insert(value: T, priority: number): void {
    this.items.push({ value, priority });
    this.bubbleUp(this.items.length - 1);
  }

  extractMax(): T | undefined {
    if (this.items.length === 0) return undefined;
    const top = this.items[0];
    const last = this.items.pop()!;
    if (this.items.length > 0) {
      this.items[0] = last;
      this.bubbleDown(0);
    }
    return top.value;
  }

  /** Drain the heap into a fully-ordered array (highest priority first). */
  toSortedArray(): T[] {
    const clone = new MaxHeap<T>();
    clone.items = [...this.items];
    const out: T[] = [];
    while (clone.size > 0) out.push(clone.extractMax()!);
    return out;
  }

  static build<U>(entries: { value: U; priority: number }[]): MaxHeap<U> {
    const heap = new MaxHeap<U>();
    for (const e of entries) heap.insert(e.value, e.priority);
    return heap;
  }

  private bubbleUp(i: number): void {
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.items[i].priority <= this.items[parent].priority) break;
      this.swap(i, parent);
      i = parent;
    }
  }

  private bubbleDown(i: number): void {
    const n = this.items.length;
    while (true) {
      const left = 2 * i + 1;
      const right = 2 * i + 2;
      let largest = i;
      if (left < n && this.items[left].priority > this.items[largest].priority)
        largest = left;
      if (right < n && this.items[right].priority > this.items[largest].priority)
        largest = right;
      if (largest === i) break;
      this.swap(i, largest);
      i = largest;
    }
  }

  private swap(a: number, b: number): void {
    [this.items[a], this.items[b]] = [this.items[b], this.items[a]];
  }
}
