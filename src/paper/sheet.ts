// The colored sheet a picture is glued on: goes into the style of the element around it (class "sheet").
import { getPictures } from "../beads/parse";
import { colorsOf } from "./colors";

export const sheetStyle = (id: string) => {
  const p = getPictures().get(id);
  return p ? `--sheet:${colorsOf(p).sheet}` : undefined;
};
