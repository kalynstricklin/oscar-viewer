import { Locale } from '@/app/contexts/LanguageContext';
import { ExtensionDomain } from '@/lib/data/oscar/RuntimeExtensionsApi';

export interface ExtUiCopy {
    pageTitle: string;
    pageSubtitle: string;
    adminRequired: string;
    upgradeSafeNote: string;
    tablistLabel: string;
    refreshBtn: string;
    shippedDefaultBadge: string;
    customOverrideBadge: string;
    notLoadedBadge: string;
    resetToDefaultBtn: string;
    uploadBtn: string;
    uploadingLabel: string;
    cancelBtn: string;
    confirmResetTitle: string;
    confirmResetBody: string;
    confirmResetAction: string;
    tabs: Record<ExtensionDomain, string>;
}

export const EXT_COPY: Record<Locale, ExtUiCopy> = {
    en: {
        pageTitle: 'Pluggable Runtime Extensions & Regional Packs',
        pageSubtitle:
            'Ship ready-to-use built-in defaults out of the box while allowing air-gapped sites to hot-swap OCR models, offline .pmtiles regional basemaps, secondary spectroscopy libraries, enterprise CA certificates, disposition policy packs, and EML plugins.',
        adminRequired: 'Administrator privileges are required to manage runtime extensions and regional packs.',
        upgradeSafeNote:
            'Upgrade-Safe Guarantee: All uploaded packs and certificates are stored in persistent state volumes (/var/lib/oscar/extensions/ including /var/lib/oscar/extensions/maps-storage/) and are never overwritten during OSCAR version upgrades. Resetting any tab immediately restores OSCAR\'s shipped built-in default.',
        tablistLabel: 'Runtime extension categories',
        refreshBtn: 'Refresh Status',
        shippedDefaultBadge: 'SHIPPED DEFAULT ACTIVE',
        customOverrideBadge: 'CUSTOM OVERRIDE (UPGRADE-SAFE)',
        notLoadedBadge: 'OPTIONAL (NOT LOADED)',
        resetToDefaultBtn: 'Reset to Shipped Default',
        uploadBtn: 'Select Package to Upload',
        uploadingLabel: 'Uploading & validating extension package',
        cancelBtn: 'Cancel',
        confirmResetTitle: 'Restore Shipped Built-In Default?',
        confirmResetBody:
            'OSCAR will immediately revert this capability to its shipped built-in default with zero portal downtime.',
        confirmResetAction: 'Restore Default',
        tabs: {
            ocr: 'OCR Models & Engines',
            maps: 'Offline Maps (.pmtiles)',
            spectroscopy: 'Spectroscopy / Nuclide ID',
            'trusted-certs': 'Trusted CA Certificates',
            'policy-packs': 'Adjudication Policy Packs',
            eml: 'EML Alarm Assessment',
        },
    },
    es: {
        pageTitle: 'Extensiones de ejecución y paquetes regionales',
        pageSubtitle:
            'Incluye valores predeterminados listos para usar y permite actualizar modelos OCR, mapas sin conexión .pmtiles, bibliotecas de espectroscopia, certificados CA empresariales, políticas de adjudicación y complementos EML.',
        adminRequired: 'Se requieren privilegios de administrador para gestionar las extensiones del sistema.',
        upgradeSafeNote:
            'Garantía ante actualizaciones: Todos los paquetes cargados se conservan en volúmenes persistentes y nunca se sobrescriben al actualizar OSCAR. Restablecer cualquier pestaña restaura de inmediato el valor predeterminado integrado.',
        tablistLabel: 'Categorías de extensiones de ejecución',
        refreshBtn: 'Actualizar estado',
        shippedDefaultBadge: 'PREDETERMINADO INTEGRADO ACTIVO',
        customOverrideBadge: 'PERSONALIZADO ACTIVO (PERSISTENTE)',
        notLoadedBadge: 'OPCIONAL (NO CARGADO)',
        resetToDefaultBtn: 'Restaurar predeterminado integrado',
        uploadBtn: 'Seleccionar paquete para cargar',
        uploadingLabel: 'Cargando y validando paquete de extensión',
        cancelBtn: 'Cancelar',
        confirmResetTitle: '¿Restaurar el valor predeterminado integrado?',
        confirmResetBody:
            'OSCAR restaurará de inmediato esta función a su configuración predeterminada integrada sin tiempo de inactividad.',
        confirmResetAction: 'Restaurar predeterminado',
        tabs: {
            ocr: 'Modelos y motores OCR',
            maps: 'Mapas sin conexión (.pmtiles)',
            spectroscopy: 'Espectroscopia / Isótopos',
            'trusted-certs': 'Certificados CA de confianza',
            'policy-packs': 'Paquetes de códigos de adjudicación',
            eml: 'Evaluación de alarmas EML',
        },
    },
    fr: {
        pageTitle: 'Extensions d\'exécution et packs régionaux',
        pageSubtitle:
            'Fournit des solutions intégrées prêtes à l\'emploi tout en permettant le remplacement à chaud des modèles OCR, fonds de carte .pmtiles hors ligne, bibliothèques spectroscopiques, certificats CA, politiques d\'adjudication et modules EML.',
        adminRequired: 'Les privilèges administrateur sont requis pour gérer les extensions système.',
        upgradeSafeNote:
            'Protection lors des mises à niveau : Les extensions téléversées sont stockées dans les volumes persistants et ne sont jamais écrasées lors des mises à niveau d\'OSCAR. La réinitialisation rétablit immédiatement la configuration intégrée.',
        tablistLabel: 'Catégories d\'extensions d\'exécution',
        refreshBtn: 'Actualiser l\'état',
        shippedDefaultBadge: 'DÉFAUT INTÉGRÉ ACTIF',
        customOverrideBadge: 'PERSONNALISÉ ACTIF (PERSISTANT)',
        notLoadedBadge: 'OPTIONNEL (NON CHARGÉ)',
        resetToDefaultBtn: 'Rétablir le défaut intégré',
        uploadBtn: 'Choisir un paquet à téléverser',
        uploadingLabel: 'Téléversement et validation en cours',
        cancelBtn: 'Annuler',
        confirmResetTitle: 'Rétablir la solution intégrée par défaut ?',
        confirmResetBody:
            'OSCAR rétablira immédiatement la configuration par défaut intégrée sans aucune interruption du portail.',
        confirmResetAction: 'Rétablir le défaut',
        tabs: {
            ocr: 'Modèles et moteurs OCR',
            maps: 'Cartes hors ligne (.pmtiles)',
            spectroscopy: 'Spectroscopie / Nucléides',
            'trusted-certs': 'Certificats CA approuvés',
            'policy-packs': 'Packs de codes d\'adjudication',
            eml: 'Évaluation d\'alarme EML',
        },
    },
    el: {
        pageTitle: 'Επεκτάσεις εκτέλεσης και τοπικά πακέτα',
        pageSubtitle:
            'Περιλαμβάνει έτοιμες προεπιλογές εκκίνησης ενώ επιτρέπει την άμεση αντικατάσταση μοντέλων OCR, χαρτών .pmtiles εκτός σύνδεσης, βιβλιοθηκών φασματοσκοπίας, πιστοποιητικών CA, πακέτων κωδίκων κρίσης και προσθέτων EML.',
        adminRequired: 'Απαιτούνται δικαιώματα διαχειριστή για τη διαχείριση επεκτάσεων.',
        upgradeSafeNote:
            'Εγγύηση αναβάθμισης: Όλα τα μεταφορτωμένα πακέτα αποθηκεύονται σε μόνιμους τόμους και δεν αντικαθίστανται ποτέ κατά τις αναβαθμίσεις του OSCAR. Η επαναφορά αποκαθιστά αμέσως την ενσωματωμένη προεπιλογή.',
        tablistLabel: 'Κατηγορίες επεκτάσεων εκτέλεσης',
        refreshBtn: 'Ανανέωση κατάστασης',
        shippedDefaultBadge: 'ΕΝΣΩΜΑΤΩΜΕΝΗ ΠΡΟΕΠΙΛΟΓΗ ΕΝΕΡΓΗ',
        customOverrideBadge: 'ΠΡΟΣΑΡΜΟΣΜΕΝΟ ΕΝΕΡΓΟ (ΜΟΝΙΜΟ)',
        notLoadedBadge: 'ΠΡΟΑΙΡΕΤΙΚΟ (ΜΗ ΦΟΡΤΩΜΕΝΟ)',
        resetToDefaultBtn: 'Επαναφορά ενσωματωμένης προεπιλογής',
        uploadBtn: 'Επιλογή πακέτου για μεταφόρτωση',
        uploadingLabel: 'Μεταφόρτωση και επαλήθευση πακέτου',
        cancelBtn: 'Ακύρωση',
        confirmResetTitle: 'Επαναφορά ενσωματωμένης προεπιλογής;',
        confirmResetBody:
            'Το OSCAR θα επαναφέρει αμέσως αυτή τη λειτουργία στην ενσωματωμένη προεπιλογή χωρίς διακοπή λειτουργίας.',
        confirmResetAction: 'Επαναφορά προεπιλογής',
        tabs: {
            ocr: 'Μοντέλα & μηχανές OCR',
            maps: 'Χάρτες εκτός σύνδεσης (.pmtiles)',
            spectroscopy: 'Φασματοσκοπία / Ισότοπα',
            'trusted-certs': 'Έμπιστα πιστοποιητικά CA',
            'policy-packs': 'Πακέτα κωδίκων κρίσης',
            eml: 'Αξιολόγηση συναγερμών EML',
        },
    },
};
