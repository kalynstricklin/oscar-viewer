import {Locale} from "@/app/contexts/LanguageContext";

export interface UsbUiStrings {
    pageTitle: string;
    pageSubtitle: string;
    adminRequired: string;
    loadingProgressLabel: string;
    activeJobProgressLabel: string;
    agentInactiveWarning: string;
    statusSectionTitle: string;
    actionsSectionTitle: string;
    modeSectionTitle: string;
    setupSectionTitle: string;
    fieldGuideTitle: string;
    stateBadges: {
        ATTACHED: string;
        SAFE_TO_UNPLUG: string;
        DETACHED: string;
        UNCONFIGURED: string;
    };
    safeToUnplugBannerTitle: string;
    safeToUnplugBannerBody: string;
    detachedBannerTitle: string;
    detachedBannerBody: string;
    unconfiguredBannerBody: string;
    safelyEjectBtn: string;
    reattachSyncBtn: string;
    syncNowBtn: string;
    verifyQuickBtn: string;
    verifyDeepBtn: string;
    downloadKeyBtn: string;
    refreshDrivesBtn: string;
    keyEscrowHint: string;
    keyDownloadedStatus: string;
    latestSnapshotHeading: string;
    noSnapshotYet: string;
    snapshotIdLabel: string;
    snapshotTimeLabel: string;
    postgresLsnLabel: string;
    archivePacksLabel: string;
    statePacksLabel: string;
    trackedFilesLabel: string;
    mountPathLabel: string;
    capacityLabel: string;
    modeLegend: string;
    modeContinualTitle: string;
    modeContinualDesc: string;
    modeOccasionalTitle: string;
    modeOccasionalDesc: string;
    modeDisabledTitle: string;
    modeDisabledDesc: string;
    intervalMinutesLabel: string;
    saveModeBtn: string;
    selectDriveLabel: string;
    noCandidateDrives: string;
    protectedDisksNote: string;
    filesystemLabel: string;
    fsNtfsOption: string;
    fsExt4Option: string;
    adoptWithoutFormatLabel: string;
    openFormatDialogBtn: string;
    adoptDriveBtn: string;
    dialogTitle: string;
    dialogWarningBody: (driveLabel: string, fs: string) => string;
    dialogConfirmInputLabel: string;
    dialogConfirmError: string;
    cancelBtn: string;
    confirmFormatSubmitBtn: string;
    copyBtn: string;
    copiedStatus: string;
    fieldStep1: string;
    fieldStep2: string;
    fieldStep3: string;
}

export const USB_COPY: Record<Locale, UsbUiStrings> = {
    en: {
        pageTitle: 'Continual & Occasional USB NVMe Backups',
        pageSubtitle:
            'Manage zero-downtime incremental backups, 1-click safe field USB eject, automatic reconnect catch-up, and off-site encryption keys directly from the browser.',
        adminRequired: 'Administrator privileges are required to manage host USB backup drives and recovery keys.',
        loadingProgressLabel: 'Loading USB backup drive and snapshot status',
        activeJobProgressLabel: 'USB backup operation in progress',
        agentInactiveWarning:
            'The host USB backup watcher is not yet active on this server. Run `sudo bash oscar.sh usb-backup install-agent` (Ubuntu) or `.\\oscar.bat usb-backup install-agent` (Windows) once, or restart OSCAR via `oscar.sh restart`.',
        statusSectionTitle: 'Live Drive & Snapshot Status',
        actionsSectionTitle: 'Field Visit & Verification Actions',
        modeSectionTitle: 'Backup Mode & Sync Schedule',
        setupSectionTitle: 'Initialize or Switch External USB NVMe SSD',
        fieldGuideTitle: 'Visiting Data Admin Offload Workflow',
        stateBadges: {
            ATTACHED: 'ATTACHED & ONLINE',
            SAFE_TO_UNPLUG: 'SAFE TO UNPLUG NOW',
            DETACHED: 'UNPLUGGED (RECORDING INTERNALLY)',
            UNCONFIGURED: 'NOT CONFIGURED',
        },
        safeToUnplugBannerTitle: 'SAFE TO UNPLUG: USB NVMe SSD Flushed & Unmounted',
        safeToUnplugBannerBody:
            'Final delta changes have been synced and flushed. Unplug the USB NVMe SSD from the OSCAR server, plug it into your laptop to run COPY-TO-ANOTHER-DRIVE.bat (Windows) or ./copy-to-another-drive.sh (macOS/Linux), then plug it back into OSCAR when finished.',
        detachedBannerTitle: 'USB Backup Drive Unplugged — Portal Recording Normally',
        detachedBannerBody:
            'OSCAR remains 100% online on internal NVMe storage. In Continual mode, plugging the USB NVMe SSD back into the USB 3.x port automatically pulls in all radiation telemetry, Daily-File CSVs, video frames, OCR crops, and database changes recorded while unplugged.',
        unconfiguredBannerBody:
            'Plug an external USB 3.x NVMe SSD into the OSCAR server and initialize it below to enable zero-downtime continual or occasional backups.',
        safelyEjectBtn: 'Safely Eject USB Drive',
        reattachSyncBtn: 'Re-Attach & Sync Catch-Up',
        syncNowBtn: 'Sync Incremental Snapshot Now',
        verifyQuickBtn: 'Verify Backup (Quick)',
        verifyDeepBtn: 'Deep-Verify All Packs',
        downloadKeyBtn: 'Download Off-Site Recovery Key (backup-key.txt)',
        refreshDrivesBtn: 'Rescan USB Ports',
        keyEscrowHint:
            'Store oscar-backup-key.txt in off-site escrow (password manager or separate vault) — never solely on the USB carrier.',
        keyDownloadedStatus: 'Downloaded oscar-backup-key.txt. Save it in secure off-site escrow.',
        latestSnapshotHeading: 'Latest Verified Recovery Point',
        noSnapshotYet: 'No verified snapshot recorded yet.',
        snapshotIdLabel: 'Snapshot ID',
        snapshotTimeLabel: 'Captured (UTC)',
        postgresLsnLabel: 'PostgreSQL WAL LSN',
        archivePacksLabel: 'Sealed Parquet Daily Packs',
        statePacksLabel: 'Media / CSV Delta Packs',
        trackedFilesLabel: 'Tracked Immutable Files',
        mountPathLabel: 'Host Carrier Path',
        capacityLabel: 'USB Carrier Capacity',
        modeLegend: 'Choose Operational Backup Mode',
        modeContinualTitle: 'Continual Background Sync (Recommended)',
        modeContinualDesc:
            'Syncs new data automatically on an idle-I/O timer with 0.0 s portal downtime and automatically catches up whenever the USB NVMe SSD is plugged back in.',
        modeOccasionalTitle: 'Occasional / On-Demand Visit Sync',
        modeOccasionalDesc:
            'Disables the background timer; syncs delta packs whenever an administrator clicks "Sync Incremental Snapshot Now" or "Re-Attach & Sync Catch-Up".',
        modeDisabledTitle: 'Disabled (Pause USB Backups)',
        modeDisabledDesc:
            'Pauses background timers while preserving all existing snapshots and packs already written on the USB drive.',
        intervalMinutesLabel: 'Continual Sync Interval (minutes)',
        saveModeBtn: 'Save Mode & Schedule',
        selectDriveLabel: 'Detected External USB Drives',
        noCandidateDrives:
            'No external USB drives detected. Plug a USB 3.x NVMe SSD into the server and click "Rescan USB Ports".',
        protectedDisksNote:
            'OS boot volumes and active OSCAR database/archive disks are hardware-excluded and can never be formatted.',
        filesystemLabel: 'Carrier Filesystem',
        fsNtfsOption: 'NTFS — Readable on Windows, macOS & Linux laptops (Recommended)',
        fsExt4Option: 'ext4 — Native Linux server carrier',
        adoptWithoutFormatLabel: 'Use existing NTFS/ext4 partition without erasing (--no-format)',
        openFormatDialogBtn: 'Format & Initialize Selected USB Drive...',
        adoptDriveBtn: 'Initialize Drive Without Formatting',
        dialogTitle: 'Confirm Erasing & Formatting External USB Drive',
        dialogWarningBody: (driveLabel: string, fs: string) =>
            `This will permanently erase all existing partitions and files on ${driveLabel}, format it as ${fs.toUpperCase()} (label OSCAR_BACKUP), and run the initial zero-downtime OSCAR backup snapshot.`,
        dialogConfirmInputLabel: 'Type FORMAT in capital letters to confirm',
        dialogConfirmError: 'Enter the exact word FORMAT in uppercase to confirm erasing the selected USB drive.',
        cancelBtn: 'Cancel',
        confirmFormatSubmitBtn: 'Erase & Initialize USB Drive',
        copyBtn: 'Copy',
        copiedStatus: 'Copied',
        fieldStep1: '1. Click "Safely Eject USB Drive" above and wait for the green SAFE TO UNPLUG banner.',
        fieldStep2:
            '2. Unplug the USB NVMe SSD, connect it to your laptop, and run COPY-TO-ANOTHER-DRIVE.bat (Windows) or ./copy-to-another-drive.sh (macOS/Linux) to copy only new daily packs.',
        fieldStep3:
            '3. Plug the USB NVMe SSD back into the OSCAR USB 3.x port; OSCAR automatically pulls in everything recorded while the drive was away.',
    },
    es: {
        pageTitle: 'Copias de Seguridad USB NVMe Continuas y Ocasionales',
        pageSubtitle:
            'Administre copias incrementales sin tiempo de inactividad, expulsión segura con 1 clic, sincronización automática al reconectar y claves de recuperación desde el navegador.',
        adminRequired: 'Se requieren privilegios de Administrador para gestionar unidades USB de respaldo.',
        loadingProgressLabel: 'Cargando estado de la unidad USB y puntos de recuperación',
        activeJobProgressLabel: 'Operación de respaldo USB en curso',
        agentInactiveWarning:
            'El agente anfitrión de respaldo USB aún no está activo. Ejecute `sudo bash oscar.sh usb-backup install-agent` o reinicie OSCAR.',
        statusSectionTitle: 'Estado en Vivo de la Unidad y Copia',
        actionsSectionTitle: 'Acciones de Campo y Verificación',
        modeSectionTitle: 'Modo de Respaldo y Frecuencia',
        setupSectionTitle: 'Inicializar o Cambiar Unidad USB NVMe Externa',
        fieldGuideTitle: 'Flujo de Trabajo para Visita de Campo',
        stateBadges: {
            ATTACHED: 'CONECTADA Y EN LÍNEA',
            SAFE_TO_UNPLUG: 'SEGURO PARA DESCONECTAR',
            DETACHED: 'DESCONECTADA (GRABANDO INTERNO)',
            UNCONFIGURED: 'SIN CONFIGURAR',
        },
        safeToUnplugBannerTitle: 'SEGURO PARA DESCONECTAR: Unidad USB NVMe Desmontada',
        safeToUnplugBannerBody:
            'Los cambios finales se sincronizaron correctamente. Desconecte el SSD USB NVMe, cópielo en su portátil y vuelva a conectarlo al servidor OSCAR al terminar.',
        detachedBannerTitle: 'Unidad USB Desconectada — El Portal Sigue Grabando Normalmente',
        detachedBannerBody:
            'OSCAR permanece 100% en línea en el almacenamiento interno y sincronizará automáticamente los datos nuevos al reconectar la unidad USB.',
        unconfiguredBannerBody:
            'Conecte un SSD USB 3.x NVMe externo e inicialícelo abajo para habilitar respaldos incrementales.',
        safelyEjectBtn: 'Expulsar Unidad USB con Seguridad',
        reattachSyncBtn: 'Reconectar y Sincronizar',
        syncNowBtn: 'Sincronizar Ahora',
        verifyQuickBtn: 'Verificar Copia (Rápida)',
        verifyDeepBtn: 'Verificación Profunda SHA-256',
        downloadKeyBtn: 'Descargar Clave de Recuperación (backup-key.txt)',
        refreshDrivesBtn: 'Reescanear Puertos USB',
        keyEscrowHint:
            'Guarde oscar-backup-key.txt fuera del sitio en una bóveda segura, nunca únicamente en la unidad USB.',
        keyDownloadedStatus: 'Se descargó oscar-backup-key.txt correctamente.',
        latestSnapshotHeading: 'Último Punto de Recuperación Verificado',
        noSnapshotYet: 'Aún no hay puntos de recuperación verificados.',
        snapshotIdLabel: 'ID de Instantánea',
        snapshotTimeLabel: 'Fecha (UTC)',
        postgresLsnLabel: 'LSN WAL de PostgreSQL',
        archivePacksLabel: 'Paquetes Diarios Parquet',
        statePacksLabel: 'Paquetes Multimedia / CSV',
        trackedFilesLabel: 'Archivos Inmutables Rastreados',
        mountPathLabel: 'Ruta de Montaje',
        capacityLabel: 'Capacidad de Unidad USB',
        modeLegend: 'Seleccionar Modo de Respaldo',
        modeContinualTitle: 'Sincronización Continua Automática (Recomendado)',
        modeContinualDesc:
            'Sincroniza en segundo plano con 0 s de inactividad y recupera datos automáticamente al reconectar el USB.',
        modeOccasionalTitle: 'Sincronización Ocasional / Bajo Demanda',
        modeOccasionalDesc:
            'Desactiva el temporizador automático; sincroniza cuando el administrador pulsa "Sincronizar Ahora".',
        modeDisabledTitle: 'Desactivado (Pausar Respaldos USB)',
        modeDisabledDesc: 'Pausa las tareas automáticas conservando los respaldos existentes en la unidad USB.',
        intervalMinutesLabel: 'Intervalo Continuo (minutos)',
        saveModeBtn: 'Guardar Modo y Horario',
        selectDriveLabel: 'Unidades USB Externas Detectadas',
        noCandidateDrives: 'No se detectaron unidades USB externas. Conecte un SSD USB NVMe y pulse Reescanear.',
        protectedDisksNote: 'Los discos del sistema operativo y de OSCAR activo están bloqueados contra formateo.',
        filesystemLabel: 'Sistema de Archivos',
        fsNtfsOption: 'NTFS — Compatible con portátiles Windows, macOS y Linux (Recomendado)',
        fsExt4Option: 'ext4 — Nativo de Linux',
        adoptWithoutFormatLabel: 'Usar partición NTFS/ext4 existente sin borrar (--no-format)',
        openFormatDialogBtn: 'Formatear e Inicializar Unidad USB...',
        adoptDriveBtn: 'Inicializar sin Formatear',
        dialogTitle: 'Confirmar Borrado y Formateo de Unidad USB',
        dialogWarningBody: (driveLabel: string, fs: string) =>
            `Esto borrará permanentemente todos los datos en ${driveLabel}, la formateará como ${fs.toUpperCase()} (OSCAR_BACKUP) y ejecutará la copia inicial sin interrupción.`,
        dialogConfirmInputLabel: 'Escriba FORMAT en mayúsculas para confirmar',
        dialogConfirmError: 'Escriba exactamente FORMAT en mayúsculas para confirmar.',
        cancelBtn: 'Cancelar',
        confirmFormatSubmitBtn: 'Borrar e Inicializar Unidad USB',
        copyBtn: 'Copiar',
        copiedStatus: 'Copiado',
        fieldStep1: '1. Pulse "Expulsar Unidad USB con Seguridad" y espere el aviso verde SEGURO PARA DESCONECTAR.',
        fieldStep2: '2. Conecte el SSD USB a su portátil y ejecute COPY-TO-ANOTHER-DRIVE.bat o ./copy-to-another-drive.sh.',
        fieldStep3: '3. Reconecte el SSD USB al puerto USB 3.x de OSCAR para sincronizar los datos grabados en su ausencia.',
    },
    fr: {
        pageTitle: 'Sauvegardes USB NVMe Continues et Occasionnelles',
        pageSubtitle:
            'Gérez les sauvegardes incrémentielles sans interruption, l’éjection USB sécurisée en 1 clic, le rattrapage automatique à la reconnexion et la clé hors site depuis le navigateur.',
        adminRequired: 'Les droits Administrateur sont requis pour gérer les disques de sauvegarde USB.',
        loadingProgressLabel: 'Chargement de l’état du disque USB et des instantanés',
        activeJobProgressLabel: 'Opération de sauvegarde USB en cours',
        agentInactiveWarning:
            'L’agent hôte de sauvegarde USB n’est pas encore actif. Exécutez `sudo bash oscar.sh usb-backup install-agent` ou redémarrez OSCAR.',
        statusSectionTitle: 'État en Direct du Disque et des Sauvegardes',
        actionsSectionTitle: 'Actions Terrain et Vérification',
        modeSectionTitle: 'Mode de Sauvegarde et Planification',
        setupSectionTitle: 'Initialiser ou Changer de SSD USB NVMe Externe',
        fieldGuideTitle: 'Procédure de Collecte sur Site',
        stateBadges: {
            ATTACHED: 'CONNECTÉ ET EN LIGNE',
            SAFE_TO_UNPLUG: 'PRÊT À DÉBRANCHER',
            DETACHED: 'DÉBRANCHÉ (ENREGISTREMENT INTERNE)',
            UNCONFIGURED: 'NON CONFIGURÉ',
        },
        safeToUnplugBannerTitle: 'PRÊT À DÉBRANCHER : SSD USB NVMe Synchronisé et Démonté',
        safeToUnplugBannerBody:
            'Le dernier delta a été écrit et le disque est démonté proprement. Débranchez le SSD USB NVMe, copiez-le sur votre ordinateur portable, puis rebranchez-le sur OSCAR.',
        detachedBannerTitle: 'Disque USB Débranché — Enregistrement Interne Actif',
        detachedBannerBody:
            'OSCAR reste 100 % en ligne sur son stockage NVMe interne et synchronisera automatiquement les nouvelles données dès le rebranchement du SSD USB.',
        unconfiguredBannerBody:
            'Branchez un SSD USB 3.x NVMe externe et initialisez-le ci-dessous pour activer les sauvegardes sans coupure.',
        safelyEjectBtn: 'Éjecter le Disque USB en Sécurité',
        reattachSyncBtn: 'Rattacher et Synchroniser',
        syncNowBtn: 'Synchroniser Maintenant',
        verifyQuickBtn: 'Vérifier la Sauvegarde (Rapide)',
        verifyDeepBtn: 'Vérification Complète SHA-256',
        downloadKeyBtn: 'Télécharger la Clé Hors Site (backup-key.txt)',
        refreshDrivesBtn: 'Actualiser les Ports USB',
        keyEscrowHint:
            'Conservez oscar-backup-key.txt dans un coffre-fort hors site — jamais uniquement sur le support USB.',
        keyDownloadedStatus: 'Fichier oscar-backup-key.txt téléchargé.',
        latestSnapshotHeading: 'Dernier Point de Restauration Vérifié',
        noSnapshotYet: 'Aucun instantané vérifié pour le moment.',
        snapshotIdLabel: 'ID d’Instantané',
        snapshotTimeLabel: 'Date (UTC)',
        postgresLsnLabel: 'LSN WAL PostgreSQL',
        archivePacksLabel: 'Archives Parquet Scellées',
        statePacksLabel: 'Packs Médias / CSV',
        trackedFilesLabel: 'Fichiers Immuables Suivis',
        mountPathLabel: 'Point de Montage Hôte',
        capacityLabel: 'Capacité du Support USB',
        modeLegend: 'Choisir le Mode de Sauvegarde',
        modeContinualTitle: 'Synchronisation Continue en Arrière-Plan (Recommandé)',
        modeContinualDesc:
            'Synchronise périodiquement sans interruption (0 s) et rattrape automatiquement les données au rebranchement USB.',
        modeOccasionalTitle: 'Synchronisation Occasionnelle / À la Demande',
        modeOccasionalDesc:
            'Désactive le minuteur automatique ; synchronise lors d’un clic sur « Synchroniser Maintenant ».',
        modeDisabledTitle: 'Désactivé (Suspendre les Sauvegardes USB)',
        modeDisabledDesc: 'Suspend la planification tout en conservant les sauvegardes existantes sur le disque USB.',
        intervalMinutesLabel: 'Intervalle Continu (minutes)',
        saveModeBtn: 'Enregistrer le Mode',
        selectDriveLabel: 'Disques USB Externes Détectés',
        noCandidateDrives: 'Aucun disque USB externe détecté. Branchez un SSD USB NVMe puis cliquez sur Actualiser.',
        protectedDisksNote: 'Les disques système et les volumes actifs d’OSCAR sont protégés contre tout formatage.',
        filesystemLabel: 'Système de Fichiers',
        fsNtfsOption: 'NTFS — Lisible sous Windows, macOS et Linux (Recommandé)',
        fsExt4Option: 'ext4 — Natif Linux',
        adoptWithoutFormatLabel: 'Utiliser la partition NTFS/ext4 existante sans formater (--no-format)',
        openFormatDialogBtn: 'Formater et Initialiser le Disque USB...',
        adoptDriveBtn: 'Initialiser sans Formater',
        dialogTitle: 'Confirmer le Formatage du Disque USB Externe',
        dialogWarningBody: (driveLabel: string, fs: string) =>
            `Cette action effacera définitivement toutes les données sur ${driveLabel}, formatera le support en ${fs.toUpperCase()} (OSCAR_BACKUP) et lancera la sauvegarde initiale.`,
        dialogConfirmInputLabel: 'Tapez FORMAT en majuscules pour confirmer',
        dialogConfirmError: 'Veuillez saisir exactement FORMAT en majuscules pour confirmer.',
        cancelBtn: 'Annuler',
        confirmFormatSubmitBtn: 'Effacer et Initialiser le Disque USB',
        copyBtn: 'Copier',
        copiedStatus: 'Copié',
        fieldStep1: '1. Cliquez sur « Éjecter le Disque USB en Sécurité » et attendez la bannière verte.',
        fieldStep2: '2. Branchez le SSD sur votre portable et lancez COPY-TO-ANOTHER-DRIVE.bat ou ./copy-to-another-drive.sh.',
        fieldStep3: '3. Rebranchez le SSD sur le port USB 3.x d’OSCAR pour rattraper automatiquement les données.',
    },
    el: {
        pageTitle: 'Συνεχή και Περιστασιακά Αντίγραφα Ασφαλείας USB NVMe',
        pageSubtitle:
            'Διαχειριστείτε αυξητικά αντίγραφα ασφαλείας μηδενικής διακοπής, ασφαλή εξαγωγή USB με 1 κλικ, αυτόματο συγχρονισμό επανασύνδεσης και κλειδιά ανάκτησης από τον περιηγητή.',
        adminRequired: 'Απαιτούνται δικαιώματα Διαχειριστή για τη διαχείριση των δίσκων αντιγράφων ασφαλείας USB.',
        loadingProgressLabel: 'Φόρτωση κατάστασης δίσκου USB και αντιγράφων ασφαλείας',
        activeJobProgressLabel: 'Εργασία αντιγράφου ασφαλείας USB σε εξέλιξη',
        agentInactiveWarning:
            'Ο υπηρεσιακός παράγοντας USB δεν είναι ενεργός ακόμη. Εκτελέστε `sudo bash oscar.sh usb-backup install-agent` ή επανεκκινήστε το OSCAR.',
        statusSectionTitle: 'Ζωντανή Κατάσταση Δίσκου & Στιγμιοτύπου',
        actionsSectionTitle: 'Ενέργειες Πεδίου & Επαλήθευσης',
        modeSectionTitle: 'Λειτουργία Αντιγράφων & Πρόγραμμα',
        setupSectionTitle: 'Αρχικοποίηση ή Αλλαγή Εξωτερικού USB NVMe SSD',
        fieldGuideTitle: 'Διαδικασία Μεταφοράς Δεδομένων Πεδίου',
        stateBadges: {
            ATTACHED: 'ΣΥΝΔΕΔΕΜΕΝΟΣ & ΕΝΕΡΓΟΣ',
            SAFE_TO_UNPLUG: 'ΑΣΦΑΛΗΣ ΑΠΟΣΥΝΔΕΣΗ ΤΩΡΑ',
            DETACHED: 'ΑΠΟΣΥΝΔΕΔΕΜΕΝΟΣ (ΕΣΩΤΕΡΙΚΗ ΚΑΤΑΓΡΑΦΗ)',
            UNCONFIGURED: 'ΜΗ ΡΥΘΜΙΣΜΕΝΟΣ',
        },
        safeToUnplugBannerTitle: 'ΑΣΦΑΛΗΣ ΑΠΟΣΥΝΔΕΣΗ: Ο Δίσκος USB NVMe Αποπροσαρτήθηκε',
        safeToUnplugBannerBody:
            'Τα τελευταία δεδομένα συγχρονίστηκαν με ασφάλεια. Αποσυνδέστε τον δίσκο USB NVMe, αντιγράψτε τον στον φορητό υπολογιστή σας και επανασυνδέστε τον στο OSCAR όταν ολοκληρώσετε.',
        detachedBannerTitle: 'Ο Δίσκος USB είναι Αποσυνδεδεμένος — Κανονική Εσωτερική Καταγραφή',
        detachedBannerBody:
            'Το OSCAR παραμένει 100% ενεργό στον εσωτερικό δίσκο NVMe και θα συγχρονίσει αυτόματα όλα τα νέα δεδομένα μόλις επανασυνδεθεί ο δίσκος USB.',
        unconfiguredBannerBody:
            'Συνδέστε έναν εξωτερικό δίσκο USB 3.x NVMe SSD και αρχικοποιήστε τον παρακάτω.',
        safelyEjectBtn: 'Ασφαλής Εξαγωγή Δίσκου USB',
        reattachSyncBtn: 'Επανασύνδεση & Συγχρονισμός',
        syncNowBtn: 'Συγχρονισμός Τώρα',
        verifyQuickBtn: 'Επαλήθευση (Γρήγορη)',
        verifyDeepBtn: 'Πλήρης Επαλήθευση SHA-256',
        downloadKeyBtn: 'Λήψη Κλειδιού Ανάκτησης (backup-key.txt)',
        refreshDrivesBtn: 'Νέα Σάρωση Θυρών USB',
        keyEscrowHint:
            'Φυλάξτε το oscar-backup-key.txt σε ασφαλή τοποθεσία εκτός σταθμού — ποτέ αποκλειστικά πάνω στον δίσκο USB.',
        keyDownloadedStatus: 'Το αρχείο oscar-backup-key.txt λήφθηκε επιτυχώς.',
        latestSnapshotHeading: 'Τελευταίο Επαληθευμένο Σημείο Ανάκτησης',
        noSnapshotYet: 'Δεν υπάρχει ακόμη επαληθευμένο στιγμιότυπο.',
        snapshotIdLabel: 'Αναγνωριστικό Στιγμιοτύπου',
        snapshotTimeLabel: 'Ώρα Λήψης (UTC)',
        postgresLsnLabel: 'PostgreSQL WAL LSN',
        archivePacksLabel: 'Ημερήσια Πακέτα Parquet',
        statePacksLabel: 'Πακέτα Πολυμέσων / CSV',
        trackedFilesLabel: 'Καταγεγραμμένα Αρχεία',
        mountPathLabel: 'Διαδρομή Προσάρτησης',
        capacityLabel: 'Χωρητικότητα Δίσκου USB',
        modeLegend: 'Επιλογή Λειτουργίας Αντιγράφων Ασφαλείας',
        modeContinualTitle: 'Συνεχής Αυτόματος Συγχρονισμός (Συνιστάται)',
        modeContinualDesc:
            'Συγχρονίζει περιοδικά στο παρασκήνιο με 0 s διακοπή και ενημερώνεται αυτόματα σε κάθε επανασύνδεση USB.',
        modeOccasionalTitle: 'Περιστασιακός / Κατ’ Απαίτηση Συγχρονισμός',
        modeOccasionalDesc:
            'Απενεργοποιεί τον αυτόματο χρονοδιακόπτη· συγχρονίζει όταν επιλέξετε «Συγχρονισμός Τώρα».',
        modeDisabledTitle: 'Απενεργοποιημένο (Παύση Αντιγράφων USB)',
        modeDisabledDesc: 'θέτει σε παύση τον προγραμματισμό διατηρώντας τα υπάρχοντα αρχεία στον δίσκο USB.',
        intervalMinutesLabel: 'Διάστημα Συνεχούς Συγχρονισμού (λεπτά)',
        saveModeBtn: 'Αποθήκευση Λειτουργίας',
        selectDriveLabel: 'Ανιχνευμένοι Εξωτερικοί Δίσκοι USB',
        noCandidateDrives: 'Δεν βρέθηκαν εξωτερικοί δίσκοι USB. Συνδέστε έναν δίσκο USB NVMe και πατήστε Νέα Σάρωση.',
        protectedDisksNote: 'Οι δίσκοι του λειτουργικού συστήματος και του ενεργού OSCAR προστατεύονται αυτόματα.',
        filesystemLabel: 'Σύστημα Αρχείων',
        fsNtfsOption: 'NTFS — Συμβατό με Windows, macOS & Linux (Συνιστάται)',
        fsExt4Option: 'ext4 — Εγγενές σύστημα αρχείων Linux',
        adoptWithoutFormatLabel: 'Χρήση υπάρχουσας κατάτμησης NTFS/ext4 χωρίς διαμόρφωση (--no-format)',
        openFormatDialogBtn: 'Διαμόρφωση & Αρχικοποίηση Δίσκου USB...',
        adoptDriveBtn: 'Αρχικοποίηση χωρίς Διαμόρφωση',
        dialogTitle: 'Επιβεβαίωση Διαγραφής & Διαμόρφωσης Εξωτερικού Δίσκου USB',
        dialogWarningBody: (driveLabel: string, fs: string) =>
            `Αυτή η ενέργεια θα διαγράψει οριστικά όλα τα δεδομένα στον δίσκο ${driveLabel}, θα τον διαμορφώσει ως ${fs.toUpperCase()} (OSCAR_BACKUP) και θα εκτελέσει το αρχικό αντίγραφο ασφαλείας.`,
        dialogConfirmInputLabel: 'Πληκτρολογήστε FORMAT με κεφαλαία γράμματα για επιβεβαίωση',
        dialogConfirmError: 'Πληκτρολογήστε ακριβώς τη λέξη FORMAT με κεφαλαία γράμματα.',
        cancelBtn: 'Ακύρωση',
        confirmFormatSubmitBtn: 'Διαγραφή & Αρχικοποίηση Δίσκου USB',
        copyBtn: 'Αντιγραφή',
        copiedStatus: 'Αντιγράφηκε',
        fieldStep1: '1. Πατήστε «Ασφαλής Εξαγωγή Δίσκου USB» και περιμένετε την πράσινη ένδειξη ΑΣΦΑΛΗΣ ΑΠΟΣΥΝΔΕΣΗ.',
        fieldStep2: '2. Συνδέστε τον δίσκο στον φορητό σας και εκτελέστε COPY-TO-ANOTHER-DRIVE.bat ή ./copy-to-another-drive.sh.',
        fieldStep3: '3. Επανασυνδέστε τον δίσκο στη θύρα USB 3.x του OSCAR για αυτόματο συγχρονισμό.',
    },
};