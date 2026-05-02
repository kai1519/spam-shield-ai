import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { parse } from 'csv-parse/sync';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let cachedEmails = null;

// Load dataset into memory
export const loadDataset = () => {
  if (cachedEmails) return cachedEmails;

  try {
    const csvPath = path.join(__dirname, '../../data/spam.csv');
    const fileContent = fs.readFileSync(csvPath, 'utf-8');
    
    // Parse CSV
    const records = parse(fileContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true
    });

    // Transform to our format
    cachedEmails = records.map(record => ({
      text: record.text || record.v2 || record.message || '',
      label: parseInt(record.label || record.v1 || '0'),
      isSpam: (record.label || record.v1) === '1' || (record.label || record.v1) === 'spam'
    })).filter(email => email.text.length > 0);

    console.log(`✅ Loaded ${cachedEmails.length} emails from dataset`);
    return cachedEmails;
  } catch (error) {
    console.error('❌ Failed to load dataset:', error.message);
    return [];
  }
};

// Get random email from dataset
export const getRandomEmail = (type = null) => {
  const emails = loadDataset();
  
  if (emails.length === 0) {
    return null;
  }

  let filtered = emails;
  if (type === 'spam') {
    filtered = emails.filter(e => e.isSpam);
  } else if (type === 'ham') {
    filtered = emails.filter(e => !e.isSpam);
  }

  if (filtered.length === 0) {
    return null;
  }

  const randomIndex = Math.floor(Math.random() * filtered.length);
  return filtered[randomIndex];
};

// Get multiple random emails
export const getRandomEmails = (count = 10, type = null) => {
  const emails = loadDataset();
  
  if (emails.length === 0) {
    return [];
  }

  let filtered = emails;
  if (type === 'spam') {
    filtered = emails.filter(e => e.isSpam);
  } else if (type === 'ham') {
    filtered = emails.filter(e => !e.isSpam);
  }

  // Shuffle and take first 'count' items
  const shuffled = [...filtered].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
};

// Get dataset statistics
export const getDatasetStats = () => {
  const emails = loadDataset();
  const spamCount = emails.filter(e => e.isSpam).length;
  const hamCount = emails.length - spamCount;

  return {
    total: emails.length,
    spam: spamCount,
    ham: hamCount,
    spamPercentage: ((spamCount / emails.length) * 100).toFixed(2),
    hamPercentage: ((hamCount / emails.length) * 100).toFixed(2)
  };
};
