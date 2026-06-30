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

  if (!response.ok) {
    throw new Error("Image upload failed");
  }

  const data = await response.json();

  return data.secure_url;
}
async function post() {
  const postT = postTINP.value.trim();
  const postDes = postDesINP.value.trim();

  const words = postDes.split(/\s+/);

  const file = imageInput.files[0];

  try {
    const user = auth.currentUser;

    if (!user) {
      window.location.href = "index.html";
      return;
    }

    if (postT.length < 10) {
      alert("Title must contain at least 10 characters.");
      return;
    }

    if (words.length < 40) {
      alert("Description must contain at least 40 words.");
      return;
    }

    let imageURL = "";

    if (file) {
      publishBtn.disabled = true;
      publishBtn.textContent = "Uploading Image...";

      imageURL = await uploadImage(file);
    }

    publishBtn.textContent = "Publishing...";

    const docRef = await addDoc(collection(db, "posts"), {
      title: postT,
      content: postDes,
      bloggerId: user.uid,
      bloggerName: user.displayName,
      image: imageURL,
      createdAt: serverTimestamp(),
    });

    console.log(docRef.id);

    publishBtn.disabled = false;
    publishBtn.textContent = "Publish";

    closeModal();

    console.log("Post Published");
  } catch (error) {
    publishBtn.disabled = false;
    publishBtn.textContent = "Publish";

    console.log(error);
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
  }

  emptyState.style.display = "none";

  snapshot.forEach((doc) => {
    const post = doc.data();

    const date = post.createdAt
      ? post.createdAt.toDate().toLocaleString()
      : "Just now";

    const shortContent =
      post.content.length > 45
        ? post.content.substring(0, 45) + "..."
        : post.content;

    container.innerHTML += `
<div class="post" data-id="${doc.id}">

    ${post.image ? `<img src="${post.image}" class="post-image">` : ""}

    <h2>${post.title}</h2>

    <div class="post-top">
        <span>${post.bloggerName}</span>
        <span>${date}</span>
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
