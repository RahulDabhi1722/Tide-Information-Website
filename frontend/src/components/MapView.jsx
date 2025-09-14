import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const createCustomIcon = () => {
  return L.divIcon({
    className: "custom-pin",
    html: `<div class="pin-marker">
             <div class="pin-pulse"></div>
           </div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
};

const MapView = ({ lat, lon, coastName }) => {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!lat || !lon || !mapContainerRef.current) return;

    const style = document.createElement("style");
    style.innerHTML = `
      .pin-marker {
        width: 20px;
        height: 20px;
        border-radius: 50% 50% 50% 0;
        background: #00cae9;
        transform: rotate(-45deg);
        margin: -10px 0 0 -10px;
        animation: bounce 1s ease-in-out infinite;
        box-shadow: 0 0 0 rgba(0, 202, 233, 0.4);
      }
      .pin-pulse {
        background: rgba(0, 202, 233, 0.2);
        border-radius: 50%;
        height: 14px;
        width: 14px;
        position: absolute;
        left: 3px;
        top: 3px;
        transform: rotate(45deg);
      }
      @keyframes bounce {
        0% {transform: rotate(-45deg) translate(0, 0);}
        50% {transform: rotate(-45deg) translate(0, -5px);}
        100% {transform: rotate(-45deg) translate(0, 0);}
      }
    `;
    document.head.appendChild(style);

    setIsLoading(true);

    setTimeout(() => {
      if (!mapInstanceRef.current) {
        mapInstanceRef.current = L.map(mapContainerRef.current, {
          zoomControl: false,
          attributionControl: false,
        }).setView([lat, lon], 11);

        L.tileLayer(
          "https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}{r}.png",
          {
            maxZoom: 20,
            attribution:
              '&copy; <a href="https://stadiamaps.com/">Stadia Maps</a>, &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
          }
        ).addTo(mapInstanceRef.current);

        L.control
          .zoom({
            position: "topright",
          })
          .addTo(mapInstanceRef.current);

        L.control
          .attribution({
            position: "bottomright",
            prefix: "",
          })
          .addTo(mapInstanceRef.current);
      } else {
        mapInstanceRef.current.setView([lat, lon], 11);
      }

      mapInstanceRef.current.eachLayer((layer) => {
        if (layer instanceof L.Marker) {
          mapInstanceRef.current.removeLayer(layer);
        }
      });

      const customIcon = createCustomIcon();
      const marker = L.marker([lat, lon], { icon: customIcon }).addTo(
        mapInstanceRef.current
      );

      const popupContent = `
        <div class="bg-slate-800 text-cyan-300 p-2 rounded-lg shadow-lg text-center">
          <div class="font-bold">${coastName || "Coast"}</div>
          <div class="text-xs text-slate-300 mt-1">
            ${lat.toFixed(4)}, ${lon.toFixed(4)}
          </div>
        </div>
      `;

      marker
        .bindPopup(popupContent, {
          className: "custom-popup",
          closeButton: false,
          offset: [0, -10],
        })
        .openPopup();

      setIsLoading(false);
    }, 300);

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
      document.head.removeChild(style);
    };
  }, [lat, lon, coastName]);

  if (!lat || !lon) {
    return (
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-xl shadow-xl p-6 mb-6">
        <div className="flex flex-col items-center justify-center h-[300px] text-slate-400">
          <div className="text-5xl mb-4">📍</div>
          <div className="text-xl font-medium">Location not available</div>
          <p className="text-sm mt-2 text-center max-w-md">
            We couldn't determine the coastal location. Please check your
            connection or try a different location.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl shadow-xl mb-6 relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 z-10 bg-gradient-to-b from-slate-900/90 to-transparent h-10 pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 right-0 z-10 bg-gradient-to-t from-slate-900/90 to-transparent h-10 pointer-events-none"></div>

      <div className="absolute top-3 left-3 z-20 bg-slate-800/80 backdrop-blur-sm px-3 py-1 rounded-full text-sm text-cyan-300 font-medium shadow-lg">
        <span className="mr-1">📍</span> {coastName}
      </div>

      {isLoading && (
        <div className="absolute inset-0 bg-slate-900 z-30 flex items-center justify-center">
          <div className="animate-spin w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full"></div>
        </div>
      )}

      <div
        ref={mapContainerRef}
        className="rounded-xl shadow-lg"
        style={{ height: "350px", width: "100%" }}
      ></div>
    </div>
  );
};

export default MapView;
