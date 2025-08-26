require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const app = express();
const dns = require("dns");

const urlList = [];
let shortUrl = 0;

// Basic Configuration
const port = process.env.PORT || 3000;

app.use(cors());

app.use("/public", express.static(`${process.cwd()}/public`));

app.get("/", function (req, res) {
  res.sendFile(process.cwd() + "/views/index.html");
});

// Your first API endpoint
app.get("/api/hello", function (req, res) {
  res.json({ greeting: "hello API" });
});

app.use(bodyParser.urlencoded({ extended: false }));

app.post("/api/shorturl", (req, res) => {
  const { url } = req.body;

  let urlObj;
  try {
    urlObj = new URL(url);
  } catch (err) {
    return res.json({ error: "invalid url" });
  }

  const options = {
    family: 4,
    hints: dns.ADDRCONFIG | dns.V4MAPPED,
  };

  dns.lookup(urlObj.hostname, options, (err, address) => {
    if (err || !address) {
      return res.json({ error: "invalid url" });
    }
    shortUrl++;
    urlList.push({ original_url: url, short_url: shortUrl });
    res.json(urlList[urlList.length - 1]);
  });
});

app.get("/api/shorturl/:short_url", (req, res) => {
  const { short_url } = req.params;

  const entry = urlList.find((item) => item.short_url === Number(short_url));

  if (entry) {
    return res.redirect(entry.original_url);
  }

  res.json({ error: "invalid url" });
});

app.listen(port, function () {
  console.log(`Listening on port ${port}`);
});
