import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import { connectMongoDB } from '../src/db/connectMongoDB.js';
import { Note } from '../src/models/note.js';
import mongoose from 'mongoose';

const notesPath = new URL('../notes.json', import.meta.url);

const seedNotes = async () => {
  await connectMongoDB();
  const notes = JSON.parse(await readFile(notesPath, 'utf-8'));
  await Note.deleteMany();
  await Note.insertMany(notes);
  console.log(`Seeded ${notes.length} notes into the database`);
  await mongoose.disconnect();
};

seedNotes().catch((error) => {
  console.error('Seeding failed:', error.message);
  process.exit(1);
});
