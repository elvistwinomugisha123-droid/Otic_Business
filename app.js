const express = require("express");
const body_parser = require("body-parser");
const axios = require("axios");
require('dotenv').config();

const app = express().use(body_parser.json());

// These look for the Keys you set up in Render settings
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

// 2. RECEIVING MESSAGES & REPLYING (POST Request)
app.post("/webhook", async (req, res) => {
  const body = req.body;

  if (body.object === "whatsapp_business_account") {
    if (
      body.entry &&
      body.entry[0].changes &&
      body.entry[0].changes[0].value.messages &&
      body.entry[0].changes[0].value.messages[0]
    ) {
      const endpoint = body.entry[0].changes[0].value;
      const phone_number_id = endpoint.metadata.phone_number_id;
      const from = endpoint.messages[0].from; 
      const msg_body = endpoint.messages[0].text.body;

      console.log(`Incoming from ${from}: ${msg_body}`);

      try {
        await axios({
          method: "POST",
          url: `https://graph.facebook.com/v21.0/${phone_number_id}/messages`,
          data: {
            messaging_product: "whatsapp",
            to: from,
            text: { body: "Otic Business AI: I received your message: " + msg_body },
          },
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
        console.log("Reply sent successfully!");
      } catch (err) {
        console.error("Error sending message:", err.response ? err.response.data : err.message);
      }
    }
    res.sendStatus(200);
  } else {
    res.sendStatus(404);
  }
});

// 3. START THE SERVER
app.listen(process.env.PORT || 3000, () => {
  console.log("Webhook is listening and ready for Meta!");
});
