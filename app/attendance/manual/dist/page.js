'use client';
"use strict";
exports.__esModule = true;
var react_1 = require("react");
var navigation_1 = require("next/navigation");
var Header_1 = require("../../../components/Header");
var BottomNavigation_1 = require("../../../components/BottomNavigation");
function ManualAttendancePage() {
    var router = navigation_1.useRouter();
    var _a = react_1.useState(null), location = _a[0], setLocation = _a[1]; // store {lat, lng}
    var _b = react_1.useState(''), taskNote = _b[0], setTaskNote = _b[1];
    var _c = react_1.useState(true), showBiometricOption = _c[0], setShowBiometricOption = _c[1];
    var _d = react_1.useState(false), showSuccess = _d[0], setShowSuccess = _d[1];
    var _e = react_1.useState(false), loadingLocation = _e[0], setLoadingLocation = _e[1];
    var handleShareLocation = function () {
        if (!navigator.geolocation) {
            alert('Geolocation is not supported by your browser');
            return;
        }
        setLoadingLocation(true);
        navigator.geolocation.getCurrentPosition(function (position) {
            setLocation({
                lat: position.coords.latitude.toFixed(6),
                lng: position.coords.longitude.toFixed(6)
            });
            setLoadingLocation(false);
        }, function (error) {
            alert('Unable to retrieve your location. Please allow location access.');
            setLoadingLocation(false);
        });
    };
    var handleCheckIn = function () {
        if (location) {
            setShowSuccess(true);
            // Keep success message for 2 seconds, then just close it
            setTimeout(function () {
                setShowSuccess(false);
            }, 2000);
        }
    };
    return (React.createElement("div", { className: "min-h-screen bg-gray-50" },
        React.createElement(Header_1["default"], { title: "Manual Mode", showBack: true, onBack: function () { return router.back(); } }),
        React.createElement("div", { className: "pt-20 pb-20 px-4" },
            React.createElement("div", { className: "bg-yellow-50 rounded-xl p-4 border border-yellow-200 mb-6" },
                React.createElement("div", { className: "flex items-center" },
                    React.createElement("div", { className: "w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center mr-3" },
                        React.createElement("i", { className: "ri-map-pin-line text-yellow-600" })),
                    React.createElement("div", { className: "flex-1" },
                        React.createElement("h4", { className: "font-medium text-yellow-900" }, "Offsite Mode Active"),
                        React.createElement("p", { className: "text-sm text-yellow-700" }, "You are outside the main office geofence")))),
            React.createElement("div", { className: "bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6" },
                React.createElement("h3", { className: "font-semibold text-gray-900 mb-4" }, "Share Your Current Location"),
                React.createElement("button", { onClick: handleShareLocation, disabled: loadingLocation, className: "w-full py-3 px-6 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed" }, loadingLocation ? 'Fetching Location...' : 'Share Location'),
                location && (React.createElement("div", { className: "mt-4 p-3 bg-blue-50 rounded-lg text-sm text-blue-900" },
                    React.createElement("p", null,
                        React.createElement("strong", null, "Latitude:"),
                        " ",
                        location.lat),
                    React.createElement("p", null,
                        React.createElement("strong", null, "Longitude:"),
                        " ",
                        location.lng)))),
            React.createElement("div", { className: "bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6" },
                React.createElement("h3", { className: "font-semibold text-gray-900 mb-4" }, "Add Task Note (Optional)"),
                React.createElement("textarea", { value: taskNote, onChange: function (e) { return setTaskNote(e.target.value.slice(0, 500)); }, placeholder: "Describe your work activity, client meeting, or reason for offsite work...", className: "w-full h-24 p-3 border border-gray-200 rounded-lg resize-none text-sm", maxLength: 500 }),
                React.createElement("div", { className: "flex justify-between items-center mt-2" },
                    React.createElement("p", { className: "text-xs text-gray-500" }, "Optional field for work documentation"),
                    React.createElement("p", { className: "text-xs text-gray-400" },
                        taskNote.length,
                        "/500"))),
            React.createElement("div", { className: "bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6" },
                React.createElement("div", { className: "flex items-center justify-between mb-4" },
                    React.createElement("h3", { className: "font-semibold text-gray-900" }, "Biometric Verification"),
                    React.createElement("div", { className: "flex items-center" },
                        React.createElement("input", { type: "checkbox", id: "biometric-toggle", checked: showBiometricOption, onChange: function (e) { return setShowBiometricOption(e.target.checked); }, className: "sr-only" }),
                        React.createElement("label", { htmlFor: "biometric-toggle", className: "relative inline-flex h-6 w-11 items-center rounded-full cursor-pointer transition-colors " + (showBiometricOption ? 'bg-blue-600' : 'bg-gray-200') },
                            React.createElement("span", { className: "inline-block h-4 w-4 transform rounded-full bg-white transition-transform " + (showBiometricOption ? 'translate-x-6' : 'translate-x-1') })))),
                React.createElement("p", { className: "text-sm text-gray-600 mb-4" }, showBiometricOption
                    ? 'Biometric verification will be required for enhanced security'
                    : 'Check-in will proceed without biometric verification'),
                showBiometricOption && (React.createElement("div", { className: "bg-blue-50 rounded-lg p-3" },
                    React.createElement("div", { className: "flex items-center" },
                        React.createElement("i", { className: "ri-shield-check-line text-blue-600 mr-2" }),
                        React.createElement("span", { className: "text-sm font-medium text-blue-900" }, "Enhanced security enabled"))))),
            React.createElement("button", { onClick: handleCheckIn, disabled: !location, className: "w-full !rounded-button py-4 px-6 font-semibold transition-colors " + (location
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed') }, location ? 'Check In with Current Location' : 'Share Location to Continue')),
        showSuccess && (React.createElement("div", { className: "fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" },
            React.createElement("div", { className: "bg-white rounded-xl p-6 w-full max-w-sm text-center" },
                React.createElement("div", { className: "w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4" },
                    React.createElement("i", { className: "ri-check-line text-3xl text-green-600" })),
                React.createElement("h3", { className: "text-lg font-semibold text-gray-900 mb-2" }, "Check-In Successful!"),
                React.createElement("p", { className: "text-gray-600 text-sm" }, "Your attendance has been recorded for offsite work.")))),
        React.createElement(BottomNavigation_1["default"], { currentPath: "/attendance" })));
}
exports["default"] = ManualAttendancePage;
