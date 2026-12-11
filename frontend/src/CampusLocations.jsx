
import React from "react";
import { QRCodeSVG } from "qrcode.react";
import "./CampusLocations.css";

const locations = [
  { id: 1, name: "Computer Lab 1", building: "Computer Science Block", floor: "1st Floor" },
  { id: 2, name: "Computer Lab 2", building: "Computer Science Block", floor: "2nd Floor" },
  { id: 3, name: "Library", building: "Main Block", floor: "Ground Floor" },
  { id: 4, name: "Classroom 101", building: "Main Block", floor: "1st Floor" },
  { id: 5, name: "Classroom 201", building: "Main Block", floor: "2nd Floor" },
  { id: 6, name: "Canteen", building: "Campus Common Area", floor: "Ground Floor" },
  { id: 7, name: "Mechanical Lab", building: "Mechanical Block", floor: "Ground Floor" },
  { id: 8, name: "Electrical Lab", building: "Electrical Block", floor: "1st Floor" },
  { id: 9, name: "Auditorium", building: "Main Block", floor: "Ground Floor" },
  { id: 10, name: "Washroom - Main Block", building: "Main Block", floor: "Ground Floor" },
];

function CampusLocations({ onSelectLocation }) {
  const getQRUrl = (location) => {
    return `${window.location.origin}/?location=${encodeURIComponent(location.name)}`;
  };

  const downloadQR = (location) => {
    const svg = document.getElementById(`qr-${location.id}`);
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const image = new Image();
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");

    image.onload = () => {
      canvas.width = 400;
      canvas.height = 400;
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, 400, 400);
      context.drawImage(image, 20, 20, 360, 360);

      const link = document.createElement("a");
      link.download = `${location.name.replaceAll(" ", "_")}_QR.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    };

    image.src =
      "data:image/svg+xml;charset=utf-8," +
      encodeURIComponent(svgData);
  };

  return (
    <div className="campus-page">
      <div className="campus-heading">
        <div>
          <h2>Campus Locations</h2>
          <p>Find campus locations and download their unique QR codes.</p>
        </div>
        <span className="location-count">{locations.length} Locations</span>
      </div>

      <div className="location-grid">
        {locations.map((location) => (
          <div className="location-card" key={location.id}>
            <div className="location-card-header">
              <span className="location-icon">📍</span>
              <span className="location-number">Location {location.id}</span>
            </div>

            <h3>{location.name}</h3>
            <p>{location.building}</p>
            <p className="floor-label">{location.floor}</p>

            <div className="qr-container">
              <QRCodeSVG
                id={`qr-${location.id}`}
                value={getQRUrl(location)}
                size={150}
                level="H"
                includeMargin
              />
            </div>

            <p className="scan-text">Scan to report a complaint</p>

            <button
              className="qr-download-btn"
              onClick={() => downloadQR(location)}
            >
              Download QR Code
            </button>

            <button
              className="location-report-btn"
              onClick={() => onSelectLocation(location.name)}
            >
              Report Issue Here
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default CampusLocations;
