"use strict";

const crypto = require("crypto");

const FIRST_NAMES = [
  "Alice", "Bob", "Charlie", "Diana", "Ethan", "Fiona", "George", "Hannah",
  "Ivan", "Julia", "Kevin", "Laura", "Marcus", "Nina", "Oscar", "Paula",
  "Quinn", "Rachel", "Samuel", "Tina", "Victor", "Wendy", "Xavier", "Yuki"
];

const LAST_NAMES = [
  "Anderson", "Brown", "Chen", "Davis", "Evans", "Foster", "Garcia", "Harris",
  "Ibrahim", "Johnson", "Kim", "Lee", "Miller", "Nelson", "O'Connor", "Patel",
  "Rivera", "Smith", "Taylor", "Wang", "Wilson", "Young", "Zhang"
];

const LOREM_WORDS = [
  "lorem", "ipsum", "dolor", "sit", "amet", "consectetur", "adipiscing", "elit",
  "sed", "do", "eiusmod", "tempor", "incididunt", "ut", "labore", "et", "dolore",
  "magna", "aliqua", "enim", "ad", "minim", "veniam", "quis", "nostrud",
  "exercitation", "ullamco", "laboris", "nisi", "aliquip", "ex", "ea", "commodo",
  "consequat", "duis", "aute", "irure", "in", "reprehenderit", "voluptate",
  "velit", "esse", "cillum", "fugiat", "nulla", "pariatur", "excepteur", "sint",
  "occaecat", "cupidatat", "non", "proident", "sunt", "culpa", "qui", "officia",
  "deserunt", "mollit", "anim", "id", "est", "laborum"
];

const ALPHANUM = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function arrayElement(arr) {
  return arr[randomInt(0, arr.length - 1)];
}

function boolean() {
  return Math.random() < 0.5;
}

function uuid() {
  if (typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  const bytes = crypto.randomBytes(16);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = bytes.toString("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function alphanumeric(length) {
  let out = "";
  for (let i = 0; i < length; i++) {
    out += ALPHANUM[randomInt(0, ALPHANUM.length - 1)];
  }
  return out;
}

function fullName() {
  return `${arrayElement(FIRST_NAMES)} ${arrayElement(LAST_NAMES)}`;
}

function sentence(minWords, maxWords = minWords) {
  const count = randomInt(minWords, maxWords);
  const words = [];
  for (let i = 0; i < count; i++) {
    words.push(arrayElement(LOREM_WORDS));
  }
  words[0] = words[0][0].toUpperCase() + words[0].slice(1);
  return `${words.join(" ")}.`;
}

function sentences(count) {
  const list = [];
  for (let i = 0; i < count; i++) {
    list.push(sentence(6, 12));
  }
  return list.join(" ");
}

function pastTimestamp() {
  const oneYearMs = 365 * 24 * 60 * 60 * 1000;
  return Date.now() - randomInt(0, oneYearMs);
}

function url() {
  return `https://example.com/${alphanumeric(8).toLowerCase()}`;
}

function imageUrl() {
  return `https://picsum.photos/seed/${alphanumeric(8)}/640/480`;
}

function email() {
  const first = arrayElement(FIRST_NAMES).toLowerCase();
  const last = arrayElement(LAST_NAMES).toLowerCase().replace(/[^a-z]/g, "");
  return `${first}.${last}${randomInt(1, 99)}@example.com`;
}

function phoneNumber() {
  return `${randomInt(200, 999)}-${randomInt(200, 999)}-${randomInt(1000, 9999)}`;
}

function amount(min, max, dec = 2) {
  const val = Math.random() * (max - min) + min;
  return parseFloat(val.toFixed(dec));
}

module.exports = {
  randomInt,
  arrayElement,
  boolean,
  uuid,
  alphanumeric,
  fullName,
  sentence,
  sentences,
  pastTimestamp,
  url,
  imageUrl,
  email,
  phoneNumber,
  amount
};
