const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

const {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
} = require("@simplewebauthn/server");
const { isoBase64URL } = require("@simplewebauthn/server/helpers");

dotenv.config();

const app = express();
app.use(cors({ origin: [process.env.ORIGIN || "http://localhost:3000"], credentials: true }));
app.use(express.json());

// Relying Party (RP) configuration
const rpName = process.env.RP_NAME || "AttendanceTracker";
const rpID = process.env.RP_ID || "localhost";
const origin = process.env.ORIGIN || "http://localhost:3000";

// In-memory user profile (MVP). Replace with DB in production.
let userProfile = {
  fullName: "",
  email: "",
  phone: "",
  department: "",
  designation: "",
  address: ""
};

// In-memory WebAuthn store for a single demo user
const user = {
  id: isoBase64URL.fromBuffer(Buffer.from("user-1")), // store id as base64url string
  username: "demo",
  devices: [] // { credentialID (base64url), credentialPublicKey (base64url), counter, transports? }
};

// Per-user challenges (registration/authentication)
const userChallenges = {
  registration: null,
  authentication: null,
};

// Test API
app.get("/", (req, res) => {
  res.send("Backend is running!");
});

// Example endpoint to validate location
app.post("/validate-location", (req, res) => {
  const { lat, lng } = req.body;
  // Compare with stored office coordinates (dummy example)
  const officeLat = 12.9716;
  const officeLng = 77.5946;
  const distance = Math.sqrt((lat - officeLat) ** 2 + (lng - officeLng) ** 2);
  res.json({ insideRadius: distance < 0.01 });
});

// Get current user profile
app.get("/profile", (req, res) => {
  res.json(userProfile);
});

// Update user profile
app.put("/profile", (req, res) => {
  const { fullName, email, phone, department, designation, address } = req.body || {};

  if (!fullName || !email) {
    return res.status(400).json({ message: "fullName and email are required" });
  }

  userProfile = {
    fullName: String(fullName || ""),
    email: String(email || ""),
    phone: String(phone || ""),
    department: String(department || ""),
    designation: String(designation || ""),
    address: String(address || "")
  };

  res.json(userProfile);
});

// WebAuthn: Registration (Passkey setup)
app.post("/webauthn/register/options", async (req, res) => {
  try {
    const options = await generateRegistrationOptions({
      rpName,
      rpID,
      userID: user.id,
      userName: user.username,
      timeout: 60_000,
      attestationType: "none",
      authenticatorSelection: {
        residentKey: "preferred",
        userVerification: "preferred",
        authenticatorAttachment: "platform",
      },
      excludeCredentials: user.devices.map((dev) => ({
        id: isoBase64URL.toBuffer(dev.credentialID),
        type: "public-key",
        transports: dev.transports || ["internal"],
      })),
    });

    userChallenges.registration = options.challenge;
    res.json(options);
  } catch (err) {
    res.status(500).json({ error: "Failed to generate registration options" });
  }
});

app.post("/webauthn/register/verify", async (req, res) => {
  try {
    const verification = await verifyRegistrationResponse({
      response: req.body,
      expectedChallenge: userChallenges.registration,
      expectedOrigin: origin,
      expectedRPID: rpID,
      requireUserVerification: true,
    });

    const { verified, registrationInfo } = verification;
    if (verified && registrationInfo) {
      const { credentialPublicKey, credentialID, counter, credentialDeviceType, credentialBackedUp } = registrationInfo;
      const existing = user.devices.find((d) => d.credentialID === isoBase64URL.fromBuffer(credentialID));
      if (!existing) {
        user.devices.push({
          credentialID: isoBase64URL.fromBuffer(credentialID),
          credentialPublicKey: isoBase64URL.fromBuffer(credentialPublicKey),
          counter,
          credentialDeviceType,
          credentialBackedUp,
        });
      }
    }

    userChallenges.registration = null;
    res.json({ verified });
  } catch (err) {
    res.status(400).json({ verified: false, error: "Registration verification failed" });
  }
});

// WebAuthn: Authentication (Attendance biometrics)
app.post("/webauthn/auth/options", async (req, res) => {
  try {
    const options = await generateAuthenticationOptions({
      rpID,
      timeout: 60_000,
      allowCredentials: user.devices.map((dev) => ({
        id: isoBase64URL.toBuffer(dev.credentialID),
        type: "public-key",
        transports: dev.transports || ["internal"],
      })),
      userVerification: "preferred",
    });

    userChallenges.authentication = options.challenge;
    res.json(options);
  } catch (err) {
    res.status(500).json({ error: "Failed to generate authentication options" });
  }
});

app.post("/webauthn/auth/verify", async (req, res) => {
  try {
    const body = req.body;
    const credentialID = isoBase64URL.fromBuffer(Buffer.from(body.rawId || ""));

    const authenticator = user.devices.find((dev) => dev.credentialID === credentialID);
    if (!authenticator) {
      return res.status(400).json({ verified: false, error: "Unknown authenticator" });
    }

    const verification = await verifyAuthenticationResponse({
      response: body,
      expectedChallenge: userChallenges.authentication,
      expectedOrigin: origin,
      expectedRPID: rpID,
      authenticator: {
        credentialID: isoBase64URL.toBuffer(authenticator.credentialID),
        credentialPublicKey: isoBase64URL.toBuffer(authenticator.credentialPublicKey),
        counter: authenticator.counter,
        transports: authenticator.transports,
      },
      requireUserVerification: true,
    });

    const { verified, authenticationInfo } = verification;
    if (verified && authenticationInfo) {
      authenticator.counter = authenticationInfo.newCounter;
    }

    userChallenges.authentication = null;
    res.json({ verified });
  } catch (err) {
    res.status(400).json({ verified: false, error: "Authentication verification failed" });
  }
});

app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});
