import { useEffect, useRef, useState } from "react";
import { Cartesian3, Cartographic, CesiumWidget, Color, EllipsoidTerrainProvider, ImageryLayer, Math as GeoMath, PointPrimitiveCollection, SceneMode, ScreenSpaceEventHandler, ScreenSpaceEventType, UrlTemplateImageryProvider, WebMercatorTilingScheme } from "cesium";
import { SimControl } from "./FlightDeck";

export interface WorldPosition { lat: number; lon: number }

/** A separate globe keeps pre-flight map navigation away from the live flight camera. */
export function WorldPlacement({ position, onChange }: { position: WorldPosition; onChange: (p: WorldPosition) => void }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<CesiumWidget | null>(null);
  const change = useRef(onChange);
  change.current = onChange;
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!el.current) return;
    let widget: CesiumWidget | null = null;
    let handler: ScreenSpaceEventHandler | null = null;
    try {
      widget = new CesiumWidget(el.current, {
        sceneMode: SceneMode.SCENE2D,
        terrainProvider: new EllipsoidTerrainProvider(),
        baseLayer: new ImageryLayer(new UrlTemplateImageryProvider({
          url: "https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg",
          tilingScheme: new WebMercatorTilingScheme(),
          maximumLevel: 14,
          credit: "Sentinel-2 cloudless © EOX / Copernicus",
        })),
        contextOptions: { webgl: { powerPreference: "low-power" } },
      });
      map.current = widget;
      widget.scene.screenSpaceCameraController.enableTilt = false;
      widget.scene.screenSpaceCameraController.enableRotate = false;
      widget.camera.setView({ destination: Cartesian3.fromDegrees(position.lon, position.lat, 18000000) });
      handler = new ScreenSpaceEventHandler(widget.canvas);
      handler.setInputAction((event: { position: { x: number; y: number } }) => {
        const w = map.current;
        if (!w) return;
        const point = w.camera.pickEllipsoid(event.position, w.scene.globe.ellipsoid);
        if (!point) return;
        const geo = Cartographic.fromCartesian(point);
        change.current({ lat: Number(GeoMath.toDegrees(geo.latitude).toFixed(6)), lon: Number(GeoMath.toDegrees(geo.longitude).toFixed(6)) });
      }, ScreenSpaceEventType.LEFT_CLICK);
    } catch { setFailed(true); }
    return () => { handler?.destroy(); if (widget && !widget.isDestroyed()) widget.destroy(); map.current = null; };
  }, []);
  useEffect(() => {
    const w = map.current;
    if (!w || !Number.isFinite(position.lat) || !Number.isFinite(position.lon) || Math.abs(position.lat) > 90 || Math.abs(position.lon) > 180) return;
    w.scene.primitives.removeAll();
    // The selection stays visible at any zoom using the globe's point collection.
    const tokens = getComputedStyle(document.documentElement);
    const points = w.scene.primitives.add(new PointPrimitiveCollection());
    points.add({ position: Cartesian3.fromDegrees(position.lon, position.lat), color: Color.fromCssColorString(tokens.getPropertyValue("--replay-accent").trim()), pixelSize: 12, outlineColor: Color.fromCssColorString(tokens.getPropertyValue("--replay-surface").trim()), outlineWidth: 2, disableDepthTestDistance: Number.POSITIVE_INFINITY });
  }, [position]);
  const zoom = (factor: number) => { const w = map.current; if (w) w.camera.zoomIn(w.camera.positionCartographic.height * factor); };
  return <section className="world-placement" aria-label="Worldwide placement">
    <div ref={el} className="placement-map" role="application" aria-label="Earth placement map" />
    {failed && <p role="status">Map unavailable. Enter coordinates below.</p>}
    <div className="placement-tools">
      <SimControl aria-label="Zoom in" onClick={() => zoom(0.5)}>+</SimControl>
      <SimControl aria-label="Zoom out" onClick={() => zoom(-1)}>−</SimControl>
      <SimControl onClick={() => map.current?.camera.setView({ destination: Cartesian3.fromDegrees(position.lon, position.lat, 150000) })}>Center on position</SimControl>
    </div>
    <output>{Number.isFinite(position.lat) ? position.lat.toFixed(5) : "—"}°, {Number.isFinite(position.lon) ? position.lon.toFixed(5) : "—"}°</output>
  </section>;
}