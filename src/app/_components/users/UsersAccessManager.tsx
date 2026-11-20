"use client";

import * as React from 'react';
import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    Checkbox,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    FormControl,
    FormControlLabel,
    Grid,
    InputLabel,
    LinearProgress,
    MenuItem,
    Paper,
    Select,
    Stack,
    Switch,
    Tab,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    Tabs,
    TextField,
    Typography,
} from '@mui/material';
import KeyRoundedIcon from '@mui/icons-material/KeyRounded';
import PersonAddAlt1RoundedIcon from '@mui/icons-material/PersonAddAlt1Rounded';
import VpnKeyRoundedIcon from '@mui/icons-material/VpnKeyRounded';
import ShieldRoundedIcon from '@mui/icons-material/ShieldRounded';
import ContentCopyRoundedIcon from '@mui/icons-material/ContentCopyRounded';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import LockResetRoundedIcon from '@mui/icons-material/LockResetRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import GroupAddRoundedIcon from '@mui/icons-material/GroupAddRounded';
import QrCode2RoundedIcon from '@mui/icons-material/QrCode2Rounded';
import CloudRoundedIcon from '@mui/icons-material/CloudRounded';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import Link from 'next/link';
import { Locale, useLanguage } from '@/app/contexts/LanguageContext';
import { DataSourceContext } from '@/app/contexts/DataSourceContext';
import { getIntlLocale } from '@/app/utils/LocaleUtils';
import {
    adminCreateFederationToken,
    adminCreateUser,
    adminDeleteUser,
    adminIssueUserInvite,
    adminResetUserPassword,
    adminRevokeFederationToken,
    adminRevokeUserSessions,
    adminUpdateSecurityPolicy,
    adminUpdateUser,
    AdminOverviewResponse,
    AdminUserSummary,
    changeOwnPassword,
    deleteMyPasskey,
    EnrolledInviteCard,
    FederationTokenSummary,
    fetchAdminOverview,
    fetchCurrentSession,
    fetchMyPasskeys,
    isPasskeyRegistrationSupported,
    normalizeTrustedHttpsConsoleUrl,
    OscarRoleId,
    OscarSessionInfo,
    PasskeyItem,
    PasskeyListResponse,
    registerNewPasskey,
    renameMyPasskey,
    SecurityPolicySummary,
    syncClientUserDetails,
} from '@/lib/data/oscar/AuthSessionApi';
import {
    BulkEnrollDialog,
    OnboardingPackDialog,
    useBulkStrings,
} from '@/app/_components/users/OnboardingInviteDialogs';
import { USER_ACCESS_COPY } from '@/locales/user-access-manager';

function formatDateTime(epochMs: number, locale: Locale): string {
    if (!epochMs || epochMs <= 0) return '—';
    try {
        return new Intl.DateTimeFormat(getIntlLocale(locale), {
            dateStyle: 'medium',
            timeStyle: 'short',
        }).format(new Date(epochMs));
    } catch {
        return new Date(epochMs).toISOString();
    }
}

export default function UsersAccessManager() {
    const { language: locale } = useLanguage();
    const copy = USER_ACCESS_COPY[locale] || USER_ACCESS_COPY.en;
    const bulkCopy = useBulkStrings(locale);
    const dataSourceCtx = React.useContext(DataSourceContext);
    const scopedHref = dataSourceCtx?.scopedHref ?? ((p: string) => p);

    const [activeTab, setActiveTab] = React.useState(0);
    const [loading, setLoading] = React.useState(true);
    const [banner, setBanner] = React.useState<{ severity: 'success' | 'error' | 'info' | 'warning'; text: string } | null>(null);

    const [session, setSession] = React.useState<OscarSessionInfo | null>(null);
    const [passkeySupported, setPasskeySupported] = React.useState(false);
    const [passkeyData, setPasskeyData] = React.useState<PasskeyListResponse | null>(null);
    const [newPasskeyName, setNewPasskeyName] = React.useState('');
    const [registeringPasskey, setRegisteringPasskey] = React.useState(false);
    const [renameTarget, setRenameTarget] = React.useState<{ id: string; name: string } | null>(null);
    const [deletePasskeyTarget, setDeletePasskeyTarget] = React.useState<PasskeyItem | null>(null);

    // Self-service password state
    const [currentPassword, setCurrentPassword] = React.useState('');
    const [newPassword, setNewPassword] = React.useState('');
    const [confirmPassword, setConfirmPassword] = React.useState('');
    const [showPasswords, setShowPasswords] = React.useState(false);

    // Admin state
    const [overview, setOverview] = React.useState<AdminOverviewResponse | null>(null);
    const [oneTimeTempPassword, setOneTimeTempPassword] = React.useState<{
        username: string;
        password: string;
        card?: EnrolledInviteCard;
    } | null>(null);
    const [oneTimeFedToken, setOneTimeFedToken] = React.useState<{ label: string; token: string } | null>(null);
    const [bulkDialogOpen, setBulkDialogOpen] = React.useState(false);
    const [onboardingPackCards, setOnboardingPackCards] = React.useState<EnrolledInviteCard[]>([]);
    const [inviteBaseOrigin, setInviteBaseOrigin] = React.useState<string>(() =>
        typeof window !== 'undefined' ? window.location.origin : 'https://oscar.local',
    );

    // Create / Edit User Dialog
    const [userDialogOpen, setUserDialogOpen] = React.useState(false);
    const [editingUser, setEditingUser] = React.useState<AdminUserSummary | null>(null);
    const [formUsername, setFormUsername] = React.useState('');
    const [formDisplayName, setFormDisplayName] = React.useState('');
    const [formRole, setFormRole] = React.useState<OscarRoleId>('operator');
    const [formViewsText, setFormViewsText] = React.useState('');
    const [formAutoTempPw, setFormAutoTempPw] = React.useState(true);
    const [formExplicitPw, setFormExplicitPw] = React.useState('');
    const [formMustChangePw, setFormMustChangePw] = React.useState(true);
    const [deleteUserTarget, setDeleteUserTarget] = React.useState<AdminUserSummary | null>(null);

    // Federation token form
    const [fedLabel, setFedLabel] = React.useState('');
    const [fedRole, setFedRole] = React.useState<'viewer' | 'operator'>('viewer');
    const [fedExpiresDays, setFedExpiresDays] = React.useState<number>(0);
    const [revokeTokenTarget, setRevokeTokenTarget] = React.useState<FederationTokenSummary | null>(null);

    // Policy state
    const [policyDraft, setPolicyDraft] = React.useState<SecurityPolicySummary | null>(null);
    const [oidcSecretDraft, setOidcSecretDraft] = React.useState('[UNCHANGED]');
    const [tunnelSecretDraft, setTunnelSecretDraft] = React.useState('[UNCHANGED]');
    const [externalConsoleUrlError, setExternalConsoleUrlError] = React.useState<string | null>(null);

    const loadAll = React.useCallback(async () => {
        setLoading(true);
        try {
            const [sess, pkSupported, pkList] = await Promise.all([
                fetchCurrentSession(),
                isPasskeyRegistrationSupported(),
                fetchMyPasskeys().catch((): null => null),
            ]);
            setSession(sess);
            setPasskeySupported(pkSupported);
            if (pkList) setPasskeyData(pkList);

            if (sess?.isAdmin) {
                const adminData = await fetchAdminOverview();
                setOverview(adminData);
                setPolicyDraft(adminData.policy);
                setOidcSecretDraft(adminData.policy.oidcHasClientSecret ? '[UNCHANGED]' : '');
                setTunnelSecretDraft(adminData.policy.trustedTunnelHasSharedSecret ? '[UNCHANGED]' : '');
            }
        } catch (err: any) {
            setBanner({ severity: 'error', text: err?.message || 'Failed to load account settings.' });
        } finally {
            setLoading(false);
        }
    }, []);

    React.useEffect(() => {
        loadAll();
    }, [loadAll]);

    const copyText = async (text: string) => {
        try {
            await navigator.clipboard.writeText(text);
            setBanner({ severity: 'success', text: copy.copiedNotice });
        } catch {
            // Fallback selection handled visually
        }
    };

    const handleRegisterPasskey = async () => {
        setBanner(null);
        setRegisteringPasskey(true);
        try {
            const result = await registerNewPasskey(newPasskeyName);
            if (result.status === 'already_exists') {
                setBanner({ severity: 'info', text: copy.passkeyAlreadyExists });
            } else if (result.status === 'registered' && result.list) {
                setPasskeyData(result.list);
                setNewPasskeyName('');
                setBanner({ severity: 'success', text: copy.passkeyAddedSuccess });
                await dataSourceCtx?.refreshSession();
            }
        } catch (err: any) {
            setBanner({ severity: 'error', text: err?.message || 'Passkey registration failed.' });
        } finally {
            setRegisteringPasskey(false);
        }
    };

    const handleConfirmRenamePasskey = async () => {
        if (!renameTarget) return;
        try {
            const updated = await renameMyPasskey(renameTarget.id, renameTarget.name);
            setPasskeyData(updated);
            setRenameTarget(null);
        } catch (err: any) {
            setBanner({ severity: 'error', text: err?.message || 'Rename failed.' });
        }
    };

    const handleConfirmDeletePasskey = async () => {
        if (!deletePasskeyTarget) return;
        try {
            const updated = await deleteMyPasskey(deletePasskeyTarget.id);
            setPasskeyData(updated);
            setDeletePasskeyTarget(null);
            await dataSourceCtx?.refreshSession();
        } catch (err: any) {
            setBanner({ severity: 'error', text: err?.message || 'Delete failed.' });
        }
    };

    const handlePasswordSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setBanner(null);
        if (newPassword !== confirmPassword) {
            setBanner({ severity: 'error', text: copy.passwordMismatchError });
            return;
        }
        try {
            await changeOwnPassword(currentPassword, newPassword);
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
            setBanner({ severity: 'success', text: copy.passwordUpdatedSuccess });
        } catch (err: any) {
            setBanner({ severity: 'error', text: err?.message || 'Password update failed.' });
        }
    };

    const openCreateUserDialog = () => {
        setEditingUser(null);
        setFormUsername('');
        setFormDisplayName('');
        setFormRole('operator');
        setFormViewsText('');
        setFormAutoTempPw(true);
        setFormExplicitPw('');
        setFormMustChangePw(true);
        setUserDialogOpen(true);
    };

    const openEditUserDialog = (u: AdminUserSummary) => {
        setEditingUser(u);
        setFormUsername(u.username);
        setFormDisplayName(u.displayName);
        setFormRole(u.role);
        setFormViewsText((u.allowedViews || []).join(', '));
        setUserDialogOpen(true);
    };

    const handleSaveUser = async (e: React.FormEvent) => {
        e.preventDefault();
        setBanner(null);
        const parsedViews = formViewsText
            .split(/[,\s;]+/)
            .map((v) => v.trim().toLowerCase())
            .filter(Boolean);

        try {
            if (editingUser) {
                const res = await adminUpdateUser(editingUser.username, {
                    displayName: formDisplayName,
                    role: formRole,
                    allowedViews: formRole === 'admin' ? [] : parsedViews,
                });
                if (editingUser.username === session?.username && passkeyData?.rpIdSupported) {
                    void syncClientUserDetails(
                        passkeyData.rpId,
                        passkeyData.passkeyUserId,
                        res.user.username,
                        res.user.displayName,
                    );
                }
            } else {
                const res = await adminCreateUser({
                    username: formUsername.trim(),
                    displayName: formDisplayName.trim() || formUsername.trim(),
                    role: formRole,
                    allowedViews: formRole === 'admin' ? [] : parsedViews,
                    password: formAutoTempPw ? undefined : formExplicitPw,
                    mustChangePassword: formAutoTempPw ? true : formMustChangePw,
                });
                if (res.temporaryPassword) {
                    const card: EnrolledInviteCard | undefined = res.inviteToken
                        ? {
                            user: res.user,
                            createdNew: true,
                            temporaryPassword: res.temporaryPassword,
                            inviteToken: res.inviteToken,
                            inviteExpiresAt: res.inviteExpiresAt || 0,
                        }
                        : undefined;
                    setOneTimeTempPassword({
                        username: res.user.username,
                        password: res.temporaryPassword,
                        card,
                    });
                }
            }
            setUserDialogOpen(false);
            await loadAll();
            await dataSourceCtx?.refreshSession();
        } catch (err: any) {
            setBanner({ severity: 'error', text: err?.message || 'Could not save user.' });
        }
    };

    const handleToggleUserEnabled = async (u: AdminUserSummary) => {
        try {
            await adminUpdateUser(u.username, { enabled: !u.enabled });
            await loadAll();
        } catch (err: any) {
            setBanner({ severity: 'error', text: err?.message || 'Could not update user status.' });
        }
    };

    const handleResetPassword = async (u: AdminUserSummary) => {
        try {
            const res = await adminResetUserPassword(u.username, { mustChangePassword: true });
            if (res.temporaryPassword) {
                const card: EnrolledInviteCard | undefined = res.inviteToken
                    ? {
                        user: res.user,
                        createdNew: false,
                        temporaryPassword: res.temporaryPassword,
                        inviteToken: res.inviteToken,
                        inviteExpiresAt: res.inviteExpiresAt || 0,
                    }
                    : undefined;
                setOneTimeTempPassword({
                    username: u.username,
                    password: res.temporaryPassword,
                    card,
                });
            }
            await loadAll();
        } catch (err: any) {
            setBanner({ severity: 'error', text: err?.message || 'Password reset failed.' });
        }
    };

    const handleIssueQrInvite = async (u: AdminUserSummary) => {
        try {
            const res = await adminIssueUserInvite(u.username, 168);
            setOnboardingPackCards([
                {
                    user: res.user,
                    createdNew: false,
                    inviteToken: res.inviteToken,
                    inviteExpiresAt: res.inviteExpiresAt,
                },
            ]);
        } catch (err: any) {
            setBanner({ severity: 'error', text: err?.message || 'Could not issue QR invite.' });
        }
    };

    const handleRevokeSessions = async (u: AdminUserSummary) => {
        try {
            const res = await adminRevokeUserSessions(u.username);
            setBanner({ severity: 'success', text: `Signed out ${res.revokedSessions} session(s) for ${u.username}.` });
            await loadAll();
        } catch (err: any) {
            setBanner({ severity: 'error', text: err?.message || 'Could not revoke sessions.' });
        }
    };

    const handleConfirmDeleteUser = async () => {
        if (!deleteUserTarget) return;
        try {
            await adminDeleteUser(deleteUserTarget.username);
            setDeleteUserTarget(null);
            await loadAll();
        } catch (err: any) {
            setBanner({ severity: 'error', text: err?.message || 'Delete failed.' });
        }
    };

    const handleCreateFedToken = async (e: React.FormEvent) => {
        e.preventDefault();
        setBanner(null);
        try {
            const created = await adminCreateFederationToken({
                label: fedLabel,
                role: fedRole,
                expiresInDays: fedExpiresDays,
            });
            setOneTimeFedToken({ label: created.record.label, token: created.token });
            setFedLabel('');
            await loadAll();
        } catch (err: any) {
            setBanner({ severity: 'error', text: err?.message || 'Could not create federation token.' });
        }
    };

    const handleConfirmRevokeToken = async () => {
        if (!revokeTokenTarget) return;
        try {
            await adminRevokeFederationToken(revokeTokenTarget.id);
            setRevokeTokenTarget(null);
            await loadAll();
        } catch (err: any) {
            setBanner({ severity: 'error', text: err?.message || 'Could not revoke token.' });
        }
    };

    const handleSavePolicy = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!policyDraft) return;
        const rawConsoleUrl = (policyDraft.externalIdentityConsoleUrl ?? '').trim();
        if (rawConsoleUrl && !normalizeTrustedHttpsConsoleUrl(rawConsoleUrl)) {
            setExternalConsoleUrlError(copy.externalConsoleUrlError);
            setBanner({ severity: 'error', text: copy.externalConsoleUrlError });
            return;
        }
        setExternalConsoleUrlError(null);
        setBanner(null);
        try {
            const saved = await adminUpdateSecurityPolicy({
                ...policyDraft,
                externalIdentityConsoleUrl: rawConsoleUrl ? normalizeTrustedHttpsConsoleUrl(rawConsoleUrl) ?? '' : '',
                oidcClientSecret: oidcSecretDraft,
                trustedTunnelSharedSecret: tunnelSecretDraft,
            });
            setPolicyDraft(saved);
            setOidcSecretDraft(saved.oidcHasClientSecret ? '[UNCHANGED]' : '');
            setTunnelSecretDraft(saved.trustedTunnelHasSharedSecret ? '[UNCHANGED]' : '');
            setBanner({ severity: 'success', text: copy.policySavedSuccess });
            await dataSourceCtx?.refreshSession();
        } catch (err: any) {
            setBanner({ severity: 'error', text: err?.message || 'Could not save policy.' });
        }
    };

    const handleDownloadRecoveryChecklist = () => {
        const hostname = typeof window !== 'undefined' ? window.location.hostname : 'oscar.local';
        const lines = [
            '========================================================================',
            `OSCAR 3.11.0 — NON-IT INSTALL, BACKUP & HARDWARE REPLACEMENT CHECKLIST`,
            `Generated: ${new Date().toISOString()} | Node: ${hostname}`,
            '========================================================================',
            '',
            '1. KEEP THIS SEPARATE FROM THE SERVER:',
            '   - Copy secrets/backup-key.txt to an offline USB drive or supervisor safe.',
            '   - Keep at least two Administrator accounts (or one Passkey + one Password',
            '     saved in your facility safe) so a lost phone/YubiKey never locks you out.',
            '',
            '2. ROUTINE SINGLE-COMMAND BACKUP (INCLUDES ALL USERS, PASSKEYS & TUNNEL):',
            '   - Linux:   sudo bash oscar.sh backup && sudo bash oscar.sh backup-verify',
            '   - Windows: .\\oscar.bat backup   then   .\\oscar.bat backup-verify',
            '   What is inside the encrypted snapshot automatically:',
            '     * PostGIS database + immutable Parquet archive parity receipts',
            '     * All user accounts, roles, gate scopes, Passkeys & Federation Tokens',
            '     * TLS certificates (.env, secrets/, tls/)',
            '     * Octelium Zero Trust remote-access tunnel config & token (remote-access/)',
            '',
            '3. FULL HARDWARE REPLACEMENT (IF SERVER FAILS):',
            '   Step A: Extract oscar-3.11.0.zip on the replacement Ubuntu 24.04 or Windows 11 PC.',
            '   Step B: Attach your backup drive and place secrets/backup-key.txt in place.',
            '   Step C: Run:',
            '           Linux:   sudo bash oscar.sh restore --backup <BACKUP_ID> --confirm <BACKUP_ID>',
            '           Windows: .\\oscar.bat restore -BackupId <BACKUP_ID> -Confirm <BACKUP_ID>',
            '   Result: Every user account, Passkey, active session, lane configuration, historical',
            '           alarm, and Octelium public tunnel reconnects automatically.',
            '',
        ];
        const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `oscar-recovery-checklist-${hostname}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const isAdmin = Boolean(session?.isAdmin);
    const rpSupported = passkeyData ? passkeyData.rpIdSupported : Boolean(session?.rpIdSupported);
    const validExternalConsoleUrl = normalizeTrustedHttpsConsoleUrl(
        policyDraft?.externalIdentityConsoleUrl ?? overview?.policy?.externalIdentityConsoleUrl,
    );

    return (
        <Stack spacing={2.5} sx={{ maxWidth: 1360, mx: 'auto', width: '100%' }}>
            <Box>
                <Typography variant="h4" fontWeight={700} gutterBottom>
                    {copy.pageTitle}
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    {copy.pageSubtitle}
                </Typography>
            </Box>

            {loading && <LinearProgress />}

            {banner && (
                <Alert severity={banner.severity} onClose={() => setBanner(null)}>
                    {banner.text}
                </Alert>
            )}

            <Paper variant="outlined" sx={{ borderRadius: 2 }}>
                <Tabs
                    value={activeTab}
                    onChange={(_e, next) => setActiveTab(next)}
                    variant="scrollable"
                    scrollButtons="auto"
                    sx={{ borderBottom: 1, borderColor: 'divider', px: 1 }}
                >
                    <Tab icon={<KeyRoundedIcon fontSize="small" />} iconPosition="start" label={copy.tabs.myAccount} />
                    {isAdmin && (
                        <Tab icon={<PersonAddAlt1RoundedIcon fontSize="small" />} iconPosition="start" label={copy.tabs.users} />
                    )}
                    {isAdmin && (
                        <Tab icon={<VpnKeyRoundedIcon fontSize="small" />} iconPosition="start" label={copy.tabs.federation} />
                    )}
                    {isAdmin && (
                        <Tab icon={<ShieldRoundedIcon fontSize="small" />} iconPosition="start" label={copy.tabs.policy} />
                    )}
                    {isAdmin && (
                        <Tab icon={<DownloadRoundedIcon fontSize="small" />} iconPosition="start" label={copy.tabs.recovery} />
                    )}
                </Tabs>

                <Box sx={{ p: { xs: 2, md: 3 } }}>
                    {/* ========================================================= */}
                    {/* TAB 0: MY ACCOUNT, PASSKEYS & PASSWORD                    */}
                    {/* ========================================================= */}
                    {activeTab === 0 && (
                        <Stack spacing={3}>
                            {session && (
                                <Card variant="outlined">
                                    <CardContent>
                                        <Typography variant="h6" gutterBottom>
                                            {copy.accountSummaryTitle}
                                        </Typography>
                                        <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap alignItems="center">
                                            <Chip label={`${session.displayName} (@${session.username})`} color="primary" />
                                            <Chip
                                                label={copy.roles[session.primaryRole]?.label || session.primaryRole}
                                                variant="outlined"
                                            />
                                            <Chip
                                                color="success"
                                                variant="outlined"
                                                label={
                                                    session.idleTimeoutSeconds === 0 && session.absoluteTimeoutSeconds === 0
                                                        ? copy.staySignedInBadge
                                                        : copy.timedSessionBadge(
                                                            Math.round(session.idleTimeoutSeconds / 60),
                                                            Math.round(session.absoluteTimeoutSeconds / 3600),
                                                        )
                                                }
                                            />
                                            <Chip
                                                variant="outlined"
                                                label={
                                                    session.allowedViews.length === 0
                                                        ? copy.allGatesScope
                                                        : `${copy.scopedGatesLabel}: ${session.allowedViews.join(', ')}`
                                                }
                                            />
                                        </Stack>
                                    </CardContent>
                                </Card>
                            )}

                            {/* Passkey Registration & List */}
                            <Card variant="outlined">
                                <CardContent>
                                    <Stack spacing={2}>
                                        <Box>
                                            <Typography id="my-passkeys-heading" variant="h6">
                                                {copy.passkeysTitle}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                {copy.passkeysSubtitle}
                                            </Typography>
                                        </Box>

                                        {!rpSupported && (
                                            <Alert severity="warning">{copy.passkeyIpWarning}</Alert>
                                        )}

                                        {passkeySupported && rpSupported && (
                                            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ sm: 'center' }}>
                                                <TextField
                                                    size="small"
                                                    label={copy.passkeyNicknameLabel}
                                                    value={newPasskeyName}
                                                    onChange={(e) => setNewPasskeyName(e.target.value)}
                                                    inputProps={{ maxLength: 64 }}
                                                    sx={{ flex: 1 }}
                                                />
                                                <Button
                                                    variant="contained"
                                                    startIcon={<KeyRoundedIcon />}
                                                    disabled={registeringPasskey}
                                                    onClick={handleRegisterPasskey}
                                                >
                                                    {copy.addPasskeyBtn}
                                                </Button>
                                            </Stack>
                                        )}

                                        {(!passkeyData || passkeyData.passkeys.length === 0) ? (
                                            <Typography variant="body2" color="text.secondary">
                                                {copy.noPasskeysYet}
                                            </Typography>
                                        ) : (
                                            <Box
                                                tabIndex={0}
                                                role="region"
                                                aria-labelledby="my-passkeys-heading"
                                                sx={{ overflowX: 'auto', border: 1, borderColor: 'divider', borderRadius: 1 }}
                                            >
                                                <Table size="small">
                                                    <TableHead>
                                                        <TableRow>
                                                            <TableCell>{copy.colName}</TableCell>
                                                            <TableCell>{copy.colType}</TableCell>
                                                            <TableCell>{copy.colCreated}</TableCell>
                                                            <TableCell>{copy.colLastUsed}</TableCell>
                                                            <TableCell align="right">{copy.colActions}</TableCell>
                                                        </TableRow>
                                                    </TableHead>
                                                    <TableBody>
                                                        {passkeyData.passkeys.map((pk) => (
                                                            <TableRow key={pk.id}>
                                                                <TableCell sx={{ fontWeight: 600 }}>{pk.name}</TableCell>
                                                                <TableCell>
                                                                    <Stack direction="row" spacing={1} alignItems="center">
                                                                        <span>{pk.authenticatorLabel}</span>
                                                                        <Chip
                                                                            size="small"
                                                                            variant="outlined"
                                                                            label={pk.backupState ? copy.syncedBadge : copy.deviceBoundBadge}
                                                                        />
                                                                    </Stack>
                                                                </TableCell>
                                                                <TableCell>{formatDateTime(pk.createdAt, locale)}</TableCell>
                                                                <TableCell>{formatDateTime(pk.lastUsedAt, locale)}</TableCell>
                                                                <TableCell align="right">
                                                                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                                                                        <Button
                                                                            size="small"
                                                                            startIcon={<EditRoundedIcon fontSize="small" />}
                                                                            onClick={() => setRenameTarget({ id: pk.id, name: pk.name })}
                                                                        >
                                                                            {copy.renameBtn}
                                                                        </Button>
                                                                        <Button
                                                                            size="small"
                                                                            color="error"
                                                                            startIcon={<DeleteOutlineRoundedIcon fontSize="small" />}
                                                                            onClick={() => setDeletePasskeyTarget(pk)}
                                                                        >
                                                                            {copy.removeBtn}
                                                                        </Button>
                                                                    </Stack>
                                                                </TableCell>
                                                            </TableRow>
                                                        ))}
                                                    </TableBody>
                                                </Table>
                                            </Box>
                                        )}
                                    </Stack>
                                </CardContent>
                            </Card>

                            {/* Self-Service Password Change */}
                            <Card variant="outlined">
                                <CardContent>
                                    <Box component="form" onSubmit={handlePasswordSubmit}>
                                        <Stack spacing={2} sx={{ maxWidth: 540 }}>
                                            <Box>
                                                <Typography variant="h6">{copy.changePasswordTitle}</Typography>
                                                <Typography variant="body2" color="text.secondary">
                                                    {copy.changePasswordDesc}
                                                </Typography>
                                            </Box>
                                            <TextField
                                                required
                                                type={showPasswords ? 'text' : 'password'}
                                                label={copy.currentPasswordLabel}
                                                value={currentPassword}
                                                onChange={(e) => setCurrentPassword(e.target.value)}
                                                autoComplete="current-password"
                                                inputProps={{ spellCheck: false, autoCorrect: 'off', autoCapitalize: 'none' }}
                                            />
                                            <TextField
                                                required
                                                type={showPasswords ? 'text' : 'password'}
                                                label={copy.newPasswordLabel}
                                                value={newPassword}
                                                onChange={(e) => setNewPassword(e.target.value)}
                                                autoComplete="new-password"
                                                inputProps={{ minLength: 12, maxLength: 512, spellCheck: false, autoCorrect: 'off', autoCapitalize: 'none' }}
                                            />
                                            <TextField
                                                required
                                                type={showPasswords ? 'text' : 'password'}
                                                label={copy.confirmPasswordLabel}
                                                value={confirmPassword}
                                                onChange={(e) => setConfirmPassword(e.target.value)}
                                                autoComplete="new-password"
                                                inputProps={{ minLength: 12, maxLength: 512, spellCheck: false, autoCorrect: 'off', autoCapitalize: 'none' }}
                                            />
                                            <Stack direction="row" spacing={1.5}>
                                                <Button type="submit" variant="contained">
                                                    {copy.updatePasswordBtn}
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="outlined"
                                                    aria-pressed={showPasswords}
                                                    onClick={() => setShowPasswords((prev) => !prev)}
                                                >
                                                    {showPasswords ? copy.hideLabel : copy.showLabel}
                                                </Button>
                                            </Stack>
                                        </Stack>
                                    </Box>
                                </CardContent>
                            </Card>
                        </Stack>
                    )}

                    {/* ========================================================= */}
                    {/* TAB 1: ADMIN USERS & ROLES                                */}
                    {/* ========================================================= */}
                    {isAdmin && activeTab === 1 && overview && (
                        <Stack spacing={2.5}>
                            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={1.5}>
                                <Box>
                                    <Typography id="users-table-heading" variant="h6">
                                        {copy.usersHeader}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        {copy.usersSubheader}
                                    </Typography>
                                </Box>
                                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                                    {validExternalConsoleUrl && (
                                        <Button
                                            component="a"
                                            href={validExternalConsoleUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            variant="outlined"
                                            endIcon={<OpenInNewRoundedIcon fontSize="small" aria-hidden="true" />}
                                            data-testid="open-external-sso-console-btn"
                                        >
                                            {copy.openExternalSsoConsoleBtn}
                                        </Button>
                                    )}
                                    <Button
                                        variant="outlined"
                                        startIcon={<GroupAddRoundedIcon />}
                                        onClick={() => setBulkDialogOpen(true)}
                                        data-testid="bulk-enroll-button"
                                    >
                                        {bulkCopy.bulkBtn}
                                    </Button>
                                    <Button
                                        variant="contained"
                                        startIcon={<PersonAddAlt1RoundedIcon />}
                                        onClick={openCreateUserDialog}
                                        data-testid="add-user-button"
                                    >
                                        {copy.addUserBtn}
                                    </Button>
                                </Stack>
                            </Stack>

                            {oneTimeTempPassword && (
                                <Alert
                                    severity="warning"
                                    onClose={() => setOneTimeTempPassword(null)}
                                    action={
                                        <Stack direction="row" spacing={1}>
                                            {oneTimeTempPassword.card && (
                                                <Button
                                                    color="inherit"
                                                    size="small"
                                                    startIcon={<QrCode2RoundedIcon fontSize="small" />}
                                                    onClick={() => setOnboardingPackCards([oneTimeTempPassword.card!])}
                                                    data-testid="open-single-invite-qr-btn"
                                                >
                                                    {bulkCopy.qrInviteBtn}
                                                </Button>
                                            )}
                                            <Button
                                                color="inherit"
                                                size="small"
                                                startIcon={<ContentCopyRoundedIcon fontSize="small" />}
                                                onClick={() => copyText(oneTimeTempPassword.password)}
                                            >
                                                {copy.copyBtn}
                                            </Button>
                                        </Stack>
                                    }
                                >
                                    <Typography variant="subtitle2" fontWeight={700}>
                                        {copy.tempPasswordTitle} ({oneTimeTempPassword.username}):{' '}
                                        <Box component="code" sx={{ fontSize: '1rem', px: 1, py: 0.25, bgcolor: 'action.hover', borderRadius: 1 }}>
                                            {oneTimeTempPassword.password}
                                        </Box>
                                    </Typography>
                                    <Typography variant="body2">{copy.tempPasswordHint}</Typography>
                                </Alert>
                            )}

                            <Box
                                tabIndex={0}
                                role="region"
                                aria-labelledby="users-table-heading"
                                sx={{ overflowX: 'auto', border: 1, borderColor: 'divider', borderRadius: 1 }}
                            >
                                <Table size="small">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>{copy.colUsername}</TableCell>
                                            <TableCell>{copy.colRole}</TableCell>
                                            <TableCell>{copy.colGateScope}</TableCell>
                                            <TableCell>{copy.colStatus}</TableCell>
                                            <TableCell>{copy.colSecurity}</TableCell>
                                            <TableCell>{copy.colLastUsed}</TableCell>
                                            <TableCell align="right">{copy.colActions}</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {overview.users.map((u) => (
                                            <TableRow key={u.username} hover>
                                                <TableCell>
                                                    <Typography variant="body2" fontWeight={600}>
                                                        {u.displayName}
                                                    </Typography>
                                                    <Typography variant="caption" color="text.secondary">
                                                        @{u.username}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell>
                                                    <Chip
                                                        size="small"
                                                        color={u.role === 'admin' ? 'primary' : u.role === 'operator' ? 'info' : 'default'}
                                                        label={copy.roles[u.role]?.label || u.role}
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    {u.allowedViews.length === 0 ? (
                                                        <Typography variant="body2" color="text.secondary">
                                                            {copy.allGatesScope}
                                                        </Typography>
                                                    ) : (
                                                        <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                                                            {u.allowedViews.map((v) => (
                                                                <Chip key={v} size="small" variant="outlined" label={v} />
                                                            ))}
                                                        </Stack>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <Stack direction="row" spacing={0.5} alignItems="center" flexWrap="wrap" useFlexGap>
                                                        <Switch
                                                            size="small"
                                                            checked={u.enabled}
                                                            disabled={u.username === session?.username}
                                                            inputProps={{ 'aria-label': `${u.username} ${copy.statusActive}` }}
                                                            onChange={() => handleToggleUserEnabled(u)}
                                                        />
                                                        <Chip
                                                            size="small"
                                                            color={u.enabled ? 'success' : 'default'}
                                                            variant="outlined"
                                                            label={u.enabled ? copy.statusActive : copy.statusDisabled}
                                                        />
                                                        {u.mustChangePassword && (
                                                            <Chip size="small" color="warning" label={copy.statusMustChangePw} />
                                                        )}
                                                    </Stack>
                                                </TableCell>
                                                <TableCell>
                                                    <Typography variant="body2">
                                                        {u.passkeyCount} Passkey(s) · {u.activeSessions} Session(s)
                                                    </Typography>
                                                </TableCell>
                                                <TableCell>{formatDateTime(u.lastLoginAt, locale)}</TableCell>
                                                <TableCell align="right">
                                                    <Stack direction="row" spacing={0.75} justifyContent="flex-end">
                                                        {u.enabled && (
                                                            <Button
                                                                size="small"
                                                                startIcon={<QrCode2RoundedIcon fontSize="small" />}
                                                                onClick={() => handleIssueQrInvite(u)}
                                                                data-testid={`issue-qr-invite-${u.username}`}
                                                            >
                                                                {bulkCopy.qrInviteBtn}
                                                            </Button>
                                                        )}
                                                        <Button
                                                            size="small"
                                                            startIcon={<EditRoundedIcon fontSize="small" />}
                                                            onClick={() => openEditUserDialog(u)}
                                                        >
                                                            {copy.editUserBtn}
                                                        </Button>
                                                        <Button
                                                            size="small"
                                                            startIcon={<LockResetRoundedIcon fontSize="small" />}
                                                            onClick={() => handleResetPassword(u)}
                                                        >
                                                            {copy.resetPwBtn}
                                                        </Button>
                                                        {u.activeSessions > 0 && (
                                                            <Button
                                                                size="small"
                                                                startIcon={<LogoutRoundedIcon fontSize="small" />}
                                                                onClick={() => handleRevokeSessions(u)}
                                                            >
                                                                {copy.signOutDevicesBtn}
                                                            </Button>
                                                        )}
                                                        {u.username !== session?.username && (
                                                            <Button
                                                                size="small"
                                                                color="error"
                                                                startIcon={<DeleteOutlineRoundedIcon fontSize="small" />}
                                                                onClick={() => setDeleteUserTarget(u)}
                                                            >
                                                                {copy.deleteBtn}
                                                            </Button>
                                                        )}
                                                    </Stack>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </Box>
                        </Stack>
                    )}

                    {/* ========================================================= */}
                    {/* TAB 2: FEDERATION SERVICE TOKENS                          */}
                    {/* ========================================================= */}
                    {isAdmin && activeTab === 2 && overview && (
                        <Stack spacing={3}>
                            <Box>
                                <Typography id="fed-tokens-heading" variant="h6">
                                    {copy.fedHeader}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    {copy.fedSubheader}
                                </Typography>
                            </Box>

                            <Alert
                                severity="info"
                                data-testid="fed-token-how-to-use-card"
                                action={
                                    <Button
                                        component={Link}
                                        href={scopedHref('/servers?auth=bearer')}
                                        color="inherit"
                                        size="small"
                                        variant="outlined"
                                        startIcon={<CloudRoundedIcon fontSize="small" />}
                                        data-testid="open-servers-federation-btn"
                                        sx={{ whiteSpace: 'nowrap' }}
                                    >
                                        {copy.openServersFedBtn}
                                    </Button>
                                }
                            >
                                <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                                    {copy.fedWhereToUseTitle}
                                </Typography>
                                <Typography variant="body2">
                                    {copy.fedWhereToUseBody}
                                </Typography>
                            </Alert>

                            <Card variant="outlined">
                                <CardContent>
                                    <Box component="form" onSubmit={handleCreateFedToken}>
                                        <Grid container spacing={2} alignItems="center">
                                            <Grid item xs={12} md={5}>
                                                <TextField
                                                    required
                                                    fullWidth
                                                    size="small"
                                                    label={copy.fedLabelInput}
                                                    value={fedLabel}
                                                    onChange={(e) => setFedLabel(e.target.value)}
                                                    inputProps={{ maxLength: 80 }}
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={6} md={3}>
                                                <FormControl fullWidth size="small">
                                                    <InputLabel id="fed-role-label">{copy.fedScopeInput}</InputLabel>
                                                    <Select
                                                        labelId="fed-role-label"
                                                        label={copy.fedScopeInput}
                                                        value={fedRole}
                                                        onChange={(e) => setFedRole(e.target.value as 'viewer' | 'operator')}
                                                    >
                                                        <MenuItem value="viewer">{copy.roles.viewer.label}</MenuItem>
                                                        <MenuItem value="operator">{copy.roles.operator.label}</MenuItem>
                                                    </Select>
                                                </FormControl>
                                            </Grid>
                                            <Grid item xs={12} sm={6} md={2}>
                                                <FormControl fullWidth size="small">
                                                    <InputLabel id="fed-exp-label">{copy.fedExpiryInput}</InputLabel>
                                                    <Select
                                                        labelId="fed-exp-label"
                                                        label={copy.fedExpiryInput}
                                                        value={fedExpiresDays}
                                                        onChange={(e) => setFedExpiresDays(Number(e.target.value))}
                                                    >
                                                        <MenuItem value={0}>{copy.fedNeverExpires}</MenuItem>
                                                        <MenuItem value={90}>{copy.fed90Days}</MenuItem>
                                                        <MenuItem value={365}>{copy.fed365Days}</MenuItem>
                                                    </Select>
                                                </FormControl>
                                            </Grid>
                                            <Grid item xs={12} md={2}>
                                                <Button type="submit" variant="contained" fullWidth>
                                                    {copy.mintFedTokenBtn}
                                                </Button>
                                            </Grid>
                                        </Grid>
                                    </Box>
                                </CardContent>
                            </Card>

                            {oneTimeFedToken && (
                                <Alert
                                    severity="success"
                                    onClose={() => setOneTimeFedToken(null)}
                                    action={
                                        <Button
                                            color="inherit"
                                            size="small"
                                            startIcon={<ContentCopyRoundedIcon fontSize="small" />}
                                            onClick={() => copyText(oneTimeFedToken.token)}
                                        >
                                            {copy.copyBtn}
                                        </Button>
                                    }
                                >
                                    <Typography variant="subtitle2" fontWeight={700}>
                                        {copy.newFedTokenTitle} ({oneTimeFedToken.label})
                                    </Typography>
                                    <Box component="code" sx={{ display: 'block', my: 0.75, p: 1, bgcolor: 'action.hover', borderRadius: 1, wordBreak: 'break-all' }}>
                                        {oneTimeFedToken.token}
                                    </Box>
                                    <Typography variant="body2">{copy.newFedTokenHint}</Typography>
                                    <Box sx={{ mt: 1 }}>
                                        <Button
                                            component={Link}
                                            href={scopedHref('/servers?auth=bearer')}
                                            size="small"
                                            variant="outlined"
                                            color="inherit"
                                            startIcon={<CloudRoundedIcon fontSize="small" />}
                                            data-testid="new-fed-token-open-servers-btn"
                                        >
                                            {copy.openServersFedBtn}
                                        </Button>
                                    </Box>
                                </Alert>
                            )}

                            {overview.federationTokens.length === 0 ? (
                                <Typography variant="body2" color="text.secondary">
                                    {copy.noFedTokens}
                                </Typography>
                            ) : (
                                <Box
                                    tabIndex={0}
                                    role="region"
                                    aria-labelledby="fed-tokens-heading"
                                    sx={{ overflowX: 'auto', border: 1, borderColor: 'divider', borderRadius: 1 }}
                                >
                                    <Table size="small">
                                        <TableHead>
                                            <TableRow>
                                                <TableCell>{copy.colName}</TableCell>
                                                <TableCell>{copy.colRole}</TableCell>
                                                <TableCell>Token ID</TableCell>
                                                <TableCell>{copy.colCreated}</TableCell>
                                                <TableCell>{copy.colLastUsed}</TableCell>
                                                <TableCell align="right">{copy.colActions}</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {overview.federationTokens.map((tok) => (
                                                <TableRow key={tok.id}>
                                                    <TableCell sx={{ fontWeight: 600 }}>{tok.label}</TableCell>
                                                    <TableCell>
                                                        <Chip size="small" variant="outlined" label={copy.roles[tok.role]?.label || tok.role} />
                                                    </TableCell>
                                                    <TableCell><code>{tok.tokenPrefix}</code></TableCell>
                                                    <TableCell>{formatDateTime(tok.createdAt, locale)}</TableCell>
                                                    <TableCell>{formatDateTime(tok.lastUsedAt, locale)}</TableCell>
                                                    <TableCell align="right">
                                                        <Button
                                                            size="small"
                                                            color="error"
                                                            onClick={() => setRevokeTokenTarget(tok)}
                                                        >
                                                            {copy.revokeBtn}
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </Box>
                            )}
                        </Stack>
                    )}

                    {/* ========================================================= */}
                    {/* TAB 3: SESSION LIFETIME, CORPORATE OIDC & TUNNEL SSO      */}
                    {/* ========================================================= */}
                    {isAdmin && activeTab === 3 && policyDraft && (
                        <Box component="form" onSubmit={handleSavePolicy}>
                            <Stack spacing={3}>
                                <Box>
                                    <Typography variant="h6">{copy.policyHeader}</Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        {copy.policySubheader}
                                    </Typography>
                                </Box>

                                <Grid container spacing={2}>
                                    <Grid item xs={12} md={6}>
                                        <Card
                                            variant="outlined"
                                            sx={{
                                                borderColor:
                                                    policyDraft.idleTimeoutSeconds === 0 && policyDraft.absoluteTimeoutSeconds === 0
                                                        ? 'primary.main'
                                                        : 'divider',
                                                borderWidth:
                                                    policyDraft.idleTimeoutSeconds === 0 && policyDraft.absoluteTimeoutSeconds === 0 ? 2 : 1,
                                            }}
                                        >
                                            <CardContent>
                                                <Stack spacing={1}>
                                                    <Typography variant="subtitle1" fontWeight={700}>
                                                        {copy.presetStaySignedInTitle}
                                                    </Typography>
                                                    <Typography variant="body2" color="text.secondary">
                                                        {copy.presetStaySignedInDesc}
                                                    </Typography>
                                                    <Box>
                                                        <Button
                                                            size="small"
                                                            variant="outlined"
                                                            onClick={() =>
                                                                setPolicyDraft({
                                                                    ...policyDraft,
                                                                    idleTimeoutSeconds: 0,
                                                                    absoluteTimeoutSeconds: 0,
                                                                    allowKeepSignedIn: true,
                                                                })
                                                            }
                                                        >
                                                            Apply Preset
                                                        </Button>
                                                    </Box>
                                                </Stack>
                                            </CardContent>
                                        </Card>
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <Card
                                            variant="outlined"
                                            sx={{
                                                borderColor:
                                                    policyDraft.idleTimeoutSeconds === 1800 && policyDraft.absoluteTimeoutSeconds === 28800
                                                        ? 'primary.main'
                                                        : 'divider',
                                                borderWidth:
                                                    policyDraft.idleTimeoutSeconds === 1800 && policyDraft.absoluteTimeoutSeconds === 28800 ? 2 : 1,
                                            }}
                                        >
                                            <CardContent>
                                                <Stack spacing={1}>
                                                    <Typography variant="subtitle1" fontWeight={700}>
                                                        {copy.presetShiftKioskTitle}
                                                    </Typography>
                                                    <Typography variant="body2" color="text.secondary">
                                                        {copy.presetShiftKioskDesc}
                                                    </Typography>
                                                    <Box>
                                                        <Button
                                                            size="small"
                                                            variant="outlined"
                                                            onClick={() =>
                                                                setPolicyDraft({
                                                                    ...policyDraft,
                                                                    idleTimeoutSeconds: 1800,
                                                                    absoluteTimeoutSeconds: 28800,
                                                                })
                                                            }
                                                        >
                                                            Apply Preset
                                                        </Button>
                                                    </Box>
                                                </Stack>
                                            </CardContent>
                                        </Card>
                                    </Grid>
                                </Grid>

                                <Grid container spacing={2}>
                                    <Grid item xs={12} sm={6}>
                                        <TextField
                                            fullWidth
                                            type="number"
                                            size="small"
                                            label={copy.idleTimeoutLabel}
                                            value={policyDraft.idleTimeoutSeconds}
                                            onChange={(e) =>
                                                setPolicyDraft({ ...policyDraft, idleTimeoutSeconds: Math.max(0, Number(e.target.value) || 0) })
                                            }
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={6}>
                                        <TextField
                                            fullWidth
                                            type="number"
                                            size="small"
                                            label={copy.maxTimeoutLabel}
                                            value={policyDraft.absoluteTimeoutSeconds}
                                            onChange={(e) =>
                                                setPolicyDraft({ ...policyDraft, absoluteTimeoutSeconds: Math.max(0, Number(e.target.value) || 0) })
                                            }
                                        />
                                    </Grid>
                                    <Grid item xs={12}>
                                        <FormControlLabel
                                            control={
                                                <Switch
                                                    checked={policyDraft.allowKeepSignedIn}
                                                    onChange={(_e, checked) => setPolicyDraft({ ...policyDraft, allowKeepSignedIn: checked })}
                                                />
                                            }
                                            label={copy.allowKeepSignedInLabel}
                                        />
                                    </Grid>
                                </Grid>

                                <Divider />

                                {/* Corporate OIDC SSO */}
                                <Stack spacing={2}>
                                    <Box>
                                        <Typography variant="h6">{copy.oidcSectionTitle}</Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            {copy.oidcSectionDesc}
                                        </Typography>
                                    </Box>
                                    <FormControlLabel
                                        control={
                                            <Switch
                                                checked={policyDraft.oidcEnabled}
                                                onChange={(_e, checked) => setPolicyDraft({ ...policyDraft, oidcEnabled: checked })}
                                            />
                                        }
                                        label={copy.enableOidcLabel}
                                    />
                                    {policyDraft.oidcEnabled && (
                                        <Grid container spacing={2}>
                                            <Grid item xs={12} sm={6}>
                                                <TextField
                                                    fullWidth
                                                    size="small"
                                                    label={copy.oidcProviderLabel}
                                                    value={policyDraft.oidcProviderName}
                                                    onChange={(e) => setPolicyDraft({ ...policyDraft, oidcProviderName: e.target.value })}
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={6}>
                                                <TextField
                                                    fullWidth
                                                    size="small"
                                                    label={copy.oidcIssuerLabel}
                                                    placeholder="https://idp.example.org/realms/facility"
                                                    value={policyDraft.oidcIssuerUrl}
                                                    onChange={(e) => setPolicyDraft({ ...policyDraft, oidcIssuerUrl: e.target.value })}
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={6}>
                                                <TextField
                                                    fullWidth
                                                    size="small"
                                                    label={copy.oidcClientIdLabel}
                                                    value={policyDraft.oidcClientId}
                                                    onChange={(e) => setPolicyDraft({ ...policyDraft, oidcClientId: e.target.value })}
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={6}>
                                                <TextField
                                                    fullWidth
                                                    size="small"
                                                    type="password"
                                                    label={copy.oidcClientSecretLabel}
                                                    value={oidcSecretDraft}
                                                    onChange={(e) => setOidcSecretDraft(e.target.value)}
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={6}>
                                                <TextField
                                                    fullWidth
                                                    size="small"
                                                    label={copy.oidcAdminGroupLabel}
                                                    value={policyDraft.oidcAdminGroup}
                                                    onChange={(e) => setPolicyDraft({ ...policyDraft, oidcAdminGroup: e.target.value })}
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={6}>
                                                <TextField
                                                    fullWidth
                                                    size="small"
                                                    label={copy.oidcOperatorGroupLabel}
                                                    value={policyDraft.oidcOperatorGroup}
                                                    onChange={(e) => setPolicyDraft({ ...policyDraft, oidcOperatorGroup: e.target.value })}
                                                    inputProps={{ spellCheck: false, autoCorrect: 'off', autoCapitalize: 'none' }}
                                                />
                                            </Grid>
                                            <Grid item xs={12}>
                                                <TextField
                                                    fullWidth
                                                    size="small"
                                                    label={copy.oidcTrustedCaPathLabel}
                                                    placeholder="/opt/oscar/trusted_certificates"
                                                    value={policyDraft.oidcTrustedCaCertificatePath ?? ''}
                                                    onChange={(e) =>
                                                        setPolicyDraft({ ...policyDraft, oidcTrustedCaCertificatePath: e.target.value })
                                                    }
                                                    inputProps={{
                                                        spellCheck: false,
                                                        autoCorrect: 'off',
                                                        autoCapitalize: 'none',
                                                        'data-testid': 'oidc-trusted-ca-path-input',
                                                    }}
                                                />
                                            </Grid>
                                        </Grid>
                                    )}
                                    <TextField
                                        fullWidth
                                        size="small"
                                        label={copy.externalConsoleUrlLabel}
                                        placeholder="https://auth.hub.example.org/if/admin/"
                                        value={policyDraft.externalIdentityConsoleUrl ?? ''}
                                        error={Boolean(externalConsoleUrlError)}
                                        helperText={externalConsoleUrlError || copy.externalConsoleUrlHelper}
                                        onChange={(e) => {
                                            if (externalConsoleUrlError) {
                                                setExternalConsoleUrlError(null);
                                            }
                                            setPolicyDraft({ ...policyDraft, externalIdentityConsoleUrl: e.target.value });
                                        }}
                                        onBlur={() => {
                                            const raw = (policyDraft.externalIdentityConsoleUrl ?? '').trim();
                                            if (raw && !normalizeTrustedHttpsConsoleUrl(raw)) {
                                                setExternalConsoleUrlError(copy.externalConsoleUrlError);
                                            }
                                        }}
                                        inputProps={{
                                            spellCheck: false,
                                            autoCorrect: 'off',
                                            autoCapitalize: 'none',
                                            'data-testid': 'external-sso-console-url-input',
                                        }}
                                    />
                                </Stack>

                                <Divider />

                                {/* Trusted Tunnel SSO */}
                                <Stack spacing={2}>
                                    <Box>
                                        <Typography variant="h6">{copy.tunnelSsoTitle}</Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            {copy.tunnelSsoDesc}
                                        </Typography>
                                    </Box>
                                    <FormControlLabel
                                        control={
                                            <Switch
                                                checked={policyDraft.trustedTunnelSsoEnabled}
                                                onChange={(_e, checked) => setPolicyDraft({ ...policyDraft, trustedTunnelSsoEnabled: checked })}
                                            />
                                        }
                                        label={copy.enableTunnelSsoLabel}
                                    />
                                    {policyDraft.trustedTunnelSsoEnabled && (
                                        <Grid container spacing={2}>
                                            <Grid item xs={12} sm={4}>
                                                <TextField
                                                    fullWidth
                                                    size="small"
                                                    label={copy.tunnelHeaderLabel}
                                                    value={policyDraft.trustedTunnelUserHeader}
                                                    onChange={(e) => setPolicyDraft({ ...policyDraft, trustedTunnelUserHeader: e.target.value })}
                                                    inputProps={{ spellCheck: false, autoCorrect: 'off', autoCapitalize: 'none' }}
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={4}>
                                                <TextField
                                                    fullWidth
                                                    size="small"
                                                    label={copy.tunnelGroupsHeaderLabel}
                                                    value={policyDraft.trustedTunnelGroupsHeader ?? 'X-Octelium-Groups'}
                                                    onChange={(e) => setPolicyDraft({ ...policyDraft, trustedTunnelGroupsHeader: e.target.value })}
                                                    inputProps={{
                                                        spellCheck: false,
                                                        autoCorrect: 'off',
                                                        autoCapitalize: 'none',
                                                        'data-testid': 'tunnel-groups-header-input',
                                                    }}
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={4}>
                                                <TextField
                                                    fullWidth
                                                    size="small"
                                                    type="password"
                                                    label={copy.tunnelSecretLabel}
                                                    value={tunnelSecretDraft}
                                                    onChange={(e) => setTunnelSecretDraft(e.target.value)}
                                                />
                                            </Grid>
                                            <Grid item xs={12}>
                                                <FormControlLabel
                                                    control={
                                                        <Checkbox
                                                            checked={policyDraft.trustedTunnelAutoProvisionViewer}
                                                            onChange={(_e, checked) =>
                                                                setPolicyDraft({ ...policyDraft, trustedTunnelAutoProvisionViewer: checked })
                                                            }
                                                        />
                                                    }
                                                    label={copy.tunnelAutoViewerLabel}
                                                />
                                            </Grid>
                                        </Grid>
                                    )}
                                </Stack>

                                <Box>
                                    <Button type="submit" variant="contained">
                                        {copy.savePolicyBtn}
                                    </Button>
                                </Box>
                            </Stack>
                        </Box>
                    )}

                    {/* ========================================================= */}
                    {/* TAB 4: BACKUP & HARDWARE REPLACEMENT RECOVERY             */}
                    {/* ========================================================= */}
                    {isAdmin && activeTab === 4 && overview && (
                        <Stack spacing={2.5}>
                            <Box>
                                <Typography variant="h6">{copy.recoveryHeader}</Typography>
                                <Typography variant="body2" color="text.secondary">
                                    {copy.recoverySubheader}
                                </Typography>
                            </Box>

                            <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
                                <Chip
                                    color={overview.recovery.identityStorePersisted ? 'success' : 'warning'}
                                    label="Persistent Sessions & Passkeys (.moduledata/oscar-identity.json)"
                                />
                                <Chip
                                    color="success"
                                    variant="outlined"
                                    label={`Backup Coverage: ${overview.recovery.includedInBackupArchive}`}
                                />
                            </Stack>

                            <Grid container spacing={2}>
                                <Grid item xs={12} md={4}>
                                    <Card variant="outlined" sx={{ height: '100%' }}>
                                        <CardContent>
                                            <Typography variant="subtitle1" fontWeight={700} gutterBottom>
                                                1. Out-of-the-Box Install
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                Run <code>oscar init</code> once. Your initial Administrator password is PBKDF2-hashed into OSCAR state and scrubbed from plaintext disk automatically. Add operators, Passkeys, or temporary passwords right here in Users &amp; Access.
                                            </Typography>
                                        </CardContent>
                                    </Card>
                                </Grid>
                                <Grid item xs={12} md={4}>
                                    <Card variant="outlined" sx={{ height: '100%' }}>
                                        <CardContent>
                                            <Typography variant="subtitle1" fontWeight={700} gutterBottom>
                                                2. One-Command Encrypted Backup
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                Run <code>oscar backup</code>. Every user account, role, gate assignment, Passkey public key, Federation Token, TLS certificate, and Octelium tunnel credential is encrypted and checksum-verified together.
                                            </Typography>
                                        </CardContent>
                                    </Card>
                                </Grid>
                                <Grid item xs={12} md={4}>
                                    <Card variant="outlined" sx={{ height: '100%' }}>
                                        <CardContent>
                                            <Typography variant="subtitle1" fontWeight={700} gutterBottom>
                                                3. Drop-In Hardware Replacement
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                If a server PC fails, extract <code>oscar-3.11.0.zip</code> on replacement hardware, supply <code>backup-key.txt</code>, and run <code>oscar restore</code>. All users, Passkeys, alarms, and the public Octelium tunnel come back online automatically.
                                            </Typography>
                                        </CardContent>
                                    </Card>
                                </Grid>
                            </Grid>

                            <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
                                <Button
                                    variant="contained"
                                    startIcon={<DownloadRoundedIcon />}
                                    onClick={handleDownloadRecoveryChecklist}
                                >
                                    {copy.downloadChecklistBtn}
                                </Button>
                                <Button
                                    component={Link}
                                    href="/usb-backups"
                                    variant="outlined"
                                    startIcon={<OpenInNewRoundedIcon />}
                                >
                                    USB NVMe Backups
                                </Button>
                            </Stack>
                        </Stack>
                    )}
                </Box>
            </Paper>

            {/* ========================================================= */}
            {/* DIALOGS (Accessible, Safe Cancel Focus on Destructive)    */}
            {/* ========================================================= */}

            {/* Create / Edit User Dialog */}
            <Dialog open={userDialogOpen} onClose={() => setUserDialogOpen(false)} maxWidth="sm" fullWidth>
                <Box component="form" onSubmit={handleSaveUser}>
                    <DialogTitle>
                        {editingUser ? copy.editUserDialogTitle : copy.createUserDialogTitle}
                    </DialogTitle>
                    <DialogContent dividers>
                        <Stack spacing={2.5} sx={{ mt: 0.5 }}>
                            <TextField
                                required
                                disabled={Boolean(editingUser)}
                                label={copy.colUsername}
                                value={formUsername}
                                onChange={(e) => setFormUsername(e.target.value)}
                                inputProps={{ spellCheck: false, autoCapitalize: 'none', autoCorrect: 'off', maxLength: 64 }}
                            />
                            <TextField
                                label={copy.displayNameLabel}
                                value={formDisplayName}
                                onChange={(e) => setFormDisplayName(e.target.value)}
                                inputProps={{ maxLength: 128 }}
                            />
                            <FormControl fullWidth>
                                <InputLabel id="user-role-select-label">{copy.colRole}</InputLabel>
                                <Select
                                    labelId="user-role-select-label"
                                    label={copy.colRole}
                                    value={formRole}
                                    onChange={(e) => setFormRole(e.target.value as OscarRoleId)}
                                >
                                    {(['admin', 'operator', 'viewer'] as OscarRoleId[]).map((r) => (
                                        <MenuItem key={r} value={r}>
                                            <Box>
                                                <Typography variant="body2" fontWeight={600}>
                                                    {copy.roles[r].label}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary" sx={{ whiteSpace: 'normal', display: 'block' }}>
                                                    {copy.roles[r].desc}
                                                </Typography>
                                            </Box>
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>

                            {formRole !== 'admin' && (
                                <TextField
                                    label={copy.gateViewsInputLabel}
                                    helperText={copy.gateViewsHelper}
                                    value={formViewsText}
                                    onChange={(e) => setFormViewsText(e.target.value)}
                                    inputProps={{ spellCheck: false, autoCapitalize: 'none' }}
                                />
                            )}

                            {!editingUser && (
                                <>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={formAutoTempPw}
                                                onChange={(_e, checked) => setFormAutoTempPw(checked)}
                                            />
                                        }
                                        label={copy.autoGenerateTempPwLabel}
                                    />
                                    {!formAutoTempPw && (
                                        <>
                                            <TextField
                                                required
                                                type={showPasswords ? 'text' : 'password'}
                                                label={copy.initialPasswordLabel}
                                                value={formExplicitPw}
                                                onChange={(e) => setFormExplicitPw(e.target.value)}
                                                autoComplete="new-password"
                                                inputProps={{ minLength: 12, maxLength: 512, spellCheck: false }}
                                            />
                                            <FormControlLabel
                                                control={
                                                    <Checkbox
                                                        checked={formMustChangePw}
                                                        onChange={(_e, checked) => setFormMustChangePw(checked)}
                                                    />
                                                }
                                                label={copy.requirePwChangeOnLoginLabel}
                                            />
                                        </>
                                    )}
                                </>
                            )}
                        </Stack>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setUserDialogOpen(false)}>{copy.cancelBtn}</Button>
                        <Button type="submit" variant="contained">{copy.saveBtn}</Button>
                    </DialogActions>
                </Box>
            </Dialog>

            {/* Rename Passkey Dialog */}
            <Dialog open={Boolean(renameTarget)} onClose={() => setRenameTarget(null)} maxWidth="xs" fullWidth>
                <DialogTitle>{copy.renameBtn}</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        fullWidth
                        margin="dense"
                        label={copy.colName}
                        value={renameTarget?.name || ''}
                        onChange={(e) => setRenameTarget((prev) => (prev ? { ...prev, name: e.target.value } : null))}
                        inputProps={{ maxLength: 64 }}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setRenameTarget(null)}>{copy.cancelBtn}</Button>
                    <Button variant="contained" onClick={handleConfirmRenamePasskey}>{copy.saveBtn}</Button>
                </DialogActions>
            </Dialog>

            {/* Delete Passkey Confirmation (Safe Cancel Focused) */}
            <Dialog open={Boolean(deletePasskeyTarget)} onClose={() => setDeletePasskeyTarget(null)} maxWidth="xs" fullWidth>
                <DialogTitle>{copy.confirmDeletePasskeyTitle}</DialogTitle>
                <DialogContent>
                    <Typography variant="body2">
                        {deletePasskeyTarget ? copy.confirmDeletePasskeyBody(deletePasskeyTarget.name) : ''}
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button autoFocus variant="outlined" onClick={() => setDeletePasskeyTarget(null)}>
                        {copy.cancelBtn}
                    </Button>
                    <Button color="error" variant="contained" onClick={handleConfirmDeletePasskey}>
                        {copy.removeBtn}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Delete User Confirmation (Safe Cancel Focused) */}
            <Dialog open={Boolean(deleteUserTarget)} onClose={() => setDeleteUserTarget(null)} maxWidth="xs" fullWidth>
                <DialogTitle>{copy.confirmDeleteUserTitle}</DialogTitle>
                <DialogContent>
                    <Typography variant="body2">
                        {deleteUserTarget ? copy.confirmDeleteUserBody(deleteUserTarget.username) : ''}
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button autoFocus variant="outlined" onClick={() => setDeleteUserTarget(null)}>
                        {copy.cancelBtn}
                    </Button>
                    <Button color="error" variant="contained" onClick={handleConfirmDeleteUser}>
                        {copy.deleteBtn}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Revoke Federation Token Confirmation (Safe Cancel Focused) */}
            <Dialog open={Boolean(revokeTokenTarget)} onClose={() => setRevokeTokenTarget(null)} maxWidth="xs" fullWidth>
                <DialogTitle>{copy.confirmRevokeTokenTitle}</DialogTitle>
                <DialogContent>
                    <Typography variant="body2">
                        {revokeTokenTarget ? copy.confirmRevokeTokenBody(revokeTokenTarget.label) : ''}
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button autoFocus variant="outlined" onClick={() => setRevokeTokenTarget(null)}>
                        {copy.cancelBtn}
                    </Button>
                    <Button color="error" variant="contained" onClick={handleConfirmRevokeToken}>
                        {copy.revokeBtn}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Bulk Roster Upload & Paste Dialog */}
            <BulkEnrollDialog
                open={bulkDialogOpen}
                locale={locale}
                existingUsernames={new Set((overview?.users || []).map((u) => u.username.toLowerCase()))}
                baseOrigin={inviteBaseOrigin}
                onBaseOriginChange={setInviteBaseOrigin}
                onClose={() => setBulkDialogOpen(false)}
                onEnrolled={async (cards, summaryMessage, rowErrors) => {
                    setBulkDialogOpen(false);
                    setOnboardingPackCards(cards);
                    if (rowErrors.length > 0) {
                        setBanner({
                            severity: 'warning',
                            text: `${summaryMessage} (${rowErrors.length} row error(s)).`,
                        });
                    } else {
                        setBanner({ severity: 'success', text: summaryMessage });
                    }
                    await loadAll();
                }}
            />

            {/* Ready-to-Send Startup Messages & 1-Tap Passkey/Password QR Pack */}
            <OnboardingPackDialog
                open={onboardingPackCards.length > 0}
                cards={onboardingPackCards}
                locale={locale}
                baseOrigin={inviteBaseOrigin}
                onBaseOriginChange={setInviteBaseOrigin}
                onCopiedNotice={() => setBanner({ severity: 'success', text: copy.copiedNotice })}
                onClose={() => setOnboardingPackCards([])}
            />
        </Stack>
    );
}
