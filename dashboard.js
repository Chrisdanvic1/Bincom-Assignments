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
const postRef = collection(db, "posts");

const q = query(postRef, orderBy("createdAt", "desc"));

const querySnapshot = onSnapshot(q, (snapshot) => {
  container.innerHTML = "";
  snapshot.forEach((doc) => {
    emptyState.style.display = "none";
    const html = `
    <div class="post">
        <h2>${doc.data().title}</h2>
        <div style="display: flex;" >
        <p>${doc.data().bloggerName}</p>
        <p>${doc.data().createdAt.toDate().toLocaleString()}</p></div>
        <small>${doc.data().content}</small>
    </div>
    `;

    container.innerHTML += html;

    console.log(doc.id, " => ", doc.data());
  });
});
