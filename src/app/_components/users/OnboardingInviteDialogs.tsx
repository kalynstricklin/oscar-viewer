"use client";

import * as React from 'react';
import QRCode from 'qrcode';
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
    MenuItem,
    Select,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    TextField,
    Typography,
} from '@mui/material';
import UploadFileRoundedIcon from '@mui/icons-material/UploadFileRounded';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import ContentCopyRoundedIcon from '@mui/icons-material/ContentCopyRounded';
import PrintRoundedIcon from '@mui/icons-material/PrintRounded';
import QrCode2RoundedIcon from '@mui/icons-material/QrCode2Rounded';
import GroupAddRoundedIcon from '@mui/icons-material/GroupAddRounded';
import { Locale } from '@/app/contexts/LanguageContext';
import {
    adminBulkEnrollUsers,
    buildEnrollmentUrl,
    buildStartupTextMessage,
    EnrolledInviteCard,
    normalizeBaseOrigin,
    parseBulkUserRoster,
} from '@/lib/data/oscar/AuthSessionApi';
import {BULK_STRINGS, BulkUiStrings} from "@/locales/bulk-enroll";


export function useBulkStrings(locale: Locale): BulkUiStrings {
    return BULK_STRINGS[locale] || BULK_STRINGS.en;
}

const SAMPLE_ROSTER_CSV = [
    'username,role,display_name,views',
    'maria.gatehouse,operator,Maria Gatehouse,north-gate|truck-portal',
    'james.shiftlead,operator,James Shift Lead,south-gate',
    'elena.auditor,viewer,Elena Compliance Auditor,',
    'backup.supervisor,admin,Backup Site Supervisor,',
].join('\n');

export function BulkEnrollDialog(props: {
    open: boolean;
    locale: Locale;
    existingUsernames: ReadonlySet<string>;
    baseOrigin: string;
    onBaseOriginChange: (nextOrigin: string) => void;
    onClose: () => void;
    onEnrolled: (
        cards: EnrolledInviteCard[],
        summaryMessage: string,
        rowErrors: Array<{ row: number; username: string; error: string }>,
    ) => void;
}) {
    const {
        open,
        locale,
        existingUsernames,
        baseOrigin,
        onBaseOriginChange,
        onClose,
        onEnrolled,
    } = props;
    const s = useBulkStrings(locale);

    const [rosterText, setRosterText] = React.useState('');
    const [reissueExisting, setReissueExisting] = React.useState(false);
    const [inviteExpiresInHours, setInviteExpiresInHours] = React.useState(168);
    const [submitting, setSubmitting] = React.useState(false);
    const [submitError, setSubmitError] = React.useState<string | null>(null);
    const fileInputRef = React.useRef<HTMLInputElement | null>(null);

    const parsedRows = React.useMemo(() => parseBulkUserRoster(rosterText), [rosterText]);

    const { actionableRows, skippedExistingCount, errorCount } = React.useMemo(() => {
        const actionable: typeof parsedRows = [];
        let skipped = 0;
        let errs = 0;
        for (const r of parsedRows) {
            if (r.error) {
                errs++;
                continue;
            }
            const exists = existingUsernames.has(r.username.toLowerCase());
            if (exists && !reissueExisting) {
                skipped++;
            } else {
                actionable.push(r);
            }
        }
        return { actionableRows: actionable, skippedExistingCount: skipped, errorCount: errs };
    }, [parsedRows, existingUsernames, reissueExisting]);

    const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
            const text = await file.text();
            setRosterText(text);
            setSubmitError(null);
        } catch {
            setSubmitError('Could not read the selected file.');
        } finally {
            e.target.value = '';
        }
    };

    const handleDownloadSample = () => {
        const blob = new Blob([SAMPLE_ROSTER_CSV + '\n'], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'oscar-users-template.csv';
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (actionableRows.length === 0) return;
        setSubmitting(true);
        setSubmitError(null);
        try {
            const res = await adminBulkEnrollUsers({
                users: actionableRows.map((r) => ({
                    username: r.username,
                    displayName: r.displayName,
                    role: r.role,
                    allowedViews: r.allowedViews,
                })),
                reissueExisting,
                inviteExpiresInHours,
            });
            const summary = `Enrolled ${res.enrolled.length} user(s) (${res.createdCount} created, ${res.reissuedCount} re-issued, ${res.skippedCount + skippedExistingCount} skipped).`;
            setRosterText('');
            onEnrolled(res.enrolled, summary, res.errors || []);
        } catch (err: any) {
            setSubmitError(err?.message || 'Bulk enrollment failed.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <Box component="form" onSubmit={handleSubmit}>
                <DialogTitle>{s.bulkDialogTitle}</DialogTitle>
                <DialogContent dividers>
                    <Stack spacing={2.5}>
                        <Typography variant="body2" color="text.secondary">
                            {s.bulkDialogSubtitle}
                        </Typography>

                        {submitError && <Alert severity="error">{submitError}</Alert>}

                        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".csv,.tsv,.txt,text/csv,text/plain"
                                hidden
                                data-testid="bulk-roster-file-input"
                                onChange={handleFileSelected}
                            />
                            <Button
                                type="button"
                                variant="outlined"
                                startIcon={<UploadFileRoundedIcon />}
                                onClick={() => fileInputRef.current?.click()}
                            >
                                {s.uploadCsvBtn}
                            </Button>
                            <Button
                                type="button"
                                variant="text"
                                startIcon={<DownloadRoundedIcon />}
                                onClick={handleDownloadSample}
                            >
                                {s.downloadSampleBtn}
                            </Button>
                        </Stack>

                        <TextField
                            multiline
                            minRows={5}
                            maxRows={10}
                            fullWidth
                            label={s.pasteLabel}
                            helperText={s.pasteHelper}
                            placeholder={SAMPLE_ROSTER_CSV}
                            value={rosterText}
                            onChange={(e) => setRosterText(e.target.value)}
                            inputProps={{
                                spellCheck: false,
                                autoCapitalize: 'none',
                                'data-testid': 'bulk-roster-textarea',
                            }}
                        />

                        <Grid container spacing={2}>
                            <Grid item xs={12} sm={7}>
                                <TextField
                                    fullWidth
                                    size="small"
                                    label={s.baseOriginLabel}
                                    helperText={s.baseOriginHelper}
                                    value={baseOrigin}
                                    onChange={(e) => onBaseOriginChange(e.target.value)}
                                    inputProps={{ spellCheck: false, autoCapitalize: 'none' }}
                                />
                            </Grid>
                            <Grid item xs={12} sm={5}>
                                <FormControl fullWidth size="small">
                                    <InputLabel id="bulk-invite-expiry-label">{s.expiryLabel}</InputLabel>
                                    <Select
                                        labelId="bulk-invite-expiry-label"
                                        label={s.expiryLabel}
                                        value={inviteExpiresInHours}
                                        onChange={(e) => setInviteExpiresInHours(Number(e.target.value))}
                                    >
                                        <MenuItem value={24}>{s.exp24h}</MenuItem>
                                        <MenuItem value={168}>{s.exp7d}</MenuItem>
                                        <MenuItem value={720}>{s.exp30d}</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item xs={12}>
                                <FormControlLabel
                                    control={
                                        <Checkbox
                                            checked={reissueExisting}
                                            onChange={(_e, checked) => setReissueExisting(checked)}
                                        />
                                    }
                                    label={s.reissueExistingLabel}
                                />
                            </Grid>
                        </Grid>

                        {parsedRows.length > 0 && (
                            <Box>
                                <Typography id="bulk-preview-heading" variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
                                    {s.previewHeading(actionableRows.length, skippedExistingCount, errorCount)}
                                </Typography>
                                <Box
                                    tabIndex={0}
                                    role="region"
                                    aria-labelledby="bulk-preview-heading"
                                    sx={{ maxHeight: 240, overflow: 'auto', border: 1, borderColor: 'divider', borderRadius: 1 }}
                                >
                                    <Table size="small" stickyHeader>
                                        <TableHead>
                                            <TableRow>
                                                <TableCell>#</TableCell>
                                                <TableCell>Username</TableCell>
                                                <TableCell>Display Name</TableCell>
                                                <TableCell>Role</TableCell>
                                                <TableCell>Views</TableCell>
                                                <TableCell>Status</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {parsedRows.map((row) => {
                                                const exists = existingUsernames.has(row.username.toLowerCase());
                                                return (
                                                    <TableRow key={`${row.lineNumber}-${row.username}`}>
                                                        <TableCell>{row.lineNumber}</TableCell>
                                                        <TableCell sx={{ fontWeight: 600 }}>{row.username || '—'}</TableCell>
                                                        <TableCell>{row.displayName || '—'}</TableCell>
                                                        <TableCell>{row.role.toUpperCase()}</TableCell>
                                                        <TableCell>
                                                            {row.allowedViews.length > 0 ? row.allowedViews.join(', ') : 'All'}
                                                        </TableCell>
                                                        <TableCell>
                                                            {row.error ? (
                                                                <Chip size="small" color="error" label={row.error} />
                                                            ) : exists ? (
                                                                <Chip
                                                                    size="small"
                                                                    color={reissueExisting ? 'info' : 'default'}
                                                                    variant="outlined"
                                                                    label={reissueExisting ? s.statusReissue : s.statusSkipExisting}
                                                                />
                                                            ) : (
                                                                <Chip size="small" color="success" variant="outlined" label={s.statusReady} />
                                                            )}
                                                        </TableCell>
                                                    </TableRow>
                                                );
                                            })}
                                        </TableBody>
                                    </Table>
                                </Box>
                            </Box>
                        )}
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={onClose}>{s.cancelBtn}</Button>
                    <Button
                        type="submit"
                        variant="contained"
                        startIcon={<GroupAddRoundedIcon />}
                        disabled={submitting || actionableRows.length === 0 || errorCount > 0}
                        data-testid="bulk-enroll-submit-btn"
                    >
                        {s.enrollSubmitBtn(actionableRows.length)}
                    </Button>
                </DialogActions>
            </Box>
        </Dialog>
    );
}

function escapeCsvCell(val: string): string {
    if (/[",\r\n]/.test(val)) {
        return `"${val.replace(/"/g, '""')}"`;
    }
    return val;
}

export function OnboardingPackDialog(props: {
    open: boolean;
    cards: EnrolledInviteCard[];
    locale: Locale;
    baseOrigin: string;
    onBaseOriginChange: (nextOrigin: string) => void;
    onCopiedNotice: () => void;
    onClose: () => void;
}) {
    const { open, cards, locale, baseOrigin, onBaseOriginChange, onCopiedNotice, onClose } = props;
    const s = useBulkStrings(locale);
    const effectiveOrigin = normalizeBaseOrigin(baseOrigin);
    const [qrDataUrls, setQrDataUrls] = React.useState<Record<string, string>>({});

    React.useEffect(() => {
        if (!open || cards.length === 0) return;
        let cancelled = false;
        (async () => {
            const entries: Record<string, string> = {};
            for (const c of cards) {
                const url = buildEnrollmentUrl(effectiveOrigin, c.inviteToken);
                try {
                    entries[c.inviteToken] = await QRCode.toDataURL(url, {
                        errorCorrectionLevel: 'M',
                        margin: 2,
                        scale: 6,
                        color: { dark: '#0f172a', light: '#ffffff' },
                    });
                } catch {
                    entries[c.inviteToken] = '';
                }
            }
            if (!cancelled) {
                setQrDataUrls(entries);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [open, cards, effectiveOrigin]);

    const copyToClipboard = async (text: string) => {
        try {
            await navigator.clipboard.writeText(text);
            onCopiedNotice();
        } catch {
            // Clipboard permission restricted in headless context
        }
    };

    const handleCopyAllMessages = () => {
        const allText = cards
            .map((c) => buildStartupTextMessage(c, effectiveOrigin, locale))
            .join('\n\n------------------------------------------------------------\n\n');
        void copyToClipboard(allText);
    };

    const handleDownloadOnboardingCsv = () => {
        const header = 'username,display_name,role,allowed_views,enroll_url,temporary_password,expires_at';
        const rows = cards.map((c) => {
            const url = buildEnrollmentUrl(effectiveOrigin, c.inviteToken);
            const exp = c.inviteExpiresAt > 0 ? new Date(c.inviteExpiresAt).toISOString() : '';
            return [
                c.user.username,
                c.user.displayName,
                c.user.role,
                (c.user.allowedViews || []).join('|'),
                url,
                c.temporaryPassword || '',
                exp,
            ]
                .map(escapeCsvCell)
                .join(',');
        });
        const blob = new Blob([[header, ...rows].join('\n') + '\n'], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `oscar-onboarding-invites-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleDownloadSingleQr = (card: EnrolledInviteCard) => {
        const dataUrl = qrDataUrls[card.inviteToken];
        if (!dataUrl) return;
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = `oscar-invite-${card.user.username}.png`;
        a.click();
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth data-testid="onboarding-pack-dialog">
            <DialogTitle sx={{ displayPrint: 'none' }}>
                <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ md: 'center' }} spacing={1.5}>
                    <Box>
                        <Typography variant="h6" fontWeight={700}>
                            {s.packDialogTitle(cards.length)}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            {s.packDialogSubtitle}
                        </Typography>
                    </Box>
                    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                        <Button
                            size="small"
                            variant="contained"
                            startIcon={<ContentCopyRoundedIcon />}
                            onClick={handleCopyAllMessages}
                            data-testid="copy-all-startup-messages-btn"
                        >
                            {s.copyAllMessagesBtn}
                        </Button>
                        <Button
                            size="small"
                            variant="outlined"
                            startIcon={<PrintRoundedIcon />}
                            onClick={() => window.print()}
                        >
                            {s.printCardsBtn}
                        </Button>
                        <Button
                            size="small"
                            variant="outlined"
                            startIcon={<DownloadRoundedIcon />}
                            onClick={handleDownloadOnboardingCsv}
                        >
                            {s.downloadCsvBtn}
                        </Button>
                    </Stack>
                </Stack>
            </DialogTitle>
            <DialogContent dividers>
                <Box sx={{ mb: 2, maxWidth: 460, displayPrint: 'none' }}>
                    <TextField
                        fullWidth
                        size="small"
                        label={s.baseOriginLabel}
                        value={baseOrigin}
                        onChange={(e) => onBaseOriginChange(e.target.value)}
                        inputProps={{ spellCheck: false, autoCapitalize: 'none' }}
                    />
                </Box>

                <Grid container spacing={2}>
                    {cards.map((card) => {
                        const enrollUrl = buildEnrollmentUrl(effectiveOrigin, card.inviteToken);
                        const message = buildStartupTextMessage(card, effectiveOrigin, locale);
                        const qrSrc = qrDataUrls[card.inviteToken];
                        return (
                            <Grid item xs={12} md={cards.length === 1 ? 12 : 6} key={`${card.user.username}-${card.inviteToken}`}>
                                <Card variant="outlined" sx={{ height: '100%', breakInside: 'avoid' }}>
                                    <CardContent>
                                        <Stack spacing={1.5}>
                                            <Stack direction="row" spacing={2} alignItems="center">
                                                <Box
                                                    sx={{
                                                        width: 148,
                                                        height: 148,
                                                        flexShrink: 0,
                                                        border: 1,
                                                        borderColor: 'divider',
                                                        borderRadius: 1.5,
                                                        display: 'grid',
                                                        placeItems: 'center',
                                                        bgcolor: '#ffffff',
                                                        p: 0.5,
                                                    }}
                                                >
                                                    {qrSrc ? (
                                                        <Box
                                                            component="img"
                                                            src={qrSrc}
                                                            alt={s.qrAlt(card.user.username)}
                                                            width={136}
                                                            height={136}
                                                            data-testid={`invite-qr-${card.user.username}`}
                                                            sx={{ imageRendering: 'pixelated', display: 'block' }}
                                                        />
                                                    ) : (
                                                        <QrCode2RoundedIcon fontSize="large" color="disabled" />
                                                    )}
                                                </Box>
                                                <Stack spacing={0.75} sx={{ minWidth: 0, flex: 1 }}>
                                                    <Typography variant="subtitle1" fontWeight={700} noWrap>
                                                        {card.user.displayName}
                                                    </Typography>
                                                    <Typography variant="body2" color="text.secondary" noWrap>
                                                        @{card.user.username}
                                                    </Typography>
                                                    <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                                                        <Chip size="small" color="primary" label={card.user.role.toUpperCase()} />
                                                        <Chip
                                                            size="small"
                                                            variant="outlined"
                                                            label={
                                                                card.user.allowedViews && card.user.allowedViews.length > 0
                                                                    ? card.user.allowedViews.join(', ')
                                                                    : 'All Lanes'
                                                            }
                                                        />
                                                    </Stack>
                                                    {card.temporaryPassword && (
                                                        <Typography variant="caption" sx={{ fontFamily: 'monospace', pt: 0.5 }}>
                                                            Code: <strong>{card.temporaryPassword}</strong>
                                                        </Typography>
                                                    )}
                                                </Stack>
                                            </Stack>

                                            <Divider />

                                            <Box
                                                component="pre"
                                                data-testid={`startup-message-${card.user.username}`}
                                                sx={{
                                                    m: 0,
                                                    p: 1.25,
                                                    bgcolor: 'action.hover',
                                                    borderRadius: 1,
                                                    fontSize: '0.79rem',
                                                    fontFamily: 'monospace',
                                                    whiteSpace: 'pre-wrap',
                                                    wordBreak: 'break-word',
                                                }}
                                            >
                                                {message}
                                            </Box>

                                            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ displayPrint: 'none' }}>
                                                <Button
                                                    size="small"
                                                    variant="contained"
                                                    startIcon={<ContentCopyRoundedIcon fontSize="small" />}
                                                    onClick={() => void copyToClipboard(message)}
                                                >
                                                    {s.copyMessageBtn}
                                                </Button>
                                                <Button
                                                    size="small"
                                                    variant="outlined"
                                                    onClick={() => void copyToClipboard(enrollUrl)}
                                                >
                                                    {s.copyLinkBtn}
                                                </Button>
                                                {qrSrc && (
                                                    <Button
                                                        size="small"
                                                        variant="text"
                                                        startIcon={<DownloadRoundedIcon fontSize="small" />}
                                                        onClick={() => handleDownloadSingleQr(card)}
                                                    >
                                                        {s.downloadQrBtn}
                                                    </Button>
                                                )}
                                            </Stack>
                                        </Stack>
                                    </CardContent>
                                </Card>
                            </Grid>
                        );
                    })}
                </Grid>
            </DialogContent>
            <DialogActions sx={{ displayPrint: 'none' }}>
                <Button variant="contained" onClick={onClose}>
                    {s.closeBtn}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
