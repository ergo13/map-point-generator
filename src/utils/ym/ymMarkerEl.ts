import { OVERPASS_REF_TO_COLOR } from "@/constants/colors";
import type { OVERPASS_REFS_UNION } from "@/constants/overpassRefs";

export function ymMapMarkerEl(tag: keyof HTMLElementTagNameMap, key: OVERPASS_REFS_UNION) {
  const markEl = document.createElement(tag);
  markEl.style.width = "5px";
  markEl.style.height = "5px";
  markEl.style.borderRadius = "50%";
  markEl.style.backgroundColor = OVERPASS_REF_TO_COLOR[key];

  markEl.style.outline = "1px solid";
  markEl.style.outlineColor = "black";

  markEl.style.transform = "translate(-50%, -50%)";

  return markEl;
}
