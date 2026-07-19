import { delay } from "./api.js";
import { generateToken } from "../utils/token.js";

const USERS_KEY = "users";

function readUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
  } catch {
    return [];
  }
}

function writeUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function publicUser(user) {
  // Never expose the stored password hash to the app/UI layer.
  const { password: _password, ...rest } = user;
  return rest;
}

// NOT real cryptography — this is a frontend-only demo with no backend.
// It exists so raw passwords are not sitting in localStorage in plaintext.
function hashPassword(password) {
  let hash = 0;
  for (let i = 0; i < password.length; i += 1) {
    hash = (hash << 5) - hash + password.charCodeAt(i);
    hash |= 0;
  }
  return `h_${Math.abs(hash)}_${password.length}`;
}

export async function signup({ firstName, lastName, email, password }) {
  await delay();
  const users = readUsers();
  const exists = users.some((u) => u.email.toLowerCase() === email.toLowerCase());
  if (exists) {
    throw new Error("User already exists");
  }

  const user = {
    id: `user_${Date.now()}`,
    firstName,
    lastName,
    email,
    password: hashPassword(password),
    avatar: `https://picsum.photos/seed/${encodeURIComponent(email)}/200/200`,
    addresses: [],
    createdAt: new Date().toISOString(),
  };

  writeUsers([...users, user]);

  const token = generateToken({ sub: user.id, email: user.email });
  return { user: publicUser(user), token };
}

export async function login({ email, password, remember }) {
  await delay();
  const users = readUsers();
  const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());

  if (!user || user.password !== hashPassword(password)) {
    throw new Error("Invalid email or password");
  }

  const token = generateToken({ sub: user.id, email: user.email, remember: Boolean(remember) });
  return { user: publicUser(user), token };
}

export async function updateUser(userId, updates) {
  await delay(200);
  const users = readUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) throw new Error("User not found");

  users[idx] = { ...users[idx], ...updates };
  writeUsers(users);
  return publicUser(users[idx]);
}

export async function changePassword(userId, { currentPassword, newPassword }) {
  await delay(200);
  const users = readUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) throw new Error("User not found");

  if (users[idx].password !== hashPassword(currentPassword)) {
    throw new Error("Current password is incorrect");
  }

  users[idx].password = hashPassword(newPassword);
  writeUsers(users);
  return true;
}
