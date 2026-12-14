// @vitest-environment jsdom
import "fake-indexeddb/auto";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { App } from "../src/App";
import type { MindMapDoc } from "../src/model/types";
import { clearAllData, loadMap, saveMap } from "../src/store/mapStore";

afterEach(async () => {
  cleanup();
  vi.useRealTimers();
  history.replaceState(null, "", "/");
  await clearAllData();
});

function map(id: string): MindMapDoc {
  return { schemaVersion: 1, id, title: id, root: { id: "root", topic: id, children: [] } };
}
const canvas = () => document.querySelector(".react-flow__nodes");
async function open(id: string) {
  history.replaceState(null, "", `/?map=${id}`);
  render(<App />);
  await waitFor(() => expect(canvas()?.textContent).toContain(id), { timeout: 5000 });
}
function add(text: string) {
  const input = screen.getByLabelText("Quick add topic");
  fireEvent.change(input, { target: { value: text } });
  fireEvent.keyDown(input, { key: "Enter" });
}
function menu(title: string, item: string) {
  fireEvent.click(screen.getByTitle(title, { exact: true }));
  fireEvent.click(screen.getByText(item, { exact: true }));
}
it.each(["New", "Duplicate"])(
  "saves the outgoing map on %s before the debounce expires",
  async (action) => {
    const a = map("Outgoing");
    await saveMap(a);
    await open(a.id);
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    add("Last change");
    expect(canvas()?.textContent).toContain("Last change");
    expect((await loadMap(a.id))?.root.children).toHaveLength(0);
    if (action === "New")
      fireEvent.change(screen.getByLabelText("New map from a template or example"), {
        target: { value: "blank" },
      });
    else menu("More", "Duplicate map");
    const incoming = new URL(location.href).searchParams.get("map");
    if (!incoming) throw new Error("Missing incoming map ID");
    expect(incoming).not.toBe(a.id);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });
    vi.useRealTimers();
    if (action === "Duplicate") {
      expect((await loadMap(incoming))?.root.children.map((n) => n.topic)).toContain("Last change");
    } else expect((await loadMap(incoming))?.root.children).toHaveLength(0);
    cleanup();
    await open(a.id);
    expect(canvas()?.textContent).toContain("Last change");
    expect((await loadMap(a.id))?.root.children.map((n) => n.topic)).toContain("Last change");
  },
);
it("refreshes a linked branch on the canvas and keeps it through another edit and reopen", async () => {
  const source = map("Source");
  source.root.children = [{ id: "s", topic: "Fresh child", children: [] }];
  const a = map("Target");
  a.root.children = [
    {
      id: "linked",
      topic: "Linked",
      rollup: source.id,
      children: [{ id: "o", topic: "Old child", children: [] }],
    },
    { id: "other", topic: "Other branch", children: [] },
  ];
  await saveMap(source);
  await saveMap(a);
  await open(a.id);
  expect(canvas()?.textContent).toContain("Old child");
  menu("Insert", "Refresh all roll-ups");
  await waitFor(() => expect(canvas()?.textContent).toContain("Fresh child"));
  expect(canvas()?.textContent).not.toContain("Old child");
  fireEvent.doubleClick(screen.getByText("Other branch", { selector: ".react-flow__node span" }));
  const editor = screen.getByLabelText(/edit topic.*Other branch/i);
  editor.textContent = "Other edit";
  fireEvent.blur(editor);
  await waitFor(async () => {
    const saved = await loadMap(a.id);
    expect(saved?.root.children[1].topic).toBe("Other edit");
    expect(saved?.root.children[0].children.map((n) => n.topic)).toEqual(["Fresh child"]);
  });
  cleanup();
  await open(a.id);
  expect(canvas()?.textContent).toContain("Fresh child");
  expect(canvas()?.textContent).toContain("Other edit");
  expect(canvas()?.textContent).not.toContain("Old child");
});
