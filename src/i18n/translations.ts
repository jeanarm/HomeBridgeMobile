/**
 * All app translations keyed by screen/feature.
 * Supported locales: "en" (English), "fr" (French).
 */

const translations = {
  en: {
    // ── Landing ────────────────────────────────────────────
    "landing.title": "Belongia",
    "landing.subtitle": "Find your people. Feel at home.",
    "landing.bullet1": "Find people from your home or nearby country",
    "landing.bullet2": "Chat privately & plan meetups",
    "landing.bullet3": "Share tips about work, housing & life",
    "landing.getStarted": "Get Started",
    "landing.haveAccount": "I already have an account",
    "landing.forgotPassword": "Forgot Password?",
    "landing.legal": "By continuing you agree to our Terms & Privacy Policy.",

    // ── Sign In ────────────────────────────────────────────
    "signIn.title": "Welcome back",
    "signIn.subtitle": "Sign in to continue",
    "signIn.username": "Username",
    "signIn.password": "Password",
    "signIn.usernamePlaceholder": "e.g. belonger123",
    "signIn.passwordPlaceholder": "Your password",
    "signIn.usernameRequired": "Username is required",
    "signIn.passwordRequired": "Password is required",
    "signIn.failed": "Sign in failed",
    "signIn.tryAgain": "Please try again.",
    "signIn.loading": "Signing in...",
    "signIn.button": "Sign In",
    "signIn.forgot": "Forgot password?",
    "signIn.createAccount": "Create an account",

    // ── Sign Up ────────────────────────────────────────────
    "signUp.title": "Create account",
    "signUp.subtitle": "Join the community abroad",
    "signUp.email": "Email",
    "signUp.emailPlaceholder": "you@example.com",
    "signUp.emailRequired": "Email is required",
    "signUp.emailInvalid": "Enter a valid email",
    "signUp.passwordHint": "Use at least 6 characters",
    "signUp.displayName": "Display name",
    "signUp.displayNameRequired": "Display name is required",
    "signUp.displayNameHint": "Your name as others will see it",
    "signUp.passwordLength": "At least 6 characters",
    "signUp.confirmPassword": "Confirm Password",
    "signUp.confirmPasswordPlaceholder": "Re-enter your password",
    "signUp.passwordsMismatch": "Passwords do not match",
    "signUp.loading": "Creating...",
    "signUp.button": "Create Account",
    "signUp.agreePrefix": "I agree to the",
    "signUp.termsLink": "Terms of Service",
    "signUp.privacyLink": "Privacy Policy",
    "signUp.agreeTerms": "Agree to terms and privacy policy",
    "signUp.mustAgree": "You must agree to the Terms and Privacy Policy.",
    "signUp.haveAccount": "Already have an account?",

    // ── Forgot Password ────────────────────────────────────
    "forgot.title": "Forgot Password",
    "forgot.subtitle": "Enter your email and we'll send a reset link.",
    "forgot.email": "Email",
    "forgot.emailPlaceholder": "Enter your email",
    "forgot.button": "Send Reset Link",
    "forgot.sent":
      "We sent a reset link to your email.\nTap the link and this app will open automatically.",

    // ── Reset Password ─────────────────────────────────────
    "reset.title": "Reset Password",
    "reset.newPassword": "New Password",
    "reset.placeholder": "Enter your new password",
    "reset.button": "Confirm Reset",
    "reset.success": "Password reset successful!",
    "reset.goToLogin": "Go to Login",
    "reset.failed": "Reset failed. Link expired?",

    // ── Discovery ──────────────────────────────────────────
    "discovery.searchPlaceholder": "Search people...",
    "discovery.empty": "No people found. Try different filters.",
    "discovery.completeProfile": "Complete your profile to connect with more people",
    "discovery.completeProfileBtn": "Complete Profile",
    "discovery.activeNow": "Active now",
    "discovery.activeAgo": "Active",
    "discovery.nearby": "From your community",
    "discovery.morePeople": "Discover more",

    // ── Messages ───────────────────────────────────────────
    "messages.title": "Messages",
    "messages.subtitle": "Catch up with people you've met",
    "messages.empty": "No conversations yet",
    "messages.emptyHint":
      "Head to Discover to find people and start chatting!",
    "messages.blockUser": "Block User",
    "messages.block": "Block",
    "messages.cancel": "Cancel",
    "messages.done": "Done",
    "messages.blocked": "User has been blocked.",
    "messages.report": "Report",
    "messages.reportHint": "Help us keep the community safe.",
    "messages.reportPlaceholder": "Reason (spam, harassment, etc.)",
    "messages.reportReasonRequired": "Please enter a reason",
    "messages.reportSuccess": "Report submitted. Thank you.",

    // ── Chat ───────────────────────────────────────────────
    "chat.title": "Conversation",
    "chat.e2e": "End-to-end private",
    "chat.empty": "No messages yet.\nSay hello!",
    "chat.inputPlaceholder": "Type a message...",

    // ── Profile ────────────────────────────────────────────
    "profile.profession": "Profession",
    "profile.languages": "Languages",
    "profile.bio": "Bio",
    "profile.editProfile": "Edit Profile",
    "profile.logOut": "Log Out",
    "profile.logOutLower": "Log out",
    "profile.logOutConfirm": "Are you sure you want to log out?",
    "profile.blockedUsers": "Blocked Users",

    // ── Edit Profile ───────────────────────────────────────
    "editProfile.title": "Edit Profile",
    "editProfile.changePhoto": "Change Photo",
    "editProfile.displayName": "Display Name",
    "editProfile.countryOfOrigin": "Country of Origin",
    "editProfile.currentCity": "Current City",
    "editProfile.profession": "Profession",
    "editProfile.languages": "Languages",
    "editProfile.bio": "Bio",
    "editProfile.save": "Save Changes",
    "editProfile.saving": "Saving...",
    "editProfile.saved": "Saved",
    "editProfile.savedMessage": "Your profile has been updated.",
    "editProfile.failed": "Update failed",
    "editProfile.permissionNeeded": "Permission needed",
    "editProfile.permissionMessage":
      "Allow photo access to upload an avatar.",
    "editProfile.bioPlaceholder": "Tell people about you...",
    "editProfile.languagesPlaceholder": "Comma-separated, e.g. en, fr, kiny",

    // ── Public Profile ─────────────────────────────────────
    "publicProfile.about": "About",
    "publicProfile.sendMessage": "Send Message",
    "publicProfile.opening": "Opening...",

    // ── Tab Labels ─────────────────────────────────────────
    "tabs.discover": "Discover",
    "tabs.events": "Events",
    "tabs.messages": "Messages",
    "tabs.opportunities": "Opportunities",
    "tabs.profile": "Profile",

    // ── Events ─────────────────────────────────────────────
    "events.title": "Events",
    "events.subtitle": "Meet people near you",
    "events.upcoming": "Upcoming",
    "events.create": "Create Event",
    "events.join": "Join",
    "events.leave": "Leave",
    "events.joined": "Joined",
    "events.full": "Full",
    "events.attendees": "attendees",
    "events.virtual": "Virtual",
    "events.inPerson": "In Person",
    "events.hybrid": "Hybrid",
    "events.empty": "No events yet. Create the first one!",
    "events.eventTitle": "Event Title",
    "events.description": "Description",
    "events.location": "Location",
    "events.virtualLink": "Virtual Link",
    "events.date": "Date & Time",
    "events.maxAttendees": "Max Attendees",
    "events.creating": "Creating...",

    // ── Opportunities ──────────────────────────────────────
    "opportunities.title": "Opportunities",
    "opportunities.subtitle": "Jobs, scholarships & more",
    "opportunities.job": "Job",
    "opportunities.scholarship": "Scholarship",
    "opportunities.internship": "Internship",
    "opportunities.housing": "Housing",
    "opportunities.volunteer": "Volunteer",
    "opportunities.other": "Other",
    "opportunities.all": "All",
    "opportunities.remote": "Remote",
    "opportunities.deadline": "Deadline",
    "opportunities.apply": "Apply",
    "opportunities.post": "Post Opportunity",
    "opportunities.empty": "No opportunities yet. Post the first one!",
    "opportunities.posting": "Posting...",

    // ── Settings ───────────────────────────────────────────
    "settings.title": "Settings",
    "settings.language": "Language",
    "settings.notifications": "Notifications",
    "settings.privacy": "Privacy",
    "settings.hideLocation": "Hide exact location",
    "settings.about": "About",
    "settings.version": "Version",
    "settings.terms": "Terms of Service",
    "settings.privacyPolicy": "Privacy Policy",
    "settings.support": "Contact Support",
    "settings.deleteAccount": "Delete Account",
    "chat.loadOlder": "Load older messages",
    "common.back": "Back",
    "legal.lastUpdated": "Last updated:",
  },

  fr: {
    // ── Landing ────────────────────────────────────────────
    "landing.title": "Belongia",
    "landing.subtitle": "Retrouve les tiens. Sens-toi chez toi.",
    "landing.bullet1": "Trouve des gens de ton pays ou d'un pays voisin",
    "landing.bullet2": "Discute en priv\u00e9 et organise des rencontres",
    "landing.bullet3":
      "Partage des conseils sur le travail, le logement et la vie quotidienne",
    "landing.getStarted": "Commencer",
    "landing.haveAccount": "J'ai d\u00e9j\u00e0 un compte",
    "landing.forgotPassword": "Mot de passe oubli\u00e9\u00a0?",
    "landing.legal":
      "En continuant, tu acceptes nos Conditions d'utilisation et notre Politique de confidentialit\u00e9.",

    // ── Sign In ────────────────────────────────────────────
    "signIn.title": "Content de te revoir",
    "signIn.subtitle": "Connecte-toi pour continuer",
    "signIn.username": "Nom d'utilisateur",
    "signIn.password": "Mot de passe",
    "signIn.usernamePlaceholder": "ex. belonger123",
    "signIn.passwordPlaceholder": "Ton mot de passe",
    "signIn.usernameRequired": "Le nom d'utilisateur est requis",
    "signIn.passwordRequired": "Le mot de passe est requis",
    "signIn.failed": "\u00c9chec de la connexion",
    "signIn.tryAgain": "Veuillez r\u00e9essayer.",
    "signIn.loading": "Connexion en cours...",
    "signIn.button": "Se connecter",
    "signIn.forgot": "Mot de passe oubli\u00e9\u00a0?",
    "signIn.createAccount": "Cr\u00e9er un compte",

    // ── Sign Up ────────────────────────────────────────────
    "signUp.title": "Cr\u00e9er un compte",
    "signUp.subtitle": "Rejoins la communaut\u00e9 \u00e0 l'\u00e9tranger",
    "signUp.email": "E-mail",
    "signUp.emailPlaceholder": "toi@exemple.com",
    "signUp.emailRequired": "L'e-mail est requis",
    "signUp.emailInvalid": "Entre une adresse e-mail valide",
    "signUp.passwordHint": "Utilise au moins 6 caract\u00e8res",
    "signUp.displayName": "Nom affich\u00e9",
    "signUp.displayNameRequired": "Le nom affich\u00e9 est requis",
    "signUp.displayNameHint": "Le nom que les autres verront",
    "signUp.passwordLength": "Au moins 6 caract\u00e8res",
    "signUp.confirmPassword": "Confirmer le mot de passe",
    "signUp.confirmPasswordPlaceholder": "Ressaisis ton mot de passe",
    "signUp.passwordsMismatch": "Les mots de passe ne correspondent pas",
    "signUp.loading": "Cr\u00e9ation...",
    "signUp.button": "Cr\u00e9er mon compte",
    "signUp.agreePrefix": "J'accepte les",
    "signUp.termsLink": "Conditions d'utilisation",
    "signUp.privacyLink": "Politique de confidentialit\u00e9",
    "signUp.agreeTerms": "Accepter les conditions et la politique de confidentialit\u00e9",
    "signUp.mustAgree": "Tu dois accepter les Conditions et la Politique de confidentialit\u00e9.",
    "signUp.haveAccount": "Tu as d\u00e9j\u00e0 un compte\u00a0?",

    // ── Forgot Password ────────────────────────────────────
    "forgot.title": "Mot de passe oubli\u00e9",
    "forgot.subtitle":
      "Entre ton adresse e-mail et nous t'enverrons un lien de r\u00e9initialisation.",
    "forgot.email": "E-mail",
    "forgot.emailPlaceholder": "Entre ton e-mail",
    "forgot.button": "Envoyer le lien",
    "forgot.sent":
      "Nous avons envoy\u00e9 un lien \u00e0 ton adresse e-mail.\nAppuie sur le lien et l'appli s'ouvrira automatiquement.",

    // ── Reset Password ─────────────────────────────────────
    "reset.title": "R\u00e9initialiser le mot de passe",
    "reset.newPassword": "Nouveau mot de passe",
    "reset.placeholder": "Entre ton nouveau mot de passe",
    "reset.button": "Confirmer",
    "reset.success": "Mot de passe r\u00e9initialis\u00e9 avec succ\u00e8s\u00a0!",
    "reset.goToLogin": "Aller \u00e0 la connexion",
    "reset.failed": "\u00c9chec de la r\u00e9initialisation. Lien expir\u00e9\u00a0?",

    // ── Discovery ──────────────────────────────────────────
    "discovery.searchPlaceholder": "Rechercher des personnes...",
    "discovery.empty":
      "Aucune personne trouv\u00e9e. Essaie d'autres filtres.",
    "discovery.completeProfile": "Compl\u00e8te ton profil pour rencontrer plus de monde",
    "discovery.completeProfileBtn": "Compl\u00e9ter le profil",
    "discovery.activeNow": "En ligne",
    "discovery.activeAgo": "Actif",
    "discovery.nearby": "De ta communauté",
    "discovery.morePeople": "Découvrir plus",

    // ── Messages ───────────────────────────────────────────
    "messages.title": "Messages",
    "messages.subtitle": "Rattrape le fil avec les gens que tu as rencontr\u00e9s",
    "messages.empty": "Aucune conversation pour l'instant",
    "messages.emptyHint":
      "Va sur D\u00e9couvrir pour trouver des gens et commencer \u00e0 discuter\u00a0!",
    "messages.blockUser": "Bloquer l'utilisateur",
    "messages.block": "Bloquer",
    "messages.cancel": "Annuler",
    "messages.done": "Termin\u00e9",
    "messages.blocked": "L'utilisateur a \u00e9t\u00e9 bloqu\u00e9.",
    "messages.report": "Signaler",
    "messages.reportHint": "Aide-nous \u00e0 garder la communaut\u00e9 s\u00fbre.",
    "messages.reportPlaceholder": "Motif (spam, harc\u00e8lement, etc.)",
    "messages.reportReasonRequired": "Veuillez entrer un motif",
    "messages.reportSuccess": "Signalement envoy\u00e9. Merci.",

    // ── Chat ───────────────────────────────────────────────
    "chat.title": "Conversation",
    "chat.e2e": "Chiffr\u00e9 de bout en bout",
    "chat.empty": "Aucun message pour l'instant.\nDis bonjour\u00a0!",
    "chat.inputPlaceholder": "\u00c9cris un message...",

    // ── Profile ────────────────────────────────────────────
    "profile.profession": "Profession",
    "profile.languages": "Langues",
    "profile.bio": "Bio",
    "profile.editProfile": "Modifier le profil",
    "profile.logOut": "D\u00e9connexion",
    "profile.logOutLower": "Se d\u00e9connecter",
    "profile.logOutConfirm": "Es-tu s\u00fbr(e) de vouloir te d\u00e9connecter\u00a0?",
    "profile.blockedUsers": "Utilisateurs bloqu\u00e9s",

    // ── Edit Profile ───────────────────────────────────────
    "editProfile.title": "Modifier le profil",
    "editProfile.changePhoto": "Changer la photo",
    "editProfile.displayName": "Nom affich\u00e9",
    "editProfile.countryOfOrigin": "Pays d'origine",
    "editProfile.currentCity": "Ville actuelle",
    "editProfile.profession": "Profession",
    "editProfile.languages": "Langues",
    "editProfile.bio": "Bio",
    "editProfile.save": "Enregistrer",
    "editProfile.saving": "Enregistrement...",
    "editProfile.saved": "Enregistr\u00e9",
    "editProfile.savedMessage": "Ton profil a \u00e9t\u00e9 mis \u00e0 jour.",
    "editProfile.failed": "\u00c9chec de la mise \u00e0 jour",
    "editProfile.permissionNeeded": "Autorisation requise",
    "editProfile.permissionMessage":
      "Autorise l'acc\u00e8s aux photos pour changer ton avatar.",
    "editProfile.bioPlaceholder": "Parle de toi...",
    "editProfile.languagesPlaceholder":
      "S\u00e9par\u00e9es par des virgules, ex. en, fr, kiny",

    // ── Public Profile ─────────────────────────────────────
    "publicProfile.about": "\u00c0 propos",
    "publicProfile.sendMessage": "Envoyer un message",
    "publicProfile.opening": "Ouverture...",

    // ── Tab Labels ─────────────────────────────────────────
    "tabs.discover": "D\u00e9couvrir",
    "tabs.events": "\u00c9v\u00e9nements",
    "tabs.messages": "Messages",
    "tabs.opportunities": "Opportunit\u00e9s",
    "tabs.profile": "Profil",

    // ── Events ─────────────────────────────────────────────
    "events.title": "\u00c9v\u00e9nements",
    "events.subtitle": "Rencontre des gens pr\u00e8s de chez toi",
    "events.upcoming": "\u00c0 venir",
    "events.create": "Cr\u00e9er un \u00e9v\u00e9nement",
    "events.join": "Rejoindre",
    "events.leave": "Quitter",
    "events.joined": "Inscrit",
    "events.full": "Complet",
    "events.attendees": "participants",
    "events.virtual": "Virtuel",
    "events.inPerson": "En personne",
    "events.hybrid": "Hybride",
    "events.empty": "Aucun \u00e9v\u00e9nement pour l'instant. Cr\u00e9e le premier !",
    "events.eventTitle": "Titre de l'\u00e9v\u00e9nement",
    "events.description": "Description",
    "events.location": "Lieu",
    "events.virtualLink": "Lien virtuel",
    "events.date": "Date et heure",
    "events.maxAttendees": "Places max",
    "events.creating": "Cr\u00e9ation...",

    // ── Opportunities ──────────────────────────────────────
    "opportunities.title": "Opportunit\u00e9s",
    "opportunities.subtitle": "Emplois, bourses et plus",
    "opportunities.job": "Emploi",
    "opportunities.scholarship": "Bourse",
    "opportunities.internship": "Stage",
    "opportunities.housing": "Logement",
    "opportunities.volunteer": "B\u00e9n\u00e9volat",
    "opportunities.other": "Autre",
    "opportunities.all": "Tout",
    "opportunities.remote": "\u00c0 distance",
    "opportunities.deadline": "Date limite",
    "opportunities.apply": "Postuler",
    "opportunities.post": "Publier une opportunit\u00e9",
    "opportunities.empty": "Aucune opportunit\u00e9 pour l'instant. Publie la premi\u00e8re !",
    "opportunities.posting": "Publication...",

    // ── Settings ───────────────────────────────────────────
    "settings.title": "Param\u00e8tres",
    "settings.language": "Langue",
    "settings.notifications": "Notifications",
    "settings.privacy": "Confidentialit\u00e9",
    "settings.hideLocation": "Masquer la position exacte",
    "settings.about": "\u00c0 propos",
    "settings.version": "Version",
    "settings.terms": "Conditions d'utilisation",
    "settings.privacyPolicy": "Politique de confidentialit\u00e9",
    "settings.support": "Contacter le support",
    "settings.deleteAccount": "Supprimer le compte",
    "chat.loadOlder": "Charger les anciens messages",
    "common.back": "Retour",
    "legal.lastUpdated": "Dernière mise à jour :",
  },
} as const;

export type Lang = keyof typeof translations;
export type TranslationKey = keyof (typeof translations)["en"];

export default translations;
