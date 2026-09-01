import type { Lang } from "../i18n";

export interface LegalSection {
  heading: string;
  body: string;
}

export interface LegalDocument {
  title: string;
  lastUpdated: string;
  intro: string;
  sections: LegalSection[];
}

export type LegalDocKey = "terms" | "privacy";

const LAST_UPDATED = "2026-09-01";

const terms: Record<Lang, LegalDocument> = {
  en: {
    title: "Terms of Service",
    lastUpdated: LAST_UPDATED,
    intro:
      "Welcome to Belongia. These Terms of Service (“Terms”) govern your use of the Belongia mobile application and related services (the “Service”). By creating an account or using the Service, you agree to these Terms. If you do not agree, do not use the Service.",
    sections: [
      {
        heading: "1. Who can use Belongia",
        body: "You must be at least 16 years old to use Belongia. By creating an account, you confirm that the information you provide is accurate and that you will keep it up to date. You are responsible for maintaining the confidentiality of your account credentials and for all activity that occurs under your account.",
      },
      {
        heading: "2. The Service",
        body: "Belongia is a community platform that connects immigrants and locals through messaging, events, opportunities, and discovery features. We may add, change, or remove features at any time. We do our best to keep the Service available but do not guarantee uninterrupted access.",
      },
      {
        heading: "3. Your content",
        body: "You retain ownership of the content you post (messages, photos, event descriptions, opportunities, profile information). By posting content, you grant Belongia a non-exclusive, worldwide, royalty-free license to host, store, display, and distribute that content solely for the purpose of operating and improving the Service. You are responsible for the content you share and must have the rights to share it.",
      },
      {
        heading: "4. Acceptable use",
        body: "You agree not to: (a) harass, threaten, or abuse other users; (b) post content that is illegal, hateful, discriminatory, sexually explicit, or misleading; (c) impersonate any person or entity; (d) use the Service for spam, scams, or unauthorized commercial activity; (e) attempt to access other users' accounts or the Service's systems without authorization; (f) scrape or collect user data without consent. We may remove content or suspend accounts that violate these rules.",
      },
      {
        heading: "5. Safety and moderation",
        body: "You can block and report users directly in the app. We review reports and may take action including content removal, warnings, or account suspension. Belongia facilitates connections between people; always exercise caution when meeting someone in person, and meet in public places.",
      },
      {
        heading: "6. Account deletion",
        body: "You may delete your account at any time from Settings. Deletion removes your profile and personal data; messages you sent may be anonymized rather than deleted to preserve conversations for other participants. See our Privacy Policy for details.",
      },
      {
        heading: "7. Disclaimers",
        body: "The Service is provided “as is” without warranties of any kind. Belongia does not verify the identity of users, the accuracy of events or opportunities posted, or the outcome of any interaction. Opportunities posted on Belongia are shared by the community and are not endorsements or offers by Belongia.",
      },
      {
        heading: "8. Limitation of liability",
        body: "To the maximum extent permitted by law, Belongia and its operators shall not be liable for any indirect, incidental, special, consequential, or punitive damages, or any loss of data, arising from your use of the Service.",
      },
      {
        heading: "9. Changes to these Terms",
        body: "We may update these Terms from time to time. If we make material changes, we will notify you in the app before the changes take effect. Continued use of the Service after changes take effect constitutes acceptance of the new Terms.",
      },
      {
        heading: "10. Contact",
        body: "Questions about these Terms? Contact us at support@belongia.app.",
      },
    ],
  },
  fr: {
    title: "Conditions d'utilisation",
    lastUpdated: LAST_UPDATED,
    intro:
      "Bienvenue sur Belongia. Les présentes Conditions d'utilisation (« Conditions ») régissent votre utilisation de l'application mobile Belongia et des services associés (le « Service »). En créant un compte ou en utilisant le Service, vous acceptez ces Conditions. Si vous n'êtes pas d'accord, n'utilisez pas le Service.",
    sections: [
      {
        heading: "1. Qui peut utiliser Belongia",
        body: "Vous devez avoir au moins 16 ans pour utiliser Belongia. En créant un compte, vous confirmez que les informations fournies sont exactes et que vous les tiendrez à jour. Vous êtes responsable de la confidentialité de vos identifiants et de toute activité effectuée via votre compte.",
      },
      {
        heading: "2. Le Service",
        body: "Belongia est une plateforme communautaire qui met en relation les personnes immigrées et les habitants locaux via la messagerie, les événements, les opportunités et les fonctionnalités de découverte. Nous pouvons ajouter, modifier ou supprimer des fonctionnalités à tout moment. Nous faisons de notre mieux pour maintenir le Service disponible, sans garantir un accès ininterrompu.",
      },
      {
        heading: "3. Votre contenu",
        body: "Vous restez propriétaire du contenu que vous publiez (messages, photos, descriptions d'événements, opportunités, informations de profil). En publiant du contenu, vous accordez à Belongia une licence non exclusive, mondiale et gratuite pour héberger, stocker, afficher et distribuer ce contenu uniquement dans le but d'exploiter et d'améliorer le Service. Vous êtes responsable du contenu que vous partagez et devez en détenir les droits.",
      },
      {
        heading: "4. Utilisation acceptable",
        body: "Vous vous engagez à ne pas : (a) harceler, menacer ou maltraiter d'autres utilisateurs ; (b) publier du contenu illégal, haineux, discriminatoire, sexuellement explicite ou trompeur ; (c) usurper l'identité d'une personne ou d'une entité ; (d) utiliser le Service pour du spam, des arnaques ou une activité commerciale non autorisée ; (e) tenter d'accéder aux comptes d'autres utilisateurs ou aux systèmes du Service sans autorisation ; (f) collecter des données d'utilisateurs sans consentement. Nous pouvons supprimer du contenu ou suspendre des comptes en cas de violation de ces règles.",
      },
      {
        heading: "5. Sécurité et modération",
        body: "Vous pouvez bloquer et signaler des utilisateurs directement dans l'application. Nous examinons les signalements et pouvons prendre des mesures : suppression de contenu, avertissements ou suspension de compte. Belongia facilite les rencontres entre personnes ; faites toujours preuve de prudence lors d'une rencontre en personne et privilégiez les lieux publics.",
      },
      {
        heading: "6. Suppression du compte",
        body: "Vous pouvez supprimer votre compte à tout moment depuis les Paramètres. La suppression efface votre profil et vos données personnelles ; les messages envoyés peuvent être anonymisés plutôt que supprimés afin de préserver les conversations des autres participants. Consultez notre Politique de confidentialité pour plus de détails.",
      },
      {
        heading: "7. Avertissements",
        body: "Le Service est fourni « tel quel », sans garantie d'aucune sorte. Belongia ne vérifie pas l'identité des utilisateurs, l'exactitude des événements ou opportunités publiés, ni le résultat des interactions. Les opportunités publiées sur Belongia sont partagées par la communauté et ne constituent ni une recommandation ni une offre de Belongia.",
      },
      {
        heading: "8. Limitation de responsabilité",
        body: "Dans la mesure maximale permise par la loi, Belongia et ses opérateurs ne sauraient être tenus responsables des dommages indirects, accessoires, spéciaux, consécutifs ou punitifs, ni de toute perte de données, résultant de votre utilisation du Service.",
      },
      {
        heading: "9. Modifications des Conditions",
        body: "Nous pouvons mettre à jour ces Conditions. En cas de changement important, nous vous en informerons dans l'application avant son entrée en vigueur. Continuer à utiliser le Service après l'entrée en vigueur des modifications vaut acceptation des nouvelles Conditions.",
      },
      {
        heading: "10. Contact",
        body: "Des questions sur ces Conditions ? Contactez-nous à support@belongia.app.",
      },
    ],
  },
};

const privacy: Record<Lang, LegalDocument> = {
  en: {
    title: "Privacy Policy",
    lastUpdated: LAST_UPDATED,
    intro:
      "This Privacy Policy explains what personal data Belongia collects, how we use it, and the rights you have over it. It applies to the Belongia mobile application and related services.",
    sections: [
      {
        heading: "1. Data we collect",
        body: "Account data: username, email address, password (stored hashed), and display name. Profile data you choose to provide: photo, bio, languages, country of origin, current location, and interests. Content: messages (including images you send), events, opportunities, and group information you create. Technical data: push notification token, device type, and app language. Usage data needed to operate the Service, such as timestamps of messages and event participation.",
      },
      {
        heading: "2. How we use your data",
        body: "We use your data to: operate the app (deliver messages, show your profile to other users, display events and opportunities near you); send push notifications you have enabled (new messages, event reminders); keep the community safe (processing blocks and reports); and improve the Service. We do not sell your personal data and we do not use it for third-party advertising.",
      },
      {
        heading: "3. What other users can see",
        body: "Your display name, profile photo, bio, languages, and approximate location (if enabled) are visible to other users through discovery, events, and messaging. Your email address and exact coordinates are never shown to other users. You can hide your location in Settings.",
      },
      {
        heading: "4. Data sharing",
        body: "We share data only with service providers necessary to run Belongia (such as cloud hosting and push notification delivery via Apple/Google and Expo). These providers process data on our behalf and are not permitted to use it for their own purposes. We may disclose data if required by law or to protect the safety of users.",
      },
      {
        heading: "5. Data retention",
        body: "We keep your data for as long as your account is active. If you delete your account, your profile and personal data are deleted; messages you sent are anonymized so that conversations remain coherent for other participants. Reports may be retained in anonymized form for moderation purposes.",
      },
      {
        heading: "6. Your rights",
        body: "You have the right to access, correct, export, and delete your personal data. In the app: Settings → Export My Data downloads a copy of your data; Settings → Delete Account permanently deletes your account. Depending on your location (e.g., under GDPR), you may also have rights to restrict or object to processing and to lodge a complaint with a supervisory authority.",
      },
      {
        heading: "7. Security",
        body: "Passwords are stored using industry-standard hashing. Authentication uses short-lived tokens stored in your device's secure storage. Data is transmitted over encrypted connections (HTTPS) in production. No system is perfectly secure; please use a strong, unique password.",
      },
      {
        heading: "8. Children",
        body: "Belongia is not intended for children under 16. We do not knowingly collect data from children under 16. If you believe a child is using the Service, contact us and we will delete the account.",
      },
      {
        heading: "9. Changes to this policy",
        body: "We may update this Privacy Policy. If we make material changes, we will notify you in the app before they take effect. The “last updated” date at the top reflects the latest revision.",
      },
      {
        heading: "10. Contact",
        body: "For privacy questions or to exercise your rights, contact us at support@belongia.app.",
      },
    ],
  },
  fr: {
    title: "Politique de confidentialité",
    lastUpdated: LAST_UPDATED,
    intro:
      "Cette Politique de confidentialité explique quelles données personnelles Belongia collecte, comment nous les utilisons et quels sont vos droits. Elle s'applique à l'application mobile Belongia et aux services associés.",
    sections: [
      {
        heading: "1. Données collectées",
        body: "Données de compte : nom d'utilisateur, adresse e-mail, mot de passe (stocké haché) et nom d'affichage. Données de profil que vous choisissez de fournir : photo, bio, langues, pays d'origine, localisation actuelle et centres d'intérêt. Contenu : messages (y compris les images envoyées), événements, opportunités et groupes que vous créez. Données techniques : jeton de notification push, type d'appareil et langue de l'application. Données d'utilisation nécessaires au fonctionnement du Service, comme les horodatages des messages et la participation aux événements.",
      },
      {
        heading: "2. Utilisation de vos données",
        body: "Nous utilisons vos données pour : faire fonctionner l'application (livrer les messages, montrer votre profil aux autres utilisateurs, afficher les événements et opportunités près de chez vous) ; envoyer les notifications push que vous avez activées (nouveaux messages, rappels d'événements) ; protéger la communauté (traitement des blocages et signalements) ; et améliorer le Service. Nous ne vendons pas vos données personnelles et ne les utilisons pas pour de la publicité tierce.",
      },
      {
        heading: "3. Ce que les autres utilisateurs voient",
        body: "Votre nom d'affichage, photo de profil, bio, langues et localisation approximative (si activée) sont visibles par les autres utilisateurs via la découverte, les événements et la messagerie. Votre adresse e-mail et vos coordonnées exactes ne sont jamais montrées aux autres utilisateurs. Vous pouvez masquer votre localisation dans les Paramètres.",
      },
      {
        heading: "4. Partage des données",
        body: "Nous partageons les données uniquement avec les prestataires nécessaires au fonctionnement de Belongia (hébergement cloud, envoi de notifications push via Apple/Google et Expo). Ces prestataires traitent les données pour notre compte et ne peuvent pas les utiliser à leurs propres fins. Nous pouvons divulguer des données si la loi l'exige ou pour protéger la sécurité des utilisateurs.",
      },
      {
        heading: "5. Conservation des données",
        body: "Nous conservons vos données tant que votre compte est actif. Si vous supprimez votre compte, votre profil et vos données personnelles sont supprimés ; les messages envoyés sont anonymisés afin que les conversations restent cohérentes pour les autres participants. Les signalements peuvent être conservés sous forme anonymisée à des fins de modération.",
      },
      {
        heading: "6. Vos droits",
        body: "Vous avez le droit d'accéder à vos données personnelles, de les corriger, de les exporter et de les supprimer. Dans l'application : Paramètres → Exporter mes données télécharge une copie de vos données ; Paramètres → Supprimer le compte supprime définitivement votre compte. Selon votre lieu de résidence (par ex. RGPD), vous pouvez aussi avoir le droit de limiter ou de vous opposer au traitement, et de déposer une plainte auprès d'une autorité de contrôle.",
      },
      {
        heading: "7. Sécurité",
        body: "Les mots de passe sont stockés avec un hachage conforme aux standards de l'industrie. L'authentification utilise des jetons à durée limitée stockés dans le stockage sécurisé de votre appareil. Les données transitent par des connexions chiffrées (HTTPS) en production. Aucun système n'est parfaitement sûr ; utilisez un mot de passe fort et unique.",
      },
      {
        heading: "8. Mineurs",
        body: "Belongia n'est pas destiné aux enfants de moins de 16 ans. Nous ne collectons pas sciemment de données d'enfants de moins de 16 ans. Si vous pensez qu'un enfant utilise le Service, contactez-nous et nous supprimerons le compte.",
      },
      {
        heading: "9. Modifications de cette politique",
        body: "Nous pouvons mettre à jour cette Politique de confidentialité. En cas de changement important, nous vous en informerons dans l'application avant son entrée en vigueur. La date de « dernière mise à jour » en haut indique la dernière révision.",
      },
      {
        heading: "10. Contact",
        body: "Pour toute question sur la confidentialité ou pour exercer vos droits, contactez-nous à support@belongia.app.",
      },
    ],
  },
};

export const legalDocuments: Record<LegalDocKey, Record<Lang, LegalDocument>> = {
  terms,
  privacy,
};
