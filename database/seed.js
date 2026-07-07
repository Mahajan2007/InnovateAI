/**
 * Database Seeder Script for InnovateAI
 * 
 * This script seeds the Firestore database collections: users, categories, problems,
 * savedProblems, and searchHistory with structured sample data.
 * 
 * PREREQUISITES:
 * 1. Install firebase-admin locally in the database folder or root:
 *    `npm install firebase-admin`
 * 2. Download your service account credentials file from:
 *    Firebase Console -> Project Settings -> Service Accounts -> Generate new private key.
 * 3. Save the key as `service-account.json` in this `database` directory.
 * 4. Run this script:
 *    `node seed.js`
 */

const admin = require("firebase-admin");
const fs = require("fs");
const path = require("path");

// 1. Initialize Firebase Admin SDK
const serviceAccountPath = path.join(__dirname, "service-account.json");

if (!fs.existsSync(serviceAccountPath)) {
  console.error("❌ Error: service-account.json is missing!");
  console.log("Please download your Firebase Service Account JSON key from the console, rename it to 'service-account.json', and place it in the 'database/' directory before running this script.");
  process.exit(1);
}

const serviceAccount = require(serviceAccountPath);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();
console.log("🔥 Connected to Firestore successfully.");

// 2. Read Sample Data
const sampleDataPath = path.join(__dirname, "sample_data.json");
if (!fs.existsSync(sampleDataPath)) {
  console.error("❌ Error: sample_data.json is missing!");
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(sampleDataPath, "utf8"));

// Helper function to map "_serverTimestamp" placeholder to real Firestore Timestamps
function prepareData(obj) {
  const result = { ...obj };
  Object.keys(result).forEach((key) => {
    if (result[key] === "_serverTimestamp") {
      result[key] = admin.firestore.FieldValue.serverTimestamp();
    } else if (Array.isArray(result[key])) {
      result[key] = result[key].map((item) => {
        if (typeof item === "object" && item !== null) {
          return prepareData(item);
        }
        return item;
      });
    } else if (typeof result[key] === "object" && result[key] !== null) {
      result[key] = prepareData(result[key]);
    }
  });
  return result;
}

// 3. Batch Seeding Function
async function seedDatabase() {
  try {
    const collectionsToSeed = ["categories", "users", "problems", "savedProblems", "searchHistory"];
    
    for (const colName of collectionsToSeed) {
      if (!data[colName] || !Array.isArray(data[colName])) {
        console.log(`⚠️ Collection ${colName} is empty or missing in sample_data.json. Skipping...`);
        continue;
      }

      console.log(`📦 Seeding collection: '${colName}'...`);
      const batch = db.batch();

      data[colName].forEach((docData) => {
        const docId = docData.id;
        const cleanedDocData = prepareData(docData);
        
        // Remove 'id' field if it is not meant to be inside the document content
        // We will keep it for category IDs and predefined user IDs
        const hasCustomId = !!docId;
        
        const docRef = hasCustomId 
          ? db.collection(colName).doc(docId) 
          : db.collection(colName).doc();
          
        batch.set(docRef, cleanedDocData);
      });

      await batch.commit();
      console.log(`✅ Successfully seeded ${data[colName].length} documents in '${colName}'!`);
    }

    console.log("\n🚀 All collections seeded successfully!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed with error:", error);
    process.exit(1);
  }
}

// Execute Seeding
seedDatabase();
