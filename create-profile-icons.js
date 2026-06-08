#!/usr/bin/env node

// This script creates profile icon files for the app
// Run with: node create-profile-icons.js

const fs = require('fs');
const path = require('path');

// Minimal PNG icon (24x24 transparent with simple user silhouette)
// Base64 encoded PNG data
const iconBase64 = 'iVBORw0KGgoAAAANSUhEUgAAABgAAAAYCAYAAADgdz34AAAABHNCSVQICAgIfAhkiAAAAAlwSFlzAAALEwAACxMBAJqcGQAAAB50RVh0U29mdHdhcmUAQWRvYmUgRmlyZXdvcmtzIENTNui8DQAAAMdJREFUOI3tlAEOgzAMhf9PZVwZxkSMdlDDCF6BhBMcgQtwBi7AEZgQp+AGXIALXIEbcANuwA24AVdgFGaJvRAScRvJ+/PvS5s23gVx3zfef0QHJKxUbQtqQRUoAiWgBJSAElACSkAJKAElVIEiUAIqD5SBclAGygE5IAeUgnJQXuT/3/1/+wMGbmmHFYyAL5iBL5igD5igHzABn2ECPsCkqQl7AZM0NWEP4BJNTQQ8gktMDQzPWj/2By7R9KL15xatH/ujVrx4/wWEF03oIAEjkC4AAAAASUVORK5CYII=';

const bytes = Buffer.from(iconBase64, 'base64');
const basePath = path.join(__dirname, 'assets', 'images', 'tabIcons');

const files = [
  'profile.png',
  'profile@2x.png',
  'profile@3x.png'
];

try {
  files.forEach(filename => {
    const filepath = path.join(basePath, filename);
    fs.writeFileSync(filepath, bytes);
    console.log(`✓ Created ${filename}`);
  });
  console.log('\n✓ All profile icons created successfully!');
} catch (error) {
  console.error('Error creating icons:', error.message);
  process.exit(1);
}
