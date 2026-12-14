const FormData = require("form-data");
const axios = require("axios");

async function uploadToImgBB(file) {
  if (!process.env.IMGBB_API_KEY) throw new Error("IMGBB_API_KEY is not configured.");
  const body = new FormData();
  body.append("image", file.buffer.toString("base64"));
  const response = await require("axios").post("https://api.imgbb.com/1/upload", body, {
    params: { key: process.env.IMGBB_API_KEY },
    headers: body.getHeaders(),
    timeout: 20000
  });
  if (!response.data?.success || !response.data?.data?.url) throw new Error("ImgBB upload failed.");
  return response.data.data.url;
}
module.exports = { uploadToImgBB };
