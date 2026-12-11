
const SUPABASE_URL = "https://twcycdcuvyxwmpdyuwgk.supabase.co";
const SUPABASE_KEY = "sb_publishable_IxUMx1NABlj3pp5jCTQjKg_4oZ4Pm8a";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const authMethod = document.getElementById("authMethod");
const emailInput = document.getElementById("emailInput");
const phoneInput = document.getElementById("phoneInput");
const passwordInput = document.getElementById("passwordInput");
const otpInput = document.getElementById("otpInput");
const verifyBtn = document.getElementById("verifyBtn");
const signupBtn = document.getElementById("signupBtn");
const loginBtn = document.getElementById("loginBtn");
const logoutBtn = document.getElementById("logoutBtn");
const authMessage = document.getElementById("authMessage");
const composer = document.getElementById("composer");
const postText = document.getElementById("postText");
const publishBtn = document.getElementById("publishBtn");
const posts = document.getElementById("posts");

let pendingPhone = "";

function methodeChoisie() {
  return authMethod.value;
}

function afficherMessage(message) {
  authMessage.textContent = message;
}

authMethod.addEventListener("change", () => {
  const phone = methodeChoisie() === "phone";

  emailInput.hidden = phone;
  phoneInput.hidden = !phone;
  otpInput.hidden = true;
  verifyBtn.hidden = true;
  afficherMessage("");
});

function identifiant() {
  return methodeChoisie() === "email"
    ? { email: emailInput.value.trim() }
    : { phone: phoneInput.value.trim() };
}

// INSCRIPTION
signupBtn.addEventListener("click", async () => {
  const password = passwordInput.value;

  if (password.length < 6) {
    afficherMessage("Le mot de passe doit contenir au moins 6 caractères.");
    return;
  }

  signupBtn.disabled = true;
  afficherMessage("Création du compte...");

  const credentials = {
    ...identifiant(),
    password
  };

  const { data, error } = await supabaseClient.auth.signUp(credentials);

  signupBtn.disabled = false;

  if (error) {
    afficherMessage("Erreur : " + error.message);
    return;
  }

  if (methodeChoisie() === "phone") {
    pendingPhone = credentials.phone;
    otpInput.hidden = false;
    verifyBtn.hidden = false;
    afficherMessage("Un code SMS peut être envoyé. Entre-le pour vérifier ton numéro.");
  } else if (data.session) {
    afficherMessage("Compte créé et connecté !");
    mettreAJourInterface(data.session);
  } else {
    afficherMessage("Compte créé ! Vérifie ta boîte e-mail pour confirmer ton adresse.");
  }
});

// CONNEXION
loginBtn.addEventListener("click", async () => {
  const password = passwordInput.value;

  if (!password) {
    afficherMessage("Entre ton mot de passe.");
    return;
  }

  loginBtn.disabled = true;
  afficherMessage("Connexion...");

  const credentials = {
    ...identifiant(),
    password
  };

  const { data, error } =
    await supabaseClient.auth.signInWithPassword(credentials);

  loginBtn.disabled = false;

  if (error) {
    afficherMessage("Erreur : " + error.message);
    return;
  }

  afficherMessage("Connexion réussie !");
  mettreAJourInterface(data.session);
});

// VÉRIFICATION DU CODE SMS
verifyBtn.addEventListener("click", async () => {
  const token = otpInput.value.trim();

  if (!token || !pendingPhone) {
    afficherMessage("Entre le code reçu par SMS.");
    return;
  }

  const { data, error } = await supabaseClient.auth.verifyOtp({
    phone: pendingPhone,
    token,
    type: "sms"
  });

  if (error) {
    afficherMessage("Erreur de vérification : " + error.message);
    return;
  }

  afficherMessage("Numéro vérifié ! Bienvenue sur DZchat.");
  mettreAJourInterface(data.session);
});

// DÉCONNEXION
logoutBtn.addEventListener("click", async () => {
  const { error } = await supabaseClient.auth.signOut();

  if (error) {
    afficherMessage("Erreur : " + error.message);
    return;
  }

  afficherMessage("Tu es déconnecté.");
});

// INTERFACE SELON LA SESSION
function mettreAJourInterface(session) {
  const connecte = Boolean(session);

  composer.hidden = !connecte;
  logoutBtn.hidden = !connecte;
  signupBtn.hidden = connecte;
  loginBtn.hidden = connecte;
  authMethod.disabled = connecte;
  emailInput.disabled = connecte;
  phoneInput.disabled = connecte;
  passwordInput.disabled = connecte;

  if (connecte) {
    afficherPublications();
  } else {
    posts.textContent = "Connecte-toi pour voir les publications.";
  }
}

// AFFICHER LES PUBLICATIONS
async function afficherPublications() {
  posts.textContent = "Chargement des publications...";

  const { data, error } = await supabaseClient
    .from("posts")
    .select("id, user_id, content, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    posts.textContent = "Impossible de charger les publications.";
    console.error(error);
    return;
  }

  posts.innerHTML = "";

  if (!data.length) {
    posts.textContent = "Aucune publication pour le moment.";
    return;
  }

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

// PUBLIER
publishBtn.addEventListener("click", async () => {
  const message = postText.value.trim();

  if (!message) {
    afficherMessage("Écris quelque chose avant de publier.");
    return;
  }

  publishBtn.disabled = true;

  const { data: sessionData } =
    await supabaseClient.auth.getSession();

  const user = sessionData.session?.user;

  if (!user) {
    afficherMessage("Connecte-toi avant de publier.");
    publishBtn.disabled = false;
    return;
  }

  const { error } = await supabaseClient
    .from("posts")
    .insert({
      user_id: user.id,
      content: message
    });

  publishBtn.disabled = false;

  if (error) {
    afficherMessage("Erreur : " + error.message);
    return;
  }

  postText.value = "";
  afficherMessage("Publication envoyée !");
  await afficherPublications();
});

// ÉTAT DE CONNEXION AU DÉMARRAGE
supabaseClient.auth.onAuthStateChange((_event, session) => {
  mettreAJourInterface(session);
});

async function initialiser() {
  const { data, error } = await supabaseClient.auth.getSession();

  if (error) {
    afficherMessage("Erreur de session : " + error.message);
    return;
  }

  mettreAJourInterface(data.session);
}

initialiser();
  
