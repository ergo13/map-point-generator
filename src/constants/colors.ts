import { OVERPASS_REFS } from "@/constants/overpassRefs";

export const OVERPASS_REF_TO_COLOR: Record<OVERPASS_REFS, string> = {
    [OVERPASS_REFS["ЦАО"]]: "#FF6B6B",   // Красный
    [OVERPASS_REFS["САО"]]: "#4ECDC4",   // Бирюзовый
    [OVERPASS_REFS["СВАО"]]: "#45B7D1",  // Голубой
    [OVERPASS_REFS["ВАО"]]: "#FFA07A",   // Светло-оранжевый
    [OVERPASS_REFS["ЮВАО"]]: "#98D8C8",  // Мятный
    [OVERPASS_REFS["ЮАО"]]: "#F7DC6F",   // Желтый
    [OVERPASS_REFS["ЮЗАО"]]: "#BB8FCE",  // Фиолетовый
    [OVERPASS_REFS["ЗАО"]]: "#85C1E2",   // Светло-синий
    [OVERPASS_REFS["СЗАО"]]: "#F8B88B",  // Персиковый
    [OVERPASS_REFS["ЗелАО"]]: "#52B788", // Зеленый
    [OVERPASS_REFS["ТАО"]]: "#AED9E0",   // Бледно-голубой
    [OVERPASS_REFS["НАО"]]: "#FAA0B9",   // Розовый
    [OVERPASS_REFS['RU-MOW']]: "#888888"  // Серый (граница города)
  };