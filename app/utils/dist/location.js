"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g;
    return g = { next: verb(0), "throw": verb(1), "return": verb(2) }, typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (_) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
exports.__esModule = true;
exports.validateLocation = void 0;
function validateLocation(companyAddress) {
    return __awaiter(this, void 0, void 0, function () {
        var geocode, companyCoords;
        var _this = this;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    geocode = function (address) { return __awaiter(_this, void 0, void 0, function () {
                        var res, data;
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0: return [4 /*yield*/, fetch("https://nominatim.openstreetmap.org/search?format=json&q=" + encodeURIComponent(address))];
                                case 1:
                                    res = _a.sent();
                                    return [4 /*yield*/, res.json()];
                                case 2:
                                    data = _a.sent();
                                    if (!data.length)
                                        return [2 /*return*/, null];
                                    return [2 /*return*/, {
                                            lat: parseFloat(data[0].lat),
                                            lon: parseFloat(data[0].lon)
                                        }];
                            }
                        });
                    }); };
                    return [4 /*yield*/, geocode(companyAddress)];
                case 1:
                    companyCoords = _a.sent();
                    if (!companyCoords) {
                        console.warn("❌ Company address not found in geocoding.");
                        return [2 /*return*/, false];
                    }
                    console.log("🏢 Company Coordinates:", companyCoords);
                    return [2 /*return*/, new Promise(function (resolve) {
                            navigator.geolocation.getCurrentPosition(function (pos) {
                                var userCoords = {
                                    lat: pos.coords.latitude,
                                    lon: pos.coords.longitude
                                };
                                console.log("📍 User Coordinates:", userCoords);
                                var distance = getDistanceFromLatLonInKm(userCoords.lat, userCoords.lon, companyCoords.lat, companyCoords.lon);
                                console.log("\uD83D\uDCCF Distance: " + distance.toFixed(3) + " km");
                                resolve(distance <= 0.2); // ✅ Only if ≤ 200 meters
                            }, function (err) {
                                console.error("❌ Geolocation error:", err);
                                resolve(false);
                            }, { enableHighAccuracy: true, timeout: 5000 });
                        })];
            }
        });
    });
}
exports.validateLocation = validateLocation;
function getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2) {
    var R = 6371;
    var dLat = deg2rad(lat2 - lat1);
    var dLon = deg2rad(lon2 - lon1);
    var a = Math.pow(Math.sin(dLat / 2), 2) +
        Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
            Math.pow(Math.sin(dLon / 2), 2);
    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}
function deg2rad(deg) {
    return deg * (Math.PI / 180);
}
