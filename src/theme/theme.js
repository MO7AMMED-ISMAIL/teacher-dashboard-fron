// src/theme/theme.js
import { createTheme, alpha } from '@mui/material/styles';

// ── Raw color tokens ──────────────────────────────────────────────────────────
// Keep *all* colors used in the app here. Nothing else should hard-code a hex.
const tokens = {
    // Brand
    indigo:  { main: '#4f46e5', light: '#818cf8', dark: '#3730a3' },
    teal:    { main: '#0d9488', light: '#2dd4bf', dark: '#115e59' },

    // Semantic
    success: { main: '#16a34a', light: '#4ade80', dark: '#15803d' },
    error:   { main: '#dc2626', light: '#f87171', dark: '#991b1b' },
    warning: { main: '#ea580c', light: '#fb923c', dark: '#9a3412' },
    info:    { main: '#0284c7', light: '#38bdf8', dark: '#075985' },

    // Neutrals (slate palette)
    slate50:  '#f8fafc',
    slate100: '#f1f5f9',
    slate200: '#e2e8f0',
    slate300: '#cbd5e1',
    slate400: '#94a3b8',
    slate600: '#475569',
    slate800: '#1e293b',
    slate900: '#0f172a',

    white: '#ffffff',
    black: '#000000',
};

// Named accent colors for dashboard tiles, charts, schedule dots, etc.
// Use via theme.palette.accents.<name>
const accents = {
    blue:    '#1e40af',
    teal:    '#0f766e',
    amber:   '#b45309',
    purple:  '#6b21a8',
    rose:    '#be185d',
    emerald: '#047857',
};

const theme = createTheme({
    direction: 'rtl',
    palette: {
        mode: 'light',
        primary: {
            main:         tokens.indigo.main,
            light:        tokens.indigo.light,
            dark:         tokens.indigo.dark,
            contrastText: tokens.white,
        },
        secondary: {
            main:         tokens.teal.main,
            light:        tokens.teal.light,
            dark:         tokens.teal.dark,
            contrastText: tokens.white,
        },
        success: tokens.success,
        error:   tokens.error,
        warning: tokens.warning,
        info:    tokens.info,

        text: {
            primary:   tokens.slate900,
            secondary: tokens.slate600,
            disabled:  tokens.slate400,
        },
        background: {
            default: tokens.slate50,
            paper:   tokens.white,
            neutral: tokens.slate100, // soft wash for hover / inline blocks
        },
        divider: tokens.slate200,
        common:  { white: tokens.white, black: tokens.black },

        // Custom — use via theme.palette.accents.<name> in sx
        accents,
    },

    typography: {
        fontFamily: '"Noto Sans Arabic", "Nunito", "Segoe UI", "Roboto", sans-serif',
        h1: { fontWeight: 800 },
        h2: { fontWeight: 800 },
        h3: { fontWeight: 700 },
        h4: { fontWeight: 700 },
        h5: { fontWeight: 700 },
        h6: { fontWeight: 600 },
        body1: { fontSize: '0.95rem' },
        button: { textTransform: 'none', fontWeight: 600 },
    },

    shape: { borderRadius: 12 },

    components: {
        MuiButton: {
            styleOverrides: {
                root: { textTransform: 'none', fontWeight: 600, borderRadius: 10, padding: '9px 22px' },
            },
        },
        MuiTextField: {
            defaultProps: { variant: 'outlined', fullWidth: true, size: 'small' },
        },
        MuiCard: {
            styleOverrides: {
                root: ({ theme }) => ({
                    boxShadow: '0 1px 2px rgba(15,23,42,0.04), 0 4px 16px rgba(15,23,42,0.06)',
                    borderRadius: theme.shape.borderRadius + 4,
                    border: `1px solid ${theme.palette.divider}`,
                }),
            },
        },
        MuiPaper: {
            styleOverrides: {
                rounded: ({ theme }) => ({ borderRadius: theme.shape.borderRadius + 4 }),
            },
        },
        MuiTableHead: {
            styleOverrides: {
                root: ({ theme }) => ({
                    backgroundColor: theme.palette.primary.main,
                    '& .MuiTableCell-head': {
                        color: theme.palette.primary.contrastText,
                        fontWeight: 700,
                        borderBottom: 'none',
                        letterSpacing: 0.3,
                    },
                }),
            },
        },
        MuiTableRow: {
            styleOverrides: {
                root: ({ theme }) => ({
                    '&:hover': { backgroundColor: alpha(theme.palette.primary.main, 0.04) },
                }),
            },
        },
        MuiTableCell: {
            styleOverrides: {
                root: ({ theme }) => ({ borderBottomColor: theme.palette.divider }),
            },
        },
        MuiChip: {
            styleOverrides: { root: { fontWeight: 600 } },
        },
        MuiLinearProgress: {
            styleOverrides: {
                root: ({ theme }) => ({
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: alpha(theme.palette.primary.main, 0.12),
                }),
            },
        },
        MuiAppBar: {
            styleOverrides: {
                colorPrimary: ({ theme }) => ({
                    backgroundColor: theme.palette.primary.main,
                }),
            },
        },
    },
});

export default theme;
