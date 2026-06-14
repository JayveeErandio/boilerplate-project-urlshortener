require("dotenv").config();
const express = require("express");
const cors = require("cors");
const app = express();
const bodyParser = require("body-parser");
const dns = require("dns");

// Basic Configuration
const port = process.env.PORT || 3000;

app.use(cors());

app.use("/public", express.static(`${process.cwd()}/public`));

app.use(bodyParser.urlencoded({ extended: false }));

app.get("/", function (req, res) {
  res.sendFile(process.cwd() + "/views/index.html");
});

// Your first API endpoint
app.get("/api/hello", function (req, res) {
  res.json({ greeting: "hello API" });
});

const urls = [];

app.post("/api/shorturl", function (req, res) {
  const inputUrl = req.body.url;

  let hostname;
  try {
    hostname = new URL(inputUrl).hostname;
  } catch (e) {
    return res.json({ error: "invalid url" });
  }

  dns.lookup(hostname, (err) => {
    if (err) {
      return res.json({ error: "invalid url" });
    }

    let existing = urls.find((u) => u.url === inputUrl);

    if (existing) {
      return res.json({
        original_url: inputUrl,
        short_url: existing.id,
      });
    }

    const id = urls.length;

    urls.push({
      url: inputUrl,
      id: id,
    });

    return res.json({
      original_url: inputUrl,
      short_url: id,
    });
  });
});

app.get("/api/shorturl/:number", function (req, res) {
  const id = Number(req.params.number);

  const found = urls.find((u) => u.id === id);

  if (!found) res.json({ error: "invalid url" });

  res.redirect(found.url);
});

app.listen(port, function () {
  console.log(`Listening on port ${port}`);
});
