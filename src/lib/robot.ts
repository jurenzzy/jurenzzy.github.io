/**
 * Moves the robot in the drawn warehouse. It knows nothing about the page around it;
 * it only reports what happens to each box.
 */
import { DECK, DOCK, DROP, VIEW_BOX, bayShelf, bayStop, iso, palletPlace, polyline, route, shift } from "./warehouse";
import type { Point, Spot } from "./warehouse";

export type Stage = "shelf" | "ordered" | "picked" | "delivered";

interface Options {
  bays: string[];
  /** Called whenever a box, or the queue in front of it, changes. */
  onChange: (stages: Map<string, Stage>, queue: string[]) => void;
}

const SPEED = 5.2; // floor units per second
class Stopped extends Error {}

export function createRobot(scene: HTMLElement, { bays, onChange }: Options) {
  const get = (selector: string) => scene.querySelector<SVGGElement>(selector)!;
  const robot = get("[data-robot]");
  const behind = get("[data-behind]");
  const front = get("[data-front]");
  const path = get("[data-route]");
  const lamps = new Map(bays.map((bay) => [bay, get(`[data-lamp="${bay}"]`)]));
  const boxes = new Map(bays.map((bay) => [bay, get(`[data-box="${bay}"]`)]));
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  const stages = new Map<string, Stage>();
  let queue: string[] = [];
  let pallet: string[] = [];
  let at: Point = DOCK;
  let busy = false;
  let resets = 0; // a trip that started before a reset stops by itself

  const stand = (thing: SVGGElement, spot: Point | Spot) =>
    thing.setAttribute("transform", `translate(${shift(spot).map((v) => v.toFixed(1)).join(" ")})`);

  function set(bay: string, stage: Stage) {
    stages.set(bay, stage);
    const lamp = lamps.get(bay)!;
    lamp.classList.toggle("ready", stage === "shelf");
    lamp.classList.toggle("active", stage === "ordered");
    onChange(stages, queue);
  }

  /** Moves from one spot to another, slowing down at both ends. */
  function glide(from: readonly number[], to: readonly number[], ms: number, draw: (spot: Spot) => void) {
    const mine = resets;
    return new Promise<void>((done, stop) => {
      const began = performance.now();
      const step = (now: number) => {
        if (mine !== resets) return stop(new Stopped());
        const t = Math.min(Math.max((now - began) / ms, 0), 1);
        const eased = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
        draw(from.map((v, i) => v + (to[i] - v) * eased) as unknown as Spot);
        if (t < 1) requestAnimationFrame(step);
        else done();
      };
      requestAnimationFrame(step);
    });
  }

  async function drive(to: Point, box?: SVGGElement, stopEarly = () => false) {
    const corners = route(at, to);
    for (let i = 1; i < corners.length && !stopEarly(); i++) {
      const [p, q] = [corners[i - 1], corners[i]];
      const far = Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]);
      await glide(p, q, Math.max(200, (far / SPEED) * 1000), ([x, y]) => {
        stand(robot, [x, y]);
        if (box) stand(box, [x, y, DECK]);
      });
      at = q;
    }
  }

  async function deliver(bay: string) {
    const box = boxes.get(bay)!;
    const place = palletPlace(pallet.length);
    const stop = bayStop(bay);

    if (!calm.matches) {
      path.setAttribute("points", polyline([...route(at, stop), ...route(stop, DROP)]));
      await drive(stop);
      behind.append(box);
      set(bay, "picked");
      await glide(bayShelf(bay), [...stop, DECK], 420, (spot) => stand(box, spot));
      await drive(DROP, box);
      const above: Spot = [DROP[0], DROP[1], place[2] + 0.6];
      const over: Spot = [place[0], place[1], place[2] + 0.6];
      await glide([...DROP, DECK], above, 240, (spot) => stand(box, spot));
      front.append(box);
      await glide(above, over, 260, (spot) => stand(box, spot));
      await glide(over, place, 200, (spot) => stand(box, spot));
      path.removeAttribute("points");
    }
    front.append(box);
    stand(box, place);
    pallet.push(bay);
    set(bay, "delivered");
  }

  async function work() {
    if (busy) return;
    busy = true;
    const mine = resets;
    try {
      while (queue.length) {
        await deliver(queue[0]);
        queue.shift();
        onChange(stages, queue);
        if (!queue.length && !calm.matches) await drive(DOCK, undefined, () => queue.length > 0);
      }
    } catch (error) {
      if (!(error instanceof Stopped)) throw error;
    }
    if (mine === resets) busy = false;
  }

  /** Puts everything back where it was, even in the middle of a trip. */
  function reset() {
    resets++;
    busy = false;
    queue = [];
    pallet = [];
    at = DOCK;
    stand(robot, DOCK);
    path.removeAttribute("points");
    for (const bay of bays) {
      const box = boxes.get(bay)!;
      get(`[data-shelf="${bay}"]`).append(box);
      stand(box, bayShelf(bay));
      set(bay, "shelf");
    }
  }

  reset();
  return {
    reset,
    stage: (bay: string) => stages.get(bay)!,
    /** Reports the current state again, for example after another box is chosen. */
    refresh: () => onChange(stages, queue),
    order(bay: string) {
      queue.push(bay);
      set(bay, "ordered");
      work();
    },
  };
}

/** Shows the name of a box while the pointer is over it. */
export function nameBoxes(scene: HTMLElement, names: Map<string, string>, onHover: (bay: string) => void = () => {}) {
  const tip = scene.querySelector<HTMLElement>("[data-tip]")!;
  const svg = scene.querySelector("svg")!;
  svg.addEventListener("pointerover", (event) => {
    const bay = (event.target as Element).closest("[data-pick]")?.getAttribute("data-pick") ?? "";
    tip.hidden = !bay;
    onHover(bay);
    if (!bay) return;
    const [bx, by, bz] = bayShelf(bay);
    const [x, y] = iso(bx, by, bz + 0.8);
    tip.textContent = names.get(bay)!;
    tip.style.left = `${((x - VIEW_BOX.x) / VIEW_BOX.width) * 100}%`;
    tip.style.top = `${((y - VIEW_BOX.y) / VIEW_BOX.height) * svg.clientHeight}px`;
  });
  svg.addEventListener("pointerleave", () => {
    tip.hidden = true;
    onHover("");
  });
}
