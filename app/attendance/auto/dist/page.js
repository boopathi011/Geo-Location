'use client';
"use strict";
exports.__esModule = true;
var react_1 = require("react");
var dynamic_1 = require("next/dynamic");
var navigation_1 = require("next/navigation");
require("leaflet/dist/leaflet.css");
var Header_1 = require("../../../components/Header");
var BottomNavigation_1 = require("../../../components/BottomNavigation");
// Dynamically import leaflet components
var MapContainer = dynamic_1["default"](function () { return Promise.resolve().then(function () { return require("react-leaflet"); }).then(function (m) { return m.MapContainer; }); }, { ssr: false });
var TileLayer = dynamic_1["default"](function () { return Promise.resolve().then(function () { return require("react-leaflet"); }).then(function (m) { return m.TileLayer; }); }, { ssr: false });
var Marker = dynamic_1["default"](function () { return Promise.resolve().then(function () { return require("react-leaflet"); }).then(function (m) { return m.Marker; }); }, { ssr: false });
var Popup = dynamic_1["default"](function () { return Promise.resolve().then(function () { return require("react-leaflet"); }).then(function (m) { return m.Popup; }); }, { ssr: false });
var Circle = dynamic_1["default"](function () { return Promise.resolve().then(function () { return require("react-leaflet"); }).then(function (m) { return m.Circle; }); }, { ssr: false });
var L;
if (typeof window !== "undefined") {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    L = require("leaflet");
}
var markerIcon = L
    ? new L.Icon({
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png'
    })
    : null;
function AutoAttendancePage() {
    var router = navigation_1.useRouter();
    var _a = react_1.useState(false), showBiometricPrompt = _a[0], setShowBiometricPrompt = _a[1];
    var _b = react_1.useState(false), isProcessing = _b[0], setIsProcessing = _b[1];
    var _c = react_1.useState(null), userLocation = _c[0], setUserLocation = _c[1];
    var _d = react_1.useState(false), isInsideGeofence = _d[0], setIsInsideGeofence = _d[1];
    // Address feature states
    var _e = react_1.useState(null), address = _e[0], setAddress = _e[1];
    var _f = react_1.useState(false), showAddressPrompt = _f[0], setShowAddressPrompt = _f[1];
    var _g = react_1.useState(""), tempAddress = _g[0], setTempAddress = _g[1];
    // Company location + geofence
    var registeredLocation = [11.26997444714647, 77.60310396031991];
    var geofenceRadius = 85; // meters
    // Load address from localStorage on mount
    react_1.useEffect(function () {
        try {
            var savedAddress = typeof window !== 'undefined'
                ? localStorage.getItem('savedAddress')
                : null;
            if (savedAddress)
                setAddress(savedAddress);
        }
        catch (e) {
            console.error('Failed to read savedAddress from localStorage', e);
        }
    }, []);
    // Load user location and check geofence
    react_1.useEffect(function () {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(function (pos) {
                var currentLoc = [pos.coords.latitude, pos.coords.longitude];
                setUserLocation(currentLoc);
                var distance = getDistanceFromLatLonInM(currentLoc[0], currentLoc[1], registeredLocation[0], registeredLocation[1]);
                setIsInsideGeofence(distance <= geofenceRadius);
            }, function (err) { return console.error('Error getting location:', err); }, { enableHighAccuracy: true });
        }
    }, []);
    var handleBiometricAuth = function () { return setShowBiometricPrompt(true); };
    var processBiometric = function () {
        setIsProcessing(true);
        setTimeout(function () {
            setIsProcessing(false);
            setShowBiometricPrompt(false);
            alert("Biometric check-in successful!");
        }, 2000);
    };
    // Open address input modal
    var openAddressPrompt = function () {
        setTempAddress(address || "");
        setShowAddressPrompt(true);
    };
    // Submit address from modal
    var submitAddress = function () {
        var trimmed = (tempAddress || "").trim();
        if (trimmed !== "") {
            setAddress(trimmed); // update state immediately
            try {
                if (typeof window !== 'undefined') {
                    localStorage.setItem('savedAddress', trimmed); // persist
                }
            }
            catch (e) {
                console.error('Failed to write savedAddress to localStorage', e);
            }
        }
        setShowAddressPrompt(false);
    };
    // Haversine distance (meters)
    function getDistanceFromLatLonInM(lat1, lon1, lat2, lon2) {
        var R = 6371000;
        var dLat = (lat2 - lat1) * Math.PI / 180;
        var dLon = (lon2 - lon1) * Math.PI / 180;
        var a = Math.pow(Math.sin(dLat / 2), 2) +
            Math.cos(lat1 * Math.PI / 180) *
                Math.cos(lat2 * Math.PI / 180) *
                Math.pow(Math.sin(dLon / 2), 2);
        var c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }
    return (react_1["default"].createElement("div", { className: "min-h-screen bg-gray-50" },
        react_1["default"].createElement(Header_1["default"], { title: "Automatic Mode", showBack: true, onBack: function () { return router.back(); } }),
        react_1["default"].createElement("div", { className: "pt-20 pb-20 px-4" },
            react_1["default"].createElement("div", { className: "bg-white rounded-xl shadow-sm border border-gray-100 mb-6 overflow-hidden" },
                react_1["default"].createElement("div", { className: "h-64 bg-gray-100 relative" },
                    react_1["default"].createElement(MapContainer, { center: userLocation || registeredLocation, zoom: 15, style: { height: '256px', width: '100%' } },
                        react_1["default"].createElement(TileLayer, { attribution: '\u00A9 <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>', url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" }),
                        userLocation && (react_1["default"].createElement(Marker, { position: userLocation, icon: markerIcon },
                            react_1["default"].createElement(Popup, null, "Your Current Location"))),
                        react_1["default"].createElement(Circle, { center: registeredLocation, radius: geofenceRadius, pathOptions: { color: 'blue', fillColor: 'blue', fillOpacity: 0.1 } })))),
            react_1["default"].createElement("div", { className: "bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6" },
                react_1["default"].createElement("h3", { className: "text-lg font-semibold mb-2" }, "Office Address"),
                react_1["default"].createElement("p", { className: "mb-4 text-gray-700" }, address || "No address set."),
                react_1["default"].createElement("button", { type: "button", onClick: openAddressPrompt, className: "bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700" }, address ? "Update Address" : "Set Address")),
            react_1["default"].createElement("div", { className: "bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6" },
                react_1["default"].createElement("div", { className: "text-center" },
                    react_1["default"].createElement("div", { className: "w-24 h-24 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg" },
                        react_1["default"].createElement("i", { className: "ri-fingerprint-line text-4xl text-white" })),
                    react_1["default"].createElement("h3", { className: "text-lg font-semibold text-gray-900 mb-2" }, "Ready for Check-In"),
                    react_1["default"].createElement("p", { className: "text-gray-600 text-sm mb-6" }, isInsideGeofence
                        ? 'Tap below to verify with biometrics.'
                        : 'You must be at the company location to check in.'),
                    react_1["default"].createElement("button", { type: "button", onClick: handleBiometricAuth, disabled: !isInsideGeofence, className: "w-full !rounded-button py-4 px-6 font-semibold shadow-sm transition-colors " + (isInsideGeofence
                            ? 'bg-blue-600 text-white hover:bg-blue-700'
                            : 'bg-gray-300 text-gray-500 cursor-not-allowed') }, "Start Biometric Verification")))),
        showAddressPrompt && (react_1["default"].createElement("div", { className: "fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" },
            react_1["default"].createElement("div", { className: "bg-white rounded-xl p-6 w-full max-w-sm" },
                react_1["default"].createElement("h3", { className: "text-lg font-semibold mb-4" }, "Enter Office Address"),
                react_1["default"].createElement("input", { type: "text", value: tempAddress, onChange: function (e) { return setTempAddress(e.target.value); }, placeholder: "Enter your office address", className: "w-full border border-gray-300 rounded-md px-3 py-2 mb-4" }),
                react_1["default"].createElement("div", { className: "flex justify-end space-x-3" },
                    react_1["default"].createElement("button", { type: "button", onClick: function () { return setShowAddressPrompt(false); }, className: "px-4 py-2 text-gray-600 hover:underline" }, "Cancel"),
                    react_1["default"].createElement("button", { type: "button", onClick: submitAddress, className: "bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700" }, "Save"))))),
        showBiometricPrompt && (react_1["default"].createElement("div", { className: "fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" },
            react_1["default"].createElement("div", { className: "bg-white rounded-xl p-6 w-full max-w-sm" },
                react_1["default"].createElement("div", { className: "text-center" },
                    react_1["default"].createElement("div", { className: "w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4" }, isProcessing ? (react_1["default"].createElement("div", { className: "animate-spin w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full" })) : (react_1["default"].createElement("i", { className: "ri-fingerprint-line text-3xl text-blue-600" }))),
                    react_1["default"].createElement("h3", { className: "text-lg font-semibold text-gray-900 mb-2" }, isProcessing ? 'Verifying...' : 'Biometric Authentication'),
                    react_1["default"].createElement("p", { className: "text-gray-600 text-sm mb-6" }, isProcessing
                        ? 'Please wait while we verify your identity'
                        : 'Place your finger on the sensor or look at the camera'),
                    !isProcessing && (react_1["default"].createElement("div", { className: "space-y-3" },
                        react_1["default"].createElement("button", { type: "button", onClick: processBiometric, className: "w-full !rounded-button bg-blue-600 text-white py-3 px-4 font-medium" }, "Use Fingerprint"),
                        react_1["default"].createElement("button", { type: "button", onClick: processBiometric, className: "w-full !rounded-button bg-gray-100 text-gray-700 py-3 px-4 font-medium" }, "Use Face ID"),
                        react_1["default"].createElement("button", { type: "button", onClick: function () { return setShowBiometricPrompt(false); }, className: "w-full text-gray-500 py-2 text-sm" }, "Cancel"))))))),
        react_1["default"].createElement(BottomNavigation_1["default"], { currentPath: "/attendance" })));
}
exports["default"] = AutoAttendancePage;
