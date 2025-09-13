
// server.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const Replicate = require("replicate");

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json({ limit: "50mb" }));

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN,
});

// Style prompts
const styles = {
  ghibli: "Convert the image into a soft Studio Ghibli style for babies, pastel colors, cute look.",
  animate3d: "Convert the image into a 3D animated baby cartoon style, smooth and glossy.",
  disney: "Convert the image into a Disney/Pixar baby cartoon style, big eyes, playful colors."
};

app.post("/cartoonize", async (req, res) => {
  try {
    const { imageBase64 } = req.body;
    if (!imageBase64) {
      return res.status(400).json({ error: "No image provided" });
    }

    console.log("📸 Generating 3 styles at once...");

    // Run all styles in parallel
    const predictions = await Promise.all(
      Object.entries(styles).map(async ([key, prompt]) => {
        const prediction = await replicate.predictions.create({
          version: "433436facdc1172b6efcb801eb6f345d7858a32200d24e5febaccfb4b44ad66f",
          input: {
            image: imageBase64,
            prompt,
            speed_mode: "Extra Juiced 🚀 (even more speed)",
            guidance_scale: 3.5,
            image_guidance_scale: 2,
            output_quality: 80,
          },
        });

        // Poll until done
        let output = null;
        let attempts = 0;
        while (attempts < 180) {
          await new Promise(r => setTimeout(r, 1500));
          const check = await replicate.predictions.get(prediction.id);
          if (check.status === "succeeded") {
            output = Array.isArray(check.output) ? check.output[0] : check.output;
            break;
          } else if (check.status === "failed" || check.status === "canceled") {
            console.error(`❌ ${key} style failed.`);
            break;
          }
          attempts++;
        }

        return { style: key, url: output };
      })
    );

    const results = predictions.filter(r => r.url); // keep only successful ones
    if (!results.length) {
      return res.status(500).json({ error: "No cartoon images generated" });
    }

    res.json({ results });

  } catch (err) {
    console.error("Cartoonization error:", err);
    res.status(500).json({ error: "Something went wrong." });
  }
});

app.listen(port, () => {
  console.log(`🚀 Server running at http://localhost:${port}`);
});
