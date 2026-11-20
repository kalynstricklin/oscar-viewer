import {Locale} from "@/app/contexts/LanguageContext";

export interface BulkUiStrings {
    bulkBtn: string;
    qrInviteBtn: string;
    bulkDialogTitle: string;
    bulkDialogSubtitle: string;
    uploadCsvBtn: string;
    downloadSampleBtn: string;
    pasteLabel: string;
    pasteHelper: string;
    baseOriginLabel: string;
    baseOriginHelper: string;
    expiryLabel: string;
    exp24h: string;
    exp7d: string;
    exp30d: string;
    reissueExistingLabel: string;
    previewHeading: (validCount: number, skipCount: number, errorCount: number) => string;
    statusReady: string;
    statusSkipExisting: string;
    statusReissue: string;
    enrollSubmitBtn: (count: number) => string;
    cancelBtn: string;
    packDialogTitle: (count: number) => string;
    packDialogSubtitle: string;
    copyAllMessagesBtn: string;
    printCardsBtn: string;
    downloadCsvBtn: string;
    copyMessageBtn: string;
    copyLinkBtn: string;
    downloadQrBtn: string;
    closeBtn: string;
    qrAlt: (username: string) => string;
}

export const BULK_STRINGS: Record<Locale, BulkUiStrings> = {
    en: {
        bulkBtn: 'Bulk Enroll (CSV / Paste)',
        qrInviteBtn: 'QR & Invite',
        bulkDialogTitle: 'Bulk Enroll Users & Generate QR Startup Invites',
        bulkDialogSubtitle:
            'Upload a CSV/TSV roster or paste rows below (username, role, optional full name, optional gate views). OSCAR creates each account and produces a ready-to-send startup message plus a 1-tap Passkey/Password setup QR code.',
        uploadCsvBtn: 'Upload CSV / TXT File',
        downloadSampleBtn: 'Download Sample CSV',
        pasteLabel: 'User List (CSV, Excel Tab-Separated, or Semicolon)',
        pasteHelper: 'Format: username, role (operator | viewer | admin), full name (optional), gate views (optional, e.g. north-gate|truck-portal)',
        baseOriginLabel: 'Facility OSCAR URL for QR Codes & Links',
        baseOriginHelper: 'Use the hostname or tunnel domain your users can reach (for example https://oscar.local).',
        expiryLabel: 'One-Time Invite Validity',
        exp24h: '24 Hours',
        exp7d: '7 Days (Recommended)',
        exp30d: '30 Days',
        reissueExistingLabel: 'Re-issue fresh setup link & temporary code for usernames that already exist',
        previewHeading: (valid, skip, err) =>
            `Preview: ${valid} ready to enroll · ${skip} existing skipped · ${err} with errors`,
        statusReady: 'Ready to Create',
        statusSkipExisting: 'Exists (Will Skip)',
        statusReissue: 'Exists (Re-Issue Invite)',
        enrollSubmitBtn: (count) => `Enroll ${count} User(s) & Generate QR Pack`,
        cancelBtn: 'Cancel',
        packDialogTitle: (count) => `Startup Messages & 1-Tap Setup QR Codes (${count})`,
        packDialogSubtitle:
            'Send each user their startup text message or let them scan their QR code to set up a Passkey or password in one tap. Phone-free workstation codes are included automatically.',
        copyAllMessagesBtn: 'Copy All Startup Messages',
        printCardsBtn: 'Print / Save PDF Handout Cards',
        downloadCsvBtn: 'Download Onboarding CSV',
        copyMessageBtn: 'Copy Text Message',
        copyLinkBtn: 'Copy Setup Link',
        downloadQrBtn: 'Save QR (.png)',
        closeBtn: 'Done',
        qrAlt: (u) => `One-time OSCAR setup QR code for ${u}`,
    },
    es: {
        bulkBtn: 'Alta masiva (CSV / Pegar)',
        qrInviteBtn: 'QR e invitación',
        bulkDialogTitle: 'Alta masiva de usuarios e invitaciones QR',
        bulkDialogSubtitle:
            'Suba un archivo CSV/TXT o pegue filas (usuario, rol, nombre opcional, vistas opcionales). OSCAR crea cada cuenta y genera el mensaje de bienvenida con un código QR de activación directa de Passkey o contraseña.',
        uploadCsvBtn: 'Subir archivo CSV / TXT',
        downloadSampleBtn: 'Descargar CSV de ejemplo',
        pasteLabel: 'Lista de usuarios (CSV, tabulaciones de Excel o punto y coma)',
        pasteHelper: 'Formato: usuario, rol (operator | viewer | admin), nombre completo (opcional), vistas (opcional, ej. north-gate|truck-portal)',
        baseOriginLabel: 'URL del sitio OSCAR para códigos QR y enlaces',
        baseOriginHelper: 'Use el nombre de dominio o túnel accesible para sus usuarios (p. ej. https://oscar.local).',
        expiryLabel: 'Validez de la invitación',
        exp24h: '24 horas',
        exp7d: '7 días (Recomendado)',
        exp30d: '30 días',
        reissueExistingLabel: 'Reemitir invitación y código temporal para usuarios ya existentes',
        previewHeading: (valid, skip, err) =>
            `Vista previa: ${valid} listos · ${skip} omitidos · ${err} con errores`,
        statusReady: 'Listo para crear',
        statusSkipExisting: 'Ya existe (Omitir)',
        statusReissue: 'Ya existe (Reemitir)',
        enrollSubmitBtn: (count) => `Inscribir ${count} usuario(s) y generar QR`,
        cancelBtn: 'Cancelar',
        packDialogTitle: (count) => `Mensajes de inicio y códigos QR de activación (${count})`,
        packDialogSubtitle:
            'Envíe el mensaje de texto o muestre el código QR para que cada usuario active su Passkey o contraseña en un toque.',
        copyAllMessagesBtn: 'Copiar todos los mensajes',
        printCardsBtn: 'Imprimir / Guardar tarjetas PDF',
        downloadCsvBtn: 'Descargar CSV de bienvenida',
        copyMessageBtn: 'Copiar mensaje',
        copyLinkBtn: 'Copiar enlace',
        downloadQrBtn: 'Guardar QR (.png)',
        closeBtn: 'Listo',
        qrAlt: (u) => `Código QR de activación OSCAR para ${u}`,
    },
    fr: {
        bulkBtn: 'Inscription groupée (CSV)',
        qrInviteBtn: 'QR et invitation',
        bulkDialogTitle: 'Inscription groupée d’utilisateurs et invitations QR',
        bulkDialogSubtitle:
            'Importez un fichier CSV/TXT ou collez une liste (utilisateur, rôle, nom facultatif, vues facultatives). OSCAR crée les comptes et génère un message prêt à envoyer ainsi qu’un QR d’activation Passkey / mot de passe.',
        uploadCsvBtn: 'Importer un fichier CSV / TXT',
        downloadSampleBtn: 'Télécharger un modèle CSV',
        pasteLabel: 'Liste des utilisateurs (CSV, copier-coller Excel ou point-virgule)',
        pasteHelper: 'Format : utilisateur, rôle (operator | viewer | admin), nom complet (facultatif), vues (facultatif, ex. north-gate|truck-portal)',
        baseOriginLabel: 'URL OSCAR du site pour les QR et liens',
        baseOriginHelper: 'Indiquez le nom d’hôte ou domaine du tunnel accessible aux opérateurs (ex. https://oscar.local).',
        expiryLabel: 'Validité du lien unique',
        exp24h: '24 heures',
        exp7d: '7 jours (Recommandé)',
        exp30d: '30 jours',
        reissueExistingLabel: 'Émettre une nouvelle invitation et un code temporaire si le compte existe déjà',
        previewHeading: (valid, skip, err) =>
            `Aperçu : ${valid} prêts · ${skip} existants ignorés · ${err} en erreur`,
        statusReady: 'Prêt à créer',
        statusSkipExisting: 'Existe (Ignoré)',
        statusReissue: 'Existe (Nouvelle invitation)',
        enrollSubmitBtn: (count) => `Inscrire ${count} utilisateur(s) et générer les QR`,
        cancelBtn: 'Annuler',
        packDialogTitle: (count) => `Messages de démarrage et QR d’activation (${count})`,
        packDialogSubtitle:
            'Envoyez le message texte ou faites scanner le code QR pour configurer une clé Passkey ou un mot de passe en un geste.',
        copyAllMessagesBtn: 'Copier tous les messages',
        printCardsBtn: 'Imprimer / Enregistrer fiches PDF',
        downloadCsvBtn: 'Télécharger le CSV d’accueil',
        copyMessageBtn: 'Copier le message',
        copyLinkBtn: 'Copier le lien',
        downloadQrBtn: 'Enregistrer QR (.png)',
        closeBtn: 'Terminé',
        qrAlt: (u) => `Code QR d’activation OSCAR pour ${u}`,
    },
    el: {
        bulkBtn: 'Μαζική εγγραφή (CSV)',
        qrInviteBtn: 'QR & πρόσκληση',
        bulkDialogTitle: 'Μαζική εγγραφή χρηστών & δημιουργία προσκλήσεων QR',
        bulkDialogSubtitle:
            'Μεταφορτώστε αρχείο CSV/TXT ή επικολλήστε γραμμές (χρήστης, ρόλος, προαιρετικό ονοματεπώνυμο, προαιρετικές λωρίδες). Το OSCAR δημιουργεί τους λογαριασμούς και παράγει έτοιμο μήνυμα εκκίνησης και κωδικό QR ρύθμισης Passkey/κωδικού.',
        uploadCsvBtn: 'Μεταφόρτωση CSV / TXT',
        downloadSampleBtn: 'Λήψη πρότυπου CSV',
        pasteLabel: 'Λίστα χρηστών (CSV, επικόλληση Excel ή ερωτηματικό)',
        pasteHelper: 'Μορφή: χρήστης, ρόλος (operator | viewer | admin), ονοματεπώνυμο (προαιρετικό), προβολές (π.χ. north-gate|truck-portal)',
        baseOriginLabel: 'Διεύθυνση URL OSCAR για κωδικούς QR & συνδέσμους',
        baseOriginHelper: 'Χρησιμοποιήστε το όνομα τομέα που βλέπουν οι χειριστές (π.χ. https://oscar.local).',
        expiryLabel: 'Ισχύς πρόσκλησης μίας χρήσης',
        exp24h: '24 ώρες',
        exp7d: '7 ημέρες (Συνιστάται)',
        exp30d: '30 ημέρες',
        reissueExistingLabel: 'Επανέκδοση πρόσκλησης & προσωρινού κωδικού για υπάρχοντες χρήστες',
        previewHeading: (valid, skip, err) =>
            `Προεπισκόπηση: ${valid} έτοιμοι · ${skip} παραλείπονται · ${err} με σφάλματα`,
        statusReady: 'Έτοιμο για δημιουργία',
        statusSkipExisting: 'Υπάρχει (Παράλειψη)',
        statusReissue: 'Υπάρχει (Επανέκδοση)',
        enrollSubmitBtn: (count) => `Εγγραφή ${count} χρηστών & δημιουργία QR`,
        cancelBtn: 'Ακύρωση',
        packDialogTitle: (count) => `Μηνύματα εκκίνησης & κωδικοί QR ρύθμισης (${count})`,
        packDialogSubtitle:
            'Στείλτε το μήνυμα εκκίνησης ή σαρώστε τον κωδικό QR για άμεση ρύθμιση Passkey ή κωδικού πρόσβασης.',
        copyAllMessagesBtn: 'Αντιγραφή όλων των μηνυμάτων',
        printCardsBtn: 'Εκτύπωση / Αποθήκευση καρτών PDF',
        downloadCsvBtn: 'Λήψη CSV εγγραφής',
        copyMessageBtn: 'Αντιγραφή μηνύματος',
        copyLinkBtn: 'Αντιγραφή συνδέσμου',
        downloadQrBtn: 'Λήψη QR (.png)',
        closeBtn: 'Τέλος',
        qrAlt: (u) => `Κωδικός QR ενεργοποίησης OSCAR για ${u}`,
    },
};
