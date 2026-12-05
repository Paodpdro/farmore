/**
 * Parts of the Farmore module, shared by the 3D model and its accessible list.
 * Dimensions and exact parts are not final: see the [confirm] items. No specs are invented here.
 */

export type ModulePartId = "camera" | "loadcell" | "brix" | "probe" | "board" | "led";

export const MODULE_PARTS: { id: ModulePartId; n: number; name: string; line: string; confirm?: string }[] = [
  { id: "camera", n: 1, name: "Camera + CNN", line: "Checks size and visible condition with an image model." },
  { id: "loadcell", n: 2, name: "Load cell", line: "Weighs the batch on the platform." },
  { id: "probe", n: 3, name: "Firmness probe", line: "Tells fresh-market produce from cooking-grade." },
  { id: "brix", n: 4, name: "Brix sensor", line: "Measures sweetness from a drop of juice." },
  { id: "board", n: 5, name: "Circuit board", line: "Runs the measurements and sends the listing.", confirm: "microcontroller, connectivity" },
  { id: "led", n: 6, name: "Status LED", line: "Shows the module is ready for the next batch." },
];

/** Not-final hardware details, always shown beside the model. */
export const MODULE_CONFIRM = ["module size", "microcontroller", "connectivity"];
