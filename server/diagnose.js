
require("dotenv").config();

const mongoose = require("mongoose");
const dns = require("dns");

dns.setServers(["10.104.235.19"]);

async function diagnose() {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log("MongoDB connected successfully!");
    await mongoose.disconnect();
  } catch (error) {
    console.log("\nDetailed MongoDB diagnostic:");

    if (error.reason?.servers) {
      for (const [address, server] of error.reason.servers) {
        console.log("\nServer:", address);
        console.log("Server type:", server.type);
        console.log("Error:", server.error?.message || "No specific error");
      }
    } else {
      console.log(error.message);
    }
  }
}

diagnose();
