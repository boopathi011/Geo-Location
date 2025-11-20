export async function validateLocation(companyAddress: string) {
  const geocode = async (address: string) => {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}`
    );
    const data = await res.json();
    if (!data.length) return null;
    return {
      lat: parseFloat(data[0].lat),
      lon: parseFloat(data[0].lon)
    };
  };

  const companyCoords = await geocode(companyAddress);
  if (!companyCoords) {
    console.warn("❌ Company address not found in geocoding.");
    return false;
  }

  console.log("🏢 Company Coordinates:", companyCoords);

  return new Promise<boolean>((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const userCoords = {
          lat: pos.coords.latitude,
          lon: pos.coords.longitude
        };
        console.log("📍 User Coordinates:", userCoords);

        const distance = getDistanceFromLatLonInKm(
          userCoords.lat, userCoords.lon,
          companyCoords.lat, companyCoords.lon
        );

        console.log(`📏 Distance: ${distance.toFixed(3)} km`);
        resolve(distance <= 0.2); // ✅ Only if ≤ 200 meters
      },
      (err) => {
        console.error("❌ Geolocation error:", err);
        resolve(false);
      },
      { enableHighAccuracy: true, timeout: 5000 }
    );
  });
}

function getDistanceFromLatLonInKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) ** 2;
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function deg2rad(deg: number) {
  return deg * (Math.PI / 180);
}
