const map = L.map("map").setView([-7.2756, 112.7426], 12);

// Basemap
const osm = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: "&copy; OpenStreetMap contributors"
}).addTo(map);

const cartoLight = L.tileLayer(
  "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
  {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap &copy; CARTO"
  }
);

// Layer Groups
const layerKecamatan = L.layerGroup().addTo(map);
const layerJalan = L.layerGroup().addTo(map);
const layerFasilitas = L.layerGroup().addTo(map);
const layerTambahan = L.layerGroup().addTo(map);

// 1. Batas Kecamatan Surabaya
fetch("data/batas_kecamatan.geojson")
  .then((res) => res.json())
  .then((data) => {
    const geo = L.geoJSON(data, {
      style: {
        color: "#1e3a8a",
        weight: 1.5,
        fillColor: "#3b82f6",
        fillOpacity: 0.28
      },
      onEachFeature: (feature, layer) => {
        const props = feature.properties || {};
        const nama = props.name || "Tanpa Nama";
        layer.bindPopup(
          `<strong>Kecamatan:</strong> ${nama}<br>` +
          `<strong>Admin Level:</strong> ${props.admin_level || "-"}`
        );
        layer.bindTooltip(nama, { sticky: true });
      }
    }).addTo(layerKecamatan);
    map.fitBounds(geo.getBounds());
  });

// 2. Jaringan Jalan Utama Surabaya
fetch("data/jaringan_jalan.geojson")
  .then((res) => res.json())
  .then((data) => {
    L.geoJSON(data, {
      style: {
        color: "#16a34a",
        weight: 2.2,
        opacity: 0.85
      },
      onEachFeature: (feature, layer) => {
        const props = feature.properties || {};
        layer.bindPopup(
          `<strong>Ruas Jalan:</strong> ${props.name || "Jalan Utama"}<br>` +
          `<strong>Klasifikasi:</strong> ${props.highway || "primary"}`
        );
      }
    }).addTo(layerJalan);
  });

// 3. Fasilitas Transportasi Surabaya
fetch("data/fasilitas_transportasi.geojson")
  .then((res) => res.json())
  .then((data) => {
    L.geoJSON(data, {
      pointToLayer: (feature, latlng) =>
        L.circleMarker(latlng, {
          radius: 5.5,
          fillColor: "#ef4444",
          color: "#ffffff",
          weight: 1.2,
          fillOpacity: 0.9
        }),
      onEachFeature: (feature, layer) => {
        const props = feature.properties || {};
        layer.bindPopup(
          `<strong>Fasilitas Transportasi:</strong> ${props.name || "Halte / Platform"}<br>` +
          `<strong>Jenis:</strong> ${props.public_transport || "platform"}`
        );
      }
    }).addTo(layerFasilitas);
  });

// 4. Fasilitas Tambahan (Hasil Digitasi)
fetch("data/fasilitas_tambahan.geojson")
  .then((res) => res.json())
  .then((data) => {
    L.geoJSON(data, {
      style: {
        color: "#b45309",
        weight: 2,
        fillColor: "#f59e0b",
        fillOpacity: 0.55
      },
      onEachFeature: (feature, layer) => {
        const props = feature.properties || {};
        layer.bindPopup(
          `<strong>Area Digitasi:</strong> ${props.nama || "Fasilitas Tambahan"}`
        );
      }
    }).addTo(layerTambahan);
  });

// Layer Toggle Control
const baseMaps = {
  "OpenStreetMap": osm,
  "CartoDB Positron": cartoLight
};

const overlayMaps = {
  "Batas Kecamatan Surabaya": layerKecamatan,
  "Jaringan Jalan Utama": layerJalan,
  "Fasilitas Transportasi": layerFasilitas,
  "Fasilitas Tambahan (Digitasi)": layerTambahan
};

L.control.layers(baseMaps, overlayMaps, { collapsed: false }).addTo(map);
L.control.scale({ imperial: false }).addTo(map);

// Search Control (Geocoder)
if (L.Control.geocoder) {
  L.Control.geocoder({ defaultMarkGeocode: true }).addTo(map);
}

// Legend Control
const legend = L.control({ position: "bottomright" });
legend.onAdd = function () {
  const div = L.DomUtil.create("div", "legend");
  div.innerHTML = `
    <h4>Legenda Peta</h4>
    <div class="legend-item">
      <span class="swatch-point" style="background:#ef4444;border:1px solid #991b1b;"></span>
      <span>Fasilitas Transportasi</span>
    </div>
    <div class="legend-item">
      <span class="swatch-poly" style="background:#f59e0b;border:1px solid #b45309;"></span>
      <span>Fasilitas Tambahan (Digitasi)</span>
    </div>
    <div class="legend-item">
      <span class="swatch-line" style="background:#16a34a;"></span>
      <span>Jaringan Jalan Utama</span>
    </div>
    <div class="legend-item">
      <span class="swatch-poly" style="background:rgba(59,130,246,0.35);border:1px solid #1e3a8a;"></span>
      <span>Batas Kecamatan Surabaya</span>
    </div>
  `;
  return div;
};
legend.addTo(map);