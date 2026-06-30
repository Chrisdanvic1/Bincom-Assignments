import { db } from "./firebase.js";

import {
  doc,
  getDoc,
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

/* ===========================
GET DOCUMENT ID FROM URL
=========================== */

const params = new URLSearchParams(window.location.search);
const postId = params.get("id");

/* ===========================
ELEMENTS
=========================== */

const title = document.getElementById("post-title");
const author = document.getElementById("post-author");
const date = document.getElementById("post-date");
const image = document.getElementById("post-image");
const content = document.getElementById("post-content");
const backBtn = document.getElementById("back-btn");

/* ===========================
BACK BUTTON
=========================== */

backBtn.addEventListener("click", () => {
  window.location.href = "dashboard.html";
});

/* ===========================
LOAD POST
=========================== */

async function loadPost() {
  if (!postId) {
    alert("No post selected.");
    window.location.href = "dashboard.html";
    return;
  }

  try {
    const postRef = doc(db, "posts", postId);
    const postSnap = await getDoc(postRef);

    if (!postSnap.exists()) {
      title.textContent = "Post not found";
      image.style.display = "none";
      return;
    }

    const post = postSnap.data();

    title.textContent = post.title;
    author.textContent = `By ${post.bloggerName}`;

    date.textContent = post.createdAt
      ? post.createdAt.toDate().toLocaleString()
      : "Just now";

    content.textContent = post.content;

    if (post.image) {
      image.src = post.image;
      image.style.display = "block";
    } else {
      image.style.display = "none";
    }
  } catch (error) {
    console.error(error);
    alert("Failed to load post.");
  }
}

loadPost();
