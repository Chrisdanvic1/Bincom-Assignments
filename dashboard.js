import { auth, db } from "./firebase.js";

import {
  collection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

import {
  onAuthStateChanged,
  signOut,
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

const CLOUDINARY_CLOUD_NAME = "dt9cijn9v";
const CLOUDINARY_UPLOAD_PRESET = "chris_port_upload";

/* ======================
AUTH
====================== */

onAuthStateChanged(auth, (user) => {
  if (!user) {
    window.location.href = "index.html";
    return;
  }

  document.getElementById("welcome").textContent =
    `Welcome ${user.displayName}`;
});

/* ======================
ELEMENTS
====================== */

const container = document.getElementById("posts-container");

const emptyState = document.getElementById("empty-state");

const addPostBtn = document.getElementById("add-post-btn");

const postModal = document.getElementById("post-modal");

const cancelPost = document.getElementById("cancel-post");

const publishBtn = document.getElementById("publish-post");

const logoutBtn = document.getElementById("logout-btn");

const imageInput = document.getElementById("post-image");

const previewImage = document.getElementById("preview-image");

const titleInput = document.getElementById("post-title");

const descriptionInput = document.getElementById("post-description");

/* ======================
MODAL
====================== */

function closeModal() {
  postModal.style.display = "none";

  titleInput.value = "";

  descriptionInput.value = "";

  imageInput.value = "";

  previewImage.src = "";

  previewImage.style.display = "none";
}

addPostBtn.onclick = () => {
  postModal.style.display = "flex";
};

cancelPost.onclick = closeModal;

postModal.onclick = (e) => {
  if (e.target === postModal) {
    closeModal();
  }
};

/* ======================
IMAGE PREVIEW
====================== */

imageInput.onchange = () => {
  const file = imageInput.files[0];

  if (!file) return;

  previewImage.src = URL.createObjectURL(file);

  previewImage.style.display = "block";
};

/* ======================
UPLOAD TO CLOUDINARY
====================== */

async function uploadImage(file) {
  const formData = new FormData();

  formData.append("file", file);

  formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,

    {
      method: "POST",

      body: formData,
    },
  );

  const data = await response.json();

  return data.secure_url;
}

/* ======================
CREATE POST
====================== */

publishBtn.onclick = async () => {
  const title = titleInput.value.trim();

  const description = descriptionInput.value.trim();

  const image = imageInput.files[0];

  const words = description.split(/\s+/).filter(Boolean);

  if (title.length < 10) {
    alert("Title must be at least 10 characters.");

    return;
  }

  if (words.length < 40) {
    alert("Description must contain at least 40 words.");

    return;
  }

  if (!image) {
    alert("Please select an image.");

    return;
  }

  publishBtn.disabled = true;

  publishBtn.textContent = "Publishing...";

  try {
    const imageURL = await uploadImage(image);

    const user = auth.currentUser;

    await addDoc(collection(db, "posts"), {
      title,

      content: description,

      image: imageURL,

      bloggerId: user.uid,

      bloggerName: user.displayName,

      createdAt: serverTimestamp(),
    });

    closeModal();
  } catch (err) {
    console.log(err);

    alert("Unable to publish post.");
  }

  publishBtn.disabled = false;

  publishBtn.textContent = "Publish";
};

/* ======================
LOGOUT
====================== */

logoutBtn.onclick = async () => {
  await signOut(auth);

  window.location.href = "index.html";
};

/* ======================
REALTIME POSTS
====================== */

const q = query(
  collection(db, "posts"),

  orderBy("createdAt", "desc"),
);

onSnapshot(q, (snapshot) => {
  container.innerHTML = "";

  if (snapshot.empty) {
    emptyState.style.display = "block";

    return;
  }

  emptyState.style.display = "none";

  snapshot.forEach((doc) => {
    const post = doc.data();

    const shortDescription =
      post.content.length > 150
        ? post.content.slice(0, 150) + "..."
        : post.content;

    const date = post.createdAt
      ? post.createdAt.toDate().toLocaleString()
      : "Just now";

    container.innerHTML += `

<div class="post-card" data-id="${doc.id}">

<img src="${post.image}" class="post-image">

<div class="post-content">

<h2>${post.title}</h2>

<div class="post-info">

<span>${post.bloggerName}</span>

<span>${date}</span>

</div>

<p>${shortDescription}</p>

<button class="read-more">

Read More →

</button>

</div>

</div>

`;
  });

  document
    .querySelectorAll(".post-card")

    .forEach((card) => {
      card.onclick = () => {
        window.location.href = `post.html?id=${card.dataset.id}`;
      };
    });
});
