
const postText = document.getElementById("postText");
const publishBtn = document.getElementById("publishBtn");
const posts = document.getElementById("posts");

publishBtn.addEventListener("click", () => {
  const message = postText.value.trim();

  if (!message) {
    alert("Écris quelque chose avant de publier !");
    return;
  }

  const publication = document.createElement("article");
  publication.className = "post";

  const author = document.createElement("strong");
  author.textContent = "Utilisateur DZchat";

  const content = document.createElement("p");
  content.textContent = message;

  publication.appendChild(author);
  publication.appendChild(content);

  posts.prepend(publication);
  postText.value = "";
});

document.getElementById("profileBtn").addEventListener("click", () => {
  alert("Bienvenue sur ton espace profil DZchat !");
});
  
