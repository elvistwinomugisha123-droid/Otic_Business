const express = require("express");
const body_parser = require("body-parser");
require('dotenv').config();

const app = express().use(body_parser.json());

// Keys from your environment variables
const token = process.env.WHATSAPP_TOKEN; 
const verify_token = process.env.VERIFY_TOKEN;

// 1. THE HANDSHAKE (GET Request)
app.get("/webhook", (req, res) => {
  let mode = req.query["hub.mode"];
  let token_sent = req.query["hub.verify_token"];
  let challenge = req.query["hub.challenge"];

  if (mode && token_sent) {
    if (mode === "subscribe" && token_sent === verify_token) {
      console.log("WEBHOOK_VERIFIED! Handshake successful.");
      res.status(200).send(challenge);
    } else {
      console.log("FAILED: The tokens did not match.");
      res.sendStatus(403);
    }
  } else {
    res.sendStatus(400); 
  }
});

// 2. RECEIVING MESSAGES (POST Request - No Echo Reply)
app.post("/webhook", (req, res) => {
  const body = req.body;

  if (body.object === "whatsapp_business_account") {
    if (
      body.entry &&
      body.entry[0].changes &&
      body.entry[0].changes[0].value.messages &&
      body.entry[0].changes[0].value.messages[0]
    ) {
      const endpoint = body.entry[0].changes[0].value;
      const from = endpoint.messages[0].from; 
      const msg_body = endpoint.messages[0].text ? endpoint.messages[0].text.body : "[Non-text message]";

      // Logs incoming message to console without sending a reply back
      console.log(`Incoming message from ${from}: ${msg_body}`);
    }
    
    // Always return 200 OK so Meta doesn't retry sending the event
    res.sendStatus(200);
  } else {
    res.sendStatus(404);
  }
});

// 3. START THE SERVER
app.listen(process.env.PORT || 3000, () => {
  console.log("Webhook is listening and ready for Meta!");
});
