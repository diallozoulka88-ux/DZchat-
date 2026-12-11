
const SUPABASE_URL = "https://twcycdcuvyxwmpdyuwgk.supabase.co";

const SUPABASE_KEY = "sb_publishable_IxUMx1NABlj3pp5jCTQjKg_4oZ4Pm8a";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const postText = document.getElementById("postText");
const publishBtn = document.getElementById("publishBtn");
const posts = document.getElementById("posts");

async function afficherPublications() {
  posts.innerHTML = "Chargement des publications...";

  const { data, error } = await supabaseClient
    .from("posts")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    posts.textContent = "Connecte-toi pour voir les publications.";
    console.error(error);
    return;
  }

  posts.innerHTML = "";

  data.forEach((post) => {
    const publication = document.createElement("article");
    publication.className = "post";

    const author = document.createElement("strong");
    author.textContent = "Utilisateur DZchat";

    const content = document.createElement("p");
    content.textContent = post.content;

    publication.appendChild(author);
    publication.appendChild(content);

    posts.appendChild(publication);
  });
}

publishBtn.addEventListener("click", async () => {
  const message = postText.value.trim();

  if (!message) {
    alert("Écris quelque chose avant de publier !");
    return;
  }

  const { data: sessionData } =
    await supabaseClient.auth.getSession();

  const user = sessionData.session?.user;

  if (!user) {
    alert("Connecte-toi avant de publier !");
    return;
  }

  publishBtn.disabled = true;

  const { error } = await supabaseClient
    .from("posts")
    .insert({
      user_id: user.id,
      content: message
    });

  publishBtn.disabled = false;

  if (error) {
    alert("Erreur : " + error.message);
    return;
  }

  postText.value = "";
  await afficherPublications();

  alert("Publication envoyée avec succès !");
});

document.getElementById("profileBtn").addEventListener("click", () => {
  alert("Bienvenue sur ton espace profil DZchat !");
});

supabaseClient.auth.onAuthStateChange(() => {
  afficherPublications();
});

afficherPublications();
    
