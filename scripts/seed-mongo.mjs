// Seeds MongoDB with the same placeholder content already used as public-site
// fallback data, so every admin collection shows up in Compass right away.
// Run with: npm run seed
import { MongoClient } from "mongodb";
import { readFileSync, existsSync } from "fs";
import { fileURLToPath } from "url";
import path from "path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.join(__dirname, "..", ".env.local");

const fileEnv = {};
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, "utf-8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const idx = trimmed.indexOf("=");
    if (idx === -1) continue;
    fileEnv[trimmed.slice(0, idx).trim()] = trimmed.slice(idx + 1).trim();
  }
}

const uri = process.env.MONGODB_URI || fileEnv.MONGODB_URI;
const dbName = process.env.MONGODB_DB || fileEnv.MONGODB_DB || "mathspourbg";

if (!uri) {
  console.error("MONGODB_URI not found in .env.local or the environment.");
  process.exit(1);
}

const now = () => new Date().toISOString();
const daysAgo = (n) => new Date(Date.now() - 1000 * 60 * 60 * 24 * n).toISOString();
const uuid = () => crypto.randomUUID();

const seedData = {
  resultats: [
    { name: "Ahmed Ben Ali", note: "18/20", rang: "2ème / 32", section: "BG1", annee_universitaire: "2025 - 2026" },
    { name: "Sara Mansouri", note: "19/20", rang: "1ère / 30", section: "BG2", annee_universitaire: "2025 - 2026" },
    { name: "Mohamed Trabelsi", note: "17/20", rang: "5ème / 32", section: "BG1", annee_universitaire: "2025 - 2026" },
    { name: "Yasmine Bouazizi", note: "18.5/20", rang: "3ème / 30", section: "BG2", annee_universitaire: "2025 - 2026" },
    { name: "Karim Hammami", note: "16/20", rang: "8ème / 32", section: "BG1", annee_universitaire: "2025 - 2026" },
    { name: "Ines Chaabane", note: "19.5/20", rang: "1ère / 30", section: "BG2", annee_universitaire: "2025 - 2026" },
  ],
  details: [
    { nom: "Ben Ali", prenom: "Ahmed", rang: "2ème / 32" },
    { nom: "Mansouri", prenom: "Sara", rang: "1ère / 30" },
    { nom: "Trabelsi", prenom: "Mohamed", rang: "5ème / 32" },
    { nom: "Bouazizi", prenom: "Yasmine", rang: "3ème / 30" },
    { nom: "Hammami", prenom: "Karim", rang: "8ème / 32" },
    { nom: "Chaabane", prenom: "Ines", rang: "1ère / 30" },
  ],
  results: [
    {
      student_name: "Ahmed Ben Ali",
      specialty: "BG1",
      score: "18/20",
      description:
        "Grâce à Maths Pour BG, j'ai vraiment repris confiance en moi en mathématiques. Le suivi personnalisé m'a permis de combler mes lacunes dès le premier trimestre.",
      screenshot_url: "",
    },
    {
      student_name: "Sara Mansouri",
      specialty: "BG2",
      score: "19/20",
      description:
        "Une expérience exceptionnelle du début à la fin. Les cours sont structurés, clairs et surtout très bien rythmés.",
      screenshot_url: "",
    },
    {
      student_name: "Mohamed Trabelsi",
      specialty: "BG1",
      score: "17/20",
      description:
        "J'étais moyen en maths depuis le collège. Avec un accompagnement régulier, j'ai progressé de façon constante tout au long du deuxième trimestre.",
      screenshot_url: "",
    },
  ],
  testimonials: [
    {
      student_name: "Ahmed Ben Ali",
      photo_url: null,
      rating: 5,
      comment: "Grâce à Maths Pour BG, j'ai obtenu 18/20 en maths au bac. Les cours sont clairs et le suivi est exceptionnel !",
      specialty: "BG1",
      approved: true,
    },
    {
      student_name: "Sara Mansouri",
      photo_url: null,
      rating: 5,
      comment: "La meilleure expérience d'apprentissage que j'ai eue. Le professeur explique de manière simple et efficace.",
      specialty: "BG2",
      approved: true,
    },
    {
      student_name: "Mohamed Trabelsi",
      photo_url: null,
      rating: 5,
      comment: "J'étais nul en maths, maintenant je suis parmi les meilleurs de ma classe. Merci infiniment !",
      specialty: "BG1",
      approved: true,
    },
  ],
  announcements: [
    {
      slug: "ouverture-inscriptions-bg2",
      title: "Ouverture des inscriptions BG2 pour la nouvelle session",
      description: "Les inscriptions pour le programme BG2 sont désormais ouvertes. Places limitées, places attribuées par ordre d'inscription.",
      content:
        "<p>Nous sommes heureux d'annoncer l'ouverture des inscriptions pour le programme <strong>BG2</strong>.</p>",
      category: "Announcement",
      cover_image: null,
      images: [],
      author: "Maths Pour BG",
      tags: ["BG2", "inscription"],
      featured: true,
      pinned: true,
      status: "published",
      publish_date: now(),
      priority: "high",
    },
    {
      slug: "resultats-bac-blanc-disponibles",
      title: "Résultats du bac blanc disponibles",
      description: "Les résultats du dernier bac blanc sont maintenant disponibles dans votre espace étudiant.",
      content: "<p>Les copies corrigées et les notes du bac blanc sont désormais consultables.</p>",
      category: "Exam",
      cover_image: null,
      images: [],
      author: "Maths Pour BG",
      tags: ["examen", "résultats"],
      featured: false,
      pinned: false,
      status: "published",
      publish_date: daysAgo(2),
      priority: "medium",
    },
  ],
};

async function main() {
  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db(dbName);

  for (const [collectionName, docs] of Object.entries(seedData)) {
    const collection = db.collection(collectionName);
    const existing = await collection.countDocuments();

    if (existing > 0) {
      console.log(`Skipped ${collectionName} (already has ${existing} document(s))`);
      continue;
    }

    const withMeta = docs.map((doc) => ({ ...doc, id: uuid(), created_at: now() }));
    await collection.insertMany(withMeta);
    console.log(`Seeded ${collectionName} with ${withMeta.length} document(s)`);
  }

  await client.close();
  console.log("Done. Refresh the database in Compass to see the collections.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
