"use client";

import * as React from 'react';
import {
    Alert,
    Box,
    Button,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    LinearProgress,
    Paper,
    Stack,
    Tab,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Tabs,
    Typography,
} from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import PlayCircleOutlineRoundedIcon from '@mui/icons-material/PlayCircleOutlineRounded';
import { Locale, useLanguage } from '@/app/contexts/LanguageContext';
import {
    exportSupportBundle,
    SupportBundleExportResult,
    SupportBundleNode,
    SupportClientStateSummary,
} from '@/lib/data/oscar/SupportDiagnostics';
import {
    CONSOLE_PAGE_CARD_GUIDE_SLUGS,
    getContextualVideoGuidesForPath,
    getVideoGuideBySlug,
    GLOSSARY_INDEX_GUIDE_SLUGS,
    REPORT_CARD_GUIDE_SLUGS,
    resolveVideoGuidesBySlugs,
    VIDEO_GUIDE_UI_STRINGS,
    VIDEO_GUIDES_CATALOG,
    VideoGuideEntry,
    VideoGuideTrackId,
} from '@/lib/data/oscar/VideoGuidesCatalog';
import {HELP_CONTENT} from "@/locales/help_content";


const touchSafeButtonSx = {
    minInlineSize: 24,
    minBlockSize: 24,
    '@media (pointer: coarse)': {
        minInlineSize: 44,
        minBlockSize: 44,
    },
} as const;

const detailsTrackSx = {
    border: 1,
    borderColor: 'divider',
    borderRadius: 1,
    bgcolor: 'background.paper',
    '&[open] > summary': {
        borderBottom: 1,
        borderColor: 'divider',
    },
} as const;

const summaryTrackSx = {
    px: 2,
    py: 1.25,
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: '0.875rem',
    userSelect: 'none',
    '&:focus-visible': {
        outline: '2px solid',
        outlineColor: 'primary.main',
        outlineOffset: -2,
    },
} as const;

const TRACK_ORDER: readonly VideoGuideTrackId[] = ['A', 'B', 'C'];

export default function HelpDialog({
    open,
    onClose,
    activePathname,
    nodes,
    stateSummary,
    fetchImpl,
    skipBrowserDownload,
    onBundleExported,
}: {
    open: boolean;
    onClose: () => void;
    activePathname?: string;
    nodes?: readonly SupportBundleNode[];
    stateSummary?: SupportClientStateSummary;
    fetchImpl?: typeof fetch;
    skipBrowserDownload?: boolean;
    onBundleExported?: (result: SupportBundleExportResult) => void;
}) {
    const { language } = useLanguage();
    const activeLocale: Locale = HELP_CONTENT[language] ? language : 'en';
    const content = HELP_CONTENT[activeLocale];
    const videoUi = VIDEO_GUIDE_UI_STRINGS[activeLocale];
    const tracksHeadingId = React.useId();
    const activeVideoHeadingId = React.useId();
    const [tabIndex, setTabIndex] = React.useState(0);
    const [activeGuideSlug, setActiveGuideSlug] = React.useState<string | null>(null);
    const [focusPendingSlug, setFocusPendingSlug] = React.useState<string | null>(null);
    const videoRef = React.useRef<HTMLVideoElement | null>(null);
    const playerContainerRef = React.useRef<HTMLDivElement | null>(null);
    const lastTriggerButtonRef = React.useRef<HTMLButtonElement | null>(null);
    const [exporting, setExporting] = React.useState(false);
    const [exportOutcome, setExportOutcome] = React.useState<{
        severity: 'success' | 'warning' | 'error';
        message: string;
    } | null>(null);

    const effectivePathname = React.useMemo(() => {
        if (activePathname) return activePathname;
        if (typeof window !== 'undefined') return window.location.pathname;
        return '/';
    }, [activePathname]);

    const contextualGuides = React.useMemo(
        () => getContextualVideoGuidesForPath(effectivePathname),
        [effectivePathname],
    );

    const activeGuide = React.useMemo(
        () => (activeGuideSlug ? getVideoGuideBySlug(activeGuideSlug) ?? null : null),
        [activeGuideSlug],
    );

    React.useEffect(() => {
        if (!open) {
            videoRef.current?.pause();
            setActiveGuideSlug(null);
            setFocusPendingSlug(null);
            setExportOutcome(null);
            setExporting(false);
        }
    }, [open]);

    React.useEffect(() => {
        if (open && focusPendingSlug && activeGuide?.slug === focusPendingSlug) {
            playerContainerRef.current?.focus();
            setFocusPendingSlug(null);
        }
    }, [activeGuide, focusPendingSlug, open]);

    const handleCloseActiveVideo = React.useCallback((restoreTriggerFocus = true) => {
        videoRef.current?.pause();
        setActiveGuideSlug(null);
        setFocusPendingSlug(null);
        if (restoreTriggerFocus) {
            const trigger = lastTriggerButtonRef.current;
            if (trigger && trigger.isConnected) {
                window.requestAnimationFrame(() => trigger.focus());
            }
        }
    }, []);

    const handleToggleGuide = React.useCallback(
        (guide: VideoGuideEntry, event: React.MouseEvent<HTMLButtonElement>) => {
            lastTriggerButtonRef.current = event.currentTarget;
            if (activeGuideSlug === guide.slug) {
                videoRef.current?.pause();
                setActiveGuideSlug(null);
                setFocusPendingSlug(null);
                return;
            }
            videoRef.current?.pause();
            setActiveGuideSlug(guide.slug);
            setFocusPendingSlug(guide.slug);
        },
        [activeGuideSlug],
    );

    const renderWatchButtons = React.useCallback(
        (guides: readonly VideoGuideEntry[], contextTitle?: string, testIdPrefix = 'help-watch-guide') => {
            if (guides.length === 0) return null;
            return (
                <Stack direction="row" flexWrap="wrap" gap={0.75} sx={{ mt: 1 }}>
                    {guides.map((guide) => {
                        const visibleLabel = videoUi.watchButtonLabel(guide.badge, guide.durationLabel);
                        const localizedTitle = guide.titles[activeLocale];
                        const isSelected = activeGuideSlug === guide.slug;
                        return (
                            <Button
                                key={guide.slug}
                                type="button"
                                variant={isSelected ? 'contained' : 'outlined'}
                                size="small"
                                color="primary"
                                startIcon={<PlayCircleOutlineRoundedIcon fontSize="small" aria-hidden="true" />}
                                aria-pressed={isSelected}
                                aria-label={videoUi.watchButtonAriaLabel(visibleLabel, localizedTitle, contextTitle)}
                                onClick={(event) => handleToggleGuide(guide, event)}
                                data-testid={`${testIdPrefix}-${guide.badge}`}
                                sx={{ ...touchSafeButtonSx, textTransform: 'none' }}
                            >
                                {visibleLabel}
                            </Button>
                        );
                    })}
                </Stack>
            );
        },
        [activeGuideSlug, activeLocale, handleToggleGuide, videoUi],
    );

    const handleExportSupportBundle = React.useCallback(async () => {
        if (exporting) return;
        setExporting(true);
        setExportOutcome(null);
        try {
            const result = await exportSupportBundle({
                nodes,
                stateSummary,
                fetchImpl,
                skipBrowserDownload,
            });
            onBundleExported?.(result);
            if (result.backendIncluded) {
                setExportOutcome({
                    severity: 'success',
                    message: content.supportBundleCombinedSuccess(result.fileName),
                });
            } else {
                setExportOutcome({
                    severity: 'warning',
                    message: content.supportBundleClientFallback(result.fileName),
                });
            }
        } catch {
            setExportOutcome({
                severity: 'error',
                message: content.supportBundleUnexpectedError,
            });
        } finally {
            setExporting(false);
        }
    }, [content, exporting, fetchImpl, nodes, onBundleExported, skipBrowserDownload, stateSummary]);

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="md"
            fullWidth
            aria-labelledby="oscar-operator-help-title"
        >
            <DialogTitle id="oscar-operator-help-title" sx={{ pb: 1 }}>
                <Typography variant="h6" component="div" fontWeight={700}>
                    {content.dialogTitle}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    {content.dialogSubtitle}
                </Typography>
            </DialogTitle>
            <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 3 }}>
                <Tabs
                    value={tabIndex}
                    onChange={(_event, nextValue: number) => setTabIndex(nextValue)}
                    variant="scrollable"
                    scrollButtons="auto"
                >
                    <Tab label={content.tabs.pages} />
                    <Tab label={content.tabs.reports} />
                    <Tab label={content.tabs.glossary} />
                    <Tab label={content.tabs.links} />
                </Tabs>
            </Box>
            <DialogContent dividers sx={{ minHeight: 380 }}>
                {contextualGuides.length > 0 && (
                    <Paper
                        variant="outlined"
                        data-testid="help-contextual-video-strip"
                        sx={{ px: 1.5, py: 1, mb: 2, bgcolor: 'action.hover' }}
                    >
                        <Stack
                            direction={{ xs: 'column', sm: 'row' }}
                            spacing={1}
                            alignItems={{ xs: 'flex-start', sm: 'center' }}
                            justifyContent="space-between"
                        >
                            <Typography variant="caption" fontWeight={700} color="text.secondary">
                                {videoUi.contextualStripLabel}
                            </Typography>
                            <Stack direction="row" flexWrap="wrap" gap={0.75}>
                                {contextualGuides.map((guide) => {
                                    const visibleLabel = `${videoUi.watchButtonLabel(guide.badge, guide.durationLabel)}: ${guide.titles[activeLocale]}`;
                                    const isSelected = activeGuideSlug === guide.slug;
                                    return (
                                        <Button
                                            key={guide.slug}
                                            type="button"
                                            variant={isSelected ? 'contained' : 'outlined'}
                                            size="small"
                                            startIcon={<PlayCircleOutlineRoundedIcon fontSize="small" aria-hidden="true" />}
                                            aria-pressed={isSelected}
                                            onClick={(event) => handleToggleGuide(guide, event)}
                                            data-testid={`help-contextual-guide-${guide.badge}`}
                                            sx={{ ...touchSafeButtonSx, textTransform: 'none', textAlign: 'left' }}
                                        >
                                            {visibleLabel}
                                        </Button>
                                    );
                                })}
                            </Stack>
                        </Stack>
                    </Paper>
                )}

                {activeGuide && (
                    <Paper
                        ref={playerContainerRef}
                        tabIndex={-1}
                        variant="outlined"
                        role="region"
                        aria-labelledby={activeVideoHeadingId}
                        data-testid="help-inline-video-player"
                        sx={{
                            p: 1.75,
                            mb: 2,
                            borderColor: 'primary.main',
                            '&:focus-visible': {
                                outline: '2px solid',
                                outlineColor: 'primary.main',
                                outlineOffset: 2,
                            },
                        }}
                    >
                        <Stack spacing={1.25}>
                            <Stack
                                direction="row"
                                spacing={1}
                                alignItems="flex-start"
                                justifyContent="space-between"
                            >
                                <Box>
                                    <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                                        <Chip
                                            label={`#${activeGuide.badge} · ${activeGuide.durationLabel} · ${activeGuide.sizeLabel}`}
                                            size="small"
                                            color="primary"
                                        />
                                        <Typography
                                            id={activeVideoHeadingId}
                                            variant="subtitle2"
                                            component="h3"
                                            fontWeight={700}
                                        >
                                            {activeGuide.titles[activeLocale]}
                                        </Typography>
                                    </Stack>
                                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                        {activeGuide.summaries[activeLocale]}
                                    </Typography>
                                </Box>
                                <Button
                                    type="button"
                                    variant="text"
                                    size="small"
                                    startIcon={<CloseRoundedIcon fontSize="small" aria-hidden="true" />}
                                    onClick={() => handleCloseActiveVideo(true)}
                                    data-testid="help-close-video-player"
                                    sx={{ ...touchSafeButtonSx, flexShrink: 0, textTransform: 'none' }}
                                >
                                    {videoUi.closeVideoLabel}
                                </Button>
                            </Stack>
                            <Box
                                sx={{
                                    '& > video': {
                                        width: '100%',
                                        height: 'auto',
                                        aspectRatio: '16 / 9',
                                        bgcolor: 'common.black',
                                        borderRadius: 1,
                                        display: 'block',
                                    },
                                }}
                            >
                                <video
                                    ref={videoRef}
                                    key={activeGuide.slug}
                                    controls
                                    width={1280}
                                    height={720}
                                    preload="metadata"
                                    playsInline
                                    data-testid="help-video-element"
                                >
                                    <source src={activeGuide.mp4Url} type="video/mp4" />
                                    <track
                                        kind="captions"
                                        src={activeGuide.vttUrl}
                                        srcLang="en"
                                        label="English"
                                        default
                                    />
                                </video>
                            </Box>
                            <Typography variant="caption" color="text.secondary">
                                {videoUi.captionsNote}
                            </Typography>
                        </Stack>
                    </Paper>
                )}

                {tabIndex === 0 && (
                    <Stack spacing={1.5}>
                        <Typography variant="body2" color="text.secondary">
                            {content.pagesIntro}
                        </Typography>
                        {content.pages.map((item, pageIndex) => {
                            const pageGuides = resolveVideoGuidesBySlugs(
                                CONSOLE_PAGE_CARD_GUIDE_SLUGS[pageIndex] ?? [],
                            );
                            return (
                                <Paper key={item.title} variant="outlined" sx={{ p: 1.5 }}>
                                    <Typography variant="subtitle2" fontWeight={700}>
                                        {item.title}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                        {item.summary}
                                    </Typography>
                                    {renderWatchButtons(pageGuides, item.title, `help-page-${pageIndex}-guide`)}
                                </Paper>
                            );
                        })}
                    </Stack>
                )}

                {tabIndex === 1 && (
                    <Stack spacing={2}>
                        <Typography variant="body2" color="text.secondary">
                            {content.reportsIntro}
                        </Typography>
                        <Stack spacing={1.25}>
                            {content.reports.map((item, reportIndex) => {
                                const reportGuides = resolveVideoGuidesBySlugs(
                                    REPORT_CARD_GUIDE_SLUGS[reportIndex] ?? [],
                                );
                                return (
                                    <Paper key={item.title} variant="outlined" sx={{ p: 1.5 }}>
                                        <Typography variant="subtitle2" fontWeight={700}>
                                            {item.title}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                            {item.summary}
                                        </Typography>
                                        {renderWatchButtons(
                                            reportGuides,
                                            item.title,
                                            `help-report-${reportIndex}-guide`,
                                        )}
                                    </Paper>
                                );
                            })}
                        </Stack>
                        <Divider />
                        <Typography variant="subtitle1" fontWeight={700}>
                            {content.formatsTitle}
                        </Typography>
                        <Stack direction="row" flexWrap="wrap" gap={1.25}>
                            {content.formats.map((format) => (
                                <Paper
                                    key={format.title}
                                    variant="outlined"
                                    sx={{ p: 1.5, flex: '1 1 220px' }}
                                >
                                    <Chip label={format.title} size="small" color="primary" sx={{ mb: 0.75 }} />
                                    <Typography variant="body2" color="text.secondary">
                                        {format.summary}
                                    </Typography>
                                </Paper>
                            ))}
                        </Stack>
                    </Stack>
                )}

                {tabIndex === 2 && (
                    <Stack spacing={1.5}>
                        <Typography variant="body2" color="text.secondary">
                            {content.glossaryIntro}
                        </Typography>
                        <TableContainer component={Paper} variant="outlined">
                            <Table size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell sx={{ fontWeight: 700, width: '32%' }}>
                                            {content.glossaryTermHeader}
                                        </TableCell>
                                        <TableCell sx={{ fontWeight: 700 }}>
                                            {content.glossaryMeaningHeader}
                                        </TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {content.glossary.map((entry, glossaryIndex) => {
                                        const glossaryGuides = resolveVideoGuidesBySlugs(
                                            GLOSSARY_INDEX_GUIDE_SLUGS[glossaryIndex] ?? [],
                                        );
                                        return (
                                            <TableRow key={entry.term} hover>
                                                <TableCell sx={{ fontWeight: 600, verticalAlign: 'top' }}>
                                                    {entry.term}
                                                </TableCell>
                                                <TableCell>
                                                    <Typography variant="body2">{entry.meaning}</Typography>
                                                    {renderWatchButtons(
                                                        glossaryGuides,
                                                        entry.term,
                                                        `help-glossary-${glossaryIndex}-guide`,
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Stack>
                )}

                {tabIndex === 3 && (
                    <Stack spacing={2}>
                        <Typography variant="body2" color="text.secondary">
                            {content.linksIntro}
                        </Typography>
                        <Paper variant="outlined" sx={{ p: 2 }}>
                            <Stack spacing={1} alignItems="flex-start">
                                <Typography variant="subtitle2" fontWeight={700}>
                                    {content.adminLinkLabel}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    {content.adminLinkDesc}
                                </Typography>
                                <Button
                                    variant="outlined"
                                    size="small"
                                    endIcon={<OpenInNewRoundedIcon fontSize="small" aria-hidden="true" />}
                                    component="a"
                                    href="/sensorhub/admin"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    sx={touchSafeButtonSx}
                                >
                                    /sensorhub/admin
                                </Button>
                            </Stack>
                        </Paper>
                        <Paper variant="outlined" sx={{ p: 2 }} data-testid="help-video-guides-card">
                            <Stack spacing={1.25} alignItems="stretch">
                                <Box>
                                    <Typography variant="subtitle2" fontWeight={700}>
                                        {videoUi.localCatalogCardTitle}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                        {videoUi.localCatalogCardDesc}
                                    </Typography>
                                </Box>
                                <Stack direction="row" flexWrap="wrap" gap={1}>
                                    <Button
                                        variant="outlined"
                                        size="small"
                                        endIcon={<OpenInNewRoundedIcon fontSize="small" aria-hidden="true" />}
                                        component="a"
                                        href="/video-guides/index.html"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        data-testid="help-open-local-video-guides"
                                        sx={{ ...touchSafeButtonSx, textTransform: 'none' }}
                                    >
                                        {videoUi.openLocalCatalogButtonLabel}
                                    </Button>
                                    <Button
                                        variant="text"
                                        size="small"
                                        endIcon={<OpenInNewRoundedIcon fontSize="small" aria-hidden="true" />}
                                        component="a"
                                        href="https://github.com/ORNL/oscar-video-guides"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        data-testid="help-open-github-video-guides"
                                        sx={{ ...touchSafeButtonSx, textTransform: 'none' }}
                                    >
                                        {videoUi.openGithubCatalogButtonLabel}
                                    </Button>
                                </Stack>
                                <Divider />
                                <Box component="section" aria-labelledby={tracksHeadingId}>
                                    <Typography
                                        id={tracksHeadingId}
                                        variant="subtitle2"
                                        component="h3"
                                        fontWeight={700}
                                    >
                                        {videoUi.inAppCatalogHeading}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                                        {videoUi.inAppCatalogHint}
                                    </Typography>
                                    <Stack spacing={1}>
                                        {TRACK_ORDER.map((trackId) => {
                                            const trackGuides = VIDEO_GUIDES_CATALOG.filter(
                                                (entry) => entry.track === trackId,
                                            );
                                            return (
                                                <Box
                                                    key={trackId}
                                                    component="details"
                                                    data-testid={`help-video-track-${trackId}`}
                                                    sx={detailsTrackSx}
                                                >
                                                    <Box component="summary" sx={summaryTrackSx}>
                                                        {videoUi.tracks[trackId]}
                                                    </Box>
                                                    <Stack spacing={1.25} sx={{ p: 1.5 }}>
                                                        {trackGuides.map((guide) => {
                                                            const visibleLabel = videoUi.watchButtonLabel(
                                                                guide.badge,
                                                                guide.durationLabel,
                                                            );
                                                            const localizedTitle = guide.titles[activeLocale];
                                                            const isSelected = activeGuideSlug === guide.slug;
                                                            return (
                                                                <Paper
                                                                    key={guide.slug}
                                                                    variant="outlined"
                                                                    sx={{ p: 1.25 }}
                                                                    data-testid={`help-catalog-item-${guide.badge}`}
                                                                >
                                                                    <Stack
                                                                        direction={{ xs: 'column', sm: 'row' }}
                                                                        spacing={1}
                                                                        alignItems={{ xs: 'flex-start', sm: 'center' }}
                                                                        justifyContent="space-between"
                                                                    >
                                                                        <Box sx={{ minInlineSize: 0 }}>
                                                                            <Typography variant="body2" fontWeight={700}>
                                                                                #{guide.badge} · {localizedTitle}{' '}
                                                                                <Typography
                                                                                    component="span"
                                                                                    variant="caption"
                                                                                    color="text.secondary"
                                                                                >
                                                                                    ({guide.durationLabel} · {guide.sizeLabel})
                                                                                </Typography>
                                                                            </Typography>
                                                                            <Typography
                                                                                variant="caption"
                                                                                color="text.secondary"
                                                                                sx={{ display: 'block', mt: 0.25 }}
                                                                            >
                                                                                {guide.summaries[activeLocale]}
                                                                            </Typography>
                                                                        </Box>
                                                                        <Button
                                                                            type="button"
                                                                            variant={isSelected ? 'contained' : 'outlined'}
                                                                            size="small"
                                                                            startIcon={
                                                                                <PlayCircleOutlineRoundedIcon
                                                                                    fontSize="small"
                                                                                    aria-hidden="true"
                                                                                />
                                                                            }
                                                                            aria-pressed={isSelected}
                                                                            aria-label={videoUi.watchButtonAriaLabel(
                                                                                visibleLabel,
                                                                                localizedTitle,
                                                                            )}
                                                                            onClick={(event) => handleToggleGuide(guide, event)}
                                                                            data-testid={`help-catalog-watch-${guide.badge}`}
                                                                            sx={{
                                                                                ...touchSafeButtonSx,
                                                                                flexShrink: 0,
                                                                                textTransform: 'none',
                                                                            }}
                                                                        >
                                                                            {visibleLabel}
                                                                        </Button>
                                                                    </Stack>
                                                                </Paper>
                                                            );
                                                        })}
                                                    </Stack>
                                                </Box>
                                            );
                                        })}
                                    </Stack>
                                </Box>
                            </Stack>
                        </Paper>
                        <Paper variant="outlined" sx={{ p: 2 }} data-testid="help-support-bundle-card">
                            <Stack spacing={1} alignItems="flex-start">
                                <Typography variant="subtitle2" fontWeight={700}>
                                    {content.supportBundleTitle}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    {content.supportBundleDesc}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                    {content.supportBundlePrivacyNote}
                                </Typography>
                                <Button
                                    variant="outlined"
                                    size="small"
                                    startIcon={<DownloadRoundedIcon fontSize="small" aria-hidden="true" />}
                                    disabled={exporting}
                                    onClick={handleExportSupportBundle}
                                    data-testid="help-card-export-support-bundle"
                                    sx={touchSafeButtonSx}
                                >
                                    {content.supportBundleButtonLabel}
                                </Button>
                            </Stack>
                        </Paper>
                    </Stack>
                )}
            </DialogContent>
            {exporting && (
                <LinearProgress
                    data-testid="help-support-bundle-progress"
                    sx={{ minHeight: 4, flexShrink: 0 }}
                />
            )}
            <Box
                aria-live="polite"
                aria-atomic="true"
                data-testid="help-support-bundle-status"
                sx={{ px: 3, pt: exportOutcome ? 1.5 : 0 }}
            >
                {exportOutcome && (
                    <Alert
                        severity={exportOutcome.severity}
                        role={exportOutcome.severity === 'error' ? 'alert' : 'status'}
                        onClose={() => setExportOutcome(null)}
                    >
                        {exportOutcome.message}
                    </Alert>
                )}
            </Box>
            <DialogActions
                sx={{
                    px: 3,
                    py: 1.5,
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 1.5,
                }}
            >
                <Stack spacing={0.25} alignItems="flex-start" sx={{ flex: '1 1 280px' }}>
                    <Button
                        variant="outlined"
                        size="small"
                        startIcon={<DownloadRoundedIcon fontSize="small" aria-hidden="true" />}
                        disabled={exporting}
                        onClick={handleExportSupportBundle}
                        data-testid="help-export-support-bundle"
                        sx={touchSafeButtonSx}
                    >
                        {content.supportBundleButtonLabel}
                    </Button>
                    <Typography variant="caption" color="text.secondary">
                        {content.supportBundlePrivacyNote}
                    </Typography>
                </Stack>
                <Button onClick={onClose} variant="contained" sx={touchSafeButtonSx}>
                    {content.closeLabel}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
