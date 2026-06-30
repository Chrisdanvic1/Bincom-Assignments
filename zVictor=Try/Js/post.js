import { db } from "./firebase.js";

import {
  doc,
  getDoc,
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

const params = new URLSearchParams(window.location.search);

const id = params.get("id");

const title = document.getElementById("title");
const author = document.getElementById("author");
const date = document.getElementById("date");
const image = document.getElementById("image");
const content = document.getElementById("content");

const snap = await getDoc(doc(db, "posts", id));

if (snap.exists()) {
  const post = snap.data();

  title.textContent = post.title;

  author.textContent = "By " + post.bloggerName;

  date.textContent = post.createdAt.toDate().toLocaleString();

  content.textContent = post.content;

  if (post.image) {
    image.src = post.image;
  } else {
    image.style.display = "none";
  }
}

document.getElementById("back-btn").onclick = () => {
  history.back();
};
