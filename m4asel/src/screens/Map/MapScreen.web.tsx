import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState } from "react";
import WasherCard from "@/src/shared/components/WasherCard/WasherCard";
import { washersService } from "@/src/services/washers.service";
import type { Washer } from "@/types/api";
import boundary from "./nablus-boundary.json";
import "./map.web.css";

const token = process.env.EXPO_PUBLIC_MAPBOX_TOKEN?.trim();
const osm = '<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a>';
const outline = boundary.coordinates.map(ring => ring.map(([lon, lat]) => L.latLng(lat, lon)));

function pin(position: L.LatLng, label: string, symbol: string, client = false) {
  const badge = document.createElement("span");
  badge.className = "lam3i-pin" + (client ? " lam3i-client" : "");
  badge.textContent = symbol;
  const icon = L.divIcon({html:badge, className:"lam3i-marker", iconSize:[32,36], iconAnchor:[16,36]});
  return L.marker(position, {icon, title:label, alt:label, keyboard:!client});
}

type Route = { distance:number; duration:number; geometry:{ coordinates:[number,number][] } };

async function directions(start: L.LatLng, end: L.LatLng, signal: AbortSignal): Promise<Route> {
  if (!token) throw new Error("Missing Mapbox token");
  const points = [start,end].map(p => [p.lng,p.lat].join(",")).join(";");
  const query = new URLSearchParams({geometries:"geojson", overview:"full", access_token:token});
  const response = await fetch("https://api.mapbox.com/directions/v5/mapbox/driving/" + points + "?" + query, {signal});
  if (!response.ok) throw new Error("Directions unavailable");
  const route: Route | undefined = (await response.json()).routes?.[0];
  if (!route?.geometry.coordinates.length || !Number.isFinite(route.distance) || !Number.isFinite(route.duration))
    throw new Error("No driving route");
  return route;
}

export default function MapScreen() {
  const container = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const selectCard = useRef<Array<(scrollToCard?: boolean) => void>>([]);
  const [activeId, setActiveId] = useState<Washer["id"]>();
  const [cards, setCards] = useState<Washer[]>([]);
  const fitPins = useRef<(coveredHeight: number) => void>(() => {});
  useEffect(() => {
    if (cards.length && strip.current && container.current) {
      fitPins.current(container.current.getBoundingClientRect().bottom - strip.current.getBoundingClientRect().top);
    }
  }, [cards]);
  const [status, setStatus] = useState("");
  const [routeUnavailable, setRouteUnavailable] = useState(false);
  const [attempt, retry] = useState(0);

  useEffect(() => {
    if (!container.current) return;
    let active = true;
    let pending: AbortController | undefined;
    let selectedMarker: L.Marker | undefined;
    const map = L.map(container.current, { attributionControl: false });
    const tiles = token
      ? "https://api.mapbox.com/styles/v1/mapbox/light-v11/tiles/256/{z}/{x}/{y}?access_token=" + encodeURIComponent(token)
      : "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
    L.tileLayer(tiles, {maxZoom:19, attribution:token
      ? '<a href="https://www.mapbox.com/">© Mapbox</a> · ' + osm + ' · <a href="https://apps.mapbox.com/feedback/">Improve this map</a>'
      : osm}).addTo(map);
    const city = L.polygon(outline,{interactive:false,color:"#347d71",weight:2,fillOpacity:.08}).addTo(map);
    map.fitBounds(city.getBounds(), {padding:[16,20]});
    const routeLayer = L.layerGroup().addTo(map);
    const resize = new ResizeObserver(() => map.invalidateSize());
    resize.observe(container.current);

    async function choose(washer: Washer, marker: L.Marker, client: L.LatLng) {
      if (selectedMarker === marker) return;
      pending?.abort();
      const controller = new AbortController();
      pending = controller;
      selectedMarker?.getElement()?.classList.remove("lam3i-selected");
      selectedMarker = marker;
      setActiveId(washer.id);
      marker.getElement()?.classList.add("lam3i-selected");
      const start = marker.getLatLng();
      // Move the camera to the selected washer (and the client, so the route fits),
      // keeping both clear of the card strip that covers the bottom of the map.
      const covered = container.current && strip.current
        ? container.current.getBoundingClientRect().bottom - strip.current.getBoundingClientRect().top
        : 0;
      map.flyToBounds(L.latLngBounds([start, client]), {
        paddingTopLeft:[40,60],
        paddingBottomRight:[40,Math.min(map.getSize().y - 90, covered + 24)],
        maxZoom:15,
        duration:0.6,
      });
      const lineStyle = {color:"#08776a",weight:4,interactive:false};
      routeLayer.clearLayers();
      L.polyline([start,client], {...lineStyle,dashArray:"4 7"}).addTo(routeLayer);
      setRouteUnavailable(false);
      try {
        const route = await directions(start,client,controller.signal);
        if (controller.signal.aborted) return;
        routeLayer.clearLayers();
        const path = route.geometry.coordinates.map(([lon,lat]) => L.latLng(lat,lon));
        L.polyline(path,lineStyle).addTo(routeLayer);
      } catch {
        if (!controller.signal.aborted) setRouteUnavailable(true);
      }
    }

    setCards([]);
    selectCard.current = [];
    setRouteUnavailable(false);
    setStatus("جارٍ تحديد موقعك…");
    navigator.geolocation?.getCurrentPosition(async ({ coords }) => {
      if (!active) return;
      const client = L.latLng(coords.latitude, coords.longitude);
      pin(client,"موقعك","●",true).addTo(map);
      try {
        // GET /washers now returns matrix-ranked washers with real road distance/time.
        const washers = await washersService.nearby(client.lat, client.lng);
        if (!active) return;
        const bounds = city.getBounds().extend(client);
        washers.forEach((washer,index) => {
          const location = L.latLng(washer.latitude,washer.longitude);
          bounds.extend(location);
          const marker = pin(location,washer.display_name,String(index+1)).addTo(map);
          const activate = (scrollToCard = false) => {
            const list = strip.current;
            if (scrollToCard && list) {
              const slide = list.children[index] as HTMLElement;
              list.scrollLeft = slide.offsetLeft - (list.children[0] as HTMLElement).offsetLeft;
            }
            void choose(washer,marker,client);
          };
          selectCard.current.push(activate);
          marker.on("click", () => activate(true));
          if (index === 0) activate();
        });
        setCards(washers);
        fitPins.current = coveredHeight => map.fitBounds(bounds, {
          paddingTopLeft:[22,44],
          paddingBottomRight:[22,Math.min(map.getSize().y - 90, coveredHeight + 16)],
          maxZoom:15,
          animate:false,
        });
        setStatus(washers.length ? "" : "لا توجد مغاسل قريبة");
      } catch { if (active) setStatus("تعذر تحميل المغاسل"); }
    }, () => { if (active) setStatus("تعذر تحديد موقعك. تحقق من إذن الموقع."); }, {timeout:15000});
    if (!navigator.geolocation) setStatus("خدمة الموقع غير متاحة");
    return () => { active = false; pending?.abort(); resize.disconnect(); map.remove(); };
  }, [attempt]);

  return <div className="lam3i-map-screen">
    <div ref={container} className="lam3i-map" aria-label="خريطة المغاسل"/>
    {status && <div className="lam3i-map-status" role="status">{status} <button onClick={() => retry(n => n+1)}>تحديث</button></div>}
    {routeUnavailable && <div className="lam3i-map-status" role="status">تعذّر رسم المسار</div>}
    {cards.length > 0 && <div className="lam3i-washer-carousel">
    <div ref={strip} className="lam3i-washer-list" dir="ltr"
      role="region" aria-label="المغاسل القريبة" tabIndex={0}
      onScroll={({currentTarget}) => {
        const [first, second] = currentTarget.children as unknown as [HTMLElement, HTMLElement?];
        const index = second ? Math.round(currentTarget.scrollLeft / (second.offsetLeft - first.offsetLeft)) : 0;
        selectCard.current[index]?.();
      }}>
      {cards.map(washer => <div className="lam3i-washer-slide" key={washer.id}>
        <WasherCard item={washer}/>
      </div>)}
    </div>
    <div className="lam3i-washer-dots" dir="ltr" role="group" aria-label="اختيار المغسلة">
      {cards.map((washer,index) => <button key={washer.id} type="button"
        aria-label={washer.display_name} aria-pressed={washer.id === activeId}
        onClick={() => selectCard.current[index]?.(true)} />)}
    </div>
    </div>}
  </div>;
}

