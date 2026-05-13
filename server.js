import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import { createClient }
from "@supabase/supabase-js";

dotenv.config();

const app = express();

app.use(cors());

app.use(express.json());

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

function generateLicense() {

  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

  let result = "POP-";

  for (let i = 0; i < 4; i++) {

    result +=
      chars[Math.floor(
        Math.random() * chars.length
      )];
  }

  result += "-";

  for (let i = 0; i < 4; i++) {

    result +=
      chars[Math.floor(
        Math.random() * chars.length
      )];
  }

  result += "-";

  for (let i = 0; i < 4; i++) {

    result +=
      chars[Math.floor(
        Math.random() * chars.length
      )];
  }

  return result;
}

app.get("/", (req, res) => {

  res.json({
    status: "PopBoost API Online"
  });
});

app.get("/generate", async (req, res) => {

  const license =
    generateLicense();

  const { data, error } =
    await supabase

      .from("licenses")

      .insert([
        {
          license_key: license,
          activated: false
        }
      ])

      .select();

  if (error) {

    return res.status(500).json({
      success: false,
      error: error.message
    });
  }

  res.json({
    success: true,
    license: license
  });
});

app.post("/activate", async (req, res) => {

  const {
  license_key,
  hwid
} = req.body;
if (!license_key || !hwid) {

  return res.status(400).json({
    success: false,
    message: "Dados inválidos"
  });
}
  const { data, error } =
    await supabase

      .from("licenses")

      .select("*")

      .eq("license_key", license_key)

      .single();
if (error) {

  return res.status(500).json({
    success: false,
    error: error.message
  });
}
  if (!data) {

    return res.status(404).json({
      success: false,
      message: "Licença inválida"
    });
  }

  if (
    data.activated &&
    data.hwid !== hwid
  ) {

    return res.status(403).json({
      success: false,
      message:
        "Licença já usada em outro PC"
    });
  }

  await supabase

    .from("licenses")

    .update({
      activated: true,
      hwid: hwid
    })

    .eq("license_key", license_key);

  res.json({
    success: true,
    message: "Licença ativada"
  });
});
app.get("/checkout", (req, res) => {

  res.redirect(
    "https://pay.kiwify.com.br/5HGuuT6"
  );

});

app.listen(3000, () => {

  console.log(
    "API rodando na porta 3000"
  );
});