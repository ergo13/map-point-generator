import type { OverpassResponse } from "@/types/overpass";

const moscowQuery = `
    [out:json][timeout:25];
    (
    rel["name"="Москва"]["boundary"="administrative"]["admin_level"="4"];
    rel["boundary"="administrative"]["admin_level"="5"](r);
    );
    out geom;
`;

export async function makeOverpassRequest(query: string = moscowQuery): Promise<OverpassResponse> {
    const promises = [];
    const controllers: { controller: AbortController; index: number }[] = [];
    const overpassUrls = [
      "https://overpass-api.de/api/interpreter",
      "https://lz4.overpass-api.de/api/interpreter",
      "https://overpass.kumi.systems/api/interpreter",
      "https://overpass.openstreetmap.ru/cgi/interpreter",
    ];
  
    for (const [index, url] of overpassUrls.entries()) {
      const controller = new AbortController();
      controllers.push({ controller, index });
  
      promises.push(
        fetch(url, {
          method: "POST",
          body: query,
          signal: controller.signal,
        }).then((response) => ({ response, index }))
      );
    }
  
    const { response, index } = await Promise.race(promises);
    controllers.forEach((item) => {
      if (item.index !== index) {
        item.controller.abort();
      }
    });
    if (!response.ok) {
      throw new Error(`status: ${response.status}`);
    }
  
  
    return await response.json();
  }