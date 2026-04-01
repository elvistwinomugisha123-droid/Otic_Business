const express = require("express");
const body_parser = require("body-parser");
const axios = require("axios");
require('dotenv').config();

const app = express().use(body_parser.json());

// These look for the Keys you set up in Render, NOT the actual passwords.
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

// 2. RECEIVING MESSAGES & REPLYING (POST Request)
app.post("/webhook", async (req, res) => {
  const body = req.body;

  // Check if this is a WhatsApp message event
  if (body.object === "whatsapp_business_account") {
    if (
      body.entry &&
      body.entry[0].changes &&
      body.entry[0].changes[0].value.messages &&
      body.entry[0].changes[0].value.messages[0]
    ) {
      const endpoint = body.entry[0].changes[0].value;
      const phone_number_id = endpoint.metadata.phone_number_id;
      const
