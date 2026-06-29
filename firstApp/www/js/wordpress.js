const WordPressAPI = {
  // Target public WordPress endpoint for data sourcing
  siteURL:
    "https://public-api.wordpress.com/wp/v2/sites/blogposta6.wordpress.com/posts",
  /**
   * Sourced post elements via the Fetch API
   * @param {number} perPage - Total structural records to pull
   */
  getPosts: function (perPage = 10) {
    const url = `${this.siteURL}?per_page=${perPage}&_embed`;
    return fetch(url)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Network failure returned status: ${response.status}
`);
        }
        return response.json();
      })
      .catch((error) => {
        console.error("API Module Error:", error);
        throw error;
      });
  },
  /**
   * Clean strings containing embedded HTML tags to prevent rendering errors
   */
  stripHTML: function (html) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");
    return doc.body.textContent || "";
  },
  /**
   * Localize timestamps into human-readable string elements
   */
  formatDate: function (dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  },
};
