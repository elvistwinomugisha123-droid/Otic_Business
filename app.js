const express = require("express");
const body_parser = require("body-parser");
const axios = require("axios");
require('dotenv').config();

const app = express().use(body_parser.json());

// These look for the Keys you set up in Render, NOT the actual passwords.
// DO NOT paste your real token or password on these lines!
const token = process.env.WHATSAPP_TOKEN; 
const verify_token = process.env.VERIFY_TOKEN;

// 1. THE HANDSHAKE (GET Request)
app.get("/webhook", (req, res) => {
  let mode = req.query["hub.mode"];
  let token_sent = req.query["hub.verify_token"];
  let challenge = req.query["hub.challenge"];

  // Check if a request is coming from Meta
  if (mode && token_sent) {
    // Check if the token Meta sent matches the one in Render
    if (mode === "subscribe" && token_sent === verify_token) {
      console.log("WEBHOOK_VERIFIED! Handshake successful.");
      // Send the challenge string back to Meta to confirm
      res.status(200).send(challenge);
    } else {
      console.log("FAILED: The tokens did not match.");
      res.sendStatus(403);
    }
  } else {
    // Bad request if parameters are missing
    res.sendStatus(400); 
  }
});

// 2. RECEIVING MESSAGES (POST Request)
app.post("/webhook", (req, res) => {
  console.log("Incoming Message:", JSON.stringify(req.body, null, 2));
  // Always return a 200 OK so Meta knows you got the message
  res.sendStatus(200);
});

// 3. START THE SERVER
app.listen(process.env.PORT || 3000, () => {
  console.log("Webhook is listening and ready for Meta!");
});

