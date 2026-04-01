const express = require("express");
const body_parser = require("body-parser");
const axios = require("axios");
require('dotenv').config();

const app = express().use(body_parser.json());

const token = process.env.EAANqvF7z2TQBRGfL61YS2SUVjZBrP5VZCkczN2h7VfCmsXgSMZBJH2RTmGm0tdYHtdZCUSy1jymeCZAiu9z0aWHGB3ktb5Jy59xlKokD8DcuURLzqL3Op9gZAXZBBdaOvDYdBgNp2ZCuuj1TQcCfkJPt5W1S85rge3PSzqbzoZAOdCxf9m8ZCIrPbk5bRlNUcb; // Your 60-day token
const verify_token = process.env.otic_secrete_2026; // A password YOU make up

// 1. THE HANDSHAKE (GET Request)
app.get("/webhook", (req, res) => {
  let mode = req.query["hub.mode"];
  let token_sent = req.query["hub.verify_token"];
  let challenge = req.query["hub.challenge"];

  if (mode && token_sent) {
    if (mode === "subscribe" && token_sent === verify_token) {
      console.log("WEBHOOK_VERIFIED");
      res.status(200).send(challenge);
    } else {
      res.sendStatus(403);
    }
  }
});

// 2. RECEIVING MESSAGES (POST Request)
app.post("/webhook", (req, res) => {
  console.log(JSON.stringify(req.body, null, 2));
  res.sendStatus(200);
});

app.listen(process.env.PORT || 3000, () => console.log("Webhook is listening"));
