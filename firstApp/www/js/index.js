document.addEventListener("deviceready", onDeviceReady, false);
function onDeviceReady() {
  const loadButton = document.getElementById("load-posts");
  const errorDiv = document.getElementById("error");
  const postsListDiv = document.getElementById("posts-list");
  loadButton.addEventListener("click", function () {
    loadButton.disabled = true;
    loadButton.textContent = "Synchronizing...";
    errorDiv.style.display = "none";
    postsListDiv.innerHTML = "";
    WordPressAPI.getPosts(5)
      .then((posts) => {
        loadButton.style.display = "none";
        displayPosts(posts);
      })
      .catch((error) => {
        errorDiv.textContent = `Sync Error: ${error.message}`;
        errorDiv.style.display = "block";
        loadButton.disabled = false;
        loadButton.textContent = "Sync Latest Posts";
      });
  });
  function displayPosts(posts) {
    if (posts.length === 0) {
      postsListDiv.innerHTML =
        '<p class="no-posts">No active posts discovered.</p>';
      return;
    }
    posts.forEach((post) => {
      postsListDiv.appendChild(createPostElement(post));
    });
  }
  function createPostElement(post) {
    const article = document.createElement("article");
    article.className = "post-card";
    const image = document.createElement("img");

    if (
      post._embedded &&
      post._embedded["wp:featuredmedia"] &&
      post._embedded["wp:featuredmedia"][0]
    ) {
      image.src = post._embedded["wp:featuredmedia"][0].source_url;
      image.alt = WordPressAPI.stripHTML(post.title.rendered);
      image.className = "post-image";

      article.appendChild(image);
    }

    const title = document.createElement("h2");
    title.className = "post-title";
    title.textContent = WordPressAPI.stripHTML(post.title.rendered);
    const date = document.createElement("p");
    date.className = "post-date";
    date.textContent = WordPressAPI.formatDate(post.date);
    const excerpt = document.createElement("p");
    excerpt.className = "post-excerpt";
    excerpt.textContent =
      WordPressAPI.stripHTML(post.excerpt.rendered).substring(0, 140) + "...";

    const fullContent = document.createElement("div");
    fullContent.className = "post-content";
    fullContent.style.display = "none";

    fullContent.innerHTML = post.content.rendered;

    const readMore = document.createElement("button");
    readMore.className = "read-more";
    readMore.textContent = "Read More";
    readMore.addEventListener("click", () => {
      if (fullContent.style.display === "none") {
        fullContent.style.display = "block";
        readMore.textContent = "Show Less";
      } else {
        fullContent.style.display = "none";
        readMore.textContent = "Read More";
      }
    });
    article.appendChild(title);
    article.appendChild(image);
    article.appendChild(date);
    article.appendChild(excerpt);
    article.appendChild(fullContent);
    article.appendChild(readMore);
    return article;
  }
}
