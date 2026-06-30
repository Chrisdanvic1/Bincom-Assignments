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

onAuthStateChanged(auth, (user) => {
  if (!user) {
    window.location.href = "index.html";
  }
});

const addPostBtn = document.getElementById("add-post-btn");
const postModal = document.getElementById("post-modal");
const cancelPost = document.getElementById("cancel-post");

addPostBtn.addEventListener("click", () => {
  postModal.style.display = "flex";
});

function closeModal() {
  postModal.style.display = "none";

  document.getElementById("post-title").value = "";
  document.getElementById("post-description").value = "";
  document.getElementById("post-image").value = "";

  const preview = document.getElementById("preview-image");
  preview.src = "";
  preview.style.display = "none";
}

cancelPost.addEventListener("click", closeModal);

postModal.addEventListener("click", (e) => {
  if (e.target === postModal) {
    closeModal();
  }
});

const imageInput = document.getElementById("post-image");
const previewImage = document.getElementById("preview-image");

imageInput.addEventListener("change", () => {
  const file = imageInput.files[0];

  if (!file) return;

  previewImage.src = URL.createObjectURL(file);
  previewImage.style.display = "block";
});

const logoutBtn = document.getElementById("logout-btn");
const publishBtn = document.getElementById("publish-post");
const emptyState = document.getElementById("empty-state");
const postTINP = document.getElementById("post-title");
const postDesINP = document.getElementById("post-description");

async function post() {
  const postT = postTINP.value.trim();
  const postDes = postDesINP.value.trim();
  try {
    const user = auth.currentUser;
    if (!user) {
      window.location.href = "index.html";
      return;
    }

    if (postT === "" || postDes === "") {
      console.log("error");
      return;
    } else {
      const uid = user.uid;
      const displayName = user.displayName;
      const docRef = await addDoc(collection(db, "posts"), {
        title: postT,
        content: postDes,
        bloggerId: uid,
        bloggerName: displayName,
        image: "",
        createdAt: serverTimestamp(),
      });
      console.log(docRef.id);
      console.log("Firestore post saved");
      closeModal();
    }
  } catch (error) {
    console.log(error.code);
    console.log(error.message);
    // ..
  }
}

publishBtn.addEventListener("click", post);
logoutBtn.addEventListener("click", async () => {
  await signOut(auth);
  window.location.href = "index.html";
});

const container = document.getElementById("posts-container");
const postT = postTINP.value.trim();
const postDes = postDesINP.value.trim();
const words = postDes.trim().split(/\s+/);
const postRef = collection(db, "posts");

const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));

onSnapshot(q, (snapshot) => {
  container.innerHTML = "";

  if (snapshot.empty) {
    emptyState.style.display = "block";
    return;
  } else if (words.length < 40) {
    console.log("Description must contain at least 40 words.");
    return;
  } else if (postDes.length < 40) {
    console.log("Description must contain at least 40 characters.");
    return;
  }

  emptyState.style.display = "none";

  snapshot.forEach((doc) => {
    const post = doc.data();

    const date = post.createdAt
      ? post.createdAt.toDate().toLocaleString()
      : "Just now";

    const shortContent =
      post.content.length > 45
        ? post.content.slice(0, 45) + "..."
        : post.content;

    const imageHTML = post.image
      ? `<img src="${post.image}" class="post-image">`
      : "";

    container.innerHTML += `
      <div class="post" data-id="${doc.id}">
          ${imageHTML}

          <h2>${post.title}</h2>

          <div style="display:flex;justify-content:space-between">
              <small>${post.bloggerName}</small>
              <small>${date}</small>
          </div>

          <p>${shortContent}</p>
      </div>
    `;
  });

  document.querySelectorAll(".post").forEach((postCard) => {
    postCard.addEventListener("click", () => {
      const id = postCard.dataset.id;

      window.location.href = `post.html?id=${id}`;
    });
  });
});
