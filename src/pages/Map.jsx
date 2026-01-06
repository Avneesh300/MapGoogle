import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";
import "../App.css";

export default function Map() {
  const mapRef = useRef(null);
  const [places, setPlaces] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);

  const totalLength = places.length
  // Fetch API Data
  const fetchPlaces = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/warehouse/locations`);

      if (response.data.statusCode === 200) {
        setPlaces(response.data.result || []);
      } else {
        console.error("Failed to fetch places:", response.data.message);
      }
    } catch (err) {
      console.error("Error fetching places:", err);
    }
  };

  useEffect(() => {
    fetchPlaces();
  }, []);

  // Load Google Maps Script
  useEffect(() => {

    // if (window.google) {
    //   initMap();
    //   return;
    // }

    const script = document.createElement("script");
    script.src =
      "https://maps.googleapis.com/maps/api/js?key=AIzaSyChkzx7VLXQr7LmaiBiRQOPcsgFuvkpeWc";
    script.async = true;
    script.defer = true;

    script.onload = () => {
      setIsLoaded(true);
      initMap();
    };

    script.onerror = () => {
      setLoadError(true);
    };

    document.body.appendChild(script);

    function initMap() {
      // if (!window.google) return;

      const map = new window.google.maps.Map(mapRef.current, {
        center: { lat: 22.9734, lng: 78.6569 },
        zoom: 5.2,
      });

      const infoWindow = new window.google.maps.InfoWindow();

      places.forEach((p) => {
        const marker = new window.google.maps.Marker({
          position: { lat: Number(p.latitude), lng: Number(p.longitude) },
          map,
        });

        marker.addListener("mouseover", () => {
          infoWindow.setContent(`
         <style>
  .row {
    display: flex;
    margin-bottom: 4px;
    white-space: nowrap; 
  }
  .label {
    width: 120px;
    font-weight: 600;
    color: #444;
    white-space: nowrap; 
  }
  .value {
    flex: 1;
    font-weight: 300;
    white-space: nowrap; 
    overflow: hidden; 
    text-overflow: ellipsis; 
  }
</style>

<div style="
  font-size:13px;
  line-height:1.3;
  padding:8px 12px;
  border:1px solid #ddd;
  border-radius:8px;
  background:#fff;
  width:100%;
  max-width:330px;
  font-family:Arial, sans-serif;
">

  <div style="
    font-weight:700;
    font-size:15px;
    margin-bottom:6px;
    text-transform:capitalize;
    color:#111;
  ">
    ${p.name}
  </div>

 <div class="row">
  <span class="label">Warehouse Id:</span>
  <span class="value">
    ${p._id ? p._id : "-"}
  </span>
</div>

  <div class="row">
  <span class="label">Warehouse Type:</span>
  <span class="value">
    ${p.warehouseType ? p.warehouseType : "-"}
  </span>
</div>

  <div class="row">
  <span class="label">Location:</span>
  <span class="value">
    ${
      p.city && p.state
        ? `${p.city}, ${p.state}`
        : p.city
          ? p.city
          : p.state
            ? p.state
            : "-"
    }
  </span>
</div>

  <div class="row">
  <span class="label">Total Area:</span>
  <span class="value">
    ${p.totalSqFeet ? p.totalSqFeet.toLocaleString() + " sq ft" : "-"}
  </span>
</div>
 <div class="row">
  <span class="label">Rent:</span>
  <span class="value" style="color:#059669; font-weight:700;">
    ${p.rent ? `₹${p.rent.toLocaleString()}/month` : "-"}
  </span>
</div>

</div>



          
          `);

          infoWindow.open(map, marker);
        });

        marker.addListener("mouseout", () => {
          infoWindow.close();
        });
      });
    }
  }, [places]);

  // -------- Loader UI --------
  if (loadError) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <div className="text-center">
          <p className="text-red-600 text-lg font-semibold">Error loading maps</p>
          <p className="text-gray-600 mt-2">Please check your API key and try again</p>
        </div>

      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-[550px] bg-gray-100 rounded-lg">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600 font-medium">Loading map...</p>
        </div>
      </div>
    );
  }

  // -------- Final Map UI --------
  return (
    <div className="w-full bg-white shadow-lg rounded-2xl">
      <div className="flex flex-row items-center justify-between">
        <div className="max-w-7xl  px-4 py-2">
          <h1 className="text-2xl font-bold text-gray-900">India Warehouse Locator</h1>
          <p className="text-sm text-gray-600 mt-1">
            Hover over markers to view warehouse details
          </p>
        </div>
        <div className="flex flex-row items-center gap-2 px-4 py-2">
          <span className="text-md text-gray-800 font-bold ">Total Warehouses:</span>
          <span className="text-md text-gray-500">{totalLength}</span>
        </div>
      </div>



      <div
        ref={mapRef}
        className="w-full h-[1000px] border border-gray-400 rounded-lg" ></div>
    </div>
  );
}
