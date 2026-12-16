import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import bcrypt from 'bcrypt';
import { connectMongoDB } from '../src/db/connectMongoDB.js';
import { Note } from '../src/models/note.js';
import { User } from '../src/models/user.js';
import mongoose from 'mongoose';

const notesPath = new URL('../notes.json', import.meta.url);

const seedNotes = async () => {
  await connectMongoDB();

  const hashedPassword = await bcrypt.hash('password123', 10);
  let user = await User.findOne({ email: 'demo@example.com' });
  if (!user) {
    user = await User.create({
      email: 'demo@example.com',
      password: hashedPassword,
    });
  }

  const notes = JSON.parse(await readFile(notesPath, 'utf-8'));
  await Note.deleteMany({ userId: user._id });
  await Note.insertMany(notes.map((note) => ({ ...note, userId: user._id })));
  console.log(`Seeded ${notes.length} notes for user ${user.email} into the database`);
  await mongoose.disconnect();
};

seedNotes().catch((error) => {
  console.error('Seeding failed:', error.message);
  process.exit(1);
});
